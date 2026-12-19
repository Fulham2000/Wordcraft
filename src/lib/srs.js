// Pitchword – Wiederholung nach Leitner (aus der Vorgängerversion übernommen: Abstände 1, 3, 7, 14, 30 Tage)
// Stufe 0 = neu oder zuletzt falsch, Stufe 5 = sitzt (Wiederholung nach 30 Tagen).
import { S, today, shiftDay } from './store.js'

export const intervals = [1, 3, 7, 14, 30]

export function card (id) {
  const s = S()
  return s.cards[id] || (s.cards[id] = { ok: 0, bad: 0, level: 0, due: '', last: null, seen: 0 })
}

export function record (id, ok, day = today(), ms = 0) {
  const c = card(id)
  c.seen++
  // Zögern: gleitender Mittelwert der Antwortzeit (für den Wochen-Boss)
  if (ms > 0 && ms < 30000) c.ms = c.ms ? Math.round(c.ms * 0.6 + ms * 0.4) : Math.round(ms)
  if (ok) { c.ok++; c.level = Math.min(5, c.level + 1); c.due = shiftDay(day, intervals[c.level - 1]) } else { c.bad++; c.level = 0; c.due = shiftDay(day, 1) }
  c.last = ok
  return c
}

// Kleiner Zähler: wie oft diese Karte bisher richtig und falsch beantwortet wurde
export function tally (id, pills = false) {
  const c = S().cards[id], y = c?.ok || 0, n = c?.bad || 0
  const label = `Bisher ${y}-mal richtig, ${n}-mal falsch`
  return pills ? `<span class="tally" role="img" aria-label="${label}"><span>✓ ${y}</span><span>✗ ${n}</span></span>`
    : `<span class="tally" role="img" aria-label="${label}"><span class="y">✓ ${y}</span><span class="n">✗ ${n}</span></span>`
}
export const isNew = id => !S().cards[id]?.seen
export const isDue = (id, day = today()) => { const c = S().cards[id]; return !!c?.due && c.due <= day }
export const isLearned = id => (S().cards[id]?.level || 0) >= 2

export function dueCount (deck, day = today()) { return deck.filter(c => isDue(c.id, day)).length }
export function dueTomorrow (deck) { const t = shiftDay(today(), 1); return deck.filter(c => { const d = S().cards[c.id]?.due; return d === t }).length }

const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a }
export { shuffle }

// Karten für eine Runde: zuerst fällige (älteste zuerst), dann neue, dann zufällig aus dem Rest.
// onlyDue: nur fällige (Review Queue).
export function pick (deck, n, { onlyDue = false } = {}) {
  const day = today(), s = S()
  const due = deck.filter(c => isDue(c.id, day)).sort((a, b) => s.cards[a.id].due.localeCompare(s.cards[b.id].due))
  if (onlyDue) return shuffle(due.slice(0, n))
  const fresh = shuffle(deck.filter(c => isNew(c.id)))
  const rest = shuffle(deck.filter(c => !isNew(c.id) && !isDue(c.id, day)))
  const out = [...due.slice(0, Math.ceil(n * 0.6)), ...fresh]
  for (const c of [...due, ...rest]) if (out.length < n && !out.includes(c)) out.push(c)
  return shuffle(out.slice(0, n))
}

// Falsche Antwortmöglichkeiten: bevorzugt aus derselben Kategorie, nie mit gleichem Wortlaut
// hard: möglichst ähnliche (gleiche Kategorie, ähnliche Länge und Wortzahl, gleicher Anfang); easy: aus anderen Kategorien;
// avoid: Karten-IDs, die bei dieser Karte schon als falsche Antwort gezeigt wurden
export function distractors (deck, c, n, field, { hard = false, easy = false, avoid } = {}) {
  const val = x => x[field].toLowerCase(), v = val(c), words = s => s.split(/\s+/).length
  const ok = x => x.id !== c.id && val(x) !== v
  let same = shuffle(deck.filter(x => ok(x) && x.cat === c.cat))
  const other = shuffle(deck.filter(x => ok(x) && x.cat !== c.cat))
  if (hard) {
    const sim = x => { const w = val(x); return (w[0] === v[0] ? 2 : 0) + (words(w) === words(v) ? 2 : 0) + (x.level === c.level ? 1 : 0) - Math.min(4, Math.abs(w.length - v.length) / 4) }
    same = same.map(x => [sim(x), x]).sort((a, b) => b[0] - a[0]).map(x => x[1])
  }
  const order = easy ? [...other, ...same] : [...same, ...other]
  const fresh = avoid?.size ? order.filter(x => !avoid.has(x.id)) : order
  const out = []
  for (const x of [...fresh, ...order]) { if (out.length >= n) break; if (!out.includes(x) && !out.some(o => val(o) === val(x))) out.push(x) }
  return out
}

// Wochen-Boss: die Karten, bei denen am längsten gezögert oder am häufigsten danebengelegen wurde
export function hesitant (deck, n = 10) {
  const s = S()
  return deck.filter(c => s.cards[c.id]?.seen).map(c => { const k = s.cards[c.id]; return [(k.ms || 0) + (k.bad / k.seen) * 4000, c] })
    .sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1])
}
// Karten, die in dieser App schon gespielt wurden (für die Abschlussrunde einer Stufe), unsichere zuerst
export function learned (deck, n = 10) {
  const s = S(), seen = shuffle(deck.filter(c => s.cards[c.id]?.seen)).sort((a, b) => s.cards[a.id].level - s.cards[b.id].level)
  const out = seen.slice(0, n)
  for (const c of shuffle(deck)) { if (out.length >= n) break; if (!out.includes(c)) out.push(c) }
  return shuffle(out)
}
