# Curriculum, graph and authoring

`src/academy/content.ts` owns the seven competency descriptions and the authored lesson sequence. `src/academy/graph.ts` resolves stable module IDs, prerequisites, titles and routes. The prerequisite sort detects cycles, dangling edges and backward level requirements. The content validation command also checks related concept IDs, project versions and duplicate routes. Existing concept definitions remain at their original catalog URLs.

## Add a lesson

1. Choose a stable slug and one learning domain. Set the lowest competency level where the learner has the necessary foundations.
2. Write a measurable objective. Specify what a learner will implement, observe, compare or defend, and give an expected result they can check.
3. Link direct prerequisites. Include the authoritative concept, a practice destination and the relevant banking milestone when they exist.
4. Explain the method and a representative failure. Include an official source and establish the intended engine or release for platform-sensitive behavior.
5. Author a check with plausible choices and an explanation. A passed check records the result of that check. Use actual project execution or reviewed artifacts for implementation evidence.
6. Run content validation, regenerate the search artifacts, then verify the page, its prerequisites and the search result.

## Add a lab or milestone

Use a deterministic synthetic fixture, list dependencies and exact commands, and document grain, keys and expected outcomes. Include failure injection and assertions for retry and restart where relevant. Record the actual execution environment separately from source review. Use the existing project CLI for V00–V02 and add a checked module once a later milestone needs more dependencies. Keep sequential version links, with independent setup for each runnable milestone. Mark a milestone planned until the referenced implementation exists and its acceptance checks run.

## Add an incident

Write the symptoms and observed evidence before the analysis. Reproduce the failure in an authorized lab with synthetic inputs. Include competing hypotheses, a verification step, prevention and the project or concept relationship. Keep the answer collapsed in challenge mode. The first incident uses the V02 rollback fixture.

## Learning evidence

`mde.academy.progress.v1` is a separate versioned browser key. Visits do not create evidence. Explicit actions record start, study and practice, plus up to 20 scored check attempts per module and self-attested project acceptance. Recommendations normally use completed study plus a passing latest check for each prerequisite. A chosen entry level may bypass sequence while showing missing prerequisite links. Existing bookmark, tier, last-topic and progress keys remain readable through the original study tools, and the legacy browser keys are not translated into assessment evidence. Browser clearing, private sessions and origin changes can remove or isolate academy progress. Academy events currently stay on the local browser and are separate from usage analytics.

## Runtime boundaries

The first banking versions use Python and SQLite locally. PySpark and Spark SQL examples require a compatible Spark session. Databricks-specific behavior must be checked against cloud, access mode, credentials and workspace permissions. Existing visualizers remain browser demonstrations. Search uses the existing server-side inverted index and publishes the academy entries without sending the graph's reference datasets to a client-side search engine.
