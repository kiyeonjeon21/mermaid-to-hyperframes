# Basic

Source: [basic.mmd](./basic.mmd)

```mermaid
flowchart TD
  A[User drops .mmd] --> B{Parse valid?}
  B -- yes --> C[Render Mermaid SVG]
  B -->|no| E[Show syntax error]
  C --> D[Generate Hyperframes motion]
  D --> F[Preview / render MP4]
```

## Generated Output

- Hyperframes HTML: [outputs/basic/index.html](./outputs/basic/index.html)
- Motion plan: [outputs/basic/motion-plan.json](./outputs/basic/motion-plan.json)
- MP4 render: [outputs/basic/output.mp4](./outputs/basic/output.mp4)


Default render uses `--resolution fit` and a static fit-to-frame camera. Regenerate with `--ken-burns on` manually if you want a moving-camera variant, or `--resolution landscape` if you need fixed 1920x1080 output.
