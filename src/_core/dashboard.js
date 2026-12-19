// Pitchword – Startseite: Funding-Leiste, Daily Standup, Review Queue und alle 21 Spiele im Raster
import { S, today, weekKey, uptimeInfo } from '../lib/store.js'
import { stage, stages, stageIndex, stageAt, progress, money, examReady } from '../lib/valuation.js'
import { daily, dailyNext, STEPS } from '../lib/daily.js'
import { haptic, speak } from '../lib/feedback.js'
import { loadDeck } from '../content/categories.js'
import { groups, gameById, shownGames, perkLabel, unlocked, gameOfWeek, gameOfDay } from '../_arcade/registry.js'
import { E, toast, sheet } from '../lib/dom.js'
import { play } from '../app.js'

const medalIcon = m => ['', '🥉', '🥈', '🥇'][m] || ''



function dueNow () {
  const day = today(); let n = 0
  for (const c of Object.values(S().cards)) if (c.due && c.due <= day) n++
  return n
}
function dueTomorrowCount () {
  const t = new Date(); t.setDate(t.getDate() + 1)
  const tk = today(t); let n = 0
  for (const c of Object.values(S().cards)) if (c.due === tk) n++
  return n
}

export function home (main) {
  const s = S(), st = stage(), i = stageIndex(), next = stages[i + 1]
  const p = progress(), standupDone = s.standup === today()
  const due = dueNow(), tomorrow = dueTomorrowCount(), wotw = gameOfWeek()
  const kpi = s.days[today()]?.ok || 0
  const d = daily(), dn = dailyNext(), up = uptimeInfo(), god = gameOfDay(), exam = examReady()
  const seen = Object.keys(s.cards).filter(id => !id.startsWith('pond-') && s.cards[id].seen).length
  // Wochen-Boss: sonntags, solange er in dieser Woche nicht besiegt ist
  const boss = new Date().getDay() === 0 && s.boss !== weekKey(today()) && seen >= 10
  const stepSub = [due ? `${Math.min(due, 10)} fällige ${Math.min(due, 10) === 1 ? 'Karte' : 'Karten'}` : '5 Karten zum Aufwärmen', god.name, 'eine Frage, 5× Valuation']
  main.innerHTML = `
  <section class="glass crew" aria-label="Begriff des Tages">
   <button class="bubble" data-act="wotd" aria-live="polite"><span class="k">Begriff des Tages</span><b lang="en" id="wotdEn">…</b><small id="wotdDe"></small></button>
   <div class="duoArt" aria-hidden="true"><img class="founder" src="src/img/pw-founder.webp" alt="" width="285" height="640" decoding="async"><img class="robot" src="src/img/pw-robot.webp" alt="" width="288" height="640" decoding="async"></div>
  </section>
  <section class="glass funding" aria-label="Funding-Fortschritt">
   <div class="row"><span class="kick">Stufe ${i + 1} von ${stages.length}</span><small class="num">Daily KPI ${Math.min(kpi, s.prefs.goal)}/${s.prefs.goal}</small></div>
   <div class="row"><strong>${E(st.name)}${next ? ` <span class="muted">→ ${E(next.name)}</span>` : ''}</strong><small class="num">${next ? Math.round(p * 100) + ' %' : 'Ziel erreicht'}</small></div>
   <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p * 100)}" aria-label="Fortschritt bis ${E(next?.name || 'IPO')}"><i style="width:${Math.round(p * 100)}%"></i></div>
   <small>${!next ? 'Glückwunsch: Du bist an der Börse.' : exam ? `Genug Kapital für ${E(next.name)}. Jetzt fehlt nur die Abschlussrunde.` : `Noch <b class="num">${money(Math.max(0, next.min - s.valuation))}</b> bis ${E(next.name)}${perkLabel(next) ? ` · schaltet frei: ${E(perkLabel(next))}` : ''}`}</small>
   ${exam ? `<button class="btn primary full" data-act="exam" style="margin-top:10px">Abschlussrunde: 10 Fragen, 8 müssen sitzen</button>` : ''}
  </section>
  <section class="glass daily ${standupDone ? 'done' : ''}" data-tone="lime" aria-label="Tagesauftrag">
   <div class="row"><span class="k">Tagesauftrag · etwa 4 Minuten</span><small class="num" title="Ein verpasster Tag pro Woche wird überbrückt">🔥 ${up.run} · ${up.bridged ? 'Bridge Round benutzt' : 'Bridge Round frei'}</small></div>
   <ol class="steps">${STEPS.map((name, k) => `<li class="${d.done[k] ? 'done' : k === dn ? 'now' : ''}"><span class="st" aria-hidden="true">${d.done[k] ? '✓' : k + 1}</span><span><b>${name}</b><small>${E(stepSub[k])}</small></span><span class="sr">${d.done[k] ? 'erledigt' : k === dn ? 'als Nächstes' : 'offen'}</span></li>`).join('')}</ol>
   <button class="go" data-act="standup">${standupDone ? 'Heute erledigt · nochmal üben' : dn === 0 ? 'Los · doppelte Valuation' : `Weiter mit Schritt ${dn + 1}`}</button>
  </section>
  ${boss ? `<button class="glass big bossCard" data-tone="gold" data-act="boss"><span class="k">Wochen-Boss · nur heute</span><strong>Due Diligence</strong><small>Die zehn Karten, bei denen du am längsten zögerst. 8 müssen sitzen.</small><span class="go">Antreten</span></button>` : ''}
  <div class="duo">
   <div class="glass big" data-tone="violet" style="position:relative">
    <span class="k">Review Queue</span><strong class="num">${due ? due + ' fällig' : 'Alles erledigt'}</strong><small class="num">Morgen fällig: ${tomorrow} ${tomorrow === 1 ? 'Karte' : 'Karten'}</small>
    <button class="go" data-act="review" ${due ? '' : 'disabled'} style="${due ? '' : 'opacity:.5'}">${due ? 'Wiederholen' : 'Nichts fällig'}</button>
    <button class="info" data-act="srsInfo" aria-label="So funktioniert die Wiederholung"><span>i</span></button>
   </div>
  </div>
  ${groups.filter(gr => shownGames().some(g => g.group === gr.id)).map(gr => `<section class="group" data-tone="${gr.tone}" aria-label="${E(gr.name)}: ${E(gr.sub)}">
   <h2>${E(gr.name)} <small>${E(gr.sub)}</small></h2>
   <div class="grid">${shownGames().filter(g => g.group === gr.id).map(g => tile(g, g === wotw)).join('')}</div>
  </section>`).join('')}`
  // Begriff des Tages: täglich wechselnd, für alle gleich (nach Tagesnummer über alle Karten)
  loadDeck().then(deck => {
    const list = [...deck].sort((a, b) => a.id.localeCompare(b.id)), c = list[Math.floor(Date.parse(today()) / 864e5) % list.length]
    const en = main.querySelector('#wotdEn'), de = main.querySelector('#wotdDe')
    if (!en || !c) return
    en.textContent = c.en; de.textContent = c.de
    main.querySelector('.bubble').setAttribute('aria-label', `Begriff des Tages: ${c.en}, ${c.de}. Antippen zum Anhören`)
  }).catch(() => { const b = main.querySelector('.crew'); if (b) b.hidden = true })
  main.onclick = e => {
    const t = e.target.closest('[data-game],[data-act]'); if (!t) return
    haptic('tap')
    if (t.dataset.act === 'wotd') { const en = main.querySelector('#wotdEn').textContent; if (en && en !== '…') speak(en); return }
    if (t.dataset.act === 'standup') return dailyNext() > -1 ? import('../_arcade/play.js').then(m => m.startDaily(dailyNext())) : play('pitch-duel', { mode: 'standup' })
    if (t.dataset.act === 'exam') return play('quiz', { mode: 'exam' })
    if (t.dataset.act === 'boss') return play('quiz', { mode: 'boss' })
    if (t.dataset.act === 'review') return play('pitch-duel', { mode: 'review' })
    if (t.dataset.act === 'srsInfo') return sheet({ title: 'So funktioniert die Wiederholung', html: `<p>Jede Karte hat eine Stufe von 0 bis 5. Richtig beantwortet steigt sie, und die Karte kommt erst nach <b>1, 3, 7, 14 und 30 Tagen</b> wieder. Falsch beantwortet fällt sie auf 0 und kommt morgen wieder.</p><p>Fällige Karten erscheinen in jedem Spiel zuerst. In der Review Queue übst du nur sie.</p>`, buttons: [{ label: 'Verstanden', primary: true }] })
    const g = gameById(t.dataset.game)
    if (!unlocked(g)) { const st = stages[stageAt(g.unlock)]; return toast(`${g.name} schaltet sich ab ${st.name} frei (${money(st.min)}).`) }
    if (!g.built) return toast(`${g.name} ist in Entwicklung und kommt bald.`)
    play(g.id)
  }
}

