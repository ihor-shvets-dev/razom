import { useTranslation } from 'react-i18next'
import { Button } from '../Button/Button'

interface StartButtonsProps {
  /** Goes back to the unfinished game. Left out when there is none. */
  onContinue?: () => void
  onNewGame: () => void
}

/** The buttons of a game's first screen: "Continue" while a game is unfinished, and "New game". */
export function StartButtons({ onContinue, onNewGame }: StartButtonsProps) {
  const { t } = useTranslation()
  return (
    <>
      {onContinue && <Button onClick={onContinue}>{t('ui.continueGame')}</Button>}
      <Button variant={onContinue ? 'secondary' : 'primary'} onClick={onNewGame}>
        {t('ui.newGame')}
      </Button>
    </>
  )
}
