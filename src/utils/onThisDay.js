// Wikimedia is phasing out api.wikimedia.org; this is the per-wiki endpoint.
const ON_THIS_DAY_API = 'https://en.wikipedia.org/api/rest_v1/feed/onthisday'
const WIKIPEDIA_HOST = 'en.wikipedia.org'
const CATEGORIES = ['holidays', 'events', 'births']
const REQUEST_TIMEOUT_MS = 8000
const DISTRESSING_CONTENT = /\b(?:war|murder|attack|killed|killings?|stabb(?:ed|ing)|bomb(?:ing)?|massacre|genocide|holocaust|terror(?:ism|ist)?|assault|rape|crash(?:es)?|fatal(?:ity|ities)?|death|died|shoot(?:ing|out)|invasion|battle|violence|violent|slavery|suicide|disaster|torture|abuse|injur(?:ed|y|ies)|accident|victim|kidnap(?:ped|ping)?|robbery|theft|stolen|riot|clash(?:es)?|military|armed forces|combat|warfare|firearms?)\b/i

// Each provider: how to build the URL, and how to map its response.
export const NEWS_PROVIDERS = [
  {
    name: 'GDELT', // no key; strict rate limit, so it may be skipped at times
    url: () => 'https://api.gdeltproject.org/api/v2/doc/doc?' + new URLSearchParams({
      query: '(science OR technology OR culture) sourcelang:english',
      mode: 'artlist', format: 'json', maxrecords: '20', timespan: '24h', sort: 'datedesc',
    }),
    parse: (data) => data?.articles?.map((a) => ({ title: a.title, href: a.url, summary: a.domain })),
  },
  {
    name: 'Hacker News', // no key; tech news
    url: () => 'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=20',
    parse: (data) => data?.hits?.map((h) => ({ title: h.title, href: h.url, summary: h.title })),
  },
  {
    name: 'Spaceflight News', // no key; space news
    url: () => 'https://api.spaceflightnewsapi.net/v4/articles/?limit=20',
    parse: (data) => data?.results?.map((a) => ({ title: a.title, href: a.url, summary: a.summary })),
  },
  {
    name: 'The Guardian', // free key needed; skipped when no key is given
    needsKey: 'guardian',
    url: (key) => 'https://content.guardianapis.com/search?' + new URLSearchParams({
      'api-key': key, 'show-fields': 'trailText', 'page-size': '20', 'order-by': 'newest',
    }),
    parse: (data) => data?.response?.results?.map((a) => ({
      title: a.webTitle, href: a.webUrl, summary: a.fields?.trailText,
    })),
  },
]

function safeHttpsUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

function safeWikipediaUrl(value) {
  const href = safeHttpsUrl(value)
  if (!href) return null
  const url = new URL(href)
  return url.hostname === WIKIPEDIA_HOST && url.pathname.startsWith('/wiki/') ? href : null
}

function evenlySample(entries, count) {
  if (entries.length <= count) return entries
  if (count === 1) return [entries[Math.floor((entries.length - 1) / 2)]]
  return Array.from({ length: count }, (_, index) => entries[
    Math.round(index * (entries.length - 1) / (count - 1))
  ])
}

function categoryEntries(category, values) {
  if (!Array.isArray(values)) return []

  return values.flatMap((item) => {
    if (typeof item?.text !== 'string' || !item.text.trim() || !Array.isArray(item.pages)) return []
    const page = item.pages.find((candidate) => safeWikipediaUrl(candidate?.content_urls?.desktop?.page))
    if (!page) return []

    const href = safeWikipediaUrl(page.content_urls.desktop.page)
    const title = typeof page.title === 'string' && page.title.trim()
      ? page.title.replaceAll('_', ' ').trim()
      : item.text.trim()
    if (DISTRESSING_CONTENT.test(`${title} ${item.text}`)) return []

    return [{ href, title, summary: item.text.trim(), category, source: 'Wikipedia' }]
  })
}

