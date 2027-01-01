# Scope and conceptual architecture

MT-Bench v1.0 Draft · Software 0.1.0

MT-Bench defines comparable, auditable evaluation of financial analysis and trading systems across markets. It supports independent implementations and partial component submissions.

| Market | Reference context to declare |
| --- | --- |
| MT-Crypto | Exchange, pair, quote currency, venue fees, always-on session rules |
| MT-Gold-IR | Instrument, price unit and currency, local calendar, session and source conventions |
| MT-Gold-Global | Spot or futures instrument, currency, venue, session and contract roll rules where relevant |
| MT-Forex | Currency pair, venue or feed, session, spread and rollover assumptions |
| MT-TSE | Instrument universe, trading calendar, corporate actions and execution restrictions |

Market approval records scope. Engine, input, execution, and product readiness are established separately for each run.

## Evaluation boundaries

- Data infrastructure ingests and serves market observations. Evaluate provenance, integrity, coverage and timeliness independently.
- Analysis engines consume versioned inputs and emit decisions or forecasts. Evaluate decision quality using point-in-time data.
- Signal producers publish time-stamped recommendations. Evaluate outcomes with a fixed eligibility and resolution policy.
- Risk controls govern exposure and order permissions. Evaluate them independently and during integration.
- Execution adapters simulate or submit orders and report fills and costs. Evaluate economics under a declared mode.
- Engineering and product surfaces expose operational characteristics and workflows. Evaluate the applicable boundary of the submitted system.

These boundaries map to MT-Data, MT-Intelligence, MT-Signal, MT-Risk, MT-Trading, MT-Engineering and MT-Product. A system may submit evidence for a subset. Record the capability matrix and track each market, component, metric and mode independently.
