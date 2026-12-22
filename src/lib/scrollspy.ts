// "On this page": the last heading that already passed the top edge.
import { type Ref, onBeforeUnmount, onMounted, ref } from 'vue'

export function useScrollSpy(ids: Ref<string[]>) {
  const active = ref(0)
  let tick = 0
  function mark() {
    tick = 0
    let k = 0
    const limit = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hh')) + 140
    ids.value.forEach((id, j) => {
      const el = document.getElementById(id)
      if (el && el.getBoundingClientRect().top < limit) k = j
    })
    active.value = k
  }
  const onScroll = () => {
    if (!tick) tick = requestAnimationFrame(mark)
  }
  onMounted(() => addEventListener('scroll', onScroll, { passive: true }))
  onBeforeUnmount(() => removeEventListener('scroll', onScroll))
  return { active, mark }
}

export const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView()
