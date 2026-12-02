import type { MessageKey } from '~/locales/en'
import { safeInternalPath } from '~/lib/safe-redirect'
import { message as describeMessage } from '../../../utils/i18n'
import type { UiMessage } from '../../../utils/i18n'
import { toast } from '../../../utils/message-toast'
import {
  authenticationSsoCompleteBinding,
  authenticationSsoGetFlow,
} from '~/api'
import type { NoCtfapiEndpointsAuthenticationSsoFlowStatusResponse } from '~/api'

export function useAuthSsoCompletePage() {
  const router = useRouter()
  const callbackRecord = router.currentRoute.value.matched.at(-1)
  const onCallbackPage = computed(() => router.currentRoute.value.matched.at(-1) === callbackRecord)
  const auth = useAuth()
  const flow = ref<NoCtfapiEndpointsAuthenticationSsoFlowStatusResponse | null>(null)
  const loading = ref(true)
  const pending = ref(false)
  const error = ref<UiMessage | null>(null)
  const identityNotLinked = ref(false)
  const flowId = computed(() => {
    const current = router.currentRoute.value
    const value = onCallbackPage.value ? current.query.flow : null
    return typeof value === 'string' && /^[0-9a-f]{32}$/i.test(value)
      ? `${value.slice(0, 8)}-${value.slice(8, 12)}-${value.slice(12, 16)}-${value.slice(16, 20)}-${value.slice(20)}`
      : null
  })
  const bindingReturnPath = computed(() => {
    const providerId = flow.value?.providerId
    const query = new URLSearchParams({ account: 'security' })
    if (providerId) query.set('ssoProvider', providerId)
    return `/?${query.toString()}`
  })
  const bindingLoginTarget = computed(() => ({
    path: '/auth/login',
    query: { redirect: bindingReturnPath.value },
  }))
  const bindingRegisterTarget = computed(() => ({
    path: '/auth/register',
    query: { redirect: bindingReturnPath.value },
  }))

  let controller = new AbortController()
  async function load(attempt = 0, signal = controller.signal): Promise<void> {
    if (signal.aborted) return
    if (!flowId.value) {
      error.value = describeMessage('sso.invalidFlow')
      loading.value = false
      return
    }
    const { data, error: requestError } = await authenticationSsoGetFlow({
      path: { flowId: flowId.value }, signal,
    })
    if (signal.aborted) return
    if (requestError || !data) {
      error.value = parseApiError(requestError, describeMessage('sso.flowExpired')).displayMessage
      loading.value = false
      return
    }
    flow.value = data
    if ((data.state === 'Pending' || data.state === 'Processing') && attempt < 8) {
      await new Promise(resolve => setTimeout(resolve, 350))
      return load(attempt + 1, signal)
    }
    loading.value = false
    if (data.state === 'Failed') {
      error.value = describeMessage(ssoFailureMessage(data.failureCode ?? undefined))
      return
    }
    if (data.state === 'Authenticated' && data.intent === 'Login')
      await completeLogin()
  }

  async function completeLogin() {
    const { signal } = controller
    if (signal.aborted || !flowId.value || pending.value) return
    pending.value = true
    error.value = null
    try {
      const target = await auth.completeSsoLogin(flowId.value, signal)
      if (signal.aborted || target === null) return
      const returnPath = safeInternalPath(target)
      if (returnPath !== '/auth/mfa') toast.success(describeMessage('sso.loginSuccessful'))
      await navigateTo(returnPath, { replace: true })
    }
    catch (requestError) {
      if (signal.aborted) return
      const parsed = parseApiError(requestError, describeMessage('sso.loginFailed'))
      if (parsed.code === 'IdentityNotLinked') {
        identityNotLinked.value = true
        error.value = null
      }
      else {
        error.value = parsed.displayMessage
      }
    }
    finally {
      if (!signal.aborted) pending.value = false
    }
  }

  async function completeBinding() {
    const { signal } = controller
    if (!flowId.value || pending.value) return
    pending.value = true
    error.value = null
    const { error: requestError } = await authenticationSsoCompleteBinding({
      path: { flowId: flowId.value }, signal,
    })
    if (signal.aborted) return
    pending.value = false
    if (requestError) {
      error.value = parseApiError(requestError, describeMessage('sso.bindingFailed')).displayMessage
      return
    }
    toast.success(describeMessage('sso.bindingSuccessful'))
    await navigateTo(bindingReturnPath.value, { replace: true })
  }

  watch(flowId, (_id, _previous, onCleanup) => {
    controller = new AbortController()
    const active = controller
    onCleanup(() => active.abort())
    flow.value = null
    pending.value = false
    identityNotLinked.value = false
    loading.value = true
    error.value = null
    if (onCallbackPage.value) void load()
  }, { immediate: true, flush: 'sync' })

  return {
    flow,
    loading,
    pending,
    error,
    identityNotLinked,
    bindingLoginTarget,
    bindingRegisterTarget,
    completeLogin,
    completeBinding,
  }
}

function ssoFailureMessage(code?: string): MessageKey {
  const messages: Record<string, MessageKey> = {
    SsoDisabled: 'sso.failure.ssoDisabled',
    ProviderUnavailable: 'sso.failure.providerUnavailable',
    ProviderChanged: 'sso.failure.providerChanged',
    FlowExpired: 'sso.failure.flowExpired',
    InvalidCorrelation: 'sso.failure.invalidCorrelation',
    IdentityNotLinked: 'sso.failure.identityNotLinked',
    IdentityAlreadyLinked: 'sso.failure.identityAlreadyLinked',
    AccountAlreadyLinked: 'sso.failure.accountAlreadyLinked',
    AccountUnavailable: 'sso.failure.accountUnavailable',
    ReauthenticationRequired: 'sso.failure.reauthenticationRequired',
    AuthenticationFailed: 'sso.failure.authenticationFailed',
  }
  return messages[code ?? ''] ?? 'sso.failure.authenticationFailed'
}

export type AuthSsoCompletePageViewState = import('vue').ShallowUnwrapRef<ReturnType<typeof useAuthSsoCompletePage>>
