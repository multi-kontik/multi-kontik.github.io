// Sound effects, synthesized with the Web Audio API: every sound here is
// generated in code, so all of them are original. Off by default.

export type Sfx = 'move' | 'confirm' | 'back' | 'whoosh' | 'whooshBack'

const KEY = 'sound'
let enabled = (() => {
  try {
    return localStorage.getItem(KEY) === 'on'
  } catch {
    return false
  }
})()

let ctx: AudioContext | null = null
let master: GainNode | null = null
let noise: AudioBuffer | null = null
const listeners = new Set<() => void>()

export const isSoundOn = () => enabled

export function setSoundOn(on: boolean) {
  enabled = on
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
  if (on) audio() // created inside the click, which browsers require
  listeners.forEach((l) => l())
}

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.16
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(c: AudioContext, at: number, from: number, to: number, dur: number, type: OscillatorType, level: number) {
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(from, at)
  osc.frequency.exponentialRampToValueAtTime(to, at + dur)
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(level, at + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  osc.connect(g).connect(master!)
  osc.start(at)
  osc.stop(at + dur + 0.02)
}

// Filtered noise swept up (forward) or down (back): a short splash of water.
function whoosh(c: AudioContext, at: number, up: boolean) {
  if (!noise) {
    noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.5), c.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const src = c.createBufferSource()
  src.buffer = noise
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = 1.4
  f.frequency.setValueAtTime(up ? 350 : 2600, at)
  f.frequency.exponentialRampToValueAtTime(up ? 2600 : 350, at + 0.4)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(0.5, at + 0.08)
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.42)
  src.connect(f).connect(g).connect(master!)
  src.start(at)
  src.stop(at + 0.45)
}

export function play(sfx: Sfx) {
  if (!enabled) return
  const c = audio()
  if (!c || !master) return
  const t = c.currentTime + 0.005
  switch (sfx) {
    case 'move':
      tone(c, t, 1320, 1080, 0.05, 'triangle', 0.35)
      break
    case 'confirm':
      tone(c, t, 660, 990, 0.08, 'square', 0.12)
      tone(c, t + 0.06, 990, 1480, 0.12, 'triangle', 0.3)
      break
    case 'back':
      tone(c, t, 880, 520, 0.12, 'triangle', 0.3)
      break
    case 'whoosh':
    case 'whooshBack':
      whoosh(c, t, sfx === 'whoosh')
      break
  }
}
