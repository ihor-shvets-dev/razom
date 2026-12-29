import { useState } from 'react'

/**
 * A game always opens on its first screen, even when an unfinished one was saved. That one
 * waits there for "Continue"; starting a new game replaces it.
 */
export function useSavedGame(unfinished: boolean) {
  const [waiting, setWaiting] = useState(unfinished)
  return { waiting, enterGame: () => setWaiting(false) }
}
