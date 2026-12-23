import type { ReactNode } from 'react'
import Heading from './Heading'
import styles from './TitleBar.module.css'

// Slanted dark bar at top left holding the section's h1.
export default function TitleBar({ children }: { children: ReactNode }) {
  return (
    <header className={styles.titlebar}>
      <Heading className={styles.title}>{children}</Heading>
    </header>
  )
}
