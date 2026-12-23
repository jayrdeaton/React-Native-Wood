import React from 'react'

type Props = Record<string, unknown> & { children?: React.ReactNode }

// Enough of React Native to render the package's own components to the DOM: styles flattened onto data-style, so a test
// can read them.
const styleOf = (style: unknown): object => (Array.isArray(style) ? Object.assign({}, ...style.map(styleOf)) : ((style || {}) as object))

export const View = ({ children, style, accessibilityLabel, accessibilityRole }: Props) => React.createElement('div', { 'data-style': JSON.stringify(styleOf(style)), 'aria-label': accessibilityLabel, role: accessibilityRole }, children)
export const Image = ({ source, style }: Props) => React.createElement('img', { 'data-source': String(source), 'data-style': JSON.stringify(styleOf(style)) })
export const StyleSheet = { create: <T extends object>(styles: T): T => styles, absoluteFill: {} }
export const PixelRatio = { get: () => 2 }
export const Platform = { OS: 'web', select: (spec: Record<string, unknown>) => spec.web ?? spec.default }
export const useWindowDimensions = () => ({ width: 402, height: 874, scale: 3, fontScale: 1 })
