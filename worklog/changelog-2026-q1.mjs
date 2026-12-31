// The Work Log for Huron Helping Hands, read in the HOY Portal app. Rules:
// newest first, one entry per piece of work, lines in plain language the
// pantry would understand. `cost` is 0 (the pantry is not billed) unless David
// gives a figure. `hours` is above zero on every entry; `estimated: true` when
// the hours were not tracked. Once an entry is on an invoice, its date and
// title must not change. Publish with scripts/publish-changelog.mjs.

export const ENTRIES_2026_Q1 = [
  {
    date: '2026-03-11',
    dateLabel: 'March 11, 2026',
    title: 'Recovery guide for the website',
    cost: 0,
    hours: 1.5,
    estimated: true,
    items: [
      'Wrote down every piece the website runs on and the steps to rebuild it from nothing, so the site can be brought back if the hosting account is ever lost.',
      'The guide was checked against the live setup again on March 24, April 15 and April 28.',
    ],
  },
  {
    date: '2026-03-04',
    dateLabel: 'March 4, 2026',
    title: 'Website rebuilt and moved off Squarespace',
    cost: 0,
    hours: 8,
    estimated: true,
    items: [
      'All 10 pages were rebuilt as a standalone website and moved from Squarespace to hosting the pantry controls, at www.huronhelpinghands.org.',
      'One shared look across every page, with the menu and footer kept in one place so a change shows everywhere.',
      'The newsletter page got a working signup form that saves each email address.',
      'The site is served securely (https) at both huronhelpinghands.org and www.huronhelpinghands.org.',
    ],
  },
  {
    date: '2026-02-07',
    dateLabel: 'February 7, 2026',
    title: 'Website pages written for the Squarespace site',
    cost: 0,
    hours: 6,
    estimated: true,
    items: [
      'Wrote the 10 pages of the pantry website for Squarespace: Home, About, Events, How We Can Help, three Ways to Give pages, Volunteers, the Simply Give project and Newsletter.',
      'Included the Winter Simply Give campaign materials and the food assistance income guidelines.',
    ],
  },
]
