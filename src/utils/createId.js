let fallbackCounter = 0

function createFallbackId() {
  fallbackCounter += 1
  return [
    Date.now().toString(36),
    fallbackCounter.toString(36),
    Math.random().toString(36).slice(2, 10),
  ].join('-')
}

export function createId(prefix) {
  const label = typeof prefix === 'string' ? prefix.trim() : ''
  const id = typeof globalThis.crypto?.randomUUID === 'function'
    ? globalThis.crypto.randomUUID()
    : createFallbackId()

  return label ? `${label}-${id}` : id
}