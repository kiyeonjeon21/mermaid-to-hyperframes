# Frontmatter Comments

Source: [frontmatter-comments.mmd](./frontmatter-comments.mmd)

```mermaid
---
title: Build Guard
---
graph BT
  %% Comments and semicolon-separated statements should not disturb ordering.
  A["Build command"] --> B{"Tests pass?"}; B -->|yes| C["Create artifact"]; B -->|no| D["Show failure"]
  D -- fix --> A
  C --> E["Upload report"]
```

## Generated Output

- Hyperframes HTML: [outputs/frontmatter-comments/index.html](./outputs/frontmatter-comments/index.html)
- Motion plan: [outputs/frontmatter-comments/motion-plan.json](./outputs/frontmatter-comments/motion-plan.json)
- MP4 render: [outputs/frontmatter-comments/output.mp4](./outputs/frontmatter-comments/output.mp4)


Default render uses `--resolution fit` and a static fit-to-frame camera. Regenerate with `--ken-burns on` manually if you want a moving-camera variant, or `--resolution landscape` if you need fixed 1920x1080 output.
