# Sample Mermaid Flowchart

This Markdown file embeds the Mermaid source directly so GitHub, many IDEs, and Markdown preview tools can render the diagram without opening `sample.mmd`.

```mermaid
flowchart TD
  A[User drops .mmd] --> B{Parse valid?}
  B -- yes --> C[Render Mermaid SVG]
  B -->|no| E[Show syntax error]
  C --> D[Generate Hyperframes motion]
  D --> F[Preview / render MP4]
```

## Generated Output

- Hyperframes project: [`sample-hyperframes/index.html`](./sample-hyperframes/index.html)
- Motion plan: [`sample-hyperframes/motion-plan.json`](./sample-hyperframes/motion-plan.json)
- MP4 render: [`sample-hyperframes/output.mp4`](./sample-hyperframes/output.mp4)

To regenerate:

```bash
node dist/cli.js examples/sample.mmd --out examples/sample-hyperframes
cd examples/sample-hyperframes
npx hyperframes render --output output.mp4
```

Captions and Ken Burns camera motion are off by default. The default `fit` resolution sizes the MP4 canvas to the diagram aspect ratio; add `--resolution landscape` if you need 1920x1080. To render the bottom explainer caption, add `--captions on`. To add zoom-in / pan / zoom-out camera motion, add `--ken-burns on`.
