# Portfolio: Aaron (Erdenebayar) Battsengel

A personal portfolio that behaves like the pause menu of a stylish JRPG. Visitors move through a slanted, animated menu with keyboard, mouse or touch. It must also work as a real portfolio: a recruiter should reach the projects within 10 seconds.

## Stack

- Vite + React + TypeScript, plain CSS (CSS modules and custom properties), no UI kit
- `motion` for enter/exit animation; canvas 2D for water, bubbles and particles
- Static site on GitHub Pages, deployed by GitHub Actions on push to `main`
- Repo is `<username>.github.io`, so Vite `base` is `/`. If it is named anything else, `base` is `/<repo-name>/`
- Hash routes (`#/projects`), so refresh and direct links work on Pages

## Art direction

Take the *energy* of modern JRPG menus: hard angles, oversized italic type, one loud selection shape, fast cuts.

Everything visual is original. Do not use or imitate characters, logos, screenshots, fonts, music or sound effects from Persona or any other game, and do not put a game's name in the site.

**Scene:** a night sky over the Mongolian steppe that turns into deep water, with the Toronto skyline reflected upside down in it. Draw it as layered flat SVG shapes with slow parallax. Each section is a different crop, angle and tint of this same world. An original illustration or a stylized photo of Aaron can be added later: leave a `<HeroArt />` slot.

**Starting palette (CSS variables)**

| Token | Value | Use |
|---|---|---|
| `--abyss` | `#050B3A` | deepest background, panels |
| `--deep` | `#0B2FB8` | main background |
| `--surface` | `#2FB4F5` | top of the water gradient |
| `--foam` | `#A8F7FF` | idle menu text, highlights |
| `--paper` | `#FFFFFF` | selection shape, body text on dark |
| `--signal` | `#E8112D` | selected text ONLY |

Red appears only on the thing currently selected. That is what makes the menu readable.

**Type:** a heavy italic grotesque for display (try Archivo, expanded and black, skewed) and a clean sans for body text. Self-host the fonts. Body text is never skewed and never under 16px.

## Screens

### 1. Loader
- Blue gradient, small slanted "NOW LOADING" with a bar at bottom right
- Tied to real asset loading, about 1s maximum, skipped on repeat visits in a session

### 2. Main menu
- Name at top right. Four items stacked right of centre: PROJECTS, SKILLS, ABOUT, CONTACT
- Each item has its own rotation, from about -14deg at the top to +4deg at the bottom, so the stack fans out
- Selection is a long white wedge (`clip-path`) behind the item, tapering to a point on the left, with a thin accent edge on the right. It snaps between items in about 120ms and changes shape per item
- Selected text turns red where the wedge covers it and stays foam-coloured where it does not (two stacked text layers, top one clipped to the wedge)
- Intro: white screen, menu items appear in sequence, then a splash wipes down to reveal the scene. About 1s in total
- Key hints at bottom right: Enter to confirm, Esc to go back

### 3. Projects
- Slanted dark title bar at top left, then a list of parallelogram rows numbered I, II, III
- Rows slide in from the left with a 50ms stagger. The selected row flips to white with a red end-cap
- Confirm opens a detail panel: problem, what I did, stack, result, links

### 4. Skills
- Tabs: Languages, ML & Data, Systems, Web
- Do NOT use percentage bars; a made-up "Python 90%" weakens the page. Each skill lists the project or course where it was used, linked to that project

### 5. About
- Slanted title, one dark panel with photo slot, short bio and education, scene on the right

### 6. Contact
- Tilted outlined panel styled as an inbox. Rows: Email, GitHub, LinkedIn, Resume (PDF)
- Email row copies the address and says so

### Transitions
- Menu to section: an irregular, liquid-edged mask wipes across in about 400ms. Esc plays it backwards
- Animate only `transform`, `opacity` and `clip-path`

## Content

