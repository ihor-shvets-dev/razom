import { Trans, useTranslation } from 'react-i18next'
import type { DeviceName } from '../../components/DeviceIcon/DeviceIcon'
import { DeviceIcon } from '../../components/DeviceIcon/DeviceIcon'
import { GameCard } from '../../components/GameCard/GameCard'
import type { Device } from '../../games/registry'
import { DESKTOP_FIRST, gamesByDevice } from '../../games/registry'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { DESKTOP_SCREEN } from '../../layout/screens'
import styles from './HomePage.module.css'

/** Each group's screens from best to worst: green, yellow and red, like a traffic light. */
const SCREENS_BEST_FIRST: Record<Device, DeviceName[]> = {
  phone: ['phone', 'tablet', 'desktop'],
  desktop: ['desktop', 'tablet', 'phone'],
}

export function HomePage() {
  const { t } = useTranslation()
  // A computer shows the games it plays well first; a phone keeps phone games on top.
  const isDesktop = useMediaQuery(DESKTOP_SCREEN)

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <h1 className={styles.title}>
          <Trans
            i18nKey="home.heroTitle"
            components={{ brand: <em lang="uk" className={styles.brand} /> }}
          />
        </h1>
        <p className={styles.tagline}>{t('home.heroSubtitle')}</p>
      </section>

      <div className={styles.groups}>
        {gamesByDevice(isDesktop ? DESKTOP_FIRST : undefined).map(({ device, games }) => (
          <section key={device} aria-labelledby={`games-${device}`} className={styles.group}>
            <h2
              id={`games-${device}`}
              className={styles.groupTitle}
              aria-label={t(`home.devices.${device}`)}
            >
              {SCREENS_BEST_FIRST[device].map((name) => (
                <DeviceIcon key={name} name={name} />
              ))}
            </h2>
            <ul className={styles.list}>
              {games.map((game) => (
                <li key={game.id}>
                  <GameCard game={game} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
