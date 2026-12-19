// Pitchword · _sys/looks – Stil-Varianten (IPO-Begriffe) und alternative App-Symbole
import { S, save } from '../lib/store.js'
import { toast } from '../lib/dom.js'

// sw: Vorschaufarben (Hintergrund, Akzent 1, Akzent 2, Akzent 3) für die Auswahlkarten
export const STYLES = [
  { id: 'roadshow', name: 'Roadshow', desc: 'OLED-Schwarz, Cyan und Violett', sw: ['#0A0A0A', '#3FD5E8', '#A594F9', '#B4E55C'] },
  { id: 'underwriter', name: 'Underwriter', desc: 'Mitternachtsblau, Gold, Serifen', sw: ['#070B14', '#8DB8FF', '#D9B96E', '#E6C77E'] },
  { id: 'bookbuilding', name: 'Bookbuilding', desc: 'Orderbuch-Terminal in Bernstein', sw: ['#000000', '#FFB020', '#FF7A1A', '#FFD166'] },
  { id: 'bullhorn', name: 'Bullhorn', desc: 'Laut, fett, Bullenmarkt-Rot', sw: ['#0B0606', '#FF5468', '#FF9F1C', '#FFE14D'] },
  { id: 'listing', name: 'Listing', desc: 'Kurstafel: Ticker-Grün, scharfe Kanten', sw: ['#040807', '#00D27A', '#3DC5FF', '#F5C542'] },
  { id: 'captable', name: 'CapTable', desc: 'Pastell und weich gerundet', sw: ['#0C0B12', '#8BD9CB', '#C7ABFF', '#F8B4C8'] }
]
export const ICONS = [
  { id: 'original', name: 'Garage-Crew', native: '' },
  ...STYLES.map(s => ({ id: s.id, name: s.name, native: 'AppIcon-' + s.name }))
]

const AppIcon = () => { const C = globalThis.Capacitor; return C?.isNativePlatform?.() ? (C.Plugins?.AppIcon || C.registerPlugin?.('AppIcon')) : null }
export const iconSwitchable = () => !!AppIcon()

export function setStyle (id) {
  if (!STYLES.some(s => s.id === id)) return false
  S().prefs.style = id; save(); return true
}

// iOS zeigt nach dem Wechsel selbst einen Hinweis „Du hast das Symbol … geändert“
export async function setIcon (id) {
  const ic = ICONS.find(i => i.id === id); if (!ic) return false
  const plug = AppIcon()
  if (plug) {
    try { await plug.set({ name: ic.native }) } catch { toast('Das App-Symbol konnte nicht geändert werden.'); return false }
  } else {
    // Web-Testversion: gilt für „Zum Home-Bildschirm“, das Symbol auf dem Home-Bildschirm selbst bleibt
    document.querySelector('link[rel="apple-touch-icon"]')?.setAttribute('href', id === 'original' ? '/pw-icon-180.png' : `/src/img/icons/${id}.webp`)
  }
  S().prefs.icon = id; save(); return true
}
