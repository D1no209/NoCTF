import { safeInternalPath } from './safe-redirect'

const key = 'noctf:password-reset-return'

// The email opens a separate tab. Only keep the originating app location in this browser.
export function rememberPasswordResetReturn(value: unknown) {
  const path = safeInternalPath(value, '')
  try {
    if (!path || path === '/' || path.startsWith('/auth/')) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify({ path, expires: Date.now() + 30 * 60_000 }))
  } catch { /* Storage is optional for password recovery. */ }
}

export function takePasswordResetReturn(): string {
  try {
    const stored = localStorage.getItem(key)
    localStorage.removeItem(key)
    if (stored) {
      const entry = JSON.parse(stored)
      if (entry?.expires > Date.now()) return safeInternalPath(entry.path)
    }
  } catch { /* A reset link is also valid in a new or storage-restricted browser. */ }
  return '/'
}
