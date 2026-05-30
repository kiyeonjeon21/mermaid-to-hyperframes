# Branching Subgraphs

Source: [branching-subgraphs.mmd](./branching-subgraphs.mmd)

```mermaid
flowchart LR
  subgraph Client
    A[Upload .mmd] --> B[Normalize source]
    B --> C{Flowchart?}
  end

  subgraph Converter
    C -- yes --> D[Render Mermaid SVG]
    D --> E[Extract nodes and edges]
    E --> F[Build motion plan]
  end

  subgraph Output
    F --> G[Write Hyperframes HTML]
    G --> H[Preview]
    G --> I[Render MP4]
  end

  C -- no --> X[Show unsupported type]
  I --> J[Share video]
  H --> J
```

## Generated Output

- Hyperframes HTML: [outputs/branching-subgraphs/index.html](./outputs/branching-subgraphs/index.html)
- Motion plan: [outputs/branching-subgraphs/motion-plan.json](./outputs/branching-subgraphs/motion-plan.json)
- MP4 render: [outputs/branching-subgraphs/output.mp4](./outputs/branching-subgraphs/output.mp4)


Default render uses `--resolution fit` and a static fit-to-frame camera. Regenerate with `--ken-burns on` manually if you want a moving-camera variant, or `--resolution landscape` if you need fixed 1920x1080 output.
