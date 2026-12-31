// node /Users/davidyutzy/Development/HuronFoodPantry/worklog/worklog.test.mjs
import { readdirSync } from 'node:fs'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { entryKey } from './workLogKey.mjs'
import { toRow } from './workLogRow.mjs'

let pass = 0, fail = 0
const t = (name, got, want) => {
  const a = JSON.stringify(got), b = JSON.stringify(want)
  if (a === b) { pass++ } else { fail++; console.log('FAIL', name, '\n  got ', a, '\n  want', b) }
}
const throws = (fn) => { try { fn(); return false } catch { return true } }

// The key is shared with the other client repos and the HOY Portal; it must not drift.
t('key', entryKey({ date: '2026-10-29', title: 'andreleclair.com is ready to move' }), '2026-10-29#andreleclair-com-is-ready-to-move')
t('key trims and caps', entryKey({ date: '2026-01-01', title: '  ' + 'x'.repeat(80) + '!' }), '2026-01-01#' + 'x'.repeat(60))

// The row: not billed at cost 0, billable above it, hours always required.
const sample = { date: '2026-12-26', dateLabel: 'December 26, 2026', title: 'Full site redesign', cost: 0, hours: 10, estimated: true, items: ['a'] }
t('row at cost 0', toRow(sample, 'now'), {
  PK: 'CHANGELOG#ENTRY', SK: '2026-12-26#full-site-redesign', date: '2026-12-26', dateLabel: 'December 26, 2026',
  title: 'Full site redesign', cost: 0, priced: true, billing: 'not-billed', ratePerHour: 0, hours: 10, estimated: true,
  items: ['a'], published_at: 'now',
})
const billed = toRow({ ...sample, cost: 150, estimated: undefined }, 'now')
t('a row with a cost carries no billing or rate', ['billing' in billed, 'ratePerHour' in billed, billed.cost, billed.priced, billed.estimated], [false, false, 150, true, false])
t('no hours is refused', throws(() => toRow({ ...sample, hours: 0 }, 'now')), true)
t('no cost is refused', throws(() => toRow({ ...sample, cost: undefined }, 'now')), true)
t('a negative cost is refused', throws(() => toRow({ ...sample, cost: -1 }, 'now')), true)
t('a bad date is refused', throws(() => toRow({ ...sample, date: '12/26/2026' }, 'now')), true)

// Every authored entry: an ISO date that agrees with its label, the right
// quarter file, a key no other entry shares, a cost, hours above zero, and lines.
const dataDir = dirname(fileURLToPath(import.meta.url))
const files = readdirSync(dataDir).filter((f) => /^changelog-\d{4}-q\d\.mjs$/.test(f))
t('there are changelog files', files.length > 0, true)
const keys = new Set()
for (const f of files) {
  const mod = await import(pathToFileURL(join(dataDir, f)).href)
  const [, year, quarter] = f.match(/^changelog-(\d{4})-q(\d)\.mjs$/)
  const entries = Object.values(mod).find(Array.isArray)
  t(`newest first: ${f}`, entries.map((e) => e.date), entries.map((e) => e.date).sort().reverse())
  for (const e of entries) {
    const label = new Date(`${e.date}T12:00:00`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    t(`date matches label: ${e.title}`, label, e.dateLabel)
    t(`in the right file: ${e.title}`, [e.date.slice(0, 4), String(Math.floor((Number(e.date.slice(5, 7)) - 1) / 3) + 1)], [year, quarter])
    t(`unique key: ${e.title}`, keys.has(entryKey(e)), false)
    t(`cost is a number, never negative: ${e.title}`, typeof e.cost === 'number' && e.cost >= 0, true)
    t(`hours above zero: ${e.title}`, typeof e.hours === 'number' && e.hours > 0, true)
    t(`estimated, when given, is true or false: ${e.title}`, e.estimated === undefined || typeof e.estimated === 'boolean', true)
    t(`has items: ${e.title}`, Array.isArray(e.items) && e.items.length > 0 && e.items.every((i) => typeof i === 'string' && i.trim()), true)
    t(`makes a row: ${e.title}`, throws(() => toRow(e, 'now')), false)
    keys.add(entryKey(e))
  }
}

console.log(`worklog: ${pass} passed, ${fail} failed`)
if (fail) process.exit(1)
