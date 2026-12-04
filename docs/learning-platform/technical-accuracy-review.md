# Technical accuracy review

Review date 2026-12-04.

| Material | Evidence and correction | Verification |
| --- | --- | --- |
| Banking V00–V02 | CSV parsing, event identity, explicit offset normalization, separate integer minor-unit totals and transactional SQLite replacement. The foreign-key test checks connection enforcement and proves that a failed replacement preserves the previous 12 rows. | Four local tests. [Python CSV](https://docs.python.org/3/library/csv.html), [SQLite foreign keys](https://www.sqlite.org/foreignkeys.html) |
| Card 1 | Demonstrates a single Delta write and history. Multi-statement transactions are flagged as a separate feature with compute and catalog prerequisites. | Source-reviewed. [Databricks transactions](https://docs.databricks.com/aws/en/transactions/) |
| Cards 21–27 | Core transformations, session/global views, deterministic window ties, complex types, higher-order functions, pivot, and equivalent Python UDF and native outputs. The UDF plan showed a Python evaluation operator. | Executed on Spark 3.5.10. [PySpark DataFrame reference](https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/dataframe.html), [Spark SQL PIVOT](https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-pivot.html) |
| Card 28 | Uses VARIANT extraction with a compatible Databricks warehouse or Runtime 15.3+. The incompatible value is expected to produce SQL NULL through the tolerant extraction function. | Source-reviewed. [Databricks VARIANT](https://docs.databricks.com/aws/en/sql/language-manual/data-types/variant-type) |
| Cards 29–30 | MERGE compares source sequence before replacing an existing row. The generated-column card identifies table protocol compatibility and leaves the negative test separate from the example's successful writes. | Source-reviewed. [Databricks MERGE](https://docs.databricks.com/aws/en/delta/merge), [Generated columns](https://docs.databricks.com/aws/en/tables/features/generated-columns) |
| Deployment lesson | Uses Declarative Automation Bundles and explains the difference between validating a deployment and running a job under its expected identity. | Source-reviewed. [Declarative Automation Bundles](https://docs.databricks.com/aws/en/dev-tools/bundles/) |
| Spark diagnostics lesson | Uses driver/executor identity, physical plan and task input distribution as evidence. It makes no performance promises. | Source-reviewed. [Spark SQL performance tuning](https://spark.apache.org/docs/latest/sql-performance-tuning.html) |

Remote Databricks execution remains unverified. Existing non-placeholder cards are legacy examples pending runtime review. The 68 remaining commented SQL placeholders and two comment-only cards are tracked as incomplete.
