import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// Helper to log in
async function login(page, email = 'user@test.com', password = 'test1234') {
  await page.goto('/logIn')
  await page.fill('input[type="email"]', email)
  await page.fill('input[type="password"]', password)
  await page.click('button:has-text("Log In")')
  await page.waitForURL('/map')
}

test.describe('Accessibility — axe WCAG checks', () => {

  test('Login page passes axe', async ({ page }) => {
    await page.goto('/logIn')
    const results = await new AxeBuilder({ page }).analyze()

    // Log any violations to console for debugging
    if (results.violations.length > 0) {
      console.log('Violations found:')
      results.violations.forEach(v => {
        console.log(`- ${v.id}: ${v.description}`)
      })
    }
    expect(results.violations).toEqual([])
  })

  test('Map page passes axe', async ({ page }) => {
    await login(page)
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })

  test('User Profile page passes axe', async ({ page }) => {
    await login(page)
    await page.goto('/userProfile')
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })

  test('Notifications page passes axe', async ({ page }) => {
    await login(page)
    await page.goto('/notification')
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })

  test('Moderation page passes axe', async ({ page }) => {
    await login(page, 'moderator@test.com', 'test1234')
    await page.goto('/moderation')
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })
})