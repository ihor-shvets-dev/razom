import { expect, test, type Page } from '@playwright/test'

/** Layout checks for a tablet, upright and on its side. Runs in the `tablet` project only. */

const PLAYERS = ['Оля', 'Петро', 'Іра', 'Марко', 'Софія']

/** Sets up five players once: every game starts from the same list. */
async function addPlayers(page: Page) {
  await page.goto('/players')
  for (const [index, name] of PLAYERS.entries()) {
    if (index > 1) await page.getByRole('button', { name: /Додати гравця/ }).click()
    await page.getByRole('textbox', { name: `Ім’я гравця ${index + 1}` }).fill(name)
  }
}

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollHeight - innerHeight)

// Safari on an iPad mini, Air and Pro 13", less the browser's bars.
for (const [width, height] of [
  [744, 1059],
  [820, 1106],
  [1024, 1292],
  [1133, 670],
  [1180, 746],
] as const) {
  test.describe(`${width}×${height}`, () => {
    // `isMobile` makes the browser report a touch screen, as a tablet does.
    test.use({ viewport: { width, height }, isMobile: true })

    test('fits the home screen, the players and the game settings', async ({ page }) => {
      await page.goto('/')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      expect(await overflow(page), 'home').toBeLessThanOrEqual(0)

      await addPlayers(page)
      expect(await overflow(page), 'players').toBeLessThanOrEqual(0)

      for (const id of ['alias', 'spy', 'whos-closer', 'whos-first', 'would-you-rather']) {
        await page.goto(`/games/${id}`)
        await page.getByRole('button', { name: 'Нова гра' }).click()
        await page.getByRole('button', { name: 'Далі' }).click()
        // Everything is on one step, so the next button starts the game.
        await expect(page.getByRole('heading', { name: 'Налаштування гри' })).toBeVisible()
        await expect(page.getByRole('button', { name: 'Далі' })).toBeHidden()
        expect(await overflow(page), id).toBeLessThanOrEqual(0)
      }
    })

    test("fits everyone's answers in who's closer", async ({ page }) => {
      await addPlayers(page)
      await page.goto('/games/whos-closer')
      await page.getByRole('button', { name: 'Нова гра' }).click()
      await page.getByRole('button', { name: 'Далі' }).click()
      await page.getByRole('button', { name: 'Почати гру' }).click()
      for (let answer = 0; answer < PLAYERS.length; answer++) {
        await page.getByRole('button', { name: '7', exact: true }).click()
        await page.getByRole('button', { name: /Підтвердити/ }).click()
      }
      await expect(page.getByText('Правильна відповідь')).toBeVisible()
      expect(await overflow(page)).toBeLessThanOrEqual(0)
    })
  })
}

test("who's first: an upright tablet stacks the cards, a turned one puts them side by side", async ({
  page,
}) => {
  await addPlayers(page)
  await page.goto('/games/whos-first')
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('button', { name: 'Далі' }).click()
  await page.getByRole('button', { name: 'Почати гру' }).click()

  const position = async (name: string) => {
    const box = await page.getByText(name, { exact: true }).first().boundingBox()
    if (!box) throw new Error(`${name} is not visible`)
    return box
  }
  await page.setViewportSize({ width: 1024, height: 1292 })
  expect((await position('Категорія')).y).toBeGreaterThan((await position('Літера')).y + 200)

  await page.setViewportSize({ width: 1292, height: 900 })
  expect((await position('Категорія')).x).toBeGreaterThan((await position('Літера')).x + 200)
})
