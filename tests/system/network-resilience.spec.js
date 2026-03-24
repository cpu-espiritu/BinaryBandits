import { expect, test } from '@playwright/test'

const sessionUser = {
  id: 'network-user',
  email: 'network@example.com',
  aud: 'authenticated',
  role: 'authenticated',
  appRole: 'user',
  user_metadata: {
    full_name: 'Network Test User',
  },
}

const location = {
  id: 'loc-1',
  name: 'Main Library',
}

const feature = {
  id: 'feature-1',
  location_id: location.id,
  type: 'ramp',
  description: 'Main entrance ramp',
}

async function installMockBackend(context, options = {}) {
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

    const json = async () => {
      const body = request.postData() || 'null'
      return JSON.parse(body)
    }

    const fulfillJson = async (body, status = 200) => {
      await route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(body),
      })
    }

    const fulfillError = async (message, status = 500) => {
      await route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify({
          message,
          details: null,
          hint: null,
          code: 'TEST_ERROR',
        }),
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
      if (!signedIn) {
        await fulfillError('Unauthorized', 401)
        return
      }

      await fulfillJson(sessionUser)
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

        await fulfillJson([{ id: 'pref-type-1', name: 'Ramp access' }])
        return
      }

      await fulfillJson([{ user_id: sessionUser.id }])
      return
    }

    if (pathname.endsWith('/rest/v1/notifications') && request.method() === 'GET') {
      if (options.notificationDelayMs) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
          delay: options.notificationDelayMs,
        })
        return
      }

      await fulfillJson([])
      return
    }

    if (pathname.endsWith('/rest/v1/locations') && request.method() === 'GET') {
      if (options.sidebarFailureMessage) {
        await fulfillError(options.sidebarFailureMessage)
        return
      }

      await fulfillJson([location])
      return
    }

    if (pathname.endsWith('/rest/v1/accessibility_features') && request.method() === 'GET') {
      if (searchParams.get('location_id') === `eq.${location.id}`) {
        await fulfillJson([feature])
        return
      }

      await fulfillJson([feature])
      return
    }

    if (pathname.endsWith('/rest/v1/reports') && request.method() === 'POST') {
      if (options.reportSubmitFailureMessage) {
        await fulfillError(options.reportSubmitFailureMessage)
        return
      }

      const body = await json()
      await fulfillJson([{ id: 'report-1', ...body }])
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
  await expect(page).toHaveURL(/\/userProfile$/)
}

test.describe('slow or unstable network handling', () => {
  test('shows a loading state clearly while notifications are slow to load', async ({
    browser,
  }) => {
    const context = await browser.newContext()
    await installMockBackend(context, { notificationDelayMs: 1500 })

    const page = await context.newPage()
    await login(page)

    await page.goto('/notification')

    await expect(page.getByText('Loading...')).toBeVisible()
    await expect(page.getByText(/no notifications yet/i)).toBeVisible()

    await context.close()
  })

  test('shows a clear submission error when report creation fails on an unstable network', async ({
    browser,
  }) => {
    const context = await browser.newContext()
    await installMockBackend(context, {
      reportSubmitFailureMessage: 'Network timeout while submitting report.',
    })

    const page = await context.newPage()
    await login(page)

    await page.goto('/report')

    await page.locator('select').nth(0).selectOption(location.id)
    await page.locator('select').nth(1).selectOption(feature.id)
    await page
      .getByPlaceholder(/describe the problem/i)
      .fill('The entrance ramp is blocked and users cannot access the building safely.')
    await page.getByRole('button', { name: /submit report/i }).click()

    await expect(page.getByText(/failed to submit/i)).toBeVisible()
    await expect(page.getByText(/network timeout while submitting report/i)).toBeVisible()

    await context.close()
  })

  test('shows a clear map/sidebar error when location data fails to load', async ({ browser }) => {
    const context = await browser.newContext()
    await installMockBackend(context, {
      sidebarFailureMessage: 'Failed to load sidebar data',
    })

    const page = await context.newPage()
    await login(page)

    await page.goto('/map')

    await expect(page.getByText(/failed to load sidebar data/i)).toBeVisible()
    await context.close()
  })
})
