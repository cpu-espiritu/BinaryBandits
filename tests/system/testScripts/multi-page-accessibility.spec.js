import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const sessionUser = {
  id: 'a11y-user',
  email: 'a11y@example.com',
  aud: 'authenticated',
  role: 'authenticated',
  appRole: 'moderator',
  user_metadata: {
    full_name: 'Accessibility Test User',
  },
}

const location = {
  id: 'loc-1',
  name: 'Main Library',
  lat: 52.4508,
  lng: -1.9305,
  description: 'Central campus library',
}

const feature = {
  id: 'feature-1',
  location_id: location.id,
  type: 'ramp',
  description: 'Main entrance ramp',
  status: 'operational',
}

const report = {
  id: 'report-1',
  user_id: sessionUser.id,
  feature_id: feature.id,
  status: 'pending',
  description: 'The main ramp is blocked by equipment and unsafe to use.',
  date_submitted: '2026-03-24T10:00:00.000Z',
  accessibility_features: {
    type: feature.type,
    description: feature.description,
    locations: { name: location.name },
  },
}

const notification = {
  id: 'notification-1',
  user_id: sessionUser.id,
  report_id: report.id,
  is_read: false,
  message: 'Your report has been approved and the feature status has been updated.',
  created_at: '2026-03-24T11:00:00.000Z',
  reports: {
    description: report.description,
    status: 'approved',
    accessibility_features: {
      type: feature.type,
      locations: { name: location.name },
    },
  },
}

async function installMockBackend(context) {
  let signedIn = false

  await context.addInitScript(() => {
    window.alert = () => {}
  })

  await context.route('https://*.tile.openstreetmap.org/**', async (route) => {
    await route.fulfill({
      status: 204,
      body: '',
    })
  })

  await context.route('**/*', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const { pathname, searchParams } = url

    if (!url.hostname.includes('supabase')) {
      await route.continue()
      return
    }

    const fulfillJson = async (body, status = 200) => {
      await route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(body),
      })
    }

    if (pathname.endsWith('/auth/v1/token') && request.method() === 'POST') {
      signedIn = true
      await fulfillJson({
        access_token: 'access-token',
        refresh_token: 'refresh-token',
        expires_in: 3600,
        token_type: 'bearer',
        user: sessionUser,
      })
      return
    }

    if (pathname.endsWith('/auth/v1/user') && request.method() === 'GET') {
      await fulfillJson(signedIn ? sessionUser : { message: 'Unauthorized' }, signedIn ? 200 : 401)
      return
    }

    if (pathname.endsWith('/auth/v1/logout')) {
      signedIn = false
      await fulfillJson({})
      return
    }

    if (pathname.endsWith('/rest/v1/user_roles')) {
      await fulfillJson({ role: sessionUser.appRole })
      return
    }

    if (pathname.endsWith('/rest/v1/accessibility_preferences')) {
      if (request.method() === 'GET') {
        if (searchParams.has('user_id')) {
          await fulfillJson({
            id: 'pref-1',
            user_id: sessionUser.id,
            ramp_access: true,
            lift_access: false,
            wide_paths: false,
            automatic_doors: false,
            tactile_paving: false,
            high_contrast: false,
            text_to_speech: false,
            crowded_areas: false,
          })
          return
        }

        await fulfillJson([
          { id: 'pref-type-1', name: 'Ramp access' },
          { id: 'pref-type-2', name: 'Lift access' },
        ])
        return
      }

      await fulfillJson([{ user_id: sessionUser.id }])
      return
    }

    if (pathname.endsWith('/rest/v1/locations') && request.method() === 'GET') {
      await fulfillJson([location])
      return
    }

    if (pathname.endsWith('/rest/v1/accessibility_features') && request.method() === 'GET') {
      if (searchParams.get('id') === `eq.${feature.id}`) {
        await fulfillJson(report.accessibility_features)
        return
      }

      await fulfillJson([feature])
      return
    }

    if (pathname.endsWith('/rest/v1/reports') && request.method() === 'GET') {
      await fulfillJson([report])
      return
    }

    if (pathname.endsWith('/rest/v1/notifications') && request.method() === 'GET') {
      await fulfillJson([notification])
      return
    }

    await fulfillJson([])
  })
}

async function login(page) {
  await page.goto('/logIn')
  await page.getByPlaceholder('Email').fill(sessionUser.email)
  await page.getByPlaceholder('Password').fill('Password123!')
  await page.getByRole('button', { name: /^log in$/i }).click()
  await expect(page).toHaveURL(/\/map$/)
}

async function expectKeyboardReachable(page, locator) {
  await locator.focus()
  await expect(locator).toBeFocused()
}

async function expectTabOrder(page, locators) {
  await locators[0].focus()
  await expect(locators[0]).toBeFocused()

  for (let index = 1; index < locators.length; index += 1) {
    await page.keyboard.press('Tab')
    await expect(locators[index]).toBeFocused()
  }
}

