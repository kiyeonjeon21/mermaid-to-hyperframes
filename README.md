# Mermaid to Hyperframes

[![npm version](https://img.shields.io/npm/v/mermaid-to-hyperframes.svg)](https://www.npmjs.com/package/mermaid-to-hyperframes)
[![license: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Convert Mermaid flowchart `.mmd` files into Hyperframes projects with seekable GSAP motion.

Unofficial HyperFrames community tool.

## Demo

Each demo shows the source diagram next to the rendered motion graphic.

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Large system</strong><br />
      <sub>A dense workflow diagram fit to the output canvas.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Motion render</strong><br />
      <sub>Stable reveal animation with optional camera movement.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="https://cdn.jsdelivr.net/npm/mermaid-to-hyperframes@latest/docs/assets/large-system.svg" alt="Large Mermaid flowchart" width="72%">
    </td>
    <td width="50%" align="center" valign="top">
      <video src="https://github.com/user-attachments/assets/790355c5-ce32-49a4-a7db-78770f83f960" controls muted width="72%"></video><br />
      <a href="https://cdn.jsdelivr.net/npm/mermaid-to-hyperframes@latest/docs/assets/large-system.mp4"><sub>Open MP4</sub></a>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Fan-out and joins</strong><br />
      <sub>Multiple branches and merge points converted from Mermaid syntax.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Motion render</strong><br />
      <sub>Branch-by-branch reveal order derived from the flowchart structure.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="https://cdn.jsdelivr.net/npm/mermaid-to-hyperframes@latest/docs/assets/fanout-and-joins.svg" alt="Fan-out and join Mermaid flowchart" width="80%">
    </td>
    <td width="50%" align="center" valign="top">
      <video src="https://github.com/user-attachments/assets/f7c56d56-fee2-4f49-bd22-6d8140ecf345" controls muted width="80%"></video><br />
      <a href="https://cdn.jsdelivr.net/npm/mermaid-to-hyperframes@latest/docs/assets/fanout-and-joins.mp4"><sub>Open MP4</sub></a>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Edge operators</strong><br />
      <sub>Dotted, thick, labeled, and chained edges handled in one diagram.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Motion render</strong><br />
      <sub>Edge styles and labels remain visible while the sequence animates.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="https://cdn.jsdelivr.net/npm/mermaid-to-hyperframes@latest/docs/assets/edge-operators.svg" alt="Mermaid flowchart with varied edge operators" width="100%">
    </td>
    <td width="50%" align="center" valign="top">
      <video src="https://github.com/user-attachments/assets/1b3d0ca1-fe12-4e11-8a49-963771754881" controls muted width="100%"></video><br />
      <a href="https://cdn.jsdelivr.net/npm/mermaid-to-hyperframes@latest/docs/assets/edge-operators.mp4"><sub>Open MP4</sub></a>
    </td>
  </tr>
</table>

## Quick Start

Create `./motion` and render `./motion/output.mp4` in one command:

```bash
npx mermaid-to-hyperframes ./diagram.mmd --out ./motion --render
```

Preview without rendering an MP4:

```bash
npx mermaid-to-hyperframes ./diagram.mmd --out ./motion --open
```

Work with an already generated project:

```bash
cd ./motion
npx hyperframes preview
npx hyperframes render --output output.mp4
```

Local development from this repository:

```bash
npm install
npm run build
node dist/cli.js ./diagram.mmd --out ./motion --open
```

The generated project contains `index.html`, the original `source.mmd`, `motion-plan.json`, a local `package.json`, and commands for Hyperframes preview/render. Use `--render` when you want the MP4 immediately; omit it when you only want the editable Hyperframes project.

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

First publish with a granular npm token that has bypass 2FA enabled:

```bash
export NPM_TOKEN="npm_xxx"
tmp_npmrc="$(mktemp)"
printf '//registry.npmjs.org/:_authToken=${NPM_TOKEN}\n' > "$tmp_npmrc"
NPM_CONFIG_USERCONFIG="$tmp_npmrc" npm publish
rm "$tmp_npmrc"
unset NPM_TOKEN
```

For CI releases, add the same token as a GitHub Actions secret named `NPM_TOKEN`, then run the `Release` workflow manually or push a version tag created by `npm version patch`, `npm version minor`, or `npm version major`.

See [`docs/RELEASE.md`](docs/RELEASE.md) for version and publish flow.
