# Development

## Setup

Use Node.js 22.13.0 or newer and the Yarn version pinned in `package.json`.

```sh
make .yarnrc.yml
yarn install --immutable
```

## Checks

```sh
yarn eslint
yarn typecheck
yarn test
yarn test:package
```

`yarn test:package` builds the library, packs it with npm, and checks the
installed archive in a temporary consumer project. Run `yarn test:coverage` for
coverage reports or `yarn build` to build the library on its own.

## Releasing

See [Releasing](docs/RELEASING.md) for version previews, the GitHub Actions
workflow, and npm Trusted Publishing.
