// All words and project data for the site live here.
// Titles marked "working title" were taken from on-screen text in the films.

export type Format = '9:16' | '16:9'

export interface Film {
  slug: string
  title: string
  kind: string
  role: string
  runtime: string
  format: Format
  fps: number
  blurb: string
  credit?: string
  client?: string
  src: string
  poster: string
  hover: string
  hero?: string
}

const m = (p: string) => `./media/${p}`

export const personal: Film[] = [
  {
    slug: 'the-idea',
    title: 'The Idea',
    kind: 'Short film, personal',
    role: 'Concept, camera, edit, sound',
    runtime: '0:43',
    format: '9:16',
    fps: 60,
    blurb:
      'A night at the desk in two chapters: the idea, subtitled “a mistake”, then the process — storyboards in a spiral notebook. It ends on the line that drives it: not everything worth creating begins on purpose.',
    src: m('full/the-idea.mp4'),
    poster: m('poster/the-idea.webp'),
    hover: m('loop/the-idea-hover.mp4'),
    hero: m('loop/the-idea-hero.mp4'),
  },
  {
    slug: 'create-a-feeling',
    title: 'To Create a Feeling',
    kind: 'Short film, personal',
    role: 'Concept, camera, lighting, edit, sound',
    runtime: '0:37',
    format: '9:16',
    fps: 60,
    blurb:
      'One mirror, one tripod and a run of coloured light — amber, red, green, blue, magenta. A short piece about making something out of nothing, and about letting it be imperfect.',
    src: m('full/create-a-feeling.mp4'),
    poster: m('poster/create-a-feeling.webp'),
    hover: m('loop/create-a-feeling-hover.mp4'),
    hero: m('loop/create-a-feeling-hero.mp4'),
  },
  {
    slug: 'the-loop',
    title: 'The Loop',
    kind: 'Kinetic-type film, personal',
    role: 'Writing, camera, edit, motion type, sound',
    runtime: '1:27',
    format: '9:16',
    fps: 30,
    blurb:
      'Ninety seconds on planning, waiting to feel motivated, and finally starting. Every line of the voiceover is set as moving type — torn-paper collage, split screens, sticky notes, pixel lettering.',
    credit: 'Music: “Star Wars Samba” by Masayoshi Takanaka; “Controlled Burn” by Floating Action',
    src: m('full/the-loop.mp4'),
    poster: m('poster/the-loop.webp'),
    hover: m('loop/the-loop-hover.mp4'),
    hero: m('loop/the-loop-hero.mp4'),
  },
  {
    slug: 'just-document',
    title: 'Why Don’t I Just Document?',
    kind: 'Motion-graphics talking head, personal',
    role: 'Script, camera, edit, motion graphics',
    runtime: '0:28',
    format: '16:9',
    fps: 30,
    blurb:
      'The opener for documenting my own freelance journey: a goal, one client so far, and a reason to film all of it. Built almost entirely from kinetic type and graphic cut-outs.',
    src: m('full/just-document.mp4'),
    poster: m('poster/just-document.webp'),
    hover: m('loop/just-document-hover.mp4'),
  },
]

export const clientWork: Film[] = [
  {
    slug: 'openart-vibe-directing',
    client: 'OpenArt',
    title: 'Vibe Directing',
    kind: 'Sponsored creator ad',
    role: 'Edit, kinetic captions, motion graphics, sound',
    runtime: '0:46',
    format: '9:16',
    fps: 30,
    blurb:
      'A creator spot for OpenArt’s voice-driven video tool: word-by-word captions, split-screen inserts of the product and its anime-style results, cut to the presenter’s rhythm.',
    src: m('full/openart-vibe-directing.mp4'),
    poster: m('poster/openart-vibe-directing.webp'),
    hover: m('loop/openart-vibe-directing-hover.mp4'),
  },
  {
    slug: 'rawbuzz-8-seconds',
    client: 'RawBuzz',
    title: '8 Seconds',
    kind: 'Brand film',
    role: 'Edit, motion type, AI-generated visuals, sound',
    runtime: '0:35',
    format: '16:9',
    fps: 24,
    blurb:
      'A fully graphic spot: AI-generated scenes, layered editorial type and a single idea — customers decide in the first eight seconds.',
    src: m('full/rawbuzz-8-seconds.mp4'),
    poster: m('poster/rawbuzz-8-seconds.webp'),
    hover: m('loop/rawbuzz-8-seconds-hover.mp4'),
  },
  {
    slug: 'rawbuzz-9-days',
    client: 'RawBuzz',
    title: '9 Days',
    kind: 'Talking-head reel',
    role: 'Edit, motion graphics, sound',
    runtime: '0:46',
    format: '9:16',
    fps: 24,
    blurb:
      'A case-study reel with animated UI — WhatsApp chats, send buttons, counters — cut around the presenter’s delivery.',
    src: m('full/rawbuzz-9-days.mp4'),
    poster: m('poster/rawbuzz-9-days.webp'),
    hover: m('loop/rawbuzz-9-days-hover.mp4'),
  },
  {
    slug: 'rawbuzz-website',
    client: 'RawBuzz',
    title: 'If Your Website…',
    kind: 'Talking-head reel',
    role: 'Edit, motion graphics, sound',
    runtime: '0:56',
    format: '9:16',
    fps: 24,
    blurb:
      'Reframes, website screen captures and serif captions that keep a one-minute pitch moving.',
    src: m('full/rawbuzz-website.mp4'),
    poster: m('poster/rawbuzz-website.webp'),
    hover: m('loop/rawbuzz-website-hover.mp4'),
  },
  {
    slug: 'snacc',
    client: 'SNACC',
    title: 'Makhana Spot',
    kind: 'Product reel',
    role: 'Edit, AI-generated product shots, type, sound',
    runtime: '0:27',
    format: '9:16',
    fps: 24,
    blurb:
      'AI-generated product scenes cut against real footage, with word-by-word type on the beat.',
    src: m('full/snacc.mp4'),
    poster: m('poster/snacc.webp'),
    hover: m('loop/snacc-hover.mp4'),
  },
  {
    slug: 'mash',
    client: 'M-ASH',
    title: 'Styling Reel',
    kind: 'Fashion reel',
    role: 'Edit, kinetic type',
    runtime: '0:18',
    format: '9:16',
    fps: 25,
    blurb: 'Three T-shirts, three looks, one quick-cut styling reel with punchy title cards.',
    src: m('full/mash.mp4'),
    poster: m('poster/mash.webp'),
    hover: m('loop/mash-hover.mp4'),
  },
]

