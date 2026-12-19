// Pitchword – Einstieg: Look, Kopfzeile, Tab-Leiste und Seitenwechsel
import { S, save, uptime, migrateCards, dropLegacy } from './lib/store.js'
import { money, checkDaily } from './lib/valuation.js'
import { icon, E, toast } from './lib/dom.js'
import { haptic } from './lib/feedback.js'
import { loadDeck } from './content/categories.js'

export const app = { page: 'home' }
const main = document.querySelector('main'), top = document.querySelector('.top'), nav = document.querySelector('nav.tabs')

export function applyLook () {
  const p = S().prefs, root = document.documentElement
  root.dataset.theme = p.theme
  root.dataset.motion = p.motion ? 'on' : 'off'
  root.dataset.style = p.style
  const dark = p.theme === 'dark' || (p.theme === 'auto' && !matchMedia('(prefers-color-scheme: light)').matches)
  root.dataset.mode = dark ? 'dark' : 'light'
  // Statusleiste in der Hintergrundfarbe des Stils
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim() || (dark ? '#0A0A0A' : '#FAFAFA'))
}

export function renderTop () {
  const s = S(), up = uptime()
  top.innerHTML = `<span class="brand">Pitch<i>word</i></span>
  <button class="pill" data-go="portfolio" aria-label="Unternehmenswert ${E(money(s.valuation))}, zum Portfolio"><span class="dot" aria-hidden="true"></span><span class="num">${money(s.valuation)}</span></button>
  <button class="pill uptime" data-go="portfolio" aria-label="Uptime ${up} ${up === 1 ? 'Tag' : 'Tage'}"><span aria-hidden="true">🔥</span><b class="num">${up}</b></button>`
}

const tabs = [['home', 'Home'], ['games', 'Spiele'], ['portfolio', 'Portfolio'], ['options', 'Optionen']]
function renderNav () {
  nav.innerHTML = tabs.map(([id, label]) => `<button data-go="${id}" ${app.page === id ? 'aria-current="page"' : ''}>${icon(id)}<span>${label}</span></button>`).join('') +
    `<button class="cmd" data-palette aria-label="Befehle öffnen (⌘K)" title="Befehle (⌘K)">${icon('command')}</button>`
}

const pages = {
  home: () => import('./_core/dashboard.js').then(m => m.home(main)),
  games: () => import('./_arcade/library.js').then(m => m.gamesPage(main)),
  portfolio: () => import('./_analytics/portfolio.js').then(m => m.portfolio(main)),
  options: () => import('./_sys/settings.js').then(m => m.options(main))
}

export async function show (page = 'home') {
  if (!pages[page]) page = 'home'
  app.page = page
  document.body.classList.remove('focus')
  nav.classList.remove('compact')
  renderTop(); renderNav()
  main.style.animation = 'none'; void main.offsetWidth; main.style.animation = ''
  await pages[page]()
  window.scrollTo(0, 0)
}

// Spielstart im Fokusmodus (ohne Kopf und Tab-Leiste)
export async function play (gameId, opts = {}) {
  document.body.classList.add('focus')
  try { const { startGame } = await import('./_arcade/play.js'); await startGame(main, gameId, opts) }
  catch (e) { console.warn(e); toast('Spiel konnte nicht geladen werden. Bitte nochmal versuchen.'); show('home') }
}

let swallowClick = false
document.addEventListener('click', e => {
  if (swallowClick) { swallowClick = false; if (e.target.closest('nav.tabs')) return }
  if (e.target.closest('[data-palette]')) return palette()
  const b = e.target.closest('[data-go]'); if (!b) return
  show(b.dataset.go)
})

// Command Palette: ⌘K / Strg+K oder „/“ (Hardware-Tastatur), nach oben wischen auf der Command-Bar
const palette = () => import('./_sys/palette.js').then(m => m.openPalette())
document.addEventListener('keydown', e => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')
  if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing && !document.querySelector('dialog[open]'))) { e.preventDefault(); palette() }
})
// Zurückwischen vom linken Rand: beendet die Runde (mit Rückfrage) oder führt von der Ergebnisseite nach Hause
let edge = null
document.addEventListener('touchstart', e => { const t = e.touches[0]; edge = e.touches.length === 1 && t.clientX < 24 && !document.querySelector('dialog[open]') ? { x: t.clientX, y: t.clientY, t: e.timeStamp } : null }, { passive: true })
document.addEventListener('touchend', e => {
  if (!edge) return
  const t = e.changedTouches[0], dx = t.clientX - edge.x, dy = Math.abs(t.clientY - edge.y), fast = dx / Math.max(1, e.timeStamp - edge.t) > 0.5
  edge = null
  if (dx < 60 || dy > dx * 0.6 || (dx < innerWidth * 0.3 && !fast)) return
  const b = document.querySelector('main [data-quit], main [data-home]'); if (b) { haptic('tap'); b.click() }
}, { passive: true })
document.addEventListener('touchcancel', () => { edge = null }, { passive: true })
let swipeY = null
nav.addEventListener('pointerdown', e => { swipeY = e.clientY }, { passive: true })
nav.addEventListener('pointerup', e => { if (swipeY !== null && swipeY - e.clientY > 36) { swallowClick = true; setTimeout(() => { swallowClick = false }, 400); palette() } swipeY = null }, { passive: true })
nav.addEventListener('pointercancel', () => { swipeY = null }, { passive: true })

// Command-Bar verkleinert sich beim Scrollen nach unten und wächst beim Hochscrollen (rAF-gedrosselt)
let lastY = 0, ticking = false
addEventListener('scroll', () => {
  if (ticking) return; ticking = true
  requestAnimationFrame(() => {
    const y = scrollY, down = y > lastY + 4, up = y < lastY - 4
    if (down && y > 60) nav.classList.add('compact'); else if (up || y < 20) nav.classList.remove('compact')
    lastY = y; ticking = false
  })
}, { passive: true })
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', applyLook)

applyLook()
checkDaily()
show('home')
// Wortlisten im Hintergrund laden; Lernstand der Vorgängerversion einmalig zuordnen
const idle = window.requestIdleCallback || (f => setTimeout(f, 300))
idle(() => loadDeck().then(deck => { if (migrateCards(deck)) save(); dropLegacy() }).catch(() => {}))
if ('serviceWorker' in navigator && !window.Capacitor?.isNativePlatform?.() && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {})
