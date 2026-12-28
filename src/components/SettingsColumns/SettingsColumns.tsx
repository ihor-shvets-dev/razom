import type { ReactNode } from 'react'
import type { SplitSettings } from '../../hooks/useSplitSettings'
import styles from './SettingsColumns.module.css'

interface SettingsColumnsProps {
  show: SplitSettings
  /** The game's options: points to win, rules and so on. */
  options: ReactNode
  /** The categories, with anything that belongs to them such as the players' own words. */
  categories: ReactNode
}

/**
 * The settings of every game with categories. On desktop the options are on the left and
 * the categories in a column on the right; on a phone each is a step of its own.
 */
export function SettingsColumns({ show, options, categories }: SettingsColumnsProps) {
  return (
    <div className={styles.columns}>
      {show.showFirst && <div className={styles.column}>{options}</div>}
      {show.showSecond && <div className={styles.column}>{categories}</div>}
    </div>
  )
}
