import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const projectRoot = resolve(import.meta.dirname, '..')
const consumerRoot = await mkdtemp(join(tmpdir(), 'modulify-pkg-consumer-'))
const npmCache = process.env.npm_config_cache ?? join(consumerRoot, 'npm-cache')

function run (command, args, cwd = consumerRoot) {
  execFileSync(command, args, { cwd, stdio: 'inherit' })
}

try {
  run('npm', ['pack', '--ignore-scripts', '--pack-destination', consumerRoot, '--cache', npmCache], projectRoot)
  const archives = (await readdir(consumerRoot)).filter(file => file.endsWith('.tgz'))
  assert.equal(archives.length, 1, 'Expected one package archive')

  await writeFile(join(consumerRoot, 'package.json'), '{"private":true,"type":"module"}\n')
  run('npm', [
    'install', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund',
    '--package-lock=false', '--cache', npmCache, join(consumerRoot, archives[0]),
  ])
  const installedPackage = join(consumerRoot, 'node_modules/@modulify/pkg')
  assert.ok((await readdir(installedPackage)).includes('logo.png'), 'The package must include the README logo')

  const installedDist = join(installedPackage, 'dist')
  for (const path of await readdir(installedDist, { recursive: true })) {
    assert.doesNotMatch(path, /\.cjs$|^(?:node_modules|vendor)(?:[/\\]|$)/)
  }

  await writeFile(join(consumerRoot, 'runtime.mjs'), `
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { read, update, walk } from '@modulify/pkg'

const require = createRequire(import.meta.url)
assert.throws(() => require('@modulify/pkg'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' })
for (const [name, implementation] of Object.entries({ read, update, walk })) {
  const subpath = '@modulify/pkg/' + name
  assert.equal((await import(subpath))[name], implementation)
  assert.throws(() => require(subpath), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' })
}

mkdirSync('workspace')
writeFileSync('workspace/package.json', '{\\r\\n  "name": "example"\\r\\n}\\r\\n')
update('workspace', { version: '1.0.0' })
assert.equal(readFileSync('workspace/package.json', 'utf8'), '{\\r\\n  "name": "example",\\r\\n  "version": "1.0.0"\\r\\n}\\r\\n')
const worktree = read('workspace')
await walk([worktree], async node => assert.equal(node.name, 'example'))
`)
  run(process.execPath, ['runtime.mjs'])

  await writeFile(join(consumerRoot, 'consumer.mts'), `
import { read, update, walk } from '@modulify/pkg'
import { readManifest } from '@modulify/pkg/read'
import { stringify } from '@modulify/pkg/update'
import { walk as walkSubpath } from '@modulify/pkg/walk'
import type { Manifest } from '@modulify/pkg/types/manifest'
import type { Workspace } from '@modulify/pkg/types/worktree'

const manifest: Manifest = readManifest('workspace')
update('workspace', manifest)
stringify({ name: 'example' }, 2, '\\n')
const tree: Workspace = read('workspace')
await walk([tree], async node => { node.name.toUpperCase() })
await walkSubpath([tree], async node => { node.name.toUpperCase() })
`)
  const tsc = join(projectRoot, 'node_modules/typescript/bin/tsc')
  run(process.execPath, [tsc, '--strict', '--noEmit', '--module', 'NodeNext', 'consumer.mts'])
  run(process.execPath, [tsc, '--strict', '--noEmit', '--module', 'ESNext', '--moduleResolution', 'Bundler', 'consumer.mts'])
  console.log('Packed ESM and TypeScript consumer checks passed.')
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  await rm(consumerRoot, { recursive: true, force: true })
}
