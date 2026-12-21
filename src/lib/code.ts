// Code blocks: editor (file tab, line numbers, syntax colors), terminal header and copy button.
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

type Part = [text: string, cls: string]

const tok = (t: string, re: RegExp, cls: (m: RegExpExecArray) => string): Part[] => {
  const out: Part[] = []
  let i = 0
  let m: RegExpExecArray | null
  re.lastIndex = 0
  while ((m = re.exec(t))) {
    if (m.index > i) out.push([t.slice(i, m.index), ''])
    out.push([m[0], cls(m)])
    i = m.index + m[0].length
    if (!m[0].length) re.lastIndex++
  }
  if (i < t.length) out.push([t.slice(i), ''])
  return out
}

const paint = (parts: Part[]) => parts.map(([t, c]) => (c ? `<span class="${c}">${esc(t)}</span>` : esc(t))).join('')

const highlight: Record<string, (line: string) => string> = {
  yaml: (l) => {
    const m = l.match(/^(\s*-?\s*)([\w.$()-]+)(:)(?=\s|$)(.*)$/)
    const rest = m ? m[4]! : l
    const head = m ? esc(m[1]!) + `<span class="hk">${esc(m[2]!)}</span>:` : ''
    return (
      head +
      paint(
        tok(rest, /(^|\s)#.*$|'[^']*'|"[^"]*"|\$\([^)]*\)|\$\{[^}]*\}/g, (x) =>
          x[0].trim().startsWith('#') ? 'hc' : x[0].startsWith('$') ? 'hv' : 'hs',
        ),
      )
    )
  },
  env: (l) =>
    /^\s*#/.test(l)
      ? `<span class="hc">${esc(l)}</span>`
      : l.replace(
          /^(\w+)(=)(.*)$/,
          (_, k: string, _e: string, v: string) => `<span class="hk">${esc(k)}</span>=` + paint(tok(v, /\$\{[^}]*\}/g, () => 'hv')),
        ),
  ts: (l) => paint(tok(l, /'[^']*'|\b(import|export|const|from)\b/g, (x) => (x[0][0] === "'" ? 'hs' : 'hw'))),
  docker: (l) =>
    paint(
      tok(l, /^[A-Z]+\b|"[^"]*"|(^|\s)#.*$/g, (x) =>
        x[0].startsWith('"') ? 'hs' : x[0].trim().startsWith('#') ? 'hc' : 'hw',
      ),
    ),
}

// what the copy button copies: the file as is, or only the terminal commands (without the comments on the right)
const noComments = (t: string) => t.replace(/[ \t]+#.*$/gm, '').replace(/\s+$/, '')

export const plain = (box: HTMLElement) =>
  box.classList.contains('ed')
    ? (box.dataset.raw ?? '')
    : box.classList.contains('term')
      ? [...box.querySelectorAll('.cmd')].map((c) => noComments(c.textContent ?? '')).join('\n')
      : noComments(box.querySelector('pre')?.innerText ?? '')

export const copy = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

const copyIcon =
  '<svg class="i" viewBox="0 0 16 16"><rect x="5" y="5" width="9" height="9" rx="1.5"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5"/></svg>'

export interface CodeTexts {
  copy: string
  copied: () => string
  copyFail: () => string
}

export function enhanceCode(root: HTMLElement, texts: CodeTexts) {
  for (const box of root.querySelectorAll<HTMLElement>('.pre.ed')) {
    const code = box.querySelector('code')!
    const raw = code.textContent ?? ''
    const f = highlight[box.dataset.lang ?? ''] ?? esc
    box.dataset.raw = raw
    code.innerHTML = raw
      .split('\n')
      .map((l) => `<span class="l">${f(l) || ' '}</span>`)
      .join('')
    box.querySelector('pre')!.style.setProperty('--l0', String((Number(box.dataset.start) || 1) - 1))
    const h = document.createElement('div')
    h.className = 'edh'
    const file = box.dataset.file ?? ''
    h.innerHTML = `<span>${box.dataset.icon ? `<img src="/img/icons/${box.dataset.icon}.svg" alt="">` : ''}${esc(file.split('/').pop() ?? '')}</span>`
    h.title = file
    box.prepend(h)
  }
  for (const box of root.querySelectorAll<HTMLElement>('.pre.term')) {
    const h = document.createElement('div')
    h.className = 'termh'
    h.innerHTML = '<i></i><i></i><i></i><b>Terminal</b>'
    box.prepend(h)
  }
  for (const box of root.querySelectorAll<HTMLElement>('.pre')) {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'cp'
    b.setAttribute('aria-label', texts.copy)
    b.innerHTML = copyIcon
    b.addEventListener('click', async () => {
      b.dataset.ok = (await copy(plain(box))) ? texts.copied() : texts.copyFail()
      setTimeout(() => delete b.dataset.ok, 1600)
    })
    box.appendChild(b)
  }
}
