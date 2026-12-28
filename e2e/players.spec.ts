import { expect, test } from '@playwright/test'
import { toSecondSettingsStep } from './steps.ts'

test('players set up for one game are ready in the next', async ({ page }) => {
  await page.goto('/games/whos-closer')
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('textbox', { name: 'Ім’я гравця 1' }).fill('Оля')
  await page.getByRole('textbox', { name: 'Ім’я гравця 2' }).fill('Петро')
  await page.getByRole('button', { name: /Додати гравця/ }).click()
  await page.getByRole('textbox', { name: 'Ім’я гравця 3' }).fill('Іра')

  // Switch games, even after a reload: the same three players are waiting.
  await page.goto('/games/whos-first')
  await page.reload()
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await expect(page.getByRole('textbox', { name: 'Ім’я гравця 1' })).toHaveValue('Оля')
  await expect(page.getByRole('textbox', { name: 'Ім’я гравця 2' })).toHaveValue('Петро')
  await expect(page.getByRole('textbox', { name: 'Ім’я гравця 3' })).toHaveValue('Іра')
})

test('players get colours and are split into teams that can be rearranged', async ({ page }) => {
  await page.goto('/players')
  await page.getByRole('textbox', { name: 'Ім’я гравця 1' }).fill('Оля')
  await page.getByRole('textbox', { name: 'Ім’я гравця 2' }).fill('Петро')
  for (const [number, name] of [
    [3, 'Іра'],
    [4, 'Марко'],
  ] as const) {
    await page.getByRole('button', { name: /Додати гравця/ }).click()
    await page.getByRole('textbox', { name: `Ім’я гравця ${number}` }).fill(name)
  }
  // Drag the last player to the top of the list by the handle.
  await page
    .getByRole('button', { name: 'Перемістити гравця 4 вище чи нижче' })
    .dragTo(page.getByRole('button', { name: 'Перемістити гравця 1 вище чи нижче' }))
  for (const [index, name] of ['Марко', 'Оля', 'Петро', 'Іра'].entries()) {
    await expect(page.getByRole('textbox', { name: `Ім’я гравця ${index + 1}` })).toHaveValue(name)
  }

  await page.getByRole('button', { name: 'Колір гравця 1' }).click()
  await page.getByRole('button', { name: 'Колір 6' }).click()

  await page.getByRole('tab', { name: /Команди/ }).click()
  await page.getByRole('button', { name: 'Розбити на команди навмання' }).click()
  const first = page
    .getByRole('region', { name: /./ })
    .filter({ has: page.getByRole('textbox', { name: 'Назва команди 1' }) })
  const second = page
    .getByRole('region', { name: /./ })
    .filter({ has: page.getByRole('textbox', { name: 'Назва команди 2' }) })
  await expect(first.getByRole('listitem')).toHaveCount(2)

  // Drag a player from the first team onto the second.
  await first.getByRole('listitem').first().getByRole('button').dragTo(second)
  await expect(first.getByRole('listitem')).toHaveCount(1)
  await expect(second.getByRole('listitem')).toHaveCount(3)

  // The teams survive a reload.
  await page.reload()
  await expect(second.getByRole('listitem')).toHaveCount(3)

  // Alias plays with them, and they can still be changed there.
  await page.goto('/games/alias')
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await expect(second.getByRole('listitem')).toHaveCount(3)
  await page.getByRole('textbox', { name: 'Назва команди 1' }).fill('Сови')
  await page.getByRole('button', { name: 'Далі' }).click()
  await toSecondSettingsStep(page)
  await page.getByRole('button', { name: 'Почати гру' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Сови' })).toBeVisible()
})
