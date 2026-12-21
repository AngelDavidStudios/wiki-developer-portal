<script setup lang="ts">
// Side navigation of the current guide: a tree where the group of the open page opens by itself.
import { computed, reactive, watch } from 'vue'
import { useCurrent } from '@/lib/current'
import { type Page, navGroups } from '@/lib/pages'
import { setNav, ui } from '@/lib/ui'

const props = defineProps<{ page: Page }>()
const { lang, t } = useCurrent()

const guide = computed(() => props.page.guide)
const groups = computed(() => navGroups(lang.value, guide.value))
const open = reactive<Record<string, boolean>>({})
const touched = new Set<string>() // groups the user opened or closed

watch([lang, guide], () => {
  touched.clear()
  for (const k in open) delete open[k]
})
watch(
  () => [props.page.id, groups.value] as const,
  () => {
    const current = groups.value.find((g) => g.head.id === props.page.id || g.items?.some((p) => p.id === props.page.id))
    for (const g of groups.value) {
      const key = g.head.group
      if (!g.items || !key) continue
      if (!touched.has(key)) open[key] = false
    }
    if (current?.items && current.head.group) open[current.head.group] = true
  },
  { immediate: true },
)

function toggle(key: string) {
  touched.add(key)
  open[key] = !open[key]
}

function collapse() {
  if (matchMedia('(max-width:900px)').matches) ui.open = false
  else setNav(false)
}

// example URL: change it for the bank's portal
const portal = 'https://reportes.angel-cloud.dev/'
</script>

<template>
  <nav id="side" class="side" :aria-label="t(`${guide}Guide`)">
    <div class="shead">
      <b>Developer Portal</b><small id="sguide">{{ t(`${guide}Guide`) }}</small>
      <button id="collapse" class="icobtn" :aria-label="t('closeNav')" @click="collapse">
        <svg class="i" viewBox="0 0 16 16"><path d="M10 3L5 8l5 5" /></svg>
      </button>
    </div>
    <ul id="nav">
      <template v-for="g in groups" :key="g.head.id">
        <li v-if="g.items && g.head.group" :data-g="g.head.group" :class="{ open: open[g.head.group] }">
          <button
            class="grp"
            type="button"
            :aria-expanded="!!open[g.head.group]"
            :aria-label="`${t('open')} ${g.head.title}`"
            @click="toggle(g.head.group)"
          >
            <svg viewBox="0 0 16 16"><path d="M5 3l6 5-6 5z" /></svg>
          </button>
          <RouterLink :to="`/${lang}/${g.head.id}`" :class="{ on: g.head.id === page.id }">{{ g.head.title }}</RouterLink>
          <ul>
            <li v-for="p in g.items" :key="p.id">
              <RouterLink :to="`/${lang}/${p.id}`" :class="{ on: p.id === page.id }">{{ p.title }}</RouterLink>
            </li>
          </ul>
        </li>
        <li v-else>
          <RouterLink :to="`/${lang}/${g.head.id}`" :class="{ on: g.head.id === page.id }">{{ g.head.title }}</RouterLink>
        </li>
      </template>
    </ul>
    <div class="mlinks">
      <RouterLink :to="`/${lang}/getting-started`">{{ t('ciGuide') }}</RouterLink>
      <RouterLink :to="`/${lang}/cd-getting-started`">{{ t('cdGuide') }}</RouterLink>
      <a class="portal" :href="portal">{{ t('portal') }}</a>
    </div>
  </nav>
</template>
