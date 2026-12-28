import { describe, expect, it } from 'vitest'
import { DESKTOP_FIRST, GAMES, GAME_IDS, gamesByDevice } from './registry'

describe('gamesByDevice', () => {
  it('puts phone games first, then computer games', () => {
    expect(gamesByDevice().map(({ device }) => device)).toEqual(['phone', 'desktop'])
  })

  it('puts computer games first on a computer', () => {
    expect(gamesByDevice(DESKTOP_FIRST).map(({ device }) => device)).toEqual(['desktop', 'phone'])
  })

  it('lists every game exactly once, in catalogue order', () => {
    const ids = gamesByDevice().flatMap(({ games }) => games.map((game) => game.id))

    expect(ids).toEqual(GAMES.map((game) => game.id))
    expect(ids).toEqual([...GAME_IDS])
  })
})
