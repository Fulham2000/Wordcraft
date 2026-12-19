// Pitchword · _analytics/portfolio – Unternehmenswert, Aktivität, Funding-Runden, Trophäen, Kategorien
import { S, today, shiftDay, uptime } from '../lib/store.js'
import { stages, stageIndex, money, trophies } from '../lib/valuation.js'
import { isLearned } from '../lib/srs.js'
import { perkLabel } from '../_arcade/registry.js'
import { categories, loadDeck, deckNow } from '../content/categories.js'
import { E } from '../lib/dom.js'

export async function portfolio (main) {
  const s = S(), i = stageIndex(), acc = s.answered ? Math.round(s.correct / s.answered * 100) : 0
  main.innerHTML = `<h1 class="pageTitle">Portfolio</h1>
  <section class="glass chart" aria-label="Unternehmenswert der letzten 30 Tage"><div class="funding" style="padding:0;margin:0"><span class="kick">Unternehmenswert</span><div class="row"><strong class="num">${money(s.valuation)}</strong><small>${E(stages[i].name)}</small></div></div>${chart()}</section>
  <div class="glass stats" style="margin-top:12px"><div><b class="num" id="learned">–</b><small>Gelernt</small></div><div><b class="num">${acc} %</b><small>Treffer</small></div><div><b class="num">${uptime()}</b><small>Uptime</small></div></div>
  <h2 class="section">Funding-Runden</h2>
  <ol class="glass list ladder">${stages.map((st, k) => `<li class="${k < i ? 'done' : k === i ? 'now' : ''}"><span class="st" aria-hidden="true">${k < i ? '✓' : k + 1}</span><span class="lbl"><b>${E(st.name)}</b><small>${money(st.min)}${perkLabel(st) ? ' · ' + E(perkLabel(st)) : ''}</small></span>${k === i ? '<small class="muted">jetzt</small>' : ''}</li>`).join('')}</ol>
  <h2 class="section">Trophäen</h2>
  <div class="trophies">${trophies.map(t => { const has = s.trophies.includes(t.id); return `<div class="glass trophy ${has ? '' : 'off'}" aria-label="${E(t.name)}: ${E(t.text)}${has ? '' : ' (noch nicht erreicht)'}"><span aria-hidden="true">${t.icon}</span><b>${E(t.name)}</b></div>` }).join('')}</div>
  <h2 class="section">Kategorien</h2>
  <div class="glass list" id="cats">${categories.map(c => `<div><span aria-hidden="true" style="font-size:1.3rem">${c.icon}</span><span class="lbl"><b>${E(c.name)}</b><small class="num" data-cat="${c.id}">…</small></span></div>`).join('')}</div>`
  const deck = deckNow() || await loadDeck().catch(() => null)
  if (!deck || !main.isConnected) return
  const learned = deck.filter(c => isLearned(c.id)).length
  const el = main.querySelector('#learned'); if (el) el.textContent = learned
  for (const c of categories) {
    const cards = deck.filter(x => x.cat === c.id), l = cards.filter(x => isLearned(x.id)).length
    const t = main.querySelector(`[data-cat="${c.id}"]`); if (t) t.textContent = `${l} von ${cards.length} Karten gelernt`
  }
}

// Kurve des Unternehmenswerts der letzten 30 Tage (SVG)
function chart () {
  const s = S(), pts = []
  let last = 0
  const firstDay = Object.keys(s.days).sort()[0]
  for (let k = 29; k >= 0; k--) {
    const d = shiftDay(today(), -k)
    if (s.days[d]) last = s.days[d].val; else if (firstDay && d < firstDay) last = 0
    pts.push(last)
  }
  pts[29] = s.valuation
  const max = Math.max(...pts, 1), W = 300, Hh = 110
  const xy = pts.map((v, k) => [k / 29 * W, Hh - (v / max) * (Hh - 10) - 4])
  const line = xy.map((p, k) => (k ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')
  return `<svg viewBox="0 0 ${W} ${Hh + 6}" preserveAspectRatio="none" role="img" aria-label="Verlauf: heute ${money(s.valuation)}">
   <defs><linearGradient id="cg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--cyan)" stop-opacity=".35"/><stop offset="1" stop-color="var(--cyan)" stop-opacity="0"/></linearGradient></defs>
   <path d="${line} L${W} ${Hh + 6} L0 ${Hh + 6} Z" fill="url(#cg)"/><path d="${line}" fill="none" stroke="var(--cyan)" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg>`
}
