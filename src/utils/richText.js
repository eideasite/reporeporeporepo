import DOMPurify from 'dompurify'

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const ALLOWED_TAGS = [
  'p', 'div', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'span',
  'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'hr', 'a', 'img',
]

const SANITIZE_OPTIONS = {
  ALLOWED_TAGS,
  ALLOWED_ATTR: ['href', 'src', 'alt', 'data-text-size'],
  ALLOW_DATA_ATTR: false,
  ALLOW_ARIA_ATTR: false,
  FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'form'],
  RETURN_TRUSTED_TYPE: false,
}

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const MAX_INLINE_IMAGE_URL_LENGTH = 5_600_000

const RICH_TEXT_PATTERN = new RegExp(`<(?:${ALLOWED_TAGS.join('|')})(?:\\s|\\/?>)`, 'i')
const INLINE_IMAGE_PATTERN = /^data:image\/(?:png|jpeg|gif|webp);base64,[A-Za-z0-9+/]+={0,2}$/i
const TEXT_SIZE_PATTERN = /^[0-4]$/

// Applied in order: images must come before links, bold before italic.
// The input is already HTML-escaped, so captured values are safe to reuse.
const INLINE_RULES = [
  [/!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g, '<img src="$2" alt="$1">'],
  [/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g, '<a href="$2">$1</a>'],
  [/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'],
  [/\*([^*]+)\*/g, '<em>$1</em>'],
  [/`([^`]+)`/g, '<code>$1</code>'],
]

const LINE_PATTERNS = {
  heading: /^(#{1,2})\s+(.+)$/,
  bullet: /^\s*[-*]\s+(.+)$/,
  numbered: /^\s*\d+\.\s+(.+)$/,
  rule: /^\s*---+\s*$/,
  quote: /^>\s?/,
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const hasDomParser = () => typeof DOMParser !== 'undefined'

const hasControlCharacter = (value) => [...value].some((character) => {
  const code = character.charCodeAt(0)
  return code <= 31 || code === 127
})

function isSafeUrl(value, image = false) {
  const candidate = typeof value === 'string' ? value.trim() : ''
  if (!candidate || hasControlCharacter(candidate)) return false

  const isInlineImage = image
    && candidate.length <= MAX_INLINE_IMAGE_URL_LENGTH
    && INLINE_IMAGE_PATTERN.test(candidate)
  if (isInlineImage) return true

  try {
    const url = new URL(candidate, window.location.origin)
    if (url.username || url.password) return false
    if (url.protocol === 'mailto:') return !image
    if (url.protocol === 'https:') return true
    return url.protocol === 'http:' && url.origin === window.location.origin
  } catch {
    return false
  }
}

function cleanLink(anchor) {
  const href = anchor.getAttribute('href')
  if (!href || !isSafeUrl(href)) {
    for (const name of ['href', 'target', 'rel']) anchor.removeAttribute(name)
    return
  }
  anchor.setAttribute('href', href.trim())
  anchor.setAttribute('target', '_blank')
  anchor.setAttribute('rel', 'noopener noreferrer')
}

function cleanImage(image) {
  const src = image.getAttribute('src')
  if (src && isSafeUrl(src, true)) image.setAttribute('src', src.trim())
  else image.removeAttribute('src')
  image.setAttribute('loading', 'lazy')
}

function cleanSpan(span) {
  if (!TEXT_SIZE_PATTERN.test(span.getAttribute('data-text-size') || '')) {
    span.removeAttribute('data-text-size')
  }
}

const formatInline = (value) => INLINE_RULES.reduce(
  (text, [pattern, replacement]) => text.replace(pattern, replacement),
  escapeHtml(value),
)

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function isRichTextHtml(value = '') {
  return typeof value === 'string' && RICH_TEXT_PATTERN.test(value)
}

export function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => HTML_ESCAPES[character])
}

export function sanitizeRichTextHtml(value = '') {
  if (typeof value !== 'string') return ''
  if (!hasDomParser()) return escapeHtml(value)

  const template = document.createElement('template')
  template.innerHTML = DOMPurify.sanitize(value, SANITIZE_OPTIONS)

  const { content } = template
  content.querySelectorAll('a').forEach(cleanLink)
  content.querySelectorAll('img').forEach(cleanImage)
  content.querySelectorAll('span').forEach(cleanSpan)

  return template.innerHTML
}

export function plainTextToHtml(value = '') {
  if (typeof value !== 'string') return ''

  const output = []
  let openList = null

  const closeList = () => {
    if (openList) output.push(`</${openList}>`)
    openList = null
  }
  const addBlock = (html) => {
    closeList()
    output.push(html)
  }
  const addListItem = (type, text) => {
    if (openList !== type) {
      closeList()
      output.push(`<${type}>`)
      openList = type
    }
    output.push(`<li>${formatInline(text)}</li>`)
  }

  for (const line of value.split('\n')) {
    const heading = line.match(LINE_PATTERNS.heading)
    const bullet = line.match(LINE_PATTERNS.bullet)
    const numbered = line.match(LINE_PATTERNS.numbered)

    if (heading) {
      const level = heading[1].length
      addBlock(`<h${level}>${formatInline(heading[2])}</h${level}>`)
    } else if (LINE_PATTERNS.rule.test(line)) {
      addBlock('<hr>')
    } else if (LINE_PATTERNS.quote.test(line)) {
      addBlock(`<blockquote><p>${formatInline(line.replace(LINE_PATTERNS.quote, ''))}</p></blockquote>`)
    } else if (bullet) {
      addListItem('ul', bullet[1])
    } else if (numbered) {
      addListItem('ol', numbered[1])
    } else if (line.trim()) {
      addBlock(`<p>${formatInline(line)}</p>`)
    } else {
      closeList()
    }
  }

  closeList()
  return output.join('')
}

export function richTextToHtml(value = '') {
  if (typeof value !== 'string' || !value.trim()) return ''
  return sanitizeRichTextHtml(isRichTextHtml(value) ? value : plainTextToHtml(value))
}

export function richTextToPlainText(value = '') {
  if (typeof value !== 'string' || !value.trim()) return ''
  if (!hasDomParser()) return value.replace(/<[^>]*>/g, ' ')

  const { body } = new DOMParser().parseFromString(richTextToHtml(value), 'text/html')
  body.querySelectorAll('img').forEach((node) => node.replaceWith(node.alt || '[Image]'))
  body.querySelectorAll('br, hr').forEach((node) => node.replaceWith('\n'))
  body.querySelectorAll('p, h1, h2, h3, li, blockquote, pre').forEach((node) => node.append('\n'))

  return (body.textContent || '')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function isSafeRichTextUrl(value, image = false) {
  return isSafeUrl(value, image)
}