export function selectOnThisDayEntries(payload) {
  if (!payload || !CATEGORIES.some((category) => Array.isArray(payload[category]))) {
    throw new Error('The daily highlights response was invalid.')
  }

  const entriesByCategory = Object.fromEntries(CATEGORIES.map((category) => [
    category,
    categoryEntries(category, payload[category]),
  ]))
  const seenLinks = new Set()
  const unique = (entries) => entries.filter((entry) => {
    if (seenLinks.has(entry.href)) return false
    seenLinks.add(entry.href)
    return true
  })
  const selected = [
    ...evenlySample(unique(entriesByCategory.holidays), 1),
    ...evenlySample(unique(entriesByCategory.events), 2),
    ...evenlySample(unique(entriesByCategory.births), 1),
  ]
  const remaining = unique(CATEGORIES.flatMap((category) => entriesByCategory[category]))

  for (const entry of remaining) {
    if (selected.length >= 4) break
    selected.push(entry)
  }

  return selected.slice(0, 4)
}

async function fetchJson(url, fetchImpl, signal) {
  const controller = new AbortController()
  const abort = () => controller.abort()
  if (signal?.aborted) abort()
  signal?.addEventListener('abort', abort, { once: true })
  const timer = setTimeout(abort, REQUEST_TIMEOUT_MS)

  try {
    const response = await fetchImpl(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
    if (!response.ok) {
      throw new Error(`The daily highlights service returned ${response.status}.`)
    }
    return await response.json()
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}

async function fetchWikipedia(date, fetchImpl, signal) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  const results = await Promise.allSettled(CATEGORIES.map(async (category) => {
    const payload = await fetchJson(`${ON_THIS_DAY_API}/${category}/${month}/${day}`, fetchImpl, signal)
    if (!Array.isArray(payload?.[category])) {
      throw new Error('The daily highlights response was invalid.')
    }
    return [category, payload[category]]
  }))

  const ok = results.filter((r) => r.status === 'fulfilled').map((r) => r.value)
  if (!ok.length) throw results[0].reason
  return selectOnThisDayEntries(Object.fromEntries(ok))
}

async function fetchProvider(provider, fetchImpl, signal, apiKeys) {
  const key = provider.needsKey ? apiKeys[provider.needsKey] : undefined
  if (provider.needsKey && !key) return []

  const items = provider.parse(await fetchJson(provider.url(key), fetchImpl, signal)) || []

  return items.flatMap((item) => {
    const href = safeHttpsUrl(item?.href)
    const title = typeof item?.title === 'string' ? item.title.trim() : ''
    const summary = String(item?.summary || title).replace(/<[^>]*>/g, '').trim()
    if (!href || !title || DISTRESSING_CONTENT.test(`${title} ${summary}`)) return []
    return [{ href, title, summary, category: 'news', source: provider.name }]
  })
}

// Takes one item from each provider in turn, so no single source dominates.
function mixNews(lists, count, seenLinks) {
  const mixed = []
  const longest = Math.max(0, ...lists.map((list) => list.length))
  for (let i = 0; i < longest && mixed.length < count; i += 1) {
    for (const list of lists) {
      const entry = list[i]
      if (!entry || seenLinks.has(entry.href) || mixed.length >= count) continue
      seenLinks.add(entry.href)
      mixed.push(entry)
    }
  }
  return mixed
}

export async function fetchOnThisDayEntries(date, {
  fetchImpl = globalThis.fetch,
  signal,
  apiKeys = {},
  newsCount = 4,
} = {}) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError('A valid date is required to load daily highlights.')
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('This browser does not support loading daily highlights.')
  }

  // These are latest-news feeds, so only include them for today's date.
  const isToday = date.toDateString() === new Date().toDateString()
  const providers = isToday && newsCount > 0 ? NEWS_PROVIDERS : []

  const [wiki, ...news] = await Promise.allSettled([
    fetchWikipedia(date, fetchImpl, signal),
    ...providers.map((provider) => fetchProvider(provider, fetchImpl, signal, apiKeys)),
  ])

  if (signal?.aborted) {
    throw new DOMException('The request was aborted.', 'AbortError')
  }

  const wikiEntries = wiki.status === 'fulfilled' ? wiki.value : []
  const newsEntries = mixNews(
    news.filter((r) => r.status === 'fulfilled').map((r) => r.value),
    newsCount,
    new Set(wikiEntries.map((entry) => entry.href)),
  )
  const entries = [...wikiEntries, ...newsEntries]

  if (!entries.length && wiki.status === 'rejected') throw wiki.reason
  return entries
}