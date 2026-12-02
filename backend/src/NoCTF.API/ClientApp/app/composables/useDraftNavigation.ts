import { onMounted, onScopeDispose, ref } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'

export function useDraftNavigation(isDirty: () => boolean, isBusy: () => boolean,
  allowedDestination?: (path: string) => boolean) {
  const leaveOpen = ref(false)
  let resolveDecision: ((discard: boolean) => void) | undefined

  function decide(discard: boolean) {
    resolveDecision?.(discard)
    resolveDecision = undefined
    leaveOpen.value = false
  }

  function confirmDiscard(): Promise<boolean> {
    decide(false)
    if (isBusy()) return Promise.resolve(false)
    if (!isDirty()) return Promise.resolve(true)
    leaveOpen.value = true
    return new Promise(resolve => { resolveDecision = resolve })
  }

  function beforeUnload(event: BeforeUnloadEvent) {
    if (isDirty()) { event.preventDefault(); event.returnValue = '' }
  }

  onBeforeRouteLeave(to => allowedDestination?.(to.fullPath) || confirmDiscard())
  onBeforeRouteUpdate((to, from) => to.path === from.path || allowedDestination?.(to.fullPath) || confirmDiscard())
  onMounted(() => window.addEventListener('beforeunload', beforeUnload))
  onScopeDispose(() => { decide(false); window.removeEventListener('beforeunload', beforeUnload) })

  return { leaveOpen, confirmDiscard, leave: () => decide(true), setLeave: (open: boolean) => { if (!open) decide(false) } }
}
