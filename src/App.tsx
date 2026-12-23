import { useCallback, useEffect, useState } from 'react'
import { menu, projects } from './content'
import { useRoute } from './router'
import About from './components/About'
import Contact from './components/Contact'
import MainMenu from './components/MainMenu'
import Projects from './components/Projects'
import QuickView from './components/QuickView'
import Skills from './components/Skills'
import Stage from './components/Stage'

const INTRO_KEY = 'intro-seen'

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
    switch (sec) {
      case 'projects':
        return <Projects detail={det} selected={project} onSelect={onSelectProject} />
      case 'skills':
        return <Skills />
      case 'about':
        return <About />
      case 'contact':
        return <Contact />
      case 'quick':
        return <QuickView />
      default:
        return <MainMenu selected={selected} onSelect={onSelect} intro={intro} onIntroDone={endIntro} />
    }
  }

  return <Stage route={route} render={render} />
}