All copy lives in `src/content.ts`. Components never hard-code it. Never invent metrics, dates, links or outcomes: write `TODO` and list the TODOs at the end of the task.

**Bio facts**
- Goes by Aaron. Honours BSc at the University of Toronto, Computer Science Specialist, Mathematics Minor
- Mongolian Presidential Scholarship recipient
- Co-founder of the Ilgeelt Association, a non-profit supporting scholarship recipients

**Projects (draft order, confirm with Aaron)**
1. **AI News Digest**, personal project. Python, PostgreSQL, SQLAlchemy, OpenAI API, Docker, Resend, pytest (confirmed).
   - Copy: "A pipeline that collects AI news from YouTube and company blogs, summarizes each item with an LLM, ranks it against a reader's interests and emails the best ones as a digest."
   - Status: "Working end to end. Runs on demand; weekly scheduling is next." Change this only once the schedule is actually live
   - Credit line, always shown: "Built by following Dave Ebbelaar's GenAI project course" with a link to https://www.youtube.com/watch?v=E8zpgNPx8jE
   - "What I did" (Aaron's own additions) gets the most space on the detail panel
   - Screenshot: `public/images/ai-news-digest-email.jpg` (cropped, no addresses). Repo: https://github.com/multi-kontik/ai-news-aggregator
2. **Deepfake detection methodology**, PRISM undergraduate research. Literature review, proposal and experiment design (H.264 compression vs spatial and temporal detectors). This was methodology work and NO experiments were run. Say so plainly and never imply results
3. **Student Performance Prediction**, CSC311 team project. Python, NumPy. User- and item-based k-nearest neighbours, k tuned on validation data
4. **Token-ring IPC system**, C on Linux (CSC209), a multi-process text analyser with a ring of 8 workers
5. **Hack The Future 2025**, hackathon. Product resale platform, Python backend using the Gemini and GPT APIs, frontend taken from Figma to HTML/CSS, 36 hours
6. **RateMyMusic**, Java Clean Architecture app (CSC207), 6-person team. Aaron built the REST data access layer and the review upvote feature. Problem and result are hidden on purpose

GTA crime data explorer and Trust in Microsoft Copilot are left out of the portfolio (not on the CV). Aaron's CV is the source of truth for project facts.

Coursework: describe it freely, but do not publish or link source code unless Aaron confirms the course allows it.

**Skills:** Python, C, Java, R, HTML/CSS, NumPy, LLM APIs, Git, Linux, PostgreSQL, Docker

**Voice:** earnest, plain, first person. No buzzwords, no em dashes.

## Requirements

- **Input:** arrow keys, Enter and Esc; hover and click; tap on touch. All three share one selection state
- **Mobile (360px and up):** same look, menu fills the width, larger targets, visible Back button instead of key hints
- **Reduced motion:** `prefers-reduced-motion` replaces wipes and splashes with a short fade
- **Accessibility:** real links and buttons, visible focus, focus moves to the section heading on navigation, WCAG AA contrast for body text
- **Skip route:** a plain "Quick view" link on the menu opens a simple one-page version from the same `content.ts`, for recruiters and screen readers
- **Sound:** off by default with a visible toggle. Original or CC0 effects only
- **Performance:** Lighthouse 90+ on mobile, under 300KB of JS gzipped, canvas pauses when the tab is hidden
- **Sharing:** page title, meta description, Open Graph image, favicon

## Build order

Work one phase at a time. After each, run the build, check it at 1440px and 390px wide, commit, and stop for Aaron's review.

1. Scaffold, `content.ts`, hash routing, Pages deploy workflow. Ship a plain version live first
2. Main menu: fanned type, wedge selection, keyboard, mouse and touch
3. Projects and its detail panel
4. Liquid wipe transition and menu intro
5. Skills, About, Contact, Quick view
6. Scene art, water canvas, loader, sound toggle
7. Mobile pass, reduced motion, accessibility, Lighthouse, Open Graph image
