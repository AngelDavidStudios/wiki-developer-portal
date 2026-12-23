import { type RouteLocation, createRouter, createWebHistory } from 'vue-router'
import { pref } from '@/lib/ui'
import DocView from '@/views/DocView.vue'
import HomeView from '@/views/HomeView.vue'

// pages that were renamed or removed: their old links open the page that replaced them
const moved: Record<string, string> = {
  package: 'image',
  feed: 'image',
  agent: 'prerequisites',
  'change-postgres': 'cd-change-postgres',
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: () => `/${pref('ci-lang') === 'es' ? 'es' : 'en'}` },
    { path: '/:lang(en|es)', name: 'home', component: HomeView },
    ...Object.entries(moved).map(([from, to]) => ({
      path: `/:lang(en|es)/${from}`,
      redirect: (r: RouteLocation) => `/${r.params.lang}/${to}`,
    })),
    { path: '/:lang(en|es)/:id', name: 'page', component: DocView },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
