// Pitchword – Spielrahmen (Fokusmodus), Ergebnisseite und Funding-Zeremonie
import { S, save, today, shiftDay, weekKey, uptime } from '../lib/store.js'
import { pick, learned, hesitant, card } from '../lib/srs.js'
import { money, stages, stageIndex, trophies, examReady, passExam, award } from '../lib/valuation.js'
import { daily, dailyNext, dailyDone, STEPS } from '../lib/daily.js'
import { rulesFor } from './flow.js'
import { speak, haptic } from '../lib/feedback.js'
import { loadDeck } from '../content/categories.js'
import { gameById, loadGame, perkLabel, gameOfDay } from './registry.js'
import { createRound, medalName } from './engine.js'
import { E, icon, toast, sheet, particles, pulse } from '../lib/dom.js'
import { show, play } from '../app.js'

const medalIcon = m => ['📄', '🥉', '🥈', '🥇'][m] || '📄'

// Runden ohne eigene Kachel: laufen im Quiz mit drei Antworten
const SPECIAL = {
  exam: { id: 'exam', name: 'Abschlussrunde' },
  boss: { id: 'boss', name: 'Wochen-Boss: Due Diligence' },
  bonus: { id: 'bonus', name: 'Bonusfrage' },
  fix: { id: 'fix', name: 'Fehler wiederholen' }
}
export const PASS = 8 // richtige Antworten von 10 in Abschlussrunde und Wochen-Boss

// Tagesauftrag: Schritt n starten
export function startDaily (n) {
  if (n === 0) return play('pitch-duel', { mode: 'review', daily: 0 })
  if (n === 1) return play(gameOfDay().id, { daily: 1 })
  return play('quiz', { mode: 'bonus', daily: 2 })
}

