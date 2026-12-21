import { createRouter, createWebHistory } from 'vue-router'
import { pref } from '@/lib/ui'
import DocView from '@/views/DocView.vue'
import HomeView from '@/views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: () => `/${pref('ci-lang') === 'es' ? 'es' : 'en'}` },
    { path: '/:lang(en|es)', name: 'home', component: HomeView },
    { path: '/:lang(en|es)/:id', name: 'page', component: DocView },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
