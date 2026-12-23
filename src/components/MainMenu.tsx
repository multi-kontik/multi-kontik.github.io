import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { menu, site, ui } from '../content'
import { prefersReducedMotion, splashCrestFrames, splashFrames, toKeyframes } from '../liquid'
import { useListNav } from '../useListNav'
import Heading from './Heading'
import KeyHints from './KeyHints'
import Scene from './Scene'
import styles from './MainMenu.module.css'

type Point = [x: number, y: number]

type Look = {
  rot: number // rotation in degrees; the stack fans from -14 to +4
  shift: number // horizontal offset in em, so the stack is not a straight column
  size: number // font size relative to the menu's base size
  wedge: Point[] // selection outline in % of the item box, tip first
}

// One look per menu item, in menu order. Each wedge has its own shape.
const LOOKS: Look[] = [
  { rot: -14, shift: 0, size: 1, wedge: [[0, 62], [96, 4], [92, 52], [94, 97]] },
  { rot: -7, shift: 0.9, size: 0.9, wedge: [[0, 48], [93, 8], [95, 60], [90, 94]] },
  { rot: -1.5, shift: 0.35, size: 0.86, wedge: [[0, 56], [94, 2], [91, 46], [95, 100]] },
  { rot: 4, shift: 1.2, size: 0.82, wedge: [[0, 44], [95, 6], [93, 58], [91, 92]] },
]

const poly = (pts: Point[]) => `polygon(${pts.map(([x, y]) => `${x}% ${y}%`).join(', ')})`
// Same points pushed to the right edge: the hidden state the wedge sweeps out from.
const collapsed = (pts: Point[]) => poly(pts.map(([, y]) => [100, y]))
// The accent edge sits just right of the wedge's right-hand side.
const edge = (pts: Point[]) => poly(pts.map(([x, y], i) => [i === 0 ? x : Math.min(100, x + 4), y]))

function lookStyle(look: Look): CSSProperties {
  return {
    '--rot': `${look.rot}deg`,
    '--shift': `${look.shift}em`,
    '--size': look.size,
    '--wedge': poly(look.wedge),
    '--wedge-off': collapsed(look.wedge),
    '--edge': edge(look.wedge),
  } as CSSProperties
}

type Props = {
  selected: number
  onSelect: (index: number) => void
  /** Play the intro: white screen, items appear in turn, a splash wipes down. */
  intro?: boolean
  /** Hold the intro on its white screen (while the loader is up). */
  introPaused?: boolean
  onIntroDone?: () => void
}

const SPLASH: KeyframeAnimationOptions = {
  duration: 440,
  delay: 520, // after the last item has appeared
  easing: 'cubic-bezier(0.6, 0, 0.3, 1)',
  fill: 'both',
}

export default function MainMenu({ selected, onSelect, intro = false, introPaused = false, onIntroDone }: Props) {
  const navRef = useRef<HTMLElement>(null)
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([])

  const confirm = useCallback((i: number) => {
    window.location.hash = `#/${menu[i].id}`
  }, [])
  const itemProps = useListNav({
    count: menu.length,
    selected,
    onSelect,
    onConfirm: confirm,
    containerRef: navRef,
    itemRefs: linkRefs,
  })

  // Intro. Wait for the display font (at most 400ms) so the items don't
  // change shape mid-animation, then run the sequence.
  const introRef = useRef<HTMLDivElement>(null)
  const splashCrestRef = useRef<HTMLDivElement>(null)
  const [run, setRun] = useState(false)
  useEffect(() => {
    if (!intro || introPaused) return
    let live = true
    Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 400))]).then(() => live && setRun(true))
    return () => {
      live = false
    }
  }, [intro, introPaused])
  useEffect(() => {
    const el = introRef.current
    if (!run || !el) return
    const anims: Animation[] = []
    if (prefersReducedMotion()) {
      anims.push(el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, delay: 150, easing: 'ease', fill: 'both' }))
    } else {
      anims.push(el.animate(toKeyframes(splashFrames()), SPLASH))
      if (splashCrestRef.current) anims.push(splashCrestRef.current.animate(toKeyframes(splashCrestFrames()), SPLASH))
    }
    anims[0].onfinish = () => onIntroDone?.()
    return () => anims.forEach((a) => a.cancel())
  }, [run, onIntroDone])

  return (
    <main className={styles.screen}>
      <Scene view="menu" />
      <header className={styles.nameplate}>
        <Heading className={styles.name}>{site.name}</Heading>
        <p className={styles.tagline}>{site.tagline}</p>
      </header>

      {/* Early in the tab order: the plain one-page version. */}
      <a className={styles.quick} href="#/quick">
        {ui.quickView}
      </a>

      <nav ref={navRef} className={styles.menu} aria-label={ui.menuLabel}>
        <ul>
          {menu.map((item, i) => (
            <li key={item.id} style={lookStyle(LOOKS[i])} className={i === selected ? styles.current : undefined}>
              <a
                ref={(el) => {
                  linkRefs.current[i] = el
                }}
                href={`#/${item.id}`}
                className={i === selected ? `${styles.item} ${styles.selected}` : styles.item}
                aria-current={i === selected ? 'true' : undefined}
                {...itemProps(i)}
              >
                <span className={styles.edge} aria-hidden="true" />
                <span className={styles.wedge} aria-hidden="true" />
                <span className={styles.label}>{item.label}</span>
                <span className={styles.hit} aria-hidden="true">
                  {item.label}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <KeyHints />

      {intro && (
        // Same layout classes as the real menu, so these items sit exactly on
        // top of the real ones and seem to change colour as the splash passes.
        <>
          <div ref={introRef} className={run ? `${styles.intro} ${styles.run}` : styles.intro} aria-hidden="true">
            <div className={styles.menu}>
              <ul>
                {menu.map((item, i) => (
                  <li key={item.id} style={lookStyle(LOOKS[i])}>
                    <span className={`${styles.item} ${styles.introItem}`} style={{ '--n': i } as CSSProperties}>
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div ref={splashCrestRef} className={styles.splashCrest} aria-hidden="true" />
        </>
      )}
    </main>
  )
}
