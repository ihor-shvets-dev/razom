import { describe, expect, it } from 'vitest'

/** Every source file, so an emoji is checked wherever it is typed. */
const sources = import.meta.glob<string>(['../**/*.{ts,tsx}', '!../**/*.test.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

/**
 * Emoji that some phone or computer still in use can't draw: country flags, which Windows
 * shows as two letters, and everything newer than Emoji 11 (2018), which shows as an empty
 * box on an older Android or Windows 10.
 */
const UNSUPPORTED =
  /[\u{1F1E6}-\u{1F1FF}\u{1F6D5}-\u{1F6DF}\u{1F6FA}-\u{1F6FF}\u{1F7E0}-\u{1F7FF}\u{1F90C}-\u{1F90F}\u{1F93F}\u{1F971}\u{1F972}\u{1F977}-\u{1F979}\u{1F97B}\u{1F9A3}-\u{1F9AF}\u{1F9BA}-\u{1F9BF}\u{1F9C3}-\u{1F9CF}\u{1FA70}-\u{1FAFF}]/gu

/** A symbol that is plain text by default needs U+FE0F after it to be drawn in colour. */
const COLOURLESS = /(?!\p{Emoji_Presentation})\p{Extended_Pictographic}(?!\uFE0F)/gu

const found = (pattern: RegExp) =>
  Object.entries(sources).flatMap(([path, text]) =>
    (text.match(pattern) ?? []).map((emoji) => `${path}: ${emoji}`),
  )

describe('emoji', () => {
  it('only uses emoji that Apple, Windows and Android can all draw', () => {
    expect(Object.keys(sources).length).toBeGreaterThan(100)
    expect(found(UNSUPPORTED)).toEqual([])
  })

  it('draws every emoji in colour', () => {
    expect(found(COLOURLESS)).toEqual([])
  })
})
