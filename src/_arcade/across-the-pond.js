// Across the Pond – britisches oder amerikanisches Englisch?
// Drei Runden zu je fünf Fragen mit steigender Schwierigkeit:
//   1 Warm-up: Was heißt das Wort?   2 Unterwegs: dazu UK ⇄ US tauschen   3 Profi: falsche Freunde, Slang, Schreibweise
// Immer drei Antworten. Nach jeder Antwort eine kurze Erklärung zum Unterschied.
// Punkte: 100 × Kombo-Faktor (Spielrahmen) + Schwierigkeitsbonus + Tempobonus unter 4 Sekunden.
import { POND, FLAG, SIDE, LANG } from '../content/pond.js'
import { shuffle } from '../lib/srs.js'
import { E, icon } from '../lib/dom.js'
import { speak } from '../lib/feedback.js'
import { tally } from '../lib/srs.js'
import { jokerBar, wireJokers, stakeScreen, afterLine } from './flow.js'

const PER = 5
const ROUNDS = [
  { name: 'Warm-up', sub: 'Was heißt das auf Deutsch?' },
  { name: 'Unterwegs', sub: 'Jetzt wird auch getauscht: 🇬🇧 ⇄ 🇺🇸' },
  { name: 'Profi', sub: 'Falsche Freunde, Slang und Schreibweise' }
]
const LEVEL_BONUS = [0, 50, 100]
const FAST_MS = 4000, FAST_BONUS = 50
const other = s => (s === 'uk' ? 'us' : 'uk')
const country = s => (s === 'uk' ? 'Großbritannien' : 'den USA')
const pickSide = () => (Math.random() < 0.5 ? 'uk' : 'us')
const fmt = n => n.toLocaleString('de-DE')

// zwei Ablenker, verschieden von der Lösung, untereinander und von bereits gezeigten Wörtern
function twoFrom (pool, correct, avoid = []) {
  const seen = new Set([correct.toLowerCase(), ...avoid.map(a => a.toLowerCase())]), out = []
  for (const v of shuffle(pool)) { const k = v.toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push(v) } if (out.length === 2) break }
  return out
}
const pairs = POND.filter(p => p.kind === 'pair')
// Paare, die das gezeigte Wort auf irgendeiner Seite enthalten, wären mehrdeutig (z. B. „chips“)
const clean = (list, word) => list.filter(p => p.uk.toLowerCase() !== word.toLowerCase() && p.us.toLowerCase() !== word.toLowerCase())

function meaning (p, round) {
  const side = pickSide(), word = p[side]
  const pool = clean(pairs.filter(q => q !== p && Math.abs(q.lvl - p.lvl) <= 1), word).map(q => q.de)
  return { p, round, type: 'meaning', side, word, wordLang: LANG[side], tag: `${FLAG[side]} → Deutsch`, prompt: 'Was heißt das?', correct: p.de, options: shuffle([p.de, ...twoFrom(pool, p.de)]), optLang: 'de' }
}
function swap (p, round) {
  const side = pickSide(), to = other(side), word = p[side]
  const pool = clean(pairs.filter(q => q !== p), word).map(q => q[to])
  return { p, round, type: 'swap', side, word, wordLang: LANG[side], tag: `${FLAG[side]} → ${FLAG[to]}`, prompt: `Wie sagt man das in ${country(to)}?`, correct: p[to], options: shuffle([p[to], ...twoFrom(pool, p[to], [word])]), optLang: LANG[to] }
}
function special (x, round) {
  return { p: x, round, type: x.kind, side: x.side, word: x.word, wordLang: LANG[x.side], tag: x.kind === 'false' ? 'Falscher Freund?' : 'Slang', prompt: `Was bedeutet das in ${country(x.side)}?`, correct: x.opts[0], options: shuffle([...x.opts]), optLang: 'de' }
}
function spell (x, round) {
  const side = pickSide()
  return { p: x, round, type: 'spell', side, word: x.de, wordLang: 'de', tag: 'Schreibweise', prompt: `Wie schreibt man das in ${country(side)}?`, correct: x[side], options: shuffle([x.uk, x.us, x.bad]), optLang: LANG[side] }
}

