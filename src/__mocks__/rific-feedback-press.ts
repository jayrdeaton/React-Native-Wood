import React from 'react'

export const TouchableRipple = ({ children, onPress, accessibilityLabel, 'aria-checked': checked }: { children?: React.ReactNode; onPress?: () => void; accessibilityLabel?: string; 'aria-checked'?: boolean }) => React.createElement('button', { onClick: onPress, 'aria-label': accessibilityLabel, role: 'radio', 'aria-checked': checked }, children)
