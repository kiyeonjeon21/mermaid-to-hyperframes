# Release

This package is intended to be published as an unofficial HyperFrames community tool.

## First Publish

```bash
npm login
npm run release:check
npm publish
```

`prepublishOnly` runs the same release check automatically.

## Version Flow

Use `npm version` so the package version, git commit, and tag move together.

```bash
npm version patch
git push
git push --tags
npm publish
```

The `preversion` script runs the test suite and fixture verification before version bumps. The `postversion` script checks package metadata and compares the local version against the currently published npm version when available.

## Notes

- `dist/` is built during `prepack` and is included in the npm tarball.
- Fixture MP4s stay in the repository for human review, but they are not included in the npm package.
- The package exposes both `mermaid-to-hyperframes` and `mmd2hyperframes` binaries.
