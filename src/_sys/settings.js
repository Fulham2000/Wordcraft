// Pitchword · _sys/settings – Optionen, Daten, Datenschutz, Impressum
import { S, save, today, replaceState, resetState } from '../lib/store.js'
import { speak, haptic, canSpeak } from '../lib/feedback.js'
import { native } from '../_arcade/registry.js'
import { legalContact } from './legal.js'
import { STYLES, ICONS, setStyle, setIcon, iconSwitchable } from './looks.js'
import { E, toast, sheet } from '../lib/dom.js'
import { show, applyLook, renderTop } from '../app.js'

const seg = (key, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-set="${key}" data-v="${v}" aria-pressed="${S().prefs[key] === v}">${l}</button>`).join('')}</div>`
const sw = (key, label, sub = '') => `<button role="switch" data-toggle="${key}" aria-checked="${!!S().prefs[key]}"><span class="lbl">${label}${sub ? `<small>${sub}</small>` : ''}</span><span class="switch" aria-hidden="true"></span></button>`

export function options (main) {
  main.innerHTML = `<h1 class="pageTitle">Optionen</h1>
  <h2 class="section">Abfrage</h2>
  <div class="glass list">
   <div><span class="lbl">Karten pro Runde</span>${seg('len', [[5, '5'], [10, '10'], [15, '15'], [20, '20']])}</div>
   <div><span class="lbl">Richtung</span>${seg('dir', [[0, 'EN→DE'], [1, 'DE→EN'], [2, 'Mix']])}</div>
   <div><span class="lbl">Daily KPI<small>Richtige Antworten pro Tag</small></span>${seg('goal', [[10, '10'], [20, '20'], [30, '30'], [50, '50']])}</div>
  </div>
  <h2 class="section">Antworten</h2>
  <div class="glass list">${sw('auto', 'Automatisch weiter', 'Nach richtiger Antwort ohne Tippen')}${sw('retry', 'Fehler wiederholen', 'Falsche Karten kommen drei Fragen später zurück')}</div>
  <h2 class="section">Aussprache und Töne</h2>
  <div class="glass list">${sw('voice', 'Englisch vorlesen', canSpeak() ? 'Mit der Systemstimme des iPhones' : 'Auf diesem Gerät nicht verfügbar')}
   <div><span class="lbl">Akzent</span>${seg('accent', [['US', 'US'], ['UK', 'UK']])}</div>
   <button data-act="test"><span class="lbl">Stimme testen</span><span aria-hidden="true">▶︎</span></button>
   ${sw('sound', 'Antworttöne')}${sw('haptic', 'Haptik', 'Leichtes Tippen bei Antworten und Kombos')}</div>
  <h2 class="section">Look</h2>
  <div class="glass list"><div><span class="lbl">Erscheinungsbild</span>${seg('theme', [['auto', 'Auto'], ['dark', 'Dunkel'], ['light', 'Hell']])}</div>${sw('motion', 'Bewegung', 'Aus: keine Animationen. „Bewegung reduzieren“ in iOS gilt immer.')}</div>
  <h2 class="section">Stil</h2>
  <div class="styles" role="group" aria-label="Stil">${STYLES.map(st => `<button data-look="${st.id}" aria-pressed="${S().prefs.style === st.id}"><span class="sw" style="background:${st.sw[0]}" aria-hidden="true">${st.sw.slice(1).map((c, i) => `<i style="background:${c};height:${[100, 70, 45][i]}%"></i>`).join('')}</span><span><b>${st.name}</b><small>${st.desc}</small></span></button>`).join('')}</div>
  <h2 class="section">App-Symbol</h2>
  <div class="glass list"><div class="block"><span class="lbl">Symbol auf dem Home-Bildschirm<small>${iconSwitchable() ? 'iOS bestätigt den Wechsel mit einem kurzen Hinweis.' : 'Wechselt in der iPhone-App das echte Symbol. Im Browser gilt es nur für „Zum Home-Bildschirm“.'}</small></span>
   <div class="icons" role="group" aria-label="App-Symbol">${ICONS.map(ic => `<button data-icon="${ic.id}" aria-pressed="${S().prefs.icon === ic.id}"><img src="src/img/icons/${ic.id}.webp" alt="" width="60" height="60" loading="lazy" decoding="async"><small>${ic.name}</small></button>`).join('')}</div></div></div>
  <h2 class="section">Daten</h2>
  <div class="glass list">
   <button data-act="export"><span class="lbl">Backup sichern<small>Lernstand als Datei</small></span></button>
   <button data-act="import"><span class="lbl">Backup laden</span></button>
   <button data-act="reset"><span class="lbl" style="color:var(--red)">Alles zurücksetzen</span></button>
  </div>
  <input type="file" accept="application/json,.json" id="importFile" hidden>
  <h2 class="section">Über</h2>
  <div class="glass list">
   <button data-act="privacy"><span class="lbl">Datenschutz<small>Alles bleibt auf deinem Gerät. Kein Konto, kein Tracking.</small></span><span aria-hidden="true">›</span></button>
   ${legalContact.name ? '<button data-act="imprint"><span class="lbl">Impressum<small>Anbieter und Kontakt</small></span><span aria-hidden="true">›</span></button>' : ''}
   ${native ? '' : '<a href="wordcraft.html" style="color:inherit;text-decoration:none"><span class="lbl">Pitchword Classic öffnen<small>Die bisherige Webversion mit deinem alten Lernstand</small></span></a>'}
   <div><span class="lbl">Pitchword<small>Englisch für Tech und Startups · ohne Konto, ohne Werbung</small></span><span class="mono" style="color:var(--ink3)">v${APP_VERSION}.0 · ${BUILD_DATE}</span></div>
  </div>`
  main.onclick = async e => {
    const s = S()
    const set = e.target.closest('[data-set]'), tog = e.target.closest('[data-toggle]'), act = e.target.closest('[data-act]')
    const sty = e.target.closest('button[data-look]'), ico = e.target.closest('button[data-icon]')
    if (sty) {
      if (setStyle(sty.dataset.look)) { haptic('ok'); applyLook(); main.querySelectorAll('[data-look]').forEach(b => b.setAttribute('aria-pressed', b === sty)) }
      return
    }
    if (ico) {
      if (ico.getAttribute('aria-pressed') === 'true') return
      if (await setIcon(ico.dataset.icon)) { haptic('ok'); main.querySelectorAll('[data-icon]').forEach(b => b.setAttribute('aria-pressed', b === ico)); if (!iconSwitchable()) toast('Symbol gewählt. Gilt beim nächsten „Zum Home-Bildschirm“.') }
      return
    }
    if (set) {
      const k = set.dataset.set, raw = set.dataset.v
      s.prefs[k] = /^\d+$/.test(raw) ? +raw : raw
      save(); haptic('tap')
      set.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === set))
      if (k === 'theme') applyLook()
      return
    }
    if (tog) {
      const k = tog.dataset.toggle; s.prefs[k] = !s.prefs[k]; save(); haptic('tap')
      tog.setAttribute('aria-checked', s.prefs[k]); if (k === 'motion') applyLook()
      return
    }
    if (!act) return
    if (act.dataset.act === 'test') return speak('Ship it! We have fourteen months of runway.')
    if (act.dataset.act === 'export') return exportBackup()
    if (act.dataset.act === 'privacy') return showPrivacy()
    if (act.dataset.act === 'imprint') return showImprint()
    if (act.dataset.act === 'import') return main.querySelector('#importFile').click()
    if (act.dataset.act === 'reset') {
      const ok = await sheet({ title: 'Alles zurücksetzen?', html: '<p>Valuation, Rekorde, Trophäen und Lernstand werden gelöscht. Sichere vorher ein Backup, wenn du sie behalten willst.</p>', buttons: [{ label: 'Abbrechen', value: false }, { label: 'Zurücksetzen', primary: true, value: true }] })
      if (ok) { resetState(); applyLook(); toast('Zurückgesetzt. Willkommen in der Garage.'); show('home') }
    }
  }
  main.querySelector('#importFile').onchange = async e => {
    const f = e.target.files?.[0]; if (!f) return
    try {
      const data = JSON.parse(await f.text())
      if (!data || data.app !== 'pitchword' || typeof data.state !== 'object') throw new Error('format')
      const ok = await sheet({ title: 'Backup laden?', html: `<p>Dein aktueller Stand wird durch das Backup vom ${E(String(data.date || '').slice(0, 10))} ersetzt.</p>`, buttons: [{ label: 'Abbrechen', value: false }, { label: 'Laden', primary: true, value: true }] })
      if (ok) { replaceState(data.state); applyLook(); renderTop(); toast('Backup geladen.'); show('home') }
    } catch { toast('Diese Datei ist kein Pitchword-Backup.') }
    e.target.value = ''
  }
}

