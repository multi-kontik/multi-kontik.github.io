import { useCallback, useEffect, useRef, useState } from 'react'
import { contact, menu, ui } from '../content'
import { play } from '../sound'
import { useListNav } from '../useListNav'
import Section from './Section'
import styles from './Contact.module.css'

const title = menu.find((m) => m.id === 'contact')!.label
const C = ui.contact

// Shown without the scheme, "www." or a trailing slash.
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

type Row = { id: string; label: string; value: string; href?: string }
const ROWS: Row[] = [
  { id: 'email', label: C.email, value: contact.email },
  { id: 'github', label: C.github, value: bare(contact.github), href: contact.github },
  { id: 'linkedin', label: C.linkedin, value: bare(contact.linkedin), href: contact.linkedin },
  { id: 'resume', label: C.resume, value: C.resumeNote, href: contact.resume },
]

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older or locked-down browsers: fall back to a hidden textarea.
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
    ta.remove()
    return ok
  }
}

export default function Contact() {
  const [selected, setSelected] = useState(0)
  const [copy, setCopy] = useState<'idle' | 'done' | 'failed'>('idle')
  const listRef = useRef<HTMLUListElement>(null)
  const rowRefs = useRef<(HTMLAnchorElement | HTMLButtonElement | null)[]>([])

  // The "Copied" label goes back to "Copy" after a few seconds.
  useEffect(() => {
    if (copy !== 'done') return
    const t = setTimeout(() => setCopy('idle'), 2500)
    return () => clearTimeout(t)
  }, [copy])

  const copyEmail = useCallback(async () => {
    const ok = await copyText(contact.email)
    if (ok) play('confirm')
    setCopy(ok ? 'done' : 'failed')
  }, [])

  // Enter does what a click on the selected row does.
  const activate = useCallback((i: number) => rowRefs.current[i]?.click(), [])
  const itemProps = useListNav({
    count: ROWS.length,
    selected,
    onSelect: setSelected,
    onConfirm: activate,
    containerRef: listRef,
    itemRefs: rowRefs,
  })

  return (
    <Section title={title} view="contact">
      <div className={styles.inbox}>
        <div className={styles.head}>
          <span className={styles.headTitle}>{C.inbox}</span>
          <span className={styles.count}>{ROWS.length}</span>
        </div>
        <ul ref={listRef} className={styles.rows}>
          {ROWS.map((r, i) => {
            const cls = i === selected ? `${styles.row} ${styles.selected}` : styles.row
            const common = {
              className: cls,
              'aria-current': i === selected ? ('true' as const) : undefined,
              ...itemProps(i),
            }
            const body = (
              <>
                <span className={styles.dot} aria-hidden="true" />
                <span className={styles.label}>{r.label}</span>
                <span className={styles.value}>{r.value}</span>
                <span className={styles.action} aria-hidden="true">
                  {r.href ? C.open : copy === 'done' ? C.copied : C.copy}
                </span>
              </>
            )
            return (
              <li key={r.id}>
                {r.href ? (
                  <a
                    ref={(el) => {
                      rowRefs.current[i] = el
                    }}
                    href={r.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    {...common}
                  >
                    {body}
                  </a>
                ) : (
                  <button
                    ref={(el) => {
                      rowRefs.current[i] = el
                    }}
                    type="button"
                    onClick={copyEmail}
                    aria-label={`${C.copy} ${r.label}: ${r.value}`}
                    {...common}
                  >
                    {body}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
        <p className={styles.status} role="status">
          {copy === 'done' ? C.copiedLong : copy === 'failed' ? C.copyFailed : ''}
        </p>
      </div>
    </Section>
  )
}
