# Banking exercise runtimes

The banking track uses one deterministic synthetic transaction contract. The base file is [banking.py](../../public/academy-project/banking.py) and the extension is [banking_labs.py](../../public/academy-project/banking_labs.py). Download both into the same directory. Each milestone can start from an empty work directory. The command, expected output, failure drill and review criteria are on its version page.

| Milestones | Runtime | What the exercise verifies |
| --- | --- | --- |
| V00–V03 | Python and SQLite | Determinism, quarantine, reconciliation, transactional replacement and retry after a partial publication |
| V04–V05 | Spark 3.5.10, Java 17 | Parquet and grouped totals, plus equivalent SQL and DataFrame windows |
| V06 | Spark 3.5.10, Delta Lake 3.2.1, Java 17 | Transaction history and a one-minor-unit correction visible across versions |
| V07–V09 | Python and SQLite | Layer contracts, out-of-order CDC history and an idempotent backfill |
| V10 | Spark 3.5.10, Java 17 | File-based streaming with a checkpoint restart and late-event rejection |
| V11 | Spark 3.5.10, Java 17 | Partition distribution before and after salting, with unchanged totals |
| V12–V18 | Python and SQLite | Role gates, promotion and rollback, freshness, cost, restore, citation authorization and a design decision |

Run the dependency-free suite with `python3 -B -m unittest discover -s projects/banking -v`. For Spark exercises, set `JAVA_HOME` to Java 17 and use the same Python interpreter for both Spark driver and workers. Spark and Delta dependency versions are on their milestone pages.

The release fixture produced GBP 13982 and USD 8306 in the Spark Parquet output and reconciled both APIs across 12 rows. Delta version 0 preserved those totals, and the next version added one USD minor unit. The streaming run finalized one window, dropped one deliberately late signal and retained the same output after checkpoint restart. The skew experiment moved a 1200-row hot key from one partition into three populated partitions (307, 576 and 317) with unchanged grouped totals. These counts describe one local Spark experiment. Stage latency, spill, Photon and managed runtime behavior require separate evidence.

The advanced managed-service designs are local exercises or architecture assessments where their pages say so. The Worker serves training material and downloads. It does not run Spark, provision a managed banking platform, or process real financial data.
