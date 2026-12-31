#!/usr/bin/env node
// Publishes the Work Log to hhh-worklog, where the HOY Portal app reads it.
//
//   AWS_PROFILE=claude node /Users/davidyutzy/Development/HuronFoodPantry/scripts/publish-changelog.mjs [--dry-run]
//
// worklog/changelog-*.mjs stays the authored source of truth; the table is a
// derived copy. Run it after adding a Work Log entry.
//
// An entry added, changed or removed in the HOY Portal app is left exactly as
// the app has it: the table is the record for that entry from then on.
//
// Writes only. Entries removed from the source are left in place rather than
// deleted; DynamoDB deletes are blocked for the claude profile by design.
// Same row shape as huronsalvationarmy's scripts/publish-worklog.mjs.

import { readdirSync, writeFileSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { toRow } from '../worklog/workLogRow.mjs'

const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'worklog')
const TABLE_NAME = 'hhh-worklog'
const REGION = 'us-east-2'
const BATCH_SIZE = 25 // BatchWriteItem's hard limit
const FLAGS = ['--dry-run']

async function loadEntries() {
  const files = readdirSync(DATA_DIR).filter((f) => /^changelog-\d{4}-q\d\.mjs$/.test(f))
  const entries = []
  for (const file of files) {
    const module = await import(pathToFileURL(join(DATA_DIR, file)).href)
    const exported = Object.values(module).find(Array.isArray)
    if (!exported) throw new Error(`No entry array exported from ${file}`)
    entries.push(...exported)
  }
  return entries
}

function attr(value) {
  if (typeof value === 'number') return { N: String(value) }
  if (typeof value === 'boolean') return { BOOL: value }
  if (Array.isArray(value)) return { L: value.map(attr) }
  return { S: String(value) }
}

const encode = (item) => Object.fromEntries(Object.entries(item).map(([k, v]) => [k, attr(v)]))

function writeBatch(requests) {
  const file = join(tmpdir(), `hhh-worklog-${process.pid}-${requests.length}.json`)
  writeFileSync(file, JSON.stringify({ [TABLE_NAME]: requests }))
  try {
    const out = execFileSync('aws', [
      'dynamodb', 'batch-write-item',
      '--region', REGION,
      '--request-items', `file://${file}`,
      '--output', 'json',
    ], { encoding: 'utf8' })
    const unprocessed = JSON.parse(out).UnprocessedItems || {}
    if (Object.keys(unprocessed).length) {
      throw new Error(`${(unprocessed[TABLE_NAME] || []).length} items were not written`)
    }
  } finally {
    rmSync(file, { force: true })
  }
}

// Keys of the rows the HOY Portal app has added, changed or removed. The app
// marks each with `editedInApp`; from then on the table is the record for that
// entry and a publish must not write over it (a removed one stays removed).
function changedInApp() {
  const out = execFileSync('aws', [
    'dynamodb', 'query',
    '--region', REGION,
    '--table-name', TABLE_NAME,
    '--key-condition-expression', 'PK = :pk',
    '--filter-expression', 'editedInApp = :t',
    '--projection-expression', 'SK',
    '--expression-attribute-values', JSON.stringify({ ':pk': { S: 'CHANGELOG#ENTRY' }, ':t': { BOOL: true } }),
    '--output', 'json',
  ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  const page = JSON.parse(out)
  if (page.LastEvaluatedKey) throw new Error('The editedInApp query came back in pages; refusing to publish on a partial list')
  return new Set((page.Items || []).map((i) => i.SK.S))
}

const describe = (item) =>
  `${item.SK} (${item.cost === 0 ? 'not billed' : `$${item.cost}`}, ${item.hours} h${item.estimated ? ' estimated' : ''}, ${item.items.length} lines)`

async function main() {
  const args = process.argv.slice(2)
  const unknown = args.filter((a) => !FLAGS.includes(a))
  if (unknown.length) throw new Error(`Unknown argument: ${unknown.join(' ')}. Usage: publish-changelog.mjs [--dry-run]`)
  const dryRun = args.includes('--dry-run')

  const publishedAt = new Date().toISOString()
  const items = (await loadEntries()).map((entry) => toRow(entry, publishedAt))

  const keys = new Set(items.map((i) => i.SK))
  if (keys.size !== items.length) throw new Error('Two entries share a date and title; their keys would collide')

  let inApp
  try {
    inApp = changedInApp()
  } catch (err) {
    const detail = String(err.stderr || err.message).trim()
    throw new Error(/ResourceNotFoundException/.test(detail) ? `Table ${TABLE_NAME} does not exist in ${REGION}; nothing published` : detail)
  }

  const held = items.filter((i) => inApp.has(i.SK))
  const writing = items.filter((i) => !inApp.has(i.SK))
  const heldNote = held.length
    ? ` ${held.length} left as the HOY Portal app has them: ${held.map((i) => i.SK).join(', ')}.`
    : ''
  const hours = writing.reduce((sum, i) => sum + i.hours, 0)
  const billable = writing.reduce((sum, i) => sum + i.cost, 0)
  const totals = `${writing.length} Work Log entries, ${hours} hours, $${billable.toFixed(2)} billable`

  if (dryRun) {
    for (const item of writing) console.log(`would write ${describe(item)}`)
    console.log(`Dry run: ${totals}, would be published to ${TABLE_NAME}. Nothing was written.${heldNote}`)
    return
  }

  for (let i = 0; i < writing.length; i += BATCH_SIZE) {
    writeBatch(writing.slice(i, i + BATCH_SIZE).map((Item) => ({ PutRequest: { Item: encode(Item) } })))
  }
  console.log(`${totals}, published to ${TABLE_NAME}.${heldNote}`)
}

main().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
