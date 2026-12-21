<script setup lang="ts">
// Top bar: language menu and Preferences (text theme and code theme).
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Lang } from '@/i18n'
import { useCurrent } from '@/lib/current'
import { pref } from '@/lib/ui'

const { route, lang, t } = useCurrent()
const router = useRouter()
const root = document.documentElement

const menu = ref<'lang' | 'pref' | null>(null)
const langBtn = ref<HTMLButtonElement>()
const prefBtn = ref<HTMLButtonElement>()
const bar = ref<HTMLElement>()
const theme = ref(root.dataset.theme ?? 'device')
const code = ref(root.dataset.code ?? 'light')

const toggle = (m: 'lang' | 'pref') => (menu.value = menu.value === m ? null : m)

function chooseLang(l: Lang) {
  menu.value = null
  if (l === lang.value) return
  router.push(route.name === 'page' ? `/${l}/${String(route.params.id)}` : `/${l}`)
}

function setTheme(v: string) {
  theme.value = v
  if (v === 'device') delete root.dataset.theme
  else root.dataset.theme = v
  pref('ci-theme', v)
}

function setCode(v: string) {
  code.value = v
  root.dataset.code = v
  pref('ci-code', v)
}

const onClick = (e: MouseEvent) => {
  if (menu.value && !bar.value?.contains(e.target as Node)) menu.value = null
}
const onKey = (e: KeyboardEvent) => {
  if (e.key !== 'Escape' || !menu.value) return
  ;(menu.value === 'lang' ? langBtn : prefBtn).value?.focus()
  menu.value = null
}
onMounted(() => {
  document.addEventListener('click', onClick)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onClick)
  document.removeEventListener('keydown', onKey)
})

const check = 'm1 9 4 4L15 2'
</script>

<template>
  <div ref="bar" class="util">
    <div class="prefs">
      <button
        id="langb"
        ref="langBtn"
        type="button"
        aria-haspopup="listbox"
        :aria-expanded="menu === 'lang'"
        aria-controls="langm"
        @click="toggle('lang')"
      >
        <span>{{ t('langName') }}</span><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3h8L5 8z" /></svg>
      </button>
      <div id="langm" class="langm" role="listbox" :aria-label="t('language')" :hidden="menu !== 'lang'">
        <button
          v-for="[v, name] in [['en', 'English'], ['es', 'Español']] as const"
          :key="v"
          type="button"
          role="option"
          :aria-selected="v === lang"
          @click="chooseLang(v)"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true"><path :d="check" /></svg>{{ name }}
        </button>
      </div>
    </div>
    <div class="prefs">
      <button
        id="prefb"
        ref="prefBtn"
        type="button"
        :aria-expanded="menu === 'pref'"
        aria-controls="prefm"
        @click="toggle('pref')"
      >
        <span>{{ t('prefs') }}</span><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3h8L5 8z" /></svg>
      </button>
      <div id="prefm" class="prefm" :hidden="menu !== 'pref'">
        <b>{{ t('prefs') }}</b>
        <div class="pg" role="radiogroup" aria-labelledby="ttl">
          <span id="ttl">{{ t('textTheme') }}</span>
          <label v-for="v in ['light', 'dark', 'device'] as const" :key="v">
            <input type="radio" name="tt" :value="v" :checked="theme === v" @change="setTheme(v)" /><span>{{ t(v) }}</span>
          </label>
        </div>
        <div class="pg" role="radiogroup" aria-labelledby="ctl">
          <span id="ctl">{{ t('codeTheme') }}</span>
          <label v-for="v in ['light', 'dark'] as const" :key="v">
            <input type="radio" name="ct" :value="v" :checked="code === v" @change="setCode(v)" /><span>{{ t(v) }}</span>
          </label>
        </div>
      </div>
    </div>
  </div>
</template>
