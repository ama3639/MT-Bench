import secrets
from datetime import date

from django.contrib.auth.models import Group, User
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import Client, TestCase
from django.urls import reverse

from . import engine
from .models import Audit, Capability, Evidence, Market, ProfilePublication, Protocol, Publication, Release, Run, Source, System


class PlatformTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("bootstrap_bench", verbosity=0)
        cls.curator = User.objects.create_user("curator", is_staff=True)
        cls.reviewer = User.objects.create_user("reviewer", is_staff=True)
        cls.validator = User.objects.create_user("validator", is_staff=True)
        cls.publisher = User.objects.create_user("publisher", is_staff=True)
        for name, user in (("Curator", cls.curator), ("Reviewer", cls.reviewer),
                           ("Validator", cls.validator), ("Publisher", cls.publisher)):
            user.groups.add(Group.objects.get(name=name))
        cls.system = System.objects.create(key="isolated-case", name="Isolated case", category="Test")
        cls.release = Release.objects.create(system=cls.system, version="1", revision="test-1")
        cls.protocol = Protocol.objects.create(
            key="recorded-test", version="1", market=Market.objects.get(pk="MT-Crypto"), mode="historical",
            instructions="Review isolated recorded direction decisions.", limitations="Isolated fixture.",
        )
        cls.source = Source.objects.create(
            name="Isolated evidence", kind="Local export", revision="1",
            provenance="Generated within the private test database.", authorized=True,
        )

    def packet(self, predictions=("down", None, "up")):
        return engine.canonical({
            "schema": engine.REVISION, "dataset_revision": "isolated-1",
            "start": "2024-01-01T00:00:00Z", "end": "2024-01-02T00:00:00Z",
            "rows": [{"id": label, "time": "2024-01-01T01:00:00Z", "actual": label, "predicted": prediction}
                     for label, prediction in zip(engine.LABELS, predictions, strict=True)],
        })

    def evidence_request(self, payload, digest=None, test_only=True):
        return self.client.post(reverse("admin:bench_evidence_add"), {
            "source": self.source.pk, "release": self.release.pk, "protocol": self.protocol.pk,
            "evidence_json": SimpleUploadedFile("case.json", payload, "application/json"),
            "expected_digest": digest or engine.digest(payload), "test_only": "on" if test_only else "",
            "_save": "Save",
        })

    def advance(self, run, user, expected, **fields):
        self.client.force_login(user)
        return self.client.post(reverse("admin:bench_run_review", args=[run.pk]), {
            "expected": expected, "reason": "Isolated review in the test database", **fields,
        })

    def test_admin_import_run_review_and_isolation(self):
        self.client.force_login(self.curator)
        packet = self.packet()
        response = self.evidence_request(packet)
        self.assertEqual(response.status_code, 302, response.content[:200])
        evidence = Evidence.objects.get()
        self.assertEqual(evidence.digest, engine.digest(packet))
        self.assertNotEqual(evidence.digest, evidence.dataset_digest)
        for _ in range(2):
            self.assertEqual(self.client.post(reverse("admin:bench_run_add"), {
                "evidence": evidence.pk, "_save": "Save",
            }).status_code, 302)
        first, second = Run.objects.order_by("created")
        self.assertNotEqual(first.pk, second.pk)
        self.assertEqual(first.computed, second.computed)
        self.assertEqual(first.computed["abstentions"], 1)
        self.assertEqual([metric["value"] for metric in first.computed["metrics"]], [66.66666667] * 2)
        self.assertEqual(self.advance(first, self.curator, "Draft").status_code, 403)
        self.assertEqual(self.advance(first, self.reviewer, "Draft").status_code, 302)
        self.assertEqual(self.advance(first, self.reviewer, "Draft").status_code, 403)
        self.assertEqual(self.advance(first, self.validator, "Evidence Review").status_code, 302)
        failure = self.advance(first, self.publisher, "Validation", consent="on",
                               url="https://example.com/evidence", method="Offline replay",
                               limitations="Fixture only", freshness="Unknown")
        self.assertContains(failure, "Isolated or test evidence cannot be approved")
        first.refresh_from_db()
        self.assertEqual(first.stage, "Validation")
        self.assertIsNotNone(first.validated)
        self.assertEqual(Publication.objects.count(), 0)
        self.assertEqual(engine.export_registry()["results"], [])
        self.assertEqual(engine.export_registry()["evidence"], [])
        self.assertTrue(Audit.objects.filter(action="run_transition").exists())
        self.assertTrue(Audit.objects.filter(action="run_executed").exists())

    def test_upload_constraints_and_immutable_objects(self):
        self.client.force_login(self.curator)
        packet = self.packet()
        self.assertContains(self.evidence_request(packet, "a" * 64), "differs from the declared")
        self.assertContains(self.evidence_request(packet, test_only=False), "test-only")
        malformed = packet.replace(b'"dataset_revision":"isolated-1"', b'"dataset_revision":"a","dataset_revision":"b"')
        self.assertContains(self.evidence_request(malformed), "Duplicate JSON field")
        self.assertFalse(Evidence.objects.exists())
        self.assertEqual(self.evidence_request(packet).status_code, 302)
        evidence = Evidence.objects.get()
        for url, data in [
            (reverse("admin:bench_evidence_change", args=[evidence.pk]), {"test_only": ""}),
            (reverse("admin:bench_release_change", args=[self.release.pk]), {"version": "overwritten"}),
            (reverse("admin:bench_protocol_change", args=[self.protocol.pk]), {"mode": "live"}),
        ]:
            self.assertEqual(self.client.post(url, data).status_code, 403)
        evidence.refresh_from_db()
        self.assertTrue(evidence.test_only)

    def test_replay_digest_error_is_audited(self):
        self.client.force_login(self.curator)
        self.assertEqual(self.evidence_request(self.packet()).status_code, 302)
        evidence = Evidence.objects.get()
        Evidence.objects.filter(pk=evidence.pk).update(payload=b"damaged")
        self.assertEqual(self.client.post(reverse("admin:bench_run_add"), {"evidence": evidence.pk}).status_code, 302)
        self.assertIn("digest mismatch", Run.objects.get().error)
        self.assertTrue(Audit.objects.filter(action="run_failed").exists())

    def test_dataset_identity_ignores_predictions_but_covers_window(self):
        packet = engine.inspect_packet(self.packet())
        different = engine.inspect_packet(self.packet(("up", "up", "up")))
        self.assertEqual(engine.dataset_identity(packet), engine.dataset_identity(different))
        different["end"] = "2024-01-03T00:00:00Z"
        self.assertNotEqual(engine.dataset_identity(packet), engine.dataset_identity(different))
        with self.assertRaises(ValidationError):
            engine.public_url("https://example.com/export?token=private")

    def test_private_routes_csrf_and_role_boundaries(self):
        url = reverse("admin:bench_system_add")
        private = Client(enforce_csrf_checks=True)
        self.assertEqual(private.get(url).status_code, 302)
        self.assertEqual(private.get(url, HTTP_X_FORWARDED_FOR="127.0.0.1").status_code, 403)
        self.assertEqual(private.get(url, REMOTE_ADDR="192.0.2.5").status_code, 403)
        self.assertEqual(private.post(url, {}, CONTENT_LENGTH="2200001").status_code, 413)
        private.force_login(self.curator)
        self.assertEqual(private.get(url).status_code, 200)
        self.assertEqual(private.post(url, {"key": "forbidden"}).status_code, 403)
        self.assertEqual(private.get(reverse("admin:auth_user_changelist")).status_code, 403)
        private.force_login(self.validator)
        self.assertEqual(private.get(url).status_code, 403)
        private.force_login(User.objects.create_user("nonstaff"))
        self.assertEqual(private.get(url).status_code, 302)

    def test_login_csrf_session_and_throttling(self):
        password = secrets.token_urlsafe(24)
        self.curator.set_password(password)
        self.curator.save()
        client = Client(enforce_csrf_checks=True)
        login = reverse("admin:login")
        self.assertEqual(client.post(login, {"username": self.curator.username}).status_code, 403)

        def submit(password):
            page = client.get(login)
            return client.post(login, {
                "username": self.curator.username, "password": password,
                "csrfmiddlewaretoken": page.context["csrf_token"], "next": "/admin/",
            })

        response = submit(password)
        self.assertEqual(response.status_code, 302)
        self.assertTrue(response.cookies["mtbench_admin"]["httponly"])
        self.assertEqual(response.cookies["mtbench_admin"]["samesite"], "Strict")
        self.assertTrue(Audit.objects.filter(action="login").exists())
        attacker = Client(enforce_csrf_checks=True)
        client = attacker
        for _ in range(8):
            self.assertEqual(submit("wrong").status_code, 200)
        self.assertEqual(submit("wrong").status_code, 429)

    def test_profile_release_rules(self):
        self.client.force_login(self.publisher)
        url = reverse("admin:bench_profile_release", args=[self.system.pk])
        self.assertContains(self.client.post(url, {"confirm": "on", "reason": "Isolated profile review"}),
                            "non-isolated profile")
        self.assertNotIn(self.system.key, [item["id"] for item in engine.export_registry()["systems"]])

    def test_catalogue_edit_and_authorized_download(self):
        self.client.force_login(self.curator)
        created = self.client.post(reverse("admin:bench_system_add"), {
            "name": "Isolated catalogue test", "key": "isolated-catalogue-test",
            "category": "QA", "architecture": "Unknown", "validation": "UNVERIFIED", "isolated": "on",
        })
        self.assertEqual(created.status_code, 302)
        system = System.objects.get(key="isolated-catalogue-test")
        created = self.client.post(reverse("admin:bench_release_add"), {
            "system": system.pk, "version": "qa-1", "revision": "fixture-1",
        })
        self.assertEqual(created.status_code, 302)
        self.assertEqual(system.release_set.get().revision, "fixture-1")
        packet = self.packet()
        self.assertEqual(self.evidence_request(packet).status_code, 302)
        evidence = Evidence.objects.get()
        url = reverse("admin:bench_evidence_download", args=[evidence.pk])
        self.assertEqual(self.client.get(url).content, packet)
        self.assertTrue(Audit.objects.filter(action="evidence_downloaded").exists())
        self.client.force_login(User.objects.create_user("external"))
        self.assertEqual(self.client.get(url).status_code, 302)

    def test_product_evidence_and_capability_matrix(self):
        self.client.force_login(self.curator)
        packet = engine.canonical({
            "schema": engine.PRODUCT_OBSERVATION, "observed_at": "2024-01-01T00:00:00Z",
            "channel": "Bale", "task": "Inspect an analytical summary", "outcome": "Isolated observation",
        })
        self.assertEqual(self.evidence_request(packet).status_code, 302)
        evidence = Evidence.objects.get()
        response = self.client.post(reverse("admin:bench_capability_add"), {
            "release": self.release.pk, "key": "summary", "channel": "Bale", "market_scope": "MT-Crypto",
            "task": "Inspect an analytical summary", "declared_availability": "Present",
            "readiness": "Limited", "assessed_at": "2024-01-01", "evidence": evidence.pk,
            "performance": "UNVERIFIED", "outcome": "Observed in isolation",
        })
        self.assertEqual(response.status_code, 302)
        self.assertFalse(Capability.objects.get().required)
        with self.assertRaisesMessage(ValidationError, "do not contain directional predictions"):
            engine.replay(evidence)

    def test_simulated_publication_and_correction_in_private_test_db(self):
        # Exercise the non-test branch entirely in Django's disposable database.
        # This transaction never exports a registry or writes public artifacts.
        system = System.objects.get(key="trendspider")
        system.review_date = date(2024, 1, 1)
        system.save()
        engine.publish_profile(self.publisher, system.pk, "Review of the supplied official identity metadata")
        self.assertEqual(ProfilePublication.objects.get().snapshot["id"], "trendspider")
        self.release = Release.objects.create(system=system, version="isolated-simulation", revision="ref-1")
        self.client.force_login(self.curator)
        self.assertEqual(self.evidence_request(self.packet(), test_only=False).status_code, 302)
        evidence = Evidence.objects.get()

        def publish(prior=None):
            run = Run(evidence=evidence, created_by=self.curator, correction_of=prior)
            engine.execute(self.curator, run)
            reason = "Simulated review in the private in-memory database"
            engine.transition(self.reviewer, run.pk, "Draft", reason, {})
            engine.transition(self.validator, run.pk, "Evidence Review", reason, {})
            engine.transition(self.publisher, run.pk, "Validation", reason, {
                "consent": True, "url": "https://example.com/simulation", "method": "Local simulation",
                "limitations": "Isolated branch test", "freshness": "Unknown", "correction": "Simulate revision",
            })
            engine.transition(self.publisher, run.pk, "Approval", reason, {})
            return run

        initial = publish()
        with self.assertRaisesMessage(ValidationError, "linked correction"):
            publish()
        updated = publish(initial)
        self.assertEqual(Publication.objects.count(), 2)
        for publication in Publication.objects.all():
            self.assertNotIn("payload", str(publication.snapshot))
            self.assertNotIn("source_provenance", str(publication.snapshot))
        self.assertEqual(Publication.objects.get(run=updated).snapshot["evidence"]["corrects"], str(initial.pk))
