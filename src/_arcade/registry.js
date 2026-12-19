import { stageIndex, stageAt } from '../lib/valuation.js'
import { today, weekKey } from '../lib/store.js'

// Pitchword – die 21 Spiele. built: Modul ist fertig (vier Starterspiele).
// group: build (Bedeutung), ship (Tempo), scale (Kontext), exit (Boss und Spezial)
export const groups = [
  { id: 'build', name: 'Build', sub: 'Wortbedeutung', tone: 'cyan' },
  { id: 'ship', name: 'Ship', sub: 'Tempo', tone: 'lime' },
  { id: 'scale', name: 'Scale', sub: 'Kontext und Sätze', tone: 'violet' },
  { id: 'exit', name: 'Exit', sub: 'Boss und Spezial', tone: 'gold' }
]

export const games = [
  { id: 'pitch-duel', name: 'Pitch Duel', group: 'build', unlock: 'garage', icon: '⚔️', built: true, desc: 'Zwei Bedeutungen, eine stimmt. Wische die richtige zum Investor.' },
  { id: 'merge-conflict', name: 'Merge Conflict', group: 'build', unlock: 'garage', icon: '🔀', built: true, desc: 'Englisch und Deutsch verbinden, vier Paare pro Board.' },
  { id: 'term-sheet', name: 'Term Sheet', group: 'build', unlock: 'pre-seed', icon: '📝', desc: 'Lückentext: das fehlende Wort im Vertragssatz.' },
  { id: 'due-diligence', name: 'Due Diligence', group: 'build', unlock: 'pre-seed', icon: '🔍', desc: 'Stimmt die Übersetzung? Wahr oder falsch, drei Leben.' },
  { id: 'jargon-decoder', name: 'Jargon Decoder', group: 'build', unlock: 'pre-seed', icon: '🧩', desc: 'Buchstabensalat entschlüsseln.' },
  { id: 'speed-run', name: 'Speed Run', group: 'ship', unlock: 'garage', icon: '⏱️', built: true, desc: '60 Sekunden, so viele Karten wie möglich. Kombos zählen doppelt.' },
  { id: 'ticker-tape', name: 'Ticker Tape', group: 'ship', unlock: 'seed', icon: '📊', desc: 'Wörter laufen wie an der Börse vorbei. Kauf die richtigen.' },
  { id: 'bug-bash', name: 'Bug Bash', group: 'ship', unlock: 'seed', icon: '🐞', desc: 'Falsch geschriebene Wörter zerquetschen.' },
  { id: 'hot-deploy', name: 'Hot Deploy', group: 'ship', unlock: 'seed', icon: '🔥', desc: 'Deutsch nach Englisch tippen, auf Zeit.' },
  { id: 'latency', name: 'Latency', group: 'ship', unlock: 'seed', icon: '🎧', desc: 'Hören, verstehen, antippen. Deine Reaktionszeit in Millisekunden.' },
  { id: 'across-the-pond', name: 'Across the Pond', group: 'scale', unlock: 'garage', icon: '🇬🇧', built: true, desc: 'Britisch oder amerikanisch? Drei Runden mit Flaggen, Erklärungen und steigender Schwierigkeit.' },
  { id: 'standup', name: 'Standup', group: 'scale', unlock: 'series-a', icon: '💬', desc: 'Team-Chat: Welche Antwort passt?' },
  { id: 'cold-email', name: 'Cold Email', group: 'scale', unlock: 'series-a', icon: '✉️', desc: 'Satzbausteine in die richtige Reihenfolge bringen.' },
  { id: 'slang-or-formal', name: 'Slang or Formal?', group: 'scale', unlock: 'series-a', icon: '👔', desc: 'Board-Meeting oder Kaffeeküche?' },
  { id: 'prompt-craft', name: 'Prompt Craft', group: 'scale', unlock: 'series-a', icon: '✨', desc: 'Den KI-Prompt mit dem passenden Fachwort vervollständigen.' },
  { id: 'whiteboard', name: 'Whiteboard', group: 'scale', unlock: 'series-a', icon: '🖍️', desc: 'Begriffe aus Emoji-Hinweisen erraten.' },
  { id: 'demo-day', name: 'Demo Day', group: 'exit', unlock: 'series-b', icon: '🎤', desc: 'Wöchentliche Boss-Runde vor der Investoren-Jury: 15 Fragen aus allen Kategorien.' },
  { id: 'unicorn-hunt', name: 'Unicorn Hunt', group: 'exit', unlock: 'series-c', icon: '🦄', desc: 'Seltene C1-Karten mit fünffacher Valuation.' },
  { id: 'hackathon', name: 'Hackathon', group: 'exit', unlock: 'unicorn', icon: '💡', desc: '24 Runden zu je fünf Sekunden.' },
  { id: 'roadmap', name: 'Roadmap', group: 'exit', unlock: 'global', icon: '🗺️', desc: 'Etappenrennen über fünf Tage.' },
  { id: 'ipo-roadshow', name: 'IPO Roadshow', group: 'exit', unlock: 'ipo', icon: '🔔', desc: 'Zehn Städte, zehn Kategorien. Fehler kosten Kursprozente.' }
]
export const gameById = id => games.find(g => g.id === id)

// In der iPhone-App erscheinen nur fertige Spiele (keine Platzhalter, App Store 2.1).
// Die Webversion ist die Testversion und zeigt alle 21 Spiele mit „bald“.
export const native = !!globalThis.Capacitor?.isNativePlatform?.()
export const available = g => !!g.built || !native
export const shownGames = () => games.filter(available)
// Freischaltung einer Stufe nur nennen, wenn dort ein verfügbares Spiel freigeschaltet wird
export const perkLabel = st => games.some(g => g.unlock === st.id && available(g)) || st.id === 'garage' ? st.perk : ''

// Spielmodule werden erst beim Start geladen
export function loadGame (id) {
  return import(`./${id}.js`).then(m => m.default)
}

export function unlocked (g) { return stageIndex() >= stageAt(g.unlock) }

// Spiel des Tages (Tagesauftrag): wechselt täglich unter den freigeschalteten, fertigen Spielen
export function gameOfDay () {
  const pool = games.filter(g => g.built && unlocked(g))
  return pool[Math.floor(Date.parse(today()) / 864e5) % pool.length]
}

// Spiel der Woche: wechselt montags, nur unter freigeschalteten, fertigen Spielen
export function gameOfWeek () {
  const pool = games.filter(g => g.built && unlocked(g))
  const n = Math.floor(Date.parse(weekKey(today())) / 6048e5)
  return pool[((n % pool.length) + pool.length) % pool.length]
}
