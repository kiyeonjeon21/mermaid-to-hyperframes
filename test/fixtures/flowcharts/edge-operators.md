# Edge Operators

Source: [edge-operators.mmd](./edge-operators.mmd)

```mermaid
flowchart LR
  A([Start]) --> B{Route}
  B -- ok --> C[Normal arrow]
  B -- retry --> D[Retry path]
  C ==>|fast lane| E[Thick edge]
  D -.-> F[Dotted edge]
  E --o G[Circle marker]
  F --x H[Cross marker]
  G --> I[Join]
  H --> I
  I --> J([Done])
```

## Generated Output

- Hyperframes HTML: [outputs/edge-operators/index.html](./outputs/edge-operators/index.html)
- Motion plan: [outputs/edge-operators/motion-plan.json](./outputs/edge-operators/motion-plan.json)
- MP4 render: [outputs/edge-operators/output.mp4](./outputs/edge-operators/output.mp4)


Default render uses `--resolution fit` and a static fit-to-frame camera. Regenerate with `--ken-burns on` manually if you want a moving-camera variant, or `--resolution landscape` if you need fixed 1920x1080 output.
