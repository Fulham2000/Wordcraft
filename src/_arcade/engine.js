// Pitchword – gemeinsame Runde für alle Spiele: Lernsystem, Valuation, Kombos, Haptik, Töne, Rekorde.
// Ein Spiel kümmert sich nur um seine Darstellung und meldet jede Antwort über round.answer().
import { S, save, dayStat, today } from '../lib/store.js'
import { record, isNew } from '../lib/srs.js'
import { gainFor, earn, comboMult, money, checkDaily } from '../lib/valuation.js'
import { haptic, sound, speak } from '../lib/feedback.js'

export const INSTINCT_MS = 800, INSTINCT_PTS = 25, FAST_MS = 2500

export function createRound ({ game, deck, cards, boost = 1, title, onEnd }) {
  const prefs = S().prefs
  const dirs = new Map()
  const r = {
    game, deck, cards, prefs, boost, title: title || game.name,
    combo: 0, bestCombo: 0, score: 0, correct: 0, wrong: 0, answered: 0, gained: 0, stageUp: null,
    missed: [], started: performance.now(), ended: false,
    instinct: 0, fixed: 0, fastRun: 0, missRun: 0, joker: null, final: null, hard: false,
    // Richtung je Karte: 0 EN→DE, 1 DE→EN, 2 gemischt (pro Karte fest)
    dir (c) {
      if (!dirs.has(c.id)) dirs.set(c.id, prefs.dir === 2 ? (Math.random() < 0.5 ? 0 : 1) : prefs.dir)
      const d = dirs.get(c.id)
      return d === 0 ? { q: c.en, a: c.de, qLang: 'en', aLang: 'de', field: 'de' } : { q: c.de, a: c.en, qLang: 'de', aLang: 'en', field: 'en' }
    },
    // o.retry: Karte kommt nach einem Fehler in derselben Runde zurück (halbe Punkte)
    // o.joker: bei dieser Frage wurde ein Joker eingesetzt (kein Kombo-Bonus, die Serie läuft weiter)
    answer (c, ok, ms = 0, o = {}) {
      if (r.ended) return { gain: 0 }
      const first = ok && isNew(c.id)
      record(c.id, ok, undefined, ms)
      r.fastRun = ok && ms > 0 && ms < FAST_MS ? r.fastRun + 1 : 0
      r.missRun = ok ? 0 : r.missRun + 1
      const d = dayStat(); d.n++; if (ok) d.ok++
      const s = S(); s.answered++; if (ok) s.correct++
      r.answered++
      let gain = 0, pts = 0, instinct = false
      if (ok) {
        r.correct++; r.combo++; r.bestCombo = Math.max(r.bestCombo, r.combo)
        pts = Math.round(100 * (o.joker ? 1 : comboMult(r.combo)) * (o.retry ? 0.5 : 1))
        // Bauchgefühl: richtig in unter 0,8 Sekunden
        instinct = ms > 0 && ms < INSTINCT_MS && !o.joker
        if (instinct) { pts += INSTINCT_PTS; r.instinct++ }
        if (o.retry) r.fixed++
        r.score += pts
        gain = Math.round(gainFor({ combo: o.joker ? 0 : r.combo, firstTime: first, boost: r.boost }) * (o.retry ? 0.5 : 1))
        r.gained += gain
        const up = earn(gain); if (up) r.stageUp = up
        haptic(r.combo % 10 === 0 ? 'combo10' : r.combo % 5 === 0 ? 'combo5' : 'ok')
        sound.ok(r.combo)
        if (prefs.voice && r.dir(c).qLang === 'de') speak(c.en)
      } else {
        r.wrong++; r.combo = 0
        if (!r.missed.includes(c)) r.missed.push(c)
        haptic('bad'); sound.bad()
      }
      save()
      return { gain, ok, combo: r.combo, ms, pts, instinct }
    },
    // Finalfrage: Einsatz in Prozent der bisherigen Punkte, vor der Antwort festgelegt
    setStake (pct) { r.final = { pct, amount: Math.round(r.score * pct / 100), ok: null } },
    settleStake (ok) {
      if (!r.final || r.final.ok !== null) return 0
      r.final.ok = ok
      r.score = Math.max(0, r.score + (ok ? r.final.amount : -r.final.amount))
      return ok ? r.final.amount : -r.final.amount
    },
    end () {
      if (r.ended) return
      r.ended = true
      const s = S(), rec = s.records[game.id] || (s.records[game.id] = { best: 0, medal: 0, plays: 0, last: '' })
      const medal = game.medal ? game.medal(r) : defaultMedal(r)
      const isRecord = r.score > rec.best
      rec.plays++; rec.last = today()
      if (isRecord) rec.best = r.score
      rec.medal = Math.max(rec.medal, medal)
      const trophies = checkDaily()
      save()
      if (r.stageUp) { haptic('stage'); sound.stage() }
      onEnd?.({ round: r, medal, isRecord, trophies, gainedLabel: money(r.gained) })
    }
  }
  return r
}

// Standard-Medaillen: gemessen an 100 Punkten pro Karte; Gold braucht Kombos
export function defaultMedal (r) {
  const base = Math.max(1, r.cards.length) * 100, q = r.score / base
  return q >= 1.5 ? 3 : q >= 1 ? 2 : q >= 0.5 ? 1 : 0
}
export const medalName = m => ['–', 'Bronze', 'Silber', 'Gold'][m] || '–'
