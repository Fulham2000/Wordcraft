// Pitchword – Seiten Spiele, Portfolio und Optionen
import { S, save, today, shiftDay, uptime, replaceState, resetState, KEY } from '../core/store.js'
import { stages, stageIndex, stageAt, money, trophies } from '../core/valuation.js'
import { speak, haptic, canSpeak } from '../core/feedback.js'
import { isLearned } from '../core/srs.js'
import { groups, gameById, shownGames, perkLabel, native } from '../games/registry.js'
import { legalContact } from '../core/legal.js'
import { categories, loadDeck, deckNow } from '../content/categories.js'
import { E, toast, sheet } from './dom.js'
import { show, play, applyLook, renderTop } from '../app.js'
import { unlocked } from './home.js'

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
  <div class="glass list">${sw('auto', 'Automatisch weiter', 'Nach richtiger Antwort ohne Tippen')}${sw('retry', 'Fehler wiederholen', 'Falsche Karten am Ende der Runde nochmal')}</div>
  <h2 class="section">Aussprache und Töne</h2>
  <div class="glass list">${sw('voice', 'Englisch vorlesen', canSpeak() ? 'Mit der Systemstimme des iPhones' : 'Auf diesem Gerät nicht verfügbar')}
   <div><span class="lbl">Akzent</span>${seg('accent', [['US', 'US'], ['UK', 'UK']])}</div>
   <button data-act="test"><span class="lbl">Stimme testen</span><span aria-hidden="true">▶︎</span></button>
   ${sw('sound', 'Antworttöne')}${sw('haptic', 'Haptik', 'Leichtes Tippen bei Antworten und Kombos')}</div>
  <h2 class="section">Look</h2>
  <div class="glass list"><div><span class="lbl">Erscheinungsbild</span>${seg('theme', [['auto', 'Auto'], ['dark', 'Dunkel'], ['light', 'Hell']])}</div>${sw('motion', 'Bewegung', 'Aus: keine Animationen. „Bewegung reduzieren“ in iOS gilt immer.')}</div>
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
   ${native ? '' : '<a href="wordcraft.html" style="color:inherit;text-decoration:none"><span class="lbl">Wordcraft Classic öffnen<small>Die bisherige Webversion mit deinem alten Lernstand</small></span></a>'}
   <div><span class="lbl">Pitchword ${APP_VERSION}<small>Englisch für Tech und Startups · ohne Konto, ohne Werbung</small></span></div>
  </div>`
  main.onclick = async e => {
    const s = S()
    const set = e.target.closest('[data-set]'), tog = e.target.closest('[data-toggle]'), act = e.target.closest('[data-act]')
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
