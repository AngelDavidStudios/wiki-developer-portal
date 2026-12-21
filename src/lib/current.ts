// Language and page of the current route, and the interface texts in that language.
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { type Lang, type TextKey, translate } from '@/i18n'
import { findPage } from './pages'

export function useCurrent() {
  const route = useRoute()
  const lang = computed<Lang>(() => (route.params.lang === 'es' ? 'es' : 'en'))
  const page = computed(() =>
    route.name === 'page' ? findPage(lang.value, String(route.params.id)) : undefined,
  )
  const t = (key: TextKey) => translate(lang.value, key)
  return { route, lang, page, t }
}
