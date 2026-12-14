// Every photo: where the file is, and whether it may appear in the quiz.
// `quiz: false` = homepage-only (no nutrition data yet).
const base = import.meta.env.BASE_URL + 'images/'

export const PHOTOS = [
  { id: 'cajun-fries', file: 'cajun-fries.avif', quiz: true },
  { id: 'coleslaw', file: 'coleslaw.avif', quiz: true },
  { id: 'crispy-tenders', file: 'crispy-tenders.avif', quiz: true },
  { id: 'mac-and-cheese', file: 'mac-and-cheese.avif', quiz: true },
  { id: 'mashed-potatoes', file: 'mashed-potatoes.png', quiz: true },
  { id: 'chicken-sandwich', file: 'chicken-sandwich.avif', quiz: true },
  { id: 'tender-wrap', file: 'tender-wrap.avif', quiz: true },
  { id: 'red-beans-rice', file: 'red-beans-rice.avif', quiz: true },
  { id: 'glazed-donut', file: 'glazed-donut.png', quiz: true },
  { id: 'chocolate-sprinkle-donut', file: 'chocolate-sprinkle-donut.png', quiz: true },
  { id: 'vanilla-sprinkle-donut', file: 'vanilla-sprinkle-donut.png', quiz: true },
  { id: 'cookie-butter-donut', file: 'cookie-butter-donut.png', quiz: false },
  { id: 'mocha-drink', file: 'mocha-drink.png', quiz: false },
  { id: 'iced-coffee', file: 'iced-coffee.png', quiz: false },
].map((p) => ({ ...p, src: base + p.file }))

export const photoById = (id) => PHOTOS.find((p) => p.id === id)
