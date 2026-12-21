<script setup lang="ts">
// Header: menu button (small screens), logo, guides, search and the portal link.
import { useCurrent } from '@/lib/current'
import { ui } from '@/lib/ui'
import SearchBox from './SearchBox.vue'

const { lang, page, t } = useCurrent()

// example URL: change it for the bank's portal
const portal = 'https://reportes.angel-cloud.dev/'
</script>

<template>
  <header class="top">
    <button id="menu" class="menu" :aria-expanded="ui.open" aria-controls="side" @click="ui.open = !ui.open">
      <svg class="i" viewBox="0 0 16 16"><path d="M2 4h12M2 8h12M2 12h12" /></svg><span>{{ t('menu') }}</span>
    </button>
    <RouterLink class="logo" :to="`/${lang}`" :aria-label="t('logo')">
      <img class="l" src="/img/produbanco-logo-light.svg" alt="Produbanco" />
      <img class="d" src="/img/produbanco-logo-dark.svg" alt="Produbanco" />
    </RouterLink>
    <nav class="guides" :aria-label="t('guides')">
      <RouterLink id="gci" :class="{ on: page?.guide === 'ci' }" :to="`/${lang}/getting-started`">{{ t('ciGuide') }}</RouterLink>
      <RouterLink id="gcd" :class="{ on: page?.guide === 'cd' }" :to="`/${lang}/cd-getting-started`">{{ t('cdGuide') }}</RouterLink>
    </nav>
    <button
      id="sbtn"
      class="icobtn sbtn"
      type="button"
      :aria-label="t('search')"
      :aria-expanded="ui.sopen"
      aria-controls="search"
      @click="ui.sopen = !ui.sopen"
    >
      <svg class="i" viewBox="0 0 16 16"><circle cx="7" cy="7" r="5" /><path d="M11 11l3.5 3.5" /></svg>
    </button>
    <SearchBox />
    <a class="portal" :href="portal">{{ t('portal') }}</a>
  </header>
</template>
