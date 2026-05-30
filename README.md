# Mermaid to Hyperframes

Convert Mermaid flowchart `.mmd` files into Hyperframes projects with seekable GSAP motion.

Unofficial HyperFrames community tool.

## Demo

Each demo shows the source diagram and a rendered motion graphic uploaded as a GitHub attachment.
GitHub usually renders the standalone attachment URL as an inline video player; otherwise it remains a direct MP4 link.

### Large system

<img src="./docs/assets/large-system.svg" alt="Large Mermaid flowchart" width="520">

https://github.com/user-attachments/assets/790355c5-ce32-49a4-a7db-78770f83f960

### Fan-out and joins

<img src="./docs/assets/fanout-and-joins.svg" alt="Fan-out and join Mermaid flowchart" width="520">

https://github.com/user-attachments/assets/f7c56d56-fee2-4f49-bd22-6d8140ecf345

### Edge operators

<img src="./docs/assets/edge-operators.svg" alt="Mermaid flowchart with varied edge operators" width="520">

https://github.com/user-attachments/assets/1b3d0ca1-fe12-4e11-8a49-963771754881

## Quick Start

Run directly with `npx`:

```bash
npx mermaid-to-hyperframes ./diagram.mmd --out ./motion --render
```

Preview the generated project:

```bash
cd ./motion
npx hyperframes preview
```

Local development:

```bash
npm install
npm run build
node dist/cli.js ./diagram.mmd --out ./motion --open
```

The generated project contains `index.html`, the original `source.mmd`, `motion-plan.json`, and commands for Hyperframes preview/render.

By default, `--resolution fit` sizes the MP4 canvas to the Mermaid SVG aspect ratio. Use `--resolution landscape`, `--resolution portrait`, or `--resolution square` when you want a fixed video format.

For a clean diagram-only render, captions are off by default. Add `--captions on` if you want a bottom explainer caption. The camera is static by default and fits the full diagram into frame; add `--ken-burns on` for a zoom-in, pan, and zoom-out camera path across dense diagrams.

## Example

- Mermaid Markdown preview: [`examples/sample.md`](examples/sample.md)
- Generated Hyperframes project: [`examples/sample-hyperframes/index.html`](examples/sample-hyperframes/index.html)
- Rendered MP4: [`examples/sample-hyperframes/output.mp4`](examples/sample-hyperframes/output.mp4)

Captions are off by default for a clean diagram-only render. Use `--captions on` for an explainer-style bottom caption, or `--captions off` / `--no-captions` to disable it explicitly. Ken Burns camera motion is also off by default; use `--ken-burns on` to enable it. The default resolution is `fit`; use `--resolution landscape` for a fixed 1920x1080 output.

## Current Scope

- Supported: Mermaid `flowchart` and `graph`
- Output: Hyperframes HTML composition
- Main effect: nodes and edges reveal in graph order from a stable camera

## Complexity Notes

This is not yet "any `.mmd` complexity, no caveats." v1 supports Mermaid `flowchart` / `graph` diagrams that Mermaid CLI can render into the standard flowchart SVG structure. Large diagrams render, but the result can become visually dense and the semantic reveal order is best-effort for advanced Mermaid syntax.

Fixture coverage:

```bash
npm run check
npm run check:fixtures
```

`check:fixtures` converts several real Mermaid flowcharts, including subgraphs, chained edges, styled nodes, branching paths, and a larger system diagram, then runs `hyperframes lint` on each generated project.

Human-reviewable fixture previews and MP4s live under [`test/fixtures/flowcharts`](test/fixtures/flowcharts). Regenerate them with:

```bash
npm run fixtures:previews
```

## Release

```bash
npm run release:check
npm publish
```

See [`docs/RELEASE.md`](docs/RELEASE.md) for version and publish flow.
