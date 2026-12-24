import { useCallback, useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { menu, projects, ui, type Project } from '../content'
import { useListNav } from '../useListNav'
import Heading from './Heading'
import KeyHints from './KeyHints'
import Scene from './Scene'
import TitleBar from './TitleBar'
import styles from './Projects.module.css'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const roman = (n: number) => ROMAN[n - 1] ?? String(n)

const title = menu.find((m) => m.id === 'projects')!.label

type Props = {
  detail?: string
  selected: number
  onSelect: (index: number) => void
}

export default function Projects({ detail, selected, onSelect }: Props) {
  const open = projects.find((p) => p.id === detail)
  const listRef = useRef<HTMLDivElement>(null)
  const rowRefs = useRef<(HTMLAnchorElement | null)[]>([])

  const confirm = useCallback((i: number) => {
    window.location.hash = `#/projects/${projects[i].id}`
  }, [])
  const itemProps = useListNav({
    count: projects.length,
    selected,
    onSelect,
    onConfirm: confirm,
    containerRef: listRef,
    itemRefs: rowRefs,
    enabled: !open,
  })

  // While the panel is open the list behind it is out of reach: no focus, no
  // clicks, hidden from screen readers. (React 18 has no inert prop.)
  useEffect(() => {
    listRef.current?.toggleAttribute('inert', !!open)
  }, [open])

  // Closing the panel puts focus back on the row it was opened from.
  const wasOpen = useRef(false)
  useEffect(() => {
    if (open) {
      wasOpen.current = true
    } else if (wasOpen.current) {
      wasOpen.current = false
      rowRefs.current[selected]?.focus({ preventScroll: true })
    }
  }, [open, selected])

  return (
    <main className={styles.screen}>
      <Scene view="projects" />
      <div ref={listRef} className={open ? `${styles.list} ${styles.dimmed}` : styles.list}>
        <TitleBar>{title}</TitleBar>

        <ol className={styles.rows}>
          {projects.map((p, i) => (
            <li key={p.id} style={{ '--i': i } as CSSProperties}>
              <a
                ref={(el) => {
                  rowRefs.current[i] = el
                }}
                href={`#/projects/${p.id}`}
                className={i === selected ? `${styles.row} ${styles.selected}` : styles.row}
                aria-current={i === selected ? 'true' : undefined}
                {...itemProps(i)}
              >
                <span className={styles.plate} aria-hidden="true" />
                <span className={styles.flip} aria-hidden="true" />
                <span className={styles.cap} aria-hidden="true" />
                <span className={styles.num} aria-hidden="true">
                  {roman(i + 1)}
                </span>
                <span className={styles.text}>
                  <span className={styles.name}>{p.title}</span>
                  <span className={styles.kind}>{p.kind}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>

      {open && <Detail key={open.id} project={open} number={projects.indexOf(open) + 1} />}

      <KeyHints back={open ? '#/projects' : '#/'} confirm={!open} />
    </main>
  )
}

function Block({ label, feature, children }: { label: string; feature?: boolean; children: ReactNode }) {
  return (
    <section className={feature ? `${styles.block} ${styles.feature}` : styles.block}>
      <h2>{label}</h2>
      {children}
    </section>
  )
}

function Detail({ project: p, number }: { project: Project; number: number }) {
  const L = ui.project
  const result = p.result ?? p.status
  return (
    <div className={styles.panelWrap}>
      <article className={styles.panel} aria-labelledby="project-title">
        <div className={styles.panelInner}>
          <p className={styles.kicker}>
            <span className={styles.kickerNum} aria-hidden="true">
              {roman(number)}
            </span>
            {p.kind}
          </p>
          {/* h1 while open: the list's h1 is inert behind the panel. */}
          <Heading level="h1" id="project-title" className={styles.panelTitle}>
            {p.title}
          </Heading>
          <p className={styles.lead}>{p.summary}</p>
          {p.credit && (
            <p className={styles.credit}>
              <a href={p.credit.href} target="_blank" rel="noopener noreferrer">
                {p.credit.text}
              </a>
            </p>
          )}

          <div className={p.images?.length ? `${styles.body} ${styles.withMedia}` : styles.body}>
            <div>
              {p.problem && (
                <Block label={L.problem}>
                  <p>{p.problem}</p>
                </Block>
              )}
              <Block label={L.whatIDid} feature>
                <p>{p.whatIDid}</p>
              </Block>
              <Block label={L.stack}>
                <ul className={styles.chips}>
                  {p.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </Block>
              {result && (
                <Block label={L.result}>
                  <p>{result}</p>
                </Block>
              )}
              {p.links.length > 0 && (
                <Block label={L.links}>
                  <ul className={styles.links}>
                    {p.links.map((l) => (
                      <li key={l.href}>
                        <a href={l.href} target="_blank" rel="noopener noreferrer">
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </Block>
              )}
            </div>
            {p.images?.length ? (
              <div className={styles.media}>
                {p.images.map((img) => (
                  <img key={img.src} src={img.src} alt={img.alt} width={640} height={1374} loading="lazy" />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </article>
    </div>
  )
}
