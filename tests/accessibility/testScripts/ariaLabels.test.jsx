import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'

// Supabase mock
const chainMock = {
  select: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  order: vi.fn().mockReturnThis(),
  maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
  single: vi.fn().mockResolvedValue({ data: null, error: null }),
  then: vi.fn((cb) => { cb({ data: [] }); return Promise.resolve(); }),
  insert: vi.fn().mockResolvedValue({ data: null, error: null }),
  update: vi.fn().mockReturnThis(),
  upsert: vi.fn().mockReturnThis(),
  delete: vi.fn().mockReturnThis(),
}

vi.mock('../../../src/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'test-user' } } }),
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
    },
    from: vi.fn(() => chainMock),
    channel: vi.fn(() => ({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn().mockReturnThis(),
      unsubscribe: vi.fn(),
    })),
  }
}))

// AuthContext mock 
const mockAuthValue = {
  user: { id: 'test-user', user_metadata: { full_name: 'Test User' } },
  loading: false,
  role: 'moderator',
  roleLoading: false,
  isModerator: true,
  profile: null,
  signIn: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
  updateProfile: vi.fn(),
}

vi.mock('../../../src/contexts/AuthContext', async () => {
  const { createContext } = await import('react')
  const ctx = createContext(null)
  return {
    default: ctx,
    AuthProvider: ({ children }) => <ctx.Provider value={mockAuthValue}>{children}</ctx.Provider>,
    useAuth: () => mockAuthValue,
  }
})

vi.mock('../../../src/hooks/useAuth', () => ({
  useAuth: () => mockAuthValue,
}))

import LogIn from '../../../src/pages/LogIn'
import SignUp from '../../../src/pages/SignUp'
import Reports from '../../../src/pages/Reports'
import Moderation from '../../../src/pages/Moderation'
import UserProfile from '../../../src/pages/UserProfile'
import Notification from '../../../src/pages/Notification'
import Navbar from '../../../src/components/Navbar/index'

// Helper to render with router
function renderWith(ui) {
  return render(<BrowserRouter>{ui}</BrowserRouter>)
}

// LogIn
describe('LogIn accessibility', () => {
  it('email input has accessible label', () => {
    renderWith(<LogIn />)
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
  })

  it('password input has accessible label', () => {
    renderWith(<LogIn />)
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
  })

  it('login button has accessible name', () => {
    renderWith(<LogIn />)
    expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument()
  })

  it('sign up link has aria-label', () => {
    renderWith(<LogIn />)
    expect(screen.getByRole('button', { name: /sign up for a new account/i })).toBeInTheDocument()
  })
})

// SignUp
describe('SignUp accessibility', () => {
  it('email input has accessible label', () => {
    renderWith(<SignUp />)
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
  })

  it('password input has accessible label', () => {
    renderWith(<SignUp />)
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
  })

  it('sign up button has accessible name', () => {
    renderWith(<SignUp />)
    expect(screen.getByRole('button', { name: /sign up/i })).toBeInTheDocument()
  })

  it('log in link has aria-label', () => {
    renderWith(<SignUp />)
    expect(screen.getByRole('button', { name: /go to log in page/i })).toBeInTheDocument()
  })
})

// Reports
describe('Reports accessibility', () => {
  it('location select has associated label', () => {
    renderWith(<Reports />)
    expect(screen.getByLabelText(/location/i)).toBeInTheDocument()
  })

  it('feature select has associated label', () => {
    renderWith(<Reports />)
    expect(screen.getByLabelText(/feature/i)).toBeInTheDocument()
  })

  it('description textarea has associated label', () => {
    renderWith(<Reports />)
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
  })

  it('submit button has accessible name', () => {
    renderWith(<Reports />)
    expect(screen.getByRole('button', { name: /submit report/i })).toBeInTheDocument()
  })

  it('back button has aria-label', () => {
    renderWith(<Reports />)
    expect(screen.getByRole('button', { name: /go back to map/i })).toBeInTheDocument()
  })

  it('feature select is disabled until location is chosen', () => {
    renderWith(<Reports />)
    expect(screen.getByLabelText(/feature/i)).toBeDisabled()
  })
})

