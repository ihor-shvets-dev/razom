/** Screens at least this wide on their short side, in CSS pixels, are tablets. */
const TABLET_SIDE = 600

/** `lock` is missing on iPhones, and from TypeScript's DOM types. */
type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: 'portrait') => Promise<void>
}

/**
 * Keeps the installed app upright on a phone, while a tablet can turn on its side: the web app
 * manifest has one orientation for every device. Best effort: browsers only allow the lock in
 * an installed or full screen app, and refuse it everywhere else.
 */
export function keepPhoneUpright(): void {
  if (Math.min(window.screen.width, window.screen.height) >= TABLET_SIDE) return
  const orientation = window.screen.orientation as LockableOrientation | undefined
  orientation?.lock?.('portrait').catch(() => undefined)
}
