import { useCallback, useEffect, useRef, useState } from 'react'
import { menu, projects, site, ui } from './content'
import { useRoute } from './router'
import { play } from './sound'
import About from './components/About'
import Contact from './components/Contact'
import Loader from './components/Loader'
import MainMenu from './components/MainMenu'
import Projects from './components/Projects'
import QuickView from './components/QuickView'
import Skills from './components/Skills'
import SoundToggle from './components/SoundToggle'
import Stage from './components/Stage'

const INTRO_KEY = 'intro-seen'
const LOADED_KEY = 'loaded'

const seen = (key: string) => {
  try {
    return !!sessionStorage.getItem(key)
  } catch {
    return false
  }
}
const markSeen = (key: string) => {
  try {
    sessionStorage.setItem(key, '1')
  } catch {
    // Storage blocked: it just shows again next time.
  }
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
  const [intro, setIntro] = useState(() => !section && !seen(INTRO_KEY))
  // The loader shows on the first visit in a session, whatever the page.
  const [loading, setLoading] = useState(() => !seen(LOADED_KEY))
  useEffect(() => {
    markSeen(INTRO_KEY)
    markSeen(LOADED_KEY)
  }, [])
  const endIntro = useCallback(() => setIntro(false), [])
  const endLoading = useCallback(() => setLoading(false), [])

  // Navigation sounds: deeper is confirm, shallower is back; a change of
  // section also gets the wipe's splash.
  const prevRoute = useRef(route)
  useEffect(() => {
    const [ps = '', pd] = prevRoute.current
    prevRoute.current = route
    const s = section ?? ''
    if (ps !== s) {
      const back = s === ''
      play(back ? 'back' : 'confirm')
      play(back ? 'whooshBack' : 'whoosh')
    } else if (pd !== detail) {
      play(detail ? 'confirm' : 'back')
    }
  }, [route, section, detail])

  // Tab title follows the page, so history and screen readers say where you are.
  useEffect(() => {
    const p = section === 'projects' ? projects.find((x) => x.id === detail) : undefined
    const page = p?.title ?? (section ? ui.titles[section] : undefined)
    document.title = page ? `${page} · ${site.name}` : site.name
  }, [section, detail])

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
        return (
          <MainMenu
            selected={selected}
            onSelect={onSelect}
            intro={intro}
            introPaused={loading}
            onIntroDone={endIntro}
          />
        )
    }
  }

  return (
    <>
      <Stage route={route} render={render} />
      {section !== 'quick' && <SoundToggle />}
      {loading && <Loader onDone={endLoading} />}
    </>
  )
}
