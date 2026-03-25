import { expect, test } from '@playwright/test'

const usersByEmail = {
  'user.one@example.com': {
    id: 'user-1',
    email: 'user.one@example.com',
    aud: 'authenticated',
    role: 'authenticated',
    appRole: 'user',
    user_metadata: { full_name: 'User One' },
  },
  'user.two@example.com': {
    id: 'user-2',
    email: 'user.two@example.com',
    aud: 'authenticated',
    role: 'authenticated',
    appRole: 'user',
    user_metadata: { full_name: 'User Two' },
  },
  'moderator.one@example.com': {
    id: 'moderator-1',
    email: 'moderator.one@example.com',
    aud: 'authenticated',
    role: 'authenticated',
    appRole: 'moderator',
    user_metadata: { full_name: 'Moderator One' },
  },
  'moderator.two@example.com': {
    id: 'moderator-2',
    email: 'moderator.two@example.com',
    aud: 'authenticated',
    role: 'authenticated',
    appRole: 'moderator',
    user_metadata: { full_name: 'Moderator Two' },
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

function createSharedState() {
  return {
    reports: [],
    notifications: [],
    nextReportId: 1,
  }
}

async function installMockBackend(context, sharedState) {
  let sessionUser = null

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

    if (pathname.endsWith('/auth/v1/token') && request.method() === 'POST') {
      const body = await json()
      sessionUser = usersByEmail[body.email] ?? null

      if (!sessionUser) {
        await fulfillJson({ message: 'Invalid credentials' }, 400)
        return
      }

      await fulfillJson({
        access_token: `access-token-${sessionUser.id}`,
        refresh_token: `refresh-token-${sessionUser.id}`,
        expires_in: 3600,
        token_type: 'bearer',
        user: sessionUser,
      })
      return
    }

    if (pathname.endsWith('/auth/v1/user') && request.method() === 'GET') {
      if (!sessionUser) {
        await fulfillJson({ message: 'Unauthorized' }, 401)
        return
      }

      await fulfillJson(sessionUser)
      return
    }

    if (pathname.endsWith('/auth/v1/logout')) {
      sessionUser = null
      await fulfillJson({})
      return
    }

    if (pathname.endsWith('/rest/v1/user_roles')) {
      await fulfillJson({ role: sessionUser?.appRole ?? 'user' })
      return
    }

    if (pathname.endsWith('/rest/v1/accessibility_preferences')) {
      if (request.method() === 'GET') {
        const userFilter = searchParams.get('user_id')
        if (userFilter) {
          const userId = userFilter.replace('eq.', '')
          await fulfillJson({
            id: `pref-${userId}`,
            user_id: userId,
            lift_access: false,
            ramp_access: true,
            wide_paths: false,
            automatic_doors: false,
            tactile_paving: false,
            high_contrast: false,
            text_to_speech: false,
            crowded_areas: false,
          })
          return
        }

        if (searchParams.has('ramp_access')) {
          await fulfillJson([])
          return
        }

        await fulfillJson([
          { id: 'pref-type-1', name: 'Ramp access' },
          { id: 'pref-type-2', name: 'Lift access' },
        ])
        return
      }

      if (request.method() === 'POST') {
        await fulfillJson([{ user_id: sessionUser?.id }])
        return
      }
    }

    if (pathname.endsWith('/rest/v1/locations') && request.method() === 'GET') {
      await fulfillJson([location])
      return
    }

    if (pathname.endsWith('/rest/v1/accessibility_features')) {
      if (request.method() === 'GET') {
        if (searchParams.get('id') === `eq.${feature.id}`) {
          await fulfillJson({
            type: feature.type,
            description: feature.description,
            locations: { name: location.name },
          })
          return
        }

        if (searchParams.get('location_id') === `eq.${location.id}`) {
          await fulfillJson([feature])
          return
        }

        await fulfillJson([feature])
        return
      }

      if (request.method() === 'PATCH') {
        feature.status = 'inaccessible'
        await fulfillJson([{ ...feature }])
        return
      }
    }

    if (pathname.endsWith('/rest/v1/reports')) {
      if (request.method() === 'POST') {
        const body = await json()
        const report = {
          id: `report-${sharedState.nextReportId++}`,
          ...body,
          accessibility_features: {
            type: feature.type,
            description: feature.description,
            locations: { name: location.name },
          },
        }

        sharedState.reports.unshift(report)
        await fulfillJson([report])
        return
      }

      if (request.method() === 'GET') {
        await fulfillJson(sharedState.reports)
        return
      }

      if (request.method() === 'PATCH') {
        const reportId = searchParams.get('id')?.replace('eq.', '')
        const body = await json()

        sharedState.reports = sharedState.reports.map((report) =>
          report.id === reportId ? { ...report, ...body } : report
        )

        await fulfillJson(sharedState.reports.filter((report) => report.id === reportId))
        return
      }
    }

    if (pathname.endsWith('/rest/v1/notifications')) {
      if (request.method() === 'POST') {
        const body = await json()
        const entries = Array.isArray(body) ? body : [body]

        for (const entry of entries) {
          const report = entry.report_id
            ? sharedState.reports.find((item) => item.id === entry.report_id)
            : null

          sharedState.notifications.unshift({
            id: `notification-${sharedState.notifications.length + 1}`,
            created_at: '2026-03-24T12:00:00.000Z',
            is_read: false,
            reports: report
              ? {
                  description: report.description,
                  status: report.status,
                  accessibility_features: {
                    type: feature.type,
                    locations: { name: location.name },
                  },
                }
              : null,
            ...entry,
          })
        }

        await fulfillJson(sharedState.notifications)
        return
      }

      if (request.method() === 'GET') {
        const visibleNotifications = sharedState.notifications.filter(
          (notification) => notification.user_id === sessionUser?.id
        )
        await fulfillJson(visibleNotifications)
        return
      }
    }

    await fulfillJson([])
  })
}

