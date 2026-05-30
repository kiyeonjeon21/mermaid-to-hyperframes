# Flowchart Fixture Previews

These fixtures exercise the Mermaid-to-Hyperframes converter with increasingly complex flowcharts. Each Markdown file embeds the Mermaid source for preview, and each output directory contains the generated Hyperframes project plus a rendered MP4.

| Fixture | Nodes | Edges | Duration | Mermaid Preview | Hyperframes HTML | MP4 |
| --- | ---: | ---: | ---: | --- | --- | --- |
| basic | 6 | 5 | 6.24s | [Markdown](./basic.md) | [HTML](./outputs/basic/index.html) | [MP4](./outputs/basic/output.mp4) |
| branching-subgraphs | 11 | 11 | 10.82s | [Markdown](./branching-subgraphs.md) | [HTML](./outputs/branching-subgraphs/index.html) | [MP4](./outputs/branching-subgraphs/output.mp4) |
| chained-and-styled | 9 | 10 | 9.66s | [Markdown](./chained-and-styled.md) | [HTML](./outputs/chained-and-styled/index.html) | [MP4](./outputs/chained-and-styled/output.mp4) |
| edge-operators | 10 | 10 | 10s | [Markdown](./edge-operators.md) | [HTML](./outputs/edge-operators/index.html) | [MP4](./outputs/edge-operators/output.mp4) |
| fanout-and-joins | 9 | 10 | 9.66s | [Markdown](./fanout-and-joins.md) | [HTML](./outputs/fanout-and-joins/index.html) | [MP4](./outputs/fanout-and-joins/output.mp4) |
| frontmatter-comments | 5 | 5 | 6s | [Markdown](./frontmatter-comments.md) | [HTML](./outputs/frontmatter-comments/index.html) | [MP4](./outputs/frontmatter-comments/output.mp4) |
| large-system | 19 | 23 | 19.3s | [Markdown](./large-system.md) | [HTML](./outputs/large-system/index.html) | [MP4](./outputs/large-system/output.mp4) |
| large-system-ken-burns | 19 | 23 | 19.3s | [Markdown](./large-system.md) | [HTML](./outputs/large-system-ken-burns/index.html) | [MP4](./outputs/large-system-ken-burns/output.mp4) |
| quoted-labels | 6 | 6 | 6.72s | [Markdown](./quoted-labels.md) | [HTML](./outputs/quoted-labels/index.html) | [MP4](./outputs/quoted-labels/output.mp4) |

Regenerate all previews:

```bash
npm run fixtures:previews
```
