import styles from './DeviceIcon.module.css'

export type DeviceName = 'phone' | 'tablet' | 'desktop'

/** The outlines share a 36-unit height, so the devices keep their proportions side by side. */
const SHAPES: Record<DeviceName, { width: number; body: string; details: string }> = {
  phone: {
    width: 21,
    body: 'M6.5 2h8a4.5 4.5 0 0 1 4.5 4.5v23a4.5 4.5 0 0 1-4.5 4.5h-8A4.5 4.5 0 0 1 2 29.5v-23A4.5 4.5 0 0 1 6.5 2z',
    details: 'M8.5 6.5h4',
  },
  tablet: {
    width: 42,
    body: 'M6.5 3h29A4.5 4.5 0 0 1 40 7.5v21a4.5 4.5 0 0 1-4.5 4.5h-29A4.5 4.5 0 0 1 2 28.5v-21A4.5 4.5 0 0 1 6.5 3z',
    details: 'M16 28.5h10',
  },
  desktop: {
    width: 42,
    body: 'M6 3h30a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z',
    details: 'M21 26v7M13 33.5h16',
  },
}

/** A device drawn in the current text colour, its screen softly tinted. Decorative only. */
export function DeviceIcon({ name }: { name: DeviceName }) {
  const { width, body, details } = SHAPES[name]

  return (
    <svg viewBox={`0 0 ${width} 36`} className={styles.icon} aria-hidden="true">
      <path d={body} className={styles.body} />
      <path d={details} />
    </svg>
  )
}
