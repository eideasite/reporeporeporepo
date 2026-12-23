import { getArticleTitle, makeSafeFilename } from './article.js'
import { richTextToPlainText } from './richText.js'

// Give the browser time to start the download before freeing the URL.
const REVOKE_DELAY_MS = 1000

function downloadTextFile(text, filename) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  try {
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
  } finally {
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS)
  }
}

export function downloadArticle(article) {
  const title = getArticleTitle(article)
  const body = richTextToPlainText(article?.body || '')

  downloadTextFile(`${title}\n\n${body}`, `${makeSafeFilename(title)}.txt`)
}