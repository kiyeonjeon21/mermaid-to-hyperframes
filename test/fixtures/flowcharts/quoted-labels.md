# Quoted Labels

Source: [quoted-labels.mmd](./quoted-labels.mmd)

```mermaid
flowchart TD
  A["Request: /api/render"] --> B{"Has cached SVG?"}
  B -->|cache hit| C["Reuse SVG"]
  B -->|cache miss| D["Run mermaid-cli"]
  D --> E["Extract viewBox + nodes"]
  C --> F["Write output"]
  E --> F
```

## Generated Output

- Hyperframes HTML: [outputs/quoted-labels/index.html](./outputs/quoted-labels/index.html)
- Motion plan: [outputs/quoted-labels/motion-plan.json](./outputs/quoted-labels/motion-plan.json)
- MP4 render: [outputs/quoted-labels/output.mp4](./outputs/quoted-labels/output.mp4)


Default render uses `--resolution fit` and a static fit-to-frame camera. Regenerate with `--ken-burns on` manually if you want a moving-camera variant, or `--resolution landscape` if you need fixed 1920x1080 output.
