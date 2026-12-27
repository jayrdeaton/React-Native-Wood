import React from 'react'

type ButtonProps = { children?: React.ReactNode; onPress?: () => void; accessibilityLabel?: string; mode?: string; disabled?: boolean }

export const Text = ({ children }: { children?: React.ReactNode }) => React.createElement('span', null, children)
export const Button = ({ children, onPress, accessibilityLabel, mode, disabled }: ButtonProps) => React.createElement('button', { onClick: onPress, 'aria-label': accessibilityLabel, 'data-mode': mode, disabled }, children)
// Draws its icon as Paper does: a name, or whatever a function gives back.
export const IconButton = ({ icon, size, iconColor, onPress, accessibilityLabel, disabled }: ButtonProps & { icon: unknown; size?: number; iconColor?: string }) => React.createElement('button', { onClick: onPress, 'aria-label': accessibilityLabel, disabled }, typeof icon === 'function' ? icon({ size, color: iconColor }) : String(icon))
export const Icon = ({ source, color }: { source: unknown; color?: string }) => React.createElement('i', { 'data-color': color }, String(source))
export const MD3LightTheme = { fonts: { bodyLarge: { fontFamily: 'System' } } }
