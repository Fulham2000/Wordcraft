// Pitchword – Haptik, Töne und Aussprache
import { S } from './store.js'

const H = () => window.Capacitor?.Plugins?.Haptics
const native = () => !!window.Capacitor?.isNativePlatform?.()

// Haptik-Satz: Ereignis → iOS-Rückmeldung
export function haptic (kind) {
  if (!S().prefs.haptic) return
  const h = H()
  try {
    if (h && native()) {
      if (kind === 'ok') return h.impact({ style: 'LIGHT' })
      if (kind === 'combo5') return h.impact({ style: 'MEDIUM' })
      if (kind === 'combo10') return h.impact({ style: 'HEAVY' })
      if (kind === 'bad') return h.notification({ type: 'WARNING' })
      if (kind === 'stage') return h.notification({ type: 'SUCCESS' })
      return h.selectionChanged?.()
    }
    const ms = { ok: 8, bad: [12, 40, 12], combo5: 16, combo10: 26, stage: [20, 60, 20, 60, 40], tap: 4 }[kind] || 4
    navigator.vibrate?.(ms)
  } catch {}
}

// Kurze, leise Töne über WebAudio (kein Audio-Download nötig)
let ctx
function beep (freqs, dur = 0.09, type = 'sine', gain = 0.05) {
  if (!S().prefs.sound) return
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    let t = ctx.currentTime
    for (const f of freqs) {
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.type = type; o.frequency.value = f
      g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur)
      t += dur * 0.8
    }
  } catch {}
}
export const sound = {
  ok: combo => beep([660 + Math.min(combo, 10) * 30, 990 + Math.min(combo, 10) * 30], 0.08),
  bad: () => beep([220, 165], 0.12, 'triangle', 0.04),
  stage: () => beep([523, 659, 784, 1047], 0.14, 'sine', 0.06),
  tick: () => beep([880], 0.03, 'square', 0.015)
}

// Eine Systemstimme für alles, Akzent US oder UK nach Wahl
let voices = []
const loadVoices = () => { voices = window.speechSynthesis?.getVoices?.() || [] }
loadVoices(); window.speechSynthesis?.addEventListener?.('voiceschanged', loadVoices)
export function speak (text) {
  const syn = window.speechSynthesis; if (!syn || !text) return
  const lang = S().prefs.accent === 'UK' ? 'en-GB' : 'en-US'
  try {
    syn.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang; u.rate = 0.95
    const v = voices.find(v => v.lang === lang && /enhanced|premium/i.test(v.name)) || voices.find(v => v.lang === lang)
    if (v) u.voice = v
    syn.speak(u)
  } catch {}
}
export const canSpeak = () => !!window.speechSynthesis
