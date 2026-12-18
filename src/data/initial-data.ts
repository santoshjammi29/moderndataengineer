import { CONTENT_COUNTS } from "@/data/content-counts";
// Auto-generated lean initial datasets for sub-50ms SSR without loading multi-megabyte JSONs
import type { UnifiedQuestion, ArchitectureQuestion, Concept } from "@/types/data";

export const TOTAL_QA_COUNT = CONTENT_COUNTS.qa;
export const INITIAL_QA_ITEMS: UnifiedQuestion[] = ([
  {
    "id": "de-oral-cursor-crash-idempotency",
    "question": "A pipeline wrote 420k rows to Gold, crashed before updating its watermark cursor, and retried while a backfill ran. How do you diagnose, recover, and prevent recurrence across SQL, Streaming, and dbt?",
    "answer": "**Diagnosis:** Distinct `ingestion_run_id` values for the same `payment_id` prove duplicate batch writes; a single `run_id` with multiplied rows proves join fan-out.\n\n**Engine Comparison:**\n- **SQL Warehouse**: Wrap target `MERGE` and cursor advance in one `BEGIN TRAN ... COMMIT TRAN`.\n- **Structured Streaming**: Use Delta `txnAppId` + `txnVersion` (epoch ID) so replayed micro-batches commit at most once.\n- **dbt Incremental**: Switch from `append` to `merge` or `insert_overwrite` with a `unique_key` and serialize overlapping backfills.",
    "difficulty": "HARD",
    "category": "DATA ENGINEERING",
    "categoryLabel": "DATA ENGINEERING",
    "niche": "Idempotency & Crash Recovery",
    "domain": "Data Pipelines & Ingestion",
    "subdomain": "Reliability & Recovery",
    "source": "Worked Interview Sequence",
    "sourceDb": "general",
    "sourceLabel": "Data Engineering",
    "tags": [
      "DATA ENGINEERING",
      "Idempotency & Crash Recovery"
    ],
    "sources": [
      {
        "title": "Idempotent table writes in Delta Lake",
        "url": "https://docs.databricks.com/aws/en/delta/idempotent-writes",
        "publisher": "Databricks Documentation",
        "evidenceType": "documented-production-case"
      }
    ],
    "oralAnswer": "First confirm duplicate batch ingestion vs join fan-out by grouping on natural key + ingestion_run_id. Pause overlapping runs, rebuild affected dates from immutable Bronze into staging, verify counts/sums, and atomically replace partitions. Permanently eliminate split-brain commits using single-transaction SQL MERGE+cursor updates, Delta txnAppId/txnVersion for streaming, and merge/insert_overwrite + concurrency locks in dbt.",
    "misconception": "Thinking retry logic alone makes a pipeline reliable when the underlying sink uses blind APPEND mode.",
    "followUps": [
      {
        "level": "L3",
        "prompt": "How do you prevent a historical 7-day backfill from accidentally moving the live watermark cursor backwards?",
        "answer": "Advance the cursor monotonically (`CASE WHEN @batch_max > current_hwm THEN @batch_max ELSE current_hwm END`) or decouple backfill execution from the live cursor table completely."
      }
    ]
  },
  {
    "id": "de-oral-broadcast-vs-smj",
    "question": "A Parquet dimension is 80 MB compressed on disk, yet Spark UI shows a 620 MB BroadcastExchange and jobs fail with OOM under 4 concurrent queries. Why did raising broadcastTimeout fail, and how do you decide between broadcast and SortMergeJoin?",
    "answer": "**Mechanism:** BroadcastExchange collects rows to the driver and builds an uncompressed `UnsafeHashedRelation` broadcast to every executor. Always inspect `EXPLAIN FORMATTED` and Spark UI SQL `BroadcastExchange data size`.\n\n**Decision Rule:** Project only needed join/attribute columns and push filters BEFORE joining. If observed post-pruning `concurrent_queries × exchange_bytes` still threatens driver or executor memory headroom, remove forced `broadcast()` hints and let SortMergeJoin + AQE handle the join safely.",
    "difficulty": "HARD",
    "category": "SPARK & DATABRICKS",
    "categoryLabel": "SPARK & DATABRICKS",
    "niche": "Broadcast Decision & OOM Prevention",
    "domain": "Compute & Orchestration",
    "subdomain": "Spark Join Strategies",
    "source": "Worked Interview Sequence",
    "sourceDb": "general",
    "sourceLabel": "Data Engineering",
    "tags": [
      "SPARK & DATABRICKS",
      "Broadcast Decision & OOM Prevention"
    ],
    "sources": [
      {
        "title": "Spark SQL Performance Tuning",
        "url": "https://spark.apache.org/docs/latest/sql-performance-tuning.html",
        "publisher": "Apache Spark Documentation",
        "evidenceType": "documented-production-case"
      }
    ],
    "oralAnswer": "Compressed Parquet size misleads: deserialised into a JVM hash map it inflated nearly 8x to 620 MB, and 4 concurrent queries hold ~2.48 GB of broadcast memory per executor plus driver heap pressure. Raising broadcastTimeout never cures memory exhaustion. Measure projected columns, post-filter selectivity, driver headroom, and fact shuffle skew — prune/filter the dimension first or switch to SortMergeJoin with AQE.",
    "misconception": "Comparing compressed disk file size to `autoBroadcastJoinThreshold` or increasing `broadcastTimeout` when the root cause is memory exhaustion.",
    "followUps": [
      {
        "level": "L4",
        "prompt": "What condition would reverse your choice back to BroadcastHashJoin?",
        "answer": "If pruning 26 unused wide string columns and filtering active rows shrinks the observed BroadcastExchange from 620 MB down to <50 MB while the fact table is multi-TB and unbucketed, pruned broadcast eliminates a massive network shuffle safely."
      }
    ]
  },
  {
    "id": "de-oral-cdc-ties-deletes",
    "question": "How do you compute the latest live status per order from out-of-order CDC events with tied timestamps, deletes, and replays — and prevent late updates from resurrecting deleted orders?",
    "answer": "**Mechanism:** Ranking before filtering deletes ensures a newer DELETE suppresses an older UPSERT. Using `DENSE_RANK() = 1` over distinct `(order_id, utc, seq, op, status)` also detects conflicting payloads on the exact same ordering key so they route to quarantine rather than silently falling back to an older sequence.\n\n**Cross-Batch Safety:** Retain soft-delete tombstones (`is_deleted = true, last_utc, last_seq`) until past the maximum upstream replay + late-arrival SLA, and guard ingestion against replays older than the tombstone purge horizon.",
    "difficulty": "HARD",
    "category": "DATA ENGINEERING",
    "categoryLabel": "DATA ENGINEERING",
    "niche": "CDC Deduplication, Ties & Tombstones",
    "domain": "Data Pipelines & Ingestion",
    "subdomain": "CDC & Replay Safety",
    "source": "Worked Interview Sequence",
    "sourceDb": "general",
    "sourceLabel": "Data Engineering",
    "tags": [
      "DATA ENGINEERING",
      "CDC Deduplication, Ties & Tombstones"
    ],
    "sources": [
      {
        "title": "row_number ranking window function",
        "url": "https://docs.databricks.com/gcp/en/sql/language-manual/functions/row_number",
        "publisher": "Databricks Documentation",
        "evidenceType": "documented-production-case"
      }
    ],
    "oralAnswer": "Quarantine NULL keys first, deduplicate exact replays, then rank ALL operations (including DELETE) per order_id using (event_ts DESC, source_seq DESC) before suppressing winning deletes. Across batches, persist soft-delete tombstones (or a last-applied-version store) and guard MERGE so older events never overwrite a newer committed (event_ts, seq).",
    "misconception": "Filtering `WHERE op <> 'DELETE'` before ROW_NUMBER() or physically deleting rows from Silver without retaining version ordering metadata.",
    "followUps": [
      {
        "level": "L3",
        "prompt": "What if two rows arrive with the exact same (order_id, utc, seq) but one says PAID and one says CANCELLED?",
        "answer": "Never pick arbitrarily and never fall back to seq-1. Quarantine both rows as a conflicting payload and hold that order for reconciliation."
      },
      {
        "level": "L4",
        "prompt": "At 50,000 events/s (800 B each) with 5x peaks, what is the raw daily volume and how do you run a 48h replay without missing a 2-minute live SLA?",
        "answer": "40 MB/s sustained, 3.456 TB/day raw, 200 MB/s peak, and 6.912 TB for a 48h replay. Isolate the replay onto a dedicated batch cluster reading immutable Bronze into a reconciled staging merge rather than saturating the live Kafka consumer."
      }
    ]
  },
  {
    "id": "scraped-q-1",
    "question": "Can you explain the process of ETL (Extract, Transform, Load) and how you have used it in your previous projects?",
    "answer": "In my previous projects, I have extensively used ETL processes to extract data from various sources, transform it based on business rules, and load it into the target data warehouse. The process starts with extracting data from source systems such as databases or APIs. This can be done using SQL queries or programming languages like Python or Pyspark. Once the data is extracted, it goes through a series of transformations like cleaning, filtering, aggregating, or joining. These transformations are performed using SQL or programming languages like Python or Pyspark. Finally, the transformed data is loaded into the target data warehouse using tools like Azure Data Factory, AWS Glue, or custom scripts. I have experience working with Azure Data Factory and have designed pipelines to schedule and orchestrate the ETL process. Overall, ETL plays a crucial role in data engineering as it ensures data quality, consistency, and availability for downstream analytics and reporting.",
    "difficulty": "MEDIUM",
    "category": "Big Data",
    "categoryLabel": "Big Data",
    "niche": "",
    "domain": "Big Data",
    "subdomain": "",
    "source": "General Data Engineering",
    "sourceDb": "general",
    "sourceLabel": "Data Engineering",
    "tags": [
      "Big Data",
      ""
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "scraped-q-2",
    "question": "Can you explain your experience with ETL orchestration and scheduling tools?",
    "answer": "In my previous projects, I have utilized ETL orchestration and scheduling tools to automate and manage the ETL processes. I have hands-on experience with tools like Airflow and Azure Data Factory. With Airflow, I have designed workflows and DAGs (Directed Acyclic Graphs) to define and schedule ETL tasks. I have used it for dependencies management, error handling, and retry mechanisms. Azure Data Factory, on the other hand, provides a serverless ETL and data integration service in the cloud. I have used it to create and manage data pipelines, define data flows, and schedule the execution of ETL jobs. These tools have helped me streamline the ETL process, ensure data accuracy, and save time through automation. Overall, my experience with ETL orchestration and scheduling tools has been instrumental in efficient data processing and management.",
    "difficulty": "MEDIUM",
    "category": "ETL & Pipelines",
    "categoryLabel": "ETL & Pipelines",
    "niche": "",
    "domain": "ETL & Pipelines",
    "subdomain": "",
    "source": "General Data Engineering",
    "sourceDb": "general",
    "sourceLabel": "Data Engineering",
    "tags": [
      "ETL & Pipelines",
      ""
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "scraped-q-3",
    "question": "How have you used SQL and database management systems in your previous projects as a Data Engineer?",
    "answer": "As a Data Engineer, SQL and database management systems have been an integral part of my work. I am proficient in writing complex SQL queries to retrieve, manipulate, and analyze data from relational databases such as SQL Server and MySQL. I have used SQL to perform various tasks, including data extraction, data transformation, data loading, and data validation. Additionally, I have experience in database design, creating tables, indexes, and views for efficient data storage and retrieval. I have optimized SQL queries by using indexes, query tuning, and performance optimization techniques. SQL Server Management Studio and MySQL Workbench have been my go-to tools for database management. In summary, SQL and database management systems are essential tools for a Data Engineer, and I have leveraged them extensively in my previous projects.",
    "difficulty": "HARD",
    "category": "ETL & Pipelines",
    "categoryLabel": "ETL & Pipelines",
    "niche": "",
    "domain": "ETL & Pipelines",
    "subdomain": "",
    "source": "General Data Engineering",
    "sourceDb": "general",
    "sourceLabel": "Data Engineering",
    "tags": [
      "ETL & Pipelines",
      ""
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "scraped-q-4",
    "question": "Explain your experience in working with big data technologies like Hadoop and Spark.",
    "answer": "I have worked extensively with big data technologies like Hadoop and Spark in my previous projects. As a Data Engineer, I have used Hadoop for distributed storage and processing of large datasets. I have experience working with Hadoop Distributed File System (HDFS) for data storage and have implemented data ingestion pipelines using tools like Azure Event Hubs / Kafka (legacy Flume) or custom scripts. I have also used Spark for distributed data processing and analytics. In Spark, I have worked with SparkSQL for querying structured data, Spark Streaming for real-time data processing, and Spark MLlib for machine learning tasks. I have used Scala or Python to write Spark code depending on the project requirements. Additionally, I have experience with Spark cluster management frameworks like YARN and Kubernetes. Overall, my experience with big data technologies has enabled me to handle large-scale data processing and analysis efficiently.",
    "difficulty": "HARD",
    "category": "Big Data",
    "categoryLabel": "Big Data",
    "niche": "",
    "domain": "Big Data",
    "subdomain": "",
    "source": "General Data Engineering",
    "sourceDb": "general",
    "sourceLabel": "Data Engineering",
    "tags": [
      "Big Data",
      ""
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "scraped-q-5",
    "question": "Have you worked with cloud-based data platforms like Azure Data Lake or AWS S3? If so, explain your experience and use cases.",
    "answer": "Yes, I have worked with cloud-based data platforms like Azure Data Lake and AWS S3 in my previous projects. These platforms provide scalable and reliable cloud storage for big data analytics. I have used Azure Data Lake Storage Gen2 (ADLS Gen2) to store and analyze large volumes of structured and unstructured data. It offers seamless integration with other Azure services like Azure Data Factory and Azure Databricks. For example, I have built data ingestion pipelines using Azure Data Factory to bring data from on-premises sources into Azure Data Lake. I have also used AWS S3 for cloud-based data storage and have integrated it with AWS Glue for ETL processes. These platforms have provided me with the flexibility to handle large datasets, perform parallel processing, and leverage cloud-based resources for data engineering tasks.",
    "difficulty": "MEDIUM",
    "category": "Big Data",
    "categoryLabel": "Big Data",
    "niche": "",
    "domain": "Big Data",
    "subdomain": "",
    "source": "General Data Engineering",
    "sourceDb": "general",
    "sourceLabel": "Data Engineering",
    "tags": [
      "Big Data",
      ""
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "scraped-q-6",
    "question": "Explain your experience with data warehousing and dimensional modeling.",
    "answer": "I have extensive experience with data warehousing and dimensional modeling in my previous projects. Data warehousing involves designing and implementing a centralized repository for storing large amounts of structured data. I have designed and implemented data warehouses using star schema and snowflake schema dimensional modeling techniques. To create dimensional models, I have used tools like ERwin or custom scripts to define fact tables, dimension tables, and relationships between them. I have also worked with OLAP (Online Analytical Processing) cubes for efficient analytical processing of data. Additionally, I have optimized data warehouse performance by implementing indexing strategies and partitioning methods. In summary, my experience with data warehousing and dimensional modeling has enabled me to design scalable and efficient data storage solutions.",
    "difficulty": "HARD",
    "category": "Big Data",
    "categoryLabel": "Big Data",
    "niche": "",
    "domain": "Big Data",
    "subdomain": "",
    "source": "General Data Engineering",
    "sourceDb": "general",
    "sourceLabel": "Data Engineering",
    "tags": [
      "Big Data",
      ""
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "scraped-q-7",
    "question": "Explain your experience with version control systems like Git and how you have utilized them in your previous projects.",
    "answer": "I have extensive experience with Git, a popular version control system, in my previous projects as a Data Engineer. Git has been crucial for collaboration and tracking changes in source code and configuration files. I have used Git for managing ETL scripts, SQL queries, and configuration files related to data pipelines. With Git, I have been able to keep track of changes, maintain different versions of the code, and collaborate with team members seamlessly. I have utilized features like branching and merging to work on different features or bug fixes simultaneously. Moreover, Git has helped me maintain the integrity of the codebase and easily roll back changes if needed. In summary, Git has been a valuable tool for version control and collaboration in my data engineering projects.",
    "difficulty": "EASY",
    "category": "ETL & Pipelines",
    "categoryLabel": "ETL & Pipelines",
    "niche": "",
    "domain": "ETL & Pipelines",
    "subdomain": "",
    "source": "General Data Engineering",
    "sourceDb": "general",
    "sourceLabel": "Data Engineering",
    "tags": [
      "ETL & Pipelines",
      ""
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "scraped-q-8",
    "question": "Can you explain your experience with streaming data processing and technologies like Apache Kafka or AWS Kinesis?",
    "answer": "I have experience with streaming data processing and technologies like Apache Kafka and AWS Kinesis in my previous projects. These technologies are instrumental in handling real-time data ingestion and processing. I have worked with Apache Kafka, a distributed streaming platform, for building real-time data pipelines. I have designed Kafka producers and consumers to publish and consume data streams efficiently. For example, I have used Kafka to ingest data from IoT devices or log files into a data lake for further processing. Similarly, I have worked with AWS Kinesis, a fully managed streaming service, to collect, process, and analyze real-time streaming data. These technologies have allowed me to process continuous data streams, enable event-driven architectures, and build scalable real-time analytics solutions.",
    "difficulty": "HARD",
    "category": "Big Data",
    "categoryLabel": "Big Data",
    "niche": "",
    "domain": "Big Data",
    "subdomain": "",
    "source": "General Data Engineering",
    "sourceDb": "general",
    "sourceLabel": "Data Engineering",
    "tags": [
      "Big Data",
      ""
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "scraped-q-9",
    "question": "Explain your experience with cloud computing platforms like Microsoft Azure or Amazon Web Services (AWS).",
    "answer": "I have significant experience with cloud computing platforms like Microsoft Azure and Amazon Web Services (AWS). These platforms provide scalable and reliable infrastructure for data engineering tasks. In Azure, I have utilized services like Azure Data Factory, Azure Databricks, and Azure Synapse to build end-to-end data engineering solutions. I have created data pipelines, transformed data using Azure Databricks, and orchestrated the execution using Azure Data Factory. Similarly, in AWS, I have worked with services like AWS Glue, AWS S3, and AWS Redshift for data integration, storage, and analytics. These cloud platforms have provided me with the ability to scale resources based on demand, ensure data security, and leverage managed services for efficient data engineering.",
    "difficulty": "MEDIUM",
    "category": "Big Data",
    "categoryLabel": "Big Data",
    "niche": "",
    "domain": "Big Data",
    "subdomain": "",
    "source": "General Data Engineering",
    "sourceDb": "general",
    "sourceLabel": "Data Engineering",
    "tags": [
      "Big Data",
      ""
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "fabric-lakehouse-vs-warehouse-01",
    "question": "When should you choose Microsoft Fabric Data Warehouse over Fabric Lakehouse, and how do OneLake Shortcuts connect both without copying data?",
    "answer": "**Decision Matrix:**\n- **Fabric Lakehouse**: Best for PySpark/Spark SQL, Auto Loader/Notebooks, semi-structured JSON/Parquet landing, and ML. Its SQL Analytics Endpoint is **read-only** for T-SQL.\n- **Fabric Warehouse**: Best for T-SQL-first analytics teams needing full `INSERT/UPDATE/DELETE/MERGE`, multi-table transactions, and stored procedures.\n- **Zero-Copy Integration**: Mount external ADLS Gen2 / S3 Delta tables via **OneLake Shortcuts** and join across Lakehouse and Warehouse in OneLake without duplicating storage.",
    "difficulty": "MEDIUM",
    "category": "FABRIC",
    "categoryLabel": "FABRIC",
    "niche": "Lakehouse vs Warehouse Platform Choice",
    "domain": "Data Lakehouse & Architecture",
    "subdomain": "Microsoft Fabric Engines",
    "source": "Production Fabric Operations Bank",
    "sourceDb": "fabric_pbi",
    "sourceLabel": "Fabric & PBI",
    "tags": [
      "FABRIC",
      "Lakehouse vs Warehouse Platform Choice"
    ],
    "sources": [
      {
        "title": "Fabric decision guide: choose a data store",
        "url": "https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store",
        "publisher": "Microsoft Learn",
        "evidenceType": "documented-production-case"
      }
    ],
    "oralAnswer": "Choose Fabric Lakehouse for Spark/Python engineering, unstructured files, and Delta pipelines; choose Fabric Warehouse when T-SQL teams need full multi-table ACID transactions, stored procedures, and T-SQL DML. Both store open Delta Parquet on OneLake and read each other zero-copy via OneLake Shortcuts or cross-database queries.",
    "misconception": "Copying data between Lakehouse and Warehouse via Data Pipelines instead of referencing Delta tables directly over OneLake.",
    "followUps": [
      {
        "level": "L3",
        "prompt": "What breaks if you apply RLS on the Fabric Warehouse SQL layer while granting workspace Member access to OneLake files?",
        "answer": "Workspace Contributors/Members can read underlying Parquet files directly via Spark/OneLake, bypassing SQL-only RLS. Enforce least-privilege Viewer roles + OneLake Security (object/folder-level RBAC) alongside semantic model RLS."
      }
    ]
  },
  {
    "id": "fabric-directlake-fallback-01",
    "question": "A Fabric F64 Direct Lake semantic model suddenly slows from 400 ms to 18 seconds after a nightly Spark load. How do you verify DirectQuery fallback and fix it?",
    "answer": "**Root Cause & Verification:** Direct Lake defaults to `Automatic` fallback. When nightly streaming/append jobs leave >1,000 tiny Parquet files or breach F64's 25 GB column memory limit, framing falls back to DirectQuery against the SQL Analytics Endpoint.\n\n**Fix:** Run `OPTIMIZE gold.fact_sales VORDER`, verify `numFiles` via `DESCRIBE DETAIL`, prune high-cardinality unused string columns from the semantic model, and test with `DirectLakeBehavior = DirectLakeOnly` in staging.",
    "difficulty": "HARD",
    "category": "FABRIC",
    "categoryLabel": "FABRIC",
    "niche": "Direct Lake Guardrails & Fallback Triage",
    "domain": "Analytics, BI & AI",
    "subdomain": "Direct Lake & F-SKU Capacity",
    "source": "Production Fabric Operations Bank",
    "sourceDb": "fabric_pbi",
    "sourceLabel": "Fabric & PBI",
    "tags": [
      "FABRIC",
      "Direct Lake Guardrails & Fallback Triage"
    ],
    "sources": [
      {
        "title": "Learn about Direct Lake in Power BI and Microsoft Fabric",
        "url": "https://learn.microsoft.com/en-us/fabric/get-started/direct-lake-overview",
        "publisher": "Microsoft Learn",
        "evidenceType": "documented-production-case"
      }
    ],
    "oralAnswer": "Check DAX Studio Server Timings for SQL queries hitting the SQL Analytics Endpoint and inspect `DESCRIBE DETAIL` on the underlying Delta table. On F64, exceeding 1,000 Parquet files, row-group limits, or the 25 GB memory guardrail silently falls back to DirectQuery; running `OPTIMIZE table VORDER` restores Direct Lake framing.",
    "misconception": "Blaming DAX syntax or scaling up from F64 to F128 before checking small-file counts created by uncompacted micro-batches.",
    "followUps": [
      {
        "level": "L4",
        "prompt": "How do you stop heavy nightly Spark jobs on the same F64 capacity from throttling interactive Power BI users at 09:00 AM?",
        "answer": "Inspect Fabric Capacity Metrics App for 24-hour background smoothing carryover; isolate bursty ETL onto a dedicated pauseable F-capacity (or Databricks job compute writing to shortcutted ADLS Gen2 Delta tables) so interactive CU budgets stay protected."
      }
    ]
  },
  {
    "id": "pbi-dax-distinct-total-01",
    "question": "A Power BI table shows 40 unique customers in Online and 35 in Store, yet the Total row shows 60 instead of 75. Is Power BI broken, and how do you explain or adjust it?",
    "answer": "**30-Second Answer:** DAX evaluates every visual cell independently in its own filter context. The Total row removes the Channel filter and computes `DISTINCTCOUNT(Sales[CustomerKey])` across the union of both channels. Because 15 customers bought both Online and in Store, the true unique customer count is `40 + 35 - 15 = 60`.\n\n**When to Change It:** Keep 60 if executives want true unique customers. Only if Finance explicitly wants total channel-customer touchpoints (75) should you author `SUMX(VALUES(DimChannel[Channel]), [Unique Customers])` and rename the measure clearly.",
    "difficulty": "MEDIUM",
    "category": "POWER BI",
    "categoryLabel": "POWER BI",
    "niche": "DAX Filter Context & Non-Additive Totals",
    "domain": "Analytics, BI & AI",
    "subdomain": "DAX Evaluation Context",
    "source": "Production BI & DAX Interview Bank",
    "sourceDb": "fabric_pbi",
    "sourceLabel": "Fabric & PBI",
    "tags": [
      "POWER BI",
      "DAX Filter Context & Non-Additive Totals"
    ],
    "sources": [
      {
        "title": "Learn DAX basics in Power BI Desktop",
        "url": "https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-quickstart-learn-dax-basics",
        "publisher": "Microsoft Learn",
        "evidenceType": "documented-production-case"
      }
    ],
    "oralAnswer": "No — Power BI is mathematically right. DAX does not sum visual rows; it re-evaluates DISTINCTCOUNT(CustomerKey) in the Total row's unfiltered channel context, where 15 omnichannel customers bought in both channels (40 + 35 - 15 = 60).",
    "misconception": "Assuming visual totals always equal the arithmetic sum of displayed rows or blindly wrapping every measure in SUMX without verifying business intent.",
    "followUps": [
      {
        "level": "L3",
        "prompt": "What happens if an inactive relationship exists between OrderDate and ShipDate and you write CALCULATE([Revenue], USERELATIONSHIP(Sales[ShipDate], DimDate[Date]))?",
        "answer": "USERELATIONSHIP temporarily activates the inactive ShipDate relationship strictly inside that CALCULATE filter context while deactivating the default OrderDate relationship for that evaluation."
      }
    ]
  },
  {
    "id": "adf-ir-1",
    "question": "How do you design a zero-trust network perimeter for ADF accessing an isolated Azure SQL Database using a Self-Hosted Integration Runtime (SHIR) and private endpoints?",
    "answer": "To design a zero-trust network perimeter for an ADF pipeline accessing an isolated Azure SQL Database, follow these architectural steps:\n\n1. Network Isolation: Disable 'Public Network Access' on both Azure SQL and ADF. Provision a virtual network (VNet) representing your secure enclave. Construct a Private Endpoint for the Azure SQL Database inside a dedicated subnet within the VNet, linking it to the private DNS zone `privatelink.database.windows.net`.\n\n2. SHIR Deployment: Deploy the Self-Hosted Integration Runtime (SHIR) on an virtual machine (on-premises or in Azure) inside the same VNet (or a peered hub VNet). The SHIR node does not require any inbound ports open; it establishes outbound-only connections using Azure Relay over port 443. Set up the SHIR to communicate via Private Endpoints to the ADF control plane by creating private endpoints for the data factory instance (`gateway` and `portal` sub-resources).\n\n3. Credential & Identity Security: Set up linked services using Azure AD Managed Service Identity (MSI) or User-Assigned Managed Identity, rather than embedding connection strings. The SHIR acts as a secure proxy executing queries inside the VNet, utilizing local Windows Data Protection API (DPAPI) to encrypt credential payloads stored locally on the SHIR nodes or retrieving them directly from Azure Key Vault over its own Private Endpoint.",
    "difficulty": "HARD",
    "category": "ADF",
    "categoryLabel": "ADF",
    "niche": "Integration Runtimes & Hybrid Network Security Architecture",
    "domain": "Data Pipelines & Ingestion",
    "subdomain": "Integration Runtimes & Hybrid Network Security Architecture",
    "source": "Core Architect",
    "sourceDb": "fabric_pbi",
    "sourceLabel": "Fabric & PBI",
    "tags": [
      "ADF",
      "Integration Runtimes & Hybrid Network Security Architecture"
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "adf-ir-2",
    "question": "What are the architectural trade-offs between utilizing an Azure Integration Runtime with Managed Virtual Network vs. an on-premises SHIR for cross-region private data egress?",
    "answer": "The choice between an Azure Integration Runtime with Managed VNet and an on-premises SHIR for cross-region egress involves several core trade-offs:\n\n1. Compute and Performance overhead: Managed VNet IR spins up serverless compute on-demand. When executing mapping data flows, there is a cold start/provisioning delay (unless TTL is configured). In contrast, an on-premises SHIR runs on pre-provisioned virtual machines, eliminating cold start delays but requiring you to pay for underutilized VM resources.\n\n2. Connectivity & Cost: Managed VNet requires managed private endpoints, which incur hourly resource charges and data processing fees per gigabyte. For cross-region egress, traffic travels across Microsoft's backbone network. An on-premises SHIR egresses traffic over ExpressRoute or VPN tunnels. While utilizing ExpressRoute Private Peering minimizes internet-facing exposure, it is bounded by the circuit's bandwidth limit, whereas Managed VNet scales dynamically.\n\n3. Operational Complexity: Managed VNet is fully managed by Microsoft, requiring zero OS-level patching, upgrade management, or node scale configurations. A SHIR requires active maintenance, OS patching, High Availability (HA) node configuration, and monitoring of physical compute bottlenecks.",
    "difficulty": "EASY",
    "category": "ADF",
    "categoryLabel": "ADF",
    "niche": "Integration Runtimes & Hybrid Network Security Architecture",
    "domain": "Data Pipelines & Ingestion",
    "subdomain": "Integration Runtimes & Hybrid Network Security Architecture",
    "source": "Core Architect",
    "sourceDb": "fabric_pbi",
    "sourceLabel": "Fabric & PBI",
    "tags": [
      "ADF",
      "Integration Runtimes & Hybrid Network Security Architecture"
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "adf-ir-3",
    "question": "When configuring an SHIR cluster with 4 nodes, how exactly is the concurrent job scheduling distributed among nodes, and how do you handle localized node starvation?",
    "answer": "In a multi-node SHIR cluster, job scheduling is managed via a pull-based cooperative scheduling model driven by the ADF control plane:\n\n1. Pull Mechanism: Each active SHIR node periodically polls the ADF gateway service via HTTPS (port 443) requesting a task. The control plane assigns tasks based on node status, running jobs, and capacity limit. There is no push coordinator from the control plane; nodes fetch jobs themselves.\n\n2. Job Capacity: Every node has a capacity limit defined by the `ConcurrentJobsLimit` parameter (defaults to a value based on the node's CPU cores). If a node reaches this capacity, it stops polling for new tasks.\n\n3. Node Starvation Mitigation: Localized starvation occurs when one node has low resource utilization but cannot accept jobs, or when memory-intensive tasks crash a node. To mitigate this: (a) Enable high availability by pairing nodes into active-active clusters. (b) Monitor resource metrics using Windows Performance Counters or Azure Monitor. (c) Adjust the `ConcurrentJobsLimit` dynamically on each node via the Configuration Manager or PowerShell, ensuring nodes with higher CPU/RAM allocations have higher limits, preventing weaker nodes from choking under heavy Lookups or Stored Procedure tasks.",
    "difficulty": "EASY",
    "category": "ADF",
    "categoryLabel": "ADF",
    "niche": "Integration Runtimes & Hybrid Network Security Architecture",
    "domain": "Data Pipelines & Ingestion",
    "subdomain": "Integration Runtimes & Hybrid Network Security Architecture",
    "source": "Core Architect",
    "sourceDb": "fabric_pbi",
    "sourceLabel": "Fabric & PBI",
    "tags": [
      "ADF",
      "Integration Runtimes & Hybrid Network Security Architecture"
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "adf-ir-4",
    "question": "Explain the precise network handshake and protocol shift when a SHIR upgrades itself automatically. How do you prevent auto-update failure in strict outbound-proxy white-listed environments?",
    "answer": "The SHIR auto-update mechanism follows a specific multi-step handshake:\n\n1. Heartbeat check: The SHIR service running on the host regularly polls the ADF control plane. When a new version is published, the control plane sends an update instruction to the SHIR host service.\n\n2. Download Handshake: The SHIR updater initiates an outbound HTTP/HTTPS request to the Microsoft Download Center to download the MSI package. The protocol uses TLS 1.2 to authenticate the download endpoints.\n\n3. Local Execution: Once the MSI is downloaded and verified against its cryptographic hash, the SHIR host service spawns the installation helper process. It temporarily pauses the integration runtime service (stopping job executions), runs the upgrade, and restarts the service.\n\n4. Strict Proxy Whitelisting: In locked-down corporate environments utilizing outbound proxies (e.g., Squid, Zscaler), the update will fail if the download URLs are blocked. To prevent this, whitelist: `*.servicebus.windows.net`, `*.core.windows.net`, and Microsoft download endpoints (`*.download.microsoft.com`, `download.microsoft.com`). Ensure the proxy configuration matches the Local System account context (using `netsh winhttp` or configuring proxy settings in the `diahost.exe.config` file), as the auto-updater runs under the SYSTEM context, not the user context.",
    "difficulty": "EASY",
    "category": "ADF",
    "categoryLabel": "ADF",
    "niche": "Integration Runtimes & Hybrid Network Security Architecture",
    "domain": "Data Pipelines & Ingestion",
    "subdomain": "Integration Runtimes & Hybrid Network Security Architecture",
    "source": "Core Architect",
    "sourceDb": "fabric_pbi",
    "sourceLabel": "Fabric & PBI",
    "tags": [
      "ADF",
      "Integration Runtimes & Hybrid Network Security Architecture"
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "adf-ir-5",
    "question": "How would you programmatically rotate the Authentication Keys of a multi-node SHIR without causing inflight pipeline disruption or downtime?",
    "answer": "To rotate Authentication Keys of an SHIR cluster programmatically without downtime, you must exploit the dual-key architecture (Primary and Secondary keys):\n\n1. Use the Azure CLI or Azure PowerShell module (`Update-AzDataFactoryV2IntegrationRuntimeKey`) to generate a new Secondary key while leaving the Primary key active. Because all nodes are currently authenticated via the Primary key, inflight jobs are unaffected.\n\n2. Programmatically connect to each SHIR node (using PowerShell Remoting, Ansible, or Azure VM Run Command). Use the SHIR command-line utility `dmgcmd.exe` located in `C:\\Program Files\\Microsoft Integration Runtime\\<version>\\Shared\\`.\n\n3. Run the registration command on one node at a time: `dmgcmd.exe -k <New_Secondary_Key>`. Re-registering a node updates its local credential store and restarts its connection to the ADF gateway. Run this sequentially across nodes. Inflight jobs on other nodes will continue running.\n\n4. Once all nodes are registered with the new Secondary key, repeat the API call to regenerate the Primary key, completing the rotation cycle without pipeline interruption.",
    "difficulty": "EASY",
    "category": "ADF",
    "categoryLabel": "ADF",
    "niche": "Integration Runtimes & Hybrid Network Security Architecture",
    "domain": "Data Pipelines & Ingestion",
    "subdomain": "Integration Runtimes & Hybrid Network Security Architecture",
    "source": "Core Architect",
    "sourceDb": "fabric_pbi",
    "sourceLabel": "Fabric & PBI",
    "tags": [
      "ADF",
      "Integration Runtimes & Hybrid Network Security Architecture"
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "adf-ir-6",
    "question": "In a Managed VNet Integration Runtime, how do you manage and resolve private endpoint DNS conflicts when mapping to multiple storage accounts that share overlapping private DNS zones?",
    "answer": "Overlapping DNS private zones occur when ADF Managed VNet establishes private endpoints for different storage accounts (e.g., ADLS Gen2 in different regions or tenants) that resolve to the same root private domain (`privatelink.dfs.core.windows.net`):\n\n1. Managed VNet Isolation: Within the ADF Managed VNet, DNS resolution is handled internally by Azure's managed DNS resolver. When a managed private endpoint is created, Azure dynamically maps the storage FQDN to the allocated internal IP address within the isolated tenant subnet.\n\n2. DNS Lookup path: The query resolves within the context of the ADF Managed VNet, bypassing corporate on-premises DNS servers. The mapping is maintained automatically by the Azure fabric, so there are no logical DNS conflicts within the ADF execution compute itself.\n\n3. Resolution Conflicts in hybrid environments: If you are routing traffic through an on-premises network or a hub VNet, ensure that your DNS forwarders route queries to the Azure DNS IP `168.63.129.16`. Avoid manual hosts file modifications on SHIR nodes. Instead, utilize Azure Private DNS Zones linked to both the hub VNet and the spoke VNets, and configure DNS forwarders to query the Azure DNS server, which correctly resolves overlapping zones based on resource ID context.",
    "difficulty": "EASY",
    "category": "ADF",
    "categoryLabel": "ADF",
    "niche": "Integration Runtimes & Hybrid Network Security Architecture",
    "domain": "Data Pipelines & Ingestion",
    "subdomain": "Integration Runtimes & Hybrid Network Security Architecture",
    "source": "Core Architect",
    "sourceDb": "fabric_pbi",
    "sourceLabel": "Fabric & PBI",
    "tags": [
      "ADF",
      "Integration Runtimes & Hybrid Network Security Architecture"
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "adf-ir-7",
    "question": "How does the Azure Integration Runtime calculate TTL (Time-to-Live) cluster state preservation across consecutive parallel data flow executions, and how does it isolate compute tenants?",
    "answer": "1. TTL Mechanics: When a Mapping Data Flow executes on an Azure IR, it spins up a dedicated Azure Databricks/Spark cluster. The Time-to-Live (TTL) property allows the cluster compute resources to remain active (warm) for a specified duration (e.g., 30 minutes) after execution. If another data flow is triggered within the TTL window using the same Azure IR, it bypasses the 3-5 minute startup latency and executes immediately.\n\n2. Resource Preservation: The TTL cluster preserves the underlying VM states and Spark drivers. However, consecutive executions do not share execution states, memory spaces, or cached data; they run in isolated user contexts.\n\n3. Tenant Isolation: Compute tenant isolation is enforced at the physical virtual machine and network layer. ADF runs data flows within isolated containers using Hyper-V boundaries or dedicated VMs depending on the compute size. Even when using the public Integration Runtime, Azure employs secure virtualization policies to guarantee that memory pages and file system spaces of different tenants never overlap, ensuring zero leakage of data between running activities.",
    "difficulty": "EASY",
    "category": "ADF",
    "categoryLabel": "ADF",
    "niche": "Integration Runtimes & Hybrid Network Security Architecture",
    "domain": "Data Pipelines & Ingestion",
    "subdomain": "Integration Runtimes & Hybrid Network Security Architecture",
    "source": "Core Architect",
    "sourceDb": "fabric_pbi",
    "sourceLabel": "Fabric & PBI",
    "tags": [
      "ADF",
      "Integration Runtimes & Hybrid Network Security Architecture"
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "adf-ir-8",
    "question": "Detail the inner workings of the SHIR data credential encryption mechanism using DPAPI (Data Protection API). How do you back up and restore these credentials to a secondary SHIR group?",
    "answer": "1. Local Encryption: When you enter credentials for a local source system (e.g., SQL Server, Oracle) in an ADF Linked Service, the SHIR encrypts these credentials locally on the SHIR node using the Windows Data Protection API (DPAPI). The encryption uses a local machine-specific key, ensuring credentials are never sent to the cloud in plaintext.\n\n2. Multi-node Sync: In a multi-node cluster, credentials must be synchronized across nodes. The cluster uses an internal credential synchronization protocol. One node acts as the credential coordinator and distributes the encrypted payload to other nodes over local network ports (ports 8060 by default).\n\n3. Backup: To back up credentials, use the Integration Runtime Configuration Manager GUI or run `dmgcmd.exe -b <Backup_File_Path> <Password>`. This generates a secure encrypted file containing the credential database, encrypted with the password you provide.\n\n4. Restore: To restore to a secondary SHIR group, install the SHIR software on the new nodes, and during the configuration step, select 'Restore from backup' and provide the backup file and password. This decrypts the credentials and re-encrypts them using the new cluster's DPAPI keys, restoring connectivity to your linked services.",
    "difficulty": "EASY",
    "category": "ADF",
    "categoryLabel": "ADF",
    "niche": "Integration Runtimes & Hybrid Network Security Architecture",
    "domain": "Data Pipelines & Ingestion",
    "subdomain": "Integration Runtimes & Hybrid Network Security Architecture",
    "source": "Core Architect",
    "sourceDb": "fabric_pbi",
    "sourceLabel": "Fabric & PBI",
    "tags": [
      "ADF",
      "Integration Runtimes & Hybrid Network Security Architecture"
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  },
  {
    "id": "adf-ir-9",
    "question": "You notice your SHIR is suffering from massive thread pool exhaustion under heavy parallel Lookup activities. Explain how to fine-tune ConcurrentJobsLimit via PowerShell without altering the UI configuration.",
    "answer": "When an SHIR node runs heavy concurrent activities, thread pool exhaustion can cause heartbeat drops. You can modify the `ConcurrentJobsLimit` directly on the SHIR host VM using the local PowerShell module:\n\n1. Remote into the SHIR VM and import the Integration Runtime administration module. Open PowerShell as Administrator.\n\n2. Run the command to set the limit: `& \"C:\\Program Files\\Microsoft Integration Runtime\\<version>\\Shared\\dmgcmd.exe\" -cj <limit_number>`. For instance, to increase the limit to 64 concurrent tasks: `& \"dmgcmd.exe\" -cj 64`.\n\n3. To verify the change, run `& \"dmgcmd.exe\" -status` which prints out the active node configuration, CPU/memory usage, and current concurrent jobs limits.\n\n4. This changes the setting at the node level, bypassing the default automatic limit calculated based on CPU cores. Note that setting this value too high on under-provisioned VMs can lead to memory starvation, so coordinate thread limits with VM sizing.",
    "difficulty": "EASY",
    "category": "ADF",
    "categoryLabel": "ADF",
    "niche": "Integration Runtimes & Hybrid Network Security Architecture",
    "domain": "Data Pipelines & Ingestion",
    "subdomain": "Integration Runtimes & Hybrid Network Security Architecture",
    "source": "Core Architect",
    "sourceDb": "fabric_pbi",
    "sourceLabel": "Fabric & PBI",
    "tags": [
      "ADF",
      "Integration Runtimes & Hybrid Network Security Architecture"
    ],
    "sources": [],
    "oralAnswer": null,
    "misconception": null,
    "followUps": null
  }
]) as unknown as UnifiedQuestion[];

export const TOTAL_SCENARIO_COUNT = CONTENT_COUNTS.scenarios;
export const INITIAL_SCENARIO_ITEMS: ArchitectureQuestion[] = ([
  {
    "id": "arch-cdc-50k-order-state",
    "problemId": "cdc-latest-live-order",
    "source": "Worked Flagship Architect Sequence",
    "category": "Streaming & Lakehouse Architecture",
    "niche": "50k Events/s CDC Order State & 48h Replay",
    "difficulty": "ARCHITECT",
    "question": "Design the order-state platform for 50,000 events/s average (800 B/event) sustained 24h, 5× peak bursts, 2-minute freshness SLA, durable delete ordering, and a 48-hour replay running alongside live traffic.",
    "constraints": [
      "Sustained rate: 50,000 events/s × 800 B = 40 MB/s (decimal).",
      "Daily raw volume: 40 MB/s × 86,400 s = 3.456 TB/day.",
      "Peak 5× burst: 250,000 events/s = 200 MB/s.",
      "Freshness SLA: <= 2 minutes end-to-end; 48h replay = 6.912 TB raw alongside live traffic."
    ],
    "sizingMath": "Decimal units: 50,000 × 800 B = 40,000,000 B/s = 40 MB/s avg. 40 MB/s × 86,400 s = 3,456,000 MB = 3.456 TB/day. 5× peak = 200 MB/s. 48h replay = 6.912 TB. Partition count = ceil(peak_MB_s / measured_per_partition_throughput_MB_s) × safety_headroom (never guess a magic number without benchmarking sink & deserializer throughput).",
    "alternatives": [
      {
        "name": "Option A: Kafka (Keyed by order_id) -> Spark Structured Streaming Micro-Batch (30s) -> Delta Silver with Deletion Vectors + Tombstones",
        "pros": "Meets 2-minute freshness comfortably with lower cost than continuous sub-second engines; Bronze is immutable for replay; Delta MERGE + DVs cut write amplification.",
        "cons": "Requires pre-dedup inside each micro-batch and explicit replay-lane isolation so 6.912 TB replay does not saturate live consumer lag."
      },
      {
        "name": "Option B: Apache Flink Stateful Keyed Upsert -> Iceberg/Delta + Low-Latency Serving KV (RocksDB / Lakebase)",
        "pros": "Sub-second freshness and native RocksDB last-applied-version state per order_id without scanning Parquet during every event.",
        "cons": "Higher operational complexity (checkpoint tuning, state migration) than needed if SLA is 2 minutes."
      }
    ],
    "constraintShock": {
      "prompt": "Mid-interview shock: A 48-hour upstream bug replay (6.912 TB) must run during peak business hours without pushing live freshness past 2 minutes.",
      "impact": "Never push 6.912 TB through the live Kafka topic/consumer group! Isolate replay on a dedicated batch backfill cluster reading from immutable Bronze into a staging snapshot, reconcile via `(utc, seq)` version comparison, and merge disjoint partitions with Deletion Vectors enabled."
    },
    "rubric": {
      "basic": "Derives 40 MB/s, 3.456 TB/day, 200 MB/s peak and chooses order_id partitioning + append-only Bronze.",
      "strong": "Sizes partitions from measured consumer throughput, keeps durable tombstones/version store against late deletes, and handles hot keys.",
      "architect": "Separates live lane from 48h replay lane, quantifies Delta DV vs CoW write cost, defines conflict quarantine + reconciliation gates, and names exact Flink vs Spark reversal threshold (<5s SLA)."
    },
    "answer": "### 1. Worked Sizing Calculation (Decimal Units)\n- **Average ingest**: `50,000 events/s × 800 bytes = 40 MB/s`\n- **Sustained daily raw volume**: `40 MB/s × 86,400 s = 3.456 TB/day`\n- **5× peak throughput**: `250,000 events/s × 800 bytes = 200 MB/s`\n- **48-hour replay payload**: `2 × 3.456 TB = 6.912 TB raw`\n- **Partition sizing rule**: Do **not** guess a partition count. Measure single-partition consumer + JSON/Avro deserialization + sink throughput under realistic skew (`T_part` MB/s), then provision `ceil(200 MB/s / T_part) × 1.5` headroom (e.g., if measured `T_part = 5 MB/s`, start near 60 partitions and validate p99 batch duration < 30s).\n\n### 2. Write Path, Commit Boundaries & Delete Safety\n- **Kafka topic** keyed by `order_id` (not `merchant_id`, breaking merchant hot spots while preserving per-order ordering).\n- **Bronze**: Immutable append-only Delta table storing every raw event + arrival metadata + quarantine side table for NULL keys.\n- **Silver (`order_state`)**: 30-second micro-batch pre-deduplicates per `(order_id, utc DESC, seq DESC)` with `DENSE_RANK()=1` conflict hold, then executes Delta MERGE with **Deletion Vectors enabled** (`delta.enableDeletionVectors=true`) and **soft-delete tombstones** (`is_deleted=true, last_utc, last_seq`) so older late events never resurrect deleted orders.\n- **Gold (`live_orders` view/table)**: Filters `WHERE NOT is_deleted`, clustered via Liquid Clustering on `(order_date, order_id)`.\n\n### 3. Isolating the 48-Hour Replay Alongside Live Traffic\nRun the 6.912 TB replay on an **isolated backfill cluster** reading Bronze (not re-injecting into live Kafka). Pre-aggregate replay events per `order_id` to their winning `(utc, seq)`, then MERGE into Silver guarded by `s.utc > t.utc OR (s.utc = t.utc AND s.seq > t.seq)` across disjoint date slices so live 2-minute freshness is untouched.",
    "sources": [
      {
        "title": "Why does df.limit keep changing in PySpark? (Unstable ordering)",
        "url": "https://stackoverflow.com/questions/37147032/why-does-df-limit-keep-changing-in-pyspark",
        "publisher": "Stack Overflow",
        "evidenceType": "community-issue"
      },
      {
        "title": "row_number ranking window function",
        "url": "https://docs.databricks.com/gcp/en/sql/language-manual/functions/row_number",
        "publisher": "Databricks Documentation",
        "evidenceType": "documented-production-case"
      },
      {
        "title": "Upsert into a Delta Lake table using merge",
        "url": "https://docs.databricks.com/aws/en/delta/merge",
        "publisher": "Databricks Documentation",
        "evidenceType": "documented-production-case"
      }
    ]
  },
  {
    "id": "arch-batch-to-stream-migration",
    "problemId": "migration-batch-to-stream",
    "source": "Documented Production Case (Meta Engineering Methodology)",
    "category": "Migrations & Modernization",
    "niche": "Batch-to-Stream Shadow Run, Delayed Truth & Cutover",
    "difficulty": "ARCHITECT",
    "question": "Migrate a mission-critical daily batch revenue & engagement pipeline to continuous streaming with delayed truth, shadow-run parity checks, zero-downtime cutover, and instant rollback.",
    "constraints": [
      "Late mobile/offline events arrive up to 6 hours after event time ('delayed truth').",
      "Legacy batch pipeline runs at 04:00 UTC and drives finance/executive dashboards.",
      "Cutover requires <= 0.05% reconciled variance over 14 consecutive shadow days."
    ],
    "sizingMath": "1.8 TB/day events; shadow phase runs batch + stream in parallel (~1.6x temporary compute cost for 2–4 weeks), bounded by a hard sunset date once parity holds.",
    "alternatives": [
      {
        "name": "Option A: Dual-Run Shadow + Automated Key-Grain Parity Harness + Alias Cutover",
        "pros": "Proves exact numerical equivalence on delayed truth before any consumer switches; rollback is a single view/alias flip back to batch.",
        "cons": "Temporary dual-compute spend during shadow verification window."
      },
      {
        "name": "Option B: Big-Bang Weekend Cutover",
        "pros": "Zero parallel compute cost.",
        "cons": "Unacceptable risk: late-event watermark semantics and timezone edge cases almost always diverge silently from batch SQL."
      }
    ],
    "constraintShock": {
      "prompt": "Mid-interview shock: During shadow day 9, streaming and batch disagree by 1.4% on yesterday's totals at 05:00 UTC.",
      "impact": "Halt cutover immediately. Separate true logic bugs from delayed-truth timing by comparing at identical event-time watermark cutoffs (e.g. events with `arrival_ts <= 04:00 UTC`), run a key-grain diff (`FULL OUTER JOIN`), and fix late-event retraction/watermark horizon before restarting the 14-day parity clock."
    },
    "rubric": {
      "basic": "Proposes shadow run alongside batch and explains delayed truth / late arrivals.",
      "strong": "Compares batch vs stream at identical arrival cutoffs, automates key-grain diffing, and uses a view/table alias for instant rollback.",
      "architect": "Handles late corrections/retractions after watermark expiry (Kappa + scheduled late-correction sweep), sets explicit parity SLOs, and plans legacy batch decommissioning."
    },
    "answer": "### 1. Delayed Truth & Dual-Run Shadow Architecture\nInspired by Meta Engineering's reusable batch-to-streaming migration methodology, treat parity verification as a first-class pipeline:\n1. **Shared Ingestion Backbone**: Both legacy batch and new streaming jobs read the exact same immutable raw event log so input drift never masks logic bugs.\n2. **Delayed Truth Contract**: Explicitly model two horizons — **live streaming** (2-minute freshness, watermark = 6h handling 99.7% of events) plus a **late-arrival correction path** (or retraction/recompute sweep for events arriving >6h late) so finance closes match 100%.\n3. **Automated Parity Harness**: Run a daily key-grain `FULL OUTER JOIN` comparing batch vs stream at an identical `arrival_ts` cutoff, classifying `MATCHED`, `MISSING_IN_STREAM`, `EXTRA_IN_STREAM`, and `VALUE_DELTA`.\n\n### 2. Zero-Downtime Cutover & Rollback\nConsumers read from a stable logical alias (`gold.v_metrics`). Flip the alias from `gold.metrics_batch` to `gold.metrics_stream` only after 14 consecutive days within the <= 0.05% parity gate. Keep batch warm for 7 days post-cutover so rollback is an atomic 1-second metadata swap.",
    "sources": [
      {
        "title": "From Batch to Streaming: Reusing a Migration Methodology at Meta Scale",
        "url": "https://engineering.fb.com/2026/12/14/data-infrastructure/from-batch-to-streaming-reusing-a-migration-methodology-at-meta-scale/",
        "publisher": "Meta Engineering",
        "evidenceType": "documented-production-case"
      }
    ]
  },
  {
    "id": "arch-payment-reconciliation-platform",
    "problemId": "design-payment-reconciliation",
    "source": "Staff Data Architect Design",
    "category": "FinTech & Transactional Data Systems",
    "niche": "Dual-Ledger Payment Reconciliation & Partial Refunds",
    "difficulty": "ARCHITECT",
    "question": "Design a payment reconciliation platform ingesting internal order events, PSP settlement files (Stripe/Adyen), chargebacks, and partial refunds with penny-exact Decimal accounting and auditability.",
    "constraints": [
      "12M transactions/day; PSP settlement files arrive T+1 with late corrections up to T+30.",
      "Strict accounting rule: never overwrite closed monthly ledger periods."
    ],
    "sizingMath": "12M tx/day × 1.2 KB = 14.4 GB/day raw; 5-year regulatory retention = ~26 TB compressed Parquet (~$600/mo object storage).",
    "alternatives": [
      {
        "name": "Option A: Append-Only Double-Entry Ledger + Daily Reconciliation State Machine",
        "pros": "Immutable audit trail, clean handling of partial refunds/FX fees/chargebacks without mutating closed periods.",
        "cons": "Queries for current open exceptions read a derived reconciliation state view."
      },
      {
        "name": "Option B: Mutable Single-Row Orders Table Updated In Place",
        "pros": "Simpler initial SQL.",
        "cons": "Fails financial audits: partial refunds and FX adjustments destroy historical point-in-time balances."
      }
    ],
    "constraintShock": {
      "prompt": "Mid-interview shock: A PSP settles a batch in EUR for GBP orders with a 3-day FX delay, causing 180,000 false mismatch alerts.",
      "impact": "Store both transaction currency + settlement currency + FX rate reference IDs as explicit ledger lines; reconcile gross captured amount in transaction currency separately from FX fee/variance entries."
    },
    "rubric": {
      "basic": "Uses Decimal precision, pre-aggregates order lines vs payments, and runs FULL OUTER JOIN reconciliation.",
      "strong": "Models immutable double-entry ledger lines with accounting_date vs event_date and routes exceptions to an ops queue.",
      "architect": "Handles multi-currency FX settlements, T+30 chargebacks, idempotent replay of duplicate PSP files, and SOX audit lineage."
    },
    "answer": "### 1. Data Model: Immutable Double-Entry Ledger\nNever mutate closed accounting entries. Model `fact_ledger_entries` at `(entry_id, order_id, entry_type [AUTH|CAPTURE|SETTLEMENT|REFUND|FEE|FX_ADJ|CHARGEBACK], currency, amount_decimal_18_4, event_ts, accounting_date)`. Keep `fact_order_lines` separate from `fact_payments` so M×N joins never inflate revenue.\n\n### 2. Reconciliation State Machine\nMatch internal captures against PSP settlement batches via deterministic `psp_tx_id`, classifying every transaction as `RECONCILED`, `PENDING_SETTLEMENT (<= T+3)`, `AMOUNT_MISMATCH`, `MISSING_IN_PSP`, or `ORPHAN_PSP`. Deduplicate re-sent PSP SFTP files using SHA-256 file hash + row idempotency keys."
  },
  {
    "id": "arch-clickstream-analytics-scale",
    "problemId": "design-clickstream-analytics",
    "source": "Staff Data Architect Design",
    "category": "Streaming & Lakehouse Architecture",
    "niche": "Real-Time Clickstream, Sessionization & Funnel Serving",
    "difficulty": "ARCHITECT",
    "question": "Design a clickstream analytics platform ingesting 100,000 events/s (500 B/event), computing 30-minute inactivity sessions, funnel conversion, and sub-second product dashboards.",
    "constraints": [
      "100k events/s × 500 B = 50 MB/s avg (4.32 TB/day), 4× peak = 200 MB/s.",
      "Dashboard p95 query latency < 2 seconds for 90-day rolling funnels."
    ],
    "sizingMath": "50 MB/s × 86,400 = 4.32 TB/day raw JSON -> ~650 GB/day ZSTD Parquet (~58 TB for 90 days).",
    "alternatives": [
      {
        "name": "Option A: Kafka -> Lakehouse Silver (Delta/Iceberg) + ClickHouse/Pinot Serving Layer for Sub-Second Funnels",
        "pros": "Cheap object-store raw/Silver retention + sub-second OLAP funnel/cohort queries in ClickHouse/Pinot.",
        "cons": "Two storage engines to operate and keep consistent."
      },
      {
        "name": "Option B: Lakehouse-Only (Databricks SQL Serverless / Photon + Materialized Views)",
        "pros": "Single governed Unity Catalog copy; zero dual-sync complexity.",
        "cons": "High-QPS concurrent sub-second user-facing dashboards cost significantly more DBUs than ClickHouse/Pinot."
      }
    ],
    "constraintShock": {
      "prompt": "Mid-interview shock: Finance requires a 40% infrastructure cost reduction while keeping 90-day funnel dashboards under 3 seconds.",
      "impact": "Drop unused raw JSON attributes at edge/Bronze compression, pre-aggregate session-level summaries (reducing row count ~15× before ClickHouse/Gold serving), tier raw Bronze >14 days to cold archive, and switch batch rollups to Spot/Serverless auto-termination."
    },
    "rubric": {
      "basic": "Derives 50 MB/s & 4.32 TB/day and outlines Kafka -> Bronze/Silver -> serving DB.",
      "strong": "Handles 30-min sessionization state bounds, bot traffic filtering, and serving engine trade-offs.",
      "architect": "Quantifies 15× session rollup compression, solves the 40% FinOps shock cleanly, and protects against late mobile events."
    },
    "answer": "### 1. Sizing & Ingestion\n`100,000 events/s × 500 B = 50 MB/s` (`4.32 TB/day` raw, `200 MB/s` at 4× peak). Serialize at the edge with Protobuf/Avro (cutting wire & Kafka storage ~3×), key by `user_id`/`device_id`, and land raw events in immutable Bronze.\n\n### 2. Sessionization & Serving Trade-Off\nCompute 30-minute inactivity sessions in Silver (with a hard 4-hour max session cap so bot loops never hold unbounded state). Roll up raw clicks (15–25 events/session) into compact `fact_sessions` and funnel milestone tables (~15× row reduction) before loading into ClickHouse/Pinot (for >50 QPS sub-second product UI) or Databricks SQL Serverless (for internal BI <10 QPS)."
  },
  {
    "id": "arch-inventory-availability-consistency",
    "problemId": "design-inventory-availability",
    "source": "Staff Data Architect Design",
    "category": "Distributed Systems & Lakehouse",
    "niche": "Real-Time Inventory Availability & Oversell Prevention",
    "difficulty": "ARCHITECT",
    "question": "Design an inventory availability and analytics platform serving real-time stock counts across 500 warehouses while feeding lakehouse demand forecasting without overselling hot SKUs.",
    "constraints": [
      "Checkout reservations need strong per-(sku, warehouse) consistency (<50 ms).",
      "Analytics/forecasting needs 5-minute freshness across all historical stock movements."
    ],
    "sizingMath": "500 warehouses × 200k SKUs = 100M inventory rows (~12 GB operational state); 20k movements/s peak.",
    "alternatives": [
      {
        "name": "Option A: OLTP Reservation Store (PostgreSQL/Spanner) + Transactional Outbox CDC -> Lakehouse Analytics",
        "pros": "Strong ACID stock reservations prevent overselling; outbox guarantees zero lost events to analytical forecasting.",
        "cons": "Operational DB must shard/partition cleanly for flash-sale hot SKUs."
      },
      {
        "name": "Option B: Lakehouse-Direct Reservation Updates",
        "pros": "Single system.",
        "cons": "Rejected: Delta/Iceberg optimistic concurrency cannot sustain 20k/s sub-50ms row reservations on hot SKUs."
      }
    ],
    "constraintShock": {
      "prompt": "Mid-interview shock: One viral sneaker SKU receives 8,000 checkout reservations/second at Warehouse 1, causing severe row-lock contention.",
      "impact": "Split the hot SKU's stock across N virtual inventory buckets (e.g. 16 sub-rows per hot SKU) with atomic `WHERE qty >= req` updates or Redis/Lua pre-reservation backed by async ledger reconciliation."
    },
    "rubric": {
      "basic": "Separates OLTP reservation consistency from OLAP lakehouse analytics via CDC.",
      "strong": "Uses transactional outbox pattern and explicit `WHERE available_qty >= requested` atomic updates.",
      "architect": "Solves hot-SKU lock contention via inventory bucket sharding and designs periodic physical-vs-logical stock reconciliation."
    },
    "answer": "### 1. Separating Operational Consistency from Analytical Scale\nNever put checkout stock locks on a lakehouse table. Keep authoritative `(sku_id, warehouse_id)` balances in a strongly consistent OLTP store (PostgreSQL/CockroachDB/Spanner) updated via atomic conditional SQL (`UPDATE inventory SET available = available - :n WHERE sku_id = :s AND warehouse_id = :w AND available >= :n`) paired with a **Transactional Outbox** table.\n\n### 2. CDC to Lakehouse & Hot-SKU Sharding\nDebezium streams the outbox into Kafka -> Bronze/Silver Delta inventory ledger for 5-minute demand forecasting and stockout alerts. Under 8,000/s flash-sale contention on one SKU, shard hot SKU inventory into 16 sub-buckets to divide single-row lock contention 16×."
  },
  {
    "id": "arch-tenant-isolated-lakehouse",
    "problemId": "design-multi-tenant-platform",
    "source": "Staff Data Architect Design",
    "category": "Governance, Security & Multi-Tenancy",
    "niche": "Multi-Tenant Lakehouse Isolation & Noisy-Neighbor Control",
    "difficulty": "ARCHITECT",
    "question": "Design a multi-tenant SaaS data platform serving 500 enterprise tenants where one whale tenant generates 45% of total load, while enforcing strict data isolation, per-tenant FinOps chargeback, and regional residency.",
    "constraints": [
      "500 tenants (499 small/medium + 1 whale = 45% of compute & storage).",
      "EU/UK GDPR residency requires strict regional storage boundaries and right-to-be-forgotten deletes."
    ],
    "sizingMath": "Total 8 TB/day -> whale tenant = 3.6 TB/day; remaining 499 tenants average ~8.8 GB/day each.",
    "alternatives": [
      {
        "name": "Option A: Hybrid Tiered Isolation (Shared Pooled Catalog + RLS/ABAC for Standard Tenants; Dedicated Compute & Storage Silo for Whale/Regulated Tenants)",
        "pros": "Eliminates noisy-neighbor blasts from the whale tenant while avoiding 500× cluster/metadata management overhead.",
        "cons": "Control plane must route jobs/queries based on tenant tier metadata."
      },
      {
        "name": "Option B: Single Shared Table & Cluster for All 500 Tenants",
        "pros": "Simplest schema.",
        "cons": "Whale tenant starves shared clusters, skews partitions, and makes GDPR deletion/offboarding slow and risky."
      }
    ],
    "constraintShock": {
      "prompt": "Mid-interview shock: One EU region fails completely during peak hours and Enterprise Tier tenants demand RPO <= 15 minutes, RTO <= 30 minutes.",
      "impact": "Replicate encrypted Delta/Iceberg object storage asynchronously cross-region within the EU sovereignty zone (e.g. West Europe <-> North Europe), mirror Unity Catalog metadata via DABs/Terraform, and fail over DNS/SQL endpoints with warm standby serverless compute."
    },
    "rubric": {
      "basic": "Proposes tenant_id isolation with RLS/ABAC and separate EU/US regional storage.",
      "strong": "Uses hybrid silo-for-whale + pooled-for-SMB compute isolation and tags every job for `system.billing.usage` chargeback.",
      "architect": "Designs regional DR (RPO/RTO) respecting data sovereignty, GDPR Deletion Vectors + crypto-shredding, and automated tenant onboarding via IaC."
    },
    "answer": "### 1. Hybrid Isolation (Pool vs Silo)\nPut the 499 SMB tenants in a pooled regional lakehouse clustered by `(tenant_id, event_date)` with Unity Catalog row-level security (RLS) and per-tenant compute tags. Promote the 45%-load whale tenant (and strict regulatory tiers) into a **dedicated catalog/storage prefix + dedicated job/SQL compute pool** so flash-sale surges never starve other tenants.\n\n### 2. Regional Residency, GDPR & Chargeback\nDeploy independent regional data planes (UK/EU/US) with zero cross-border raw data replication. Enable Deletion Vectors + per-tenant customer-managed KMS keys (crypto-shredding) for rapid offboarding, and attribute 100% of compute DBUs via mandatory `tenant_id` cluster/warehouse tags joined with `system.billing.usage`."
  },
  {
    "id": "arch-legacy-warehouse-cutover",
    "problemId": "design-warehouse-migration",
    "source": "Staff Data Architect Design",
    "category": "Migrations & Modernization",
    "niche": "Legacy EDW to Lakehouse Cutover & Disagreement Resolution",
    "difficulty": "ARCHITECT",
    "question": "Plan a zero-downtime migration of a 120 TB legacy enterprise data warehouse (2,400 stored procedures, 600 BI reports) to a modern Lakehouse, including how you handle old-vs-new number disagreements at cutover.",
    "constraints": [
      "120 TB historical data; 2,400 legacy T-SQL/Teradata procedures.",
      "Finance prohibits silent metric changes; cutover window must support instant rollback."
    ],
    "sizingMath": "120 TB bulk export over 10 Gbps dedicated circuit (ExpressRoute/DirectConnect ~1 GB/s usable) takes ~34 hours raw -> stage historical partitions in parallel over 1 week, then switch to incremental CDC delta sync.",
    "alternatives": [
      {
        "name": "Option A: Domain-by-Domain Strangler Fig + Automated Reconciliation Harness",
        "pros": "Delivers incremental business value in 6-week waves, limits blast radius, and builds a reusable SQL diff/parity framework.",
        "cons": "Requires temporary bridge views/sync between migrated and unmigrated domains."
      },
      {
        "name": "Option B: Lift-and-Shift Automated Transpiler Big-Bang Cutover",
        "pros": "Looks fast on paper.",
        "cons": "Ports row-by-row cursors and non-SARGable anti-patterns onto cloud compute, causing 3× cost overruns and un-debuggable cutover failures."
      }
    ],
    "constraintShock": {
      "prompt": "Mid-interview shock: 48 hours before Finance Wave 1 cutover, automated parity flags a 0.6% revenue discrepancy between legacy EDW and the new Lakehouse.",
      "impact": "Freeze cutover and run automated root-cause triage: (1) check floating-point vs Decimal rounding (`FLOAT` vs `DECIMAL(18,4)`), (2) check NULL/collation/timezone differences, (3) check legacy bugs that Finance unknowingly relied on! Document any discovered legacy bug formally and obtain Finance sign-off before choosing whether to match legacy temporarily or publish a documented restatement."
    },
    "rubric": {
      "basic": "Recommends phased domain waves, bulk historical load + CDC catch-up, and parallel validation.",
      "strong": "Calculates network transfer time, prioritizes top 20% highest-value reports, and builds automated key-grain parity diffs.",
      "architect": "Handles legacy-vs-new disagreements with formal triage (rounding, timezone, legacy bugs), dual-run sunset criteria, and instant rollback aliases."
    },
    "answer": "### 1. Phased Strangler Fig Strategy & Transfer Math\nDo not lift-and-shift 2,400 legacy procedures blindly. Inventory lineage first — typically 30%–40% of legacy tables/reports are unused and can be retired. Transfer 120 TB historical data by domain over a dedicated ExpressRoute/DirectConnect link (~34h raw wire time at 1 GB/s, run incrementally over days), then trail with CDC.\n\n### 2. Resolving Old-vs-New Disagreements at Cutover\nRun dual-production shadow waves with an automated key-grain reconciliation harness (`FULL OUTER JOIN` + column-level tolerance checks). Classify every discrepancy into: (a) **Data type/rounding drift** (float vs Decimal), (b) **Timezone/DST or NULL semantics**, (c) **Transformation bug in new code**, or (d) **Pre-existing legacy EDW bug**. Never silently 'fix' a legacy bug on cutover day without Finance sign-off."
  },
  {
    "id": "arch-finops-40pct-cost-reduction",
    "problemId": "design-finops-40pct-cut",
    "source": "Staff Data Architect Design",
    "category": "FinOps & Cost Engineering",
    "niche": "Quantified 40% Lakehouse Cost Reduction Without Breaking SLAs",
    "difficulty": "ARCHITECT",
    "question": "Your lakehouse cloud + Databricks/Fabric bill grew to $180k/month. Leadership mandates a 40% reduction ($72k/month savings) within 60 days without breaking Tier-1 2-hour freshness SLAs. Walk through your measurement-first plan.",
    "constraints": [
      "Current spend: $180k/mo ($115k compute/DBUs, $40k SQL BI warehouses, $25k storage/egress).",
      "Target: <= $108k/mo ($72k/mo verified savings) with Tier-1 SLAs intact."
    ],
    "sizingMath": "Compute triage: (1) Right-size/Job-cluster migration from All-Purpose (-$28k/mo), (2) Enable Deletion Vectors + Liquid Clustering eliminating CoW MERGE write amplification (-$22k/mo), (3) Auto-suspend/Serverless BI SQL warehouses + query caching (-$14k/mo), (4) VACUUM + cold-tier raw Bronze >30d (-$10k/mo) = $74k/mo verified savings (41%).",
    "alternatives": [
      {
        "name": "Option A: Telemetry-Driven Workload Optimization (System Tables + Unit Cost per TB/Job)",
        "pros": "Cuts genuine waste (idle clusters, CoW write amp, All-Purpose jobs) while often IMPROVING job latency.",
        "cons": "Requires 2–4 weeks of profiling and targeted engineering changes."
      },
      {
        "name": "Option B: Blanket Cluster Downsizing & Relaxing All Schedules to Daily",
        "pros": "Fast to apply.",
        "cons": "Breaks Tier-1 SLAs and can actually INCREASE cost when undersized clusters spill heavily to disk for 3× longer."
      }
    ],
    "constraintShock": {
      "prompt": "Mid-interview shock: After 3 weeks, savings are tracking at only 22% because ad-hoc analyst notebooks keep spinning up un-capped GPU/memory clusters.",
      "impact": "Enforce Databricks Cluster Policies (mandatory auto-termination <= 20m, max workers cap, allowed VM families, Photon opt-in benchmarks) and route analysts to governed Serverless SQL Warehouses with budget alerts."
    },
    "rubric": {
      "basic": "Starts from billing/system tables rather than guessing and moves jobs off All-Purpose clusters.",
      "strong": "Quantifies unit cost per job/TB, targets write amplification + idle BI warehouses + storage VACUUM.",
      "architect": "Pairs technical fixes with FinOps guardrails (Cluster Policies, mandatory cost tags, showback) and verifies savings against baseline unit economics."
    },
    "answer": "### 1. Measure First (`system.billing.usage` & Unit Economics)\nRank the top 20 pipelines by **cost per successful run** and **cost per TB processed** before touching a single config.\n\n### 2. Ranked 40% Savings Plan ($74k/mo Verified)\n1. **Eliminate All-Purpose Clusters for Scheduled Jobs (-$28k/mo)**: Job compute is ~50%–65% cheaper per DBU than All-Purpose interactive clusters; combine with Spot workers for fault-tolerant Bronze/Silver stages (keeping driver On-Demand).\n2. **Kill Copy-on-Write MERGE Write Amplification (-$22k/mo)**: Enable Deletion Vectors + Liquid Clustering on top 10 MERGE tables (cuts bytes rewritten >85%).\n3. **BI SQL Warehouse Governance (-$14k/mo)**: Aggressive auto-stop (5–10m), Photon benchmark check (keep Photon only where speedup exceeds DBU multiplier), and result caching.\n4. **Storage Hygiene (-$10k/mo)**: Enforce 7–14 day `VACUUM` cadence and lifecycle-tier raw Bronze >30 days to Cool/Archive storage."
  },
  {
    "id": "arch-fabric-lakehouse-vs-warehouse-directlake",
    "problemId": "design-fabric-serving",
    "source": "Microsoft Fabric & BI Architecture",
    "category": "Microsoft Fabric Architecture",
    "niche": "Fabric Lakehouse vs Warehouse, OneLake Shortcuts & F64 Sizing",
    "difficulty": "ARCHITECT",
    "question": "Choose between Microsoft Fabric Lakehouse, Fabric Data Warehouse, and OneLake Shortcuts for an enterprise with existing ADLS Gen2 Delta tables, 40 T-SQL analysts, and 800 Power BI viewers on an F64 capacity.",
    "constraints": [
      "30 TB existing Delta tables in ADLS Gen2 (managed by Databricks).",
      "40 T-SQL analysts need multi-table ACID transactions; 800 Power BI viewers need Direct Lake.",
      "F64 capacity: 64 CUs with 24-hour background smoothing and 25 GB Direct Lake memory ceiling."
    ],
    "sizingMath": "Keep 30 TB in ADLS Gen2 via zero-copy OneLake Shortcuts (zero duplication cost = ~$690/mo saved + zero sync lag). Compact Gold Direct Lake tables via V-Order so resident VertiPaq columns stay < 18 GB (leaving 7 GB headroom under F64 25 GB guardrail).",
    "alternatives": [
      {
        "name": "Option A: OneLake Shortcuts to ADLS Delta + Fabric Lakehouse for Spark/Direct Lake + Fabric Warehouse for T-SQL Curated Marts",
        "pros": "Zero data copy from Databricks ADLS, native T-SQL DML/transactions for analysts, and Direct Lake framing for Power BI.",
        "cons": "Requires cross-workspace governance alignment between Unity Catalog and Purview/Fabric roles."
      },
      {
        "name": "Option B: Copy All 30 TB Into Fabric Warehouse via Pipelines",
        "pros": "Everything sits physically inside Fabric storage.",
        "cons": "Doubles storage, adds ETL lag and F64 CU burn, and creates two conflicting sources of truth."
      }
    ],
    "constraintShock": {
      "prompt": "Mid-interview shock: Heavy nightly Spark jobs cause morning interactive Power BI reports to hit F64 CU throttling.",
      "impact": "Use Fabric Capacity Metrics App to inspect background smoothing carryover, isolate heavy ETL onto a separate pauseable capacity (or Databricks job compute writing to shortcutted ADLS), and set workload-specific Spark pool limits."
    },
    "rubric": {
      "basic": "Uses OneLake Shortcuts to avoid copying ADLS data and chooses Direct Lake for Power BI.",
      "strong": "Distinguishes Lakehouse (Spark/Delta) vs Warehouse (full T-SQL DML) and respects F64 25 GB & file-count guardrails.",
      "architect": "Designs capacity isolation against CU smoothing/throttling, V-Order compaction before framing, and Purview/RLS security governance."
    },
    "answer": "### 1. Zero-Copy Storage & Engine Split\nMount the existing 30 TB ADLS Gen2 Delta tables using **OneLake Shortcuts** rather than duplicating bytes. Use **Fabric Lakehouse** for Spark engineering and **Direct Lake** semantic models; use **Fabric Data Warehouse** specifically for the 40 T-SQL analysts requiring full multi-table T-SQL transactions and stored procedures.\n\n### 2. Protecting F64 Capacity & Direct Lake Guardrails\nRun `OPTIMIZE ... VORDER` on Gold tables so file counts stay well under the F64 1,000-file guardrail and VertiPaq memory stays below 25 GB (avoiding silent DirectQuery fallback). Separate bursty batch ETL onto an independent pauseable capacity if background smoothing threatens interactive morning BI SLAs."
  },
  {
    "id": "arch-kafka-streaming-exactly-once-boundary",
    "problemId": "design-streaming-guarantees",
    "source": "Streaming Systems Architecture",
    "category": "Streaming & Lakehouse Architecture",
    "niche": "Exact Boundaries of At-Least-Once vs Exactly-Once Delivery",
    "difficulty": "ARCHITECT",
    "question": "A product manager insists on 'end-to-end exactly-once delivery' from mobile app -> API -> Kafka -> Spark/Flink -> Delta Lake -> downstream REST webhook. Show the exact boundary where Kafka EOS stops and how you achieve effective exactly-once across every hop.",
    "constraints": [
      "Mobile clients retry over flaky 4G networks.",
      "Downstream REST webhook does not support distributed 2PC transactions."
    ],
    "sizingMath": "Each hop has a distinct failure boundary: Mobile->API (client retries), Kafka->Stream (rebalances), Stream->Delta (txnAppId/txnVersion), Delta->Webhook (outbox + idempotency key).",
    "alternatives": [
      {
        "name": "Option A: End-to-End Idempotency Keys + Atomic Sink Transactions (Effective Exactly-Once)",
        "pros": "Works across arbitrary networks, mobile clients, lakehouse sinks, and third-party REST APIs without 2PC.",
        "cons": "Requires deterministic event_id generation at the producer and bounded dedup state / MERGE at each consumer."
      },
      {
        "name": "Option B: Kafka Transactions Alone (`isolation.level=read_committed`)",
        "pros": "Built-in for Kafka-to-Kafka topologies.",
        "cons": "Fails completely at mobile retry boundary and external REST/Delta sink boundaries."
      }
    ],
    "constraintShock": {
      "prompt": "Mid-interview shock: The third-party webhook ignores `Idempotency-Key` headers and charges customers twice on retry.",
      "impact": "Never blindly retry a non-idempotent external side effect! Record `PENDING -> CONFIRMED` state in an outbox, query the partner's status API before retrying ambiguous timeouts, and escalate unresolved payments to manual reconciliation."
    },
    "rubric": {
      "basic": "Explains why Kafka EOS only covers Kafka-to-Kafka and requires idempotent sinks.",
      "strong": "Traces every boundary (producer retries, consumer offsets, Delta txnVersion, REST Idempotency-Key).",
      "architect": "Handles non-idempotent downstream APIs via outbox + read-before-retry reconciliation rather than blind retries."
    },
    "answer": "### 1. Mapping Every Delivery Boundary\nKafka's `enable.idempotence=true` and transactions guarantee **Kafka-to-Kafka** atomicity — they do **not** cover mobile retries or external sinks:\n1. **Mobile -> API**: Generate a deterministic UUID `event_id` on the client; API persists idempotently.\n2. **Kafka -> Stream -> Delta**: Disable auto-commit, use Spark checkpointing + Delta `txnAppId`/`txnVersion` (or natural-key MERGE) so replayed micro-batches commit at most once.\n3. **Delta -> External Webhook**: Use a transactional outbox + partner `Idempotency-Key` header; if the partner lacks idempotency, verify state via GET before any retry."
  },
  {
    "id": "arch-dataops-zero-downtime-schema-release",
    "problemId": "dataops-breaking-schema-rollout",
    "source": "DataOps & Platform Engineering",
    "category": "DataOps & Release Engineering",
    "niche": "Breaking Schema Rollout, WAP Release Gates & Safe Reprocessing",
    "difficulty": "ARCHITECT",
    "question": "Walk a breaking schema change (`amount_cents INT` -> `amount_decimal DECIMAL(18,4)` + column rename) from pull request through CI/CD, Write-Audit-Publish (WAP), failed consumer detection, data repair, and rollback.",
    "constraints": [
      "12 downstream teams consume Gold via dbt, Spark, and Power BI.",
      "Zero-credential OIDC CI/CD via GitHub Actions + Databricks Asset Bundles (DABs)."
    ],
    "sizingMath": "Expand-and-Contract dual-column window = 14 days; WAP audit adds < 90s to nightly pipeline before atomic publish.",
    "alternatives": [
      {
        "name": "Option A: Expand-and-Contract + Write-Audit-Publish (WAP) + Keyless OIDC DABs",
        "pros": "Zero consumer breakage, automated pre-publish quality gates, instant Delta RESTORE rollback.",
        "cons": "Requires two-PR lifecycle (Expand, then Contract after consumer migration)."
      },
      {
        "name": "Option B: Single-PR Direct Table Alter in Prod",
        "pros": "One PR.",
        "cons": "Guaranteed downstream outage across 12 teams."
      }
    ],
    "constraintShock": {
      "prompt": "Mid-interview shock: A bug in the Expand calculation populates `amount_decimal` 100× too large (forgetting `/ 100.0`) and slips past schema-only checks.",
      "impact": "Schema contracts alone cannot catch semantic math bugs! A Write-Audit-Publish (WAP) gate running value-invariant assertions (`ABS(amount_decimal - amount_cents/100.0) < 0.0001`) blocks publishing the bad branch/table; if already published, `RESTORE TABLE` rolls back immediately and replays from immutable Bronze."
    },
    "rubric": {
      "basic": "Uses Expand-and-Contract (add new column, migrate consumers, drop old later) and CI tests.",
      "strong": "Integrates dbt Slim CI / DABs OIDC deployment, WAP pre-publish value assertions, and Delta RESTORE rollback.",
      "architect": "Coordinates consumer deprecation tracking via Unity Catalog lineage, automated incident repair from Bronze, and postmortem guardrail hardening."
    },
    "answer": "### 1. PR -> CI -> WAP -> Rollback Lifecycle\n1. **PR & Contract Gate**: Open Expand PR adding `amount_decimal DECIMAL(18,4)` while preserving `amount_cents`. CI runs dbt Slim CI (`state:modified+ --defer`), unit tests, and ODCS contract validation using keyless OIDC (`run_as` Service Principal via DABs).\n2. **Write-Audit-Publish (WAP)**: Write transformed data to a staging/branch table, run semantic value invariants (`ABS(amount_decimal * 100 - amount_cents) = 0`), and publish atomically ONLY on 100% pass.\n3. **Failure & Rollback**: If a consumer fails or bad math slips through, execute `RESTORE TABLE gold.orders TO VERSION AS OF <prev>` (instant metadata rollback), fix the transform, and replay idempotently from Bronze.\n4. **Contract Phase**: Query Unity Catalog column lineage to confirm 0 active readers on `amount_cents` before scheduling the Contract PR."
  },
  {
    "id": "arch-spec-0001",
    "problemId": "spark-broadcast-decision",
    "source": "Spark Physical Execution & Capacity Design",
    "category": "Apache Spark & Compute Architecture",
    "niche": "Broadcast Decision & Memory Budget",
    "difficulty": "ARCHITECT",
    "question": "A dimension table is 80 MB compressed Parquet, yet a prior run shows a 620 MB BroadcastExchange and 4 queries can overlap per executor. How do you decide between filtered broadcast and SortMergeJoin, what else must be measured, and why won't increasing broadcastTimeout cure the failure?",
    "constraints": [
      "Compressed Parquet on disk: 80 MB (1.8M rows, 28 string columns).",
      "Observed Spark UI BroadcastExchange: 620 MB deserialised UnsafeHashedRelation.",
      "Concurrency: up to 4 overlapping queries per 16 GB executor (4 cores).",
      "Driver heap: 8 GB shared across concurrent sessions."
    ],
    "sizingMath": "Deserialised inflation factor = 620 MB / 80 MB = 7.75x. Concurrent broadcast memory per executor = 4 × 620 MB = 2,480 MB (2.48 GB) BEFORE execution shuffle buffers and storage cache. Driver concurrently builds up to 4 hash relations (2.48 GB+ GC peak), risking Exit Code 137 OOM.",
    "alternatives": [
      {
        "name": "Option A: Column-Pruned & Predicate-Filtered Broadcast",
        "pros": "Zero shuffle of the multi-TB fact table; sub-minute join latency if pruning 26 unused string columns + active filter shrinks BroadcastExchange from 620 MB down to ~45–65 MB.",
        "cons": "Still consumes driver heap during build; unsafe if dimension grows unpredictably without AQE guardrails."
      },
      {
        "name": "Option B: SortMergeJoin (with AQE Coalescing + Skew Join)",
        "pros": "Scales linearly with cluster size; zero driver broadcast bottleneck; safe under arbitrary dimension growth and high concurrency.",
        "cons": "Requires shuffling both fact and dimension tables across the network unless pre-bucketed/storage-partitioned."
      }
    ],
    "constraintShock": {
      "prompt": "Mid-interview shock: During Black Friday, concurrent analyst queries jump from 4 to 12 per executor and the dimension doubles to 3.6M rows.",
      "impact": "Even a pruned 65 MB broadcast × 2 × 12 concurrent queries = 1.56 GB per executor (and an unpruned one = 14.8 GB -> instant OOM). Remove explicit broadcast() hints, cap `autoBroadcastJoinThreshold` conservatively (e.g. 20–50 MB), let AQE decide dynamically from observed post-filter size, and isolate ad-hoc BI concurrency onto a dedicated SQL Warehouse / Serverless pool."
    },
    "rubric": {
      "basic": "Distinguishes 80 MB compressed disk bytes from 620 MB in-memory BroadcastExchange and explains why broadcastTimeout cannot fix OOM.",
      "strong": "Computes 4 × 620 MB = 2.48 GB concurrent footprint, inspects Spark UI SQL/EXPLAIN plans, and compares pruned broadcast vs SortMergeJoin.",
      "architect": "Measures all 4 missing signals (projected width, predicate selectivity, driver headroom, fact shuffle skew), removes unsafe hints in favor of AQE + concurrency isolation, and names exact reversal conditions."
    },
    "answer": "### 1. Why Compressed Size Misleads & Why Timeout Never Cures OOM\nStorage bytes (80 MB Snappy Parquet) use dictionary and RLE columnar compression. When Spark executes `BroadcastExchange`, the driver collects rows and builds an uncompressed JVM `UnsafeHashedRelation` — here **620 MB** (a **7.75× inflation**). With 4 overlapping queries, each executor can hold **4 × 620 MB = 2.48 GB** of broadcast maps simultaneously while the driver allocates multiple hash builds in parallel. Raising `spark.sql.broadcastTimeout` only lets a GC-thrashing driver stall longer before crashing with OOM / Exit Code 137.\n\n### 2. Four Measurements Required Before Choosing\n1. **Projected column footprint**: How many of the 28 string columns are actually referenced? Selecting only `(cust_id, segment)` often cuts BroadcastExchange by 6×–10×.\n2. **Post-filter selectivity**: Does `WHERE is_active = true` drop 70% of rows before the exchange?\n3. **Driver & executor memory headroom**: Peak concurrent queries × deserialised exchange size vs available off-heap/on-heap headroom.\n4. **Fact-side shuffle volume & skew**: If switching to `SortMergeJoin`, how many GB of fact data must shuffle and are join keys skewed?\n\n### 3. Plan Inspection & Two Viable Designs\nRun `df.explain(\"formatted\")` and verify `BroadcastExchange` bytes in the Spark UI SQL tab (not just `CBO` table stats).\n- **Design A (Pruned/Filtered Broadcast)**: Project only needed keys/attributes and filter dimension BEFORE joining; verify observed exchange < 64 MB. Best when fact table is huge (>500 GB) and dimension cardinality is bounded.\n- **Design B (SortMergeJoin + AQE)**: Drop forced `F.broadcast()` hints, set conservative `spark.sql.autoBroadcastJoinThreshold` (e.g., 32 MB), and let AQE coalesce shuffle partitions and split skewed keys. Best when dimension grows unbounded or concurrency is high.\n\n### 4. Reversal Condition & Mid-Interview Shock\nReverse from Broadcast to SortMergeJoin whenever observed `concurrent_queries × BroadcastExchange_bytes` exceeds ~15% of executor usable memory or driver heap safety margin. Under a 3× concurrency surge (12 queries) + 2× dimension growth, never hardcode `broadcast()` — rely on AQE + isolated serverless BI pools.",
    "sources": [
      {
        "title": "Spark SQL Performance Tuning",
        "url": "https://spark.apache.org/docs/latest/sql-performance-tuning.html",
        "publisher": "Apache Spark Documentation",
        "evidenceType": "documented-production-case"
      }
    ]
  },
  {
    "id": "arch-spec-0002",
    "problemId": "spark-aqe-runtime-replan",
    "source": "Spark Physical Execution & Capacity Design",
    "category": "Apache Spark & Compute Architecture",
    "niche": "Adaptive Query Execution (AQE) Runtime Plan Changes",
    "difficulty": "ARCHITECT",
    "question": "How does Spark AQE re-plan a running query at shuffle boundaries (SortMergeJoin -> BroadcastHashJoin, partition coalescing, skew splitting), what exact runtime statistics trigger each rewrite, and when does AQE fail to help?",
    "constraints": [
      "Query joins 1.2 TB fact table with a 900 MB dimension filtered by a runtime predicate.",
      "Default `spark.sql.shuffle.partitions = 200` leaves 195 tiny partitions and 1 skewed 4 GB partition."
    ],
    "sizingMath": "Post-filter dimension shrinks from 900 MB to 18 MB observed map-output bytes -> below 32 MB AQE broadcast threshold. Coalescing 195 × 500 KB partitions into 64 MB advisory target partitions collapses 195 tiny tasks into 2 tasks, eliminating task-scheduling overhead.",
    "alternatives": [
      {
        "name": "Option A: AQE Dynamic Re-Planning (Runtime Statistics)",
        "pros": "Adapts automatically to selective predicates and runtime skew without maintaining fragile ANALYZE TABLE histograms.",
        "cons": "Only fires at shuffle/exchange stage boundaries; cannot optimize narrow stages or un-shuffled scans, and cannot split skew on non-supported join types (e.g. certain full outer joins)."
      },
      {
        "name": "Option B: Static CBO + Explicit Bucketing / Liquid Clustering",
        "pros": "Eliminates shuffles completely before execution when join/filter patterns are stable and well-known.",
        "cons": "Requires ongoing maintenance (`ANALYZE TABLE`, clustering layout alignment) and breaks down on ad-hoc predicates."
      }
    ],
    "constraintShock": {
      "prompt": "Mid-interview shock: A team adds a custom Python UDF inside the join filter and AQE stops switching the join to BroadcastHashJoin.",
      "impact": "Opaque Python UDFs block predicate pushdown and prevent accurate pre-exchange filtering; move the predicate into native Spark SQL expressions before the shuffle boundary so AQE observes the true shrunken map-output bytes."
    },
    "rubric": {
      "basic": "Explains AQE runs between shuffle stages using actual map-output sizes for coalescing, join switching, and skew splitting.",
      "strong": "Cites exact triggers (`advisoryPartitionSizeInBytes`, `skewedPartitionFactor/ThresholdInBytes`, `autoBroadcastJoinThreshold`) and explains how `AdaptiveSparkPlan isFinalPlan=true` confirms the switch.",
      "architect": "Identifies AQE blind spots (explicit broadcast hints, non-equi joins, skew in groupBy aggregations, opaque UDFs) and combines AQE with storage clustering."
    },
    "answer": "### 1. Exact Runtime Trigger Mechanism\nStatic Catalyst plans estimate sizes from file metadata before Stage 1 runs. When a selective filter shrinks a 900 MB dimension to 18 MB, static Catalyst still chooses `SortMergeJoin`. With `spark.sql.adaptive.enabled = true`, Spark materializes shuffle map-output statistics at each exchange barrier and re-runs physical planning on the **actual bytes**:\n1. **Dynamic Join Switch**: If observed post-shuffle bytes on either side drop below `spark.sql.autoBroadcastJoinThreshold` (and the join type supports broadcast), AQE replaces `SortMergeJoin` with `BroadcastHashJoin` (reading locally via `CustomShuffleReader`).\n2. **Shuffle Partition Coalescing**: Merges adjacent tiny partitions toward `spark.sql.adaptive.advisoryPartitionSizeInBytes` (default 64 MB), preventing 200-task scheduling storms and small output files.\n3. **Skew Join Optimization**: When a partition exceeds BOTH `skewedPartitionFactor` (default 5× median) AND `skewedPartitionThresholdInBytes` (default 256 MB), AQE splits it into sub-partitions and replicates the matching partition on the other side.\n\n### 2. Verifying the Plan Change\nInspect `EXPLAIN EXTENDED` or Spark UI SQL tab for `AdaptiveSparkPlan isFinalPlan=true`: initial plan shows `SortMergeJoin`, final plan shows `BroadcastHashJoin` + `AQEShuffleRead coalesced` / `skewed`.\n\n### 3. When AQE Cannot Help (Reversal Conditions)\n- **Aggregations (`GROUP BY` skew)**: AQE skew optimization targets joins, not skewed aggregations — use two-stage salting.\n- **Explicit hints (`F.broadcast()`)**: Override AQE's safety threshold and can still trigger OOM.\n- **Non-equi joins or opaque UDFs** preventing filter reduction before the exchange barrier.",
    "sources": [
      {
        "title": "Adaptive Query Execution (AQE) — Apache Spark SQL Performance Tuning",
        "url": "https://spark.apache.org/docs/latest/sql-performance-tuning.html#adaptive-query-execution",
        "publisher": "Apache Spark Documentation",
        "evidenceType": "documented-production-case"
      }
    ]
  },
  {
    "id": "arch-spec-0003",
    "problemId": "spark-skew-salting",
    "source": "Spark Physical Execution & Capacity Design",
    "category": "Apache Spark & Compute Architecture",
    "niche": "Hot-Key Calculation & Isolated Salting",
    "difficulty": "ARCHITECT",
    "question": "One merchant generates 35% of a 2 TB daily fact table (700 GB on a single key) joined against a 12 GB dimension table. Show the hot-key math and compare naive full-table salting against isolated hot-key salting.",
    "constraints": [
      "Fact table: 2 TB/day; single hot key `M_999` = 700 GB (35%).",
      "Dimension table: 12 GB (too large for full broadcast).",
      "Target max partition size: <= 256 MB–512 MB per Spark task."
    ],
    "sizingMath": "Hot key volume = 700 GB. To keep per-task input <= 500 MB requires ~1,400 salt buckets (or at least 128–256 buckets for ~2.7–5.5 GB tasks on high-memory workers). Naive salting of the ENTIRE 12 GB dimension by 128× would explode the dimension to 1.536 TB! Isolated salting replicates ONLY the single 1-row hot key `M_999` 128× (< 1 MB) while normal keys join untouched.",
    "alternatives": [
      {
        "name": "Option A: Isolated Hot-Key Salting (Split Skewed vs Normal)",
        "pros": "Explodes ONLY the detected hot keys (~1–50 keys), keeping dimension expansion < 10 MB while spreading 700 GB across 128–512 parallel tasks.",
        "cons": "Adds a lightweight top-K detection step and union of hot + normal join branches."
      },
      {
        "name": "Option B: AQE Skew Join Optimization",
        "pros": "Zero custom code when inner/left-outer equi-join meets AQE thresholds.",
        "cons": "Does not help skewed `GROUP BY` / window functions or full outer joins; still requires separating NULL keys."
      }
    ],
    "constraintShock": {
      "prompt": "Mid-interview shock: Hot keys change every day (flash sales shift across different merchants) so hardcoding `M_999` fails tomorrow.",
      "impact": "Compute dynamic heavy hitters via a fast pre-pass (`approx_count_distinct` / sampled `groupBy().count()` > threshold, e.g. > 0.5% of batch) and broadcast the tiny list of today's hot keys (< 10 KB) to drive isolated salting automatically."
    },
    "rubric": {
      "basic": "Calculates why full-table salting explodes the 12 GB dimension (12 GB × S) and recommends isolating hot keys.",
      "strong": "Sizes salt buckets from 700 GB / target_partition_size and handles NULL keys separately.",
      "architect": "Automates dynamic hot-key discovery per run and knows when AQE suffices vs when isolated salting is mandatory."
    },
    "answer": "### 1. Hot-Key Sizing Math\n- **Fact hot key (`M_999`)**: 35% of 2 TB = **700 GB** routed to 1 task if unmitigated.\n- **Naive full-table salting trap**: Salting with `S = 128` replicates the entire 12 GB dimension 128 times = **1.536 TB** of artificial dimension shuffle!\n- **Isolated salting math**: Split fact into `fact_hot` (700 GB, 1 key) and `fact_normal` (1.3 TB, millions of keys). Replicate ONLY `dim_hot` (1 row × 256 buckets = **~64 KB**) -> broadcast `dim_hot` or salted-join with zero dimension explosion.\n\n### 2. Dynamic Detection (Surviving Shifting Flash Sales)\nNever hardcode hot IDs. Sample 1% of fact keys (or read Delta stats) to detect keys exceeding `> 0.5%` of batch rows, collect the tiny list (`< 100` keys) on the driver, and route only those keys through the salted/broadcast-isolated branch, then `unionByName` with the normal SortMergeJoin branch.\n\n### 3. When to Prefer AQE Instead\nIf the operation is a standard inner or left-outer equi-join on Spark 3.5+/4.0, enable AQE skew join first (`spark.sql.adaptive.skewJoin.enabled = true`) because AQE automatically splits the 700 GB partition at runtime with zero code complexity. Reserve custom isolated salting for skewed `GROUP BY`, `Window`, or full outer joins.",
    "sources": [
      {
        "title": "Spark SQL Performance Tuning — Optimizing Skew Joins",
        "url": "https://spark.apache.org/docs/latest/sql-performance-tuning.html#optimizing-skew-joins",
        "publisher": "Apache Spark Documentation",
        "evidenceType": "documented-production-case"
      }
    ]
  },
  {
    "id": "arch-spec-0004",
    "source": "Architecture Hub",
    "category": "Advanced PySpark & Spark Core Optimization",
    "niche": "Custom Accumulator Logging Core Principles",
    "difficulty": "EASY",
    "question": "How do you design fault-tolerant custom accumulators in Spark to capture distributed operational metrics (e.g., malformed records) without skewing executor execution?",
    "answer": "### Architectural Decision & Mechanism (Custom Accumulator Logging)\nAddressing **How do you design fault-tolerant custom accumulators in Spark to capture distributed operational metrics (e.g., malformed records) without skewing executor execution?** requires evaluating observed runtime metrics, failure boundaries, and workload constraints in **Advanced PySpark & Spark Core Optimization** rather than applying default tuning values.\n\n### Phase 2: Low-Level Mechanics & Implementation\nImplementing this pattern requires the following setup steps and configuration files:\n\n1. **Architecture Setup**: Register accumulator variables on the SparkContext driver node before dispatching distributed worker tasks.\n2. **Implementation Snippet**:\n```python\nfrom pyspark.accumulators import AccumulatorParam\n\n# Cluster-wide accumulator tracking corrupted payload records\ncorrupt_counter = spark.sparkContext.accumulator(0)\n\ndef parse_and_count_errors(row):\n    global corrupt_counter\n    if not row['transaction_id']:\n        corrupt_counter.add(1)\n        return None\n    return row\n\nparsed_rdd = df_raw.rdd.map(parse_and_count_errors).filter(lambda x: x is not None)\nprint(f'Total corrupted records detected: {corrupt_counter.value}')\n```\n3. **Parameter Tuning**: Ensure accumulator reads occur strictly after an action evaluation (`count()`, `write()`) finishes.\n\n### Phase 3: Production Hardening & Gotchas\nIn a production environment, several failure states can cause this design to degrade:\n\n- **Duplicate Counting on Task Retries**: When an executor fails and restarts, accumulators inside transformations recount rows. *Remediation*: Use accumulators strictly inside `foreach()` actions or for diagnostic metrics.\n- **Driver Serialization Locks**: Frequent accumulator updates from millions of tiny tasks saturate driver thread pools. *Remediation*: Buffer increments locally within task partitions before updating.\n- **Lazy Evaluation Zero Readings**: Reading accumulator `.value` before triggering an action returns 0. *Remediation*: Explicitly invoke `df.count()` or write action before logging accumulator metrics."
  },
  {
    "id": "arch-spec-0005",
    "source": "Architecture Hub",
    "category": "Advanced PySpark & Spark Core Optimization",
    "niche": "Kryo Serialization Tuning Core Principles",
    "difficulty": "EASY",
    "question": "How does Kryo serialization reduce shuffle spill and memory overhead compared to default Java serialization in large-scale Spark clusters?",
    "answer": "### Architectural Decision & Mechanism (Kryo Serialization Tuning)\nAddressing **How does Kryo serialization reduce shuffle spill and memory overhead compared to default Java serialization in large-scale Spark clusters?** requires evaluating observed runtime metrics, failure boundaries, and workload constraints in **Advanced PySpark & Spark Core Optimization** rather than applying default tuning values.\n\n### Phase 2: Low-Level Mechanics & Implementation\nImplementing this pattern requires the following setup steps and configuration files:\n\n1. **Architecture Setup**: Set Kryo serializer in Spark configuration parameters prior to context instantiation.\n2. **Implementation Snippet**:\n```python\nfrom pyspark.sql import SparkSession\n\n# Register KryoSerializer with buffer limits and pre-registered classes\nspark = SparkSession.builder \\\n    .appName('HighThroughputKryo') \\\n    .config('spark.serializer', 'org.apache.spark.serializer.KryoSerializer') \\\n    .config('spark.kryoserializer.buffer.max', '1024m') \\\n    .config('spark.kryoserializer.buffer', '64m') \\\n    .config('spark.kryo.referenceTracking', 'false') \\\n    .getOrCreate()\n```\n3. **Parameter Tuning**: Allocate sufficient `spark.kryoserializer.buffer.max` (e.g. 512MB-1GB) to serialize large object graphs.\n\n### Phase 3: Production Hardening & Gotchas\nIn a production environment, several failure states can cause this design to degrade:\n\n- **KryoBufferOverflowException**: Serializing single partition records exceeding buffer max crashes executors. *Remediation*: Increase `spark.kryoserializer.buffer.max` to 1024m.\n- **Class Registration Failures**: Setting `spark.kryo.registrationRequired=true` crashes jobs with un-registered custom classes. *Remediation*: Explicitly register all domain entities via `spark.kryo.classesToRegister`.\n- **Reference Tracking Garbage Latency**: Cyclic object references increase serialization overhead. *Remediation*: Disable reference tracking if datasets contain only acyclic primitives (`spark.kryo.referenceTracking=false`).",
    "sources": [
      {
        "title": "Apache Spark Official Memory Management & Configuration Guide",
        "url": "https://spark.apache.org/docs/latest/tuning.html",
        "publisher": "Apache Software Foundation"
      }
    ]
  },
  {
    "id": "arch-spec-0006",
    "source": "Architecture Hub",
    "category": "Advanced PySpark & Spark Core Optimization",
    "niche": "Dynamic Partition Pruning (DPP) Core Principles",
    "difficulty": "EASY",
    "question": "How does Dynamic Partition Pruning (DPP) leverage runtime dimension filters to prune fact table partitions before disk scan in star-schema queries?",
    "answer": "### Architectural Decision & Mechanism (Dynamic Partition Pruning (DPP))\nAddressing **How does Dynamic Partition Pruning (DPP) leverage runtime dimension filters to prune fact table partitions before disk scan in star-schema queries?** requires evaluating observed runtime metrics, failure boundaries, and workload constraints in **Advanced PySpark & Spark Core Optimization** rather than applying default tuning values.\n\n### Phase 2: Low-Level Mechanics & Implementation\nImplementing this pattern requires the following setup steps and configuration files:\n\n1. **Architecture Setup**: Ensure fact table is physically partitioned by the join key and dimension filter is selective.\n2. **Implementation Snippet**:\n```python\n# Dynamic Partition Pruning (DPP) automatically filters fact partitions\n# at runtime based on dimension table predicate evaluations\nspark.conf.set('spark.sql.optimizer.dynamicPartitionPruning.enabled', 'true')\nspark.conf.set('spark.sql.optimizer.dynamicPartitionPruning.reuseBroadcastExchange', 'true')\n\n# Partitioned fact table joined with highly selective dimension\ndf_fact = spark.read.parquet('/mnt/lake/fact_sales') # Partitioned by sale_date\ndf_dim = spark.read.parquet('/mnt/lake/dim_calendar').filter(\"fiscal_quarter = 'Q4'\")\n\ndf_dpp_result = df_fact.join(df_dim, 'sale_date')\n```\n3. **Parameter Tuning**: Enable DPP broadcast reuse to eliminate redundant table scans across stages.\n\n### Phase 3: Production Hardening & Gotchas\nIn a production environment, several failure states can cause this design to degrade:\n\n- **Silent DPP Fallback on Non-Partitioned Tables**: If target fact table is not partitioned by join key, DPP disables silently. *Remediation*: Verify physical partition layout via `EXPLAIN` query plans (`DynamicPruningExpression`).\n- **Subquery Cost Filter Thresholds**: If dimension filter matches >50% of partitions, Spark bypasses DPP. *Remediation*: Optimize dimension selectivity to keep filtered partition ratio low.\n- **Driver Metadata Thrashing**: Extremely high partition counts (100,000+) overwhelm driver during runtime pruning calculation. *Remediation*: Coalesce physical partition hierarchy (e.g. `year/month` instead of `year/month/day/hour`)."
  },
  {
    "id": "arch-spec-0007",
    "source": "Architecture Hub",
    "category": "Advanced PySpark & Spark Core Optimization",
    "niche": "JVM Garbage Collection Settings Core Principles",
    "difficulty": "EASY",
    "question": "How do you tune G1GC parameters (initiating heap occupancy, pause time targets) to eliminate executor pause spikes during heavy Spark shuffle operations?",
    "answer": "### Decision Context & Measured Constraints (JVM Garbage Collection Settings)\nSolving **How do you tune G1GC parameters (initiating heap occupancy, pause time targets) to eliminate executor pause spikes during heavy Spark shuffle operations?** in **Advanced PySpark & Spark Core Optimization** starts from observed query plans, volume/skew metrics, and failure boundaries rather than generic tuning defaults.\n\n### Phase 2: Low-Level Mechanics & Implementation\nThe following implementation demonstrates the production architecture, configuration parameters, and execution logic:\n\n```python\nspark.executor.extraJavaOptions = \"\"\"\n-XX:+UseG1GC\n-XX:InitiatingHeapOccupancyPercent=35\n-XX:G1ReservePercent=15\n-XX:MaxGCPauseMillis=200\n-XX:G1HeapRegionSize=32m\n\"\"\"\nspark.conf.set(\"spark.memory.offHeap.enabled\", \"true\")\nspark.conf.set(\"spark.memory.offHeap.size\", \"8g\")\n```\n\nKey operational parameters:\n- Enforce strict concurrency limits and timeouts to protect shared cluster resources.\n- Configure buffer memory quotas to absorb traffic spikes without triggering executor OOM.\n- Implement structured telemetry emission across all critical execution stages.\n\n### Phase 3: Production Hardening & Gotchas\nIn high-throughput enterprise pipelines, several critical failure states must be anticipated and mitigated:\n\n- **Concurrent Mode Failure During Shuffle**: Heap allocations outpace G1GC marking cycles, triggering catastrophic multi-second Full GC pauses. *Remediation*: Lower `InitiatingHeapOccupancyPercent` to 35% so marking starts earlier.\n- **Humongous Object Allocation Spikes**: Objects larger than 50% of the G1 region size bypass standard generational collection. *Remediation*: Increase `-XX:G1HeapRegionSize` to 32m and split large arrays into chunks.\n- **Survivor Space Overflow**: Sudden bursts of intermediate records cause premature tenuring into old gen. *Remediation*: Increase `spark.executor.memoryOverhead` to give the OS off-heap headroom.",
    "sources": [
      {
        "title": "Apache Spark Official Memory Management & Configuration Guide",
        "url": "https://spark.apache.org/docs/latest/tuning.html",
        "publisher": "Apache Software Foundation"
      }
    ]
  },
  {
    "id": "arch-spec-0008",
    "source": "Architecture Hub",
    "category": "Advanced PySpark & Spark Core Optimization",
    "niche": "PySpark UDF Vectorization Core Principles",
    "difficulty": "EASY",
    "question": "How do Apache Arrow and Pandas UDFs eliminate Python-JVM IPC serialization bottlenecks compared to standard Python UDFs in PySpark?",
    "answer": "### Decision Context & Measured Constraints (PySpark UDF Vectorization)\nSolving **How do Apache Arrow and Pandas UDFs eliminate Python-JVM IPC serialization bottlenecks compared to standard Python UDFs in PySpark?** in **Advanced PySpark & Spark Core Optimization** starts from observed query plans, volume/skew metrics, and failure boundaries rather than generic tuning defaults.\n\n### Phase 2: Low-Level Mechanics & Implementation\nThe following implementation demonstrates the production architecture, configuration parameters, and execution logic:\n\n```python\nfrom pyspark.sql.functions import pandas_udf\nimport pandas as pd\n\n@pandas_udf(\"double\")\ndef calculate_risk_index(score: pd.Series, exposure: pd.Series) -> pd.Series:\n    return (score * 0.4) + (exposure * 0.6)\n\nspark.conf.set(\"spark.sql.execution.arrow.pyspark.enabled\", \"true\")\nspark.conf.set(\"spark.sql.execution.arrow.maxRecordsPerBatch\", 10000)\n```\n\nKey operational parameters:\n- Enforce strict concurrency limits and timeouts to protect shared cluster resources.\n- Configure buffer memory quotas to absorb traffic spikes without triggering executor OOM.\n- Implement structured telemetry emission across all critical execution stages.\n\n### Phase 3: Production Hardening & Gotchas\nIn high-throughput enterprise pipelines, several critical failure states must be anticipated and mitigated:\n\n- **Python Worker Out-of-Memory**: Large batch sizes cause Pandas dataframes to exceed the Python worker process memory ceiling. *Remediation*: Reduce `spark.sql.execution.arrow.maxRecordsPerBatch` to 5,000-10,000.\n- **Arrow Type Serialization Mismatches**: Pandas nullable integer types (Int64) failing conversion to Spark LongType. *Remediation*: Explicitly cast data types in the UDF return signature and schema.\n- **Unvectorized Iterative Loops Inside UDF**: Writing Python for-loops inside a Pandas UDF defeats vectorization, performing worse than standard UDFs. *Remediation*: Enforce native vectorized NumPy/Pandas array operations."
  },
  {
    "id": "arch-spec-0009",
    "source": "Architecture Hub",
    "category": "Advanced PySpark & Spark Core Optimization",
    "niche": "Cache and Persist storage levels Core Principles",
    "difficulty": "EASY",
    "question": "What are the architectural tradeoffs between MEMORY_ONLY, MEMORY_AND_DISK_SER, and OFF_HEAP storage levels when persisting intermediate Spark DataFrames?",
    "answer": "### Decision Context & Measured Constraints (Cache and Persist storage levels)\nSolving **What are the architectural tradeoffs between MEMORY_ONLY, MEMORY_AND_DISK_SER, and OFF_HEAP storage levels when persisting intermediate Spark DataFrames?** in **Advanced PySpark & Spark Core Optimization** starts from observed query plans, volume/skew metrics, and failure boundaries rather than generic tuning defaults.\n\n### Phase 2: Low-Level Mechanics & Implementation\nThe following implementation demonstrates the production architecture, configuration parameters, and execution logic:\n\n```python\nfrom pyspark import StorageLevel\n\ndf_stage1 = df_raw.filter(\"event_date >= '2026-01-01'\").repartition(200)\ndf_stage1.persist(StorageLevel.MEMORY_AND_DISK_SER)\n\ntry:\n    df_stage1.write.mode(\"overwrite\").parquet(\"/mnt/silver/stage1_output\")\nfinally:\n    df_stage1.unpersist(blocking=True)\n```\n\nKey operational parameters:\n- Enforce strict concurrency limits and timeouts to protect shared cluster resources.\n- Configure buffer memory quotas to absorb traffic spikes without triggering executor OOM.\n- Implement structured telemetry emission across all critical execution stages.\n\n### Phase 3: Production Hardening & Gotchas\nIn high-throughput enterprise pipelines, several critical failure states must be anticipated and mitigated:\n\n- **Unserialized JVM Object Bloat**: Using `MEMORY_ONLY` stores raw JVM objects, consuming 3x-5x more memory than on-disk Parquet. *Remediation*: Use `MEMORY_AND_DISK_SER` with Kryo serialization to compress cached blocks.\n- **Silent Eviction and Lineage Re-evaluation**: When memory pressure mounts, LRU cache silently evicts blocks, forcing unexpected expensive recomputations. *Remediation*: Monitor Storage tab in Spark UI and adjust executor storage fraction.\n- **Orphaned Cache on Long-Running Contexts**: Failing to unpersist intermediate DataFrames leads to progressive heap starvation in Databricks notebooks. *Remediation*: Always wrap cache operations in try-finally blocks.",
    "sources": [
      {
        "title": "Apache Spark Official Memory Management & Configuration Guide",
        "url": "https://spark.apache.org/docs/latest/tuning.html",
        "publisher": "Apache Software Foundation"
      }
    ]
  }
]) as unknown as ArchitectureQuestion[];

export const INITIAL_CONCEPT_ITEMS: Concept[] = ([
  {
    "id": "fabric-onelake",
    "term": "OneLake",
    "category": "FABRIC",
    "difficulty": "EASY",
    "definition": "A single, unified, logical data lake for the entire organization, built on ADLS Gen2 using open Delta Parquet format.",
    "explanation": "OneLake serves as the 'OneDrive for data' in Microsoft Fabric. It eliminates data silos by providing a single storage repository where all developer workloads (Spark, Warehouse, Power BI) store their data in a standardized Delta Parquet format. It supports 'shortcuts' to reference data across Azure, AWS, and Google Cloud without copying it.",
    "parentId": null,
    "summary": "A single, unified, logical data lake for the entire organization, built on ADLS Gen2 using open Delta Parquet format.",
    "internals": "OneLake serves as the 'OneDrive for data' in Microsoft Fabric. It eliminates data silos by providing a single storage repository where all developer workloads (Spark, Warehouse, Power BI) store their data in a standardized Delta Parquet format. It supports 'shortcuts' to reference data across Azure, AWS, and Google Cloud without copying it.",
    "relatedTerms": [
      "Built on Azure Data Lake Storage (ADLS) Gen2 using the Open Delta Lake format.",
      "Supports cross-workspace shortcuts to prevent data duplication.",
      "Universal security policies can be applied across all workspaces and personas."
    ]
  },
  {
    "id": "fabric-shortcuts",
    "term": "Shortcuts",
    "category": "FABRIC",
    "difficulty": "EASY",
    "definition": "Virtual links in OneLake that point to other storage locations (internal or external) without copying the actual files.",
    "explanation": "Shortcuts allow users to unify data across different workspaces, Azure tenants, or external clouds (like Amazon S3 or Google Cloud Storage) inside OneLake. They act like symbolic links in a filesystem, meaning queries read the live source data dynamically, eliminating ETL pipeline copy steps.",
    "parentId": null,
    "summary": "Virtual links in OneLake that point to other storage locations (internal or external) without copying the actual files.",
    "internals": "Shortcuts allow users to unify data across different workspaces, Azure tenants, or external clouds (like Amazon S3 or Google Cloud Storage) inside OneLake. They act like symbolic links in a filesystem, meaning queries read the live source data dynamically, eliminating ETL pipeline copy steps.",
    "relatedTerms": [
      "No data duplication or data movement cost.",
      "Supports ADLS Gen2, Amazon S3, Google Cloud Storage, and Microsoft Dataverse.",
      "Secured via OneLake security model or inherited credentials."
    ]
  },
  {
    "id": "fabric-lakehouse",
    "term": "Lakehouse",
    "category": "FABRIC",
    "difficulty": "EASY",
    "definition": "An architecture that combines the flexible, cost-effective file storage of a data lake with the ACID transactions of a data warehouse.",
    "explanation": "In Fabric, a Lakehouse is a database item that allows Spark notebooks and SQL endpoints to run on unstructured/semi-structured files and structured tables. It stores data in OneLake under Delta Lake table format, allowing developers to utilize both SQL queries and Apache Spark transformations in the same workspace.",
    "parentId": null,
    "summary": "An architecture that combines the flexible, cost-effective file storage of a data lake with the ACID transactions of a data warehouse.",
    "internals": "In Fabric, a Lakehouse is a database item that allows Spark notebooks and SQL endpoints to run on unstructured/semi-structured files and structured tables. It stores data in OneLake under Delta Lake table format, allowing developers to utilize both SQL queries and Apache Spark transformations in the same workspace.",
    "relatedTerms": [
      "Separates storage (Delta Parquet in OneLake) from compute.",
      "Automatically provides a Read-Only SQL Analytics Endpoint for standard T-SQL querying.",
      "Allows data curation using Python/Scala Spark notebooks."
    ]
  },
  {
    "id": "fabric-direct-lake",
    "term": "Direct Lake Mode",
    "category": "FABRIC",
    "difficulty": "MEDIUM",
    "definition": "A Power BI storage mode that reads Delta Parquet files directly from OneLake without importing or running SQL queries.",
    "explanation": "Direct Lake is a breakthrough technology in Power BI that avoids the latency of DirectQuery and the refresh management of Import Mode. Power BI loads Delta Parquet columns directly from OneLake into the Analysis Services memory engine on-demand. This provides Import-like performance on massive datasets with real-time updates.",
    "parentId": null,
    "summary": "A Power BI storage mode that reads Delta Parquet files directly from OneLake without importing or running SQL queries.",
    "internals": "Direct Lake is a breakthrough technology in Power BI that avoids the latency of DirectQuery and the refresh management of Import Mode. Power BI loads Delta Parquet columns directly from OneLake into the Analysis Services memory engine on-demand. This provides Import-like performance on massive datasets with real-time updates.",
    "relatedTerms": [
      "Bypasses the SQL translation layer entirely, reading Parquet files directly.",
      "Eliminates dataset refresh scheduling and synchronization lag.",
      "Fallback behavior automatically switches to DirectQuery if the capacity memory limit is exceeded."
    ]
  },
  {
    "id": "fabric-capacities",
    "term": "Fabric Capacities (F-SKUs)",
    "category": "FABRIC",
    "difficulty": "MEDIUM",
    "definition": "The shared pool of compute resources (expressed in Capacity Units or CUs) that powers all workloads in Microsoft Fabric.",
    "explanation": "Unlike legacy architectures where compute is provisioned separately (e.g. databases, Spark clusters, integration runtimes), Fabric pools all compute into a single SKU capacity. These resources are dynamically allocated across workspaces. Fabric capacities support pausing, scaling, and bursting to handle sudden analytical workloads.",
    "parentId": null,
    "summary": "The shared pool of compute resources (expressed in Capacity Units or CUs) that powers all workloads in Microsoft Fabric.",
    "internals": "Unlike legacy architectures where compute is provisioned separately (e.g. databases, Spark clusters, integration runtimes), Fabric pools all compute into a single SKU capacity. These resources are dynamically allocated across workspaces. Fabric capacities support pausing, scaling, and bursting to handle sudden analytical workloads.",
    "relatedTerms": [
      "Compute capacity is measured in Capacity Units (CUs), ranging from F2 to F2048.",
      "Enables multi-workload execution (Spark, Warehouse, ADF) sharing the same pool.",
      "Supports 'smoothing' to average out temporary resource usage spikes over a 24-hour window."
    ]
  },
  {
    "id": "fabric-medallion",
    "term": "Medallion Architecture",
    "category": "FABRIC",
    "difficulty": "MEDIUM",
    "definition": "A data curation pattern consisting of three distinct layers: Bronze (raw), Silver (cleansed), and Gold (curated).",
    "explanation": "The Medallion pattern cleanses and enriches data as it flows through the analytical system. Bronze acts as the landing area for raw historical logs. Silver performs data validation, schema enforcement, and deduplication. Gold structures the data into reporting-ready dimensional star schemas to power BI and machine learning models.",
    "parentId": null,
    "summary": "A data curation pattern consisting of three distinct layers: Bronze (raw), Silver (cleansed), and Gold (curated).",
    "internals": "The Medallion pattern cleanses and enriches data as it flows through the analytical system. Bronze acts as the landing area for raw historical logs. Silver performs data validation, schema enforcement, and deduplication. Gold structures the data into reporting-ready dimensional star schemas to power BI and machine learning models.",
    "relatedTerms": [
      "Bronze: Raw, append-only ingestion files.",
      "Silver: Cleansed, joined, conformed tables for business-level analysis.",
      "Gold: Star schema aggregates optimized for high-performance visual tools."
    ]
  },
  {
    "id": "fabric-v-order",
    "term": "V-Order Serialization",
    "category": "FABRIC",
    "difficulty": "HARD",
    "definition": "A Microsoft-proprietary optimization algorithm applied to Delta Parquet files to accelerate read speeds.",
    "explanation": "V-Order optimizes the internal sorting, distribution, and compression of Parquet files written by the Fabric engine. It aligns the data structure with the Power BI VertiPaq engine, enabling direct memory transfers and accelerating query performance for both Power BI reports and SQL Analytics workloads.",
    "parentId": null,
    "summary": "A Microsoft-proprietary optimization algorithm applied to Delta Parquet files to accelerate read speeds.",
    "internals": "V-Order optimizes the internal sorting, distribution, and compression of Parquet files written by the Fabric engine. It aligns the data structure with the Power BI VertiPaq engine, enabling direct memory transfers and accelerating query performance for both Power BI reports and SQL Analytics workloads.",
    "relatedTerms": [
      "Applies advanced column-sorting optimizations when writing Parquet data.",
      "Native to Fabric engines but fully compliant with the open Parquet specification.",
      "Significantly reduces query execution times in Direct Lake mode."
    ]
  },
  {
    "id": "fabric-semantic-link",
    "term": "Semantic Link",
    "category": "FABRIC",
    "difficulty": "HARD",
    "definition": "A Python library ('sempy') that establishes a bidirectional bridge between Spark DataFrames and Power BI semantic models.",
    "explanation": "Semantic Link allows data scientists using Python notebooks to read measures, query tables, and validate business logic stored inside existing Power BI datasets. It also lets engineers write processed results back to Power BI, bridging the gap between Data Engineering (Spark) and Business Intelligence (VertiPaq).",
    "parentId": null,
    "summary": "A Python library ('sempy') that establishes a bidirectional bridge between Spark DataFrames and Power BI semantic models.",
    "internals": "Semantic Link allows data scientists using Python notebooks to read measures, query tables, and validate business logic stored inside existing Power BI datasets. It also lets engineers write processed results back to Power BI, bridging the gap between Data Engineering (Spark) and Business Intelligence (VertiPaq).",
    "relatedTerms": [
      "Reads Power BI data directly into Pandas or Spark DataFrames.",
      "Exposes measures, hierarchies, and security models directly to Python logic.",
      "Enables automated data quality validation against defined business measures."
    ]
  },
  {
    "id": "fabric-xmla",
    "term": "XMLA Endpoint",
    "category": "FABRIC",
    "difficulty": "HARD",
    "definition": "An industry-standard communication protocol that allows external client tools to connect directly to Fabric semantic models.",
    "explanation": "The XMLA Read/Write endpoint exposes the Power BI engine in Fabric capacity workspaces as a standard Analysis Services model. This enables professional developer toolchains (e.g. Tabular Editor, ALM Toolkit, Azure DevOps pipelines) to manage model schemas, perform partition processing, and automate deployments.",
    "parentId": null,
    "summary": "An industry-standard communication protocol that allows external client tools to connect directly to Fabric semantic models.",
    "internals": "The XMLA Read/Write endpoint exposes the Power BI engine in Fabric capacity workspaces as a standard Analysis Services model. This enables professional developer toolchains (e.g. Tabular Editor, ALM Toolkit, Azure DevOps pipelines) to manage model schemas, perform partition processing, and automate deployments.",
    "relatedTerms": [
      "Allows direct model development bypassing Power BI Desktop.",
      "Enables automated CI/CD deployment pipelines for complex semantic models.",
      "Supports external diagnostic tools like DAX Studio to optimize query plans."
    ]
  },
  {
    "id": "fabric-mirroring",
    "term": "Mirroring",
    "category": "FABRIC",
    "difficulty": "MEDIUM",
    "definition": "A zero-ETL, fully managed solution that replicates operational databases (Azure SQL, Cosmos DB, Snowflake) in near real-time directly into OneLake as Delta Lake tables.",
    "explanation": "Fabric Mirroring continuously synchronizes data modifications from external source databases into OneLake. It bypasses the need for manual ETL pipelines by automatically creating and updating read-only replicas in open Delta Parquet format. This allows other workloads and Power BI reports in Direct Lake mode to query the data instantly.",
    "parentId": null,
    "summary": "A zero-ETL, fully managed solution that replicates operational databases (Azure SQL, Cosmos DB, Snowflake) in near real-time directly into OneLake as Delta Lake tables.",
    "internals": "Fabric Mirroring continuously synchronizes data modifications from external source databases into OneLake. It bypasses the need for manual ETL pipelines by automatically creating and updating read-only replicas in open Delta Parquet format. This allows other workloads and Power BI reports in Direct Lake mode to query the data instantly.",
    "relatedTerms": [
      "Continuously replicates operational data (inserts, updates, deletes) in near real-time.",
      "Stores replicas in open Delta Lake format directly in OneLake.",
      "Supports Direct Lake mode in Power BI to analyze operational data without imports."
    ]
  },
  {
    "id": "fabric-dataflows-gen2",
    "term": "Dataflows Gen2",
    "category": "FABRIC",
    "difficulty": "MEDIUM",
    "definition": "A visual, low-code data transformation tool built on Power Query that ingests and transforms data, outputting results directly into Fabric data destinations (Lakehouse, Warehouse, SQL Database).",
    "explanation": "Dataflows Gen2 modernizes the Power Query ingestion engine for Microsoft Fabric. It provides a visual interface for 300+ connectors to cleanse and model data. Unlike legacy dataflows, Gen2 supports staging queries and publishes directly to native Fabric destinations, running transformations on underlying Spark or SQL compute resources.",
    "parentId": null,
    "summary": "A visual, low-code data transformation tool built on Power Query that ingests and transforms data, outputting results directly into Fabric data destinations (Lakehouse, Warehouse, SQL Database).",
    "internals": "Dataflows Gen2 modernizes the Power Query ingestion engine for Microsoft Fabric. It provides a visual interface for 300+ connectors to cleanse and model data. Unlike legacy dataflows, Gen2 supports staging queries and publishes directly to native Fabric destinations, running transformations on underlying Spark or SQL compute resources.",
    "relatedTerms": [
      "No-code/low-code ETL capability utilizing the familiar Power Query interface.",
      "Allows loading transformed outputs directly into destinations like Lakehouse, Warehouse, or Azure SQL.",
      "Supports query execution monitoring and orchestrating via Data Factory pipelines."
    ]
  },
  {
    "id": "fabric-kql-database",
    "term": "KQL Database (Real-Time Intelligence)",
    "category": "FABRIC",
    "difficulty": "HARD",
    "definition": "A high-performance database optimized for real-time telemetry, log analytics, and event streams, queried using Kusto Query Language (KQL) and integrated with OneLake.",
    "explanation": "KQL Databases in Fabric Real-Time Intelligence are engineered for append-only, high-velocity streaming data. They enable sub-second aggregations on millions of incoming logs or IoT readings. By enabling OneLake availability, KQL tables are mirrored as Delta Parquet columns dynamically, making them queryable by Spark and T-SQL engines without physical data copies.",
    "parentId": null,
    "summary": "A high-performance database optimized for real-time telemetry, log analytics, and event streams, queried using Kusto Query Language (KQL) and integrated with OneLake.",
    "internals": "KQL Databases in Fabric Real-Time Intelligence are engineered for append-only, high-velocity streaming data. They enable sub-second aggregations on millions of incoming logs or IoT readings. By enabling OneLake availability, KQL tables are mirrored as Delta Parquet columns dynamically, making them queryable by Spark and T-SQL engines without physical data copies.",
    "relatedTerms": [
      "Purpose-built for time-series, log, and IoT streaming analytics.",
      "Uses Kusto Query Language (KQL) for high-speed, pipe-based ad-hoc queries.",
      "Exposes data as Delta format in OneLake for cross-engine analytical joins."
    ]
  },
  {
    "id": "pbi-import-mode",
    "term": "Import Mode",
    "category": "POWER BI",
    "difficulty": "EASY",
    "definition": "A storage mode where data is loaded and compressed directly into the Power BI Analysis Services memory engine.",
    "explanation": "Import Mode is the default and highest-performance storage option. It extracts data from source databases, processes it using the VertiPaq column-store engine, and stores it in memory. It provides sub-second query times on highly compressed columns, but requires scheduling data refreshes.",
    "parentId": null,
    "summary": "A storage mode where data is loaded and compressed directly into the Power BI Analysis Services memory engine.",
    "internals": "Import Mode is the default and highest-performance storage option. It extracts data from source databases, processes it using the VertiPaq column-store engine, and stores it in memory. It provides sub-second query times on highly compressed columns, but requires scheduling data refreshes.",
    "relatedTerms": [
      "VertiPaq engine compresses data using dictionary encoding and run-length limits.",
      "Fastest query performance due to memory-resident columnar structures.",
      "Dataset size is constrained by capacity memory limits (e.g., Pro has 1GB limit)."
    ]
  },
  {
    "id": "pbi-row-context",
    "term": "Row Context",
    "category": "POWER BI",
    "difficulty": "EASY",
    "definition": "The active row evaluation environment in DAX that occurs during calculated column evaluations or iterator loops.",
    "explanation": "Row Context represents 'the current row' being processed. In calculated columns, DAX automatically loops through each row and computes values. In measures, a row context is created only when using iterator functions (known as X-functions, like SUMX, FILTER) to evaluate formulas row-by-row.",
    "parentId": null,
    "summary": "The active row evaluation environment in DAX that occurs during calculated column evaluations or iterator loops.",
    "internals": "Row Context represents 'the current row' being processed. In calculated columns, DAX automatically loops through each row and computes values. In measures, a row context is created only when using iterator functions (known as X-functions, like SUMX, FILTER) to evaluate formulas row-by-row.",
    "relatedTerms": [
      "Enables formula evaluation to inspect values on a single record level.",
      "Calculated columns evaluate in row context by default.",
      "Does not automatically filter other tables; relies on context transition."
    ]
  },
  {
    "id": "pbi-star-schema",
    "term": "Star Schema",
    "category": "POWER BI",
    "difficulty": "EASY",
    "definition": "A dimensional data modeling design containing central fact tables surrounded by descriptive dimension tables.",
    "explanation": "The Star Schema is the gold standard for Power BI modeling. Fact tables contain keys and quantitative metric measures. Dimension tables contain text attributes used for slicing, filtering, and grouping. Keeping relationships as 1-to-many from dimension to fact tables optimizes Power BI engine speed.",
    "parentId": null,
    "summary": "A dimensional data modeling design containing central fact tables surrounded by descriptive dimension tables.",
    "internals": "The Star Schema is the gold standard for Power BI modeling. Fact tables contain keys and quantitative metric measures. Dimension tables contain text attributes used for slicing, filtering, and grouping. Keeping relationships as 1-to-many from dimension to fact tables optimizes Power BI engine speed.",
    "relatedTerms": [
      "Optimized for columnar query engines like VertiPaq.",
      "Reduces join complexity compared to normalized snowflake schemas.",
      "Ensures clear, intuitive filtering directions (one-way relationship flowing to facts)."
    ]
  },
  {
    "id": "pbi-filter-context",
    "term": "Filter Context",
    "category": "POWER BI",
    "difficulty": "MEDIUM",
    "definition": "The active filtering parameters applied to a visual at the time of DAX measure execution.",
    "explanation": "Filter Context defines what subset of data is computed in a visual. It is created by slicers, page filters, row headers, visual cross-filtering, and manual filters applied in DAX code (like CALCULATE). All DAX measures evaluate strictly against the rows permitted by the active Filter Context.",
    "parentId": null,
    "summary": "The active filtering parameters applied to a visual at the time of DAX measure execution.",
    "internals": "Filter Context defines what subset of data is computed in a visual. It is created by slicers, page filters, row headers, visual cross-filtering, and manual filters applied in DAX code (like CALCULATE). All DAX measures evaluate strictly against the rows permitted by the active Filter Context.",
    "relatedTerms": [
      "Dynamic and calculated at the exact moment a visual renders.",
      "Propagates automatically across active relationships from dimensions to facts.",
      "Can be overridden, cleared, or modified using DAX filter modifiers (like CALCULATE, ALL)."
    ]
  },
  {
    "id": "pbi-directquery",
    "term": "DirectQuery Mode",
    "category": "POWER BI",
    "difficulty": "MEDIUM",
    "definition": "A storage mode where Power BI does not import data, but queries the source system in real-time.",
    "explanation": "DirectQuery leaves data in the source database. When a user interacts with a report, Power BI translates visual elements into native SQL queries and executes them directly against the data source. This is ideal for massive databases or when real-time freshness is critical.",
    "parentId": null,
    "summary": "A storage mode where Power BI does not import data, but queries the source system in real-time.",
    "internals": "DirectQuery leaves data in the source database. When a user interacts with a report, Power BI translates visual elements into native SQL queries and executes them directly against the data source. This is ideal for massive databases or when real-time freshness is critical.",
    "relatedTerms": [
      "Keeps memory footprint low; data is not duplicated.",
      "Performance depends heavily on the indexing and speed of the source database.",
      "Limits DAX capabilities and restricts certain modeling features."
    ]
  },
  {
    "id": "pbi-rls",
    "term": "Row-Level Security (RLS)",
    "category": "POWER BI",
    "difficulty": "MEDIUM",
    "definition": "A security feature that restricts database row access for specific users based on active role filters.",
    "explanation": "RLS enables developers to publish a single report that dynamically shows different data slices to different users. Roles are defined using DAX filter expressions on tables (e.g. `[Region] = 'East'`). When a user logs in, Power BI resolves their username against these roles and filters the database.",
    "parentId": null,
    "summary": "A security feature that restricts database row access for specific users based on active role filters.",
    "internals": "RLS enables developers to publish a single report that dynamically shows different data slices to different users. Roles are defined using DAX filter expressions on tables (e.g. `[Region] = 'East'`). When a user logs in, Power BI resolves their username against these roles and filters the database.",
    "relatedTerms": [
      "Static RLS uses hardcoded DAX expressions mapped to AD Security Groups.",
      "Dynamic RLS resolves access at runtime using functions like `USERPRINCIPALNAME()`.",
      "Applies only to consumers; workspace contributors bypass RLS rules."
    ]
  },
  {
    "id": "pbi-calculate",
    "term": "CALCULATE Function",
    "category": "POWER BI",
    "difficulty": "HARD",
    "definition": "The primary DAX function used to modify the active Filter Context or trigger Context Transition.",
    "explanation": "CALCULATE is the single most powerful function in DAX. It takes an expression and executes it under modified filter criteria. It is unique because it forces a Context Transition, converting all active Row Contexts into Filter Contexts to evaluate metrics correctly across relationships.",
    "parentId": null,
    "summary": "The primary DAX function used to modify the active Filter Context or trigger Context Transition.",
    "internals": "CALCULATE is the single most powerful function in DAX. It takes an expression and executes it under modified filter criteria. It is unique because it forces a Context Transition, converting all active Row Contexts into Filter Contexts to evaluate metrics correctly across relationships.",
    "relatedTerms": [
      "Accepts list-based or table-based filter arguments.",
      "Triggers context transition, which converts row-level references into filters.",
      "Can overwrite existing filters (default) or merge filters depending on functions used."
    ]
  },
  {
    "id": "pbi-composite-models",
    "term": "Composite Models",
    "category": "POWER BI",
    "difficulty": "HARD",
    "definition": "A model design that combines tables with different storage modes (Import and DirectQuery) in a single dataset.",
    "explanation": "Composite Models allow designers to build hybrid analytical applications. For example, a massive transactional fact table can be left in the source database (DirectQuery), while historical aggregates or smaller lookup dimension tables can be cached locally (Import) to maximize speed.",
    "parentId": null,
    "summary": "A model design that combines tables with different storage modes (Import and DirectQuery) in a single dataset.",
    "internals": "Composite Models allow designers to build hybrid analytical applications. For example, a massive transactional fact table can be left in the source database (DirectQuery), while historical aggregates or smaller lookup dimension tables can be cached locally (Import) to maximize speed.",
    "relatedTerms": [
      "Requires configuring 'Dual' storage mode on tables to minimize query count.",
      "Allows linking multiple DirectQuery datasets together into a single model.",
      "Introduces security boundaries (cross-source queries) that must be configured carefully."
    ]
  },
  {
    "id": "pbi-incremental-refresh",
    "term": "Incremental Refresh",
    "category": "POWER BI",
    "difficulty": "HARD",
    "definition": "A pattern that partitions datasets so only recently changed data slices are refreshed.",
    "explanation": "Incremental Refresh prevents long-running data refresh operations. It works by setting up date-range parameters (`RangeStart` and `RangeEnd`). Power BI partitions the tables into slices (e.g., Years, Months, Days). When a refresh runs, only the active partition is refreshed, while historical partitions are left untouched.",
    "parentId": null,
    "summary": "A pattern that partitions datasets so only recently changed data slices are refreshed.",
    "internals": "Incremental Refresh prevents long-running data refresh operations. It works by setting up date-range parameters (`RangeStart` and `RangeEnd`). Power BI partitions the tables into slices (e.g., Years, Months, Days). When a refresh runs, only the active partition is refreshed, while historical partitions are left untouched.",
    "relatedTerms": [
      "Significantly reduces database load and network bandwidth usage.",
      "Requires a query source that supports query folding (SQL databases).",
      "Saves processing time and prevents refresh timeouts on massive tables."
    ]
  },
  {
    "id": "pbi-pbip-format",
    "term": "Power BI Project (.pbip)",
    "category": "POWER BI",
    "difficulty": "MEDIUM",
    "definition": "A developer-focused directory save format that stores reports and semantic models as separate text-based files to enable Git source control and CI/CD.",
    "explanation": "The Power BI Project (.pbip) format replaces the monolithic, binary .pbix file with an open folder structure containing JSON, TMDL, and metadata files. This permits developers to track modifications, perform Git pull requests, resolve merge conflicts, and automate model deployments via CI/CD release pipelines.",
    "parentId": null,
    "summary": "A developer-focused directory save format that stores reports and semantic models as separate text-based files to enable Git source control and CI/CD.",
    "internals": "The Power BI Project (.pbip) format replaces the monolithic, binary .pbix file with an open folder structure containing JSON, TMDL, and metadata files. This permits developers to track modifications, perform Git pull requests, resolve merge conflicts, and automate model deployments via CI/CD release pipelines.",
    "relatedTerms": [
      "Saves reports and semantic models as text-based configuration folders.",
      "Enables professional Git-based source control and collaborative team development.",
      "Facilitates automated deployment pipelines and programmatic metadata edits."
    ]
  },
  {
    "id": "pbi-calculation-groups",
    "term": "Calculation Groups",
    "category": "POWER BI",
    "difficulty": "MEDIUM",
    "definition": "A model design pattern that uses the SELECTEDMEASURE() function to define dynamic, reusable DAX calculations that can be applied to any visual metric.",
    "explanation": "Calculation Groups reduce measure clutter by defining generic analytical operations once. Instead of creating separate MTD, YTD, and YoY measures for every individual KPI (e.g. Sales, Costs, Profit), a developer designs a single calculation group. At runtime, the active visual measure is passed to the group items, applying the time-intelligence or format patterns dynamically.",
    "parentId": null,
    "summary": "A model design pattern that uses the SELECTEDMEASURE() function to define dynamic, reusable DAX calculations that can be applied to any visual metric.",
    "internals": "Calculation Groups reduce measure clutter by defining generic analytical operations once. Instead of creating separate MTD, YTD, and YoY measures for every individual KPI (e.g. Sales, Costs, Profit), a developer designs a single calculation group. At runtime, the active visual measure is passed to the group items, applying the time-intelligence or format patterns dynamically.",
    "relatedTerms": [
      "Drastically reduces measure count and maintenance in complex semantic models.",
      "Relies on SELECTEDMEASURE() and SELECTEDMEASUREFORMATSTRING() for dynamic evaluation.",
      "Can be created and managed inside Power BI Desktop using Model View or Tabular Editor."
    ]
  },
  {
    "id": "pbi-tmdl",
    "term": "Tabular Model Definition Language (TMDL)",
    "category": "POWER BI",
    "difficulty": "HARD",
    "definition": "A human-readable, indentation-based YAML-like language used to define semantic model metadata and structures.",
    "explanation": "TMDL is designed to be easily read and written by humans. It replaces the complex, single-line Tabular Model Scripting Language (TMSL) JSON. Because it uses nested indentation and structured definitions, it integrates perfectly with text comparison tools (diffs) in Git, allowing developers to inspect model schema changes line-by-line.",
    "parentId": null,
    "summary": "A human-readable, indentation-based YAML-like language used to define semantic model metadata and structures.",
    "internals": "TMDL is designed to be easily read and written by humans. It replaces the complex, single-line Tabular Model Scripting Language (TMSL) JSON. Because it uses nested indentation and structured definitions, it integrates perfectly with text comparison tools (diffs) in Git, allowing developers to inspect model schema changes line-by-line.",
    "relatedTerms": [
      "Indentation-based language for defining tabular semantic models.",
      "Highly optimized for code reviews, Git diffs, and manual editing.",
      "Native integration in Power BI Desktop's TMDL View and external developers' tools."
    ]
  },
  {
    "id": "adf-linked-service",
    "term": "Linked Service",
    "category": "ADF",
    "difficulty": "EASY",
    "definition": "The connection definition that defines connection strings and credentials to external resources in ADF.",
    "explanation": "A Linked Service acts as the connection string in Azure Data Factory. It defines the server address, database name, and credentials (like passwords or Key Vault references) required to access databases, APIs, or files. Datasets reference Linked Services to read schema data.",
    "parentId": null,
    "summary": "The connection definition that defines connection strings and credentials to external resources in ADF.",
    "internals": "A Linked Service acts as the connection string in Azure Data Factory. It defines the server address, database name, and credentials (like passwords or Key Vault references) required to access databases, APIs, or files. Datasets reference Linked Services to read schema data.",
    "relatedTerms": [
      "Acts as the connection definition; Datasets represent data structures within that connection.",
      "Can be parameterized to dynamically connect to Dev, Test, or Prod environments.",
      "Best secured using Managed Identities (system-assigned or user-assigned)."
    ]
  },
  {
    "id": "adf-trigger",
    "term": "Trigger",
    "category": "ADF",
    "difficulty": "EASY",
    "definition": "The mechanism that defines when a data pipeline execution should be started.",
    "explanation": "Triggers orchestrate the execution schedule of pipelines in ADF. Rather than running tasks manually, triggers run them automatically based on clock schedules, time intervals (tumbling windows), or storage event alerts (like a file landing in an ADLS Gen2 folder).",
    "parentId": null,
    "summary": "The mechanism that defines when a data pipeline execution should be started.",
    "internals": "Triggers orchestrate the execution schedule of pipelines in ADF. Rather than running tasks manually, triggers run them automatically based on clock schedules, time intervals (tumbling windows), or storage event alerts (like a file landing in an ADLS Gen2 folder).",
    "relatedTerms": [
      "Schedule Trigger: Runs on standard calendar intervals (e.g., daily at 2:00 AM).",
      "Tumbling Window: State-aware, backfill-friendly slices running at fixed intervals.",
      "Event Trigger: Runs in response to storage blob creations or deletes."
    ]
  },
  {
    "id": "adf-pipeline",
    "term": "Pipeline",
    "category": "ADF",
    "difficulty": "EASY",
    "definition": "A logical grouping of activities that coordinates and executes data workflows.",
    "explanation": "A Pipeline is the unit of orchestration in ADF. It contains activities (e.g. Copy Data, Lookup, Web Activity, Spark Notebook) connected in a directed graph. The pipeline controls execution dependencies, handling failure routes, retries, and variable passing.",
    "parentId": null,
    "summary": "A logical grouping of activities that coordinates and executes data workflows.",
    "internals": "A Pipeline is the unit of orchestration in ADF. It contains activities (e.g. Copy Data, Lookup, Web Activity, Spark Notebook) connected in a directed graph. The pipeline controls execution dependencies, handling failure routes, retries, and variable passing.",
    "relatedTerms": [
      "Control Activities: Handle loops (ForEach), decisions (If Condition), and execution flow.",
      "Data Activities: Handle data movement (Copy, Data Flow) and transformations.",
      "Can invoke other child pipelines using the Execute Pipeline activity."
    ]
  },
  {
    "id": "adf-shir",
    "term": "Self-hosted Integration Runtime (SHIR)",
    "category": "ADF",
    "difficulty": "MEDIUM",
    "definition": "The compute infrastructure used to run copy activities and scan metadata on private networks.",
    "explanation": "A SHIR is agent software installed on-premises or on a virtual machine inside a private Azure VNet. It bridges cloud ADF with secure private databases, allowing copy tasks to fetch local database tables and upload them securely to the cloud without opening public ports.",
    "parentId": null,
    "summary": "The compute infrastructure used to run copy activities and scan metadata on private networks.",
    "internals": "A SHIR is agent software installed on-premises or on a virtual machine inside a private Azure VNet. It bridges cloud ADF with secure private databases, allowing copy tasks to fetch local database tables and upload them securely to the cloud without opening public ports.",
    "relatedTerms": [
      "Enables hybrid cloud architecture; connects local databases with ADLS/OneLake.",
      "Only outbound HTTPS traffic over port 443 is required from the hosting machine.",
      "Supports high-availability clustering by joining up to four physical machines."
    ]
  },
  {
    "id": "adf-tumbling-window",
    "term": "Tumbling Window Trigger",
    "category": "ADF",
    "difficulty": "MEDIUM",
    "definition": "A specialized time-slice trigger that supports state tracking, dependencies, and backfilling.",
    "explanation": "Tumbling Window Triggers partition execution into continuous, non-overlapping time slices. They are unique because they support self-dependencies (e.g., slice N cannot start until slice N-1 completes) and enable backfilling historical data automatically by specifying a past start date.",
    "parentId": null,
    "summary": "A specialized time-slice trigger that supports state tracking, dependencies, and backfilling.",
    "internals": "Tumbling Window Triggers partition execution into continuous, non-overlapping time slices. They are unique because they support self-dependencies (e.g., slice N cannot start until slice N-1 completes) and enable backfilling historical data automatically by specifying a past start date.",
    "relatedTerms": [
      "Provides state tracking; displays status of individual historical execution windows.",
      "Supports cross-pipeline dependencies (waiting for another pipeline's slice to finish).",
      "Retries can be configured specifically for transient connection drops."
    ]
  },
  {
    "id": "adf-mapping-dataflows",
    "term": "Mapping Data Flows",
    "category": "ADF",
    "difficulty": "MEDIUM",
    "definition": "A visual, code-free data transformation tool in ADF that executes on an underlying Spark cluster.",
    "explanation": "Mapping Data Flows allow data engineers to build graphical data transformations (joining, aggregating, pivoting, checking constraints) without writing code. ADF automatically compiles the visual flow into optimized Scala/Spark execution plans and runs them on managed Databricks or Synapse clusters.",
    "parentId": null,
    "summary": "A visual, code-free data transformation tool in ADF that executes on an underlying Spark cluster.",
    "internals": "Mapping Data Flows allow data engineers to build graphical data transformations (joining, aggregating, pivoting, checking constraints) without writing code. ADF automatically compiles the visual flow into optimized Scala/Spark execution plans and runs them on managed Databricks or Synapse clusters.",
    "relatedTerms": [
      "No-code interface for complex ETL (joins, lookups, schema drifts).",
      "Executes on Spark, making it highly scalable for large datasets.",
      "Supports custom data cleansing functions and schema transformations."
    ]
  }
]) as unknown as Concept[];
