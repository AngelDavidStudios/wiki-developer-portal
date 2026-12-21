<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import SiteFooter from '@/components/SiteFooter.vue'
import TopHeader from '@/components/TopHeader.vue'
import UtilBar from '@/components/UtilBar.vue'
import { useCurrent } from '@/lib/current'
import { pref, ui } from '@/lib/ui'

const { route, lang } = useCurrent()
const router = useRouter()

watch(
  lang,
  (l) => {
    document.documentElement.lang = document.documentElement.dataset.lang = l
    pref('ci-lang', l)
  },
  { immediate: true },
)

// the CSS of the wiki works with classes on <body>
watchEffect(() => {
  const c = document.body.classList
  c.toggle('home', route.name === 'home')
  c.toggle('open', ui.open)
  c.toggle('nonav', ui.nonav)
  c.toggle('notoc', ui.notoc)
  c.toggle('focus-on', ui.focus)
  c.toggle('sopen', ui.sopen)
  c.toggle('nohside', ui.nohside)
  c.toggle('nohs', ui.nohs)
})

function onClick(e: MouseEvent) {
  const target = e.target as Element
  // small screens: close the side navigation when tapping outside it
  if (ui.open && !document.getElementById('side')?.contains(target) && !document.getElementById('menu')?.contains(target))
    ui.open = false
  // links inside the page content (v-html) navigate without reloading
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const a = target.closest('a')
  if (!a?.href || a.target || a.hasAttribute('download')) return
  const url = new URL(a.href)
  if (url.origin !== location.origin || !/^\/(en|es)(\/|$)/.test(url.pathname)) return
  e.preventDefault()
  router.push(url.pathname + url.hash)
}
onMounted(() => document.addEventListener('click', onClick))
onBeforeUnmount(() => document.removeEventListener('click', onClick))
</script>

<template>
  <UtilBar />
  <TopHeader />
  <RouterView />
  <SiteFooter />
  <div id="toast" class="toast" :class="{ on: ui.toastOn }" role="status">{{ ui.toast }}</div>
</template>
