import { expect, test } from '@playwright/test'

test.describe('keyboard accessibility', () => {
  test('login page supports keyboard-only navigation to sign up', async ({ page }) => {
    await page.goto('/logIn')

    const emailInput = page.getByPlaceholder('Email')
    const passwordInput = page.getByPlaceholder('Password')
    const loginButton = page.getByRole('button', { name: /^log in$/i }).first()
    const signUpButton = page.getByRole('button', { name: /^sign up$/i })

    await emailInput.focus()
    await expect(emailInput).toBeFocused()

    await page.keyboard.type('user@example.com')
    await page.keyboard.press('Tab')
    await expect(passwordInput).toBeFocused()

    await page.keyboard.type('not-used')
    await page.keyboard.press('Tab')
    await expect(loginButton).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(signUpButton).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/signUp$/)
  })

  test('sign up page preserves tab order and allows keyboard return to login', async ({ page }) => {
    await page.goto('/signUp')

    const nameInput = page.getByPlaceholder('Name')
    const emailInput = page.getByPlaceholder('Email')
    const passwordInput = page.getByPlaceholder('Password')
    const signUpButton = page.getByRole('button', { name: /^sign up$/i }).first()
    const loginButton = page.getByRole('button', { name: /^log in$/i })

    await nameInput.focus()
    await expect(nameInput).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(emailInput).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(passwordInput).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(signUpButton).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(loginButton).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/logIn$/)
  })
})
