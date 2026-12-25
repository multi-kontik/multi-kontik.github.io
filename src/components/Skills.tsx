import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { menu, projects, skills, ui } from '../content'
import { play } from '../sound'
import { useListNav } from '../useListNav'
import Section from './Section'
import styles from './Skills.module.css'

const title = menu.find((m) => m.id === 'skills')!.label
const usedBy = (skill: string) => projects.filter((p) => p.skills.includes(skill))

export default function Skills() {
  const [tab, setTab] = useState(0)
  const [selected, setSelected] = useState(0)
  const panelRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([])

  const group = skills.tabs[tab]
  // Every project link in this tab, in reading order: what Up/Down walk through.
  const rows = useMemo(
    () =>
      group.items.map((skill) => ({ skill, uses: usedBy(skill), courses: skills.courses[skill] ?? [] })),
    [group],
  )
  const links = useMemo(() => rows.flatMap((r) => r.uses.map((p) => ({ skill: r.skill, project: p }))), [rows])
  linkRefs.current.length = links.length

  const switchTab = useCallback((next: number, focusTab: boolean) => {
    play('move')
    setTab(next)
    setSelected(0)
    if (focusTab) tabRefs.current[next]?.focus()
  }, [])

  // Left/Right switch tabs from anywhere on the screen, like shoulder buttons.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const target = e.target as HTMLElement
      if (target.closest('input, select, textarea, [contenteditable]')) return
      if (panelRef.current?.closest('[inert]')) return
      e.preventDefault()
      const n = skills.tabs.length
      const next = (tab + (e.key === 'ArrowRight' ? 1 : -1) + n) % n
      switchTab(next, target.getAttribute('role') === 'tab')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tab, switchTab])

  const open = useCallback(
    (i: number) => {
      const target = links[i]
      if (target) window.location.hash = `#/projects/${target.project.id}`
    },
    [links],
  )
  const itemProps = useListNav({
    count: Math.max(links.length, 1),
    selected,
    onSelect: setSelected,
    onConfirm: open,
    containerRef: panelRef,
    itemRefs: linkRefs,
    enabled: links.length > 0,
  })

  let index = 0
  return (
    <Section title={title} view="skills" hints={[ui.tabHint]}>
      <div className={styles.tabs} role="tablist" aria-label={ui.skills.tabsLabel}>
        {skills.tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={i === tab}
            aria-controls="skills-panel"
            tabIndex={i === tab ? 0 : -1}
            className={i === tab ? `${styles.tab} ${styles.tabOn}` : styles.tab}
            onClick={() => switchTab(i, false)}
          >
            <span className={styles.tabFace} aria-hidden="true" />
            <span className={styles.tabLabel}>{t.label}</span>
          </button>
        ))}
      </div>

      <div ref={panelRef} id="skills-panel" role="tabpanel" aria-labelledby={`tab-${group.id}`} className={styles.panel}>
        <ul key={group.id} className={styles.rows}>
          {rows.map((r, row) => (
            <li key={r.skill} className={styles.row} style={{ '--i': row } as CSSProperties}>
              <span className={styles.skill}>{r.skill}</span>
              {r.uses.length + r.courses.length > 0 && (
                <div className={styles.uses}>
                  <span className={styles.usedIn}>{ui.skills.usedIn}</span>
                  <ul className={styles.links}>
                    {r.uses.map((p) => {
                      const i = index++
                      return (
                        <li key={p.id}>
                          <a
                            ref={(el) => {
                              linkRefs.current[i] = el
                            }}
                            href={`#/projects/${p.id}`}
                            className={i === selected ? `${styles.link} ${styles.selected}` : styles.link}
                            aria-current={i === selected ? 'true' : undefined}
                            {...itemProps(i)}
                          >
                            <span className={styles.linkTitle}>{p.title}</span>
                            <span className={styles.linkKind}>{p.kind}</span>
                          </a>
                        </li>
                      )
                    })}
                    {/* Courses have no page here, so they are labels, not links. */}
                    {r.courses.map((c) => (
                      <li key={c} className={styles.course}>
                        <span className={styles.linkTitle}>{c}</span>
                        <span className={styles.linkKind}>{ui.skills.course}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
