const FALLBACK_NAME = 'Writer'

// Non-global patterns are for .test(); global copies are for .replace().
const PRIVATE_NAME = /jeyamohan/iu
const TAMIL_SCRIPT = /[\u0b80-\u0bff]/u
const ALL_PRIVATE_NAMES = new RegExp(PRIVATE_NAME, 'giu')
const ALL_TAMIL_CHARACTERS = new RegExp(TAMIL_SCRIPT, 'gu')

export function sanitizeProfileName(value) {
  const name = typeof value === 'string' ? value.trim() : ''
  const isBlocked = !name || PRIVATE_NAME.test(name) || TAMIL_SCRIPT.test(name)
  return isBlocked ? FALLBACK_NAME : name
}

export function sanitizeProfileText(value) {
  if (typeof value !== 'string') return ''
  return value
    .replace(ALL_PRIVATE_NAMES, FALLBACK_NAME)
    .replace(ALL_TAMIL_CHARACTERS, '')
    .trim()
}

export const FAMOUS_QUOTES = Object.freeze([
  { text: 'The unexamined life is not worth living.', author: 'Socrates' },
  { text: 'A journey of a thousand miles begins with a single step.', author: 'Lao Tzu' },
  { text: 'Knowledge is power.', author: 'Francis Bacon' },
  { text: 'I think, therefore I am.', author: 'René Descartes' },
  { text: 'To thine own self be true.', author: 'William Shakespeare' },
  { text: 'Well done is better than well said.', author: 'Benjamin Franklin' },
  { text: 'If I have seen further, it is by standing on the shoulders of giants.', author: 'Isaac Newton' },
  { text: 'Arise, awake, and stop not till the goal is reached.', author: 'Swami Vivekananda' },
  { text: 'Chance favours only the prepared mind.', author: 'Louis Pasteur' },
  { text: 'Genius is one percent inspiration and ninety-nine percent perspiration.', author: 'Thomas Edison' },
  { text: 'We suffer more often in imagination than in reality.', author: 'Seneca' },
  { text: 'Waste no more time arguing what a good man should be. Be one.', author: 'Marcus Aurelius' },
])

// Same quote all day (local time), a new one the next day.
export function getDailyQuote(date = new Date()) {
  const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000)
  const count = FAMOUS_QUOTES.length
  return FAMOUS_QUOTES[((dayNumber % count) + count) % count]
}