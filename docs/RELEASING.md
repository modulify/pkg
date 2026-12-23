# Releasing @modulify/pkg

Use Node.js 22.13 or newer and the Yarn version pinned in `package.json`.
Run `make .yarnrc.yml` and `yarn install --immutable` before using the release scripts.

Preview version and changelog changes with `yarn release:dry`. Pass
`--release-as major` to preview a major release, or `--prerelease rc` to preview
a release candidate. Automatic releases derive the version from Conventional
Commits since the `v<version>` tag matching `package.json`. The release script
uses `conventional-bump`, `conventional-git`, and `conventional-changelog`.
Run an actual release from a clean worktree.

## GitHub Actions

Run the **Release** workflow manually. It accepts three inputs.

| Input | Values |
| --- | --- |
| `release` | `auto`, `patch`, `minor`, or `major` |
| `prerelease` | `none`, `alpha`, `beta`, or `rc` |
| `npm_tag` | `auto` uses `latest` for a stable release and the channel for a prerelease. A custom dist-tag can override it. |

Run stable releases from `main`. Prereleases can run from other branches and
must use a dist-tag other than `latest`.

The workflow runs lint, type, unit, and packed consumer checks. It updates the
version and changelog, then pushes the release commit and its `v<version>` tag
atomically. A separate job checks out the tag, repeats the checks, and publishes
to npm. The workflow creates a GitHub Release after npm publication succeeds.

If publication or GitHub Release creation fails after the push, use **Re-run
failed jobs** on the original run. The publication job skips versions that are
already on npm. Starting a new workflow run prepares another release.

## npm Trusted Publisher

Configure these values in the npm settings for `@modulify/pkg`.

| Field | Value |
| --- | --- |
| Provider | GitHub Actions |
| Organization | `modulify` |
| Repository | `pkg` |
| Workflow filename | `release.yml` |
| Allowed action | `npm publish` |

The workflow publishes from a GitHub-hosted runner with Node.js 24, npm 11.5.1
or newer, and the `id-token: write` permission. See the
[npm Trusted Publishing documentation](https://docs.npmjs.com/trusted-publishers/).
