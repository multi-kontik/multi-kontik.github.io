import type { ReactNode } from 'react'
import KeyHints from './KeyHints'
import Scene, { type View } from './Scene'
import TitleBar from './TitleBar'
import styles from './Section.module.css'

type Props = {
  title: string
  /** Which crop of the scene sits behind this section. */
  view: View
  hints?: { key: string; label: string }[]
  confirm?: boolean
  children: ReactNode
}

// Frame shared by Skills, About and Contact: scene, title bar, key hints.
export default function Section({ title, view, hints, confirm, children }: Props) {
  return (
    <main className={styles.screen}>
      <Scene view={view} />
      <TitleBar>{title}</TitleBar>
      {children}
      <KeyHints back="#/" extra={hints} confirm={confirm} />
    </main>
  )
}
