import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { FormError } from '../../components/FormError/FormError'
import { GameArt } from '../../components/GameArt/GameArt'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { ModePicker } from '../../components/ModePicker/ModePicker'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsColumns } from '../../components/SettingsColumns/SettingsColumns'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { StartButtons } from '../../components/StartButtons/StartButtons'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { TargetSetting } from '../../components/TargetSetting/TargetSetting'
import { TeamsEditor } from '../../components/TeamsEditor/TeamsEditor'
import { Toggle } from '../../components/Toggle/Toggle'
import { setRoster } from '../../components/PlayerList/usePlayers'
import { TEAM_NAMES } from '../../games/alias/teamNames'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../../i18n/language'
import { isSplitInto, splitIntoTeams } from '../../players/roster'
import { useSplitSettings, type SplitSettings } from '../../hooks/useSplitSettings'
import { CATEGORIES, CATEGORY_EMOJI } from '../../games/whos-closer/questions/bank'
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  toggleCategory,
  type SetupError,
} from '../../games/whos-closer/whosCloser'
import { SETUP_STEPS, type SetupStep, type WhosCloser } from './useWhosCloser'
import styles from './WhosCloserPage.module.css'

const MODES = [
  { value: 'closest', emoji: '🎯' },
  { value: 'moreLess', emoji: '↕️' },
] as const

/** The setup steps: mode, players, then the game settings with the categories. */
export function SetupScreen({ game }: { game: WhosCloser }) {
  const { t } = useTranslation()
  const [error, setError] = useState<SetupError | null>(null)
  const { step, settings } = game
  const isTeams = settings.mode === 'moreLess'
  // Both modes share the saved game, so it is offered only under its own mode.
  const canContinue = game.waiting && game.game?.mode === settings.mode
  const index = SETUP_STEPS.indexOf(step)
  const split = useSplitSettings()
  const onCategories = step === 'settings' && split.separate && split.showSecond
  const lastStep = step === 'settings' && split.showSecond

  const errorText = (code: SetupError) =>
    code === 'noCategories'
      ? t('whosCloser.errors.noCategories')
      : isTeams
        ? t('whosCloser.errors.duplicateTeams')
        : t(`players.errors.${code}`, { max: MAX_PLAYERS })

  const goTo = (next: SetupStep) => {
    setError(null)
    split.close()
    game.goTo(next)
  }

  const goForward = () => {
    if (step === 'players') {
      const nameError = game.checkNames()
      if (nameError) return setError(nameError)
    }
    if (step === 'settings' && !lastStep) return split.open()
    if (step === 'settings') {
      const startError = game.start()
      if (startError) {
        setError(startError)
        if (startError !== 'noCategories') {
          split.close()
          game.goTo('players')
        }
      }
      return
    }
    goTo(SETUP_STEPS[index + 1] ?? 'home')
  }

  const title =
    step === 'players'
      ? isTeams
        ? t('whosCloser.teams.title')
        : t('whosCloser.players.title')
      : onCategories
        ? t('ui.categories')
        : t('ui.settings')

  return (
    <ScreenLayout
      width={step === 'settings' ? 'wide' : 'column'}
      header={
        step !== 'home' && (
          <StepHeader
            title={title}
            step={{
              current: onCategories ? 3 : index,
              total: split.separate ? 3 : 2,
            }}
            onBack={() => (onCategories ? split.close() : goTo(SETUP_STEPS[index - 1] ?? 'home'))}
          />
        )
      }
      footer={
        <>
          {error && <FormError>{errorText(error)}</FormError>}
          {step === 'home' ? (
            <StartButtons
              onContinue={canContinue ? game.enterGame : undefined}
              onNewGame={goForward}
            />
          ) : (
            <Button onClick={goForward}>
              {lastStep ? t('whosCloser.options.start') : t('ui.next')}
            </Button>
          )}
        </>
      }
    >
      {step === 'home' && <HomeStep game={game} />}
      {step === 'players' && <PlayersStep game={game} onEdit={() => setError(null)} />}
      {step === 'settings' && (
        <SettingsStep game={game} show={split} onEdit={() => setError(null)} />
      )}
    </ScreenLayout>
  )
}

