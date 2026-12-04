# Content ownership and canonical IDs

| Subject | Implementation source | Academy responsibility |
| --- | --- | --- |
| Guided learning and evidence | Modern Data Engineer | Module sequence, learning objectives, progress, assessment criteria and public presentation |
| Definitions, drills and portal media | Existing content datasets and artifact pipeline | Use the existing record ID and deep link. Add a relationship to the record when needed. |
| PySpark and SQL implementation references | Local `pyspark-handbook` and `sql-handbook` checkouts | Curate references using the established ecosystem manifest |
| Databricks and Delta implementation references | Local `databricks-handbook` checkout | Verify applicability and permissions before exposing a reference |
| Distributed systems and streaming cases | Local `data-system-design-handbook` checkout | Connect architecture decisions to concepts and assessments |
| Deployment and operations | Local `dataops-cicd-handbook` checkout | Sequence the skills and link to authorized sources |
| Enterprise Banking Data Intelligence Platform | Modern Data Engineer | Maintain independently authored synthetic data, public examples and acceptance tests |

The listed repositories were present in the workspace. The academy increment does not read sister-repository code into its assets. Repository access and any prospective ingestion require a fresh check.

Existing concept, question, scenario and drill IDs are copied into the baseline inventory with their dataset namespace. An academy identity uses `kind:slug`. New paths and links must be validated before changing an ID or retiring an old URL. Existing IDs are preserved through reference adapters. A matching label alone is insufficient evidence that two records can be merged.
