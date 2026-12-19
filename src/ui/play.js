// Pitchword – Spielrahmen (Fokusmodus), Ergebnisseite und Funding-Zeremonie
import { S, save, today } from '../core/store.js'
import { pick } from '../core/srs.js'
import { money, stages, stageIndex } from '../core/valuation.js'
import { speak, haptic } from '../core/feedback.js'
import { loadDeck } from '../content/categories.js'
import { gameById, loadGame, perkLabel } from '../games/registry.js'
import { createRound, medalName } from '../games/_engine.js'
import { E, icon, toast, sheet } from './dom.js'
import { show, play } from '../app.js'

const medalIcon = m => ['📄', '🥉', '🥈', '🥇'][m] || '📄'

export async function startGame (main, gameId, opts = {}) {
  const meta = gameById(gameId)
  let deck, mod
  try { [deck, mod] = await Promise.all([loadDeck(), loadGame(gameId)]) } catch { document.body.classList.remove('focus'); toast('Spiel konnte nicht geladen werden. Bitte nochmal versuchen.'); return show('home') }
  const s = S(), len = s.prefs.len
  let cards, title = meta.name, boost = 1
  if (opts.mode === 'review') { cards = pick(deck, 20, { onlyDue: true }); title = 'Review Queue'; if (!cards.length) { document.body.classList.remove('focus'); toast('Gerade ist nichts fällig.'); return show('home') } }
  else if (opts.mode === 'standup') { cards = pick(deck, 5); title = 'Daily Standup'; boost = s.standup === today() ? 1 : 2 }
  else cards = mod.pickCards ? mod.pickCards(deck, len) : pick(deck, len)
  const game = { ...meta, medal: mod.medal }
  const round = createRound({
    game, deck, cards, boost, title,
    onEnd: summary => {
      if (opts.mode === 'standup') { S().standup = today(); save() }
      result(main, summary, () => play(gameId, opts))
    }
  })
  main.innerHTML = `<div class="hud">
   <button class="x" data-quit aria-label="Runde beenden">${icon('close')}</button>
   <div class="t"><b>${E(title)}${boost > 1 ? ' · 2× Valuation' : ''}</b><div class="bar" aria-hidden="true"><i style="width:0%"></i></div></div>
   <span class="timer num" hidden></span>
   <span class="combo num" aria-live="polite">×1</span>
  </div><div class="stage"></div><div class="sr" aria-live="assertive" id="say"></div>`
  const stage = main.querySelector('.stage'), bar = main.querySelector('.hud .bar i'), comboEl = main.querySelector('.combo'), timerEl = main.querySelector('.timer'), say = main.querySelector('#say')
  const ui = {
    stage,
    progress (f) { bar.style.width = Math.round(Math.min(1, Math.max(0, f)) * 100) + '%' },
    combo (n) {
      comboEl.textContent = n >= 3 ? `🔥 ${n}` : `×${n || 1}`
      comboEl.classList.toggle('hot', n >= 3)
      comboEl.classList.remove('pop'); void comboEl.offsetWidth; if (n >= 3) comboEl.classList.add('pop')
    },
    timer (sec) { timerEl.hidden = false; timerEl.textContent = sec + ' s'; timerEl.classList.toggle('low', sec <= 10) },
    say (text) { say.textContent = text },
    gain (v) {
      if (!v) return
      const el = document.createElement('div'); el.className = 'gainFly num'; el.textContent = '+' + money(v); el.setAttribute('aria-hidden', 'true')
      document.body.append(el); setTimeout(() => el.remove(), 950)
    },
    speakBtn: (text) => `<button class="spk" data-say="${E(text)}" aria-label="Aussprache anhören">${icon('sound')}</button>`
  }
  stage.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) speak(b.dataset.say) })
  main.querySelector('[data-quit]').onclick = async () => {
    if (round.answered === 0) { round.ended = true; mod.stop?.(); return show('home') }
    const ok = await sheet({ title: 'Runde beenden?', html: '<p>Bisherige Antworten zählen für dein Lernsystem und deine Valuation.</p>', buttons: [{ label: 'Weiterspielen', value: false }, { label: 'Beenden', primary: true, value: true }] })
    if (ok) { mod.stop?.(); round.end() }
  }
  mod.run(round, ui)
}

function result (main, { round: r, medal, isRecord, trophies }, again) {
  document.body.classList.add('focus')
  const s = S(), st = stages[stageIndex()]
  const acc = r.answered ? Math.round(r.correct / r.answered * 100) : 0
  main.innerHTML = `<section class="result">
   <div class="medalBig" aria-hidden="true">${medalIcon(medal)}</div>
   <h1>${medal ? medalName(medal) : 'Runde beendet'}${isRecord && r.score ? ' · Rekord!' : ''}</h1>
   <p class="muted">${E(r.title)} · ${r.correct} von ${r.answered} richtig</p>
   <div class="glass stats"><div><b class="num">${r.score}</b><small>Punkte</small></div><div><b class="num">+${money(r.gained)}</b><small>Valuation</small></div><div><b class="num">${acc} %</b><small>Treffer</small></div></div>
   <p class="muted num">Unternehmenswert jetzt ${money(s.valuation)} · ${E(st.name)}</p>
   ${r.missed.length ? `<div class="glass missList"><ul>${r.missed.map(c => `<li><b lang="en">${E(c.en)}</b> – ${E(c.de)}</li>`).join('')}</ul></div>` : ''}
   <div class="btnRow" style="width:100%"><button class="btn full" data-home>Home</button><button class="btn primary full" data-again>Nochmal</button></div>
  </section>`
  main.querySelector('[data-home]').onclick = () => show('home')
  main.querySelector('[data-again]').onclick = again
  main.querySelector('[data-again]').focus({ preventScroll: true })
  window.scrollTo(0, 0)
  if (r.stageUp) setTimeout(() => ceremony(r.stageUp), 350)
  else if (trophies.length) toast('Neue Trophäe im Portfolio!')
}

function ceremony (st) {
  haptic('stage')
  const ipo = st.id === 'ipo'
  sheet({
    title: ipo ? 'Ding ding ding! Du bist an der Börse.' : `Funding-Runde: ${st.name}`,
    cls: 'ceremony',
    html: `<div class="cereArt" aria-hidden="true"><img src="src/img/pw-founder.webp" alt="" width="285" height="640"><span class="badge">${ipo ? '🔔' : st.id === 'unicorn' ? '🦄' : '🏆'}</span><img src="src/img/pw-robot.webp" alt="" width="288" height="640"></div><p>Dein Unternehmen ist jetzt <b>${money(st.min)}</b> wert.${perkLabel(st) ? ` Neu freigeschaltet: <b>${E(perkLabel(st))}</b>.` : ''}</p>`,
    buttons: [{ label: ipo ? 'Glocke läuten' : 'Weiter bauen', primary: true }]
  })
}
