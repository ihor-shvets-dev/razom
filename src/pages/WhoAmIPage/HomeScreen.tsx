import { useTranslation } from 'react-i18next'
import { GameArt } from '../../components/GameArt/GameArt'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { StartButtons } from '../../components/StartButtons/StartButtons'
import type { WhoAmI } from './useWhoAmI'

/** The intro; "New game" opens the setup steps, "Continue" goes back to an unfinished game. */
export function HomeScreen({ game }: { game: WhoAmI }) {
  const { t } = useTranslation()

  return (
    <ScreenLayout
      footer={
        <StartButtons
          onContinue={game.match ? game.resume : undefined}
          onNewGame={() => game.openSetup('players')}
        />
      }
    >
      <GameIntro
        art={<GameArt game="who-am-i" />}
        title={t('games.who-am-i.name')}
        tagline={t('whoAmI.tagline')}
      />
    </ScreenLayout>
  )
}
