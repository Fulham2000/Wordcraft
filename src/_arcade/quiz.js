// Quiz – drei Antworten, eine stimmt. Für Abschlussrunde, Wochen-Boss, Bonusfrage und „Fehler wiederholen“.
import { shuffle, tally } from '../lib/srs.js'
import { S } from '../lib/store.js'
import { speak } from '../lib/feedback.js'
import { E } from '../lib/dom.js'
import { requeue, adapt, wrongFor, moodChip, jokerBar, wireJokers, stakeScreen, wantsStake, afterLine } from './flow.js'

let alive = false
export default {
  stop () { alive = false },
  // Für diese Runden zählt die Zahl der richtigen Antworten
  medal (r) { const q = r.correct / Math.max(1, r.cards.length); return q >= 1 ? 3 : q >= 0.8 ? 2 : q >= 0.5 ? 1 : 0 },
  run (round, ui) {
    alive = true
    const rules = round.rules, queue = [...round.cards], again = new Set()
    let idx = 0
    const next = () => {
      if (!alive) return
      if (idx >= queue.length) { alive = false; return round.end() }
      const mood = rules.adapt ? adapt(round, queue, idx, again) : ''
      ui.progress(idx / queue.length, `Frage ${idx + 1} von ${queue.length}`)
      if (wantsStake(round, rules, queue, idx)) return stakeScreen(ui, round, () => ask(queue[idx], mood))
      ask(queue[idx], mood)
    }
    function ask (c, mood) {
      const d = round.dir(c), retry = again.has(c.id), final = !!round.final && round.final.ok === null
      const opts = shuffle([c, ...wrongFor(round, c, 2, d.field, round.hard ? 'up' : mood)])
      const t0 = performance.now()
      ui.stage.innerHTML = `<div class="glass qcard"><span class="lang">${final ? 'Finale · ' : ''}${d.qLang === 'en' ? 'Englisch → Deutsch' : 'Deutsch → Englisch'}</span>${tally(c.id)}${moodChip(mood)}
        <h1 lang="${d.qLang}">${E(d.q)}</h1>${d.qLang === 'en' ? ui.speakBtn(c.en) : ''}</div>
        <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}" lang="${d.aLang}">${E(o[d.field])}</button>`).join('')}</div>
        ${rules.joker && !final ? jokerBar(round, { fifty: true }) : ''}<div id="after"></div>`
      if (d.qLang === 'en' && S().prefs.voice) speak(c.en)
      const btns = [...ui.stage.querySelectorAll('.opt')]
      const usedJoker = wireJokers(ui.stage, round, { c, hideEn: d.qLang === 'de', onFifty: () => { const k = opts.findIndex(o => o !== c); btns[k].disabled = true; btns[k].classList.add('dim') } })
      let done = false
      btns.forEach((b, i) => {
        b.onclick = () => {
          if (done || !alive) return; done = true
          const ok = opts[i] === c, res = round.answer(c, ok, performance.now() - t0, { retry, joker: usedJoker() })
          const stake = final ? round.settleStake(ok) : 0
          btns.forEach((x, j) => { x.disabled = true; if (opts[j] === c) x.classList.add('ok'); else if (j === i) x.classList.add('bad'); else x.classList.add('dim') })
          ui.stage.querySelector('.jokers')?.remove()
          ui.combo(round.combo); ui.gain(res.gain, ok ? b : null)
          ui.say(ok ? 'Richtig' : `Falsch. Richtig ist: ${c[d.field]}`)
          idx++
          if (!ok && rules.retry && round.prefs.retry && !final && !again.has(c.id)) { again.add(c.id); requeue(queue, idx, c) }
          const line = afterLine(res, { retry, stake })
          if (ok && round.prefs.auto && !line) { setTimeout(next, 650); return }
          ui.stage.querySelector('#after').innerHTML = `${line}<div class="glass explain"><b lang="en">${E(c.en)}</b>${E(c.de)}<i lang="en">${E(c.ex || '')}</i></div><button class="btn primary full" id="nx" style="margin-top:10px">${idx >= queue.length ? 'Ergebnis' : 'Weiter'}</button>`
          const nx = ui.stage.querySelector('#nx'); nx.onclick = next; nx.focus({ preventScroll: true })
        }
      })
    }
    ui.combo(0); next()
  }
}
