from datetime import timedelta

from django import forms
from django.contrib import admin, messages
from django.contrib.admin.sites import AdminSite
from django.contrib.auth.admin import GroupAdmin, UserAdmin
from django.contrib.auth.models import Group, User
from django.core.exceptions import PermissionDenied, ValidationError
from django.db import transaction
from django.http import HttpResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.template.loader import render_to_string
from django.urls import path, reverse
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_safe

from . import engine
from .labels import form_labels, label, localized
from .models import (
    Audit, Capability, Claim, Evidence, LoginWindow, Market, Metric, ProfilePublication, Protocol,
    Publication, Release, Roadmap, Run, Source, System,
)


class Workspace(AdminSite):
    site_header = "MT-Bench Admin"
    site_title = "MT-Bench Admin"
    index_title = localized("Evaluation workspace")
    index_template = "bench/workspace.html"

    def get_app_list(self, request, app_label=None):
        apps = super().get_app_list(request, app_label)
        for app in apps:
            app["name"] = label(app["name"])
            for model in app["models"]:
                model["name"] = label(model["name"])
        return apps

    def index(self, request, extra_context=None):
        available = {
            model["object_name"]: model for app in self.get_app_list(request) for model in app["models"]
        }
        sections = [
            ("System catalogue", ("System", "Release", "Capability", "Market", "Source")),
            ("Evaluation", ("Protocol", "Metric", "Evidence", "Run")),
            ("Review and publication", ("Claim", "Publication", "ProfilePublication", "Audit")),
            ("Workspace governance", ("Roadmap", "User", "Group")),
        ]
        groups = [(label(title), [available[key] for key in keys if key in available]) for title, keys in sections]
        counts = []
        for name, key, model in [
            ("Evidence records", "Evidence", Evidence),
            ("Benchmark runs", "Run", Run),
            ("Public result snapshots", "Publication", Publication),
        ]:
            if key in available:
                counts.append((label(name), model.objects.count()))
        context = {
            **(extra_context or {}), "groups": groups, "counts": counts, "local": label("Local workspace"),
        }
        return super().index(request, context)

    @method_decorator(csrf_protect)
    def login(self, request, extra_context=None):
        if request.method == "POST" and not self.has_permission(request):
            with transaction.atomic():
                now = timezone.now()
                window, _ = LoginWindow.objects.get_or_create(
                    address=request.META["REMOTE_ADDR"], defaults={"started": now}
                )
                if now - window.started >= timedelta(minutes=5):
                    window.started, window.attempts = now, 0
                if window.attempts >= 8:
                    return HttpResponse("Login temporarily limited. Try again in five minutes.", status=429)
                window.attempts += 1
                window.save()
            response = super().login(request, extra_context)
            if self.has_permission(request):
                LoginWindow.objects.filter(address=request.META["REMOTE_ADDR"]).delete()
                engine.audit(request.user, "login", request.user.pk)
            else:
                engine.audit(None, "login_failed", "local workspace")
            return response
        return super().login(request, extra_context)


workspace = Workspace()


class LoggedAdmin(admin.ModelAdmin):
    list_per_page = 30

    def has_delete_permission(self, request, obj=None):
        return False

    def get_form(self, request, obj=None, change=False, **kwargs):
        original = super().get_form(request, obj, change=change, **kwargs)

        class LocalForm(original):
            def __init__(self, *args, **kwargs):
                super().__init__(*args, **kwargs)
                form_labels(self)

        return LocalForm

    def log_addition(self, request, obj, message):
        super().log_addition(request, obj, message)
        engine.audit(request.user, "created", f"{obj._meta.label_lower}/{obj.pk}")

    def log_change(self, request, obj, message):
        super().log_change(request, obj, message)
        engine.audit(request.user, "changed", f"{obj._meta.label_lower}/{obj.pk}", fields=message)


class ReadOnly(LoggedAdmin):
    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


class ReasonForm(forms.Form):
    reason = forms.CharField(max_length=500, min_length=8, widget=forms.Textarea(attrs={"rows": 3}))


