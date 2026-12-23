import { useEffect, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import { play } from './sound'

// Last pointer position the window saw. When a list re-renders under a resting
// mouse, the browser sends a hover event at the same spot; comparing against
// this ignores it, so the selection stays where the user left it.
let lastPointer = { x: NaN, y: NaN }
if (typeof window !== 'undefined') {
  // Bubble phase, so item handlers see the previous position first.
  window.addEventListener('pointermove', (e) => {
    lastPointer = { x: e.clientX, y: e.clientY }
  })
}

type Options = {
  count: number
  selected: number
  onSelect: (index: number) => void
  onConfirm: (index: number) => void
  /** Wraps the items. Keys typed in other controls outside it are left alone. */
  containerRef: RefObject<HTMLElement>
  itemRefs: RefObject<(HTMLElement | null)[]>
  enabled?: boolean
}

/**
 * One selection state for keyboard, mouse and touch.
 * Up/Down move and focus, Enter confirms the selected item (even if the mouse
 * moved the selection away from the focused one), hover selects, tap selects.
 * Returns props to spread on each item.
 */
export function useListNav({ count, selected, onSelect, onConfirm, containerRef, itemRefs, enabled = true }: Options) {
  useEffect(() => {
    if (!enabled) return
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      // A screen that is leaving (wiped away, inert) takes no input.
      if (containerRef.current?.closest('[inert]')) return
      const target = e.target as HTMLElement
      if (target.closest('input, select, textarea, [contenteditable]')) return

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const next = (selected + (e.key === 'ArrowDown' ? 1 : -1) + count) % count
        if (next !== selected) play('move')
        onSelect(next)
        itemRefs.current?.[next]?.focus()
      } else if (e.key === 'Enter') {
        // Enter on some other control (a tab, the Back hint, Quick view)
        // does what that control does.
        const isItem = itemRefs.current?.some((el) => el && el.contains(target))
        if (target.closest('a, button') && !isItem) return
        e.preventDefault()
        onConfirm(selected)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [count, selected, onSelect, onConfirm, containerRef, itemRefs, enabled])

  return (i: number) => ({
    onPointerMove: (e: ReactPointerEvent) => {
      const moved = e.clientX !== lastPointer.x || e.clientY !== lastPointer.y
      if (e.pointerType !== 'mouse' || i === selected || !moved) return
      play('move')
      onSelect(i)
      // If the keyboard was in the list, bring focus along so the focus ring
      // and the selection never point at different items.
      if (containerRef.current?.contains(document.activeElement)) {
        itemRefs.current?.[i]?.focus({ preventScroll: true })
      }
    },
    onPointerDown: () => onSelect(i),
    onFocus: () => onSelect(i),
  })
}
