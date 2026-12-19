// Pitch Duel – zwei Bedeutungen, eine stimmt. Antippen oder die Karte zur richtigen Seite wischen.
// Wird auch für Daily Standup und Review Queue genutzt.
import { distractors, shuffle, tally } from '../lib/srs.js'
import { S } from '../lib/store.js'
import { speak } from '../lib/feedback.js'
import { E } from '../lib/dom.js'

let alive = false
export default {
  stop () { alive = false },
  run (round, ui) {
    alive = true
    const queue = [...round.cards], retried = new Set()
    let idx = 0, total = queue.length
    const next = () => {
      if (!alive) return
      if (idx >= queue.length) { alive = false; return round.end() }
      ui.progress(idx / total, `Karte ${idx + 1} von ${queue.length}`)
      ask(queue[idx])
    }
    function ask (c) {
      const d = round.dir(c)
      const wrong = distractors(round.deck, c, 1, d.field)[0]
      const opts = shuffle([c, wrong].filter(Boolean))
      const t0 = performance.now()
      ui.stage.innerHTML = `<div class="glass qcard" id="qc"><span class="lang">${d.qLang === 'en' ? 'Englisch → Deutsch' : 'Deutsch → Englisch'}</span>${tally(c.id)}
        <h1 lang="${d.qLang}">${E(d.q)}</h1>${d.qLang === 'en' ? ui.speakBtn(c.en) : ''}<span class="hint">Antippen oder Karte zur Seite wischen</span></div>
        <div class="opts duel">${opts.map((o, i) => `<button class="opt" data-i="${i}" lang="${d.aLang}">${E(o[d.field])}</button>`).join('')}</div><div id="after"></div>`
      if (d.qLang === 'en' && S().prefs.voice) speak(c.en)
      const btns = [...ui.stage.querySelectorAll('.opt')], card = ui.stage.querySelector('#qc')
      let done = false
      const choose = i => {
        if (done) return; done = true
        const ok = opts[i] === c, res = round.answer(c, ok, performance.now() - t0)
        btns.forEach((b, j) => { b.disabled = true; if (opts[j] === c) b.classList.add('ok'); else if (j === i) b.classList.add('bad'); else b.classList.add('dim') })
        card.style.transform = ''
        ui.combo(round.combo); ui.gain(res.gain, ok ? btns[i] : null)
        ui.say(ok ? 'Richtig' : `Falsch. Richtig ist: ${c[d.field]}`)
        if (!ok && round.prefs.retry && !retried.has(c.id)) { retried.add(c.id); queue.push(c); total++ }
        idx++
        const after = ui.stage.querySelector('#after')
        if (ok && round.prefs.auto) { setTimeout(next, 650); return }
        after.innerHTML = `<div class="glass explain"><b lang="en">${E(c.en)}</b>${E(c.de)}<i lang="en">${E(c.ex)}</i></div><button class="btn primary full" id="nx" style="margin-top:10px">${idx >= queue.length ? 'Ergebnis' : 'Weiter'}</button>`
        const nx = ui.stage.querySelector('#nx'); nx.onclick = next; nx.focus({ preventScroll: true })
      }
      btns.forEach((b, i) => { b.onclick = () => choose(i) })
      // Wischen: Karte folgt dem Finger, ab 80 px gilt die Seite als gewählt (links = Option 1, rechts = Option 2)
      let x0 = null, dx = 0
      card.addEventListener('pointerdown', e => { if (done) return; x0 = e.clientX; dx = 0; card.setPointerCapture(e.pointerId); card.style.transition = 'none' })
      card.addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; card.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)` })
      const up = () => { if (x0 === null) return; x0 = null; card.style.transition = ''; if (Math.abs(dx) > 80) choose(dx < 0 ? 0 : 1); else card.style.transform = '' }
      card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up)
    }
    ui.combo(0); next()
  }
}
