import { type ThemeSettings, useThemeSettings } from '@rific/auto-paper'
import { type ReactNode, useEffect } from 'react'

// How solid the frost on cards, dialogs and stats is (auto-paper's blurTint, 0.2 by default): over the dark table that
// let so much wood through that light mode's labels couldn't be read, and at 0.7 a cream dialog still came out gray
// beside the cream cards.
export const TABLE_BLUR_TINT: ThemeSettings['blurTint'] = 0.85

// For a pack's `Provider` (@tastic/shell): what the table (Tabletop.tsx) asks of everything drawn on it.
export function TableRoot({ children }: { children: ReactNode }) {
  const { settings, set } = useThemeSettings()
  useEffect(() => {
    if (settings.blurTint !== TABLE_BLUR_TINT) set({ blurTint: TABLE_BLUR_TINT })
  }, [settings.blurTint, set])
  return children
}
