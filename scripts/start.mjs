#!/usr/bin/env node
/**
 * One-command local start:
 * 1. installs the jyutnet syllable bank if it is missing;
 * 2. runs Vite and opens the app in the default browser.
 *
 * `NO_OPEN=1 pnpm start` skips opening a browser (useful for CI/manual checks).
 */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const ROOT = process.cwd()
const AUDIO_DIR = path.join(ROOT, 'public', 'audio', 'jyutnet')

function countSyllables() {
  if (!existsSync(AUDIO_DIR)) return 0
  return readdirSync(AUDIO_DIR, { recursive: true }).filter(
    (entry) => typeof entry === 'string' && entry.endsWith('.opus'),
  ).length
}

function ensureAudio() {
  const count = countSyllables()
  if (count >= 5000) {
    console.log(`Offline pronunciation bank ready (${count} syllables).`)
    return
  }

  console.log('Offline pronunciation bank is missing; downloading jyutnet (~22 MB)…')
  const result = spawnSync(process.execPath, ['scripts/fetch-jyutnet.mjs'], {
    cwd: ROOT,
    stdio: 'inherit',
  })
  if (result.status !== 0) {
    console.warn(
      'Audio setup failed. The app will still start, but offline character/line audio may be unavailable.\n' +
        'You can retry later with: pnpm setup:audio',
    )
  }
}

ensureAudio()

const viteEntry = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js')
const viteArgs = []
if (process.env.NO_OPEN !== '1') viteArgs.push('--open')

const child = spawn(process.execPath, [viteEntry, ...viteArgs], {
  cwd: ROOT,
  stdio: 'inherit',
  env: process.env,
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    if (!child.killed) child.kill(signal)
  })
}

child.on('exit', (code) => {
  process.exitCode = code ?? 0
})

process.on('exit', () => {
  if (!child.killed) child.kill('SIGTERM')
})

child.on('error', (error) => {
  console.error(`Unable to start Vite: ${error.message}`)
  process.exitCode = 1
})
