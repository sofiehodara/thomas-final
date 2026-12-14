// Every photo: where the file is, and whether it may appear in the quiz.
// `quiz: false` = homepage-only (no nutrition data yet).
const base = import.meta.env.BASE_URL + 'images/'

export const PHOTOS = [
  { id: 'cajun-fries', file: 'cajun-fries.png', quiz: true },
  { id: 'coleslaw', file: 'coleslaw.png', quiz: true },
  { id: 'crispy-tenders', file: 'crispy-tenders.png', quiz: true },
  { id: 'mac-and-cheese', file: 'mac-and-cheese.png', quiz: true },
  { id: 'mashed-potatoes', file: 'mashed-potatoes.png', quiz: true },
  { id: 'chicken-sandwich', file: 'chicken-sandwich.png', quiz: true },
  { id: 'tender-wrap', file: 'tender-wrap.png', quiz: true },
  { id: 'red-beans-rice', file: 'red-beans-rice.png', quiz: true },
  { id: 'glazed-donut', file: 'glazed-donut.png', quiz: false },
  { id: 'chocolate-sprinkle-donut', file: 'chocolate-sprinkle-donut.png', quiz: true },
  { id: 'vanilla-sprinkle-donut', file: 'vanilla-sprinkle-donut.png', quiz: false },
  { id: 'cookie-butter-donut', file: 'cookie-butter-donut.png', quiz: false },
  { id: 'mocha-drink', file: 'mocha-drink.png', quiz: false },
  { id: 'iced-coffee', file: 'iced-coffee-2.png', quiz: false },
].map((p) => ({ ...p, src: base + p.file }))

export const photoById = (id) => PHOTOS.find((p) => p.id === id)

