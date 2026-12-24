// All site copy lives here. Components never hard-code it.
// Anything marked TODO is waiting on Aaron.

export type Project = {
  id: string
  title: string
  kind: string
  summary: string
  problem?: string
  whatIDid: string
  stack: string[]
  result?: string
  links: { label: string; href: string }[]
  skills: string[]
  credit?: { text: string; href: string }
  status?: string
  images?: { src: string; alt: string }[]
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

export const ui = {
  menuLabel: 'Main menu',
  back: 'Back',
  quickView: 'Quick view',
  loading: 'NOW LOADING',
  sound: { label: 'Sound', on: 'On', off: 'Off' },
  keyHints: [
    { key: 'Enter', label: 'Confirm' },
    { key: 'Esc', label: 'Back' },
  ],
  tabHint: { key: '← →', label: 'Tabs' },
  skills: {
    tabsLabel: 'Skill groups',
    usedIn: 'Used in',
  },
  about: {
    education: 'Education',
    leadership: 'Teaching and leadership',
  },
  contact: {
    inbox: 'Inbox',
    email: 'Email',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    resume: 'Resume (PDF)',
    resumeNote: 'One page, PDF',
    copy: 'Copy',
    copied: 'Copied',
    copiedLong: 'Email address copied to the clipboard.',
    copyFailed: 'Could not copy. The address is shown here to select by hand.',
    open: 'Open',
  },
  // Browser tab titles: "<page> · <name>".
  titles: {
    projects: 'Projects',
    skills: 'Skills',
    about: 'About',
    contact: 'Contact',
    quick: 'Quick view',
  } as Record<string, string>,
  quick: {
    back: 'Back to the menu',
    intro: 'A plain, one-page version of this site.',
    projects: 'Projects',
    skills: 'Skills',
    about: 'About',
    contact: 'Contact',
  },
  project: {
    problem: 'Problem',
    whatIDid: 'What I did',
    stack: 'Stack',
    result: 'Result',
    links: 'Links',
  },
}

export const projects: Project[] = [
  {
    id: 'ai-news-digest',
    title: 'AI News Digest',
    kind: 'Personal project',
    summary:
      "A pipeline that collects AI news from YouTube and company blogs, summarizes each item with an LLM, ranks it against a reader's interests and emails the best ones as a digest.",
    status: 'Working end to end. Runs on demand; weekly scheduling is next.',
    credit: {
      text: "Built by following Dave Ebbelaar's GenAI project course",
      href: 'https://www.youtube.com/watch?v=E8zpgNPx8jE',
    },
    problem:
      'AI news is spread across blogs and YouTube channels, and most of it is not relevant to me. I wanted one short email with only the stories worth my time.',
    whatIDid:
      'I started from a tutorial by Dave Ebbelaar and designed four parts of my own, using Claude Code to help build them. A shared Source interface lets the pipeline treat every site the same way. In the ranking, the model only scores each story, and my code does the sorting and handles any story the model skips or makes up. Sent stories are recorded so later runs leave them out. The test suite mocks every outside service, so it runs without any API keys.',
    stack: ['Python', 'PostgreSQL', 'SQLAlchemy', 'OpenAI API', 'Docker', 'Resend', 'pytest'],
    images: [
      {
        src: '/images/ai-news-digest-email.jpg',
        alt: 'The top of a real digest email: a short summary of the day, then the first ranked story.',
      },
    ],
    links: [
      { label: 'Code on GitHub', href: 'https://github.com/multi-kontik/ai-news-aggregator' },
    ],
    skills: ['Python', 'LLM APIs', 'PostgreSQL', 'Docker', 'Git'],
  },
  {
    id: 'deepfake-detection',
    title: 'Deepfake detection methodology',
    kind: 'PRISM undergraduate research',
    summary:
      'A literature review, a proposal and an experiment design on deepfake detection. This was methodology work only.',
    problem:
      'I wanted to know how H.264 video compression affects deepfake detectors that look at single frames (spatial) and detectors that look across frames (temporal).',
    whatIDid:
      'In a mentored team of three, I co-wrote a literature review and a proposal, and co-designed an experiment to test the question. I presented a poster and a talk at the PRISM Research Symposium.',
    stack: ['Literature review', 'Experiment design'],
    result: 'No experiments were run, so there are no results to report.',
    links: [],
    skills: [],
  },
  {
    id: 'student-performance',
    title: 'Student Performance Prediction',
    kind: 'CSC311 team project',
    summary: 'Predicting whether a student will answer a question correctly, using k-nearest neighbours.',
    problem: 'Predict whether a student will answer a given question correctly.',
    whatIDid:
      'I implemented user-based and item-based k-nearest neighbours for the prediction, and tuned k on validation data.',
    stack: ['Python', 'NumPy'],
    links: [],
    skills: ['Python', 'NumPy'],
  },
  {
    id: 'token-ring-ipc',
    title: 'Token-ring IPC system',
    kind: 'CSC209 team project',
    summary: 'A multi-process text analyser built around a ring of worker processes.',
    problem:
      'Several processes had to share analysis work, pass results back to a parent process and stop cleanly.',
    whatIDid:
      'I built a ring of 8 worker processes with fork() and pipe(). They pass tasks as fixed-size messages, report results to the parent process and shut down cleanly.',
    stack: ['C', 'Linux'],
    result: 'The ring passes tasks, reports results to the parent and shuts down cleanly.',
    links: [],
    skills: ['C', 'Linux'],
  },
  {
    id: 'hack-the-future-2025',
    title: 'Hack The Future 2025',
    kind: 'Hackathon',
    summary: 'A product resale platform that uses LLMs to categorize and price returned products.',
    problem: 'Returned products have to be categorized and priced before they can be resold.',
    whatIDid:
      'In a 36-hour team hackathon, I built the Python backend, which uses the Gemini and GPT APIs to categorize and price products. I also turned the Figma designs into a web interface.',
    stack: ['Python', 'Gemini API', 'GPT API', 'HTML/CSS', 'Figma'],
    result: 'We built it in a 36-hour hackathon.',
    links: [],
    skills: ['Python', 'LLM APIs', 'HTML/CSS'],
  },
  {
    id: 'ratemymusic',
    title: 'RateMyMusic',
    kind: 'CSC207 team project',
    summary: 'A Java application for songs, users and reviews, built with Clean Architecture.',
    whatIDid:
      'In a team of six, I built the REST data access layer for songs, users and reviews. I also implemented and tested the review upvote feature, from the controller down to the database.',
    stack: ['Java', 'Clean Architecture', 'JUnit'],
    links: [],
    skills: ['Java', 'Git'],
  },
]

// Each skill lists the projects that used it, from each project's `skills`.
// TODO: R is not used by any project on the site yet. Which course used it?
export const skills = {
  tabs: [
    { id: 'languages', label: 'Languages', items: ['Python', 'C', 'Java', 'R', 'HTML/CSS'] },
    { id: 'ml-data', label: 'ML & Data', items: ['NumPy', 'LLM APIs'] },
    { id: 'systems', label: 'Systems', items: ['Linux', 'Git', 'PostgreSQL', 'Docker'] },
    { id: 'web', label: 'Web', items: ['HTML/CSS'] },
  ],
}

export const about = {
  bio: [
    'I go by Aaron. I am studying for an Honours BSc at the University of Toronto, with a Computer Science Specialist and a Mathematics Minor.',
    'I am a Mongolian Presidential Scholarship recipient, awarded for the top National Entrance Exam score in suburban Mongolia. I also co-founded the Ilgeelt Association, a non-profit that supports scholarship recipients.',
  ],
  education: {
    school: 'University of Toronto',
    degree: 'Honours BSc, Computer Science Specialist, Mathematics Minor',
    dates: 'September 2024 to April 2028 (expected)',
    gpa: 'GPA 4.0/4.0',
  },
  leadership: [
    {
      role: 'Co-founder, Governing Council member',
      org: 'Ilgeelt Association, Ulaanbaatar',
      dates: 'March 2024 to present',
      detail:
        'I co-founded a non-profit for Mongolian Presidential Scholarship recipients, organized the closing ceremony of a one-year program serving more than 300 recipients, and ran five advising sessions on applications and scholarships for more than 500 Grade 12 students.',
    },
    {
      role: 'English and Mathematics Teacher',
      org: 'Miracle Education Center, Ulaanbaatar',
      dates: 'May 2024 to July 2024',
      detail:
        'I prepared 16 to 20 high school students for the National Entrance Exam, tutored 10 of them one-on-one and co-developed a two-month curriculum.',
    },
  ],
}

export const contact = {
  email: 'bbayraa0998@gmail.com',
  github: 'https://github.com/multi-kontik',
  linkedin: 'https://www.linkedin.com/in/erdenebayar-battsengel-1005b932b/',
  resume: '/Aaron_Battsengel_CV.pdf',
}
