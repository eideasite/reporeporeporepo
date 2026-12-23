// Usage: node tidy-css.mjs styles.css   (writes styles.tidy.css)
import { readFileSync, writeFileSync } from 'node:fs'

const input = process.argv[2]
if (!input) throw new Error('Usage: node tidy-css.mjs <file.css>')

let css = readFileSync(input, 'utf8').replace(/\r\n/g, '\n')

// Replace text that must appear exactly once; otherwise skip and report it.
function edit(label, find, replacement = '') {
  const count = css.split(find).length - 1
  if (count !== 1) return console.warn(`SKIP  ${label} (found ${count})`)
  css = css.replace(find, () => replacement)
  console.log(`OK    ${label}`)
}

// Both .status-save rules must be present before merging them.
const statusExtra = '.status-save { min-width: 0; overflow-wrap: anywhere; }\n'
if (css.includes(statusExtra)) {
  edit('merge .status-save', 'gap: 0 6px; margin-left: 10px; }', 'gap: 0 6px; margin-left: 10px; min-width: 0; overflow-wrap: anywhere; }')
  if (css.includes('margin-left: 10px; min-width: 0;')) edit('remove duplicate .status-save', statusExtra)
}

edit('merge .article-list-main',
  '.article-list-main { gap: 5px; }\n.article-list-main { grid-column: 1; grid-row: 1; align-self: stretch; }',
  '.article-list-main { grid-column: 1; grid-row: 1; align-self: stretch; gap: 5px; }')

// The later .eyebrow rule overrides every value in the first one.
edit('remove overridden .eyebrow',
  '.eyebrow { color: var(--muted); font-size: .72rem; letter-spacing: .08em; text-transform: uppercase; }\n')

// :last-child already covers :only-child with the same declaration.
edit('remove redundant :only-child rule',
  '.composer-actions > :only-child, .editor-actions > :only-child, .dialog-actions > :only-child, .session-actions > :only-child, .external-ai-main-actions > :only-child { margin-left: auto; }\n')

const output = input.replace(/(\.css)?$/, '.tidy.css')
writeFileSync(output, css)
console.log(`Saved ${output}`)