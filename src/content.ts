// All site copy lives here. Components never hard-code it.
// Anything marked TODO is waiting on Aaron.

export type Project = {
  id: string
  title: string
  kind: string
  summary: string
  problem: string
  whatIDid: string
  stack: string[]
  result: string
  links: { label: string; href: string }[]
  skills: string[]
}

export const site = {
  name: 'Aaron Battsengel',
  fullName: 'Erdenebayar (Aaron) Battsengel',
  tagline: 'Computer Science student at the University of Toronto',
}

export const menu = [
  { id: 'projects', label: 'PROJECTS' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'about', label: 'ABOUT' },
  { id: 'contact', label: 'CONTACT' },
] as const

export type SectionId = (typeof menu)[number]['id']

export const projects: Project[] = [
  {
    id: 'deepfake-detection',
    title: 'Deepfake detection methodology',
    kind: 'PRISM undergraduate research',
    summary: 'A methodology for detecting deepfakes. This was methodology work only.',
    problem: 'TODO: the research question, in my own words.',
    whatIDid:
      'I worked on the methodology. No experiments were run, so there are no results to report.',
    stack: ['TODO'],
    result: 'No experiments were run. This project has no results.',
    links: [],
    skills: [],
  },
  {
    id: 'hack-the-future-2025',
    title: 'Hack The Future 2025',
    kind: 'Hackathon',
    summary: 'TODO: project name and what it does.',
    problem: 'TODO',
    whatIDid:
      'I wrote the Python backend, which used the Gemini and GPT APIs, and turned the Figma design into HTML and CSS for the frontend.',
    stack: ['Python', 'Gemini API', 'GPT API', 'HTML/CSS', 'Figma'],
    result: 'TODO',
    links: [],
    skills: ['Python', 'LLM APIs', 'HTML/CSS'],
  },
  {
    id: 'token-ring-ipc',
    title: 'Token-ring IPC system',
    kind: 'CSC209 coursework',
    summary: 'An inter-process communication system built around a token ring.',
    problem: 'TODO: what the system had to do.',
    whatIDid: 'TODO: my part of the work.',
    stack: ['C', 'Linux'],
    result: 'TODO',
    links: [],
    skills: ['C', 'Linux'],
  },
  {
    id: 'clean-architecture-app',
    title: 'Clean Architecture application',
    kind: 'CSC207 coursework',
    summary: 'TODO: what the app does.',
    problem: 'TODO',
    whatIDid: 'TODO: my own role in the team.',
    stack: ['Java'],
    result: 'TODO',
    links: [],
    skills: ['Java', 'Git'],
  },
  {
    id: 'gta-crime-explorer',
    title: 'GTA crime data explorer',
    kind: 'Coursework',
    summary: 'An explorer for crime data in the Greater Toronto Area, built on a tree-based data structure.',
    problem: 'TODO',
    whatIDid: 'TODO',
    stack: ['Python'],
    result: 'TODO',
    links: [],
    skills: ['Python'],
  },
  {
    id: 'copilot-trust',
    title: 'Trust in Microsoft Copilot',
    kind: 'CSC300 group project',
    summary: 'A group project with Microsoft through the University of Toronto Sandbox program.',
    problem: 'TODO: confirm what may be shared publicly.',
    whatIDid: 'TODO: confirm what may be shared publicly.',
    stack: ['TODO'],
    result: 'TODO: confirm what may be shared publicly.',
    links: [],
    skills: [],
  },
]

export const skills = {
  tabs: [
    { id: 'languages', label: 'Languages', items: ['Python', 'C', 'Java', 'R', 'HTML/CSS'] },
    { id: 'ml-data', label: 'ML & Data', items: ['NumPy', 'LLM APIs'] },
    { id: 'systems', label: 'Systems', items: ['Linux', 'Git'] },
    { id: 'web', label: 'Web', items: ['HTML/CSS'] },
  ],
}

export const about = {
  bio: [
    'I go by Aaron. I am finishing an Honours BSc at the University of Toronto, with a Computer Science Specialist and a Mathematics Minor.',
    'I am a Mongolian Presidential Scholarship recipient, and I co-founded the Ilgeelt Association, a non-profit that supports scholarship recipients.',
  ],
  education: 'Honours BSc, Computer Science Specialist, Mathematics Minor. University of Toronto.',
}

export const contact = {
  email: 'TODO',
  github: 'https://github.com/multi-kontik',
  linkedin: 'TODO',
  resume: 'TODO',
}