function tile (g, isWotw) {
  const s = S(), rec = s.records[g.id], open = unlocked(g)
  const fresh = open && g.built && rec?.last !== today()
  const st = stages[stageAt(g.unlock)]
  const sub = !open ? `ab ${st.name}` : !g.built ? 'bald' : rec?.best ? `Rekord ${rec.best}` : 'Neu'
  const label = `${g.name}. ${!open ? 'Gesperrt, schaltet sich ab ' + st.name + ' frei' : !g.built ? 'In Entwicklung' : rec?.best ? 'Rekord ' + rec.best : 'Noch nicht gespielt'}${isWotw ? '. Spiel der Woche' : ''}`
  return `<button class="glass tile ${isWotw ? 'wide' : ''} ${open ? '' : 'locked'} ${open && !g.built ? 'soon' : ''}" data-game="${g.id}" aria-label="${E(label)}">
   ${isWotw ? '<span class="wotw" aria-hidden="true">Spiel der Woche</span>' : rec?.medal ? `<span class="medal" aria-hidden="true">${medalIcon(rec.medal)}</span>` : fresh ? '<span class="fresh" aria-hidden="true"></span>' : ''}
   <span class="ic" aria-hidden="true">${open ? g.icon : '🔒'}</span><b>${E(g.name)}</b><small>${E(sub)}</small></button>`
}
