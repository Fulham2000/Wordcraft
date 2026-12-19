// Pitchword – Tagesauftrag: drei Schritte (Wiederholen, Spiel des Tages, Bonusfrage), etwa vier Minuten
import { S, save, today } from './store.js'

export const STEPS = ['Wiederholen', 'Spiel des Tages', 'Bonusfrage']
export function daily () {
  const s = S()
  if (s.daily.day !== today()) s.daily = { day: today(), done: [false, false, false] }
  return s.daily
}
// Nächster offener Schritt (0 bis 2) oder -1, wenn der Tag erledigt ist
export const dailyNext = () => daily().done.indexOf(false)
export function dailyDone (n) {
  const d = daily(); d.done[n] = true
  if (d.done.every(Boolean)) S().standup = today()
  save()
}
