import { describe, expect, it } from 'vitest'
import { findDuplicates } from '../../../test/wordBank'
import { LEVELS } from '../difficulty'
import { WORDS } from '.'

/** Letters only: no spaces or hyphens, so never a phrase. */
const ONE_WORD = /^[\p{L}ʼ]+$/u

/** The infinitive endings («бігати», «мити руки», «сміятися») that plural nouns do not share. */
const UKRAINIAN_ACTION = /^[а-яіїєґʼ]*([аяиіїу]ти|тися)(\s|$)/

describe.each(Object.entries(WORDS))('%s words', (_, words) => {
  it.each(LEVELS)('offer at least 1000 on the %s level', (level) => {
    expect(words[level].length).toBeGreaterThanOrEqual(1000)
  })

  it('never repeat, not even on another level', () => {
    expect(findDuplicates(words)).toEqual([])
  })

  it.each(['easy', 'medium'] as const)('are single words on the %s level', (level) => {
    expect(words[level].filter((word) => !ONE_WORD.test(word))).toEqual([])
  })

  it('are mostly phrases on the hard level', () => {
    const phrases = words.hard.filter((word) => !ONE_WORD.test(word))
    expect(phrases.length).toBeGreaterThan(words.hard.length / 2)
  })
})

it('has no Ukrainian actions, only nouns', () => {
  const actions = Object.values(WORDS.uk)
    .flat()
    .filter((word) => UKRAINIAN_ACTION.test(word))
  expect(actions).toEqual([])
})
