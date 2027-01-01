# Evidence and result model

MT-Bench v1.0 Draft · Software 0.1.0

| Record | Required fields |
| --- | --- |
| Run | Stable run ID, protocol and metric version, system and commit/configuration revisions, market, mode, timezone-aware test timestamps, evaluator and reproduction instructions |
| Input manifest | Dataset revision, origin and permitted access, input availability policy, requested and observed windows, instrument set, SHA-256 digests and declared corrections or exclusions |
| Metric result | Run ID, domain and metric ID, measurement status, value and unit when verified, denominator, count, applicable uncertainty, linked evidence IDs, evaluation period, and last receipt and validation timestamps |
| Evidence item | Stable evidence ID, artifact kind, source, time of capture, time of receipt, content digest, access classification, safe locator and review status |
| Review | Reviewer, review time, observed checks, discrepancies, reproducibility status and publication decision |

Use UTC ISO 8601 timestamps for interchange. Record local trading timezone and calendar in the manifest. Preserve immutable input evidence and raw outputs under approved access controls. Version derived data separately. Publish only reviewed, redistributable evidence and sanitized metadata. Keep access-controlled artifacts in approved storage and expose a public reference only if safe.

- **NOT BENCHMARKED** means no evaluation has been executed for the declared slice.
- **UNVERIFIED** means a claim or measurement exists and still lacks adequate verification. Leave its public score empty.
- **VERIFIED** means the result passed the recorded review and has evidence sufficient for the claim. Record independently whether reproduction succeeded.

## Result timestamps and publication

Make the following fields visible with each published result and retain them in its review record.

| Field | Meaning |
| --- | --- |
| Evaluation period | Start and end of the observation window assessed under the run protocol. Record boundary and market calendar rules. |
| Last evidence receipt | Latest successful ingestion timestamp among evidence versions used for this result. Preserve individual capture and receipt timestamps in the registry. |
| Last validation | Timestamp of the recorded validation decision for the specific result revision released. |

Evidence receipt and result validation are independent events. A new collection or reevaluation creates a candidate revision when the result inputs or calculation change. Update the public result only after the new revision passes validation and is authorized for release. Keep the timestamps attached to the corresponding revision and label unavailable timestamps explicitly.

The future Public Leaderboard consumes only validated results authorized for public release and their sanitized metadata. Evaluation candidates and restricted artifacts remain within the evidence and review boundary.

## MT-Product Capability Matrix

Register one row per system release, capability, channel, and applicable market scope. A channel-independent capability can carry an explicit system-wide scope. Use a shared capability ID across channels to support parity checks and retain a stable ID for each row.

| Field | Meaning |
| --- | --- |
| System and release | Stable system identifier and release or configuration revision assessed |
| Capability and market scope | Stable capability ID, description or task, and market ID or explicit cross-market scope |
| Channel and access conditions | Channel ID, required account role or subscription tier, and whether the declared evaluation profile requires this channel |
| Declared availability | Reported present, reported absent, or unknown, with the source of the declaration |
| Observed readiness | Observed availability for the declared task, such as ready, limited, or unavailable, with the observed limits and assessment date. Use unknown when observation is insufficient. |
| Performance assessment | Protocol and test window, evidence IDs, observed outcome, and verification status. Relevant observations can include task completion, responsiveness, reliability, accessibility, and cross-channel consistency. |

Keep capability claims, observed readiness, and performance verification independent. Documentation supports a claim of availability. Verifying behavior requires evidence from the assessed release, channel, task and access conditions. Apply `NOT BENCHMARKED`, `UNVERIFIED`, or `VERIFIED` to the performance assessment under the definitions above.

Record an absent optional channel as an availability finding for MT-Product. Trading performance is assessed under MT-Trading with its own observations and criteria.

## Current dashboard registry

The dashboard registry under `docs/data/benchmark.json` contains approved markets and initial status. Future system entries use stable IDs and display names. Comparison rows reference system and market IDs and may include a system version, mode and run ID. Evidence entries reference a run ID, market and system, test date, protocol revision and public artifact URL when available. Use the run and metric record definitions in this document for the complete evidence model. Add scored and charted presentation when there is verified evidence and a corresponding approved metric protocol.
