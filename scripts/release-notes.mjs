#!/usr/bin/env node
/**
 * Prints the CHANGELOG section for a release version, used as GitHub Release notes.
 * Usage: node scripts/release-notes.mjs 0.8.0
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const version = process.argv[2]

if (!version) {
  console.error('usage: node scripts/release-notes.mjs <version>')
  process.exit(1)
}

const changelog = readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8')
const lines = changelog.split('\n')
const start = lines.findIndex((line) => line.startsWith(`## [${version}]`))

if (start === -1) {
  console.error(`release-notes: no CHANGELOG section for ${version}`)
  process.exit(1)
}

const body = []
for (let index = start + 1; index < lines.length; index += 1) {
  if (lines[index].startsWith('## ')) break
  body.push(lines[index])
}

const notes = body.join('\n').trim()
if (!notes) {
  console.error(`release-notes: CHANGELOG section for ${version} is empty`)
  process.exit(1)
}

console.log(notes)
