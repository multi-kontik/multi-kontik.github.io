import { useCallback, useEffect, useState } from 'react'
import { about, contact, menu, projects, skills, ui } from './content'
import { useRoute } from './router'
import Heading from './components/Heading'
import MainMenu from './components/MainMenu'
import Projects from './components/Projects'
import Stage from './components/Stage'

const INTRO_KEY = 'intro-seen'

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
  const route = useRoute()
  const [section, detail] = route

  // Menu selection lives here so it survives a trip into a section:
  // coming back from Skills leaves Skills selected.
  const [selected, setSelected] = useState(0)
  const onSelect = useCallback((i: number) => setSelected(i), [])
  useEffect(() => {
    const i = menu.findIndex((m) => m.id === section)
    if (i >= 0) setSelected(i)
  }, [section])

  // Same for the project list: closing a project leaves its row selected.
  const [project, setProject] = useState(0)
  const onSelectProject = useCallback((i: number) => setProject(i), [])
  useEffect(() => {
    const i = projects.findIndex((p) => p.id === detail)
    if (i >= 0) setProject(i)
  }, [detail])

  // The menu intro plays once per browser tab session, and only when the
  // visit starts on the menu.
  const [intro, setIntro] = useState(() => {
    if (section) return false
    try {
      return !sessionStorage.getItem(INTRO_KEY)
    } catch {
      return false
    }
  })
  useEffect(() => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      // Storage blocked: the intro just plays again next time.
    }
  }, [])
  const endIntro = useCallback(() => setIntro(false), [])

  // Esc goes up one level: detail to list, section to menu.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !section) return
      window.location.hash = detail ? `#/${section}` : '#/'
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [section, detail])

  const render = ([sec, det]: string[]) => {
    let page
    switch (sec) {
      case 'projects':
        return <Projects detail={det} selected={project} onSelect={onSelectProject} />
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
        return <MainMenu selected={selected} onSelect={onSelect} intro={intro} onIntroDone={endIntro} />
    }
    return (
      <main className="plain">
        <p>
          <a href="#/">{ui.back}</a>
        </p>
        {page}
      </main>
    )
  }

  return <Stage route={route} render={render} />
}
