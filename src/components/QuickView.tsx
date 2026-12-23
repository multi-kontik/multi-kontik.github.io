import { about, contact, projects, site, skills, ui } from '../content'
import Heading from './Heading'
import styles from './QuickView.module.css'

const L = ui.project
const usedBy = (skill: string) => projects.filter((p) => p.skills.includes(skill)).map((p) => p.title)

// The whole site on one plain page: no animation, no tilt, real headings.
export default function QuickView() {
  const e = about.education
  return (
    <main className={styles.page}>
      <p>
        <a href="#/">{ui.quick.back}</a>
      </p>
      <Heading className={styles.name}>{site.fullName}</Heading>
      <p className={styles.lead}>{site.tagline}</p>
      <p className={styles.note}>{ui.quick.intro}</p>

      <h2>{ui.quick.contact}</h2>
      <ul className={styles.contact}>
        <li>
          {ui.contact.email}: <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </li>
        <li>
          {ui.contact.github}: <a href={contact.github}>{contact.github.replace(/^https?:\/\//, '')}</a>
        </li>
        <li>
          {ui.contact.linkedin}: <a href={contact.linkedin}>{contact.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a>
        </li>
        <li>
          <a href={contact.resume}>{ui.contact.resume}</a>
        </li>
      </ul>

      <h2>{ui.quick.projects}</h2>
      {projects.map((p) => (
        <article key={p.id} className={styles.project}>
          <h3>{p.title}</h3>
          <p className={styles.meta}>{p.kind}</p>
          <p>{p.summary}</p>
          {p.credit && (
            <p>
              <a href={p.credit.href}>{p.credit.text}</a>
            </p>
          )}
          <dl>
            {p.problem && (
              <>
                <dt>{L.problem}</dt>
                <dd>{p.problem}</dd>
              </>
            )}
            <dt>{L.whatIDid}</dt>
            <dd>{p.whatIDid}</dd>
            <dt>{L.stack}</dt>
            <dd>{p.stack.join(', ')}</dd>
            {(p.result ?? p.status) && (
              <>
                <dt>{L.result}</dt>
                <dd>{p.result ?? p.status}</dd>
              </>
            )}
          </dl>
          {p.links.length > 0 && (
            <ul>
              {p.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}

      <h2>{ui.quick.skills}</h2>
      {skills.tabs.map((t) => (
        <section key={t.id}>
          <h3>{t.label}</h3>
          <ul>
            {t.items.map((s) => {
              const uses = usedBy(s)
              return (
                <li key={s}>
                  {s}
                  {uses.length > 0 && (
                    <span className={styles.meta}>
                      {' '}
                      ({ui.skills.usedIn} {uses.join(', ')})
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <h2>{ui.quick.about}</h2>
      {about.bio.map((b) => (
        <p key={b}>{b}</p>
      ))}
      <h3>{ui.about.education}</h3>
      <p>
        {e.school}. {e.degree}. {e.dates}. {e.gpa}.
      </p>
      <h3>{ui.about.leadership}</h3>
      {about.leadership.map((l) => (
        <div key={l.role}>
          <p className={styles.entry}>
            <strong>{l.role}</strong>, {l.org}. {l.dates}.
          </p>
          <p>{l.detail}</p>
        </div>
      ))}
    </main>
  )
}
