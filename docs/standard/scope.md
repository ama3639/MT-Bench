# Scope and conceptual architecture

MT-Bench v1.0 Draft · Software 0.2.0

MT-Bench defines comparable, auditable evaluation of financial analysis and trading systems across markets. It supports independent implementations and partial component submissions.

| Market | Reference context to declare |
| --- | --- |
| MT-Crypto | Exchange, pair, quote currency, venue fees, always-on session rules |
| MT-Gold-IR | Instrument, price unit and currency, local calendar, session and source conventions |
| MT-Gold-Global | Spot or futures instrument, currency, venue, session and contract roll rules where relevant |
| MT-Forex | Currency pair, venue or feed, session, spread and rollover assumptions |
| MT-TSE | Instrument universe, trading calendar, corporate actions and execution restrictions |

Market approval records scope. Engine, input, execution, and product readiness are established separately for each run.

## Operational independence

MT-Bench is a standalone evaluator for financial analysis and trading products. Mr. Trader services must have no runtime dependency on MT-Bench for data delivery, analysis, or trading. MT-Bench outages, delays, and evaluation decisions must have no effect on those operational paths.

Future integrations with evaluated repositories and operational services use limited, authorized read-only access. Scope access to the minimum evidence required and bound request frequency, concurrency, timeouts, and retries. Prefer existing exports or read-only observations that keep benchmark load outside production paths. Source outages or denied access affect evidence availability within MT-Bench. Benchmark outputs never write back to operational data, configuration, decisions, or order flows.

## Future conceptual architecture

| Component | Responsibility |
| --- | --- |
| Evidence Collector | Acquire authorized observations from sources and record source, capture time, and input revision. |
| Evidence Storage & Registry | Preserve original artifacts with appropriate access controls. Index revisions, provenance, digests, and lineage for each evaluation. |
| Evaluation Engine | Run a versioned protocol over registered inputs and declare the evaluation cohort, window, and eligible observations. |
| Metric Engine | Apply versioned metric definitions to eligible observations and produce traceable candidate measurements. |
| Result Validation | Check evidence sufficiency, reproducibility, comparability, confidentiality, and release authorization. |
| Public Leaderboard | Consume only the publication view of results that passed validation and are authorized for release. Existing market scope and unevaluated status may be shown as metadata. |

Evidence flows from collection and storage through evaluation and metric computation to validation. Validation releases a public view containing only approved values and safe supporting metadata. The public view has no direct access to restricted evidence or evaluated services.

| Evidence source | Evaluation use |
| --- | --- |
| GitHub | Version identifiers, documentation, and engineering evidence |
| Servers and APIs | Observations of actual system behavior and service performance |
| Signal and trading journals | Timestamped signal outcomes, trades, fills, and available execution context |
| Financial data sources | Independent validation of market observations |
| Website, Telegram bot, Bale bot, and other user channels | Product capabilities and user experience by channel |
| Credible external sources and independent tests | Evidence for competing products under the declared comparison protocol |

## Evaluation boundaries

- Data infrastructure ingests and serves market observations. Evaluate provenance, integrity, coverage and timeliness independently.
- Analysis engines consume versioned inputs and emit decisions or forecasts. Evaluate decision quality using point-in-time data.
- Signal producers publish time-stamped recommendations. Evaluate outcomes with a fixed eligibility and resolution policy.
- Risk controls govern exposure and order permissions. Evaluate them independently and during integration.
- Execution adapters simulate or submit orders and report fills and costs. Evaluate economics under a declared mode.
- Engineering and product surfaces expose operational characteristics and workflows. Evaluate the applicable boundary of the submitted system.

These boundaries map to MT-Data, MT-Intelligence, MT-Signal, MT-Risk, MT-Trading, MT-Engineering and MT-Product. A system may submit evidence for a subset. Record the capability matrix and track each market, component, metric and mode independently.

## MT-Product scope

Assess analysis and trading features, market coverage, user accounts and access levels, subscriptions and user services, and the experience of using each capability. Include usability and accessibility, speed and reliability, security and privacy, and consistency of information and features across channels. Applicable channels include websites, Telegram bots, Bale bots, applications, and future access channels.

Use the [Capability Matrix](evidence.md#mt-product-capability-matrix) to record channel availability, readiness, and observed performance by system. Trading outcomes remain an MT-Trading evaluation under the applicable execution protocol.
