# Release

This package is intended to be published as an unofficial HyperFrames community tool.

## First Publish With A Token

```bash
export NPM_TOKEN="npm_xxx"
tmp_npmrc="$(mktemp)"
printf '//registry.npmjs.org/:_authToken=${NPM_TOKEN}\n' > "$tmp_npmrc"
NPM_CONFIG_USERCONFIG="$tmp_npmrc" npm publish
rm "$tmp_npmrc"
unset NPM_TOKEN
```

`prepublishOnly` runs the same release check automatically.

Before the first publish, `npm view mermaid-to-hyperframes version` should return `E404`.
After publishing, the README npm version badge will update from the registry version automatically.

Use a granular access token with bypass 2FA enabled. Do not commit the token or paste it into issue comments, logs, or chat.

For the first publish, the package does not exist yet, so a package-specific token cannot target it. Create the token with:

- Bypass two-factor authentication: enabled
- Packages and scopes permission: Read and write
- Package selection: All Packages
- IP restrictions: none, unless the CI runner IP range is explicitly allowed

After the first publish succeeds, you can rotate the token and scope the replacement token down to `mermaid-to-hyperframes`.

## CI Publishing

Add the token as a GitHub Actions repository secret:

```text
Settings -> Secrets and variables -> Actions -> New repository secret
Name: NPM_TOKEN
Value: npm_xxx
```

The `Release` workflow publishes from either:

- `workflow_dispatch`, useful for the first `0.1.0` publish.
- A pushed version tag such as `v0.1.1`, useful for normal releases.

## Version Flow

Use `npm version` so the package version, git commit, and tag move together.

```bash
npm version patch
git push
git push --tags
```

Pushing the tag runs the `Release` workflow. The workflow checks that the tag matches `package.json`, runs `npm run release:check`, skips if that exact version already exists on npm, and publishes with `NPM_TOKEN`.

The `preversion` script runs the test suite and fixture verification before version bumps. The `postversion` script checks package metadata and compares the local version against the currently published npm version when available.

`npm run version:check` validates package metadata and may warn when the current version is already published. `npm run publish:check` is stricter and fails unless the local version is greater than the published version; `release:check` uses the stricter publish check.

## Notes

- `dist/` is built during `prepack` and is included in the npm tarball.
- Fixture MP4s stay in the repository for human review, but they are not included in the npm package.
- The package exposes both `mermaid-to-hyperframes` and `mmd2hyperframes` binaries.
