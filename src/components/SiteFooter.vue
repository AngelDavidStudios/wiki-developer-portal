<script setup lang="ts">
// Footer: links in both languages (CSS shows the current one) and the back-to-top button.
import html from '@/content/footer.html?raw'
import { useCurrent } from '@/lib/current'

const { t } = useCurrent()
const toTop = () => window.scrollTo(0, 0)
</script>

<template>
  <footer>
    <div v-html="html"></div>
    <button id="totop" class="totop" type="button" @click="toTop">
      <svg viewBox="0 0 16 16"><path d="M8 3l6 8H2z" /></svg><span>{{ t('top') }}</span>
    </button>
  </footer>
</template>
