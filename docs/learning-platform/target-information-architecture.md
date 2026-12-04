# Academy information architecture

| Area | Purpose in the candidate |
| --- | --- |
| Learn | Entry assessment, seven competency levels, ordered roadmap, knowledge map, plan, domain pages and stable lessons |
| Build | One synthetic banking platform and the version sequence. V00–V18 include runnable local exercises. Runtime and managed-platform boundaries are documented per milestone. |
| Practice | Language entry points, a banking challenge and the existing programming and translation tools |
| Explore | Contextual entry points for Spark internals, Catalyst, stage execution, memory and whiteboards |
| Operate | One reproducible incident, operational runbooks, DataOps, deployment examples and cost playbooks |
| Architect | System design, distributed systems and AI platform scenarios |
| Reference | The existing concept catalog and glossary, SQL guide, cheat sheets, technology comparisons and repository references |
| Assess | Starting-point selection, lesson checks, coding, scenarios and career preparation |

`src/academy/navigation.ts` and `src/academy/graph.ts` generate the supported path list. The [route migration matrix](route-migration-matrix.md) inventories the original state and the proposed landing destinations. A section that points to an interactive legacy surface is an entry point for that resource. Physical route consolidation is deferred until behavior is verified, including query parameters and anchors.

Home introduces the academy plan. The original study workspace is at `/catalogue`. Clean `/learn` and `/practice` requests enter the academy, while recognized query variants still forward to the old tools. The existing `/plan` alias retains its curriculum destination. The sitemap continues to publish parameterized concept, diagram and guided-topic links, with XML escaping applied.
