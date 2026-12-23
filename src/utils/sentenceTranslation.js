// Creating a Segmenter is costly, so build one per locale and reuse it.
const segmenters = new Map()

// Fallback: split after . ! ? ؟ । when followed by space, or right after 。！？
const SENTENCE_BOUNDARY = /(?<=[.!?؟।]["'”’)\]]*)\s+|(?<=[。！？][」』”’)\]]*)(?![」』”’)\]。！？])/u

function getSegmenter(locale) {
  if (!segmenters.has(locale)) {
    segmenters.set(locale, new Intl.Segmenter(locale, { granularity: 'sentence' }))
  }
  return segmenters.get(locale)
}

function splitSentences(text, locale) {
  const normalized = text.trim()
  if (!normalized) return []

  const parts = typeof Intl.Segmenter === 'function'
    ? Array.from(getSegmenter(locale).segment(normalized), ({ segment }) => segment)
    : normalized.split(SENTENCE_BOUNDARY)

  return parts.map((part) => part.trim()).filter(Boolean)
}

export function pairTranslationSentences(originalText, translatedText, { sourceLocale, targetLocale } = {}) {
  if (typeof originalText !== 'string' || typeof translatedText !== 'string') return null

  const originals = splitSentences(originalText, sourceLocale)
  if (!originals.length) return null

  const meanings = splitSentences(translatedText, targetLocale)
  if (originals.length !== meanings.length) return null

  return originals.map((original, index) => ({ original, meaning: meanings[index] }))
}