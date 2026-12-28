import { useTranslation } from 'react-i18next'
import { DIFFICULTIES, type Difficulty } from '../../games/shared/difficulty'
import { OptionGroup } from '../OptionGroup/OptionGroup'
import { SettingsSection } from '../SettingsSection/SettingsSection'

interface DifficultySettingProps {
  value: Difficulty
  onChange: (difficulty: Difficulty) => void
  /** Where the level names and example words live, since every game has its own word lists. */
  texts: 'alias.settings.difficulties' | 'crocodile.difficulties'
}

/** Word difficulty in Alias and Crocodile: the three levels in a row, the mix of them below. */
export function DifficultySetting({ value, onChange, texts }: DifficultySettingProps) {
  const { t } = useTranslation()
  return (
    <SettingsSection title={t('ui.difficulty')}>
      <OptionGroup
        label={t('ui.difficulty')}
        columns={3}
        value={value}
        options={DIFFICULTIES.map((difficulty) => ({
          value: difficulty,
          label: t(`${texts}.${difficulty}.name`),
          note: t(`${texts}.${difficulty}.example`),
          wide: difficulty === 'mix',
        }))}
        onChange={onChange}
      />
    </SettingsSection>
  )
}
