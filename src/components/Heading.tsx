import { useEffect, useRef, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  className?: string
  level?: 'h1' | 'h2'
  id?: string
}

// A view's main heading. It takes focus on mount so keyboard and screen
// reader users land on the new view after navigation.
export default function Heading({ children, className, level: Tag = 'h1', id }: Props) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])
  return (
    <Tag ref={ref} tabIndex={-1} className={className} id={id}>
      {children}
    </Tag>
  )
}