class ProfileForm(ReasonForm):
    confirm = forms.BooleanField(label="I authorize release of the displayed profile fields and release dates")
    analysis_engine = forms.CharField(max_length=300, required=False)
    models_used = forms.CharField(max_length=300, required=False)
    dependencies = forms.CharField(max_length=300, required=False)
    data_sources = forms.CharField(max_length=300, required=False)
    infrastructure = forms.CharField(max_length=300, required=False)
    access_api = forms.CharField(max_length=300, required=False)
    capabilities = forms.CharField(max_length=300, required=False)
    claim_evidence_url = forms.URLField(required=False, label="Public evidence for assessed claims")


@admin.register(System, site=workspace)
class SystemAdmin(LoggedAdmin):
    list_display = ("name", "category", "architecture", "validation", "review_date", "isolated")
    list_filter = ("architecture", "validation", "isolated")
    search_fields = ("name", "key", "owner")
    readonly_fields = ("publish_profile",)
    filter_horizontal = ("markets",)

    @admin.display(description="Public profile")
    def publish_profile(self, obj):
        if obj.pk:
            return format_html('<a href="{}">Review profile release</a>',
                               reverse("admin:bench_profile_release", args=[obj.pk]))
        return "Save the profile first."

    def get_readonly_fields(self, request, obj=None):
        if obj and (obj.release_set.filter(evidence__isnull=False).exists() or obj.profilepublication_set.exists()):
            return (*self.readonly_fields, "key", "isolated")
        return self.readonly_fields

    def get_urls(self):
        return [path("<int:object_id>/release-profile/", self.admin_site.admin_view(self.release_view),
                     name="bench_profile_release"), *super().get_urls()]

    def release_view(self, request, object_id):
        system = get_object_or_404(System, pk=object_id)
        if not request.user.has_perm("bench.publish_result"):
            raise PermissionDenied
        form = form_labels(ProfileForm(request.POST if request.method == "POST" else None))
        if request.method == "POST" and form.is_valid():
            try:
                engine.publish_profile(request.user, system.pk, form.cleaned_data["reason"], form.cleaned_data)
            except ValidationError as error:
                engine.audit(request.user, "profile_release_rejected", system.pk)
                form.add_error(None, error)
            else:
                self.message_user(request, "Profile approved for the local public export.", messages.SUCCESS)
                return redirect("admin:bench_system_change", system.pk)
        return render(request, "bench/review.html", {
            **self.admin_site.each_context(request), "title": label("Review profile release"), "form": form,
            "record": system, "summary": f"{system.name} · {system.owner} · {system.category} · {system.architecture} · "
            f"{system.openness} · {system.validation} · {system.review_date} · {system.website}",
            "submit": label("Record decision"),
            "sources": system.official_sources.splitlines(),
            "releases": system.release_set.exclude(released=None).order_by("released"),
            "markets": system.markets.order_by("pk"),
        })


@admin.register(Release, site=workspace)
class ReleaseAdmin(LoggedAdmin):
    list_display = ("system", "version", "revision", "released")
    search_fields = ("system__name", "version", "revision")

    def has_change_permission(self, request, obj=None):
        return (not obj or not obj.evidence_set.exists()) and super().has_change_permission(request, obj)


@admin.register(Protocol, site=workspace)
class ProtocolAdmin(LoggedAdmin):
    list_display = ("key", "version", "market", "mode")
    list_filter = ("market", "mode")

    def has_change_permission(self, request, obj=None):
        return (not obj or not obj.evidence_set.exists()) and super().has_change_permission(request, obj)


class EvidenceForm(forms.ModelForm):
    evidence_json = forms.FileField(help_text="Authorized UTF-8 JSON packet, up to 2 MB.")
    expected_digest = forms.RegexField(r"\A[a-f0-9]{64}\Z", min_length=64, max_length=64, label="Expected SHA-256")

    class Meta:
        model = Evidence
        fields = ("source", "release", "protocol", "test_only", "evidence_json", "expected_digest")

    def clean(self):
        data = super().clean()
        if all(key in data for key in self.Meta.fields):
            payload, identity, snapshot = engine.prepare_import(
                data["source"], data["release"], data["protocol"], data["evidence_json"],
                data["expected_digest"], data["test_only"],
            )
            self.instance.payload = payload
            self.instance.dataset_digest = identity
            self.instance.digest = data["expected_digest"]
            self.instance.snapshot = snapshot
            self.instance.original_name = data["evidence_json"].name[:160]
        return data


