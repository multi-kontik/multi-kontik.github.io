// Clip-path keyframes for the liquid wipes. Every frame of one animation has
// the same number of points, so the browser can morph between them: the edge
// travels and ripples at the same time.

type Pt = [number, number]

const N = 20 // points along the edge

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Two sine waves with unrelated frequencies read as an irregular, liquid edge.
const wave = (t: number, phase: number) =>
  0.6 * Math.sin(2 * Math.PI * 1.1 * t + phase) + 0.4 * Math.sin(2 * Math.PI * 2.7 * t + 1.9 * phase)

const fmt = (pts: Pt[]) => pts.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(', ')

type Step = { base: number; phase: number }
const AMP = 5 // wave height, % of the screen
const TILT = 14 // the edge leans: hard angle plus liquid

// A near-vertical edge at x = base (%), for wipes across the screen.
function vEdge({ base, phase }: Step, shift = 0): Pt[] {
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N
    return [base + shift + TILT * (t - 0.5) + AMP * wave(t, phase), -4 + 108 * t]
  })
}

// A near-horizontal edge at y = base (%), for the intro splash down the screen.
function hEdge({ base, phase }: Step, shift = 0): Pt[] {
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N
    return [-4 + 108 * t, base + shift + TILT * 0.6 * (t - 0.5) + AMP * wave(t, phase)]
  })
}

// Bases run from fully off one side to fully off the other (edge offsets stay
// within about 12%), and the phase changes so the edge ripples as it moves.
const ACROSS: Step[] = [
  { base: -30, phase: 0 },
  { base: 18, phase: 1.3 },
  { base: 70, phase: 2.5 },
  { base: 130, phase: 3.6 },
]
const DOWN: Step[] = [
  { base: -25, phase: 0.4 },
  { base: 25, phase: 1.6 },
  { base: 75, phase: 2.7 },
  { base: 128, phase: 3.9 },
]
const CREST = 2.6 // width of the foam band riding the edge, %

/** Region left of the edge: grows from nothing to the whole screen. */
export const wipeFrames = () => ACROSS.map((s) => `polygon(-40% -4%, ${fmt(vEdge(s))}, -40% 104%)`)

/** Thin band just ahead of the wipe's edge. */
export const wipeCrestFrames = () =>
  ACROSS.map((s) => `polygon(${fmt(vEdge(s))}, ${fmt(vEdge(s, CREST).reverse())})`)

/** Region below the edge: shrinks from the whole screen to nothing. */
export const splashFrames = () => DOWN.map((s) => `polygon(${fmt(hEdge(s))}, 104% 140%, -4% 140%)`)

/** Thin band just behind the splash's edge. */
export const splashCrestFrames = () =>
  DOWN.map((s) => `polygon(${fmt(hEdge(s, -CREST))}, ${fmt(hEdge(s).reverse())})`)

export const toKeyframes = (frames: string[]) => frames.map((clipPath) => ({ clipPath }))
