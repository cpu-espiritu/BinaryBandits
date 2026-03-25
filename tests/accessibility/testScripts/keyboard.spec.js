import { test, expect } from '@playwright/test'

test.describe('Keyboard Navigation', () => {

  test('can complete login using only keyboard', async ({ page }) => {
    await page.goto('/logIn')

    // Tab to email
    await page.keyboard.press('Tab')
    await expect(page.locator('input[type="email"]')).toBeFocused()
    await page.keyboard.type('user@test.com')

    // Tab to password
    await page.keyboard.press('Tab')
    await expect(page.locator('input[type="password"]')).toBeFocused()
    await page.keyboard.type('test1234')

    // Tab to button and press Enter
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')

    await expect(page).toHaveURL('/map')
  })

  test('all navbar links are reachable by Tab', async ({ page }) => {
    await page.goto('/logIn')
    await page.fill('input[type="email"]', 'user@test.com')
    await page.fill('input[type="password"]', 'test1234')
    await page.click('button:has-text("Log In")')
    await page.waitForURL('/map')

    // Tab through all navbar elements and collect their text
    const navTexts = []
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab')
      const focused = await page.evaluate(() => document.activeElement?.textContent?.trim())
      if (focused) navTexts.push(focused)
    }

    // Check key nav items are reachable
    expect(navTexts.some(t => t.includes('Map'))).toBe(true)
    expect(navTexts.some(t => t.includes('Profile'))).toBe(true)
    expect(navTexts.some(t => t.includes('Notification'))).toBe(true)
  })

  test('preference toggles are operable by keyboard', async ({ page }) => {
    await page.goto('/logIn')
    await page.fill('input[type="email"]', 'user@test.com')
    await page.fill('input[type="password"]', 'test1234')
    await page.click('button:has-text("Log In")')
    await page.goto('/userProfile')

    // Find first toggle and check it can be operated with Space
    const firstToggle = page.locator('[role="switch"]').first()
    const initialState = await firstToggle.getAttribute('aria-checked')

    await firstToggle.focus()
    await page.keyboard.press('Space')

    const newState = await firstToggle.getAttribute('aria-checked')
    expect(newState).not.toBe(initialState)
  })

  test('notification mark as read button is keyboard accessible', async ({ page }) => {
    await page.goto('/logIn')
    await page.fill('input[type="email"]', 'user@test.com')
    await page.fill('input[type="password"]', 'test1234')
    await page.click('button:has-text("Log In")')
    await page.goto('/notification')

    // Check mark read buttons are focusable
    const markReadBtn = page.locator('button:has-text("Mark read")').first()
    if (await markReadBtn.count() > 0) {
      await markReadBtn.focus()
      await expect(markReadBtn).toBeFocused()
    }
  })
})