import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'

let sessionUser
let authChangeCallback

vi.mock('../lib/supabase', () => {
  const buildQuery = (table) => ({
    select: () => ({
      eq: () => ({
        maybeSingle: async () => {
          if (table === 'user_roles') {
            return { data: { role: 'moderator' } }
          }

          return { data: { user_id: sessionUser?.id ?? null } }
        },
      }),
    }),
  })

  return {
    supabase: {
      from: (table) => buildQuery(table),
      auth: {
        getSession: async () => ({
          data: {
            session: sessionUser ? { user: sessionUser } : null,
          },
        }),
        onAuthStateChange: (callback) => {
          authChangeCallback = callback
          return {
            data: {
              subscription: {
                unsubscribe: vi.fn(),
              },
            },
          }
        },
        signOut: vi.fn(async () => ({ error: null })),
      },
    },
  }
})

vi.mock('../pages/Map', () => ({
  default: () => <div>Map Page</div>,
}))

vi.mock('../pages/Reports', () => ({
  default: () => <div>Reports Page</div>,
}))

vi.mock('../pages/Notification', () => ({
  default: () => <div>Notification Page</div>,
}))

vi.mock('../pages/Moderation', () => ({
  default: () => <div>Moderation Page</div>,
}))

vi.mock('../pages/UserProfile', () => ({
  default: () => <div>User Profile Page</div>,
}))

vi.mock('../pages/LogIn', () => ({
  default: () => <div>Log In Page</div>,
}))

vi.mock('../pages/SignUp', () => ({
  default: () => <div>Sign Up Page</div>,
}))

const renderAppAt = async (route) => {
  const { AuthProvider } = await import('../contexts/AuthContext')
  const { default: App } = await import('../App')

  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[route]}>
        <App />
      </MemoryRouter>
    </AuthProvider>
  )
}

describe('system test: session expiry redirect', () => {
  beforeEach(() => {
    sessionUser = { id: 'session-expiry-user' }
    authChangeCallback = undefined
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    })
  })

  afterEach(() => {
    cleanup()
  })

  it('redirects safely to login and clears protected content when the session expires during use', async () => {
    await renderAppAt('/notification')

    expect(await screen.findByText('Notification Page')).toBeInTheDocument()
    expect(authChangeCallback).toBeTypeOf('function')

    sessionUser = null
    authChangeCallback('SIGNED_OUT', null)

    await waitFor(() => {
      expect(screen.getByText('Log In Page')).toBeInTheDocument()
    })

    expect(screen.queryByText('Notification Page')).not.toBeInTheDocument()
    expect(screen.queryByText('Moderation Page')).not.toBeInTheDocument()
    expect(screen.queryByText('User Profile Page')).not.toBeInTheDocument()
  })
})
