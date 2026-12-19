// Pitchword · _sys/palette – Command Palette: Befehle tippen oder antippen (/game start, /stats, /theme …)
// Öffnen: ⌘-Knopf in der Command-Bar, nach oben wischen auf der Leiste, ⌘K / Strg+K oder „/“ auf einer Tastatur.
import { S, save } from '../lib/store.js'
import { haptic, speak } from '../lib/feedback.js'
import { shownGames, unlocked } from '../_arcade/registry.js'
import { E, toast } from '../lib/dom.js'
import { show, play, applyLook } from '../app.js'
import { STYLES, ICONS, setStyle, setIcon } from './looks.js'

function commands () {
  const s = S(), games = shownGames().filter(g => g.built && unlocked(g))
  const toggle = (key, label) => ({ cmd: `/${key}`, label: `${label} ${s.prefs[key] ? 'aus' : 'an'}`, run: () => { s.prefs[key] = !s.prefs[key]; save(); applyLook(); toast(`${label} ${s.prefs[key] ? 'an' : 'aus'}`) } })
  return [
    { cmd: '/home', label: 'Dashboard', run: () => show('home') },
    { cmd: '/standup', label: 'Daily Standup starten', run: () => play('pitch-duel', { mode: 'standup' }) },
    { cmd: '/review', label: 'Review Queue starten', run: () => play('pitch-duel', { mode: 'review' }) },
    ...games.map(g => ({ cmd: `/game start ${g.id}`, label: `${g.name} starten`, run: () => play(g.id) })),
    { cmd: '/games', label: 'Alle Spiele', run: () => show('games') },
    { cmd: '/stats', label: 'Portfolio und Aktivität', run: () => show('portfolio') },
    { cmd: '/settings', label: 'Optionen', run: () => show('options') },
    { cmd: '/word', label: 'Begriff des Tages anhören', run: () => { const w = document.querySelector('#wotdEn')?.textContent; if (w && w !== '…') speak(w); else show('home') } },
    { cmd: '/theme dark', label: 'Erscheinungsbild dunkel', run: () => { s.prefs.theme = 'dark'; save(); applyLook() } },
    { cmd: '/theme light', label: 'Erscheinungsbild hell', run: () => { s.prefs.theme = 'light'; save(); applyLook() } },
    { cmd: '/theme auto', label: 'Erscheinungsbild wie iPhone', run: () => { s.prefs.theme = 'auto'; save(); applyLook() } },
    ...STYLES.map(st => ({ cmd: `/style ${st.id}`, label: `Stil ${st.name}`, run: () => { setStyle(st.id); applyLook(); toast(`Stil: ${st.name}`) } })),
    ...ICONS.map(ic => ({ cmd: `/icon ${ic.id}`, label: `App-Symbol ${ic.name}`, run: () => setIcon(ic.id) })),
    toggle('sound', 'Antworttöne'), toggle('haptic', 'Haptik'), toggle('voice', 'Vorlesen'), toggle('motion', 'Bewegung')
  ]
}

// Treffer: alle Wörter der Eingabe kommen in Befehl oder Beschreibung vor (Reihenfolge egal, „/“ optional)
function filter (list, q) {
  const words = q.toLowerCase().replace(/^\//, '').split(/\s+/).filter(Boolean)
  if (!words.length) return list
  return list.filter(c => { const h = (c.cmd + ' ' + c.label).toLowerCase(); return words.every(w => h.includes(w)) })
}

let open = false
export function openPalette () {
  if (open || document.body.classList.contains('focus')) return
  open = true; haptic('tap')
  const all = commands()
  const d = document.createElement('dialog'); d.className = 'palette'; d.setAttribute('aria-label', 'Befehle')
  d.innerHTML = `<div class="box"><label class="in"><b aria-hidden="true">›</b><input type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="/game start, /stats, /theme …" aria-label="Befehl eingeben" role="combobox" aria-expanded="true" aria-controls="pcList"><kbd>esc</kbd></label>
   <ul id="pcList" role="listbox"></ul><div class="foot"><span>↑↓ wählen · ↵ ausführen</span><span>⌘K</span></div></div>`
  document.body.append(d)
  const input = d.querySelector('input'), ul = d.querySelector('ul')
  let items = all, sel = 0
  const render = () => {
    ul.innerHTML = items.length ? items.map((c, i) => `<li><button role="option" id="pc${i}" data-i="${i}" aria-selected="${i === sel}"><code>${E(c.cmd)}</code><small>${E(c.label)}</small></button></li>`).join('') : '<li class="empty">Kein Befehl gefunden</li>'
    input.setAttribute('aria-activedescendant', items.length ? 'pc' + sel : '')
    ul.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }
  const close = () => { if (!open) return; open = false; if (d.open) d.close(); d.remove() }
  const run = i => { const c = items[i]; if (!c) return; close(); haptic('ok'); c.run() }
  input.addEventListener('input', () => { items = filter(all, input.value); sel = 0; render() })
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); render() }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); render() }
    else if (e.key === 'Enter') { e.preventDefault(); run(sel) }
    else if (e.key === 'Escape') { e.preventDefault(); close() }
  })
  ul.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) run(+b.dataset.i) })
  d.addEventListener('click', e => { if (e.target === d) close() })
  d.addEventListener('cancel', close)
  // Safari/Chromium schließen modale Dialoge bei wiederholtem Esc auch ohne cancel-Ereignis: dann trotzdem aufräumen
  d.addEventListener('close', close)
  render(); d.showModal(); input.focus()
}
export const paletteOpen = () => open
// für Tests und Deep Links: Befehl direkt ausführen
export function runCommand (text) { const c = filter(commands(), text)[0]; if (c) c.run(); return !!c }
