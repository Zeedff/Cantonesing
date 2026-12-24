import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

const layerRule = (patterns, message) => ({
  'no-restricted-imports': ['error', { patterns: [{ group: patterns, message }] }],
})

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'android', 'ios']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ['src/domain/**/*.{ts,tsx}'],
    rules: layerRule(
      ['react', 'react-dom', 'react/*', 'react-dom/*', 'idb', 'to-jyutping', 'node:*', '@application/*', '@adapters/*', '@ui/*', '@app/*'],
      'domain must stay pure: only standard TypeScript is allowed.',
    ),
  },
  {
    files: ['src/application/**/*.{ts,tsx}'],
    rules: layerRule(
      ['react', 'react-dom', 'react/*', 'react-dom/*', 'idb', 'to-jyutping', 'node:*', '@adapters/*', '@ui/*', '@app/*'],
      'application may depend only on domain; inject adapters.',
    ),
  },
  {
    files: ['src/ui/**/*.{ts,tsx}'],
    rules: layerRule(
      ['idb', 'to-jyutping', '@adapters/*', '@app/*'],
      'ui may use domain/application and UI libraries, not concrete adapters or persistence.',
    ),
  },
  {
    files: ['src/adapters/**/*.{ts,tsx}'],
    rules: layerRule(
      ['react', 'react-dom', 'react/*', 'react-dom/*', '@application/*', '@ui/*', '@app/*'],
      'adapters may depend only on domain and their own third-party libraries.',
    ),
  },
])
