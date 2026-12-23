import assert from 'node:assert/strict'
import test from 'node:test'
import { fetchOnThisDayEntries, selectOnThisDayEntries } from './onThisDay.js'

function makeEvents(count) {
  return Array.from({ length: count }, (_, index) => ({
    text: `Highlight ${index + 1}`,
    year: 2000 + index,
    pages: [{
      title: `Article_${index + 1}`,
      content_urls: {
        desktop: { page: `https://en.wikipedia.org/wiki/Article_${index + 1}` },
      },
    }],
  }))
}

const ok = (data) => ({ ok: true, json: async () => data })
const wikiResponse = (url) => {
  const category = url.split('/').at(-3)
  return ok({
    [category]: [{
      text: `Nice ${category}`,
      pages: [{
        title: category,
        content_urls: { desktop: { page: `https://en.wikipedia.org/wiki/${category}` } },
      }],
    }],
  })
}

// Fake fetch for Wikipedia and every news provider.
const mockFetch = (urls = [], failing = []) => async (url) => {
  urls.push(url)
  if (failing.some((part) => url.includes(part))) return { ok: false, status: 503 }
  if (url.includes('wikipedia.org')) return wikiResponse(url)
  if (url.includes('gdeltproject')) {
    return ok({ articles: [{ title: 'GDELT item', url: 'https://example.com/g', domain: 'example.com' }] })
  }
  if (url.includes('algolia')) {
    return ok({ hits: [
      { title: 'A deadly attack', url: 'https://example.com/bad' },
      { title: 'Insecure item', url: 'http://example.com/http' },
      { title: 'HN item', url: 'https://example.com/h' },
    ] })
  }
  if (url.includes('spaceflightnews')) {
    return ok({ results: [{ title: 'Space item', url: 'https://example.com/s', summary: 'Space' }] })
  }
  return ok({ response: { results: [{
    webTitle: 'Guardian item', webUrl: 'https://example.com/n', fields: { trailText: '<b>Good</b> news' },
  }] } })
}

const sourcesOf = (entries) => entries.filter((e) => e.category === 'news').map((e) => e.source)

test('fetches date-specific categories and selects four linked previews', async () => {
  const requestUrls = []
  const entries = await fetchOnThisDayEntries(new Date(2026, 11, 20), {
    newsCount: 0,
    fetchImpl: async (url) => {
      requestUrls.push(url)
      const category = url.split('/').at(-3)
      const payload = {
        holidays: makeEvents(1),
        events: makeEvents(8).map((event, index) => ({
          ...event,
          pages: [{
            title: `Event_${index + 1}`,
            content_urls: {
              desktop: { page: `https://en.wikipedia.org/wiki/Event_${index + 1}` },
            },
          }],
        })),
        births: makeEvents(1).map((event) => ({
          ...event,
          pages: [{
            title: 'Birth',
            content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Birth' } },
          }],
        })),
      }
      return ok({ [category]: payload[category] })
    },
  })

  assert.deepEqual(requestUrls.sort(), [
    'https://en.wikipedia.org/api/rest_v1/feed/onthisday/births/12/20',
    'https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/12/20',
    'https://en.wikipedia.org/api/rest_v1/feed/onthisday/holidays/12/20',
  ])
  assert.deepEqual(entries.map(({ title }) => title), ['Article 1', 'Event 1', 'Event 8', 'Birth'])
})

test('excludes duplicate, distressing, and non-Wikipedia links from highlights', () => {
  const entries = selectOnThisDayEntries({
    holidays: [
      ...makeEvents(1),
      makeEvents(1)[0],
      {
        text: 'External page',
        pages: [{
          title: 'External',
          content_urls: { desktop: { page: 'https://example.com/article' } },
        }],
      },
    ],
    events: [{
      text: 'A violent attack takes place',
      pages: [{
        title: 'A history article',
        content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/History' } },
      }],
    }],
  })

  assert.equal(entries.length, 1)
  assert.equal(entries[0].href, 'https://en.wikipedia.org/wiki/Article_1')
})

test('reports invalid responses and service failures', async () => {
  assert.throws(() => selectOnThisDayEntries({}), /response was invalid/)
  await assert.rejects(
    fetchOnThisDayEntries(new Date(2026, 11, 20), {
      fetchImpl: async () => ({ ok: false, status: 503 }),
    }),
    /returned 503/,
  )
})

test('adds safe news for today and skips the Guardian without a key', async () => {
  const entries = await fetchOnThisDayEntries(new Date(), { fetchImpl: mockFetch() })
  assert.deepEqual(sourcesOf(entries), ['GDELT', 'Hacker News', 'Spaceflight News'])
  assert.ok(entries.some((e) => e.title === 'HN item'))
  assert.ok(!entries.some((e) => /attack|Insecure/.test(e.title)))
})

test('includes the Guardian with a key and strips HTML', async () => {
  const entries = await fetchOnThisDayEntries(new Date(), {
    fetchImpl: mockFetch(), apiKeys: { guardian: 'test-key' },
  })
  assert.equal(sourcesOf(entries).length, 4)
  assert.equal(entries.find((e) => e.source === 'The Guardian').summary, 'Good news')
})

test('does not request news for another date', async () => {
  const urls = []
  await fetchOnThisDayEntries(new Date(2020, 0, 1), { fetchImpl: mockFetch(urls) })
  assert.ok(urls.every((url) => url.includes('wikipedia.org')))
})

test('keeps working when one side fails', async () => {
  const noGdelt = await fetchOnThisDayEntries(new Date(), { fetchImpl: mockFetch([], ['gdelt']) })
  assert.deepEqual(sourcesOf(noGdelt), ['Hacker News', 'Spaceflight News'])

  const noWiki = await fetchOnThisDayEntries(new Date(), { fetchImpl: mockFetch([], ['wikipedia']) })
  assert.ok(noWiki.length > 0 && noWiki.every((e) => e.category === 'news'))
})

test('rejects when the caller aborts', async () => {
  const controller = new AbortController()
  controller.abort()
  await assert.rejects(
    fetchOnThisDayEntries(new Date(), { fetchImpl: mockFetch(), signal: controller.signal }),
    { name: 'AbortError' },
  )
})