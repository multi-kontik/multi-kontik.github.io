import { about, menu, ui } from '../content'
import HeroArt from './HeroArt'
import Section from './Section'
import styles from './About.module.css'

const title = menu.find((m) => m.id === 'about')!.label

export default function About() {
  const e = about.education
  return (
    <Section title={title} view="about" confirm={false}>
      <div className={styles.layout}>
        <article className={styles.panel}>
          <div className={styles.photo}>
            <HeroArt />
          </div>
          <div className={styles.text}>
            {about.bio.map((p) => (
              <p key={p} className={styles.bio}>
                {p}
              </p>
            ))}

            <h2 className={styles.label}>{ui.about.education}</h2>
            <p className={styles.entryTitle}>{e.school}</p>
            <p className={styles.entryMeta}>
              {e.degree}
              <br />
              {e.dates}. {e.gpa}
            </p>

            <h2 className={styles.label}>{ui.about.leadership}</h2>
            <ul className={styles.entries}>
              {about.leadership.map((l) => (
                <li key={l.role}>
                  <p className={styles.entryTitle}>{l.role}</p>
                  <p className={styles.entryMeta}>
                    {l.org}. {l.dates}
                  </p>
                  <p className={styles.entryDetail}>{l.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </Section>
  )
}
