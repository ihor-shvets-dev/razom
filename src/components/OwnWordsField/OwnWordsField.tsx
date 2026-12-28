import { useTranslation } from 'react-i18next'
import { MAX_OWN_WORDS_LENGTH } from '../../games/shared/ownWords'
import { FormError } from '../FormError/FormError'
import { TextField } from '../TextField/TextField'

interface OwnWordsFieldProps {
  value: string
  onChange: (words: string) => void
  /** What is wrong with the words, shown in place of the hint. */
  error?: string
}

/** Where players type their own words, shown while that category is selected. */
export function OwnWordsField({ value, onChange, error }: OwnWordsFieldProps) {
  const { t } = useTranslation()
  return (
    <TextField
      multiline
      label={t('ui.ownWords.name')}
      hint={error ? <FormError>{error}</FormError> : t('ui.ownWords.hint')}
      placeholder={t('ui.ownWords.placeholder')}
      maxLength={MAX_OWN_WORDS_LENGTH}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}
