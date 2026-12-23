import {
  defineConfig,
  mergeConfig,
} from 'vite'

import dts from 'unplugin-dts/vite'

import { join, resolve } from 'node:path'

import {
  name,
  dependencies,
} from './package.json'

import basic from './vite.config.basic'

export default mergeConfig(basic, defineConfig({
  build: {
    lib: {
      name,
      formats: ['es'],
      entry: {
        'index': resolve(__dirname, './src/index.ts'),
        'read': resolve(__dirname, './src/read.ts'),
        'update': resolve(__dirname, './src/update.ts'),
        'walk': resolve(__dirname, './src/walk.ts'),
      },
      fileName: (_format, name) => `${name}.mjs`,
    },
    minify: false,
    rollupOptions: {
      platform: 'node',
      external: [
        /node:[a-zA-Z]*/,
        ...Object.keys(dependencies),
      ],
      output: {
        dir: join(__dirname, '/dist'),
        preserveModules: true,
        preserveModulesRoot: resolve(__dirname, 'src'),
      },
    },
  },

  plugins: [
    dts({
      exclude: [
        'scripts/**/*.*',
        'tests/**/*.*',
      ],
      insertTypesEntry: true,
      staticImport: true,
    }),
  ],
}))
