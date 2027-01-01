# MT-Bench platform and local runbook

Software 0.2.0 · MT-Bench v1.0 Draft

## Boundaries and data flow

| Surface | Runtime | Storage and responsibilities |
| --- | --- | --- |
| Public | Static HTML, CSS and JavaScript under `docs/` | Loads only its static publication JSON. Shows candidates, declared coverage, release evidence, exact comparison cohorts and reviewed results. |
| Admin | Django on loopback | Uses the framework's account, session, CSRF, form and role facilities. Stores operational records and workflow events in the private SQLite database. |
| Engine | Local Python services used by Django | Imports authorized files, verifies identifiers and hashes, snapshots the protocol, replays recorded predictions, validates reproduction and builds a sanitized publication projection. |

Evidence flows through local file import, immutable registry, offline replay, staged review, explicit release authorization and private export. The approved static snapshot can be copied into the website in a separately authorized publication. The Admin and Engine cannot alter the static website's registry. The static site does not need a database or Admin endpoint.

Future source kinds include GitHub, servers, authorized APIs, market data, journals, websites, bots and public research. The current collector accepts local exports from registered sources. See the [conceptual architecture](scope.md) and [evidence refresh roadmap](governance.md) for future read-only integration and approval boundaries. Phoenix Coin services and commercial features remain outside MT-Bench.

## Run locally

