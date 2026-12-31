// Turns an authored Work Log entry into its hhh-worklog row. Same row shape as
// huronsalvationarmy's hsa-worklog, which the HOY Portal reads.
import { entryKey } from './workLogKey.mjs'

// Huron Helping Hands is a non-profit and is not billed (David, 2026-12-31).
// An entry at cost 0 is marked so; one with a cost David gave is billable.
export const NOT_BILLED = { billing: 'not-billed', ratePerHour: 0 }

export function toRow(entry, publishedAt) {
  const where = JSON.stringify(entry).slice(0, 120)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date || '') || !entry.title) throw new Error(`Entry missing date or title: ${where}`)
  if (typeof entry.cost !== 'number' || entry.cost < 0) throw new Error(`Entry needs a cost of 0 or more: ${where}`)
  if (!(entry.hours > 0)) throw new Error(`Entry has no hours: ${where}`)
  return {
    PK: 'CHANGELOG#ENTRY',
    SK: entryKey(entry),
    date: entry.date,
    dateLabel: entry.dateLabel || entry.date,
    title: entry.title,
    cost: entry.cost,
    priced: true,
    ...(entry.cost === 0 ? NOT_BILLED : {}),
    hours: entry.hours,
    estimated: entry.estimated === true,
    items: entry.items || [],
    published_at: publishedAt,
  }
}
