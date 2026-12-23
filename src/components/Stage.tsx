import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { prefersReducedMotion, toKeyframes, wipeCrestFrames, wipeFrames } from '../liquid'

type Route = string[]
type Transition = { id: number; from: Route; dir: 'forward' | 'back'; scrollY: number }

const sectionOf = (r: Route) => r[0] ?? ''
const WIPE: KeyframeAnimationOptions = { duration: 400, easing: 'cubic-bezier(0.7, 0, 0.25, 1)', fill: 'both' }

/**
 * Renders the current route. When the top-level section changes, the old
 * screen stays mounted for one wipe: going forward, the new screen is
 * revealed over it by a liquid-edged mask; going back to the menu, the
 * section is wiped away the same way in reverse. Moves inside a section
 * (a project's detail panel) don't wipe.
 */
export default function Stage({ route, render }: { route: Route; render: (r: Route) => ReactNode }) {
  const [current, setCurrent] = useState(route)
  const [t, setT] = useState<Transition | null>(null)

  // Start a transition in the same render the route changes, so no frame
  // ever shows the new screen without the old one behind it.
  if (route.join('/') !== current.join('/')) {
    if (sectionOf(route) !== sectionOf(current)) {
      setT({
        id: (t?.id ?? 0) + 1,
        from: current,
        dir: sectionOf(route) === '' ? 'back' : 'forward',
        scrollY: window.scrollY,
      })
    }
    setCurrent(route)
  }

  const leavingRef = useRef<HTMLDivElement>(null)
  const currentRef = useRef<HTMLDivElement>(null)
  const crestRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!t) return
    const leaving = leavingRef.current
    const entering = currentRef.current
    if (!leaving || !entering) return

    // The old screen can't be used while it leaves; the new one can.
    leaving.toggleAttribute('inert', true)
    entering.toggleAttribute('inert', false)
    leaving.scrollTop = t.scrollY // keep the old screen where it was scrolled
    window.scrollTo(0, 0)

    const target = t.dir === 'forward' ? entering : leaving
    const direction: PlaybackDirection = t.dir === 'forward' ? 'normal' : 'reverse'
    const anims: Animation[] = []
    if (prefersReducedMotion()) {
      anims.push(target.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease', fill: 'both', direction }))
    } else {
      anims.push(target.animate(toKeyframes(wipeFrames()), { ...WIPE, direction }))
      if (crestRef.current) anims.push(crestRef.current.animate(toKeyframes(wipeCrestFrames()), { ...WIPE, direction }))
    }
    const id = t.id
    anims[0].onfinish = () => setT((cur) => (cur?.id === id ? null : cur))
    return () => anims.forEach((a) => a.cancel())
  }, [t])

  return (
    <>
      {t && (
        <div key={`layer:${sectionOf(t.from)}`} ref={leavingRef} className={`layer leaving ${t.dir}`}>
          {render(t.from)}
        </div>
      )}
      <div key={`layer:${sectionOf(current)}`} ref={currentRef} className={t ? `layer entering ${t.dir}` : 'layer'}>
        {render(current)}
      </div>
      {t && <div ref={crestRef} className="crest" aria-hidden="true" />}
    </>
  )
}
