import { site } from '../content'
import styles from './HeroArt.module.css'

// Slot for an original illustration or a stylized photo of Aaron. Until one
// exists it shows an abstract placeholder: water lines and an initial.
// To fill it, render an <img> here (with real alt text) instead.
export default function HeroArt() {
  return (
    <div className={styles.slot} aria-hidden="true">
      <span className={styles.wave} />
      <span className={`${styles.wave} ${styles.wave2}`} />
      <span className={styles.initial}>{site.name.charAt(0)}</span>
    </div>
  )
}
