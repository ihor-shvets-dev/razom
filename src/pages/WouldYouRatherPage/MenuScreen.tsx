import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { FormError } from '../../components/FormError/FormError'
import { GameArt } from '../../components/GameArt/GameArt'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsColumns } from '../../components/SettingsColumns/SettingsColumns'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { StartButtons } from '../../components/StartButtons/StartButtons'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { Stepper } from '../../components/Stepper/Stepper'
import { Toggle } from '../../components/Toggle/Toggle'
import type { Settings } from '../../games/would-you-rather/storage'
import { useSplitSettings } from '../../hooks/useSplitSettings'
import {
  CATEGORIES,
  CATEGORY_EMOJI,
  MAX_ROUNDS,
  questionCount,
  ROUND_PRESETS,
  type QuestionBank,
} from '../../games/would-you-rather/wouldYouRather'
import { checkPlayers, MAX_PLAYERS, type PlayersError } from '../../players/players'
import styles from './WouldYouRatherPage.module.css'

export const MIN_PLAYERS = 2
export type MenuStep = 'intro' | 'players' | 'settings'

interface MenuScreenProps {
  step: MenuStep
  onStep: (step: MenuStep) => void
  bank: QuestionBank
  /** The player names with defaults filled in, as the game will use them. */
  names: readonly string[]
  settings: Settings
  onChange: (settings: Settings) => void
  /** Goes back to the unfinished game, if there is one. */
  onContinue?: () => void
  onStart: () => void
}

/** The game's opening screen, then players, then settings. */
export function MenuScreen({
  step,
  onStep,
  bank,
  names,
  settings,
  onChange,
  onContinue,
  onStart,
}: MenuScreenProps) {
  const { t } = useTranslation()
  const [playersError, setPlayersError] = useState<PlayersError | null>(null)
  const empty = questionCount(bank, settings.categories) === 0
  const split = useSplitSettings()
  const total = split.separate ? 3 : 2

  if (step === 'intro') {
    return (
      <ScreenLayout
        footer={<StartButtons onContinue={onContinue} onNewGame={() => onStep('players')} />}
      >
        <GameIntro
          art={<GameArt game="would-you-rather" />}
          title={
            <>
              <span className={styles.titleFirst}>{t('wouldYouRather.title.first')}</span>{' '}
              <span className={styles.titleOr}>{t('wouldYouRather.title.or')}</span>{' '}
              <span className={styles.titleSecond}>{t('wouldYouRather.title.second')}</span>
            </>
          }
          tagline={t('wouldYouRather.tagline')}
        />
      </ScreenLayout>
    )
  }

  if (step === 'players') {
    const next = () => {
      const error = checkPlayers(names, MAX_PLAYERS)
      setPlayersError(error)
      if (!error) onStep('settings')
    }
    return (
      <ScreenLayout
        header={
          <StepHeader
            title={t('ui.players')}
            step={{ current: 1, total }}
            onBack={() => onStep('intro')}
          />
        }
        footer={
          <>
            {playersError && (
              <FormError>{t(`players.errors.${playersError}`, { max: MAX_PLAYERS })}</FormError>
            )}
            <Button onClick={next}>{t('ui.next')}</Button>
          </>
        }
      >
        <PlayerList
          minPlayers={MIN_PLAYERS}
          maxPlayers={MAX_PLAYERS}
          onEdit={() => setPlayersError(null)}
        />
      </ScreenLayout>
    )
  }

  const { showSecond } = split
  const onCategories = split.separate && showSecond

  return (
    <ScreenLayout
      width="wide"
      header={
        <StepHeader
          title={onCategories ? t('ui.categories') : t('ui.settings')}
          step={{ current: onCategories ? 3 : 2, total }}
          onBack={onCategories ? split.close : () => onStep('players')}
        />
      }
      footer={
        showSecond ? (
          <>
            {empty && <FormError>{t('wouldYouRather.noCategories')}</FormError>}
            <Button disabled={empty} onClick={onStart}>
              {t('wouldYouRather.start')}
            </Button>
          </>
        ) : (
          <Button onClick={split.open}>{t('ui.next')}</Button>
        )
      }
    >
      <SettingsColumns
        show={split}
        options={
          <>
            <SettingsSection title={t('wouldYouRather.rounds')}>
              <Stepper
                label={t('wouldYouRather.rounds')}
                value={settings.rounds}
                min={1}
                max={MAX_ROUNDS}
                presets={ROUND_PRESETS}
                onChange={(rounds) => onChange({ ...settings, rounds })}
              />
            </SettingsSection>
            <SettingsSection title={t('wouldYouRather.order')}>
              <Toggle
                label={t('wouldYouRather.shuffle')}
                note={
                  settings.shuffleOrder
                    ? t('wouldYouRather.shuffleOn')
                    : t('wouldYouRather.shuffleOff')
                }
                checked={settings.shuffleOrder}
                onChange={(shuffleOrder) => onChange({ ...settings, shuffleOrder })}
              />
            </SettingsSection>
          </>
        }
        categories={
          <CategoryPicker
            title={t('wouldYouRather.categoriesTitle')}
            items={CATEGORIES.map((category) => ({
              id: category,
              name: t(`wouldYouRather.categories.${category}`),
              emoji: CATEGORY_EMOJI[category],
            }))}
            selected={settings.categories}
            onChange={(next) =>
              onChange({
                ...settings,
                categories: CATEGORIES.filter((category) => next.includes(category)),
              })
            }
          />
        }
      />
    </ScreenLayout>
  )
}
