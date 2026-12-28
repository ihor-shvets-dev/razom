/** The words players type in themselves: a list separated by commas or new lines. */
export const MAX_OWN_WORDS_LENGTH = 2000
export const MAX_OWN_WORD_LENGTH = 40

/** Splits the list on commas, semicolons and new lines, without blanks or duplicates. */
export function parseOwnWords(text: string): string[] {
  const words = text
    .split(/[\n,;]+/)
    .map((word) => word.trim().replace(/\s+/g, ' ').slice(0, MAX_OWN_WORD_LENGTH))
    .filter(Boolean)
  return [...new Set(words)]
}