export function buildQuestions () {
  const lvl = (k, l) => shuffle(POND.filter(p => p.kind === k && p.lvl === l))
  const r1 = lvl('pair', 1).slice(0, PER).map(p => meaning(p, 0))
  const r2 = lvl('pair', 2).slice(0, PER).map((p, i) => (i < 2 ? meaning(p, 1) : swap(p, 1)))
  const ff = lvl('false', 3)[0]
  // kein Paar, das dieselben Wörter wie der „falsche Freund“ dieser Runde abfragt (z. B. ground floor / first floor)
  const p3 = lvl('pair', 3).filter(p => p.uk !== ff.uk && p.us !== ff.word && p.uk !== ff.word)
  const r3 = [special(ff, 2), special(lvl('slang', 3)[0], 2), spell(lvl('spell', 3)[0], 2), meaning(p3[0], 2), swap(p3[1], 2)]
  return [...shuffle(r1), ...shuffle(r2), ...shuffle(r3)].map((q, i) => ({
    ...q, i,
    // Karte für Lernsystem und Ergebnisliste
    card: { id: 'pond-' + q.p.id, en: q.type === 'spell' ? `${q.p.uk} / ${q.p.us}` : (q.p.uk === q.p.us ? q.p.uk : `${q.p.uk} 🇬🇧 · ${q.p.us} 🇺🇸`), de: q.p.de || q.p.opts?.[0] || '' }
  }))
}

function explain (q) {
  const x = q.p
  const line = q.type === 'spell' ? `${FLAG.uk} <b lang="en-GB">${E(x.uk)}</b> · ${FLAG.us} <b lang="en-US">${E(x.us)}</b>`
    : q.type === 'false' || q.type === 'slang' ? `${FLAG.uk} <b lang="en-GB">${E(x.uk)}</b> = ${FLAG.us} <b lang="en-US">${E(x.us)}</b> = ${E(x.opts[0])}`
      : `${FLAG.uk} <b lang="en-GB">${E(x.uk)}</b> · ${FLAG.us} <b lang="en-US">${E(x.us)}</b> = ${E(x.de)}`
  return `<p class="pair">${line}</p><p>${E(x.note)}</p>`
}

