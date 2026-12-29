import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import type { GameId } from '../../games/registry'
import { renderRoute } from '../../test/renderRoute'

/** The buttons that lead from a game's first screen into play. */
const FORWARD = /^(Нова гра|Далі|Почати|Почати гру|Роздати карти)$/
const intro = () => screen.queryByRole('button', { name: 'Нова гра' })
const continueButton = () => screen.queryByRole('button', { name: 'Продовжити' })

/** Opens a game and presses on through its setup until it is being played. */
async function startGame(id: GameId) {
  const view = renderRoute(`/games/${id}`)
  for (let button = intro(); button; button = screen.queryByRole('button', { name: FORWARD })) {
    await view.user.click(button)
  }
  return view
}

/** Every game with a way to end it early, and the confirm button if it asks first. */
const ENDINGS: readonly [id: GameId, end: string, confirm?: string][] = [
  ['crocodile', 'Завершити гру'],
  ['alias', 'Завершити гру'],
  ['guess-the-word', 'Завершити гру'],
  ['who-am-i', 'Завершити гру'],
  ['would-you-rather', 'Завершити'],
  ['whos-closer', 'Завершити гру', 'Завершити'],
  ['whos-first', 'Завершити гру', 'Завершити'],
]

describe('coming back to a game', () => {
  beforeEach(() => localStorage.setItem('razom.players', JSON.stringify(['Оля', 'Петро', 'Іра'])))

  it.each(ENDINGS)(
    '%s offers to continue while it is played and starts over once it is finished',
    async (id, end, confirm) => {
      const first = await startGame(id)
      first.unmount()

      // Left in the middle: the first screen again, with the game waiting.
      const second = renderRoute(`/games/${id}`)
      expect(intro()).toBeInTheDocument()
      await second.user.click(screen.getByRole('button', { name: 'Продовжити' }))
      expect(intro()).not.toBeInTheDocument()
      await second.user.click(screen.getByRole('button', { name: end }))
      if (confirm) await second.user.click(screen.getByRole('button', { name: confirm }))
      expect(screen.getByRole('button', { name: 'Грати ще раз' })).toBeInTheDocument()
      second.unmount()

      // Finished: no winner's screen again, just the game's first screen.
      renderRoute(`/games/${id}`)
      expect(intro()).toBeInTheDocument()
      expect(continueButton()).not.toBeInTheDocument()
    },
  )

  it.each(ENDINGS)(
    '%s replaces the unfinished game only once a new one starts',
    async (id, end) => {
      const first = await startGame(id)
      first.unmount()

      // Looking at the setup and stepping back keeps the unfinished game.
      const second = renderRoute(`/games/${id}`)
      await second.user.click(screen.getByRole('button', { name: 'Нова гра' }))
      await second.user.click(screen.getByRole('button', { name: 'Назад' }))
      expect(continueButton()).toBeInTheDocument()
      second.unmount()

      // Going through the setup starts the new one straight away.
      await startGame(id)
      expect(intro()).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: end })).toBeInTheDocument()
    },
  )

  it.each([
    ['crocodile', /Команди/],
    ['whos-closer', /Більше \/ менше/],
    ['spy', /Таємний шпигун/],
  ] as const)('%s offers a game only under the mode it is played in', async (id, otherMode) => {
    const first = await startGame(id)
    first.unmount()

    const { user } = renderRoute(`/games/${id}`)
    expect(continueButton()).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: otherMode }))
    expect(continueButton()).not.toBeInTheDocument()
  })

  it('opens on the first screen after leaving in the middle of the setup', async () => {
    const { user } = renderRoute('/games/alias')
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('link', { name: /Razom|Разом/ }))
    await user.click(screen.getByRole('link', { name: /Аліас|Alias/ }))
    expect(intro()).toBeInTheDocument()
  })

  it('comes back from the players screen to the setup step it was opened from', async () => {
    const { user } = renderRoute('/games/alias')
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    await user.click(screen.getByRole('link', { name: 'Розбити гравців на команди' }))
    await user.click(screen.getByRole('button', { name: 'Готово' }))
    expect(screen.getByRole('heading', { name: 'Команди' })).toBeInTheDocument()
  })

  it('spy goes on dealing from the next player, and starts over once revealed', async () => {
    const openCard = { name: /Натисни, щоб відкрити/ }
    const seenCard = { name: /^(Ти шпигун|Локація: .+)$/ }
    const first = await startGame('spy')
    await first.user.click(screen.getByRole('button', openCard))
    await first.user.click(screen.getByRole('button', seenCard))
    first.unmount()

    const second = renderRoute('/games/spy')
    await second.user.click(screen.getByRole('button', { name: 'Продовжити' }))
    expect(screen.getByRole('button', { name: /^Карта: Петро/ })).toBeInTheDocument()
    for (let player = 1; player < 3; player++) {
      await second.user.click(screen.getByRole('button', openCard))
      await second.user.click(screen.getByRole('button', seenCard))
    }
    await second.user.click(screen.getByRole('button', { name: 'Показати локацію і шпигунів' }))
    await second.user.click(screen.getByRole('button', { name: /Натисни ще раз/ }))
    second.unmount()

    renderRoute('/games/spy')
    expect(intro()).toBeInTheDocument()
  })

  it('guess the word keeps the word and the letters tried', async () => {
    const first = await startGame('guess-the-word')
    await first.user.click(screen.getByRole('button', { name: 'А' }))
    const board = () => screen.getByRole('region', { name: 'Загадане слово' }).textContent
    const before = board()
    first.unmount()

    const { user } = renderRoute('/games/guess-the-word')
    await user.click(screen.getByRole('button', { name: 'Продовжити' }))
    expect(board()).toBe(before)
    expect(screen.getByRole('button', { name: 'А' })).toBeDisabled()
  })
})