// UserProfile
describe('UserProfile accessibility', () => {
  it('renders toggle switches with role="switch"', () => {
    renderWith(<UserProfile />)
    const switches = screen.getAllByRole('switch')
    expect(switches.length).toBeGreaterThanOrEqual(1)
  })

  it('each toggle has aria-checked attribute', () => {
    renderWith(<UserProfile />)
    const switches = screen.getAllByRole('switch')
    switches.forEach(s => {
      expect(s).toHaveAttribute('aria-checked')
    })
  })

  it('each toggle has an aria-label', () => {
    renderWith(<UserProfile />)
    const switches = screen.getAllByRole('switch')
    switches.forEach(s => {
      expect(s).toHaveAttribute('aria-label')
    })
  })

  it('toggles are keyboard accessible (tabIndex=0)', () => {
    renderWith(<UserProfile />)
    const switches = screen.getAllByRole('switch')
    switches.forEach(s => {
      expect(s).toHaveAttribute('tabindex', '0')
    })
  })

  it('toggle responds to Enter key', async () => {
    const user = userEvent.setup()
    renderWith(<UserProfile />)
    const firstSwitch = screen.getAllByRole('switch')[0]

    expect(firstSwitch).toHaveAttribute('aria-checked', 'false')
    firstSwitch.focus()
    await user.keyboard('{Enter}')
    expect(firstSwitch).toHaveAttribute('aria-checked', 'true')
  })

  it('toggle responds to Space key', async () => {
    const user = userEvent.setup()
    renderWith(<UserProfile />)
    const firstSwitch = screen.getAllByRole('switch')[0]

    expect(firstSwitch).toHaveAttribute('aria-checked', 'false')
    firstSwitch.focus()
    await user.keyboard(' ')
    expect(firstSwitch).toHaveAttribute('aria-checked', 'true')
  })

  it('save preferences button has accessible name', () => {
    renderWith(<UserProfile />)
    expect(screen.getByRole('button', { name: /save preferences/i })).toBeInTheDocument()
  })
})

// Moderation
describe('Moderation accessibility', () => {
  it('renders page heading', () => {
    renderWith(<Moderation />)
    expect(screen.getByRole('heading', { name: /moderation/i })).toBeInTheDocument()
  })

  it('shows "no pending reports" text when empty', () => {
    renderWith(<Moderation />)
    expect(screen.getByText(/no pending reports/i)).toBeInTheDocument()
  })
})

// Notification
describe('Notification accessibility', () => {
  it('renders heading with accessible name', async () => {
    renderWith(<Notification />)
    const heading = await screen.findByRole('heading', { name: /notifications/i })
    expect(heading).toBeInTheDocument()
  })
})

// Navbar
describe('Navbar accessibility', () => {
  it('has navigation landmark with aria-label', () => {
    renderWith(<Navbar />)
    expect(screen.getByRole('navigation', { name: /primary/i })).toBeInTheDocument()
  })

  it('has skip navigation link', () => {
    renderWith(<Navbar />)
    expect(screen.getByText(/skip to main content/i)).toBeInTheDocument()
  })

  it('skip link targets #main-content', () => {
    renderWith(<Navbar />)
    const skipLink = screen.getByText(/skip to main content/i)
    expect(skipLink).toHaveAttribute('href', '#main-content')
  })

  it('mobile menu button has aria-expanded', () => {
    renderWith(<Navbar />)
    const toggleBtn = screen.getByRole('button', { name: /open navigation menu/i })
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false')
  })

  it('logo link has aria-label', () => {
    renderWith(<Navbar />)
    expect(screen.getByLabelText(/home/i)).toBeInTheDocument()
  })
})
