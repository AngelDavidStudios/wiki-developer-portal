// One-off: splits the single-file wiki (index.html) into per-page content for the Vue app.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const source = process.argv[2]
if (!source) {
  console.error('usage: node scripts/extract-wiki.mjs <path/to/wiki/index.html>')
  process.exit(1)
}
const html = readFileSync(source, 'utf8')
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content')

const attr = (attrs, name) => attrs.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]
const decode = (s) =>
  s.replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[e])
const text = (s) =>
  decode(s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ''))

// internal links (#page-id, #home) become routes of the page's language; images move to /img
const rewrite = (s, lang) =>
  s
    .replace(/href="#home"/g, `href="/${lang}"`)
    .replace(/href="#([^"]+)"/g, `href="/${lang}/$1"`)
    .replace(/(src|href)="img\//g, '$1="/img/')

// a block with an English and a Spanish copy (<div class="lx" lang="en|es">)
const byLang = (s) => {
  const i = s.indexOf('<div class="lx" lang="es">')
  return rewrite(s.slice(0, i), 'en') + rewrite(s.slice(i), 'es')
}

rmSync(out, { recursive: true, force: true })
const pages = []
const search = { en: [], es: [] }
const sections = /<section class="page"([^>]*)>([\s\S]*?)<\/section>/g
for (const [, attrs, body] of html.matchAll(sections)) {
  const page = {
    id: attr(attrs, 'data-id'),
    lang: attr(attrs, 'lang'),
    title: decode(attr(attrs, 'data-t')),
    group: attr(attrs, 'data-g') ? decode(attr(attrs, 'data-g')) : undefined,
    head: /\sdata-head(\s|$)/.test(attrs) || undefined,
    guide: attr(attrs, 'data-guide') ?? 'ci',
  }
  pages.push(page)
  search[page.lang].push({ id: page.id, text: text(body).replace(/\s+/g, ' ').toLowerCase() })
  const file = join(out, 'pages', page.lang, `${page.id}.html`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, rewrite(body.trim(), page.lang) + '\n')
}

// "Recently added": the first five rows of each guide's document history
const recent = {}
for (const lang of ['en', 'es']) {
  recent[lang] = {}
  for (const [guide, id] of [['ci', 'document-history'], ['cd', 'cd-document-history']]) {
    const body = readFileSync(join(out, 'pages', lang, `${id}.html`), 'utf8')
    const rows = [...body.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].slice(1, 6)
    recent[lang][guide] = rows.map(([, r]) => {
      const cells = [...r.matchAll(/<td>([\s\S]*?)<\/td>/g)].map(([, c]) => text(c).trim())
      return { change: cells[0], date: cells[2] }
    })
  }
}

const home = html.match(/<div id="home">\s*<div>([\s\S]*?)<\/div>\s*<aside class="hside"/)[1]
const footer = html.match(/<footer>([\s\S]*?)<button class="totop"/)[1]
writeFileSync(join(out, 'home.html'), byLang(home.trim()) + '\n')
writeFileSync(join(out, 'footer.html'), byLang(footer.trim()) + '\n')
writeFileSync(join(out, 'pages.json'), JSON.stringify({ pages, recent }, null, 2) + '\n')
for (const lang of ['en', 'es']) writeFileSync(join(out, `search.${lang}.json`), JSON.stringify(search[lang]) + '\n')
console.log(`${pages.length} pages written to ${out}`)
