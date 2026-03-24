import { expect, test } from '@playwright/test'

const protectedRoutes = [
  '/map',
  '/report',
  '/notification',
  '/moderation',
  '/userProfile',
]

test.describe('cross-browser smoke test', () => {
  test('root route redirects unauthenticated users to login', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveURL(/\/logIn$/)
    await expect(page.getByRole('heading', { name: /log in/i })).toBeVisible()
    await expect(page.getByPlaceholder('Email')).toBeVisible()
    await expect(page.getByPlaceholder('Password')).toBeVisible()
    await expect(page.getByRole('button', { name: /log in/i })).toBeVisible()
  })

  test('sign up page renders correctly', async ({ page }) => {
    await page.goto('/signUp')

    await expect(page).toHaveURL(/\/signUp$/)
    await expect(page.getByRole('heading', { name: /sign up/i })).toBeVisible()
    await expect(page.getByPlaceholder('Name')).toBeVisible()
    await expect(page.getByPlaceholder('Email')).toBeVisible()
    await expect(page.getByPlaceholder('Password')).toBeVisible()
    await expect(page.getByRole('button', { name: /sign up/i })).toBeVisible()
  })

  for (const route of protectedRoutes) {
    test(`redirects unauthenticated users away from ${route}`, async ({ page }) => {
      await page.goto(route)

      await expect(page).toHaveURL(/\/logIn$/)
      await expect(page.getByRole('heading', { name: /log in/i })).toBeVisible()
    })
  }
})
