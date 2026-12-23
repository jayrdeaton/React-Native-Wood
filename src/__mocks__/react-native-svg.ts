import React from 'react'

const tag = (name: string) => {
  const Tag = ({ children, ...props }: Record<string, unknown> & { children?: React.ReactNode }) => React.createElement(name, { ...props, style: undefined, animatedProps: undefined }, children)
  return Tag
}

export default tag('svg')
export const Circle = tag('circle')
export const Defs = tag('defs')
export const Path = tag('path')
export const RadialGradient = tag('radialGradient')
export const Rect = tag('rect')
export const Stop = tag('stop')
