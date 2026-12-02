import { message as describeMessage } from '../../utils/i18n'
import type { UiMessage } from '../../utils/i18n'
import { computed, onScopeDispose, shallowRef, ref, watch } from 'vue'
import { adminRouteId, validAdminId } from './admin-navigation'
import { createLatestRequestGuard } from '~/lib/latest-request'
import { parseApiError } from '~/utils/api-error'

/** Route selection owns the sheet; detail reads are independent of list pagination. */
export function useAdminDetailRoute<T>(parameter: string, base: string, load: (id: string, signal: AbortSignal) => Promise<T>) {
  const route = useRoute()
  const router = useRouter()
  const selectedId = computed(() => adminRouteId(route.params[parameter]))
  const data = shallowRef<T | null>(null)
  const loading = ref(false)
  const error = ref<UiMessage | null>(null)
  const requests = createLatestRequestGuard()
  let controller: AbortController | undefined

  function select(id: string) {
    const list = { path: base, query: route.query, hash: route.hash }
    const to = { ...list, path: `${base}/${encodeURIComponent(id)}` }
    if (selectedId.value) {
      const origin = router.options.history.state.detailListOrigin
      return router.replace(typeof origin === 'string' ? { ...to, state: { detailListOrigin: origin } } : to)
    }
    return router.push({ ...to, state: { detailListOrigin: router.resolve(list).fullPath } })
  }
  function close(open: boolean) {
    if (open || !selectedId.value) return
    const list = { path: base, query: route.query, hash: route.hash }
    const history = router.options.history.state
    if ((history.back ?? history.detailListOrigin) === router.resolve(list).fullPath) router.back()
    else void router.replace(list)
  }
  const open = computed({ get: () => selectedId.value !== null, set: close })

  watch(selectedId, async (id) => {
    controller?.abort()
    const request = requests.begin()
    data.value = null
    error.value = null
    loading.value = false
    if (!id) return
    if (!validAdminId(id)) {
      error.value = describeMessage('adminNavigation.invalidId')
      return
    }
    controller = new AbortController()
    loading.value = true
    try {
      const result = await load(id, controller.signal)
      if (requests.isCurrent(request)) data.value = result
    }
    catch (failure) {
      if (requests.isCurrent(request)) error.value = parseApiError(failure, describeMessage('adminNavigation.detailFailed')).displayMessage
    }
    finally {
      if (requests.isCurrent(request)) loading.value = false
    }
  }, { immediate: true, flush: 'sync' })
  onScopeDispose(() => { requests.invalidate(); controller?.abort(); data.value = null })
  return { selectedId, data, loading, error, open, select, close }
}
