# Roadmap and governance

MT-Bench v1.0 Draft · Software 0.2.0

| Phase | State in 0.2.0 |
| --- | --- |
| Draft scope, methodology and initial metric catalog | Implemented |
| Static bilingual website | Implemented for preview |
| Public Pages publication | Pending owner approval |
| Metric thresholds, formula and index weights | Pending owner decision |
| Independent architecture and MT-Product Capability Matrix | Documented in MT-BENCH-ARCH-001 |
| Public workspace, private Admin and offline Engine | Implemented for local preview |
| Automated evidence collection, evaluation and refresh | Planned |
| First evidence-backed pilot and reproduction review | Not run |
| Cross-system comparisons and public results | Not run |

## Future evidence refresh

1. Define source permissions, read-only interfaces, observation windows, and request budgets. Verify isolation from evaluated services before connecting.
2. Plan scheduled and change-driven collection into the versioned evidence registry. Record receipt time, missed collections, and gaps by source.
3. Reevaluate affected slices from registered evidence under the applicable protocol. Preserve prior result revisions and track stale, incomplete, or failed refreshes.
4. Validate candidate results and update the public view only after release authorization. Show the evaluation period, last evidence receipt and last validation with each result.

The following cadences are proposals pending approval. They describe evidence refresh triggers. Result validation and release have their own gates.

| Evidence area | Proposed cadence |
| --- | --- |
| Service health | Every 5 minutes |
| Data quality | Every 15 minutes |
| Signal statistics | Hourly |
| Trading performance | Daily |
| Versions | On relevant changes |
| Competitor comparison | Periodically, with the interval declared in the comparison plan |

## Development and evidence policy

Maintain a versioned public specification, decisions and changelog. Assign capability and evaluation status from observed evidence. Record changes to metric semantics, eligibility and evidence formats with their effective protocol versions. Make runs reproducible using a revisioned input manifest, exact commands, build revisions and stable result identifiers.

Use reviewed public inputs or authorized internal references as appropriate. Keep credentials, private code, restricted datasets, operational artifacts and internal references out of the public repository and its Git history. Perform a staged-content review before any public push. Preserve original evidence and retain access restrictions on links and copies.

Work within the explicit mission scope. An implementation authorization for MT-Bench covers this project only. Obtain owner authorization for production access, live trading, public website activation, licensing, and material changes to the approved scope or scoring method. Record implementation changes, observed checks and pending decisions in the project checkpoint.
