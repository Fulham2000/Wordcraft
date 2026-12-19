// Trägt die Anbieterangaben ein: node scripts/set-legal.mjs "Vorname Nachname" "Straße 1, 12345 Ort, Land" "mail@example.com"
// Danach zeigt die App das Impressum, und die Datenschutzseite nennt den Verantwortlichen.
import { readFileSync, writeFileSync } from 'node:fs'
const [name, address, email] = process.argv.slice(2)
if (!name || !address || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email || '')) { console.error('Aufruf: node scripts/set-legal.mjs "Name" "Anschrift" "E-Mail"'); process.exit(1) }
const q = s => JSON.stringify(s), h = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const root = new URL('..', import.meta.url)
const legal = new URL('src/_sys/legal.js', root)
writeFileSync(legal, readFileSync(legal, 'utf8').replace(/export const legalContact = \{[^}]*\}/, `export const legalContact = { name: ${q(name)}, address: ${q(address)}, email: ${q(email)} }`))
const priv = new URL('privacy.html', root)
const block = `<!--verantwortlich--><h2>Verantwortlich</h2>\n<p>${h(name)}<br>${h(address)}<br>E-Mail: <a href="mailto:${h(email)}">${h(email)}</a></p><!--/verantwortlich-->\n`
let p = readFileSync(priv, 'utf8').replace(/<!--verantwortlich-->[\s\S]*?<!--\/verantwortlich-->\n?/, '')
p = p.replace('<p><small>Stand:', block + '<p><small>Stand:')
writeFileSync(priv, p)
console.log('Eingetragen in src/_sys/legal.js und privacy.html. Danach: npm run ios:sync')
