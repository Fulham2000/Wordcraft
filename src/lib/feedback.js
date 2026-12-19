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

// Gedämpfte, organische Klänge über WebAudio (kein Download): weiche Mallet-Töne mit Tiefpass und kurzem Raumhall
let ctx, out
function audio () {
  if (!ctx) {
    ctx = new AudioContext()
    const comp = ctx.createDynamicsCompressor(), lp = ctx.createBiquadFilter(), master = ctx.createGain()
    lp.type = 'lowpass'; lp.frequency.value = 2600; master.gain.value = 0.55
    // kurzer Raum: Impulsantwort aus abklingendem Rauschen
    const len = Math.round(ctx.sampleRate * 0.6), ir = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3) }
    const verb = ctx.createConvolver(), wet = ctx.createGain(); verb.buffer = ir; wet.gain.value = 0.16
    lp.connect(master); lp.connect(verb); verb.connect(wet); wet.connect(master); master.connect(comp); comp.connect(ctx.destination)
    out = lp
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}
// Ein Mallet-Ton: Grundton + leiser Oberton, schneller Anschlag, natürliches Abklingen
function mallet (f, t, dur = 0.5, vol = 0.12) {
  const c = ctx
  for (const [mul, v, type] of [[1, 1, 'sine'], [4, 0.12, 'sine'], [2.01, 0.18, 'triangle']]) {
    const o = c.createOscillator(), g = c.createGain()
    o.type = type; o.frequency.value = f * mul
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur / mul ** 0.3)
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05)
  }
}
// Holzklang für Fehler: gefiltertes Rauschen + tiefer Ton
function knock (t) {
  const c = ctx, len = Math.round(c.sampleRate * 0.08), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4)
  const n = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain()
  n.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 2; g.gain.value = 0.35
  n.connect(bp).connect(g).connect(out); n.start(t)
  mallet(146.8, t, 0.35, 0.1)
}
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5]
function play (fn) {
  if (!S().prefs.sound) return
  try { audio(); fn(ctx.currentTime + 0.01) } catch {}
}
export const sound = {
  ok: combo => play(t => { const k = Math.min(combo || 0, 6); mallet(PENTA[k], t, 0.45, 0.1); mallet(PENTA[k + 2], t + 0.07, 0.5, 0.08) }),
  bad: () => play(t => knock(t)),
  stage: () => play(t => [0, 2, 4, 5].forEach((k, i) => mallet(PENTA[k], t + i * 0.11, 0.9, 0.1))),
  tick: () => play(t => mallet(1760, t, 0.06, 0.02))
}

// Eine Systemstimme für alles, Akzent US oder UK nach Wahl
let voices = []
const loadVoices = () => { voices = window.speechSynthesis?.getVoices?.() || [] }
loadVoices(); window.speechSynthesis?.addEventListener?.('voiceschanged', loadVoices)
// lang: 'en-GB' oder 'en-US' erzwingen (Across the Pond), sonst Akzent aus den Optionen
export function speak (text, lang) {
  const syn = window.speechSynthesis; if (!syn || !text) return
  if (lang !== 'en-GB' && lang !== 'en-US') lang = S().prefs.accent === 'UK' ? 'en-GB' : 'en-US'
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
