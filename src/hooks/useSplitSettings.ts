import { useState } from 'react'
import { DESKTOP_SCREEN, UPRIGHT_TABLET } from '../layout/screens'
import { useMediaQuery } from './useMediaQuery'

export interface SplitSettings {
  /** True on a phone: the game settings take two steps instead of one. */
  separate: boolean
  /** Show the first half now (always on a bigger screen, where both halves share one screen). */
  showFirst: boolean
  /** Show the second half now, usually the categories. */
  showSecond: boolean
  open: () => void
  close: () => void
}

/**
 * Game settings that don't fit a phone's screen, such as settings plus categories, split
 * into two steps there, so neither needs scrolling. On a tablet or desktop both stay on one step.
 */
export function useSplitSettings(): SplitSettings {
  const desktop = useMediaQuery(DESKTOP_SCREEN)
  const tablet = useMediaQuery(UPRIGHT_TABLET)
  const roomy = desktop || tablet
  const [opened, setOpened] = useState(false)
  return {
    separate: !roomy,
    showFirst: roomy || !opened,
    showSecond: roomy || opened,
    open: () => setOpened(true),
    close: () => setOpened(false),
  }
}
