import type { Page } from '@playwright/test'

/**
 * Game settings that don't fit a phone (settings plus categories, or Alias's long list)
 * take two steps there and one on a tablet or desktop: on a phone, go on to the second step.
 */
export async function toSecondSettingsStep(page: Page) {
  if ((page.viewportSize()?.width ?? 0) < 704) {
    await page.getByRole('button', { name: 'Далі' }).click()
  }
}
