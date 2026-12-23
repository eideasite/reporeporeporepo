const TAMIL_LOCALE = 'ta-LK'
const ENGLISH_LOCALE = 'en-US'
const EMPTY_DATE = '—'
const DEFAULT_OPTIONS = Object.freeze({ dateStyle: 'short' })

// Creating Intl formatters is costly, so reuse one per locale + options.
const formatterCache = new Map()

export const getDateLocale = (language) => (language === 'ta' ? TAMIL_LOCALE : ENGLISH_LOCALE)

function getFormatter(locale, options) {
  const key = JSON.stringify([locale, options])
  let formatter = formatterCache.get(key)

  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options)
    formatterCache.set(key, formatter)
  }

  return formatter
}

export function formatDate(value, options = DEFAULT_OPTIONS, locale = TAMIL_LOCALE) {
  if (!value) return EMPTY_DATE

  try {
    // format() throws on an invalid date, so the catch covers that case too.
    return getFormatter(locale, options).format(new Date(value))
  } catch {
    return EMPTY_DATE
  }
}