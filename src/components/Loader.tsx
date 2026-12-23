import { useEffect, useRef, useState } from 'react'
import { ui } from '../content'
import styles from './Loader.module.css'

const MAX_MS = 1000 // never hold the visitor longer than this
const MIN_MS = 450 // long enough not to flash

/**
 * First-visit loader. The bar tracks real work: the two font faces and the
 * page's load event. It gives up waiting after 1s either way.
 */
export default function Loader({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let alive = true
    let done = 0
    let finished = false
    const started = performance.now()
    const finish = () => {
      if (finished || !alive) return
      finished = true
      setProgress(1)
      const wait = Math.max(0, MIN_MS - (performance.now() - started))
      setTimeout(() => alive && setLeaving(true), wait + 150)
    }
    const pageLoaded =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise<void>((r) => window.addEventListener('load', () => r(), { once: true }))
    const tasks: Promise<unknown>[] = [
      document.fonts?.load('italic 900 1em "Archivo Variable"') ?? Promise.resolve(),
      document.fonts?.load('400 1em "Archivo Variable"') ?? Promise.resolve(),
      pageLoaded,
    ]
    tasks.forEach((t) =>
      t
        .catch(() => undefined)
        .then(() => {
          if (!alive) return
          done++
          setProgress(done / tasks.length)
          if (done === tasks.length) finish()
        }),
    )
    const cap = setTimeout(finish, MAX_MS)
    return () => {
      alive = false
      clearTimeout(cap)
    }
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!leaving || !el) return
    const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease', fill: 'forwards' })
    a.onfinish = onDone
    return () => a.cancel()
  }, [leaving, onDone])

  return (
    <div ref={ref} className={styles.loader} aria-hidden="true">
      <div className={styles.corner}>
        <span className={styles.text}>{ui.loading}</span>
        <span className={styles.track}>
          <span className={styles.bar} style={{ transform: `scaleX(${progress})` }} />
        </span>
      </div>
    </div>
  )
}
