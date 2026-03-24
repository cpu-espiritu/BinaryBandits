import { expect, test } from '@playwright/test'

test.describe('full workflow', () => {
  test('login -> map -> report -> moderation -> notification', async ({ page }) => {
    const user = {
      id: 'workflow-user',
      email: 'workflow@example.com',
      aud: 'authenticated',
      role: 'authenticated',
      user_metadata: {
        full_name: 'Workflow User',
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
      location_id: 'loc-1',
      type: 'ramp',
      description: 'Main entrance ramp',
      status: 'operational',
    }

    const state = {
      signedIn: false,
      reports: [],
      notifications: [],
    }

    await page.addInitScript(() => {
      window.alert = () => {}
    })

    await page.route('https://*.tile.openstreetmap.org/**', async (route) => {
      await route.fulfill({
        status: 204,
        body: '',
      })
    })

    await page.route('**/*', async (route) => {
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
        state.signedIn = true
        await fulfillJson({
          access_token: 'access-token',
          refresh_token: 'refresh-token',
          expires_in: 3600,
          token_type: 'bearer',
          user,
        })
        return
      }

      if (pathname.endsWith('/auth/v1/user') && request.method() === 'GET') {
        if (!state.signedIn) {
          await fulfillJson({ message: 'Unauthorized' }, 401)
          return
        }

        await fulfillJson(user)
        return
      }

      if (pathname.endsWith('/auth/v1/logout')) {
        state.signedIn = false
        await fulfillJson({})
        return
      }

      if (pathname.endsWith('/rest/v1/user_roles')) {
        await fulfillJson({ role: 'moderator' })
        return
      }

      if (pathname.endsWith('/rest/v1/accessibility_preferences')) {
        if (request.method() === 'GET') {
          if (searchParams.has('user_id')) {
            await fulfillJson({
              id: 'pref-1',
              user_id: user.id,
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

          await fulfillJson([
            { id: 'pref-type-1', name: 'Ramp access' },
            { id: 'pref-type-2', name: 'Lift access' },
          ])
          return
        }

        if (request.method() === 'POST') {
          await fulfillJson([{ user_id: user.id }])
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
            id: 'report-1',
            ...body,
            accessibility_features: {
              type: feature.type,
              description: feature.description,
              locations: { name: location.name },
            },
          }
          state.reports = [report]
          await fulfillJson([report])
          return
        }

        if (request.method() === 'GET') {
          await fulfillJson(state.reports)
          return
        }

        if (request.method() === 'PATCH') {
          state.reports = state.reports.map((report) =>
            report.id === 'report-1' ? { ...report, status: 'approved' } : report
          )
          await fulfillJson(state.reports)
          return
        }
      }

      if (pathname.endsWith('/rest/v1/notifications')) {
        if (request.method() === 'POST') {
          const body = await json()
          const entries = Array.isArray(body) ? body : [body]

          for (const entry of entries) {
            state.notifications.unshift({
              id: `notification-${state.notifications.length + 1}`,
              created_at: '2026-03-24T10:00:00.000Z',
              is_read: false,
              reports: {
                description: state.reports[0]?.description,
                status: state.reports[0]?.status,
                accessibility_features: {
                  type: feature.type,
                  locations: { name: location.name },
                },
              },
              ...entry,
            })
          }

          await fulfillJson(state.notifications)
          return
        }

        if (request.method() === 'GET') {
          await fulfillJson(state.notifications)
          return
        }
      }

      await fulfillJson([])
    })

    await page.goto('/logIn')

    await page.getByPlaceholder('Email').fill('workflow@example.com')
    await page.getByPlaceholder('Password').fill('Password123!')
    await page.getByRole('button', { name: /^log in$/i }).click()

    await expect(page).toHaveURL(/\/userProfile$/)
    await expect(page.getByRole('heading', { name: /user profile/i })).toBeVisible()

    await page.getByRole('link', { name: /^map$/i }).click()
    await expect(page).toHaveURL(/\/map$/)
    await expect(page.getByPlaceholder('Search locations...')).toBeVisible()

    await page.getByRole('link', { name: /^reports$/i }).click()
    await expect(page).toHaveURL(/\/report$/)
    await expect(page.getByRole('heading', { name: /new report/i })).toBeVisible()

    await page.locator('select').nth(0).selectOption(location.id)
    await page.locator('select').nth(1).selectOption(feature.id)
    await page
      .getByPlaceholder(/describe the problem/i)
      .fill('The entrance ramp is blocked by equipment and cannot be used safely.')
    await page.getByRole('button', { name: /submit report/i }).click()

    await expect(page.getByText(/report submitted/i)).toBeVisible()

    await page.getByRole('link', { name: /^moderation$/i }).click()
    await expect(page).toHaveURL(/\/moderation$/)
    await expect(page.getByRole('heading', { name: /moderation platform/i })).toBeVisible()
    await expect(page.getByText(/main library/i)).toBeVisible()
    await expect(page.getByText(/blocked by equipment/i)).toBeVisible()

    await page.getByRole('button', { name: /^approve$/i }).click()

    await page.getByRole('link', { name: /^notification$/i }).click()
    await expect(page).toHaveURL(/\/notification$/)
    await expect(page.getByRole('heading', { name: /notifications/i })).toBeVisible()
    await expect(
      page.getByText(/your report has been approved and the feature status has been updated/i)
    ).toBeVisible()
    await expect(page.getByText(/main library/i)).toBeVisible()
  })
})