async function expectNoSeriousAxeViolations(page, routeName) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze()

  const seriousViolations = results.violations.filter((violation) =>
    ['serious', 'critical'].includes(violation.impact)
  )

  expect(
    seriousViolations,
    `${routeName} has serious/critical axe violations:\n${seriousViolations
      .map((violation) => `${violation.id}: ${violation.help}`)
      .join('\n')}`
  ).toEqual([])
}

test.describe('multi-page accessibility smoke', () => {
  test('public routes expose keyboard-reachable form controls', async ({ page }) => {
    await page.goto('/logIn')
    await expect(page.getByRole('heading', { name: /log in/i })).toBeVisible()
    await expectTabOrder(page, [
      page.getByPlaceholder('Email'),
      page.getByPlaceholder('Password'),
      page.getByRole('button', { name: /^log in$/i }).first(),
      page.getByRole('button', { name: /sign up for a new account/i }),
    ])

    await page.goto('/signUp')
    await expect(page.getByRole('heading', { name: /sign up/i })).toBeVisible()
    await expectTabOrder(page, [
      page.getByPlaceholder('Email'),
      page.getByPlaceholder('Password'),
      page.getByRole('button', { name: /^sign up$/i }).first(),
      page.getByRole('button', { name: /go to log in page/i }),
    ])
  })

  test('protected routes expose primary interactive controls to keyboard users', async ({ browser }) => {
    const context = await browser.newContext()
    await installMockBackend(context)

    const page = await context.newPage()
    await login(page)

    await page.goto('/map')
    await expect(page.getByPlaceholder('Search locations...')).toBeVisible()
    await expectTabOrder(page, [
      page.getByPlaceholder('Search locations...'),
      page.getByRole('checkbox').nth(0),
      page.getByRole('checkbox').nth(1),
      page.getByRole('checkbox').nth(2),
      page.getByRole('checkbox').nth(3),
      page.getByRole('checkbox').nth(4),
      page.getByRole('button', { name: /clear all filters/i }),
      page.getByRole('button', { name: /main library/i }),
    ])

    await page.goto('/report')
    await expect(page.getByRole('heading', { name: /new report/i })).toBeVisible()
    await page.locator('select').nth(0).selectOption(location.id)
    await expectTabOrder(page, [
      page.locator('select').nth(0),
      page.locator('select').nth(1),
      page.getByPlaceholder(/describe the problem/i),
      page.getByRole('button', { name: /cancel/i }),
      page.getByRole('button', { name: /submit report/i }),
    ])

    await page.goto('/moderation')
    await expect(page.getByRole('heading', { name: /moderation platform/i })).toBeVisible()
    await expectTabOrder(page, [
      page.getByRole('button', { name: /approve this report/i }),
      page.getByRole('button', { name: /reject this report/i }),
    ])

    await page.goto('/notification')
    await expect(page.getByRole('heading', { name: /notifications/i })).toBeVisible()
    await expectTabOrder(page, [
      page.getByRole('button', { name: /mark all as read/i }),
      page.getByRole('button', { name: /mark this notification as read/i }),
      page.getByRole('button', { name: /delete this notification/i }),
    ])

    await page.goto('/userProfile')
    await expect(page.getByRole('heading', { name: /user profile/i })).toBeVisible()
    await expectKeyboardReachable(page, page.getByRole('button', { name: /save preferences/i }))
    await expectKeyboardReachable(page, page.getByText('Lift access'))

    await context.close()
  })

  test('public routes do not trigger serious axe violations', async ({ page }) => {
    await page.goto('/logIn')
    await expect(page.getByRole('heading', { name: /log in/i })).toBeVisible()
    await expectNoSeriousAxeViolations(page, '/logIn')

    await page.goto('/signUp')
    await expect(page.getByRole('heading', { name: /sign up/i })).toBeVisible()
    await expectNoSeriousAxeViolations(page, '/signUp')
  })

  test('protected routes do not trigger serious axe violations', async ({ browser }) => {
    const context = await browser.newContext()
    await installMockBackend(context)

    const page = await context.newPage()
    await login(page)

    const routes = [
      ['/map', page.getByPlaceholder('Search locations...')],
      ['/report', page.getByRole('heading', { name: /new report/i })],
      ['/moderation', page.getByRole('heading', { name: /moderation platform/i })],
      ['/notification', page.getByRole('heading', { name: /notifications/i })],
      ['/userProfile', page.getByRole('heading', { name: /user profile/i })],
    ]

    for (const [route, readyLocator] of routes) {
      await page.goto(route)
      await expect(readyLocator).toBeVisible()
      await expectNoSeriousAxeViolations(page, route)
    }

    await context.close()
  })
})
