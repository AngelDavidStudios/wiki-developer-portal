// The open page as Markdown, for the "Copy Markdown" button.
import { plain } from './code'

const inline = (n: Node): string =>
  [...n.childNodes]
    .map((c) => {
      if (c.nodeType === Node.TEXT_NODE) return c.textContent ?? ''
      const el = c as HTMLElement
      if (el.tagName === 'BR') return '<br>'
      if (el.tagName === 'CODE') return '`' + el.textContent + '`'
      if (el.tagName === 'STRONG' || el.tagName === 'B') return '**' + inline(el) + '**'
      if (el.tagName === 'A') return `[${inline(el)}](${el.getAttribute('href')})`
      return inline(el)
    })
    .join('')
    .replace(/\s+/g, ' ')

export function pageMarkdown(section: HTMLElement, title: string) {
  const out = ['# ' + title]
  for (const el of section.children as HTMLCollectionOf<HTMLElement>) {
    const t = el.tagName
    if (t === 'H1') continue
    if (t === 'H2') out.push('## ' + (el.textContent ?? '').trim())
    else if (t === 'H3') out.push('### ' + (el.textContent ?? '').trim())
    else if (t === 'P') out.push(inline(el).trim())
    else if ((t === 'UL' || t === 'OL') && !el.classList.contains('tools')) {
      const s = Number(el.getAttribute('start') || 1)
      out.push([...el.children].map((li, k) => (t === 'OL' ? `${s + k}. ` : '- ') + inline(li).trim()).join('\n'))
    } else if (el.classList.contains('pre'))
      out.push('```' + (el.dataset.lang || (el.classList.contains('term') ? 'sh' : '')) + '\n' + plain(el) + '\n```')
    else if (el.classList.contains('shot')) {
      const img = el.querySelector('img')!
      out.push(`![${img.alt}](${img.getAttribute('src')})`)
    } else if (el.classList.contains('tools'))
      out.push(
        [...el.children]
          .map((li) => '- ' + li.querySelector('b')?.textContent + ' ' + li.querySelector('span')?.textContent)
          .join('\n'),
      )
    else if (el.classList.contains('note'))
      out.push('> **' + el.querySelector('b')?.textContent + '** ' + inline(el.querySelector('p')!).trim())
    else if (el.classList.contains('tbl')) {
      const rows = [...el.querySelectorAll('tr')].map(
        (r) => '| ' + [...r.cells].map((c) => inline(c).trim().replace(/\|/g, '\\|')).join(' | ') + ' |',
      )
      rows.splice(1, 0, '|' + ' --- |'.repeat(el.querySelector('tr')!.cells.length))
      out.push(rows.join('\n'))
    } else if (t === 'FIGURE') out.push('*' + (el.querySelector('figcaption')?.textContent ?? '').trim() + '*')
  }
  return out.join('\n\n') + '\n'
}
