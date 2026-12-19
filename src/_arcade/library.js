// Pitchword · _arcade/library – Spiele-Übersicht mit Rekorden
import { S } from '../lib/store.js'
import { stages, stageAt } from '../lib/valuation.js'
import { haptic } from '../lib/feedback.js'
import { groups, gameById, shownGames, unlocked } from './registry.js'
import { E, toast } from '../lib/dom.js'
import { play } from '../app.js'

const medalIcon = m => ['–', '🥉', '🥈', '🥇'][m] || '–'

export function gamesPage (main) {
  const s = S()
  main.innerHTML = `<h1 class="pageTitle">Spiele</h1>` + groups.filter(gr => shownGames().some(g => g.group === gr.id)).map(gr => `<h2 class="section">${E(gr.name)} · ${E(gr.sub)}</h2>
   <div class="glass list" data-tone="${gr.tone}">${shownGames().filter(g => g.group === gr.id).map(g => {
    const rec = s.records[g.id], open = unlocked(g), st = stages[stageAt(g.unlock)]
    return `<button data-game="${g.id}"><span style="font-size:1.5rem" aria-hidden="true">${open ? g.icon : '🔒'}</span><span class="lbl"><b>${E(g.name)}</b><small>${E(g.desc)}</small><small class="num">${!open ? 'Freigeschaltet ab ' + E(st.name) : !g.built ? 'In Entwicklung' : rec ? `Rekord ${rec.best} · ${medalIcon(rec.medal)} · ${rec.plays}× gespielt` : 'Noch nicht gespielt'}</small></span></button>`
  }).join('')}</div>`).join('')
  main.onclick = e => {
    const b = e.target.closest('[data-game]'); if (!b) return
    const g = gameById(b.dataset.game)
    if (!unlocked(g)) return toast(`${g.name} schaltet sich ab ${stages[stageAt(g.unlock)].name} frei.`)
    if (!g.built) return toast(`${g.name} kommt bald.`)
    haptic('tap'); play(g.id)
  }
}
