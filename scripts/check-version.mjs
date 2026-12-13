#!/usr/bin/env node
/**
 * Keeps the web app version and the Android versionName in sync.
 * versionCode is intentionally manual: it must increase on every store/APK upload.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
const gradle = readFileSync(path.join(ROOT, 'android', 'app', 'build.gradle'), 'utf8')
const match = gradle.match(/versionName\s+["']([^"']+)["']/)

if (!match) {
  console.error('check:version failed: versionName not found in android/app/build.gradle')
  process.exitCode = 1
} else if (match[1] !== pkg.version) {
  console.error(
    `check:version failed: package.json is ${pkg.version} but Android versionName is ${match[1]}`,
  )
  process.exitCode = 1
} else {
  console.log(`version aligned: ${pkg.version}`)
}
