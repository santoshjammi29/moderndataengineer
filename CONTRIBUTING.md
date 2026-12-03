# Contribute to Modern Data Engineer

[Local quickstart](README.md) · [Engineering guide](docs/engineering/development_guide.md) · [Design conventions](AGENTS.md)

| Change | Start here | Check |
| --- | --- | --- |
| Learning material or search data | [Content sources](src/data/) and [schemas](src/schemas/) | Validate content, regenerate shards and run tests. |
| A route or interactive exercise | [App routes](src/app/), [components](src/components/) and [tests](src/__tests__/) | Run type checking and exercise the interaction at desktop and mobile widths. |
| Repository ownership or navigation | [Ecosystem manifest](ecosystem-manifest.json) | Follow the destination as a reader with the intended access level. |
| A design decision | [Architecture documentation](docs/architecture/) | Record the constraint, alternatives considered and effect on readers or deployment. |

## Run the contributor checks

Use the Node version in [CI](.github/workflows/ci.yml). From the repository root:

```sh
npm ci
npm run content:validate
npm run content:shard
npm run lint
npm run typecheck
npm test
```

Use `npm run dev` to try the affected route. For a change to navigation, test opening a deep link directly and using the browser's Back button. For search, include one query and its expected destination in the PR.

## Review generated output

The [package scripts](package.json) define content, build and release commands. Review generated changes alongside their source. For publishing, use the [Cloudflare workflow](.github/workflows/deploy-cloudflare.yml) and the deployment instructions in the README.