Use Python 3.11+ and run these PowerShell commands from the project folder.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py bootstrap_bench
.\.venv\Scripts\python.exe manage.py createsuperuser
.\.venv\Scripts\python.exe manage.py servebench
```

Open [the local Admin](http://127.0.0.1:8001/admin/). The bootstrap seeds catalogue records and role groups only. Choose an owner account explicitly. In Accounts, assign staff status and the required groups. Use a different operator to validate a real run from the one who first ran it.

In a separate terminal, run `python -m http.server 8000 --directory docs --bind 127.0.0.1` and open [the local Public dashboard](http://127.0.0.1:8000/). Its registry can also be served below the GitHub Pages repository prefix after owner approval.

The Admin binds only to loopback with `servebench`. Its plain HTTP session has a one-hour lifetime, browser-close expiry, HttpOnly and SameSite Strict flags, and session-backed CSRF. Keep it local. The HTTP loopback setup has no HTTPS deployment configuration. SQLite, the Django secret and import blobs live under ignored `private/platform/`. File access follows Windows permissions on the project folder. Use an owner-controlled workspace and protect any retained copies of private records.

| Role | Allowed activity |
| --- | --- |
| Curator | Maintain system, release, market, metric, protocol, source, claim and roadmap records. Import evidence and create runs. |
| Reviewer | Move a successful draft to evidence review. |
| Validator | Recompute and move reviewed evidence to Validation. |
| Publisher | Approve eligible validated runs and publish approved snapshots. Review and release public profile fields. |
| Superuser | Set staff users, roles and access, and access the workflow functions subject to data gates. |

Privileged roles can inspect private benchmark records. The browser session and direct requests enforce permission checks. The application blocks forwarded requests, throttles login attempts per loopback address, and records sensitive workflow, login and administrative events. This phase has focused local QA. Remote deployment, penetration testing and public Admin access require separate authorization and review.

## Offline Engine workflow

1. Record the system, release, approved market, historical protocol revision, and authorized source revision with provenance. The protocol records the cohort conditions and limitations. Create an explicit isolated system for test packets.
2. In Evidence, upload an authorized UTF-8 JSON packet and supply the independently obtained lowercase SHA-256. Get the digest of an approved local input with `Get-FileHash -Algorithm SHA256 -LiteralPath <file>`. Set **Test only** for isolated evidence. The upload is limited to 2 MB and 20,000 observations. The original bytes stay in SQLite as data.
3. Create a Run from imported Evidence. A UUID identifies each execution. The engine stores the derived metrics or a validation error and records the run in the Admin audit trail. Repeat the run with the same input to reproduce its measurements.
4. Record a reason for each transition from Draft through Evidence Review, Validation, Approval and Publication. Validation replays the snapshot. Approval requires a publishable profile, release authorization, a public HTTPS evidence citation, a method statement and limitations. Test-only runs stop at Validation.
5. Use a new run linked to the existing published run for a correction. Record the public reason at Approval. Projections retain old evidence lineage and select active measurements for comparison.
6. Run `.\.venv\Scripts\python.exe manage.py export_bench` to generate `private/platform/public-review.json`. Review the allowlisted public projection before any authorized transfer to `docs/data/benchmark.json`. The command leaves the tracked registry untouched.

Use `recorded-directions/1` packets with `schema`, `dataset_revision`, `start`, `end` and `rows`. The UTC period is half-open. Each row supplies a unique `id`, `time`, `actual` direction and `predicted` direction. The direction vocabulary is `down`, `flat`, `up`. A null prediction is an abstention. The engine computes observed prediction coverage and balanced accuracy. Balanced accuracy uses the three class recalls with abstentions counted as misses and is unavailable when a required class has zero support. Protocol, source, release and evidence identity are frozen at import. Dataset identity covers the declared revision, period and eligible observations including labels, with predictions excluded so independent systems can be compared on the same target set.

For the Capability Matrix, an authorized `product-observation/1` packet supplies `schema`, `observed_at` in UTC, `channel`, `task` and `outcome`. Link this evidence to the applicable release, channel and task. A Validator can record verified MT-Product performance for matching, non-test evidence. The observation remains private unless separately authorized for disclosure.

The replay evaluates supplied recorded decisions. Operational provenance and point-in-time eligibility need supporting evidence during review. The current runner supports historical directional analysis only. Other evaluation modes and domains retain their draft definitions. The metric catalogue describes versioned methods. Edits to catalogue labels cannot alter an already versioned engine formula.

## Public comparisons and registry

The public contract ties every eligible measurement to a VERIFIED evidence record. A cohort requires exact market, mode, protocol version and digest, dataset revision and digest, evaluation interval, and engine version. Numerical sorting also requires a common metric and unit. Comparison views work within one selected cohort. Duplicated runs for a version and metric require a narrower selection or a corrected active result. Radar and heat map views use percentage measures on their original scale. Scatter requires two distinct common metrics, and version trend views require sourced release dates. The Intelligence Index remains a draft without an approved score or ranking.

Candidate identity references are first-party descriptions. The architecture and claim states remain unknown or unverified when evidence is insufficient. Mr. Trader's public identity and architecture were not independently established in this pass. The [TradingAgents release history](https://github.com/TauricResearch/TradingAgents/releases) supplies dated version metadata independently of performance evidence. [Artificial Analysis](https://artificialanalysis.ai/methodology) and [Nof1 Alpha Arena](https://www.nof1.ai/) are methodology references with distinct scopes.

Architecture labels describe documented integration boundaries. Native Engine indicates an internally operated analytical engine. API-Based indicates reliance on an external analytical endpoint. Hybrid combines internal and external analysis. AI Wrapper describes a product layer that primarily orchestrates one or more external AI models. Use Unknown when the available evidence cannot establish the boundary. Review analytical engine independence, model independence, data sources and execution infrastructure as distinct claims. API use alone establishes an integration method and carries no performance or authenticity judgment.

Claims can be VERIFIED, PARTIALLY VERIFIED, UNVERIFIED or CONTRADICTED. Record the specific claim, scope, reviewed evidence and review date. Publicly assessed claims require an auditable public citation. Product or competitor performance is evaluated only through the benchmark protocol and its supporting evidence.

## Validation and remaining work

See [the test guide](https://github.com/ama3639/MT-Bench/blob/main/tests/README.md). Browser QA covers the static Public site and a disposable local Admin preview. The Engine preview uses isolated test records and remains inside the ignored artifacts directory. Repository acceptance has no real benchmark outcomes, scheduled collectors, private live data, approved composite formula, or public Admin deployment.
