import { useEffect, useRef, type CSSProperties } from 'react'
import { menu, site, ui } from '../content'
import Heading from './Heading'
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

// Last pointer position the window saw. When the menu re-renders under a
// resting mouse, the browser sends a hover event at the same spot; comparing
// against this ignores it, so the selection stays where the user left it.
let lastPointer = { x: NaN, y: NaN }
if (typeof window !== 'undefined') {
  // Bubble phase, so item handlers below see the previous position first.
  window.addEventListener('pointermove', (e) => {
    lastPointer = { x: e.clientX, y: e.clientY }
  })
}
const pointerMoved = (e: { clientX: number; clientY: number }) =>
  e.clientX !== lastPointer.x || e.clientY !== lastPointer.y

type Props = {
  selected: number
  onSelect: (index: number) => void
}

export default function MainMenu({ selected, onSelect }: Props) {
  const navRef = useRef<HTMLElement>(null)
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const target = e.target as HTMLElement
      // Leave other controls (future sound toggle, Quick view link) alone.
      const inOtherControl = target.closest('a, button, input, select, textarea') && !navRef.current?.contains(target)
      if (inOtherControl) return

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const step = e.key === 'ArrowDown' ? 1 : -1
        const next = (selected + step + menu.length) % menu.length
        onSelect(next)
        linkRefs.current[next]?.focus()
      } else if (e.key === 'Enter') {
        // Confirm whatever is selected, even if the mouse moved the selection
        // away from the focused link: one selection state for all inputs.
        e.preventDefault()
        window.location.hash = `#/${menu[selected].id}`
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected, onSelect])

  return (
    <main className={styles.screen}>
      <header className={styles.nameplate}>
        <Heading className={styles.name}>{site.name}</Heading>
        <p className={styles.tagline}>{site.tagline}</p>
      </header>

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
                onPointerMove={(e) => {
                  if (e.pointerType !== 'mouse' || i === selected || !pointerMoved(e)) return
                  onSelect(i)
                  // If the keyboard was in the menu, bring focus along so the
                  // focus ring and the wedge never point at different items.
                  if (navRef.current?.contains(document.activeElement)) {
                    linkRefs.current[i]?.focus({ preventScroll: true })
                  }
                }}
                onPointerDown={() => onSelect(i)}
                onFocus={() => onSelect(i)}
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

      <p className={styles.hints}>
        {ui.keyHints.map((h) => (
          <span key={h.key} className={styles.hint}>
            <kbd>{h.key}</kbd> {h.label}
          </span>
        ))}
      </p>
    </main>
  )
}
