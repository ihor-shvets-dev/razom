import { useEffect, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { reorderPlayer, type Roster } from '../../players/roster'

const KEY_STEPS: Readonly<Record<string, number>> = { ArrowUp: -1, ArrowDown: 1 }

/**
 * Reorders the player list by dragging a row's handle, or with ↑ and ↓ on it. The rows
 * swap places as the finger passes them. `rowAt` finds the row at a height on the screen.
 */
export function useReorder(
  roster: Roster,
  update: (roster: Roster) => void,
  rowAt: (y: number) => number,
) {
  const [dragging, setDragging] = useState<number | null>(null)
  const indexOf = (id: number) => roster.players.findIndex((player) => player.id === id)

  // The dragged row moves in the page, which would drop a pointer captured by its handle,
  // so the window follows the finger instead.
  useEffect(() => {
    if (dragging === null) return
    const move = (event: globalThis.PointerEvent) => {
      const index = rowAt(event.clientY)
      const from = roster.players.findIndex((player) => player.id === dragging)
      if (index !== from) update(reorderPlayer(roster, dragging, index))
    }
    const stop = () => setDragging(null)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', stop)
      window.removeEventListener('pointercancel', stop)
    }
  }, [dragging, roster, update, rowAt])

  return {
    /** The id of the player being dragged. */
    dragging,
    handleProps: (id: number) => ({
      onPointerDown: (event: PointerEvent) => {
        if (event.button === 0) setDragging(id)
      },
      onKeyDown: (event: KeyboardEvent) => {
        const step = KEY_STEPS[event.key]
        const index = indexOf(id) + (step ?? 0)
        if (!step || index < 0 || index >= roster.players.length) return
        event.preventDefault()
        update(reorderPlayer(roster, id, index))
      },
    }),
  }
}
