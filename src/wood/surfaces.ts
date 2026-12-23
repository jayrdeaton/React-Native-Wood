import type { Surfaces } from '@rific/auto-paper'

// The cards, dialogs, menus and pills that lie on the table (Jay, 2026-12-22, picked from three): plain cream paper in light
// mode and dark walnut in dark, with brown words, where Material's lilac white and blue black looked pasted onto the wood.
// Plain, not grained: small words over grain are hard to read. The same whichever wood is picked in Settings.
export const WOOD_SURFACES = {
  light: { surface: '#F4E8D3', onSurface: '#332214', onSurfaceVariant: '#664E38' },
  dark: { surface: '#35271D', onSurface: '#F5E8D4', onSurfaceVariant: '#CCB69C' }
} as const satisfies Surfaces
