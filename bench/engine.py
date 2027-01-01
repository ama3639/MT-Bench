"""Offline import, replay, review and public snapshot generation."""
import hashlib
import json
import re
from datetime import datetime
from urllib.parse import urlsplit

from django.conf import settings
from django.core.exceptions import PermissionDenied, ValidationError
from django.db import transaction
from django.utils import timezone

from .models import Audit, Evidence, ProfilePublication, Publication, Run, System

LIMIT = 2_000_000
REVISION = "recorded-directions/1"
PRODUCT_OBSERVATION = "product-observation/1"
LABELS = ("down", "flat", "up")
BASE_REGISTRY = settings.ROOT / "docs" / "data" / "benchmark.json"


def canonical(data):
    return json.dumps(data, sort_keys=True, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def audit(actor, action, target, **details):
    Audit.objects.create(actor=actor, action=action, target=str(target)[:180], details=details)


def unique_fields(pairs):
    record = {}
    for key, value in pairs:
        if key in record:
            raise ValidationError("Duplicate JSON field.")
        record[key] = value
    return record


def utc(value):
    if not isinstance(value, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z", value):
        raise ValidationError("Use UTC timestamps with second precision.")
    try:
        return datetime.fromisoformat(value)
    except ValueError as error:
        raise ValidationError("Invalid UTC timestamp.") from error


def decode_packet(payload):
    if not payload or len(payload) > LIMIT:
        raise ValidationError("Choose a JSON evidence file between 1 byte and 2 MB.")
    try:
        return json.loads(payload.decode("utf-8"), object_pairs_hook=unique_fields)
    except (UnicodeError, ValueError, RecursionError) as error:
        raise ValidationError("Evidence must be valid UTF-8 JSON.") from error


def inspect_packet(payload):
    packet = decode_packet(payload)
    fields = {"schema", "dataset_revision", "start", "end", "rows"}
    if not isinstance(packet, dict) or set(packet) != fields or packet["schema"] != REVISION:
        raise ValidationError("Unexpected packet schema.")
    revision = packet["dataset_revision"]
    if not isinstance(revision, str) or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,79}", revision):
        raise ValidationError("Invalid dataset revision.")
    start, end = utc(packet["start"]), utc(packet["end"])
    if start >= end:
        raise ValidationError("Evaluation period must have positive length.")
    rows = packet["rows"]
    if not isinstance(rows, list) or not 1 <= len(rows) <= 20000:
        raise ValidationError("Supply 1 to 20,000 eligible observations.")
    identifiers = set()
    for row in rows:
        if not isinstance(row, dict) or set(row) != {"id", "time", "actual", "predicted"}:
            raise ValidationError("Unexpected observation shape.")
        key = row["id"]
        if not isinstance(key, str) or not re.fullmatch(r"[A-Za-z0-9_.:-]{1,96}", key) or key in identifiers:
            raise ValidationError("Observation IDs must be valid and unique.")
        identifiers.add(key)
        if row["actual"] not in LABELS or row["predicted"] not in (*LABELS, None):
            raise ValidationError("Invalid direction label.")
        if not start <= utc(row["time"]) < end:
            raise ValidationError("Observation falls outside the evaluation period.")
    packet["rows"] = sorted(rows, key=lambda row: (row["time"], row["id"]))
    return packet


def dataset_identity(packet):
    independent = {key: packet[key] for key in ("schema", "dataset_revision", "start", "end")}
    independent["rows"] = [{key: row[key] for key in ("id", "time", "actual")} for row in packet["rows"]]
    return digest(canonical(independent))


def prepare_import(source, release, protocol, uploaded, expected, test_only):
    if not source.authorized or not source.provenance.strip():
        raise ValidationError("Select an authorized source with recorded provenance.")
    if not uploaded.name.lower().endswith(".json") or uploaded.size > LIMIT:
        raise ValidationError("Choose a local .json file within the 2 MB limit.")
    payload = uploaded.read(LIMIT + 1)
    if digest(payload) != expected:
        raise ValidationError("Input differs from the declared SHA-256 digest.")
    if release.system.isolated and not test_only:
        raise ValidationError("Mark isolated-system input as test-only.")
    snapshot = {
        "system": release.system.key, "version": release.version, "revision": release.revision,
        "source_revision": source.revision, "source_kind": source.kind, "source_provenance": source.provenance,
        "protocol": {"key": protocol.key, "version": protocol.version, "market": protocol.market_id,
                     "mode": protocol.mode, "instructions": protocol.instructions, "limitations": protocol.limitations},
    }
    candidate = decode_packet(payload)
    if isinstance(candidate, dict) and candidate.get("schema") == PRODUCT_OBSERVATION:
        fields = {"schema", "observed_at", "channel", "task", "outcome"}
        if set(candidate) != fields or any(
            not isinstance(candidate[key], str) or not candidate[key].strip() or len(candidate[key]) > maximum
            for key, maximum in (("channel", 80), ("task", 180), ("outcome", 2400))
        ):
            raise ValidationError("Supply channel, task and outcome for the observed product workflow.")
        if utc(candidate["observed_at"]) > timezone.now():
            raise ValidationError("Product observations cannot be dated in the future.")
        snapshot["product_observation"] = {key: candidate[key] for key in ("observed_at", "channel", "task")}
        return payload, digest(canonical(candidate)), snapshot
    if protocol.mode != "historical":
        raise ValidationError("Direction replay supports the historical protocol.")
    packet = inspect_packet(payload)
    if utc(packet["end"]) > timezone.now():
        raise ValidationError("Use a closed historical interval.")
    return payload, dataset_identity(packet), snapshot


def replay(evidence):
    if digest(bytes(evidence.payload)) != evidence.digest:
        raise ValidationError("Stored payload digest mismatch.")
    if "product_observation" in evidence.snapshot:
        raise ValidationError("Product observations support capability review and do not contain directional predictions.")
    packet = inspect_packet(bytes(evidence.payload))
    if dataset_identity(packet) != evidence.dataset_digest:
        raise ValidationError("Dataset digest mismatch.")
    count = len(packet["rows"])
    predicted = sum(row["predicted"] is not None for row in packet["rows"])
    support = {label: sum(row["actual"] == label for row in packet["rows"]) for label in LABELS}
    correct = {label: sum(row["actual"] == row["predicted"] == label for row in packet["rows"]) for label in LABELS}
    metrics = [{
        "id": "prediction-coverage", "domain": "MT-Intelligence", "unit": "%",
        "value": round(100 * predicted / count, 8), "denominator": count, "higherIsBetter": True,
    }]
    if all(support.values()):
        metrics.append({
            "id": "directional-balanced-accuracy", "domain": "MT-Intelligence", "unit": "%",
            "value": round(100 * sum(correct[label] / support[label] for label in LABELS) / len(LABELS), 8),
            "denominator": count, "higherIsBetter": True,
        })
    protocol = evidence.snapshot["protocol"]
    return {
        "engine": REVISION, "protocolDigest": digest(canonical(protocol)), "datasetDigest": evidence.dataset_digest,
        "datasetRevision": packet["dataset_revision"], "start": packet["start"], "end": packet["end"],
        "metrics": metrics, "support": support, "abstentions": count - predicted,
        "missingMetric": "" if all(support.values()) else "Class support incomplete",
    }


@transaction.atomic
def execute(actor, run):
    try:
        run.computed = replay(run.evidence)
    except ValidationError as error:
        run.error = "; ".join(error.messages)
    run.save(force_insert=True)
    audit(actor, "run_failed" if run.error else "run_executed", run.pk, engine=REVISION)


STEPS = {
    "Draft": ("Evidence Review", "review_evidence"),
    "Evidence Review": ("Validation", "validate_result"),
    "Validation": ("Approval", "approve_result"),
    "Approval": ("Publication", "publish_result"),
}


def public_url(value):
    try:
        parts = urlsplit(value)
        port = parts.port
    except ValueError as error:
        raise ValidationError("Invalid public URL.") from error
    host = parts.hostname or ""
    if (
        parts.scheme != "https" or not re.fullmatch(r"(?:[a-z0-9-]+\.)+[a-z]{2,}", host)
        or host.endswith((".local", ".internal", ".test", ".localhost"))
        or parts.username or parts.password or parts.query or parts.fragment or port not in (None, 443)
        or any(ord(char) < 33 for char in value)
    ):
        raise ValidationError("Use a public HTTPS URL without credentials, query or fragment.")
    return value


def make_publication(run):
    evidence = run.evidence
    details = run.computed
    protocol = evidence.snapshot["protocol"]
    common = {
        "runId": str(run.pk), "marketId": protocol["market"], "systemId": evidence.snapshot["system"],
        "version": evidence.snapshot["version"], "systemRevision": evidence.snapshot["revision"],
        "sourceRevision": evidence.snapshot["source_revision"], "mode": protocol["mode"], "status": "VERIFIED",
        "protocolVersion": f"{protocol['key']} / {protocol['version']}", "protocolDigest": details["protocolDigest"],
        "start": details["start"], "end": details["end"], "datasetRevision": details["datasetRevision"],
        "datasetDigest": details["datasetDigest"], "engine": details["engine"],
        "lastReceipt": evidence.collected.isoformat(), "lastValidation": run.validated.isoformat(),
    }
    prior = str(run.correction_of_id) if run.correction_of_id else None
    return {
        "results": [{**common, **metric} for metric in details["metrics"]],
        "evidence": {
            **common, "inputDigest": evidence.digest, "artifactUrl": run.release_notes["url"],
            "method": run.release_notes["method"], "limitations": run.release_notes["limitations"],
            "freshness": run.release_notes["freshness"], "reproducibility": "Replay matched",
            "missingData": details["missingMetric"], "abstentions": details["abstentions"],
            "testDate": run.created.isoformat(), "corrects": prior,
            "correctionReason": run.release_notes["correction"] if prior else "",
        },
    }


@transaction.atomic
def transition(actor, run_id, expected, reason, release_data):
    run = Run.objects.select_related("evidence__release__system", "evidence__source").get(pk=run_id)
    if expected != run.stage or run.stage not in STEPS:
        raise ValidationError("The review stage changed. Reload the record.")
    next_stage, permission = STEPS[run.stage]
    if not actor.is_staff or not actor.has_perm(f"bench.{permission}"):
        raise PermissionDenied
    if run.error or not run.computed:
        raise ValidationError("A successful replay is required.")
    if not run.evidence.source.authorized:
        raise ValidationError("The evidence source is no longer authorized.")
    if next_stage == "Validation":
        if replay(run.evidence) != run.computed:
            raise ValidationError("Reproduction differs from the stored calculation.")
        if not run.evidence.test_only and actor.pk == run.created_by_id:
            raise ValidationError("A different operator must validate a publishable run.")
        run.validated = timezone.now()
    if next_stage == "Approval":
        if not run.validated:
            raise ValidationError("Independent result validation is required.")
        if run.evidence.test_only or run.evidence.release.system.isolated:
            raise ValidationError("Isolated or test evidence cannot be approved for publication.")
        if not ProfilePublication.objects.filter(system=run.evidence.release.system).exists():
            raise ValidationError("Release an approved public system profile first.")
        if not release_data["consent"] or not release_data["method"] or not release_data["limitations"]:
            raise ValidationError("Record release authorization, method and limitations.")
        if run.correction_of_id and not release_data["correction"]:
            raise ValidationError("A public correction requires its own reason.")
        run.release_notes = {
            "url": public_url(release_data["url"]), "method": release_data["method"],
            "limitations": release_data["limitations"], "freshness": release_data["freshness"],
            "correction": release_data["correction"],
        }
    if next_stage == "Publication":
        if (
            run.evidence.test_only or run.evidence.release.system.isolated or not run.validated
            or replay(run.evidence) != run.computed
        ):
            raise ValidationError("Publication gate rejected the result.")
        snapshot = make_publication(run)
        candidate = snapshot["evidence"]
        keys = ("systemId", "version", "protocolDigest", "datasetRevision", "start", "end")
        active = Publication.objects.exclude(
            run__correction__stage="Publication"
        ).values_list("run_id", "snapshot")
        for prior_id, prior in active:
            if prior_id != run.correction_of_id and all(prior["evidence"][key] == candidate[key] for key in keys):
                raise ValidationError("Create a linked correction with a reason for an existing result.")
        Publication.objects.create(run=run, snapshot=snapshot)
    run.stage = next_stage
    run.save(update_fields=["stage", "release_notes", "validated"])
    audit(actor, "run_transition", run.id, previous=expected, stage=next_stage, reason=reason)
    return run


@transaction.atomic
def publish_profile(actor, system_id, reason, disclosure=None):
    if not actor.is_staff or not actor.has_perm("bench.publish_result"):
        raise PermissionDenied
    system = System.objects.get(pk=system_id)
    if system.isolated or not system.review_date or system.review_date > timezone.localdate():
        raise ValidationError("Use a non-isolated profile with an observed review date.")
    sources = [public_url(line.strip()) for line in system.official_sources.splitlines() if line.strip()]
    if not sources:
        raise ValidationError("An official source is required.")
    disclosure = disclosure or {}
    if system.validation != "UNVERIFIED" and (
        not system.technical_evidence.strip() or not disclosure.get("claim_evidence_url")
    ):
        raise ValidationError("Record reviewed technical evidence and a public citation for an assessed claim.")
    snapshot = {
        "id": system.key, "name": {"en": system.name, "fa": system.name}, "owner": system.owner,
        "website": public_url(system.website) if system.website else "", "sources": sources,
        "category": system.category, "markets": list(system.markets.order_by("pk").values_list("pk", flat=True)),
        "architecture": system.architecture, "status": system.validation, "reviewDate": system.review_date.isoformat(),
        "openness": system.openness, "releases": list(system.release_set.exclude(released=None).order_by("released").values("version", "released")),
    }
    for release in snapshot["releases"]:
        release["released"] = release["released"].isoformat()
    snapshot["technicalProfile"] = {key: disclosure[key] for key in (
        "analysis_engine", "models_used", "dependencies", "data_sources", "infrastructure", "access_api",
        "capabilities",
    ) if disclosure.get(key)}
    if disclosure.get("claim_evidence_url"):
        snapshot["claimEvidenceUrl"] = public_url(disclosure["claim_evidence_url"])
    ProfilePublication.objects.create(system=system, snapshot=snapshot)
    audit(actor, "profile_publication", system.pk, reason=reason)


def export_registry():
    baseline = json.loads(BASE_REGISTRY.read_text(encoding="utf-8"))
    profiles = {item["id"]: item for item in baseline["systems"]}
    for item in ProfilePublication.objects.select_related("system").order_by("pk"):
        if not item.system.isolated:
            profiles[item.snapshot["id"]] = item.snapshot
    published = Publication.objects.select_related("run__evidence__release__system").order_by("pk")
    public = [record.snapshot for record in published if not record.run.evidence.test_only
              and not record.run.evidence.release.system.isolated and record.run.stage == "Publication"]
    known_runs = {item["evidence"]["runId"] for item in public}
    if any(row["runId"] not in known_runs for row in baseline["results"]):
        raise ValidationError("This workspace lacks published runs already present in the static registry.")
    corrected = {item["evidence"]["corrects"] for item in public if item["evidence"]["corrects"]}
    return {
        **baseline,
        "systems": list(profiles.values()),
        "results": [row for item in public if item["evidence"]["runId"] not in corrected
                    for row in item["results"]],
        "evidence": [item["evidence"] for item in public],
    }
