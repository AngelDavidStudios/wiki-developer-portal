<script setup lang="ts">
// Home: guide cards (both languages, CSS shows the current one) and the On this page panel.
import { computed, nextTick, watch } from 'vue'
import html from '@/content/home.html?raw'
import { useCurrent } from '@/lib/current'
import { scrollToId, useScrollSpy } from '@/lib/scrollspy'
import { ui } from '@/lib/ui'

const { lang, t } = useCurrent()

// the Spanish headings end in -es
const ids = computed(() => ['h-ci', 'h-cd', 'h-res'].map((id) => (lang.value === 'es' ? `${id}-es` : id)))
const labels = ['ciGuide', 'cdGuide', 'resources'] as const
const { active, mark } = useScrollSpy(ids)

watch(
  lang,
  async () => {
    document.title = t('homeTitle')
    await nextTick()
    mark()
  },
  { immediate: true },
)

const related = [
  { href: 'https://github.com/redhat-developer/rhdh', label: 'Red Hat Developer Hub' },
  { href: 'https://github.com/backstage/community-plugins', key: 'community' as const },
  { href: 'https://learn.microsoft.com/azure/key-vault/', label: 'Azure Key Vault' },
  { href: 'https://learn.microsoft.com/azure/devops/artifacts/quickstarts/universal-packages', label: 'Universal Packages' },
]
</script>

<template>
  <div id="home">
    <div v-html="html"></div>
    <aside class="hside" :aria-label="t('onPage')">
      <div class="hd">
        <h2>{{ t('onPage') }}</h2>
        <button id="hsclose" class="icobtn" :aria-label="t('closePanel')" @click="ui.nohside = true">
          <svg class="i" viewBox="0 0 16 16"><path d="M6 3l5 5-5 5" /></svg>
        </button>
      </div>
      <ul class="otp">
        <li v-for="(id, k) in ids" :key="id">
          <a :href="`/${lang}`" :class="{ on: k === active }" @click.prevent="scrollToId(id)">{{ t(labels[k]!) }}</a>
        </li>
      </ul>
      <h3>{{ t('related') }}</h3>
      <ul>
        <li v-for="r in related" :key="r.href">
          <a :href="r.href">{{ r.key ? t(r.key) : r.label }}</a>
          <svg class="i ext" viewBox="0 0 16 16"><path d="M9 2h5v5M14 2L7 9M12 10v4H2V4h4" /></svg>
        </li>
      </ul>
    </aside>
  </div>
</template>
