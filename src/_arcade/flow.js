// Pitchword – Bausteine für den Rundenablauf, die mehrere Spiele teilen:
// Fehler kommen in derselben Runde zurück, Schwierigkeit passt sich an, Joker, Finalfrage mit Einsatz, Bauchgefühl.
import { distractors } from '../lib/srs.js'
import { haptic } from '../lib/feedback.js'
import { E } from '../lib/dom.js'

const LV = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 }
const lv = c => LV[c.level] ?? 2

// Regeln je Modus; Abschlussrunde, Boss und Bonusfrage laufen ohne Hilfen
export const rulesFor = mode => mode === 'exam' || mode === 'boss' || mode === 'bonus' ? { retry: false, joker: false, stake: false, adapt: false }
  : mode === 'fix' ? { retry: true, joker: false, stake: false, adapt: false }
    : { retry: true, joker: true, stake: true, adapt: true }

// Fehler: die Karte kommt drei Fragen später noch einmal (idx zeigt schon auf die nächste Frage)
export function requeue (queue, idx, c) { queue.splice(Math.min(idx + 3, queue.length), 0, c) }

// Schwierigkeit: nach drei schnellen Treffern eine schwerere Karte mit ähnlicheren Antworten,
// nach zwei Fehlern in Folge eine leichtere. Gibt 'up', 'down' oder '' zurück.
export function adapt (round, queue, idx, skip) {
  // Karten im zweiten Anlauf behalten ihren Platz; getauscht wird nur die aktuelle Karte
  const rest = queue.slice(idx).filter(c => !skip?.has(c.id))
  if (rest.length < 2 || skip?.has(queue[idx].id)) return ''
  const swap = c => { const k = queue.indexOf(c, idx); if (k > idx) { queue[k] = queue[idx]; queue[idx] = c } }
  if (round.fastRun >= 3) {
    round.fastRun = 0
    swap(rest.reduce((a, b) => lv(b) > lv(a) ? b : a)); return 'up'
  }
  if (round.missRun >= 2) {
    round.missRun = 0
    swap(rest.reduce((a, b) => lv(b) < lv(a) ? b : a)); return 'down'
  }
  return ''
}

// Falsche Antworten für eine Karte; beim zweiten Auftritt andere als beim ersten
const shown = new WeakMap()
export function wrongFor (round, c, n, field, mood) {
  let used = shown.get(round); if (!used) shown.set(round, used = new Map())
  const avoid = used.get(c.id) || new Set()
  const out = distractors(round.deck, c, n, field, { hard: round.hard || mood === 'up', easy: mood === 'down', avoid })
  out.forEach(x => avoid.add(x.id)); used.set(c.id, avoid)
  return out
}

export const moodChip = mood => mood === 'up' ? '<span class="mood up">▲ schwerer</span>' : mood === 'down' ? '<span class="mood down">▼ leichter</span>' : ''

// Beispielsatz mit Lücke (wenn das englische Wort gesucht ist) oder als Kontext
function gapSentence (c, hideEn) {
  if (!c.ex) return ''
  if (!hideEn) return `<i lang="en">${E(c.ex)}</i>`
  const bare = c.en.replace(/^to\s+/i, '').replace(/\s*\(.*\)\s*/, '').trim()
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(bare.split(/[\s-]+/).map(w => esc(w.length > 3 ? w.replace(/e$/, '') : w) + '\\w*').join('[\\s-]+'), 'i')
  if (re.test(c.ex)) return `<i lang="en">${E(c.ex.replace(re, '\u0000')).replace('\u0000', '<b class="gap">_____</b>')}</i>`
  return `<i>Beginnt mit „${E(bare[0])}…“ und hat ${bare.length} Zeichen.</i>`
}

// Joker: einer pro Runde. fifty nur bei drei Antworten.
export function jokerBar (round, { fifty = false, sentence = true } = {}) {
  if (round.joker) return ''
  return `<div class="jokers" role="group" aria-label="Joker, einer pro Runde">${fifty ? '<button class="jk" data-joker="fifty">50:50</button>' : ''}${sentence ? '<button class="jk" data-joker="sentence">Beispielsatz</button>' : ''}<small>1 Joker pro Runde · kostet den Kombo-Bonus</small></div>`
}
// onFifty(): Spiel streicht eine falsche Antwort. Gibt eine Funktion zurück, die sagt, ob bei dieser Frage ein Joker lief.
export function wireJokers (root, round, { c, hideEn, onFifty } = {}) {
  let usedHere = false
  const bar = root.querySelector('.jokers')
  bar?.addEventListener('click', e => {
    const b = e.target.closest('[data-joker]'); if (!b || round.joker) return
    round.joker = b.dataset.joker; usedHere = true; haptic('tap')
    if (round.joker === 'fifty') { onFifty?.(); bar.innerHTML = '<small>50:50 eingesetzt: eine falsche Antwort ist gestrichen.</small>' } else bar.innerHTML = `<p class="jkHint">${gapSentence(c, hideEn)}</p>`
  })
  return () => usedHere
}

// Finalfrage: Einsatz wählen, dann weiter mit go()
export function stakeScreen (ui, round, go) {
  const amount = p => Math.round(round.score * p / 100)
  ui.stage.innerHTML = `<section class="glass stake">
    <span class="mono kick">Finale</span><h1>Dein Pitch</h1>
    <p>Du hast <b class="num">${round.score}</b> Punkte. Setze einen Teil davon auf die letzte Frage: Stimmt die Antwort, kommt der Einsatz obendrauf. Sonst ist er weg.</p>
    <div class="stakes">${[10, 25, 50].map(p => `<button class="btn" data-stake="${p}"><b>${p} %</b><small class="num">${amount(p)} Punkte</small></button>`).join('')}</div>
   </section>`
  ui.say('Finale. Wähle deinen Einsatz: 10, 25 oder 50 Prozent.')
  ui.stage.querySelector('.stakes').onclick = e => {
    const b = e.target.closest('[data-stake]'); if (!b) return
    round.setStake(+b.dataset.stake); haptic('tap'); go()
  }
  ui.stage.querySelector('[data-stake="25"]').focus({ preventScroll: true })
}
export const wantsStake = (round, rules, queue, idx) => rules.stake && !round.final && idx === queue.length - 1 && queue.length >= 5 && round.score >= 200

// Zeile unter der Antwort: Bauchgefühl, halbe Punkte, Einsatz
export function afterLine (res, { retry, stake } = {}) {
  const bits = []
  if (res.instinct) bits.push(`<span class="instinct">🔥 Bauchgefühl · ${Math.round(res.ms)} ms · +25</span>`)
  if (retry && res.ok) bits.push('<span class="chip">Zweiter Anlauf: halbe Punkte</span>')
  if (stake) bits.push(`<span class="chip ${stake > 0 ? 'win' : 'lose'}">Einsatz ${stake > 0 ? '+' : '−'}${Math.abs(stake)} Punkte</span>`)
  return bits.length ? `<div class="afterLine">${bits.join('')}</div>` : ''
}
