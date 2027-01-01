# Evidence and result model

MT-Bench v1.0 Draft · Software 0.1.0

| Record | Required fields |
| --- | --- |
| Run | Stable run ID, protocol and metric version, system and commit/configuration revisions, market, mode, timezone-aware test timestamps, evaluator and reproduction instructions |
| Input manifest | Dataset revision, origin and permitted access, input availability policy, requested and observed windows, instrument set, SHA-256 digests and declared corrections or exclusions |
| Metric result | Run ID, domain and metric ID, measurement status, value and unit when verified, denominator, count, applicable uncertainty and linked evidence IDs |
| Evidence item | Stable evidence ID, artifact kind, source, time of capture, content digest, access classification, safe locator and review status |
| Review | Reviewer, review time, observed checks, discrepancies, reproducibility status and publication decision |

Use UTC ISO 8601 timestamps for interchange. Record local trading timezone and calendar in the manifest. Preserve immutable input evidence and raw outputs under approved access controls. Version derived data separately. Publish only reviewed, redistributable evidence and sanitized metadata. Keep access-controlled artifacts in approved storage and expose a public reference only if safe.

- **NOT BENCHMARKED** means no evaluation has been executed for the declared slice.
- **UNVERIFIED** means a claim or measurement exists and still lacks adequate verification. Leave its public score empty.
- **VERIFIED** means the result passed the recorded review and has evidence sufficient for the claim. Record independently whether reproduction succeeded.

The dashboard registry under `docs/data/benchmark.json` contains approved markets and initial status. Future system entries use stable IDs and display names. Comparison rows reference system and market IDs and may include a system version, mode and run ID. Evidence entries reference a run ID, market and system, test date, protocol revision and public artifact URL when available. The complete run and metric evidence model is governed by the table above. Add scored and charted presentation when there is verified evidence and a corresponding approved metric protocol.
