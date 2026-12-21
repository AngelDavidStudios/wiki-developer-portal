// Layout state shared by the components; it becomes classes on <body> (see App.vue).
import { reactive } from 'vue'

export function pref(key: string): string | null
export function pref(key: string, value: string): void
export function pref(key: string, value?: string) {
  try {
    if (value === undefined) return localStorage.getItem(key)
    localStorage.setItem(key, value)
  } catch {
    // storage blocked: preferences last until the page closes
  }
  return value === undefined ? null : undefined
}

const focus = pref('ci-focus') === '1'

export const ui = reactive({
  open: false, // side navigation on small screens
  nonav: focus || pref('ci-nonav') === '1',
  notoc: pref('ci-notoc') === '1',
  focus,
  sopen: false, // search on small screens
  nohside: false,
  nohs: false, // page without sections
  fs: Number(pref('ci-fs')) || 16,
  toast: '',
  toastOn: false,
})

// in focus mode the side navigation starts closed and opening or closing it is not saved
export function setNav(open: boolean) {
  ui.nonav = !open
  if (!ui.focus) pref('ci-nonav', open ? '0' : '1')
}

export function setFocus(on: boolean) {
  ui.focus = on
  ui.nonav = on || pref('ci-nonav') === '1'
  pref('ci-focus', on ? '1' : '0')
}

export function setToc(show: boolean) {
  ui.notoc = !show
  pref('ci-notoc', show ? '0' : '1')
}

export function setFontSize(px: number) {
  ui.fs = px
  pref('ci-fs', String(px))
}

let toastTimer: ReturnType<typeof setTimeout> | undefined
export function say(text: string) {
  ui.toast = text
  ui.toastOn = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (ui.toastOn = false), 1600)
}
