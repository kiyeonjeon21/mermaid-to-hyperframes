# Large System

Source: [large-system.mmd](./large-system.mmd)

```mermaid
flowchart TD
  A[Mermaid source] --> B[Validate]
  B --> C[Render SVG]
  C --> D[Extract scene]
  D --> E[Build graph]
  E --> F{Branch count}
  F -->|small| G[Detailed pacing]
  F -->|large| H[Compressed pacing]
  G --> I[Generate HTML]
  H --> I
  I --> J[Hyperframes lint]
  J --> K{Lint clean?}
  K -->|yes| L[Snapshot]
  K -->|warning| M[Review warnings]
  K -->|error| N[Fail build]
  L --> O[Render MP4]
  M --> P[Patch generator]
  N --> P
  P --> I
  O --> Q[Publish artifact]
  O --> R[Open preview]
  R --> S[Human review]
  S -->|approve| Q
  S -->|revise| P
```

## Generated Output

- Hyperframes HTML: [outputs/large-system/index.html](./outputs/large-system/index.html)
- Motion plan: [outputs/large-system/motion-plan.json](./outputs/large-system/motion-plan.json)
- MP4 render: [outputs/large-system/output.mp4](./outputs/large-system/output.mp4)
- Ken Burns HTML: [outputs/large-system-ken-burns/index.html](./outputs/large-system-ken-burns/index.html)
- Ken Burns MP4: [outputs/large-system-ken-burns/output.mp4](./outputs/large-system-ken-burns/output.mp4)


Default render uses `--resolution fit` and a static fit-to-frame camera. Regenerate with `--ken-burns on` manually if you want a moving-camera variant, or `--resolution landscape` if you need fixed 1920x1080 output.
