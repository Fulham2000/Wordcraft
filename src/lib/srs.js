// Pitchword – Wiederholung nach Leitner (aus der Vorgängerversion übernommen: Abstände 1, 3, 7, 14, 30 Tage)
// Stufe 0 = neu oder zuletzt falsch, Stufe 5 = sitzt (Wiederholung nach 30 Tagen).
import { S, today, shiftDay } from './store.js'

export const intervals = [1, 3, 7, 14, 30]

export function card (id) {
  const s = S()
  return s.cards[id] || (s.cards[id] = { ok: 0, bad: 0, level: 0, due: '', last: null, seen: 0 })
}

export function record (id, ok, day = today()) {
  const c = card(id)
  c.seen++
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
export function distractors (deck, c, n, field) {
  const val = x => x[field].toLowerCase()
  const same = shuffle(deck.filter(x => x.id !== c.id && x.cat === c.cat && val(x) !== val(c)))
  const other = shuffle(deck.filter(x => x.id !== c.id && x.cat !== c.cat && val(x) !== val(c)))
  const out = []
  for (const x of [...same, ...other]) { if (out.length >= n) break; if (!out.some(o => val(o) === val(x))) out.push(x) }
  return out
}
