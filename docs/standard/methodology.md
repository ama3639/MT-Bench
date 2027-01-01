# Methodology and fair comparison

MT-Bench v1.0 Draft · Software 0.1.0

1. Declare the system version, configuration, supported capabilities, evaluator, protocol version and benchmark mode. For MT-Product, declare the applicable channels, access conditions, tasks, and eligibility in the [Capability Matrix](evidence.md#mt-product-capability-matrix).
2. Freeze a market manifest containing instruments, venue, sessions, timezone, currency, units, data revision, availability timestamps, eligible keys and date boundaries.
3. Register metrics, baselines, evaluation windows, allowed inputs, update policy, execution assumptions and exclusions before scoring. Record rejected or failed trials.
4. Separate calibration and evaluation chronologically. Use point-in-time inputs, preserve delisted instruments where relevant, and record data corrections as versioned revisions. Prevent label horizon overlap at split boundaries under the declared policy.
5. Collect predictions, signals, orders, fills, exceptions and evidence under the declared capability boundary. Aggregate only after documenting eligible denominators, failures, abstentions and exclusions.
6. Reproduce the run with the recorded input manifests, revision, environment and commands. Review any public output for confidentiality before publication.

| Mode | Evidence required |
| --- | --- |
| Historical | Frozen historical inputs and time-aware replay, with separately documented fills if simulated |
| Prospective | Time-stamped outputs collected before outcomes become available |
| Paper trading | Sandbox or simulated orders and fills on time-stamped inputs |
| Live trading | Authorized order and fill evidence, sanitized for public disclosure |

## Comparison protocol

A comparison cohort fixes the market, instruments, mode, test period, eligibility, dataset revision, information availability, metric version and aggregation policy. For trade comparisons it also fixes currency, capital and sizing rules, execution constraints, fees, spread and slippage treatment where applicable. Declare compute constraints when comparing latency or cost.

Use common eligibility and equivalent input access. Give systems the same tuning budget and document configuration choices. Compare on shared eligible observations with disclosed coverage, and report submitted observations and abstentions by system. Publish baselines, sample sizes, exclusions, and uncertainty estimates where the method supports them. Display distinct cohorts separately and require explicit evidence for any cross-market aggregation.

For product comparisons, predeclare the common task, market coverage, access tier, channel requirements, environment and observation window. Record channel-specific tests and cross-channel consistency separately. An optional channel's availability is a product observation. Trading performance requires evidence from the declared trading cohort.