async function login(page, email) {
  await page.goto('/logIn')
  await page.getByPlaceholder('Email').fill(email)
  await page.getByPlaceholder('Password').fill('Password123!')
  await page.getByRole('button', { name: /^log in$/i }).click()
  await expect(page).toHaveURL(/\/map$/)
}

async function submitReport(page, description) {
  await page.goto('/report')
  await expect(page.getByRole('heading', { name: /new report/i })).toBeVisible()
  await page.locator('select').nth(0).selectOption(location.id)
  await page.locator('select').nth(1).selectOption(feature.id)
  await page.getByPlaceholder(/describe the problem/i).fill(description)
  await page.getByRole('button', { name: /submit report/i }).click()
  await expect(page.getByText(/report submitted/i)).toBeVisible()
}

test.describe('concurrent usage', () => {
  test('multiple users can submit reports while moderators review items concurrently', async ({
    browser,
  }) => {
    const sharedState = createSharedState()

    const userOneContext = await browser.newContext()
    const userTwoContext = await browser.newContext()
    const moderatorOneContext = await browser.newContext()
    const moderatorTwoContext = await browser.newContext()

    await installMockBackend(userOneContext, sharedState)
    await installMockBackend(userTwoContext, sharedState)
    await installMockBackend(moderatorOneContext, sharedState)
    await installMockBackend(moderatorTwoContext, sharedState)

    const userOnePage = await userOneContext.newPage()
    const userTwoPage = await userTwoContext.newPage()
    const moderatorOnePage = await moderatorOneContext.newPage()
    const moderatorTwoPage = await moderatorTwoContext.newPage()

    await Promise.all([
      login(userOnePage, 'user.one@example.com'),
      login(userTwoPage, 'user.two@example.com'),
      login(moderatorOnePage, 'moderator.one@example.com'),
      login(moderatorTwoPage, 'moderator.two@example.com'),
    ])

    await Promise.all([
      submitReport(
        userOnePage,
        'The entrance ramp is blocked by cleaning equipment and cannot be used safely.'
      ),
      submitReport(
        userTwoPage,
        'The ramp surface is damaged and becomes slippery during rain, making access unsafe.'
      ),
    ])

    await moderatorOnePage.goto('/moderation')
    await moderatorTwoPage.goto('/moderation')

    await expect(
      moderatorOnePage.getByRole('heading', { name: /moderation platform/i })
    ).toBeVisible()
    await expect(
      moderatorTwoPage.getByRole('heading', { name: /moderation platform/i })
    ).toBeVisible()

    await expect(moderatorOnePage.getByText(/pending \(2\)/i)).toBeVisible()
    await expect(moderatorTwoPage.getByText(/pending \(2\)/i)).toBeVisible()

    const moderatorOneApproveButtons = moderatorOnePage.getByRole('button', { name: /approve this report/i })
    const moderatorTwoApproveButtons = moderatorTwoPage.getByRole('button', { name: /approve this report/i })

    await Promise.all([
      moderatorOneApproveButtons.nth(0).click(),
      moderatorTwoApproveButtons.nth(1).click(),
    ])

    await userOnePage.goto('/notification')
    await userTwoPage.goto('/notification')

    await expect(userOnePage.getByRole('heading', { name: /notifications/i })).toBeVisible()
    await expect(userTwoPage.getByRole('heading', { name: /notifications/i })).toBeVisible()

    await expect(
      userOnePage.getByText(/your report has been approved and the feature status has been updated/i)
    ).toBeVisible()
    await expect(
      userTwoPage.getByText(/your report has been approved and the feature status has been updated/i)
    ).toBeVisible()

    await expect(sharedState.reports).toHaveLength(2)
    await expect(sharedState.reports.every((report) => report.status === 'approved')).toBeTruthy()
    await expect(sharedState.notifications).toHaveLength(2)

    await Promise.all([
      userOneContext.close(),
      userTwoContext.close(),
      moderatorOneContext.close(),
      moderatorTwoContext.close(),
    ])
  })
})
