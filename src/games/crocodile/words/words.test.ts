import { expect, it } from 'vitest'
import { findDuplicates } from '../../../test/wordBank'
import { WORDS } from '.'

it.each(Object.entries(WORDS))('%s adds famous names without repeating a word', (_, words) => {
  expect(findDuplicates(words)).toEqual([])
})
