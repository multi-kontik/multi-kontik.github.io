import { useSyncExternalStore } from 'react'
import { ui } from '../content'
import { isSoundOn, setSoundOn, subscribe } from '../sound'
import styles from './SoundToggle.module.css'

// Visible on/off switch for sound effects. Off until the visitor turns it on.
export default function SoundToggle() {
  const on = useSyncExternalStore(subscribe, isSoundOn)
  return (
    <button type="button" className={styles.toggle} aria-pressed={on} onClick={() => setSoundOn(!on)}>
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
        {on ? (
          <path d="M16 8.5c1.2 1 1.8 2.2 1.8 3.5s-.6 2.5-1.8 3.5M18.5 6c2 1.6 3 3.6 3 6s-1 4.4-3 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        ) : (
          <path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        )}
      </svg>
      <span>
        {ui.sound.label}: {on ? ui.sound.on : ui.sound.off}
      </span>
    </button>
  )
}
