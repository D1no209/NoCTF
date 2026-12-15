import { expect, test } from 'bun:test'
import { sourceFile } from './support/feature-source'
import { computed, effectScope, markRaw, nextTick, reactive, ref, toRefs, watch } from 'vue'
import { featureController } from './support/feature-controller'
import type { useAppWorkspaceNav } from '../app/features/app/useAppWorkspaceNav'

test('mobile menu closes on completed navigation and preserves desktop rail preferences', async () => {
  const route = reactive({ path: '/admin/platform' })
  const desktop = ref(false)
  const destinations: string[] = []
  const setup = await featureController<ReturnType<typeof useAppWorkspaceNav>, Parameters<typeof useAppWorkspaceNav>>(
    'features/app/useAppWorkspaceNav.ts', 'useAppWorkspaceNav', {
      computed, markRaw, ref, toRefs, watch, PanelLeftClose: {}, PanelLeftOpen: {}, ChevronDown: {},
      useRoute: () => route, useMediaQuery: () => desktop, navigateTo: (path: string) => destinations.push(path),
    })
  const scope = effectScope()
  const nav = scope.run(() => setup(reactive({ groups: [{ items: [
    { to: '/admin/platform', label: 'Platform', icon: {}, exact: true },
    { to: '/admin/platform/users', label: 'Users', icon: {} },
  ] }] })))!
  try {
    expect(nav.mobileOpen.value).toBe(false)
    nav.toggleMobile()
    nav.selectPath('/admin/platform/users')
    expect(destinations).toEqual(['/admin/platform/users'])
    expect(nav.mobileOpen.value).toBe(true)
    route.path = '/admin/platform/users'
    await nextTick()
    expect(nav.mobileOpen.value).toBe(false)
    expect(nav.selectedPath.value).toBe(route.path)
    desktop.value = true
    await nextTick()
    nav.toggleCollapsed()
    desktop.value = false
    await nextTick()
    expect(nav.isCollapsed.value).toBe(false)
    nav.toggleMobile()
    nav.selectPath(route.path)
    expect(nav.mobileOpen.value).toBe(false)
    expect(destinations).toHaveLength(1)
    desktop.value = true
    await nextTick()
    expect(nav.isCollapsed.value).toBe(true)
  } finally { scope.stop() }
})

test('competition management keeps navigation fixed and scrolls animated content', async () => {
  const shell = await sourceFile(
    new URL('../app/pages/admin/competitions/[id].vue', import.meta.url),
  ).text().then(source => source.replace(/\r\n/g, '\n'))
  const workspace = await Bun.file(
    new URL('../app/components/views/app/settings-workspace.css', import.meta.url),
  ).text().then(source => source.replace(/\r\n/g, '\n'))

  expect(shell).toContain('const activePath = computed(() => adminWorkspacePath(route.path))')
  expect(shell).toContain('data-workspace-scroll-content')
  expect(shell).toContain('data-competition-management-workspace')
  expect(shell).toContain('<ScrollSurface axis="y"')
  expect(shell).toContain('min-h-0 flex-1 overscroll-contain')
  expect(shell).toContain('<MotionSwap :identity="activePath" preset="film-up">')
  expect(workspace).toContain("[data-slot='app-workspace-nav']:has([data-workspace-scroll-content])")
  expect(workspace).toContain('grid-template-rows: minmax(10rem, 32dvh) minmax(0, 1fr)')
})