@admin.register(Evidence, site=workspace)
class EvidenceAdmin(LoggedAdmin):
    form = EvidenceForm
    list_display = ("release", "source", "protocol", "collected", "test_only")
    list_filter = ("test_only", "protocol__market", "source__kind")
    search_fields = ("id", "digest", "release__system__name")
    edit_fields = ("id", "source", "release", "protocol", "test_only", "original_name", "digest",
                   "dataset_digest", "collected", "snapshot", "download_file")

    def get_fields(self, request, obj=None):
        return self.edit_fields if obj else EvidenceForm.Meta.fields

    def get_readonly_fields(self, request, obj=None):
        return self.edit_fields if obj else ()

    def has_change_permission(self, request, obj=None):
        return obj is None and super().has_change_permission(request, obj)

    @admin.display(description="Original evidence")
    def download_file(self, obj):
        return format_html('<a href="{}">Download private evidence</a>',
                           reverse("admin:bench_evidence_download", args=[obj.pk]))

    def get_urls(self):
        return [path("<uuid:evidence_id>/download/", self.admin_site.admin_view(self.download),
                     name="bench_evidence_download"), *super().get_urls()]

    @method_decorator(require_safe)
    def download(self, request, evidence_id):
        evidence = get_object_or_404(Evidence, pk=evidence_id)
        if not self.has_view_permission(request, evidence):
            raise PermissionDenied
        engine.audit(request.user, "evidence_downloaded", evidence.pk)
        return HttpResponse(bytes(evidence.payload), content_type="application/octet-stream", headers={
            "Content-Disposition": f'attachment; filename="{evidence.pk}.json"',
        })


class RunForm(forms.ModelForm):
    class Meta:
        model = Run
        fields = ("evidence", "correction_of")

    def clean(self):
        data = super().clean()
        evidence, prior = data.get("evidence"), data.get("correction_of")
        if evidence and prior:
            current, original = evidence.snapshot, prior.evidence.snapshot
            if prior.stage != "Publication" or any(current[key] != original[key] for key in ("system", "version", "protocol")):
                raise ValidationError("Corrections must reference a published run for the same system, version and protocol.")
        return data


class StageForm(ReasonForm):
    expected = forms.CharField(widget=forms.HiddenInput)


class ApprovalForm(StageForm):
    consent = forms.BooleanField(label="Evidence and public metadata are authorized for release")
    url = forms.URLField(label="Public evidence source URL")
    method = forms.CharField(max_length=500, widget=forms.Textarea(attrs={"rows": 2}))
    limitations = forms.CharField(max_length=500, widget=forms.Textarea(attrs={"rows": 2}))
    correction = forms.CharField(max_length=300, required=False, label="Public correction reason")
    freshness = forms.ChoiceField(choices=[(value, value) for value in ("Current", "Stale", "Unknown")])


