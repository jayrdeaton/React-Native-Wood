import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// The real one, on its own: it's plain math.
export { getContrastRatio } from '../../node_modules/@rific/auto-paper/src/utils/getContrastRatio'

// The colors a player can pick, read out of the real picker, whose file needs all of React Native.
export const defaultColors = [...readFileSync(join(process.cwd(), 'node_modules/@rific/auto-paper/src/components/ColorPicker.tsx'), 'utf8').matchAll(/\{ label: '([^']+)', value: '(#[0-9a-f]{6})' \}/gi)].map(([, label, value]) => ({ label, value }))
if (defaultColors.length < 5) throw new Error("Can't find auto-paper's defaultColors in its ColorPicker.tsx")

export const mockSet = jest.fn()
export const mockSettings = { blurTint: 0.2 }
export const useAutoPaperTheme = () => ({ dark: false, colors: { primary: '#2196f3', onPrimary: '#ffffff', surface: '#F4E8D3', onSurface: '#3A2817', onSurfaceVariant: '#664E38' } })
export const useThemeSettings = () => ({ settings: mockSettings, set: mockSet })
