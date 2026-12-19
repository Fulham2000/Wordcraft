// Merge Conflict – vier Paare pro Board: links die Frage, rechts die Bedeutung. Erst links, dann rechts antippen (oder umgekehrt).
// Jede Karte zählt einmal pro Runde für das Lernsystem: der erste Versuch entscheidet.
import { shuffle, pick } from '../lib/srs.js'
import { E } from '../lib/dom.js'

const PER_BOARD = 4
let alive = false
export default {
  stop () { alive = false },
  // Runden-Länge auf volle Boards runden (10 → 12 Karten)
  pickCards (deck, len) { return pick(deck, Math.max(1, Math.ceil(len / PER_BOARD)) * PER_BOARD) },
  run (round, ui) {
    alive = true
    const all = round.cards, boards = []
    for (let i = 0; i < all.length; i += PER_BOARD) boards.push(all.slice(i, i + PER_BOARD))
    const settled = new Set()
    let b = 0, matched = 0
    const board = () => {
      if (!alive) return
      if (b >= boards.length) { alive = false; return round.end() }
      const cards = boards[b], left = shuffle(cards), right = shuffle(cards)
      let sel = null // {side, card, el}
      ui.stage.innerHTML = `<p class="muted" style="text-align:center;font-size:.85rem">Board ${b + 1} von ${boards.length} · verbinde die Paare</p>
       <div class="board"><div class="col">${left.map(c => `<button class="opt" data-side="L" data-id="${c.id}" lang="${round.dir(c).qLang}">${E(round.dir(c).q)}</button>`).join('')}</div>
       <div class="col">${right.map(c => `<button class="opt" data-side="R" data-id="${c.id}" lang="${round.dir(c).aLang}">${E(round.dir(c).a)}</button>`).join('')}</div></div>`
      let open = cards.length
      ui.stage.querySelector('.board').onclick = e => {
        const el = e.target.closest('.opt'); if (!el || el.disabled) return
        const c = cards.find(x => x.id === el.dataset.id), side = el.dataset.side
        if (!sel || sel.side === side) { sel?.el.classList.remove('sel'); sel = { side, card: c, el }; el.classList.add('sel'); return }
        const a = sel, ok = a.card === c
        a.el.classList.remove('sel')
        if (ok) {
          ;[a.el, el].forEach(x => { x.classList.add('ok'); x.disabled = true; setTimeout(() => { x.classList.remove('ok'); x.classList.add('done') }, 380) })
          if (!settled.has(c.id)) { settled.add(c.id); const res = round.answer(c, true); ui.gain(res.gain, el) } else { round.combo++; round.bestCombo = Math.max(round.bestCombo, round.combo) } // schon als Fehler gewertet: nur weiterzählen
          ui.combo(round.combo); ui.say('Richtig verbunden')
          matched++; open--
          ui.progress(matched / all.length, `${matched} von ${all.length} Paaren`)
          if (!open) { b++; setTimeout(board, 520) }
        } else {
          ;[a.el, el].forEach(x => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 400) })
          // Fehler zählt für die Karte, deren Frage gewählt war
          const q = a.side === 'L' ? a.card : c
          if (!settled.has(q.id)) { settled.add(q.id); round.answer(q, false) } else { round.combo = 0 }
          ui.combo(round.combo); ui.say('Passt nicht')
        }
        sel = null
      }
    }
    ui.combo(0); ui.progress(0, `0 von ${all.length} Paaren`); board()
  }
}
