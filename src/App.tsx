import { useCallback, useEffect, useState } from 'react'
import { about, contact, menu, projects, skills, ui } from './content'
import { useRoute } from './router'
import Heading from './components/Heading'
import MainMenu from './components/MainMenu'

function Projects({ detail }: { detail?: string }) {
  const p = projects.find((x) => x.id === detail)
  if (p) {
    return (
      <>
        <Heading>{p.title}</Heading>
        <p>{p.kind}</p>
        {p.credit && (
          <p>
            <a href={p.credit.href}>{p.credit.text}</a>
          </p>
        )}
        {p.status && <p>Status: {p.status}</p>}
        {p.problem && (
          <>
            <h2>Problem</h2>
            <p>{p.problem}</p>
          </>
        )}
        <h2>What I did</h2>
        <p>{p.whatIDid}</p>
        <h2>Stack</h2>
        <p>{p.stack.join(', ')}</p>
        {p.result && (
          <>
            <h2>Result</h2>
            <p>{p.result}</p>
          </>
        )}
        {p.images?.map((img) => (
          <img key={img.src} src={img.src} alt={img.alt} width={640} loading="lazy" />
        ))}
        {p.links.length > 0 && (
          <ul>
            {p.links.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        )}
      </>
    )
  }
  return (
    <>
      <Heading>Projects</Heading>
      <ol>
        {projects.map((x) => (
          <li key={x.id}>
            <a href={`#/projects/${x.id}`}>{x.title}</a> <span>{x.kind}</span>
          </li>
        ))}
      </ol>
    </>
  )
}

function Skills() {
  return (
    <>
      <Heading>Skills</Heading>
      {skills.tabs.map((t) => (
        <section key={t.id}>
          <h2>{t.label}</h2>
          <ul>
            {t.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}

function About() {
  return (
    <>
      <Heading>About</Heading>
      {about.bio.map((b) => (
        <p key={b}>{b}</p>
      ))}
      <p>{about.education}</p>
    </>
  )
}

function Contact() {
  return (
    <>
      <Heading>Contact</Heading>
      <ul>
        <li>Email: <a href={`mailto:${contact.email}`}>{contact.email}</a></li>
        <li>GitHub: <a href={contact.github}>{contact.github}</a></li>
        <li>LinkedIn: <a href={contact.linkedin}>{contact.linkedin}</a></li>
        <li><a href={contact.resume}>Resume (PDF)</a></li>
      </ul>
    </>
  )
}

export default function App() {
  const [section, detail] = useRoute()

  // Menu selection lives here so it survives a trip into a section:
  // coming back from Skills leaves Skills selected.
  const [selected, setSelected] = useState(0)
  const onSelect = useCallback((i: number) => setSelected(i), [])
  useEffect(() => {
    const i = menu.findIndex((m) => m.id === section)
    if (i >= 0) setSelected(i)
  }, [section])

  // Esc goes up one level: detail to list, section to menu.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !section) return
      window.location.hash = detail ? `#/${section}` : '#/'
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [section, detail])

  let page
  switch (section) {
    case 'projects':
      page = <Projects detail={detail} />
      break
    case 'skills':
      page = <Skills />
      break
    case 'about':
      page = <About />
      break
    case 'contact':
      page = <Contact />
      break
    default:
      return <MainMenu selected={selected} onSelect={onSelect} />
  }
  return (
    <main className="plain">
      <p>
        <a href={detail ? `#/${section}` : '#/'}>{ui.back}</a>
      </p>
      {page}
    </main>
  )
}
