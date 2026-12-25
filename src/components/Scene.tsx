import { useEffect, useRef, type ReactNode } from 'react'
import { prefersReducedMotion } from '../liquid'
import { rng } from '../random'
import Water from './Water'
import styles from './Scene.module.css'

// The one world every screen looks into: a night sky over the Mongolian
// steppe that turns into deep water, with the Toronto skyline reflected
// upside down in it. Flat layered shapes in a 1600x1000 box.
export const W = 1600
export const H = 1000
export const SEA = 560 // waterline

// Each section sees the world from its own crop, angle and tint.
export type View = 'menu' | 'projects' | 'skills' | 'about' | 'contact'
const VIEWS: Record<View, { rot: number; zoom: number; x: number; y: number; tint: string }> = {
  menu: { rot: 0, zoom: 1, x: 0, y: 0, tint: 'transparent' },
  projects: { rot: -5, zoom: 1.35, x: 4, y: -10, tint: 'rgb(47 180 245 / 0.10)' },
  skills: { rot: 4, zoom: 1.45, x: -5, y: 12, tint: 'rgb(11 47 184 / 0.20)' },
  about: { rot: -2, zoom: 1.25, x: -7, y: -6, tint: 'rgb(5 11 58 / 0.15)' },
  contact: { rot: 6, zoom: 1.6, x: 8, y: 2, tint: 'rgb(168 247 255 / 0.06)' },
}

const r = rng(7)
const STARS = Array.from({ length: 90 }, () => ({
  x: r() * W,
  y: r() * (SEA - 150),
  s: 0.6 + r() * 1.6,
  o: 0.3 + r() * 0.6,
}))

// A rolling ridge line from left to right, closed down to the waterline.
function ridge(base: number, amp: number, seed: number) {
  const rr = rng(seed)
  const a = [rr() * 6, rr() * 6, rr() * 6]
  const pts: string[] = []
  for (let x = -60; x <= W + 60; x += 40) {
    const y =
      base -
      amp * (0.55 * Math.sin(x / 210 + a[0]) + 0.3 * Math.sin(x / 97 + a[1]) + 0.15 * Math.sin(x / 41 + a[2]))
    pts.push(`${x} ${y.toFixed(1)}`)
  }
  return `M-60 ${SEA} L${pts.join(' L')} L${W + 60} ${SEA} Z`
}
const FAR = ridge(468, 34, 3)
const MID = ridge(508, 16, 5)
const NEAR = ridge(540, 6, 9)

// Toronto skyline, drawn upright with the ground at y=0, then mirrored
// below the waterline. Buildings stand shoulder to shoulder so the skyline
// reads as one silhouette. [width, height], left to right from x=740.
const BUILDINGS: [number, number][] = [
  [46, 80], [30, 128], [52, 104], [34, 168], [48, 146], [30, 206], [28, 150], [22, 120],
  [40, 182], [30, 238], [54, 156], [36, 198], [50, 118], [40, 92], [62, 66], [44, 40],
]
const TOWERS = BUILDINGS.reduce<[number, number, number][]>((acc, [w, h]) => {
  const x = acc.length ? acc[acc.length - 1][0] + acc[acc.length - 1][1] : 740
  return [...acc, [x, w, h]]
}, [])
// The CN Tower: tapered shaft, observation pod, upper shaft, antenna.
const CN_TOWER =
  'M1040 0 L1047 -250 L1036 -254 L1036 -270 L1046 -276 L1049 -330 L1050.5 -392 L1051.5 -392 L1053 -330 L1056 -276 L1066 -270 L1066 -254 L1055 -250 L1062 0 Z'

// The reflection is cut into horizontal bands of uneven height, each nudged
// sideways a little more the deeper it is: water breaking up an image.
const BANDS = (() => {
  const rr = rng(21)
  const out: { y: number; h: number; dx: number }[] = []
  for (let y = 2; y < 430; ) {
    const h = 4 + rr() * 9
    out.push({ y, h, dx: (rr() - 0.5) * (3 + y / 14) })
    y += h + 2 + rr() * 3 + y / 70
  }
  return out
})()

