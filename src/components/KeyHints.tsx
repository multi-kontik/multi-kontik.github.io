import { ui } from '../content'
import styles from './KeyHints.module.css'

// Key hints at bottom right. With a back target, the Esc hint is also a link,
// and on touch screens it becomes a plain Back button. Leave out the Enter
// hint (confirm={false}) where Enter does nothing.
type Props = {
  back?: string
  confirm?: boolean
  extra?: { key: string; label: string }[]
}

export default function KeyHints({ back, confirm = true, extra = [] }: Props) {
  const [enter, esc] = ui.keyHints
  return (
    <div className={back ? styles.hints : `${styles.hints} ${styles.keysOnly}`}>
      {extra.map((h) => (
        <span key={h.key} className={`${styles.hint} ${styles.enter}`}>
          <kbd>{h.key}</kbd> {h.label}
        </span>
      ))}
      {confirm && (
        <span className={`${styles.hint} ${styles.enter}`}>
          <kbd>{enter.key}</kbd> {enter.label}
        </span>
      )}
      {back ? (
        <a className={`${styles.hint} ${styles.back}`} href={back}>
          <kbd>{esc.key}</kbd> {esc.label}
        </a>
      ) : (
        <span className={styles.hint}>
          <kbd>{esc.key}</kbd> {esc.label}
        </span>
      )}
    </div>
  )
}
