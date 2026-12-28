import { shuffle, type RandomSource } from '../shared/shuffle'

/**
 * «Те чи те»: two options, one choice. No "both", no "neither". Every player
 * picks a side on every question, then the game shows who answered alike.
 * Pure rules only; the screens live in src/pages/WouldYouRatherPage.
 */

export const CATEGORIES = [
  'food',
  'powers',
  'price',
  'hard',
  'travel',
  'life',
  'weird',
  'work',
  'tech',
  'fun',
  'people',
  'time',
  'kids',
  'holidays',
] as const
export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_EMOJI: Readonly<Record<Category, string>> = {
  food: '🍕',
  powers: '🦸',
  price: '💸',
  hard: '🤯',
  travel: '✈️',
  life: '🧠',
  weird: '🤪',
  work: '💼',
  tech: '📱',
  fun: '🎬',
  people: '💞',
  time: '⏳',
  kids: '🧸',
  holidays: '🎄',
}

export type Pair = readonly [string, string]
export type QuestionBank = Readonly<Record<Category, readonly Pair[]>>

/** 'a' is the first option (top on a phone, left on a wide screen), 'b' the second. */
export type Side = 'a' | 'b'

/** How many questions one game asks: any number up to the maximum, or a quick pick. */
export const ROUND_PRESETS = [10, 20, 30, 50] as const
export const MAX_ROUNDS = 100
export const DEFAULT_ROUNDS = 10

export function isRounds(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 1 && Number(value) <= MAX_ROUNDS
}

/** How many questions a game keeps aside to replace skipped ones. */
const MAX_SPARE = 100

export interface Question {
  category: Category
  a: string
  b: string
}

export interface Game {
  players: readonly string[]
  deck: Question[]
  /** Questions that replace skipped ones, the next first. */
  spare: Question[]
  /** The question on screen. Equal to deck.length once the game is over. */
  index: number
  /** One entry per answered question: each player's side by player index. */
  answers: Side[][]
  /** Sides picked so far on the question on screen, in turn order. */
  picks: Side[]
  /** Per question, the player indexes in the order they pick. */
  orders: number[][]
}

/** How alike two players answered: `a` and `b` are player indexes. */
export interface Match {
  a: number
  b: number
  same: number
  percent: number
}

/** A player's closest and furthest match. Ties list every tied player. */
export interface PlayerMatches {
  player: number
  closest: { players: number[]; percent: number }
  furthest: { players: number[]; percent: number }
}

export function toggleCategory(selected: readonly Category[], category: Category): Category[] {
  return selected.includes(category)
    ? selected.filter((item) => item !== category)
    : CATEGORIES.filter((item) => item === category || selected.includes(item))
}

/** Selects every category, or none if all are already selected. */
export function toggleAll(selected: readonly Category[]): Category[] {
  return selected.length === CATEGORIES.length ? [] : [...CATEGORIES]
}

export function questionCount(bank: QuestionBank, selected: readonly Category[]): number {
  return selected.reduce((sum, category) => sum + bank[category].length, 0)
}

/**
 * Deals `rounds` questions from the chosen categories. Which option goes first
 * is shuffled too, so no side is "the usual one". Players pick in turn, the
 * first picker moving one seat on with every question, or in a new random
 * order every question with `shuffleOrder`.
 */
export function startGame(
  bank: QuestionBank,
  selected: readonly Category[],
  players: readonly string[],
  rounds: number,
  shuffleOrder = false,
  random: RandomSource = Math.random,
): Game | null {
  const questions = selected.flatMap((category) =>
    bank[category].map(([first, second]): Question => {
      const flip = random() < 0.5
      return { category, a: flip ? second : first, b: flip ? first : second }
    }),
  )
  if (questions.length === 0 || players.length < 2) return null
  const shuffled = shuffle(questions, random)
  const deck = shuffled.slice(0, rounds)
  const spare = shuffled.slice(rounds, rounds + MAX_SPARE)
  const seats = players.map((_, seat) => seat)
  const orders = deck.map((_, index) =>
    shuffleOrder ? shuffle(seats, random) : seats.map((seat) => (seat + index) % players.length),
  )
  return { players: [...players], deck, spare, index: 0, answers: [], picks: [], orders }
}

/** Who picks in which turn on question `index`. */
function orderOf(game: Game, index: number): number[] {
  return game.orders[index] ?? game.players.map((_, seat) => seat)
}

export function currentQuestion(game: Game): Question | null {
  return game.deck[game.index] ?? null
}

export function isOver(game: Game): boolean {
  return game.index >= game.deck.length
}

/** The player picking now. */
export function turnPlayer(game: Game): number {
  return orderOf(game, game.index)[game.picks.length] ?? 0
}

/** Turns picks in turn order into sides by player index. */
function bySeat(picks: readonly Side[], order: readonly number[]): Side[] {
  const sides: Side[] = []
  picks.forEach((side, turn) => (sides[order[turn] ?? turn] = side))
  return sides
}

/** The current player picks a side. After the last player, the next question comes up. */
export function pick(game: Game, side: Side): Game {
  if (isOver(game)) return game
  const picks = [...game.picks, side]
  if (picks.length < game.players.length) return { ...game, picks }
  const answer = bySeat(picks, orderOf(game, game.index))
  return { ...game, index: game.index + 1, answers: [...game.answers, answer], picks: [] }
}

/**
 * Swaps the question on screen for another one, so a skip never uses up one of the game's
 * questions. The skipped one goes to the end of the line, and comes back only if every
 * other question has been skipped too.
 */
export function skip(game: Game): Game {
  const question = currentQuestion(game)
  if (!question) return game
  const done = game.deck.slice(0, game.index)
  const left = game.deck.slice(game.index + 1)
  const [next, ...spare] = game.spare
  // With nothing to spare, the skipped question waits behind the ones left in the game.
  if (!next) return { ...game, deck: [...done, ...left, question], picks: [] }
  return { ...game, deck: [...done, next, ...left], spare: [...spare, question], picks: [] }
}

/** Ends the game now. A question that is only partly answered is dropped. */
export function finish(game: Game): Game {
  return { ...game, deck: game.deck.slice(0, game.index), picks: [] }
}

export function answeredCount(game: Game): number {
  return game.answers.length
}

/** Every pair of players with the share of questions they answered the same way, most alike first. */
export function matches(game: Game): Match[] {
  const { answers } = game
  if (answers.length === 0) return []
  const pairs: Match[] = []
  for (let a = 0; a < game.players.length; a++) {
    for (let b = a + 1; b < game.players.length; b++) {
      const same = answers.filter((answer) => answer[a] === answer[b]).length
      pairs.push({ a, b, same, percent: Math.round((same / answers.length) * 100) })
    }
  }
  return pairs.sort((x, y) => y.same - x.same)
}

/** For each player, who answered most like them and who least. */
export function playerMatches(game: Game): PlayerMatches[] {
  const pairs = matches(game)
  if (pairs.length === 0) return []
  return game.players.map((_, player) => {
    const own = pairs
      .filter((pair) => pair.a === player || pair.b === player)
      .map((pair) => ({ other: pair.a === player ? pair.b : pair.a, percent: pair.percent }))
    const best = Math.max(...own.map((match) => match.percent))
    const worst = Math.min(...own.map((match) => match.percent))
    const at = (percent: number) => ({
      players: own.filter((match) => match.percent === percent).map((match) => match.other),
      percent,
    })
    return { player, closest: at(best), furthest: at(worst) }
  })
}
