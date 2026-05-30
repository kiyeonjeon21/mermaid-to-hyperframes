# Chained And Styled

Source: [chained-and-styled.mmd](./chained-and-styled.mmd)

```mermaid
flowchart TD
  A([Start]) --> B{{Choose mode}} --> C[/Render SVG/]
  C -->|extract| D[(Scene IR)]
  D -.->|fallback| E[SVG order]
  D ==> F[Semantic order]
  E --> G{Good enough?}
  F --> G
  G -- yes --> H([Ship])
  G -- no --> I[Improve parser]
  I --> B

  classDef hot fill:#fff7ed,stroke:#f97316,stroke-width:2px
  class D,F hot
```

## Generated Output

- Hyperframes HTML: [outputs/chained-and-styled/index.html](./outputs/chained-and-styled/index.html)
- Motion plan: [outputs/chained-and-styled/motion-plan.json](./outputs/chained-and-styled/motion-plan.json)
- MP4 render: [outputs/chained-and-styled/output.mp4](./outputs/chained-and-styled/output.mp4)


Default render uses `--resolution fit` and a static fit-to-frame camera. Regenerate with `--ken-burns on` manually if you want a moving-camera variant, or `--resolution landscape` if you need fixed 1920x1080 output.
