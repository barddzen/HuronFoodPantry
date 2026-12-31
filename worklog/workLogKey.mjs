// A Work Log entry's key in hhh-worklog (CHANGELOG#ENTRY / SK). The HOY
// Portal's invoices name the entries they bill by this key, so an invoiced
// entry's date and title must not change. Same function as curtisknight's,
// andreleclair's, vitaminseafishing's, huronsalvationarmy's and tjmsurvey's.
const slug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)

export const entryKey = (entry) => `${entry.date}#${slug(entry.title)}`
