// Pitchword – die 10 Kategorien. Ziel: je 150 Karten (Phase 2), in Phase 1 je 15 Startkarten.
// Karten liegen je Kategorie in einer eigenen JSON-Datei und werden erst bei Bedarf geladen.
export const categories = [
  { id: 'ai', name: 'Tech & AI', icon: '🧠', tone: 'cyan' },
  { id: 'biz', name: 'Business & IPO', icon: '📈', tone: 'gold' },
  { id: 'growth', name: 'Growth & Marketing', icon: '🚀', tone: 'violet' },
  { id: 'slang', name: 'Valley Slang', icon: '😎', tone: 'lime' },
  { id: 'product', name: 'Product & Design', icon: '🎨', tone: 'violet' },
  { id: 'code', name: 'Code & DevOps', icon: '💻', tone: 'cyan' },
  { id: 'robots', name: 'Robots & Hardware', icon: '🤖', tone: 'lime' },
  { id: 'meetings', name: 'Meetings & Email', icon: '📅', tone: 'gold' },
  { id: 'money', name: 'Money & Markets', icon: '💵', tone: 'gold' },
  { id: 'bay', name: 'Daily Life in the Bay', icon: '🌉', tone: 'cyan' }
]
export const TARGET_PER_CATEGORY = 150

let deck = null, loading = null
// Lädt alle Kategorien einmal (bei Spielstart); danach aus dem Speicher
export function loadDeck () {
  if (deck) return Promise.resolve(deck)
  if (loading) return loading
  loading = Promise.all(categories.map(c => fetch(`src/content/${c.id}.json`).then(r => { if (!r.ok) throw new Error(c.id); return r.json() })))
    .then(lists => { deck = lists.flat(); return deck })
    .catch(e => { loading = null; throw e })
  return loading
}
export const deckNow = () => deck
