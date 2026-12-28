import { describe, expect, it } from 'vitest'
import { parseOwnWords } from './ownWords'

describe('own words', () => {
  it('splits the list on commas, semicolons and new lines, without blanks or repeats', () => {
    expect(parseOwnWords('Grandma,  our   cat ;\nGrandma\n\n, The cottage')).toEqual([
      'Grandma',
      'our cat',
      'The cottage',
    ])
  })
})
