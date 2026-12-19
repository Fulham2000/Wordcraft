// Pitchword – gemeinsame Runde für alle Spiele: Lernsystem, Valuation, Kombos, Haptik, Töne, Rekorde.
// Ein Spiel kümmert sich nur um seine Darstellung und meldet jede Antwort über round.answer().
import { S, save, dayStat, today } from '../core/store.js'
import { record, isNew } from '../core/srs.js'
import { gainFor, earn, comboMult, money, checkDaily } from '../core/valuation.js'
import { haptic, sound, speak } from '../core/feedback.js'

export function createRound ({ game, deck, cards, boost = 1, title, onEnd }) {
  const prefs = S().prefs
  const dirs = new Map()
  const r = {
    game, deck, cards, prefs, boost, title: title || game.name,
    combo: 0, bestCombo: 0, score: 0, correct: 0, wrong: 0, answered: 0, gained: 0, stageUp: null,
    missed: [], started: performance.now(), ended: false,
    // Richtung je Karte: 0 EN→DE, 1 DE→EN, 2 gemischt (pro Karte fest)
    dir (c) {
      if (!dirs.has(c.id)) dirs.set(c.id, prefs.dir === 2 ? (Math.random() < 0.5 ? 0 : 1) : prefs.dir)
      const d = dirs.get(c.id)
      return d === 0 ? { q: c.en, a: c.de, qLang: 'en', aLang: 'de', field: 'de' } : { q: c.de, a: c.en, qLang: 'de', aLang: 'en', field: 'en' }
    },
    answer (c, ok, ms = 0) {
      if (r.ended) return { gain: 0 }
      const first = ok && isNew(c.id)
      record(c.id, ok)
      const d = dayStat(); d.n++; if (ok) d.ok++
      const s = S(); s.answered++; if (ok) s.correct++
      r.answered++
      let gain = 0
      if (ok) {
        r.correct++; r.combo++; r.bestCombo = Math.max(r.bestCombo, r.combo)
        r.score += Math.round(100 * comboMult(r.combo))
        gain = gainFor({ combo: r.combo, firstTime: first, boost: r.boost })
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
      return { gain, ok, combo: r.combo, ms }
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
