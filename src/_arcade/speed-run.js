// Speed Run – 60 Sekunden, drei Antworten pro Karte, sofort weiter. Kombos zählen doppelt und dreifach.
import { pick, shuffle, tally } from '../lib/srs.js'
import { wrongFor } from './flow.js'
import { E } from '../lib/dom.js'

const SECONDS = 60
let alive = false, tick = null
export default {
  stop () { alive = false; clearInterval(tick) },
  pickCards (deck) { return pick(deck, 40) },
  // Feste Schwellen, weil die Kartenzahl offen ist
  medal (r) { return r.score >= 3000 ? 3 : r.score >= 2000 ? 2 : r.score >= 1000 ? 1 : 0 },
  run (round, ui) {
    alive = true
    let left = SECONDS, i = 0
    const again = new Set() // Karten, die nach einem Fehler noch einmal kommen (halbe Punkte)
    const end = Date.now() + SECONDS * 1000
    const pool = round.cards
    const finish = () => { if (!alive) return; alive = false; clearInterval(tick); round.cards = pool.slice(0, Math.max(i, 1)); round.end() }
    ui.timer(left); ui.combo(0)
    tick = setInterval(() => {
      left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); ui.timer(left); ui.progress(1 - left / SECONDS)
      if (left <= 0) finish()
    }, 250)
    const ask = () => {
      if (!alive) return
      if (i >= pool.length) pool.push(...shuffle(round.deck).slice(0, 20)) // mehr Karten nachlegen
      const c = pool[i], d = round.dir(c)
      ui.progress(1 - left / SECONDS, `Karte ${i + 1}`)
      const retry = again.has(c.id)
      // Tempo passt sich an: nach drei schnellen Treffern ähnlichere Antworten, nach zwei Fehlern leichtere
      const opts = shuffle([c, ...wrongFor(round, c, 2, d.field, round.fastRun >= 3 ? 'up' : round.missRun >= 2 ? 'down' : '')])
      const t0 = performance.now()
      ui.stage.innerHTML = `<div class="glass qcard"><span class="lang">${d.qLang === 'en' ? 'Englisch → Deutsch' : 'Deutsch → Englisch'}</span>${tally(c.id)}<h1 lang="${d.qLang}">${E(d.q)}</h1></div>
       <div class="opts">${opts.map((o, k) => `<button class="opt" data-k="${k}" lang="${d.aLang}">${E(o[d.field])}</button>`).join('')}</div>`
      const btns = [...ui.stage.querySelectorAll('.opt')]
      btns.forEach((b, k) => {
        b.onclick = () => {
          if (!alive) return
          const ok = opts[k] === c, res = round.answer(c, ok, performance.now() - t0, { retry })
          btns.forEach((x, j) => { x.disabled = true; if (opts[j] === c) x.classList.add('ok'); else if (j === k) x.classList.add('bad') })
          ui.combo(round.combo); ui.gain(res.gain, ok ? b : null); ui.say(ok ? 'Richtig' : 'Falsch')
          i++
          if (!ok && round.prefs.retry && !again.has(c.id)) { again.add(c.id); pool.splice(Math.min(i + 3, pool.length), 0, c) }
          if (res.instinct) ui.flame?.()
          setTimeout(ask, ok ? 220 : 650)
        }
      })
    }
    ask()
  }
}