@admin.register(Run, site=workspace)
class RunAdmin(LoggedAdmin):
    form = RunForm
    list_display = ("id", "evidence", "stage", "created", "outcome")
    list_filter = ("stage", "evidence__test_only")
    search_fields = ("id", "evidence__release__system__name")
    review_fields = ("id", "evidence", "correction_of", "stage", "created", "created_by", "outcome",
                     "execution_report", "error", "validated", "release_notes", "workflow")

    @admin.display(description="Engine outcome")
    def outcome(self, obj):
        return label("Error" if obj.error else ("Replay complete" if obj.computed else "Pending"))

    @admin.display(description="Execution report")
    def execution_report(self, obj):
        return mark_safe(render_to_string("bench/run_report.html", {
            "computed": obj.computed, "test_only": obj.evidence.test_only, "input_digest": obj.evidence.digest,
            "scope_label": label("Isolated test evidence"), "period_label": label("Evaluation period"),
            "missing_label": label("Data limitation"), "abstentions_label": label("Abstentions"),
        }))

    @admin.display(description="Review")
    def workflow(self, obj):
        if obj.stage not in engine.STEPS or obj.error:
            return obj.stage
        return format_html('<a href="{}">Open review workflow</a>',
                           reverse("admin:bench_run_review", args=[obj.pk]))

    def get_fields(self, request, obj=None):
        return self.review_fields if obj else RunForm.Meta.fields

    def get_readonly_fields(self, request, obj=None):
        return self.review_fields if obj else ()

    def has_change_permission(self, request, obj=None):
        return obj is None and super().has_change_permission(request, obj)

    def save_model(self, request, obj, form, change):
        obj.created_by = request.user
        engine.execute(request.user, obj)

    def get_urls(self):
        return [path("<uuid:run_id>/review/", self.admin_site.admin_view(self.review_view),
                     name="bench_run_review"), *super().get_urls()]

    def review_view(self, request, run_id):
        run = get_object_or_404(Run, pk=run_id)
        if not self.has_view_permission(request, run):
            raise PermissionDenied
        step = engine.STEPS.get(run.stage)
        if not step or not request.user.has_perm(f"bench.{step[1]}"):
            raise PermissionDenied
        target = step[0]
        form_type = ApprovalForm if target == "Approval" else StageForm
        form = form_labels(form_type(request.POST if request.method == "POST" else None, initial={"expected": run.stage}))
        if request.method == "POST" and form.is_valid():
            try:
                engine.transition(request.user, run.pk, form.cleaned_data["expected"],
                                  form.cleaned_data["reason"], form.cleaned_data)
            except ValidationError as error:
                engine.audit(request.user, "run_transition_rejected", run.pk, attempted=target)
                form.add_error(None, error)
            else:
                self.message_user(request, f"Run moved to {target}.", messages.SUCCESS)
                return redirect("admin:bench_run_change", run.pk)
        return render(request, "bench/review.html", {
            **self.admin_site.each_context(request), "title": f"{run.stage} → {target}", "form": form,
            "record": run, "summary": f"{run.evidence} · {'TEST ONLY' if run.evidence.test_only else 'Reviewable evidence'}",
            "metrics": run.computed.get("metrics"),
            "submit": label("Record decision"),
        })


@admin.register(Audit, site=workspace)
class AuditAdmin(ReadOnly):
    list_display = ("created", "actor", "action", "target")
    list_filter = ("action",)
    search_fields = ("target",)


@admin.register(Publication, ProfilePublication, site=workspace)
class PublicationAdmin(ReadOnly):
    list_display = ("__str__", "created")


@admin.register(Claim, site=workspace)
class ClaimAdmin(LoggedAdmin):
    list_display = ("system", "claim", "status", "review_date")
    list_filter = ("status",)
    search_fields = ("claim", "system__name")


@admin.register(Capability, site=workspace)
class CapabilityAdmin(LoggedAdmin):
    list_display = ("release", "key", "channel", "market_scope", "readiness", "performance")
    list_filter = ("required", "readiness", "performance")
    search_fields = ("key", "task", "channel")

    def save_model(self, request, obj, form, change):
        if obj.performance == "VERIFIED" and (
            not request.user.has_perm("bench.validate_result") or not obj.evidence.source.authorized
        ):
            raise PermissionDenied
        super().save_model(request, obj, form, change)


class SuperuserOnly(LoggedAdmin):
    def has_module_permission(self, request):
        return request.user.is_superuser

    def has_view_permission(self, request, obj=None):
        return request.user.is_superuser

    def has_add_permission(self, request):
        return request.user.is_superuser

    def has_change_permission(self, request, obj=None):
        return request.user.is_superuser


@admin.register(User, site=workspace)
class AccountAdmin(SuperuserOnly, UserAdmin):
    def user_change_password(self, request, id, form_url=""):
        if not request.user.is_superuser:
            raise PermissionDenied
        response = super().user_change_password(request, id, form_url)
        if request.method == "POST" and response.status_code == 302:
            engine.audit(request.user, "password_changed", id)
        return response


workspace.register(Group, type("RoleAdmin", (SuperuserOnly, GroupAdmin), {}))
workspace.register([Source, Market, Metric, Roadmap], LoggedAdmin)
