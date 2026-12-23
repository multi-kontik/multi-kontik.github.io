import type { CSSProperties, ReactNode } from 'react'
import KeyHints from './KeyHints'
import TitleBar from './TitleBar'
import styles from './Section.module.css'

type Props = {
  title: string
  /** Gradient angle in degrees: each section sees the scene from its own angle. */
  angle?: number
  hints?: { key: string; label: string }[]
  confirm?: boolean
  children: ReactNode
}

// Frame shared by Skills, About and Contact: backdrop, title bar, key hints.
export default function Section({ title, angle = 200, hints, confirm, children }: Props) {
  return (
    <main className={styles.screen} style={{ '--angle': `${angle}deg` } as CSSProperties}>
      <TitleBar>{title}</TitleBar>
      {children}
      <KeyHints back="#/" extra={hints} confirm={confirm} />
    </main>
  )
}
