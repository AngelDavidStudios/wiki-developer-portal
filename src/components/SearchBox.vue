<script setup lang="ts">
// Search in the current language: page titles and text.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { Lang } from '@/i18n'
import { useCurrent } from '@/lib/current'
import { findPage } from '@/lib/pages'
import { ui } from '@/lib/ui'

interface Entry {
  id: string
  text: string
}

const { lang, t } = useCurrent()
const router = useRouter()
const box = ref<HTMLElement>()
const input = ref<HTMLInputElement>()
const query = ref('')
const index = ref<Entry[]>([])

const indexes = import.meta.glob<Entry[]>('../content/search.*.json', { import: 'default' })
watch(
  lang,
  async (l: Lang) => (index.value = await indexes[`../content/search.${l}.json`]!()),
  { immediate: true },
)

const v = computed(() => query.value.trim().toLowerCase())
const hits = computed(() =>
  v.value.length < 2
    ? []
    : index.value
        .filter((e) => e.text.includes(v.value))
        .slice(0, 8)
        .map((e) => {
          const p = findPage(lang.value, e.id)!
          return { to: `/${lang.value}/${p.id}`, title: p.title, where: t(`${p.guide}Guide`) + (p.group ? ' · ' + p.group : '') }
        }),
)
const empty = computed(() => v.value.length < 2)

function close() {
  query.value = ''
  ui.sopen = false
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Enter' && hits.value[0]) {
    router.push(hits.value[0].to)
    close()
  }
  if (e.key === 'Escape') close()
}

// the search button on small screens
watch(
  () => ui.sopen,
  (o) => o && setTimeout(() => input.value?.focus()),
)

const onClick = (e: MouseEvent) => {
  const target = e.target as Node
  if (!box.value?.contains(target) && !document.getElementById('sbtn')?.contains(target)) close()
}
onMounted(() => document.addEventListener('click', onClick))
onBeforeUnmount(() => document.removeEventListener('click', onClick))
</script>

<template>
  <div id="search" ref="box" class="search" :data-empty="empty ? '' : undefined">
    <div class="sbox">
      <label>
        <svg class="i" viewBox="0 0 16 16"><circle cx="7" cy="7" r="5" /><path d="M11 11l3.5 3.5" /></svg>
        <input
          id="q"
          ref="input"
          v-model="query"
          type="search"
          :placeholder="t('searchGuide')"
          :aria-label="t('searchGuide')"
          autocomplete="off"
          @keydown="onKey"
        />
      </label>
    </div>
    <ul id="hits">
      <template v-if="!empty">
        <li v-for="h in hits" :key="h.to">
          <RouterLink :to="h.to" @click="close">{{ h.title }}<small>{{ h.where }}</small></RouterLink>
        </li>
        <li v-if="!hits.length"><a>{{ t('noResults') }}</a></li>
      </template>
    </ul>
  </div>
</template>
