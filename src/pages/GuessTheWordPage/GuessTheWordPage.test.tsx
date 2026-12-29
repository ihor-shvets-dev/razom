import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

/** Opens the game with two saved players, past the player setup. */
async function openMenu() {
  localStorage.setItem('razom.players', JSON.stringify(['Оля', 'Петро']))
  const view = renderRoute('/games/guess-the-word')
  await view.user.click(screen.getByRole('button', { name: 'Нова гра' }))
  await view.user.click(screen.getByRole('button', { name: 'Далі' }))
  return view
}

const scores = () =>
  within(screen.getByRole('list', { name: 'Рахунок' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent)

/** Leaves only the players' own words selected, on the categories step. */
async function chooseOwnWords(user: Awaited<ReturnType<typeof openMenu>>['user']) {
  await user.click(screen.getByRole('button', { name: 'Далі' }))
  await user.click(screen.getByRole('button', { name: 'Зняти всі' }))
  await user.click(screen.getByRole('button', { name: /Власні слова/ }))
}

/** Starts a game with `word` as the only one to guess. */
async function playOwnWord(word: string) {
  const view = await openMenu()
  await chooseOwnWords(view.user)
  await view.user.type(screen.getByRole('textbox', { name: 'Власні слова' }), word)
  await view.user.click(screen.getByRole('button', { name: 'Почати гру' }))
  return view
}

describe('GuessTheWordPage', () => {
  it('starts with the shared player list', async () => {
    const { user } = renderRoute('/games/guess-the-word')

    expect(screen.getByRole('heading', { level: 1, name: 'Вгадай слово' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    await user.type(screen.getByRole('textbox', { name: 'Ім’я гравця 1' }), 'Оля')
    await user.type(screen.getByRole('textbox', { name: 'Ім’я гравця 2' }), 'Оля')
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Імена гравців мають бути різними.')
  })

  it('deals a word from a category', async () => {
    const { user } = await openMenu()

    // A phone shows the categories as a step of their own.
    expect(screen.getByRole('heading', { level: 1, name: 'Налаштування гри' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: 'Зняти всі' }))
    await user.click(screen.getByRole('button', { name: /Тварини/ }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))

    expect(screen.getByText(/Категорія:/)).toHaveTextContent('Категорія: Тварини')
    expect(
      within(screen.getByRole('group', { name: 'Літери' })).getAllByRole('button'),
    ).toHaveLength(33)
  })

  it('opens right letters, counts misses and celebrates the solved word', async () => {
    const { user } = await playOwnWord('мама')

    await user.click(screen.getByRole('button', { name: 'М' }))
    await user.click(screen.getByRole('button', { name: 'Б' }))
    expect(screen.getByRole('button', { name: 'Б' })).toBeDisabled()
    expect(screen.getByText('Помилки')).toHaveTextContent('Помилки 1')

    await user.keyboard('а')
    expect(screen.getByRole('heading', { name: 'Вгадали!' })).toBeInTheDocument()
    expect(screen.getByText('Слово «МАМА». Помилок по дорозі: 1.')).toBeInTheDocument()
  })

  it('maps laptop keys to Ukrainian letters without switching layout', async () => {
    const { user } = await playOwnWord('фа')
    await user.keyboard('af')
    expect(screen.getByRole('heading', { name: 'Без жодної помилки!' })).toBeInTheDocument()
  })

  it('opens the whole word when the table names it, and asks who guessed on Enter', async () => {
    const { user } = await playOwnWord('кіт')
    await user.click(screen.getByRole('button', { name: 'Вгадали' }))

    expect(screen.getByRole('heading', { name: 'Вгадали все слово!' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Хто вгадав?' })).not.toBeInTheDocument()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('dialog', { name: 'Хто вгадав?' })).toBeInTheDocument()
  })

  it('lets the host swap in a word of their own mid-game', async () => {
    const { user } = await playOwnWord('кіт')
    expect(screen.queryByRole('button', { name: 'Категорії' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Ведучому' }))
    await user.click(screen.getByRole('button', { name: 'Власне слово' }))
    await user.type(screen.getByLabelText('Слово'), 'мама')
    await user.click(screen.getByRole('button', { name: 'Грати з цим словом' }))
    expect(screen.getByText(/Літер:/)).toHaveTextContent('Літер: 4')
  })

  it('gives a point to whoever guessed, then ends on the winner', async () => {
    const { user } = await playOwnWord('кіт')
    await user.keyboard('кіт')
    await user.click(screen.getByRole('button', { name: 'Хто вгадав?' }))
    await user.click(
      within(screen.getByRole('dialog', { name: 'Хто вгадав?' })).getByRole('button', {
        name: /Петро/,
      }),
    )

    expect(scores()).toEqual(['Оля0', 'Петро1'])
    expect(screen.queryByRole('heading', { name: /Вгадали/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Завершити гру' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Петро' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Грати ще раз' }))
    expect(screen.getByText(/Категорія:/)).toBeInTheDocument()
    expect(scores()).toEqual(['Оля0', 'Петро0'])

    // Changing the settings starts a new game from its first step, the players.
    await user.click(screen.getByRole('button', { name: 'Завершити гру' }))
    await user.click(screen.getByRole('button', { name: 'Змінити налаштування' }))
    expect(screen.getByRole('heading', { name: 'Хто грає?' })).toBeInTheDocument()
  })

  it('ends on the winner once someone reaches the points to win', async () => {
    const { user } = await openMenu()
    await user.click(screen.getByRole('button', { name: 'Менше: Бали для перемоги' }))
    expect(screen.getByRole('textbox', { name: 'Бали для перемоги' })).toHaveValue('9')
    await user.click(screen.getByRole('button', { name: '5' }))
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))

    for (let word = 0; word < 5; word++) {
      await user.click(screen.getByRole('button', { name: 'Ведучому' }))
      await user.click(screen.getByRole('button', { name: 'Закрити' }))
      await user.click(screen.getByRole('button', { name: 'Вгадали' }))
      await user.click(screen.getByRole('button', { name: 'Хто вгадав?' }))
      await user.click(screen.getByRole('button', { name: /Петро/ }))
    }
    expect(screen.getByRole('heading', { level: 1, name: 'Петро' })).toBeInTheDocument()
  })

  it('continues a game in progress with a new word', async () => {
    const first = await playOwnWord('кіт')
    first.unmount()

    const { user } = renderRoute('/games/guess-the-word')
    await user.click(screen.getByRole('button', { name: 'Продовжити' }))
    expect(screen.getByText(/Категорія:/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Нова гра' })).not.toBeInTheDocument()
  })

  it('plays the listed own words, once every one of them can be guessed', async () => {
    const { user } = await openMenu()
    await chooseOwnWords(user)
    expect(screen.getByRole('alert')).toHaveTextContent('Напишіть власні слова')
    expect(screen.getByRole('button', { name: 'Почати гру' })).toBeDisabled()

    const field = screen.getByRole('textbox', { name: 'Власні слова' })
    await user.type(field, 'бабуся, я, к2')
    expect(screen.getByRole('alert')).toHaveTextContent('Не вийде загадати: я, к2.')
    await user.clear(field)
    await user.type(field, 'бабуся{Enter}')
    await user.click(screen.getByRole('button', { name: 'Почати гру' }))
    expect(screen.getByText(/Категорія:/)).toHaveTextContent('Категорія: Власні слова · Літер: 6')
  })

  it('rejects a host word that is too short or has other characters', async () => {
    const { user } = await playOwnWord('кіт')
    await user.click(screen.getByRole('button', { name: 'Ведучому' }))
    await user.click(screen.getByRole('button', { name: 'Власне слово' }))
    await user.type(screen.getByLabelText('Слово'), 'я')
    await user.click(screen.getByRole('button', { name: 'Грати з цим словом' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Введіть слово щонайменше з двох літер.')

    await user.type(screen.getByLabelText('Слово'), 'к2')
    await user.click(screen.getByRole('button', { name: 'Грати з цим словом' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Можна лише літери')
  })

  it('turns into a big word stage on a phone held sideways', async () => {
    const original = window.matchMedia
    const matchMedia = (query: string): MediaQueryList => ({
      ...original(query),
      matches: query.includes('max-height: 30rem'),
    })
    vi.stubGlobal('matchMedia', matchMedia)
    try {
      const { user } = await playOwnWord('мама')
      const board = screen.getByRole('region', { name: 'Загадане слово' })

      // The letters stay hidden until someone names one.
      expect(screen.queryByRole('group', { name: 'Літери' })).not.toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: 'Літера' }))
      await user.click(screen.getByRole('button', { name: 'М' }))
      expect(screen.queryByRole('group', { name: 'Літери' })).not.toBeInTheDocument()
      expect(board).toHaveTextContent('ММ')

      await user.click(screen.getByRole('button', { name: 'Вгадали' }))
      await user.click(screen.getByRole('button', { name: 'Хто вгадав?' }))
      expect(screen.getByRole('dialog', { name: 'Хто вгадав?' })).toBeInTheDocument()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
