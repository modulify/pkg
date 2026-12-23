# <img src="./logo.png" alt="Logo" height="36" /> @modulify/pkg

Worktrees traverse, read & update util

[![npm version](https://img.shields.io/npm/v/@modulify/pkg.svg)](https://www.npmjs.com/package/@modulify/pkg)
[![Module type: ESM-only](https://img.shields.io/badge/module%20type-ESM--only-brightgreen)](https://nodejs.org/api/esm.html)
[![Tests Status](https://github.com/modulify/pkg/actions/workflows/tests.yml/badge.svg)](https://github.com/modulify/pkg/actions)
[![codecov](https://codecov.io/gh/modulify/pkg/branch/main/graph/badge.svg)](https://codecov.io/gh/modulify/pkg)

## Description

**@modulify/pkg** is a utility library for working with Node.js package worktrees. It provides functions to read, update, and traverse multiple package manifests, making it easier to interact with monorepos and workspace-like structures.

## Features

- **Read and parse worktrees**:
    - Load package.json files across a workspace hierarchy.
    - Automatically detect nested workspaces.

- **Update manifests**:
    - Modify and rewrite parts of `package.json`.
    - Automatically detects indentation and newline styles for consistent formatting.

- **Traverse worktrees**:
    - Walk through nested workspaces and perform asynchronous operations on each node.

---

## Install

```bash
# Using yarn
yarn add @modulify/pkg

# Using npm
npm install @modulify/pkg
```

---

## Requirements

- **Node.js**: `>=22.13.0`

Load the package with an ES module `import` or a dynamic `import()`.

The [release guide](docs/RELEASING.md) covers publishing to npm.

---

## Usage

### 1. Reading a Worktree

To read the workspace tree starting from a given directory:

```typescript
import { read } from '@modulify/pkg';

const worktree = read('/path/to/root'); // Loads the root and all nested workspaces
console.log(worktree);
```

### 2. Updating a Manifest

Update specific fields of a `package.json` file:

```typescript
import { update } from '@modulify/pkg';

update('/path/to/workspace', { version: '1.0.1' }); // Updates "version" field in package.json
```

Use the `dry` flag to test without making actual changes:

```typescript
update('/path/to/workspace', { scripts: { test: 'vitest' } }, true);
```

### 3. Traversing a Worktree

Perform operations on each workspace in the tree:

```typescript
import { walk } from '@modulify/pkg';

const worktree = read('/path/to/root');

await walk([worktree], async (workspace) => {
  console.log(`Workspace: ${workspace.name}`);
});
```

---

## API

### **read**

Reads the worktree starting from a given directory.

- **Parameters**:
    - `path: string` - Root path of the workspace.
- **Returns**:
    - A `Workspace` object containing name, path, manifest, children, and other metadata.

---

### **update**

Updates fields in a `package.json` file.

- **Parameters**:
    - `path: string` - Path to the workspace.
    - `diff: Partial<Manifest>` - Changes to apply.
    - `dry: boolean` (optional) - If `true`, does not modify the file.
- **Returns**:
    - The path to the updated file.

---

### **walk**

Visits each node in a worktree and performs the provided asynchronous operation.

- **Parameters**:
    - `worktree: Workspace[]` - Array of workspaces to traverse.
    - `visit: (node: Workspace) => Promise<void>` - Async operation to perform on each node.

