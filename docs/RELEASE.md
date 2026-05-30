# Release

This package is intended to be published as an unofficial HyperFrames community tool.

## First Publish

```bash
npm login
npm whoami
npm run release:check
npm publish
```

`prepublishOnly` runs the same release check automatically.

Before the first publish, `npm view mermaid-to-hyperframes version` should return `E404`.
After publishing, the README npm version badge will update from the registry version automatically.

If npm prompts for two-factor authentication, enter the one-time password in the prompt or pass it explicitly with `npm publish --otp <code>`.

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
