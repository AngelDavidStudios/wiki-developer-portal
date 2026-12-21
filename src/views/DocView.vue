<script setup lang="ts">
// A guide page: side navigation, breadcrumbs, the page, On this page and previous/next.
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import SideNav from '@/components/SideNav.vue'
import { copy, enhanceCode } from '@/lib/code'
import { useCurrent } from '@/lib/current'
import { pageMarkdown } from '@/lib/markdown'
import { groupHead, guidePages, historyId, loadBody, pagesOf, recentOf } from '@/lib/pages'
import { scrollToId, useScrollSpy } from '@/lib/scrollspy'
import { say, setFocus, setFontSize, setNav, setToc, ui } from '@/lib/ui'

const { lang, page, t } = useCurrent()
const router = useRouter()

const section = ref<HTMLElement>()
const body = ref('')
const heads = ref<{ id: string; text: string }[]>([])
const mtocOpen = ref(false)
const { active, mark } = useScrollSpy(computed(() => heads.value.map((h) => h.id)))

const guide = computed(() => page.value?.guide ?? 'ci')
const gp = computed(() => guidePages(lang.value, guide.value))
const index = computed(() => (page.value ? gp.value.indexOf(page.value) : -1))
const prev = computed(() => gp.value[index.value - 1])
const next = computed(() => gp.value[index.value + 1])
const recent = computed(() => recentOf(lang.value, guide.value))
const history = computed(() => `/${lang.value}/${historyId(guide.value)}`)
const crumbs = computed(() => {
  const parts = [
    { label: t('docs'), to: `/${lang.value}` },
    { label: t(`${guide.value}Guide`), to: `/${lang.value}/${gp.value[0]!.id}` },
  ]
  const head = page.value && groupHead(page.value)
  if (head) parts.push({ label: head.title, to: `/${lang.value}/${head.id}` })
  return parts
})

let loading = 0
watch(
  page,
  async (p) => {
    // an unknown page opens the first one, as before
    if (!p) return router.replace(`/${lang.value}/${pagesOf(lang.value)[0]!.id}`)
    const n = ++loading
    const html = await loadBody(p)
    if (n !== loading) return
    body.value = html
    await nextTick()
    const el = section.value!
    enhanceCode(el, { copy: t('copy'), copied: () => t('copied'), copyFail: () => t('copyFail') })
    heads.value = [...el.querySelectorAll<HTMLElement>('h2[id]')].map((h) => ({ id: h.id, text: h.textContent ?? '' }))
    ui.nohs = !heads.value.length
    ui.open = false
    mtocOpen.value = false
    document.title = `${p.title} · ${t(`${p.guide}Suffix`)}`
    window.scrollTo(0, 0)
    await nextTick()
    mark()
  },
  { immediate: true },
)
onBeforeUnmount(() => (ui.nohs = false))

function goTo(id: string) {
  mtocOpen.value = false
  scrollToId(id)
}

async function copyMarkdown() {
  if (!section.value || !page.value) return
  say((await copy(pageMarkdown(section.value, page.value.title))) ? t('mdCopied') : t('copyFail'))
}

const inputValue = (e: Event) => (e.target as HTMLInputElement)
</script>

<template>
  <button id="reopen" class="icobtn reopen" :aria-label="t('openNav')" @click="setNav(true)">
    <svg class="i" viewBox="0 0 16 16"><path d="M2 4h12M2 8h12M2 12h12" /></svg>
  </button>
  <button id="showtoc" class="icobtn showtoc" :aria-label="t('showToc')" @click="setToc(true)">
    <svg class="i" viewBox="0 0 16 16"><path d="M5 4h9M5 8h9M5 12h9M2 4h0M2 8h0M2 12h0" /></svg>
  </button>
  <div v-if="page" class="layout">
    <SideNav :page="page" />
    <div class="content">
      <div id="crumbs" class="crumbs">
        <template v-for="c in crumbs" :key="c.to">
          <RouterLink :to="c.to">{{ c.label }}</RouterLink>
          <svg class="i" viewBox="0 0 16 16"><path d="M6 3l5 5-5 5" /></svg>
        </template>
        <b>{{ page.title }}</b>
      </div>
      <h1 id="title">{{ page.title }}</h1>
      <div class="actions">
        <button id="md" class="pill" type="button" @click="copyMarkdown">
          <svg class="i" viewBox="0 0 16 16">
            <rect x="5" y="5" width="9" height="9" rx="1.5" />
            <path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" />
          </svg>
          <span>{{ t('copyMd') }}</span>
        </button>
        <label class="focus">
          <input id="focus" type="checkbox" :checked="ui.focus" @change="setFocus(inputValue($event).checked)" />
          <span>{{ t('focus') }}</span>
        </label>
      </div>
      <details id="mtoc" class="mtoc" :open="mtocOpen" @toggle="mtocOpen = ($event.target as HTMLDetailsElement).open">
        <summary>
          <svg viewBox="0 0 16 16"><path d="M5 3l6 5-6 5z" /></svg><span>{{ t('onPage') }}</span>
        </summary>
        <ul id="mtocl">
          <li v-for="(h, k) in heads" :key="h.id">
            <a :href="`#${h.id}`" :class="{ on: k === active }" @click.prevent="goTo(h.id)">{{ h.text }}</a>
          </li>
        </ul>
      </details>
      <div class="body">
        <main id="main" :style="{ '--fs': `${ui.fs}px` }">
          <section ref="section" class="page on" :data-id="page.id" :lang="page.lang" v-html="body"></section>
          <div id="pn" class="pn">
            <div v-if="next">
              <b>{{ t('next') }}</b><RouterLink :to="`/${lang}/${next.id}`">{{ next.title }}</RouterLink>
            </div>
            <div v-if="prev">
              <b>{{ t('prev') }}</b><RouterLink :to="`/${lang}/${prev.id}`">{{ prev.title }}</RouterLink>
            </div>
          </div>
        </main>
        <aside id="toc" class="toc" :aria-label="t('onPage')">
          <button id="hidetoc" class="icobtn" :aria-label="t('closeToc')" @click="setToc(false)">
            <svg class="i" viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13" /></svg>
          </button>
          <div id="tocl">
            <template v-if="heads.length">
              <b>{{ t('onPage') }}</b>
              <ul>
                <li v-for="(h, k) in heads" :key="h.id">
                  <a :href="`#${h.id}`" :class="{ on: k === active }" @click.prevent="goTo(h.id)">{{ h.text }}</a>
                </li>
              </ul>
            </template>
          </div>
          <details class="recent">
            <summary>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3l6 5-6 5z" /></svg><span>{{ t('recent') }}</span>
            </summary>
            <ul id="recentl">
              <li v-for="r in recent" :key="r.change">
                <RouterLink :to="history">{{ r.change }}</RouterLink><small>{{ r.date }}</small>
              </li>
            </ul>
          </details>
          <div class="fsize">
            <div class="fh">
              <label for="fs">{{ t('fontSize') }}</label><output id="fsv" for="fs">{{ ui.fs }} px</output>
            </div>
            <input
              id="fs"
              type="range"
              min="14"
              max="20"
              step="1"
              :value="ui.fs"
              @input="setFontSize(Number(inputValue($event).value))"
            />
            <div class="sc"><span>14</span><span>20</span></div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