/** Decorative backdrop. Pass the section it sits behind. */
export default function Scene({ view = 'menu' }: { view?: View }) {
  const v = VIEWS[view]
  const rootRef = useRef<HTMLDivElement>(null)

  // Slow parallax: layers drift a little with the mouse.
  useEffect(() => {
    const el = rootRef.current
    if (!el || prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0
    // Each plane's transform is set directly. Driving them through a CSS
    // variable instead makes Chrome re-rasterize every plane on every frame.
    const planes = [...el.querySelectorAll<HTMLElement>('[data-depth]')].map((p) => ({ p, d: Number(p.dataset.depth) }))
    const loop = () => {
      x += (tx - x) * 0.06
      y += (ty - y) * 0.06
      for (const { p, d } of planes) p.style.transform = `translate3d(${(-x * d).toFixed(2)}px, ${(-y * d * 0.4).toFixed(2)}px, 0)`
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(loop) : 0
    }
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1
      ty = (e.clientY / window.innerHeight) * 2 - 1
      if (!raf) raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Each depth is its own composited plane, so parallax only moves
  // finished pictures around and never makes the browser redraw the SVG.
  const plane = (d: number, children: ReactNode) => (
    <div className={styles.plane} data-depth={d}>
      <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        {children}
      </svg>
    </div>
  )

  return (
    <div ref={rootRef} className={styles.scene} aria-hidden="true">
      <div
        className={styles.world}
        style={{ transform: `rotate(${v.rot}deg) scale(${v.zoom}) translate(${v.x}%, ${v.y}%)` }}
      >
        {plane(
          5,
          <>
            <defs>
              <linearGradient id="sky" x1="0" y1="0" x2="0" y2={SEA} gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#050B3A" />
                <stop offset="0.7" stopColor="#0A2394" />
                <stop offset="1" stopColor="#0B2FB8" />
              </linearGradient>
              <mask id="crescent">
                <circle cx="640" cy="215" r="44" fill="#fff" />
                <circle cx="660" cy="203" r="40" fill="#000" />
              </mask>
            </defs>
            <rect x="-80" y="-80" width={W + 160} height={SEA + 80} fill="url(#sky)" />
            {STARS.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#A8F7FF" opacity={s.o} />
            ))}
            <circle cx="640" cy="215" r="44" fill="#FFFFFF" opacity="0.92" mask="url(#crescent)" />
          </>,
        )}
        {plane(
          14,
          <>
            <path d={FAR} fill="#08207F" />
            <path d={MID} fill="#061661" />
          </>,
        )}
        {plane(
          24,
          <>
            <path d={NEAR} fill="#050E45" />
            {/* A ger on the steppe. */}
            <rect x="340" y="530" width="42" height="15" fill="#050B3A" />
            <path d="M335 531 Q361 509 387 531 Z" fill="#050B3A" />
            <rect x="358" y="535" width="7" height="10" fill="#A8F7FF" opacity="0.55" />
          </>,
        )}
        {plane(
          30,
          <>
            <defs>
              <linearGradient id="sea" x1="0" y1={SEA} x2="0" y2={H} gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#2FB4F5" />
                <stop offset="0.14" stopColor="#0B2FB8" />
                <stop offset="1" stopColor="#050B3A" />
              </linearGradient>
              {/* Fades the reflection with depth. */}
              <linearGradient id="reflect" x1="0" y1={SEA} x2="0" y2={SEA + 380} gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#fff" />
                <stop offset="1" stopColor="#000" />
              </linearGradient>
              <mask id="reflect-fade" maskUnits="userSpaceOnUse" x="-200" y={SEA - 10} width={W + 400} height="450">
                <rect x="-200" y={SEA - 10} width={W + 400} height="450" fill="url(#reflect)" />
              </mask>
              {/* The skyline and the moon's path, mirrored at the waterline. */}
              <g id="reflection" transform={`translate(0 ${SEA}) scale(1 -1)`}>
                <g fill="#A8F7FF">
                  {TOWERS.map(([x, w, h]) => (
                    <rect key={x} x={x} y={-h} width={w} height={h} />
                  ))}
                  <path d={CN_TOWER} />
                </g>
                <rect x="618" y="-170" width="44" height="160" fill="#FFFFFF" opacity="0.5" />
              </g>
              {BANDS.map((b, i) => (
                <clipPath key={i} id={`band-${i}`}>
                  <rect x="-200" y={SEA + b.y} width={W + 400} height={b.h} />
                </clipPath>
              ))}
            </defs>
            <rect x="-80" y={SEA} width={W + 160} height={H - SEA + 80} fill="url(#sea)" />
            <rect x="-80" y={SEA - 1} width={W + 160} height="2" fill="#A8F7FF" opacity="0.6" />
            {/* One opacity and one fade for all the bands together: the bands
                don't overlap, so this looks the same as fading each one and
                costs a single mask instead of one per band. */}
            <g opacity="0.24" mask="url(#reflect-fade)">
              {BANDS.map((b, i) => (
                <use key={i} href="#reflection" x={b.dx} clipPath={`url(#band-${i})`} />
              ))}
            </g>
          </>,
        )}
        <Water />
      </div>
      <div className={styles.tint} style={{ background: v.tint }} />
    </div>
  )
}
