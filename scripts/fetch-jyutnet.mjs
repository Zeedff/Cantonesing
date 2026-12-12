#!/usr/bin/env node
/**
 * Downloads the jyutnet Cantonese syllable bank into public/audio/jyutnet.
 * The audio is CC BY 4.0 (粵音資料集叢); it is not committed to Git.
 *
 * Usage:
 *   pnpm setup:audio
 *   JYUTNET_TARBALL=/path/to/repo.tar.gz pnpm setup:audio
 */
import { spawnSync } from 'node:child_process'
import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const ROOT = process.cwd()
const TARGET = path.join(ROOT, 'public', 'audio', 'jyutnet')
const CACHE = path.join(ROOT, 'node_modules', '.cache', 'jyutnet')
const TARBALL = path.join(CACHE, 'repo.tar.gz')
const EXTRACTED = path.join(CACHE, 'extracted')
const SOURCE = path.join(EXTRACTED, 'jyutnet-cantonese-syllables-master', 'sound', 'kt')
const URL =
  'https://codeload.github.com/jyutnet/jyutnet-cantonese-syllables/tar.gz/refs/heads/master'
const EXPECTED_MIN = 5000

async function countOpus(dir) {
  if (!existsSync(dir)) return 0
  let total = 0
  const entries = await readdir(dir, { withFileTypes: true, recursive: true })
  for (const entry of entries) if (entry.isFile() && entry.name.endsWith('.opus')) total += 1
  return total
}

async function download() {
  const local = process.env.JYUTNET_TARBALL
  if (local) {
    if (!existsSync(local)) throw new Error(`JYUTNET_TARBALL not found: ${local}`)
    await copyFile(local, TARBALL)
    console.log(`using local tarball ${local}`)
    return
  }

  await mkdir(CACHE, { recursive: true })
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      console.log(`downloading jyutnet syllable bank (attempt ${attempt}/3)…`)
      const response = await fetch(URL, { headers: { 'User-Agent': 'cantonesing-setup' } })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const bytes = Buffer.from(await response.arrayBuffer())
      if (bytes.byteLength < 1_000_000) throw new Error('download is suspiciously small')
      await writeFile(TARBALL, bytes)
      console.log(`downloaded ${(bytes.byteLength / 1024 / 1024).toFixed(1)} MiB`)
      return
    } catch (error) {
      console.warn(`download failed: ${error.message}`)
      if (attempt === 3) throw error
      await new Promise((resolve) => setTimeout(resolve, 1500 * attempt))
    }
  }
}

async function extract() {
  await mkdir(EXTRACTED, { recursive: true })
  const result = spawnSync('tar', ['-xzf', TARBALL, '-C', EXTRACTED], { stdio: 'inherit' })
  if (result.status !== 0) throw new Error('tar extraction failed')
  if (!existsSync(SOURCE)) throw new Error(`expected ${SOURCE} to exist after extraction`)
}

async function copyBank() {
  const entries = await readdir(SOURCE, { withFileTypes: true, recursive: true })
  const files = entries.filter((entry) => entry.isFile() && entry.name.endsWith('.opus'))
  if (files.length < EXPECTED_MIN) {
    throw new Error(`expected at least ${EXPECTED_MIN} .opus files, found ${files.length}`)
  }

  await mkdir(TARGET, { recursive: true })
  for (const file of files) {
    await copyFile(path.join(file.parentPath, file.name), path.join(TARGET, file.name))
  }

  await writeFile(
    path.join(TARGET, 'ATTRIBUTION.txt'),
    [
      '粵音音節錄音：粵音資料集叢 (jyut.net)',
      'Source: https://github.com/jyutnet/jyutnet-cantonese-syllables',
      'License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/',
      'Speaker: native Hong Kong male (kt); format: Ogg Opus, mono, 24 kbps.',
      'These files are downloaded locally and are not part of the Git repository.',
      '',
    ].join('\n'),
  )

  return files.length
}

async function main() {
  const existing = await countOpus(TARGET)
  if (existing >= EXPECTED_MIN && !process.argv.includes('--force')) {
    console.log(`jyutnet bank already installed: ${existing} syllables in ${TARGET}`)
    return
  }

  await mkdir(CACHE, { recursive: true })
  if (!existsSync(TARBALL)) await download()
  else console.log('using cached tarball')

  await extract()
  const count = await copyBank()
  console.log(`installed ${count} syllables into ${TARGET}`)
  console.log('Attribution: 粵音資料集叢 (jyut.net), CC BY 4.0 — see NOTICE.md')
}

main().catch((error) => {
  console.error(`\nsetup:audio failed: ${error.message}`)
  console.error(
    'If GitHub is unreachable, download the repository tarball manually and rerun:\n' +
      '  JYUTNET_TARBALL=/path/to/jyutnet-cantonese-syllables.tar.gz pnpm setup:audio',
  )
  process.exitCode = 1
})
