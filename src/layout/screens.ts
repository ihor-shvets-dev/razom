/**
 * The app's three layouts as media queries. The CSS modules spell out the same conditions,
 * since a CSS custom property can't be used inside `@media`. Anything else is a phone.
 */

/** A laptop, a monitor or a tablet on its side. */
export const DESKTOP_SCREEN = '(min-width: 64rem) and (orientation: landscape)'

/** A tablet held upright: one column like a phone, but bigger. */
export const UPRIGHT_TABLET = '(min-width: 44rem) and (orientation: portrait)'