export async function startGame (main, gameId, opts = {}) {
  const special = SPECIAL[opts.mode]
  const meta = special || gameById(gameId)
  let deck, mod
  try { [deck, mod] = await Promise.all([loadDeck(), loadGame(special ? 'quiz' : gameId)]) } catch { document.body.classList.remove('focus'); toast('Spiel konnte nicht geladen werden. Bitte nochmal versuchen.'); return show('home') }
  const s = S(), len = s.prefs.len
  let cards, title = meta.name, boost = 1
  const inDaily = Number.isInteger(opts.daily)
  if (opts.mode === 'review') {
    cards = pick(deck, inDaily ? 10 : 20, { onlyDue: true }); title = 'Review Queue'
    if (!cards.length && inDaily) { cards = pick(deck, 5); title = 'Warm-up' } // nichts fällig: fünf Karten zum Aufwärmen
    if (!cards.length) { document.body.classList.remove('focus'); toast('Gerade ist nichts fällig.'); return show('home') }
  } else if (opts.mode === 'standup') { cards = pick(deck, 5); title = 'Warm-up' }
  else if (opts.mode === 'exam') {
    if (!examReady()) { document.body.classList.remove('focus'); return show('home') }
    cards = learned(deck, 10); title = `Abschlussrunde · ${stages[Math.min(stages.length - 1, stageIndex() + 1)].name}`
  } else if (opts.mode === 'boss') { cards = hesitant(deck, 10); if (cards.length < 10) cards = [] }
  else if (opts.mode === 'bonus') { cards = pick(deck, 12).sort((a, b) => String(b.level).localeCompare(String(a.level))).slice(0, 1); boost = 5 }
  else if (opts.mode === 'fix') { cards = deck.filter(c => (opts.cards || []).includes(c.id)) }
  else cards = mod.pickCards ? mod.pickCards(deck, len) : pick(deck, len)
  if (!cards.length) { document.body.classList.remove('focus'); toast('Dafür gibt es gerade keine Karten.'); return show('home') }
  // Tagesauftrag: doppelte Valuation, solange der Schritt heute noch offen ist
  if (inDaily && !daily().done[opts.daily] && boost === 1) boost = 2
  if (inDaily) title = `${STEPS[opts.daily]} · Schritt ${opts.daily + 1}/3`
  const game = { ...meta, medal: mod.medal }
  const round = createRound({
    game, deck, cards, boost, title,
    onEnd: summary => {
      if (inDaily) dailyDone(opts.daily)
      const r = summary.round
      if (opts.mode === 'exam') summary.exam = { pass: r.correct >= PASS, st: r.correct >= PASS ? passExam() : null }
      if (opts.mode === 'boss') {
        const win = r.correct >= PASS; summary.boss = { win }
        if (win) {
          S().boss = weekKey(today()); if (award('boss')) summary.trophies.push('boss')
          // Sieg: die Boss-Karten steigen im Lernsystem eine Stufe
          for (const c of r.cards) { const k = card(c.id); k.level = Math.min(5, k.level + 1) }
          save()
        }
      }
      result(main, summary, () => play(gameId, opts), opts)
    }
  })
  round.rules = rulesFor(opts.mode); round.hard = !!opts.hard
  main.innerHTML = `<div class="hud">
   <button class="x" data-quit aria-label="Runde beenden">${icon('close')}</button>
   <div class="t"><b>${E(title)}${boost > 1 ? ` · ${boost}× Valuation` : ''}</b><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Fortschritt"><i style="width:0%"></i></div><small class="cnt mono"></small></div>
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
    // Bauchgefühl in Tempo-Spielen: kurze Flamme an der Kombo-Anzeige
    flame () { comboEl.classList.remove('flame'); void comboEl.offsetWidth; comboEl.classList.add('flame') },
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

function result (main, { round: r, medal, isRecord, trophies: newTrophies, exam, boss }, again, opts = {}) {
  const trophiesNew = newTrophies
  document.body.classList.add('focus')
  const s = S(), st = stages[stageIndex()]
  const acc = r.answered ? Math.round(r.correct / r.answered * 100) : 0
  const inDaily = Number.isInteger(opts.daily), dn = inDaily ? dailyNext() : -1
  const fixable = r.missed.filter(c => r.deck.includes(c)).map(c => c.id)
  const tk = shiftDay(today(), 1), tomorrow = Object.values(s.cards).filter(c => c.due === tk).length
  // Der nächste sinnvolle Schritt ergibt sich aus dem Ergebnis
  const next = inDaily && dn > -1 ? { label: `Weiter: Schritt ${dn + 1} · ${STEPS[dn]}`, go: () => startDaily(dn) }
    : examReady() ? { label: `Abschlussrunde für ${stages[stageIndex() + 1].name}`, go: () => play('quiz', { mode: 'exam' }) }
      : fixable.length && opts.mode !== 'fix' && !exam && !boss ? { label: `${fixable.length} Fehler wiederholen`, go: () => play('quiz', { mode: 'fix', cards: fixable }) }
        : medal === 3 && !opts.hard && !opts.mode && ['pitch-duel', 'speed-run'].includes(r.game.id) ? { label: 'Nächste Stufe: schwerer', go: () => play(r.game.id, { hard: true }) } : null
  const head = exam ? (exam.pass ? `Bestanden: ${exam.st?.name || ''}` : `Noch nicht: ${r.correct} von ${r.cards.length}`)
    : boss ? (boss.win ? 'Boss besiegt' : `Der Boss steht noch: ${r.correct} von ${r.cards.length}`)
      : `${medal ? medalName(medal) : 'Runde beendet'}${isRecord && r.score ? ' · Rekord!' : ''}`
  const note = exam && !exam.pass ? `${PASS} von ${r.cards.length} müssen sitzen. Übe weiter und versuch es noch einmal.`
    : boss ? (boss.win ? 'Die zehn Karten steigen im Lernsystem eine Stufe.' : `${PASS} von ${r.cards.length} müssen sitzen. Bis Sonntagabend kannst du es wieder versuchen.`) : ''
  const once = !!(exam?.pass || boss?.win || opts.mode === 'bonus') // bestanden, besiegt oder Bonusfrage: nicht wiederholbar
  const extras = [r.instinct ? `🔥 ${r.instinct} Instinkt-Treffer` : '', r.fixed ? `${r.fixed} Fehler im zweiten Anlauf gelöst` : '', r.final && r.final.ok !== null ? `Finale ${r.final.ok ? '+' : '−'}${r.final.amount} Punkte` : ''].filter(Boolean)
  main.innerHTML = `<section class="result">
   ${inDaily && dn === -1 ? `<p class="dailyDone">✅ Tagesauftrag erledigt · Serie ${uptime()} ${uptime() === 1 ? 'Tag' : 'Tage'}</p>` : ''}
   <div class="medalBig" aria-hidden="true">${exam ? (exam.pass ? '🎓' : '📄') : boss ? (boss.win ? '🕵️' : '📄') : medalIcon(medal)}</div>
   <h1>${E(head)}</h1>
   <p class="muted">${E(r.title)} · ${r.correct} von ${r.answered} richtig</p>${note ? `<p class="muted">${E(note)}</p>` : ''}
   <div class="glass stats"><div><b class="num">${r.score}</b><small>Punkte</small></div><div><b class="num">+${money(r.gained)}</b><small>Valuation</small></div><div><b class="num">${acc} %</b><small>Treffer</small></div></div>
   <p class="muted num">Unternehmenswert jetzt ${money(s.valuation)} · ${E(st.name)}</p>
   ${r.missed.length ? `<div class="glass missList"><ul>${r.missed.map(c => `<li><b lang="en">${E(c.en)}</b> – ${E(c.de)}</li>`).join('')}</ul></div>` : ''}
   ${extras.length ? `<p class="extras">${extras.map(E).join(' · ')}</p>` : ''}
   ${tomorrow ? `<p class="muted tomorrow">Morgen fällig: <b class="num">${tomorrow}</b> ${tomorrow === 1 ? 'Karte' : 'Karten'}. Nach einem Tag wiederholt bleibt am meisten hängen.</p>` : ''}
   ${next ? `<button class="btn primary full" data-next>${E(next.label)}</button>` : ''}
   <div class="btnRow" style="width:100%"><button class="btn ${once && !next ? 'primary' : ''} full" data-home>Home</button>${once ? '' : `<button class="btn ${next ? '' : 'primary'} full" data-again>Nochmal</button>`}</div>
  </section>`
  main.querySelector('[data-home]').onclick = () => show('home')
  if (!once) main.querySelector('[data-again]').onclick = again
  if (next) main.querySelector('[data-next]').onclick = next.go
  main.querySelector(next ? '[data-next]' : once ? '[data-home]' : '[data-again]').focus({ preventScroll: true })
  window.scrollTo(0, 0)
  if (exam?.pass && exam.st) setTimeout(() => ceremony(exam.st), 350)
  else if (r.stageUp) setTimeout(() => ceremony(r.stageUp), 350)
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
