import { useEffect, useRef, type ReactNode } from 'react'

// The page's h1. It takes focus on mount so keyboard and screen reader users
// land on the new section after navigation.
export default function Heading({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])
  return (
    <h1 ref={ref} tabIndex={-1} className={className}>
      {children}
    </h1>
  )
}
