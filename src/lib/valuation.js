// Pitchword – Valuation (XP in US-Dollar), Funding-Stufen und Trophäen
import { S, save, dayStat, today, uptime } from './store.js'

// Jede Stufe hat eine eigene Rate pro richtiger Antwort. So wächst der Wert wie bei einem echten Startup
// und das Ziel IPO braucht rund 2.000 richtige Antworten (mit Kombos weniger).
export const stages = [
  { id: 'garage', name: 'Garage', min: 0, rate: 1000, perk: '4 Starterspiele' },
  { id: 'pre-seed', name: 'Pre-Seed', min: 50e3, rate: 5000, perk: 'alle Build-Spiele' },
  { id: 'seed', name: 'Seed', min: 500e3, rate: 25e3, perk: 'alle Ship-Spiele' },
  { id: 'series-a', name: 'Series A', min: 5e6, rate: 100e3, perk: 'Scale-Spiele' },
  { id: 'series-b', name: 'Series B', min: 25e6, rate: 300e3, perk: 'Boss: Demo Day' },
  { id: 'series-c', name: 'Series C', min: 100e6, rate: 1.5e6, perk: 'Unicorn Hunt' },
  { id: 'unicorn', name: 'Unicorn', min: 1e9, rate: 8e6, perk: 'Hackathon' },
  { id: 'global', name: 'Global Expansion', min: 5e9, rate: 20e6, perk: 'Roadmap' },
  { id: 'ipo', name: 'IPO', min: 10e9, rate: 20e6, perk: 'IPO Roadshow' }
]

export function rawIndex (v = S().valuation) { let i = 0; while (i + 1 < stages.length && v >= stages[i + 1].min) i++; return i }
// Die eigene Stufe steigt erst, wenn die Abschlussrunde bestanden ist (gate). Bestehende Stände behalten ihre Stufe.
function gate () { const s = S(); if (!Number.isInteger(s.gate)) s.gate = rawIndex(s.valuation); return s.gate }
export function stageIndex (v) { return v === undefined ? Math.min(rawIndex(), gate()) : rawIndex(v) }
// Genug Unternehmenswert für die nächste Stufe, aber die Abschlussrunde steht noch aus
export const examReady = () => rawIndex() > gate()
export function passExam () {
  const s = S(); if (!examReady()) return null
  s.gate = gate() + 1; award('stage-' + stages[s.gate].id); save()
  return stages[s.gate]
}
export const stage = (v) => stages[stageIndex(v)]
export const stageAt = id => stages.findIndex(s => s.id === id)
export function progress (v) {
  const i = stageIndex(v); if (i === stages.length - 1) return 1
  if (v === undefined) v = S().valuation
  const a = stages[i].min, b = stages[i + 1].min
  return Math.min(1, Math.max(0, (v - a) / (b - a)))
}

// Kombo-Multiplikator: ab 3 richtigen in Folge ×1,5, ab 5 ×2, ab 10 ×3
export const comboMult = c => c >= 10 ? 3 : c >= 5 ? 2 : c >= 3 ? 1.5 : 1

// Gewinn für eine richtige Antwort; erste richtige Antwort einer Karte zählt doppelt, Daily Standup ebenfalls
export function gainFor ({ combo = 0, firstTime = false, boost = 1 } = {}) {
  return Math.round(stage().rate * comboMult(combo) * (firstTime ? 2 : 1) * boost)
}

// Bucht den Gewinn; gibt die neue Stufe zurück, wenn eine Funding-Runde erreicht wurde
export function earn (amount) {
  const s = S(), before = stageIndex()
  s.valuation += amount
  dayStat().val = s.valuation
  const after = stageIndex()
  if (after > before) { for (let i = before + 1; i <= after; i++) award('stage-' + stages[i].id); return stages[after] }
  return null // die nächste Stufe gibt es erst nach der Abschlussrunde (passExam)
}

export function money (v) {
  const f = (n, u) => (n >= 100 ? Math.round(n) : n >= 10 ? n.toFixed(1).replace(/\.0$/, '') : n.toFixed(2).replace(/\.?0+$/, '')) + u
  if (v >= 1e9) return '$' + f(v / 1e9, 'B')
  if (v >= 1e6) return '$' + f(v / 1e6, 'M')
  if (v >= 1e3) return '$' + f(v / 1e3, 'K')
  return '$' + Math.round(v)
}

// Trophäen (Phase 1: neun Stufen-Trophäen und drei Uptime-Trophäen)
export const trophies = [
  ...stages.map(s => ({ id: 'stage-' + s.id, name: s.name, icon: s.id === 'ipo' ? '🔔' : s.id === 'unicorn' ? '🦄' : '🏆', text: s.id === 'garage' ? 'Gegründet' : 'Funding-Runde ' + s.name + ' erreicht' })),
  { id: 'uptime-7', name: '7 Tage Uptime', icon: '🟢', text: 'Eine Woche ohne Ausfall' },
  { id: 'uptime-30', name: 'Zero Downtime', icon: '⚡', text: '30 Tage am Stück gelernt' },
  { id: 'kpi', name: 'KPI erreicht', icon: '🎯', text: 'Daily KPI zum ersten Mal geschafft' },
  { id: 'boss', name: 'Due Diligence', icon: '🕵️', text: 'Wochen-Boss besiegt' }
]
export function award (id) {
  const s = S(); if (s.trophies.includes(id)) return false
  s.trophies.push(id); return true
}
export function checkDaily () {
  const s = S(), up = uptime(), got = []
  if (up >= 7 && award('uptime-7')) got.push('uptime-7')
  if (up >= 30 && award('uptime-30')) got.push('uptime-30')
  if ((s.days[today()]?.ok || 0) >= s.prefs.goal && award('kpi')) got.push('kpi')
  award('stage-garage')
  save()
  return got
}
