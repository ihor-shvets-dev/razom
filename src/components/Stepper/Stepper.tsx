import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../Icon/Icon'
import styles from './Stepper.module.css'

interface StepperProps {
  /** What the number counts, for screen readers ("Spies", "Points to win"). */
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  /** Quick picks shown under the stepper. */
  presets?: readonly number[]
  /** Off when a half-typed number would already change something, like cutting a list. */
  typable?: boolean
}

/** A number picked with − and +, typed in after a tap on it, or taken from quick picks. */
export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  presets,
  typable = true,
}: StepperProps) {
  const { t } = useTranslation()
  /** What is being typed, which may be empty or out of range until the field is left. */
  const [draft, setDraft] = useState<string | null>(null)
  const set = (next: number) => onChange(Math.min(max, Math.max(min, next)))
  const type = (text: string) => {
    const digits = text.replace(/\D/g, '')
    setDraft(digits)
    if (digits) set(Number(digits))
  }

  return (
    <div className={styles.stepper}>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          aria-label={t('ui.decrease', { label })}
          disabled={value <= min}
          onClick={() => set(value - 1)}
        >
          <Icon name="minus" />
        </button>
        {typable ? (
          <input
            className={styles.value}
            aria-label={label}
            inputMode="numeric"
            enterKeyHint="done"
            autoComplete="off"
            maxLength={String(max).length}
            value={draft ?? value}
            onFocus={(event) => event.currentTarget.select()}
            onChange={(event) => type(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
            onBlur={() => setDraft(null)}
          />
        ) : (
          <output className={styles.value} aria-label={label} aria-live="polite">
            {value}
          </output>
        )}
        <button
          type="button"
          className={styles.button}
          aria-label={t('ui.increase', { label })}
          disabled={value >= max}
          onClick={() => set(value + 1)}
        >
          <Icon name="plus" />
        </button>
      </div>
      {presets && (
        <fieldset className={styles.presets} aria-label={label}>
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              className={styles.preset}
              aria-pressed={preset === value}
              onClick={() => set(preset)}
            >
              {preset}
            </button>
          ))}
        </fieldset>
      )}
    </div>
  )
}
