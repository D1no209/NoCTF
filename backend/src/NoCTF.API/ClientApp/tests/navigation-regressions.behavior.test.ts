import { expect, test } from 'bun:test'
import { computed, effectScope, markRaw, nextTick, ref, shallowRef, watch } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import type { NavigationGuard } from 'vue-router'
import { featureController } from './support/feature-controller'
import type { useDraftNavigation } from '../app/composables/useDraftNavigation'
import { authLink, safeInternalPath } from '../app/lib/safe-redirect'
import type { useAdminCompetitionsByIdProgressionPage } from '../app/features/routes/admin/competitions/[id]/useAdminCompetitionsByIdProgressionPage'
import { updateProgressionNodePositions } from '../app/lib/progression-graph'
import { rememberPasswordResetReturn, takePasswordResetReturn } from '../app/lib/password-reset-return'
import { Window } from 'happy-dom'

test('dirty editors can keep or discard changes across parameter changes without blocking query filters', async () => {
  const router = createRouter({ history: createMemoryHistory(), routes: [
    { path: '/groups/:id', component: {} }, { path: '/list', component: {} },
  ] })
  await router.push('/groups/a')
  const record = router.currentRoute.value.matched[0]!
  const busy = ref(false)
  const setup = await featureController<ReturnType<typeof useDraftNavigation>, Parameters<typeof useDraftNavigation>>(
    'composables/useDraftNavigation.ts', 'useDraftNavigation', {
      ref, onMounted: () => {}, onScopeDispose: () => {},
      onBeforeRouteLeave: (guard: NavigationGuard) => record.leaveGuards.add(guard),
      onBeforeRouteUpdate: (guard: NavigationGuard) => record.updateGuards.add(guard),
    })
  const guard = setup(() => true, () => busy.value)
  await router.replace({ query: { tab: 'rules' } })
  expect(guard.leaveOpen.value).toBe(false)
  const first = router.push('/groups/b')
  await new Promise(resolve => setTimeout(resolve, 0))
  expect(guard.leaveOpen.value).toBe(true)
  guard.setLeave(false)
  await first
  expect(router.currentRoute.value.fullPath).toBe('/groups/a?tab=rules')
  const second = router.push('/groups/b')
  await new Promise(resolve => setTimeout(resolve, 0))
  guard.leave()
  await second
  expect(router.currentRoute.value.path).toBe('/groups/b')
  busy.value = true
  await router.push('/list')
  expect(router.currentRoute.value.path).toBe('/groups/b')
})

test('leaving an SSO callback aborts its outstanding login and ignores a late success', async () => {
  const router = createRouter({ history: createMemoryHistory(), routes: [
    { path: '/auth/sso/complete', component: {} }, { path: '/notifications', component: {} },
  ] })
  await router.push('/auth/sso/complete?flow=12345678901234567890123456789012')
  let finish!: (value: string) => void
  let signal: AbortSignal | undefined
  const navigations: string[] = []
  const scope = effectScope()
  const setup = await featureController('features/routes/auth/useAuthSsoCompletePage.ts', 'useAuthSsoCompletePage', {
    ref, computed, watch, safeInternalPath, useRouter: () => router, describeMessage: (key: string) => key,
    useAuth: () => ({ completeSsoLogin: (_id: string, input: AbortSignal) => {
      signal = input
      return new Promise<string>(resolve => { finish = resolve })
    } }),
    authenticationSsoGetFlow: async () => ({ data: { state: 'Authenticated', intent: 'Login' } }),
    toast: { success: () => {} }, navigateTo: (target: string) => navigations.push(target),
  })
  try {
    scope.run(setup)
    await nextTick()
    expect(signal?.aborted).toBe(false)
    await router.push('/notifications')
    expect(signal?.aborted).toBe(true)
    finish('/competitions')
    await nextTick()
    expect(navigations).toEqual([])
  } finally { scope.stop() }
})

test('login, registration and recovery preserve internal deep links without forwarding external destinations', () => {
  const redirect = '/competitions/123/challenges/456?tag=Web#details'
  for (const path of ['/auth/login', '/auth/register', '/auth/password-reset'] as const) {
    expect(authLink(path, redirect)).toEqual({ path, query: { redirect } })
    expect(authLink(path, '//example.org')).toEqual({ path })
  }
})

test('a password reset return is single-use and a new request clears a stale destination', async () => {
  const browser = new Window({ url: 'https://example.test' })
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: browser.localStorage })
  try {
    const destination = '/competitions/a?tab=b#details'
    rememberPasswordResetReturn(destination)
    expect(takePasswordResetReturn()).toBe(destination)
    expect(takePasswordResetReturn()).toBe('/')
    rememberPasswordResetReturn(destination)
    rememberPasswordResetReturn(undefined)
    expect(takePasswordResetReturn()).toBe('/')
    rememberPasswordResetReturn('/auth/password-reset?token=test')
    expect(browser.localStorage.length).toBe(0)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else Reflect.deleteProperty(globalThis, 'localStorage')
    await browser.happyDOM.close()
  }
})

test('progression tracks the graph actually saved, ignoring canvas positions and keeping concurrent edits dirty', async () => {
  let dirty!: () => boolean
  let finishSave!: () => void
  const setup = await featureController<ReturnType<typeof useAdminCompetitionsByIdProgressionPage>>(
    'features/routes/admin/competitions/[id]/useAdminCompetitionsByIdProgressionPage.ts',
    'useAdminCompetitionsByIdProgressionPage', {
      computed, markRaw, ref, shallowRef, onMounted: () => {}, onBeforeUnmount: () => {},
      ProgressionCanvasComponent: {}, updateProgressionNodePositions,
      useCompetitionAdmin: () => ({ competitionId: 'event', canWrite: ref(true), competition: ref({}) }),
      useDraftNavigation: (isDirty: () => boolean) => { dirty = isDirty; return { confirmDiscard: () => !isDirty() } },
      adminGetCompetitionProgression: async () => ({ data: { enabled: true, nodes: [], edges: [] } }),
      adminListCompetitionBadges: async () => ({ data: {} }), adminListCompetitionChallenges: async () => ({ data: {} }),
      adminSaveCompetitionProgression: () => new Promise(resolve => { finishSave = () => resolve({ data: { concurrencyStamp: 'new' } }) }),
      toast: { success: () => {} }, describeMessage: (key: string) => key,
    })
  const page = setup()
  await page.load()
  expect(dirty()).toBe(false)
  page.addChallenge({ id: 'challenge', title: 'Question' })
  expect(dirty()).toBe(true)
  const saving = page.save()
  page.showPlayerMap.value = true
  finishSave()
  await saving
  expect(dirty()).toBe(true)
  page.showPlayerMap.value = false
  page.updateNodePositions([{ id: page.nodes.value[0]!.id, x: 200, y: 400 }])
  expect(dirty()).toBe(false)
})
