import uuid

from django.conf import settings
from django.core.validators import RegexValidator
from django.db import models

ARCHITECTURES = [(name, name) for name in (
    "Native Engine", "API-Based", "Hybrid", "AI Wrapper", "Unknown"
)]
CLAIM_STATES = [(name, name) for name in (
    "VERIFIED", "PARTIALLY VERIFIED", "UNVERIFIED", "CONTRADICTED"
)]
MODES = [(code, label) for code, label in (
    ("historical", "Historical"), ("prospective", "Prospective"),
    ("paper", "Paper trading"), ("live", "Live trading"),
)]
DOMAINS = [(name, name) for name in (
    "MT-Data", "MT-Intelligence", "MT-Signal", "MT-Trading", "MT-Risk", "MT-Engineering", "MT-Product"
)]
IDENTIFIER = RegexValidator(r"\A[A-Za-z0-9][A-Za-z0-9_.-]*\Z", "Use ASCII letters, digits, dots, underscores or hyphens.")
DIGEST = RegexValidator(r"\A[a-f0-9]{64}\Z", "Enter a lowercase SHA-256 digest.")


class System(models.Model):
    key = models.SlugField(unique=True)
    name = models.CharField(max_length=120)
    owner = models.CharField(max_length=120, blank=True)
    website = models.URLField(blank=True)
    official_sources = models.TextField(blank=True, help_text="Public HTTPS links, one per line.")
    category = models.CharField(max_length=100)
    markets = models.ManyToManyField("Market", blank=True)
    architecture = models.CharField(max_length=32, choices=ARCHITECTURES, default="Unknown")
    analysis_engine = models.TextField(blank=True)
    models_used = models.TextField(blank=True)
    dependencies = models.TextField(blank=True)
    data_sources = models.TextField(blank=True)
    infrastructure = models.TextField(blank=True)
    access_api = models.TextField(blank=True)
    openness = models.CharField(max_length=100, blank=True)
    review_date = models.DateField(null=True, blank=True)
    technical_evidence = models.TextField(blank=True)
    operational_evidence = models.TextField(blank=True)
    validation = models.CharField(max_length=24, choices=CLAIM_STATES, default="UNVERIFIED")
    isolated = models.BooleanField(default=True, help_text="Isolated systems can never be released.")

    def __str__(self):
        return self.name


class Release(models.Model):
    system = models.ForeignKey(System, on_delete=models.PROTECT)
    version = models.CharField(max_length=80, validators=[IDENTIFIER])
    released = models.DateField(null=True, blank=True)
    revision = models.CharField(max_length=128, validators=[IDENTIFIER])
    capabilities = models.TextField(blank=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["system", "version"], name="unique_release")]

    def __str__(self):
        return f"{self.system} / {self.version}"


class Market(models.Model):
    code = models.CharField(primary_key=True, max_length=32, validators=[IDENTIFIER])
    name = models.CharField(max_length=120)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.code


class Metric(models.Model):
    code = models.SlugField(primary_key=True)
    domain = models.CharField(max_length=20, choices=DOMAINS)
    label = models.CharField(max_length=120)
    unit = models.CharField(max_length=20)
    definition = models.TextField()
    higher_is_better = models.BooleanField(default=True)

    def __str__(self):
        return self.label


class Protocol(models.Model):
    key = models.SlugField()
    version = models.CharField(max_length=40, validators=[IDENTIFIER])
    market = models.ForeignKey(Market, on_delete=models.PROTECT)
    mode = models.CharField(max_length=16, choices=MODES)
    instructions = models.TextField(help_text="Declare cohort rules, input constraints and metric procedure.")
    limitations = models.TextField()

    class Meta:
        constraints = [models.UniqueConstraint(fields=["key", "version"], name="unique_protocol")]

    def __str__(self):
        return f"{self.key} / {self.version}"


class Source(models.Model):
    KINDS = [(name, name) for name in (
        "Local export", "GitHub", "Server", "Authorized API", "Market data", "Journal", "Website or bot", "Public research",
    )]
    name = models.CharField(max_length=120)
    kind = models.CharField(max_length=32, choices=KINDS)
    revision = models.CharField(max_length=128, validators=[IDENTIFIER])
    provenance = models.TextField()
    authorized = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.name} / {self.revision}"


class Evidence(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    source = models.ForeignKey(Source, on_delete=models.PROTECT)
    release = models.ForeignKey(Release, on_delete=models.PROTECT)
    protocol = models.ForeignKey(Protocol, on_delete=models.PROTECT)
    original_name = models.CharField(max_length=160)
    digest = models.CharField(max_length=64, validators=[DIGEST])
    dataset_digest = models.CharField(max_length=64, validators=[DIGEST])
    payload = models.BinaryField(editable=False)
    snapshot = models.JSONField(editable=False)
    collected = models.DateTimeField(auto_now_add=True)
    test_only = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.release} / {self.id}"


