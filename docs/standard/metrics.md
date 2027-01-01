# Initial metric definitions

MT-Bench v1.0 Draft · Software 0.2.0

These are candidate measures. A run declares metric IDs, units, direction, inputs, window and null-handling policy before evaluation. Zero denominators yield unavailable values. Report the denominator and relevant sample size with each aggregate.

| Domain | Candidate measure and definition |
| --- | --- |
| MT-Data | **Coverage (%)** = valid observed keys / expected eligible keys × 100. Expected keys follow venue, calendar and instrument availability. **Freshness p95 (s)** = 95th percentile of receipt time minus source event time among observations with both verified clocks. Report clock coverage separately. |
| MT-Intelligence | **Directional balanced accuracy (%)** = mean recall over the predeclared direction classes × 100. Freeze label horizon and tolerance, report class support and abstention coverage, and mark the measure unavailable when a required class has zero support. |
| MT-Signal | **Resolved target-hit rate (%)** = target-first resolved signals / all resolved eligible signals × 100. Freeze entry, horizon, target, stop and intrabar conflict rules. Report open, timed-out, ambiguous and excluded counts with the resolution policy. |
| MT-Trading | **Net return (%)** = (ending equity / starting equity − 1) × 100 for runs with no external cash flows, after declared fees and realized or marked execution effects. **Maximum drawdown (%)** = largest peak-to-trough loss / its preceding equity peak × 100 across the declared sampling grid. |
| MT-Risk | **Control violation rate (%)** = eligible order attempts violating at least one predeclared control / all eligible attempts × 100. Report blocked and executed violations separately. |
| MT-Engineering | **p95 latency (ms)** = 95th percentile of request completion time minus arrival time for successful requests under a specified workload. Report errors, timeouts and eligible request count separately. |
| MT-Product | **Task completion (%)** = successful eligible task attempts / all eligible attempts × 100. Freeze tasks, success rubric and participant criteria. |

Signal outcomes describe signals. Trading performance uses the declared order, fill and equity model. Preserve gaps and label revised or derived market data with provenance.

## MT Intelligence Index

The proposed index draws evidence from the seven domains. Domain weights, normalization, eligibility gates, missing-domain treatment, cross-market aggregation, final formula and acceptance thresholds require explicit approval before any composite score is published.