let alive = false
export default {
  stop () { alive = false },
  pickCards () { this.qs = buildQuestions(); return this.qs.map(q => q.card) },
  // 15 Fragen: Gold ab 14 richtig, Silber ab 11, Bronze ab 7
  medal (r) { return r.correct >= 14 ? 3 : r.correct >= 11 ? 2 : r.correct >= 7 ? 1 : 0 },
  run (round, ui) {
    alive = true
    const qs = this.qs && this.qs.length ? this.qs : buildQuestions()
    this.qs = null
    // Der Spielrahmen liest nur Englisch vor, wenn die Frage deutsch war – hier spricht das Spiel selbst
    round.dir = () => ({ q: '', a: '', qLang: 'en', aLang: 'de', field: 'de' })
    let i = 0, perRound = [0, 0, 0]
    ui.combo(0)
    const stage = ui.stage

    const intro = r => {
      if (!alive) return
      const prev = r > 0 ? `<p class="muted num">Runde ${r}: ${perRound[r - 1]} von ${PER} richtig · ${fmt(round.score)} Punkte</p>` : '<p class="muted">Jedes Wort hat eine Flagge: 🇬🇧 britisch oder 🇺🇸 amerikanisch. Drei Antworten, eine stimmt.</p>'
      stage.innerHTML = `<section class="glass pondIntro">
        <span class="mono kick">Runde ${r + 1} von ${ROUNDS.length}</span>
        <h1>${E(ROUNDS[r].name)}</h1><p>${E(ROUNDS[r].sub)}</p>${prev}
        <button class="btn primary full" data-go-round>${r ? 'Weiter' : 'Los geht’s'}</button></section>`
      const b = stage.querySelector('[data-go-round]'); b.focus({ preventScroll: true })
      b.onclick = () => ask()
    }

    const ask = () => {
      if (!alive) return
      if (i >= qs.length) return round.end()
      const q = qs[i], r = q.round, nInRound = i - r * PER + 1
      ui.progress(i / qs.length, `Frage ${i + 1} von ${qs.length}`)
      // Letzte Frage: Finale mit Einsatz
      if (i === qs.length - 1 && !round.final && round.score >= 200) return stakeScreen(ui, round, ask)
      const final = !!round.final && round.final.ok === null
      const t0 = performance.now()
      stage.innerHTML = `<div class="pondTop mono"><span>Runde ${r + 1}/${ROUNDS.length} · ${E(ROUNDS[r].name)}</span><span>Frage ${nInRound}/${PER} · <b class="num" id="pondScore">${fmt(round.score)}</b> Pkt</span></div>
       <div class="pcard" data-side="${q.side}">
        <span class="tag">${E(q.tag)}</span>${tally(q.card.id, true)}
        <div class="mid"><h1 lang="${q.wordLang}">${E(q.word)}</h1>
         <span class="flag" role="img" aria-label="${SIDE[q.side]}es Englisch">${FLAG[q.side]}</span><small>${q.type === 'spell' ? 'gesucht: ' + SIDE[q.side] : SIDE[q.side]}</small></div>
        <div class="foot"><span>${E(q.prompt)}</span>${q.wordLang === 'de' ? '' : `<button class="spk" data-pond-say aria-label="Aussprache anhören">${icon('sound')}</button>`}</div>
       </div>
       <div class="opts abc">${q.options.map((o, k) => `<button class="opt" data-k="${k}"><i aria-hidden="true">${'ABC'[k]}</i><span lang="${q.optLang}">${E(o)}</span></button>`).join('')}</div>
       ${final ? '' : jokerBar(round, { fifty: true, sentence: false })}<div class="pondEx glass" hidden aria-live="polite"></div>`
      stage.querySelector('[data-pond-say]')?.addEventListener('click', () => speak(q.word, q.wordLang))
      const btns = [...stage.querySelectorAll('.opt')], box = stage.querySelector('.pondEx')
      const usedJoker = wireJokers(stage, round, { onFifty: () => { const k = q.options.findIndex(o => o !== q.correct); btns[k].disabled = true; btns[k].classList.add('dim') } })
      btns.forEach((b, k) => {
        b.onclick = () => {
          if (!alive || b.disabled) return
          const ms = performance.now() - t0, ok = q.options[k] === q.correct
          const res = round.answer(q.card, ok, ms, { joker: usedJoker() })
          stage.querySelector('.jokers')?.remove()
          let bonus = 0
          if (ok && !round.ended) { bonus = LEVEL_BONUS[r] + (ms < FAST_MS ? FAST_BONUS : 0); round.score += bonus; perRound[r]++ }
          const stake = final ? round.settleStake(ok) : 0
          btns.forEach((x, j) => { x.disabled = true; if (q.options[j] === q.correct) x.classList.add('ok'); else if (j === k) x.classList.add('bad'); else x.classList.add('dim') })
          ui.combo(round.combo); ui.gain(res.gain, ok ? b : null)
          ui.say(ok ? 'Richtig' : `Falsch. Richtig ist ${q.correct}`)
          stage.querySelector('#pondScore').textContent = fmt(round.score)
          const pts = ok ? `+${fmt((res.pts || 0) + bonus)} Pkt${ms < FAST_MS ? ' · schnell!' : ''}` : 'Kombo weg'
          box.innerHTML = `<div class="head"><b class="${ok ? 'okT' : 'badT'}">${ok ? 'Richtig' : 'Daneben'}</b><span class="mono">${pts}</span></div>${afterLine(res, { stake })}${explain(q)}
            <button class="btn primary full" data-next>${i + 1 >= qs.length ? 'Ergebnis' : (i + 1) % PER === 0 ? 'Runde abschließen' : 'Weiter'}</button>`
          box.hidden = false
          const next = box.querySelector('[data-next]')
          next.onclick = () => { i++; if (i < qs.length && i % PER === 0) intro(i / PER); else ask() }
          next.focus({ preventScroll: true })
          box.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
          if (ok && q.type !== 'spell') speakIfVoice(q)
        }
      })
    }
    // „Englisch vorlesen“ an: nach richtiger Antwort das englische Wort (beim Tauschen das Gegenstück) vorlesen
    const speakIfVoice = q => { if (round.prefs.voice) q.type === 'swap' ? speak(q.correct, LANG[other(q.side)]) : speak(q.word, q.wordLang) }
    intro(0)
  }
}
