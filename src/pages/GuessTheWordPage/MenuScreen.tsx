import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { FormError } from '../../components/FormError/FormError'
import { OwnWordsField } from '../../components/OwnWordsField/OwnWordsField'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsColumns } from '../../components/SettingsColumns/SettingsColumns'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { TargetSetting } from '../../components/TargetSetting/TargetSetting'
import { THEME_EMOJI, THEMES, type Theme } from '../../games/guess-the-word/guessTheWord'
import { useSplitSettings } from '../../hooks/useSplitSettings'
import type { GuessTheWord } from './useGuessTheWord'

interface ThemesScreenProps {
  game: GuessTheWord
  onBack: () => void
}

/**
 * The game settings: points to win and the themes the words come from, the players' own
 * words among them. A phone shows the themes as a step of their own.
 */
export function ThemesScreen({ game, onBack }: ThemesScreenProps) {
  const { t } = useTranslation()
  const split = useSplitSettings()
  const error = game.themesError
  const errorText = error
    ? t(`guessTheWord.errors.${error.code}`, { words: error.words })
    : undefined
  const onThemes = split.separate && split.showSecond
  const last = split.showSecond

  return (
    <ScreenLayout
      width="wide"
      header={
        <StepHeader
          title={onThemes ? t('guessTheWord.categoriesTitle') : t('ui.settings')}
          step={{ current: onThemes ? 3 : 2, total: split.separate ? 3 : 2 }}
          onBack={onThemes ? split.close : onBack}
        />
      }
      footer={
        <>
          {last && error?.code === 'noCategories' && <FormError>{errorText}</FormError>}
          <Button disabled={last && error !== null} onClick={last ? game.start : split.open}>
            {last ? t('guessTheWord.players.start') : t('ui.next')}
          </Button>
        </>
      }
    >
      <SettingsColumns
        show={split}
        options={<TargetSetting value={game.target} onChange={game.setTarget} />}
        categories={
          <>
            <CategoryPicker<Theme>
              title={t('guessTheWord.categoriesTitle')}
              items={THEMES.map((theme) => ({
                id: theme,
                name: t(`guessTheWord.themes.${theme}`),
                emoji: THEME_EMOJI[theme],
              }))}
              extras={[{ id: 'own', name: t('ui.ownWords.name'), emoji: '✍️' }]}
              selected={game.themes}
              onChange={game.setThemes}
            />
            {game.themes.includes('own') && (
              <OwnWordsField value={game.ownWords} onChange={game.setOwnWords} error={errorText} />
            )}
          </>
        }
      />
    </ScreenLayout>
  )
}
