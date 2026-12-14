// The fixed quiz pool. Every number is read from the spreadsheet JSON (never typed in here).
import popeyes from './popeyes.json'
import dunkin from './dunkin.json'
import { photoById } from './photos.js'

export const RANGES = { easy: 0.3, medium: 0.2, hard: 0.08 } // allowed % error
export const DIFFICULTY = {
  easy: { label: 'EASY', pips: 1, color: '#A8D8F5', dark: '#2F7FB5' },
  medium: { label: 'MEDIUM', pips: 2, color: '#F5B06E', dark: '#C26A12' },
  hard: { label: 'HARD', pips: 3, color: '#F2C94C', dark: '#A8820A' },
}

// Which spreadsheet column is which kind of nutrient (names differ slightly between sheets).
const NUTRIENT_INFO = [
  [/^Calories$/, { phrase: 'calories', unit: '' }],
  [/saturated fat/i, { phrase: 'grams of saturated fat', unit: 'g' }],
  [/total fat/i, { phrase: 'grams of total fat', unit: 'g' }],
  [/sodium/i, { phrase: 'milligrams of sodium', unit: 'mg' }],
  [/protein/i, { phrase: 'grams of protein', unit: 'g' }],
  [/sugar/i, { phrase: 'grams of sugar', unit: 'g' }],
  [/carb/i, { phrase: 'grams of carbs', unit: 'g' }],
]
export const nutrientInfo = (col) => NUTRIENT_INFO.find(([re]) => re.test(col))[1]

// food: display name; portion: how it reads in the question; data: sheet + item + portion size to look up.
const FOODS = [
  { id: 'cajun-fries', photo: 'cajun-fries', food: 'Cajun fries', portion: 'a regular order', sheet: popeyes, item: 'CAJUN FRIES', size: 'Reg', medium: 'Total fat (g)', hard: 'Sodium (mg)' },
  { id: 'coleslaw', photo: 'coleslaw', food: 'coleslaw', portion: 'a large side', sheet: popeyes, item: 'COLESLAW', size: 'Lg', medium: 'Total fat (g)', hard: 'Total Sugar (g)' },
  { id: 'crispy-tenders', photo: 'crispy-tenders', food: 'crispy tenders', portion: '3 pieces', sheet: popeyes, item: 'TENDERS - CLASSIC OR SPICY', size: '3 Pieces', medium: 'Protein (g)', hard: 'Sodium (mg)' },
  { id: 'mac-and-cheese', photo: 'mac-and-cheese', food: 'mac and cheese', portion: 'a large side', sheet: popeyes, item: 'HOMESTYLE MAC & CHEESE', size: 'Lg', medium: 'Total fat (g)', hard: 'Saturated Fat (g)' },
  { id: 'mashed-potatoes', photo: 'mashed-potatoes', food: 'mashed potatoes with gravy', portion: 'a regular side', sheet: popeyes, item: 'MASHED POTATOES WITH CAJUN GRAVY', size: 'Reg', medium: 'Total fat (g)', hard: 'Sodium (mg)' },
  { id: 'chicken-sandwich', photo: 'chicken-sandwich', food: 'classic chicken sandwich', portion: '', sheet: popeyes, item: 'CHICKEN SANDWICH-CLASSIC', size: '1', medium: 'Total fat (g)', hard: 'Sodium (mg)' },
  { id: 'tender-wrap', photo: 'tender-wrap', food: 'classic tender wrap', portion: '', sheet: popeyes, item: 'CLASSIC TENDER WRAP', size: '1', medium: 'Total fat (g)', hard: 'Sodium (mg)' },
  { id: 'red-beans-rice', photo: 'red-beans-rice', food: 'red beans and rice', portion: 'a large side', sheet: popeyes, item: 'RED BEANS & RICE', size: 'Lg', medium: 'Total fat (g)', hard: 'Sodium (mg)' },
  { id: 'chocolate-sprinkle-donut', photo: 'chocolate-sprinkle-donut', food: 'chocolate frosted sprinkle donut', portion: '', sheet: dunkin, item: 'Chocolate Frosted with Chocolate Sprinkles Donut', size: '1 Donut', medium: 'Total Fat (g)', hard: 'Total Sugars (g)' },
]

export const CARDS = FOODS.flatMap((f) => {
  const row = f.sheet.find((r) => r.Item === f.item && String(r['Portion Size']) === f.size)
  if (!row) throw new Error(`Spreadsheet row not found for ${f.item} (${f.size})`)
  return [['easy', 'Calories'], ['medium', f.medium], ['hard', f.hard]].map(([difficulty, col]) => {
    const { phrase, unit } = nutrientInfo(col)
    return {
      id: `${f.id}|${col}`,
      foodId: f.id,
      food: f.food,
      portion: f.portion,
      difficulty,
      col,
      phrase,
      unit,
      answer: row[col],
      row, // the full spreadsheet row, used for "Facts about this food"
      image: photoById(f.photo).src,
      question: `How many ${phrase} do you think ${phrase === 'calories' ? 'are' : 'is'} in ${f.portion ? f.portion + ' of ' : 'one '}${f.food}?`,
    }
  })
})

export const cardById = (id) => CARDS.find((c) => c.id === id)