test('challenge, team and progression management use page scroll instead of nested workspace scroll', async () => {
  const shell = await sourceFile(
    new URL('../app/pages/admin/competitions/[id].vue', import.meta.url),
  ).text().then(source => source.replace(/\r\n/g, '\n'))
  const scrollSurface = await Bun.file(
    new URL('../app/components/ui/scroll-area/ScrollSurface.vue', import.meta.url),
  ).text().then(source => source.replace(/\r\n/g, '\n'))
  const layout = await sourceFile(
    new URL('../app/layouts/default.vue', import.meta.url),
  ).text().then(source => source.replace(/\r\n/g, '\n'))
  const workspace = await Bun.file(
    new URL('../app/components/views/app/settings-workspace.css', import.meta.url),
  ).text().then(source => source.replace(/\r\n/g, '\n'))

  expect(shell).toContain('activePath.value === `${base}/teams`')
  expect(shell).toContain('activePath.value === `${base}/challenges`')
  expect(shell).toContain('activePath.value.startsWith(`${base}/challenges/`)')
  expect(shell).toContain(":data-workspace-scroll-content=\"usesPageScroll ? undefined : ''\"")
  expect(shell).toContain(':enabled="!usesPageScroll"')
  expect(shell).toContain("usesPageScroll ? 'overflow-visible'")
  expect(layout).toContain('<ScrollSurface as="main" axis="y"')
  expect(workspace).toContain(":has([data-workspace-scroll-content])")
  expect(workspace).toContain("[data-slot='app-workspace-nav']:not(:has([data-workspace-scroll-content])) .settings-workspace-layout > div:first-child {\n    position: sticky; top: 0")
  expect(workspace).toContain(".settings-workspace-layout > div:first-child > [data-slot='floating-sidebar'] {\n    position: relative; inset: auto")
  expect(scrollSurface).toContain('enabled?: boolean')
  expect(scrollSurface).toContain('watch(() => props.enabled, updateEnabled')
  expect(scrollSurface).toContain('scrollbars?.dispose()')
})

test('workspace navigation collapses to an accessible desktop icon rail without changing its route selection', async () => {
  const feature = await sourceFile(
    new URL('../app/features/app/useAppWorkspaceNav.ts', import.meta.url),
  ).text().then(source => source.replace(/\r\n/g, '\n'))
  const view = await sourceFile(
    new URL('../app/components/views/app/AppWorkspaceNavView.vue', import.meta.url),
  ).text().then(source => source.replace(/\r\n/g, '\n'))
  const workspace = await Bun.file(
    new URL('../app/components/views/app/settings-workspace.css', import.meta.url),
  ).text().then(source => source.replace(/\r\n/g, '\n'))
  const item = await sourceFile(
    new URL('../app/components/ui/selection-list/WaveSelectionItem.vue', import.meta.url),
  ).text().then(source => source.replace(/\r\n/g, '\n'))

  expect(feature).toContain("useMediaQuery('(min-width: 1024px)')")
  expect(feature).toContain('isDesktop.value && collapsed.value')
  expect(view).toContain(':data-collapsed="isCollapsed ? \'true\' : undefined"')
  expect(view).toContain(':groups="isCollapsed ? undefined : groupOptions"')
  expect(view).toContain(':compact="isCollapsed"')
  expect(view).toContain(':aria-expanded="!isCollapsed"')
  expect(view).toContain('v-if="!isCollapsed"')
  expect(item).toContain('<Hint :content="hint">')
  expect(item).toContain(':aria-label="label"')
  expect(workspace).toContain("grid-template-columns: 4rem minmax(0, 1fr)")
  expect(workspace).toContain("[data-slot='app-workspace-nav']:not(:has([data-workspace-scroll-content])) .settings-workspace-layout > div:first-child {")
})

test('related competition settings share continuous cards', async () => {
  const pages = await Promise.all([
    'index',
    'configuration',
    'leaderboard',
    'exports',
    'permissions',
  ].map(name => sourceFile(new URL(`../app/pages/admin/competitions/[id]/${name}.vue`, import.meta.url)).text().then(source => source.replace(/\r\n/g, '\n'))))

  for (const page of pages) expect(page.match(/<Card(?:\s|>)/g)).toHaveLength(1)
  expect(pages[0]).toContain('id="competition-lifecycle-management"')
  expect(pages[1]).toContain('id="competition-mode-configuration"')
  expect(pages[2]).toContain('id="competition-leaderboard-visibility"')
  expect(pages[3]).toContain('id="competition-archive-export"')
  expect(pages[4]).toContain('id="competition-ownership-transfer"')
  for (const page of pages) expect(page).toContain('<Separator')
})
