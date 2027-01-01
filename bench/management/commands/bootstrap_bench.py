import json

from django.contrib.auth.models import Group, Permission
from django.core.management.base import BaseCommand
from django.db import transaction

from bench.engine import BASE_REGISTRY
from bench.models import Market, Metric, Release, System


class Command(BaseCommand):
    help = "Initialize approved markets, implemented metric descriptors, candidate profiles and role groups."

    @transaction.atomic
    def handle(self, *args, **options):
        data = json.loads(BASE_REGISTRY.read_text(encoding="utf-8"))
        for market in data["markets"]:
            Market.objects.get_or_create(code=market["id"], defaults={"name": market["name"]["en"]})
        for key, label, definition in (
            ("prediction-coverage", "Prediction coverage", "Non-abstaining predictions / eligible observations."),
            ("directional-balanced-accuracy", "Directional balanced accuracy", "Mean class recall. Abstentions count as misses."),
        ):
            Metric.objects.get_or_create(code=key, defaults={
                "domain": "MT-Intelligence", "label": label, "unit": "%", "definition": definition,
            })
        for candidate in data["systems"]:
            system, _ = System.objects.get_or_create(key=candidate["id"], defaults={
                "name": candidate["name"]["en"], "category": candidate["category"],
                "owner": candidate.get("owner", ""), "website": candidate.get("website", ""),
                "official_sources": "\n".join(candidate.get("sources", [])), "isolated": False,
            })
            for release in candidate.get("releases", ()):
                Release.objects.get_or_create(system=system, version=release["version"], defaults={
                    "released": release["released"], "revision": release["version"],
                })
        catalogue = ("system", "release", "market", "metric", "protocol", "source", "claim", "roadmap", "capability")
        all_view = {f"view_{model}" for model in (*catalogue, "evidence", "run", "publication", "profilepublication", "audit")}
        groups = {
            "Curator": {f"{action}_{model}" for model in catalogue for action in ("add", "change")} | {"add_evidence", "add_run"},
            "Reviewer": {"review_evidence"},
            "Validator": {"validate_result", "change_capability"},
            "Publisher": {"approve_result", "publish_result"},
        }
        for name, actions in groups.items():
            group, _ = Group.objects.get_or_create(name=name)
            permissions = Permission.objects.filter(content_type__app_label="bench", codename__in=all_view | actions)
            group.permissions.set(permissions)
        self.stdout.write("Initialized local catalogue and role groups. Create staff accounts explicitly.")