class Run(models.Model):
    STAGES = [(value, value) for value in ("Draft", "Evidence Review", "Validation", "Approval", "Publication")]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    evidence = models.ForeignKey(Evidence, on_delete=models.PROTECT)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    created = models.DateTimeField(auto_now_add=True)
    stage = models.CharField(max_length=20, choices=STAGES, default="Draft")
    computed = models.JSONField(default=dict)
    error = models.TextField(blank=True)
    validated = models.DateTimeField(null=True, blank=True)
    correction_of = models.OneToOneField("self", null=True, blank=True, on_delete=models.PROTECT, related_name="correction")
    release_notes = models.JSONField(default=dict)

    class Meta:
        permissions = [
            ("review_evidence", "Can review run evidence"),
            ("validate_result", "Can validate run results"),
            ("approve_result", "Can approve run results"),
            ("publish_result", "Can publish run results"),
        ]

    def __str__(self):
        return str(self.id)


class Publication(models.Model):
    run = models.OneToOneField(Run, on_delete=models.PROTECT)
    created = models.DateTimeField(auto_now_add=True)
    snapshot = models.JSONField()

    def __str__(self):
        return str(self.run_id)


class ProfilePublication(models.Model):
    system = models.ForeignKey(System, on_delete=models.PROTECT)
    created = models.DateTimeField(auto_now_add=True)
    snapshot = models.JSONField()

    def __str__(self):
        return str(self.system)


class Claim(models.Model):
    system = models.ForeignKey(System, on_delete=models.PROTECT)
    claim = models.CharField(max_length=240)
    status = models.CharField(max_length=24, choices=CLAIM_STATES, default="UNVERIFIED")
    evidence_reference = models.TextField(blank=True)
    review_date = models.DateField(null=True, blank=True)

    def clean(self):
        from django.core.exceptions import ValidationError

        if self.status != "UNVERIFIED" and (not self.evidence_reference.strip() or not self.review_date):
            raise ValidationError("Record evidence and a review date for this status.")

    def __str__(self):
        return self.claim


class Capability(models.Model):
    release = models.ForeignKey(Release, on_delete=models.PROTECT)
    key = models.SlugField()
    channel = models.CharField(max_length=80)
    market_scope = models.CharField(max_length=80, help_text="Approved market code or explicit cross-market scope.")
    task = models.CharField(max_length=180)
    access_conditions = models.TextField(blank=True)
    required = models.BooleanField(default=False)
    declared_availability = models.CharField(max_length=12, choices=[
        (state, state) for state in ("Present", "Absent", "Unknown")
    ], default="Unknown")
    declaration_source = models.CharField(max_length=300, blank=True)
    readiness = models.CharField(max_length=12, choices=[
        (state, state) for state in ("Ready", "Limited", "Unavailable", "Unknown")
    ], default="Unknown")
    assessed_at = models.DateField(null=True, blank=True)
    evidence = models.ForeignKey(Evidence, on_delete=models.PROTECT, null=True, blank=True)
    performance = models.CharField(max_length=20, choices=[
        (state, state) for state in ("NOT BENCHMARKED", "UNVERIFIED", "VERIFIED")
    ], default="NOT BENCHMARKED")
    outcome = models.TextField(blank=True)

    class Meta:
        constraints = [models.UniqueConstraint(
            fields=["release", "key", "channel", "market_scope"], name="unique_capability_slice",
        )]

    def clean(self):
        from django.core.exceptions import ValidationError

        if self.evidence_id and self.evidence.release_id != self.release_id:
            raise ValidationError("Capability evidence must belong to this release.")
        if self.readiness != "Unknown" and not self.assessed_at:
            raise ValidationError("Record a date for observed readiness.")
        if self.performance == "VERIFIED" and (
            not self.evidence_id or self.evidence.test_only or not self.assessed_at or not self.outcome.strip()
        ):
            raise ValidationError("Verified performance requires assessed, non-test evidence and an outcome.")
        if self.performance == "VERIFIED":
            observation = self.evidence.snapshot.get("product_observation", {})
            if observation.get("channel") != self.channel or observation.get("task") != self.task:
                raise ValidationError("Verification requires a product observation for this same channel and task.")

    def __str__(self):
        return f"{self.release} / {self.key} / {self.channel}"


class Roadmap(models.Model):
    title = models.CharField(max_length=160)
    state = models.CharField(max_length=80)
    decision = models.TextField()

    def __str__(self):
        return self.title


class Audit(models.Model):
    created = models.DateTimeField(auto_now_add=True)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL)
    action = models.CharField(max_length=60)
    target = models.CharField(max_length=180)
    details = models.JSONField(default=dict)

    class Meta:
        ordering = ["-id"]

    def __str__(self):
        return f"{self.action} / {self.target}"


class LoginWindow(models.Model):
    address = models.CharField(max_length=45, primary_key=True)
    started = models.DateTimeField()
    attempts = models.PositiveIntegerField(default=0)
