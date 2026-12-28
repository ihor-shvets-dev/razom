import type { Language } from '../../../i18n/language'
import type { WordList } from '../../shared/difficulty'
import { WORDS as SHARED_WORDS } from '../../shared/words'
import { enFamous } from './en'
import { ukFamous } from './uk'

/** The shared words, plus famous names on the hard level: fun to act out, unfair to explain. */
function withFamous(words: WordList, famous: readonly string[]): WordList {
  return { ...words, hard: [...words.hard, ...famous] }
}

export const WORDS: Readonly<Record<Language, WordList>> = {
  uk: withFamous(SHARED_WORDS.uk, ukFamous),
  en: withFamous(SHARED_WORDS.en, enFamous),
}