export const allFilms: Film[] = [...personal, ...clientWork]

export const elsewhere = {
  title: 'Taandav',
  kind: 'Short-film trailer',
  href: 'https://drive.google.com/file/d/1TooSbBOFCi4LMOyTDlH38TX37riy9LPC/view',
}

export const links = {
  instagram: 'https://www.instagram.com/vikram_ar0ra/',
  handle: '@vikram_ar0ra',
  // Shown in the footer as a mailto: link, beside Instagram.
  email: 'vikramarora2005@gmail.com',
}

export const theIdeaShots = [0, 4.383, 8.233, 9.233, 15.0, 17.033, 20.05, 24.283, 27.883, 28.75, 29.35, 29.9, 30.733, 34.333, 43.5]

export const gelStills = [
  { src: m('strip/feeling-00.webp'), color: '#3a2216', name: 'Tungsten' },
  { src: m('strip/feeling-01.webp'), color: '#7a1a12', name: 'Red' },
  { src: m('strip/feeling-02.webp'), color: '#3d0805', name: 'Deep red' },
  { src: m('strip/feeling-03.webp'), color: '#4a441a', name: 'Green' },
  { src: m('strip/feeling-04.webp'), color: '#0f56b0', name: 'Blue' },
  { src: m('strip/feeling-05.webp'), color: '#8f2296', name: 'Magenta' },
  { src: m('strip/feeling-06.webp'), color: '#9a6229', name: 'Amber' },
]

export const loopFrames = Array.from({ length: 16 }, (_, i) => m(`strip/loop-${String(i).padStart(2, '0')}.webp`))

export const tools = [
  { name: 'DaVinci Resolve', short: 'Resolve', group: 'Picture', use: 'Where every edit and grade happens.' },
  { name: 'DaVinci Fusion', short: 'Fusion', group: 'Picture', use: 'Node-based compositing, alpha-channel and ProRes 4444 exports.' },
  { name: 'Hyperframes', short: 'Hyperframes', group: 'Motion', use: 'Motion graphics.' },
  { name: 'FL Studio', short: 'FL Studio', group: 'Sound', use: 'Making music — where my sense of timing comes from.' },
  { name: 'Higgsfield', short: 'Higgsfield', group: 'Generative', use: 'Seedance and Genjutsu for AI-assisted video.' },
  { name: 'ChatGPT', short: 'ChatGPT', group: 'Generative', use: 'Image generation for concepts and product shots.' },
  { name: 'Reemotion', short: 'Reemotion', group: 'Generative', use: 'Experimenting with AI-driven motion.' },
  { name: 'Claude', short: 'Claude', group: 'Generative', use: 'Thinking partner for scripts and workflows.' },
]

export const credits: { role: string; name: string; note?: string }[] = [
  { role: 'President', name: 'Affinity', note: 'my college’s music society' },
  { role: 'Previously led', name: 'Western Choir' },
  { role: 'Studying', name: 'B.Tech, Information Technology', note: '2023–2027' },
  { role: 'Once ran', name: 'Brinker.in', note: 'a Shopify store for plushies — sourcing, social, Meta ads' },
]
