// Pitchword – Zustand und Speicherung (localStorage, Schlüssel pitchword-v1)
// Alles bleibt auf dem Gerät: kein Konto, kein Server, kein Tracking.
export const KEY = 'pitchword-v1'
const OLD_WORDS = 'vokabel-v1', OLD_PREFS = 'wordcraft-springs-v1'

export const today = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return z.toISOString().slice(0, 10)
}
export const shiftDay = (day, n) => {
  const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() + n); return today(d)
}

const fresh = () => ({
  v: 1,
  created: today(),
  valuation: 0,            // Unternehmenswert in US-Dollar (= XP)
  answered: 0, correct: 0,
  cards: {},               // id → {ok, bad, level, due, last, seen}
  records: {},             // spiel → {best, medal, plays}
  days: {},                // tag → {ok, n, val}  (Kursdiagramm, Uptime, Daily KPI)
  freezeWeek: '',          // Woche, in der der Freeze-Tag benutzt wurde
  standup: '',             // Tag der letzten Daily-Standup-Runde (doppelte Valuation)
  trophies: [],            // erreichte Trophäen-IDs
  gate: null,              // höchste Stufe, deren Abschlussrunde bestanden ist (null = noch nicht gesetzt)
  daily: { day: '', done: [false, false, false] }, // Tagesauftrag: Wiederholen, Spiel des Tages, Bonusfrage
  boss: '',                // Woche (Montag), in der der Wochen-Boss besiegt wurde
  prefs: {
    len: 10,               // Karten pro Runde
    dir: 0,                // 0 Englisch → Deutsch, 1 Deutsch → Englisch, 2 gemischt
    auto: false,           // nach richtiger Antwort automatisch weiter
    retry: true,           // falsche Karten am Ende der Runde wiederholen
    sound: true, voice: false, accent: 'US', haptic: true,
    motion: true,          // zusätzlich gilt „Bewegung reduzieren“ von iOS
    theme: 'auto',         // auto | dark | light
    style: 'roadshow',     // Stil-Variante: roadshow | underwriter | bookbuilding | bullhorn | listing | captable
    icon: 'original',      // App-Symbol (nur iPhone-App wechselt das echte Symbol)
    goal: 20               // Daily KPI: richtige Antworten pro Tag
  },
  migrated: false
})

const read = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }

function sanitize (s) {
  const f = fresh()
  if (!s || typeof s !== 'object') return f
  const out = { ...f, ...s, prefs: { ...f.prefs, ...(s.prefs || {}) } }
  for (const k of ['valuation', 'answered', 'correct']) out[k] = Number.isFinite(out[k]) && out[k] >= 0 ? out[k] : 0
  for (const k of ['cards', 'records', 'days']) if (!out[k] || typeof out[k] !== 'object' || Array.isArray(out[k])) out[k] = {}
  if (!Array.isArray(out.trophies)) out.trophies = []
  if (!Number.isInteger(out.gate) || out.gate < 0 || out.gate > 8) out.gate = null
  if (!out.daily || typeof out.daily.day !== 'string' || !Array.isArray(out.daily.done) || out.daily.done.length !== 3) out.daily = { day: '', done: [false, false, false] }
  if (typeof out.boss !== 'string') out.boss = ''
  const p = out.prefs
  if (![5, 10, 15, 20].includes(p.len)) p.len = 10
  if (![0, 1, 2].includes(p.dir)) p.dir = 0
  if (!['US', 'UK'].includes(p.accent)) p.accent = 'US'
  if (!['auto', 'dark', 'light'].includes(p.theme)) p.theme = 'auto'
  if (!['roadshow', 'underwriter', 'bookbuilding', 'bullhorn', 'listing', 'captable'].includes(p.style)) p.style = 'roadshow'
  if (!['original', 'roadshow', 'underwriter', 'bookbuilding', 'bullhorn', 'listing', 'captable'].includes(p.icon)) p.icon = 'original'
  if (![10, 20, 30, 50].includes(p.goal)) p.goal = 20
  return out
}

