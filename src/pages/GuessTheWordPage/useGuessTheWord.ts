import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlayers } from '../../components/PlayerList/usePlayers'
import { ALPHABETS } from '../../games/guess-the-word/alphabets'
import {
  checkOwnWord,
  drawFromThemes,
  guess,
  guessWhole,
  MIN_PLAYERS,
  sortOwnWords,
  startRound,
  type Alphabet,
  type Round,
  type Theme,
  type WordBank,
} from '../../games/guess-the-word/guessTheWord'
import { loadGuessTheWord, saveGuessTheWord, type Saved } from '../../games/guess-the-word/storage'
import { WORDS } from '../../games/guess-the-word/words'
import { sounds } from '../../feedback/sounds'
import { useSavedGame } from '../../hooks/useSavedGame'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../../i18n/language'
import { checkPlayers, MAX_PLAYERS, resolveNames, type PlayersError } from '../../players/players'
import { addPoint, newScoreboard } from '../../players/scoring'
import { clampTarget } from '../../games/shared/target'

/**
 * Connects the pure Guess the Word rules to React state, the UI language and
 * local storage.
 */
export function useGuessTheWord() {
  const { t, i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const alphabet = ALPHABETS[language]
  const [saved, setSaved] = useState<Saved>(() =>
    resume(loadGuessTheWord(), WORDS[language], alphabet),
  )
  const { round } = saved
  const own = sortOwnWords(saved.ownWords, alphabet)
  const bank: WordBank = { ...WORDS[language], own: own.good }
  const roster = usePlayers(MIN_PLAYERS)

  useEffect(() => saveGuessTheWord(saved), [saved])
  const { waiting, enterGame } = useSavedGame(saved.players !== null)
  const phase: 'setup' | 'play' | 'over' =
    saved.players === null || waiting ? 'setup' : saved.over ? 'over' : 'play'

  /** Deals a new word from the chosen themes. */
  const play = () => {
    const drawn = drawFromThemes(saved.decks, saved.themes, bank)
    setSaved((current) => ({ ...current, ...drawn }))
  }
  /** Moves the word on, and celebrates when that solves it: by the last letter or out loud. */
  const update = (next: Round) => {
    if (next.over && !round?.over) sounds.cheer()
    setSaved((current) => ({ ...current, round: next }))
  }
  const names = () => resolveNames(roster.names, (number) => t('players.placeholder', { number }))

  return {
    alphabet,
    language,
    round,
    players: saved.players ?? [],
    themes: saved.themes,
    ownWords: saved.ownWords,
    /** What keeps the chosen categories from starting a game, if anything does. */
    themesError: checkThemes(saved.themes, own),
    target: saved.target,
    phase,
    /** An unfinished game waits on the first screen for `enterGame`. */
    waiting,
    enterGame,
    setTarget: (target: number) =>
      setSaved((current) => ({ ...current, target: clampTarget(target) })),
    setThemes: (themes: Theme[]) => setSaved((current) => ({ ...current, themes })),
    /** A changed list is dealt afresh, so new words come up at once. */
    setOwnWords: (ownWords: string) =>
      setSaved((current) => ({
        ...current,
        ownWords,
        decks: { ...current.decks, own: undefined },
      })),
    checkNames: (): PlayersError | null => checkPlayers(names(), MAX_PLAYERS),
    /** Starts scoring with the current players and deals the first word. */
    start: () => {
      setSaved((current) => ({ ...current, players: newScoreboard(names()) }))
      enterGame()
      play()
    },
    nextWord: play,
    playOwn: (word: string) => {
      setSaved((current) => ({
        ...current,
        players: current.players ?? newScoreboard(names()),
        round: startRound(word, 'own'),
      }))
    },
    guess: (letter: string) => round && update(guess(round, letter, alphabet)),
    guessWhole: () => round && update(guessWhole(round)),
    /** `player` guessed the word: a point, then the next word, or the results at the target. */
    award: (player: number) => {
      sounds.point()
      const players = saved.players && addPoint(saved.players, player)
      const won = (players?.[player]?.score ?? 0) >= saved.target
      setSaved((current) => ({ ...current, players, over: won, round: null }))
      if (!won) play()
    },
    endGame: () => setSaved((current) => ({ ...current, over: true, round: null })),
    /** Same players and settings, scores back to zero, and straight to the first word. */
    playAgain: () => {
      setSaved((current) => ({
        ...current,
        players: current.players && newScoreboard(current.players.map((player) => player.name)),
        over: false,
      }))
      play()
    },
    changePlayers: () =>
      setSaved((current) => ({ ...current, players: null, over: false, round: null })),
  }
}

export type GuessTheWord = ReturnType<typeof useGuessTheWord>

/**
 * A game in progress goes on with the word on the table. If there is none, or it can't be
 * typed since the language changed, a new one is dealt.
 */
function resume(saved: Saved, words: WordBank, alphabet: Alphabet): Saved {
  const { players, round } = saved
  if (players === null || (round && checkOwnWord(round.word, alphabet) === null)) return saved
  const bank = { ...words, own: sortOwnWords(saved.ownWords, alphabet).good }
  return { ...saved, ...drawFromThemes(saved.decks, saved.themes, bank) }
}

function checkThemes(
  themes: readonly Theme[],
  own: { good: string[]; bad: string[] },
): { code: 'noCategories' | 'noOwnWords' | 'badOwnWords'; words: string } | null {
  const words = own.bad.join(', ')
  if (themes.length === 0) return { code: 'noCategories', words }
  if (!themes.includes('own')) return null
  if (own.bad.length > 0) return { code: 'badOwnWords', words }
  return own.good.length === 0 ? { code: 'noOwnWords', words } : null
}
