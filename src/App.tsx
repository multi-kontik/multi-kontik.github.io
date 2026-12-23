import { useEffect, useRef } from 'react'
import { about, contact, menu, projects, site, skills } from './content'
import { useRoute } from './router'

function Heading({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => ref.current?.focus(), [])
  return (
    <h1 ref={ref} tabIndex={-1}>
      {children}
    </h1>
  )
}

function Home() {
  return (
    <>
      <Heading>{site.name}</Heading>
      <p>{site.tagline}</p>
      <nav aria-label="Sections">
        <ul>
          {menu.map((m) => (
            <li key={m.id}>
              <a href={`#/${m.id}`}>{m.label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}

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
      page = <Home />
  }
  return (
    <main>
      {section && (
        <p>
          <a href="#/">Back</a>
        </p>
      )}
      {page}
    </main>
  )
}