function HomeStep({ game }: { game: WhosCloser }) {
  const { t } = useTranslation()
  return (
    <>
      <GameIntro
        art={<GameArt game="whos-closer" />}
        title={
          <>
            {t('games.whos-closer.name')}
            <span className={styles.logoMark} aria-hidden="true">
              ?
            </span>
          </>
        }
        tagline={t('whosCloser.tagline')}
      />

      <ModePicker
        label={t('whosCloser.modeLabel')}
        value={game.settings.mode}
        modes={MODES.map(({ value, emoji }) => ({
          value,
          emoji,
          title: t(`whosCloser.modes.${value}.name`),
          description: t(`whosCloser.modes.${value}.description`),
        }))}
        onChange={(mode) => game.updateSettings({ mode })}
      />
    </>
  )
}

function PlayersStep({ game, onEdit }: { game: WhosCloser; onEdit: () => void }) {
  if (game.settings.mode === 'closest') {
    return <PlayerList minPlayers={MIN_PLAYERS} maxPlayers={MAX_PLAYERS} onEdit={onEdit} />
  }
  return <TeamsStep game={game} />
}

/** "More or less" is always two teams: the saved players, dealt into two if they aren't yet. */
function TeamsStep({ game }: { game: WhosCloser }) {
  const { t, i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const { roster } = game
  const ready = isSplitInto(roster, 2)

  useEffect(() => {
    if (!ready) setRoster(splitIntoTeams(roster, 2, TEAM_NAMES[language]))
  }, [ready, roster, language])

  return (
    <>
      <p className={styles.hint}>{t('whosCloser.teams.lead')}</p>
      {ready && <TeamsEditor roster={roster} inGame fixedCount={2} />}
      <Link className={styles.playersLink} to="/players">
        {t('teams.editPlayers')}
      </Link>
    </>
  )
}

interface SettingsStepProps {
  game: WhosCloser
  show: SplitSettings
  onEdit: () => void
}

function SettingsStep({ game, show, onEdit }: SettingsStepProps) {
  return (
    <SettingsColumns
      show={show}
      options={<Options game={game} />}
      categories={<Categories game={game} onEdit={onEdit} />}
    />
  )
}

function Categories({ game, onEdit }: { game: WhosCloser; onEdit: () => void }) {
  const { t } = useTranslation()
  const { categories } = game.settings

  return (
    <CategoryPicker
      title={t('whosCloser.categories.title')}
      items={CATEGORIES.map((category) => ({
        id: category,
        name: t(`whosCloser.categories.names.${category}`),
        emoji: CATEGORY_EMOJI[category],
      }))}
      extras={[{ id: 'own', name: t('whosCloser.categories.names.own'), emoji: '✍️' }]}
      selected={categories}
      toggle={toggleCategory}
      onChange={(next) => {
        onEdit()
        game.updateSettings({ categories: next })
      }}
    />
  )
}

function Options({ game }: { game: WhosCloser }) {
  const { t } = useTranslation()
  const { settings } = game

  return (
    <>
      <TargetSetting
        value={settings.target}
        onChange={(target) => game.updateSettings({ target })}
      />

      {settings.mode === 'moreLess' ? (
        <p className={styles.hint}>{t('whosCloser.options.teamsNote')}</p>
      ) : (
        <SettingsSection title={t('whosCloser.options.rulesTitle')}>
          <Toggle
            label={t('ui.shuffle.label')}
            note={settings.shuffleOrder ? t('ui.shuffle.on') : t('ui.shuffle.off')}
            checked={settings.shuffleOrder}
            onChange={(shuffleOrder) => game.updateSettings({ shuffleOrder })}
          />
          <Toggle
            label={t('whosCloser.options.penalty')}
            note={
              settings.penalty
                ? t('whosCloser.options.penaltyOn')
                : t('whosCloser.options.penaltyOff')
            }
            checked={settings.penalty}
            onChange={(penalty) => game.updateSettings({ penalty })}
          />
        </SettingsSection>
      )}
    </>
  )
}
