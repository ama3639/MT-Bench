# MT-Bench

**Mr. Trader Benchmark** is a multi-market evaluation standard for financial analysis and trading systems. It defines how to measure performance under shared conditions, trace each claim to evidence, and reproduce an evaluation against a declared protocol.

**Software 0.2.0 · MT-Bench v1.0 Draft**

MT-Bench is an independent evaluator. The future architecture uses limited read-only evidence access and publishes validated, authorized results through a separate public view. The architecture requires Mr. Trader's data, analysis, and trading services to operate independently of MT-Bench availability.

| Approved market | Coverage |
| --- | --- |
| MT-Crypto | Digital assets |
| MT-Gold-IR | Iranian gold |
| MT-Gold-Global | Global gold |
| MT-Forex | Foreign exchange |
| MT-TSE | Tehran Stock Exchange |

Approved scope records what the standard covers. System and component readiness is assessed per market and evaluation mode. All five markets currently have status `NOT BENCHMARKED`.

Data quality, intelligence, signals, trading, risk, engineering, and product are evaluated as separate domains. The proposed **MT Intelligence Index** awaits approval of its formula, weights, and acceptance thresholds.

## Standard

- [Scope and conceptual architecture](docs/standard/scope.md)
- [Methodology and fair comparison](docs/standard/methodology.md)
- [Initial metric definitions](docs/standard/metrics.md)
- [Evidence, results, and MT-Product Capability Matrix](docs/standard/evidence.md)
- [Roadmap, governance, and change control](docs/standard/governance.md)
- [Platform architecture, local Admin and Engine runbook](docs/standard/platform.md)
- [Changelog and decisions](CHANGELOG.md)

## Local site

From the repository root, run `python -m http.server 8000 --directory docs --bind 127.0.0.1` and open [the local dashboard](http://127.0.0.1:8000/). The static site uses HTML, CSS, JavaScript, and a JSON registry. It offers English and Persian, market and system filters, and separate views for comparison and evaluation evidence.

The Pages source is prepared under `main /docs`. Enable public Pages after owner acceptance of the preview. See the [local validation instructions](tests/README.md).

The private Admin and offline Engine run on local Django and SQLite. Follow the [platform runbook](docs/standard/platform.md#run-locally) to initialize roles and create your own administrator. Public, Admin and Engine can be reviewed independently.

## License

License selection is pending the owner's decision.