export const APP_VERSION = '6.0'
export const BUILD_DATE = '2026-12-19'

// Datenschutz als Ansicht in der App (kein Seitenwechsel, damit es immer einen Weg zurück gibt)
async function showPrivacy () {
  let html = '<p>Alles bleibt auf deinem Gerät. Kein Konto, keine Werbung, kein Tracking.</p>'
  try {
    const doc = new DOMParser().parseFromString(await (await fetch('privacy.html')).text(), 'text/html')
    const m = doc.querySelector('main'); m.querySelector('h1')?.remove(); html = m.innerHTML
  } catch {}
  sheet({ title: 'Datenschutz', html: `<div class="legal">${html}</div>`, buttons: [{ label: 'Schließen', primary: true }] })
}
function showImprint () {
  const c = legalContact
  sheet({ title: 'Impressum', html: `<div class="legal"><p>${[c.name, c.address].filter(Boolean).map(E).join('<br>')}</p>${c.email ? `<p>E-Mail: <a href="mailto:${E(c.email)}">${E(c.email)}</a></p>` : ''}</div>`, buttons: [{ label: 'Schließen', primary: true }] })
}

// Backup: in der iPhone-App als Datei über das Teilen-Menü (Capacitor Filesystem + Share), im Web per Web Share oder Download
async function exportBackup () {
  const Cap = globalThis.Capacitor?.Plugins || {}
  if (native) {
    const body = JSON.stringify({ app: 'pitchword', v: 1, date: new Date().toISOString(), state: S() })
    const name = `pitchword-backup-${today()}.json`
    if (!Cap.Filesystem || !Cap.Share) return toast('Backup ist auf diesem Gerät nicht möglich.')
    try {
      const r = await Cap.Filesystem.writeFile({ path: name, data: body, directory: 'CACHE', encoding: 'utf8' })
      await Cap.Share.share({ title: 'Pitchword-Backup', dialogTitle: 'Backup speichern', files: [r.uri] })
    } catch (e) { if (!/cancel/i.test(String(e?.message || e))) toast('Backup nicht möglich.') }
    return
  }
  return exportBackupWeb()
}
async function exportBackupWeb () {
  const body = JSON.stringify({ app: 'pitchword', v: 1, date: new Date().toISOString(), state: S() })
  const name = `pitchword-backup-${today()}.json`
  try {
    const file = new File([body], name, { type: 'application/json' })
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'Pitchword-Backup' }); return }
  } catch (e) { if (e?.name === 'AbortError') return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'application/json' })); a.download = name
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1000)
  toast('Backup gespeichert.')
}
