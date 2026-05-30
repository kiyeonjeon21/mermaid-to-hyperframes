# Contributing

Thanks for helping improve Mermaid to Hyperframes.

This project converts Mermaid `flowchart` / `graph` diagrams into Hyperframes projects and MP4-ready motion graphics. The most useful contributions are reproducible Mermaid conversion cases, fixture coverage, CLI option improvements, and documentation fixes.

## Before Opening An Issue

Use the issue template that best matches the request:

- Bug report: crashes, incorrect CLI behavior, or broken render output.
- Mermaid conversion case: a specific Mermaid diagram that renders poorly or animates in a confusing order.
- Feature request: a new option, diagram type, preset, or workflow.

For conversion issues, include the smallest `.mmd` input that reproduces the problem, the command you ran, your Node.js version, and any generated `motion-plan.json`, MP4, or screenshot that helps explain the result.

## Local Setup

```bash
npm install
npm run check
npm run check:fixtures
```

Run the CLI from source:

```bash
npm run dev -- ./test/fixtures/flowcharts/basic.mmd --out ./tmp/basic --open
```

Render an MP4 from source:

```bash
npm run dev -- ./test/fixtures/flowcharts/basic.mmd --out ./tmp/basic --render
```

## Fixture Workflow

Fixture files live in `test/fixtures/flowcharts`.

When adding a new fixture:

1. Add a focused `.mmd` file.
2. Add it to the fixture lists in `scripts/verify-fixtures.ts` and `scripts/generate-fixture-previews.ts`.
3. Run `npm run check:fixtures`.
4. Run `npm run fixtures:previews` when the human-reviewable Markdown, HTML, or MP4 previews should be regenerated.

Commit fixture MP4 changes only when they are intentional and useful for review.

## Pull Requests

Keep pull requests focused. Include:

- What changed and why.
- The Mermaid input or fixture that exercises the change.
- The commands used to verify the change.
- Screenshots or MP4s for visual behavior changes when useful.

Before opening a pull request, run:

```bash
npm run check
npm run check:fixtures
```

## Release Notes For Maintainers

Use `npm version patch`, `npm version minor`, or `npm version major` so the package version, commit, and tag move together. The release workflow publishes tagged versions with the repository `NPM_TOKEN` secret.

Do not commit npm tokens, GitHub tokens, local `.npmrc` files, temporary output directories, or machine-specific files.