// Übernahme aus der Vorgängerversion: Einstellungen, gelernte Wörter (nur die, die es in Pitchword gibt, siehe migrateCards)
// und ein Startwert für die Valuation. Die alten Daten bleiben unverändert erhalten.
// Vergleichsschlüssel für Begriffe: klein, ohne „to “ am Anfang und ohne Satzzeichen am Rand
export const termKey = t => String(t || '').trim().toLowerCase().replace(/^to\s+/, '').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
function migrateFromWordcraft (s) {
  const prefs = read(OLD_PREFS), words = read(OLD_WORDS)
  if (prefs && typeof prefs === 'object') {
    if ([5, 10, 15, 20].includes(prefs.len)) s.prefs.len = prefs.len
    if ([0, 1, 2].includes(prefs.dir)) s.prefs.dir = prefs.dir
    for (const k of ['auto', 'sound', 'voice', 'haptic', 'motion']) if (typeof prefs[k] === 'boolean') s.prefs[k] = prefs[k]
    if (typeof prefs.mistake === 'boolean') s.prefs.retry = prefs.mistake
    if ([10, 20, 30, 50].includes(prefs.goal)) s.prefs.goal = prefs.goal
  }
  if (words && Array.isArray(words.words)) {
    s.legacy = {}
    for (const w of words.words) {
      const en = termKey(w?.en)
      if (en && (w.ok || w.bad)) s.legacy[en] = { ok: +w.ok || 0, bad: +w.bad || 0, level: Number.isInteger(w.reviewLevel) ? w.reviewLevel : 0, due: typeof w.reviewDue === 'string' ? w.reviewDue : '' }
    }
    const okCount = Array.isArray(words.history) ? words.history.filter(h => h && (h.ok === true || h.correct === true || h[1] === true)).length : 0
    // Startkapital: 1.000 $ je früherer richtiger Antwort, höchstens bis kurz vor Seed
    s.valuation = Math.max(s.valuation, Math.min(okCount * 1000, 499000))
  }
  s.migrated = true
  return s
}

let state = sanitize(read(KEY))
if (!read(KEY) && !state.migrated) state = migrateFromWordcraft(state)
else state.migrated = true

export const S = () => state
export let storageOK = true
export function save () {
  try { localStorage.setItem(KEY, JSON.stringify(state)); storageOK = true } catch { storageOK = false }
  return storageOK
}
export function replaceState (next) { state = sanitize(next); state.migrated = true; save() }
export function resetState () { state = fresh(); state.migrated = true; save() }

// Karten der Vorgängerversion, deren englischer Begriff in Pitchword vorkommt, übernehmen ihren Lernstand
export function migrateCards (deck) {
  if (!state.legacy) return 0
  let n = 0
  for (const c of deck) {
    const old = state.legacy[termKey(c.en)]
    if (old && !state.cards[c.id]) { state.cards[c.id] = { ok: old.ok, bad: old.bad, level: Math.min(5, old.level), due: old.due, last: null, seen: old.ok + old.bad }; n++ }
  }
  return n
}
export function dropLegacy () { if (state.legacy) { delete state.legacy; save() } }

export function dayStat (day = today()) {
  return state.days[day] || (state.days[day] = { ok: 0, n: 0, val: state.valuation })
}

// Uptime = Serie aufeinanderfolgender Tage mit mindestens einer Antwort.
// Ein verpasster Tag pro Kalenderwoche wird automatisch als Wartungsfenster (Freeze) überbrückt.
export function uptime () { return uptimeInfo().run }
// run: Länge der Serie; bridged: in dieser Woche wurde der Puffer („Bridge Round“) schon gebraucht
export function uptimeInfo () {
  let run = 0, day = today()
  const frozen = new Set()
  if (!state.days[day]?.n) day = shiftDay(day, -1) // heute noch nicht gespielt: Serie zählt bis gestern
  for (let i = 0; i < 3650; i++) {
    if (state.days[day]?.n) { run++; day = shiftDay(day, -1); continue }
    const wk = weekKey(day)
    if (run > 0 && !frozen.has(wk) && state.days[shiftDay(day, -1)]?.n) { frozen.add(wk); day = shiftDay(day, -1); continue }
    break
  }
  return { run, bridged: frozen.has(weekKey(today())) }
}
// Montag der Woche als Schlüssel
export function weekKey (day) {
  const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return today(d)
}
