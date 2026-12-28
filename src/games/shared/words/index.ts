/**
 * The words Alias and Crocodile share. What each level may hold:
 *
 * - easy: one simple noun, something a child knows («кіт», «дощ»)
 * - medium: one noun, rarer or more abstract («маяк», «свобода»)
 * - hard: tough words («парадокс») and phrases («ефект метелика»)
 *
 * No level has actions («бігти», «мити руки»): Crocodile only shows things.
 */
import type { Language } from '../../../i18n/language'
import type { WordList } from '../difficulty'
import { enWords } from './en'
import { ukWords } from './uk'

export const WORDS: Readonly<Record<Language, WordList>> = { uk: ukWords, en: enWords }
