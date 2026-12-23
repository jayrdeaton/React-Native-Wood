export const mockSet = jest.fn()
export const mockSettings = { blurTint: 0.2 }
export const useAutoPaperTheme = () => ({ dark: false, colors: { primary: '#2196f3', onSurfaceVariant: '#664E38' } })
export const useThemeSettings = () => ({ settings: mockSettings, set: mockSet })
