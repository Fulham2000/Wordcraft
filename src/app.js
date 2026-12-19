// Pitchword – Einstieg: Look, Kopfzeile, Tab-Leiste und Seitenwechsel
import { S, save, uptime, migrateCards, dropLegacy } from './lib/store.js'
import { money, checkDaily } from './lib/valuation.js'
import { icon, E } from './lib/dom.js'
import { loadDeck } from './content/categories.js'

export const app = { page: 'home' }
const main = document.querySelector('main'), top = document.querySelector('.top'), nav = document.querySelector('nav.tabs')

export function applyLook () {
  const p = S().prefs, root = document.documentElement
  root.dataset.theme = p.theme
  root.dataset.motion = p.motion ? 'on' : 'off'
  const dark = p.theme === 'dark' || (p.theme === 'auto' && !matchMedia('(prefers-color-scheme: light)').matches)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0B0D12' : '#F5F6F8')
}

export function renderTop () {
  const s = S(), up = uptime()
  top.innerHTML = `<span class="brand">Pitch<i>word</i></span>
  <button class="pill" data-go="portfolio" aria-label="Unternehmenswert ${E(money(s.valuation))}, zum Portfolio"><span class="dot" aria-hidden="true"></span><span class="num">${money(s.valuation)}</span></button>
  <button class="pill uptime" data-go="portfolio" aria-label="Uptime ${up} ${up === 1 ? 'Tag' : 'Tage'}"><span aria-hidden="true">🔥</span><b class="num">${up}</b></button>`
}

const tabs = [['home', 'Home'], ['games', 'Spiele'], ['portfolio', 'Portfolio'], ['options', 'Optionen']]
function renderNav () {
  nav.innerHTML = tabs.map(([id, label]) => `<button data-go="${id}" ${app.page === id ? 'aria-current="page"' : ''}>${icon(id)}<span>${label}</span></button>`).join('')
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
  renderTop(); renderNav()
  main.style.animation = 'none'; void main.offsetWidth; main.style.animation = ''
  await pages[page]()
  window.scrollTo(0, 0)
}

// Spielstart im Fokusmodus (ohne Kopf und Tab-Leiste)
export async function play (gameId, opts = {}) {
  document.body.classList.add('focus')
  const { startGame } = await import('./_arcade/play.js')
  await startGame(main, gameId, opts)
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]'); if (!b) return
  show(b.dataset.go)
})
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', applyLook)

applyLook()
checkDaily()
show('home')
// Wortlisten im Hintergrund laden; Lernstand aus Wordcraft einmalig zuordnen
const idle = window.requestIdleCallback || (f => setTimeout(f, 300))
idle(() => loadDeck().then(deck => { if (migrateCards(deck)) save(); dropLegacy() }).catch(() => {}))
if ('serviceWorker' in navigator && !window.Capacitor?.isNativePlatform?.() && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {})
