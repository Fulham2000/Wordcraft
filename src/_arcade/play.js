// Pitchword – Spielrahmen (Fokusmodus), Ergebnisseite und Funding-Zeremonie
import { S, save, today } from '../lib/store.js'
import { pick } from '../lib/srs.js'
import { money, stages, stageIndex, trophies } from '../lib/valuation.js'
import { speak, haptic } from '../lib/feedback.js'
import { loadDeck } from '../content/categories.js'
import { gameById, loadGame, perkLabel } from './registry.js'
import { createRound, medalName } from './engine.js'
import { E, icon, toast, sheet, particles, pulse } from '../lib/dom.js'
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
   <div class="t"><b>${E(title)}${boost > 1 ? ' · 2× Valuation' : ''}</b><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Fortschritt"><i style="width:0%"></i></div><small class="cnt mono"></small></div>
   <span class="timer num" hidden></span>
   <span class="combo num" aria-live="polite">×1</span>
  </div><div class="stage"></div><div class="sr" aria-live="assertive" id="say"></div>`
  const stage = main.querySelector('.stage'), bar = main.querySelector('.hud .bar i'), barBox = main.querySelector('.hud .bar'), cnt = main.querySelector('.hud .cnt'), comboEl = main.querySelector('.combo'), timerEl = main.querySelector('.timer'), say = main.querySelector('#say')
  const ui = {
    stage,
    // label: sichtbarer Stand unter dem Balken, z. B. „Karte 3 von 10“ (auch für VoiceOver)
    progress (f, label) {
      const pct = Math.round(Math.min(1, Math.max(0, f)) * 100)
      bar.style.width = pct + '%'; barBox.setAttribute('aria-valuenow', pct)
      if (label !== undefined) { cnt.textContent = label; barBox.setAttribute('aria-valuetext', label) }
    },
    combo (n) {
      comboEl.textContent = n >= 3 ? `🔥 ${n}` : `×${n || 1}`
      comboEl.classList.toggle('hot', n >= 3)
      comboEl.classList.remove('pop'); void comboEl.offsetWidth; if (n >= 3) comboEl.classList.add('pop')
    },
    timer (sec) { timerEl.hidden = false; timerEl.textContent = sec + ' s'; timerEl.classList.toggle('low', sec <= 10) },
    say (text) { say.textContent = text },
    // Belohnung: Pulse am gewählten Knopf, Partikel-Stream und Betrag
    gain (v, el) {
      if (el) { pulse(el); particles(el) }
      if (!v) return
      const fly = document.createElement('div'); fly.className = 'gainFly num'; fly.textContent = '+' + money(v); fly.setAttribute('aria-hidden', 'true')
      document.body.append(fly); setTimeout(() => fly.remove(), 950)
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

function result (main, { round: r, medal, isRecord, trophies: newTrophies }, again) {
  const trophiesNew = newTrophies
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
  else if (trophiesNew.filter(id => !id.startsWith('stage-')).length) setTimeout(() => trophyReveal(trophiesNew.filter(id => !id.startsWith('stage-'))), 350)
}

// Card-Flip: Rückseite (Pitchword) dreht sich zur Vorderseite mit der neuen Stufe oder Trophäe
function flipCard (back, front) {
  return `<div class="flip" aria-hidden="true"><div class="card"><div class="face back"><b>Pitch<span style="background:linear-gradient(90deg,var(--cyan),var(--violet));-webkit-background-clip:text;background-clip:text">word</span></b><i>${E(back)}</i></div><div class="face front">${front}</div></div></div>`
}
function turn () {
  const f = document.querySelector('dialog[open] .flip'); if (!f) return
  setTimeout(() => { f.classList.add('on'); haptic('combo5') }, 420)
  setTimeout(() => particles(f.querySelector('.card'), 18), 900)
}

function ceremony (st) {
  haptic('stage')
  const ipo = st.id === 'ipo', badge = ipo ? '🔔' : st.id === 'unicorn' ? '🦄' : '🏆'
  sheet({
    title: ipo ? 'Ding ding ding! Du bist an der Börse.' : `Funding-Runde: ${st.name}`,
    cls: 'ceremony',
    html: flipCard('funding_round --next', `<span class="tag mono">stage ${stages.indexOf(st) + 1}/${stages.length}</span><div class="cereArt"><img src="src/img/pw-founder.webp" alt="" width="285" height="640"><span class="badge">${badge}</span><img src="src/img/pw-robot.webp" alt="" width="288" height="640"></div>`) +
      `<p>Dein Unternehmen ist jetzt <b class="num">${money(st.min)}</b> wert.${perkLabel(st) ? ` Neu freigeschaltet: <b>${E(perkLabel(st))}</b>.` : ''}</p>`,
    buttons: [{ label: ipo ? 'Glocke läuten' : 'Weiter bauen', primary: true }]
  })
  turn()
}

// Neue Trophäe (ohne Stufen-Trophäen, die hat die Zeremonie)
function trophyReveal (ids) {
  const t = trophies.find(x => x.id === ids[0]); if (!t) return
  haptic('combo5')
  sheet({
    title: 'Neue Trophäe', cls: 'ceremony',
    html: flipCard('badge --unlock', `<span class="tag mono">${E(t.id)}</span><div style="display:grid;justify-items:center;gap:6px"><span class="badgeBig">${t.icon}</span><b>${E(t.name)}</b></div>`) + `<p>${E(t.text)}.${ids.length > 1 ? ` Dazu ${ids.length - 1} weitere im Portfolio.` : ''}</p>`,
    buttons: [{ label: 'Weiter', primary: true }]
  })
  turn()
}
