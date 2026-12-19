// Pitchword – kleine Helfer für Oberfläche: Escaping, Hinweise, Dialoge, Symbole
export const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
export const $ = (s, el = document) => el.querySelector(s)
export const $$ = (s, el = document) => [...el.querySelectorAll(s)]

const paths = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  games: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
  portfolio: '<path d="M3 20h18"/><path d="M5 16l4.5-5 3.5 3 6-7"/><path d="M15 7h4v4"/>',
  options: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
}
export const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[n] || ''}</svg>`

let toastEl, toastT
export function toast (text) {
  if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast glass'; toastEl.setAttribute('role', 'status'); document.body.append(toastEl) }
  toastEl.textContent = text; toastEl.classList.add('on')
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600)
}

// Bottom-Sheet-Dialog; buttons: [{label, primary, value}] → Promise mit value
export function sheet ({ title, html = '', buttons = [{ label: 'OK', primary: true, value: true }], cls = '' }) {
  return new Promise(resolve => {
    const d = document.createElement('dialog'); d.className = 'sheet'
    d.innerHTML = `<div class="glass ${cls}"><h2>${E(title)}</h2>${html}<div class="${buttons.length > 1 ? 'btnRow' : ''}">${buttons.map((b, i) => `<button class="btn ${b.primary ? 'primary' : ''} full" data-i="${i}">${E(b.label)}</button>`).join('')}</div></div>`
    document.body.append(d)
    const done = v => { d.close(); d.remove(); resolve(v) }
    d.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) done(buttons[+b.dataset.i].value); else if (e.target === d) done(undefined) })
    d.addEventListener('cancel', e => { e.preventDefault(); done(undefined) })
    d.showModal()
    d.querySelector('.btn.primary,.btn')?.focus()
  })
}
