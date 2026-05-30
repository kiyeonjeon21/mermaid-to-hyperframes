# Fanout And Joins

Source: [fanout-and-joins.mmd](./fanout-and-joins.mmd)

```mermaid
flowchart TD
  A[Request] --> B{Fan out}
  B --> C[Cache] & D[Database] & E[Queue]
  C & D --> F[Merge results]
  E --> G[Async worker]
  F & G --> H[Render response]
  H --> I[Telemetry]
```

## Generated Output

- Hyperframes HTML: [outputs/fanout-and-joins/index.html](./outputs/fanout-and-joins/index.html)
- Motion plan: [outputs/fanout-and-joins/motion-plan.json](./outputs/fanout-and-joins/motion-plan.json)
- MP4 render: [outputs/fanout-and-joins/output.mp4](./outputs/fanout-and-joins/output.mp4)


Default render uses `--resolution fit` and a static fit-to-frame camera. Regenerate with `--ken-burns on` manually if you want a moving-camera variant, or `--resolution landscape` if you need fixed 1920x1080 output.
