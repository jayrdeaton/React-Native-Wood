import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { type SharedValue, useAnimatedProps } from 'react-native-reanimated'
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg'

import { type Glow, type MarbleLook, marbleLook, stopOf } from './look'
import { REST, ribbonPath, type Turn } from './roll'

// Room round the marble for its shadow, in radii.
const REACH = 1.7

const AnimatedPath = Animated.createAnimatedComponent(Path)

function GlowFill({ id, glow }: { id: string; glow: Glow }) {
  return (
    <RadialGradient id={id} gradientUnits='userSpaceOnUse' cx={glow.x} cy={glow.y} r={glow.r}>
      {glow.colors.map((color, i) => (
        <Stop key={i} offset={glow.stops[i]} {...stopOf(color)} />
      ))}
    </RadialGradient>
  )
}

function RollingRibbon({ look, turn }: { look: MarbleLook['ribbon']; turn: SharedValue<Turn> }) {
  const near = useAnimatedProps(() => ({ d: ribbonPath(turn.value, 1) }))
  const far = useAnimatedProps(() => ({ d: ribbonPath(turn.value, -1) }))
  return (
    <>
      <AnimatedPath d={REST_FAR} animatedProps={far} fill={look.color} opacity={look.behind} />
      <AnimatedPath d={REST_NEAR} animatedProps={near} fill={look.color} opacity={look.opacity} />
    </>
  )
}

const REST_NEAR = ribbonPath(REST, 1)
const REST_FAR = ribbonPath(REST, -1)

// The glass marble (look.ts) for screens that don't draw with Skia: Home's wordmark and How to Play. It takes up its
// own `size`, the shadow falling outside it. `turn` is how far a rolling one has rolled; without it the marble is still.
export function Marble({ size, color, turn }: { size: number; color: string; turn?: SharedValue<Turn> }) {
  const look = marbleLook(color)
  // Gradients are found by id, page-wide on the web, so each marble names its own.
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const box = { left: (size * (1 - REACH)) / 2, top: (size * (1 - REACH)) / 2, width: size * REACH, height: size * REACH }
  return (
    <View style={{ width: size, height: size }} pointerEvents='none'>
      <Svg width={box.width} height={box.height} viewBox={`${-REACH} ${-REACH} ${REACH * 2} ${REACH * 2}`} style={[styles.layer, box]}>
        <Defs>
          <GlowFill id={`${id}shadow`} glow={look.shadow} />
          <GlowFill id={`${id}body`} glow={look.body} />
          <GlowFill id={`${id}curve`} glow={look.curve} />
          <GlowFill id={`${id}bounce`} glow={look.bounce} />
          <GlowFill id={`${id}shine`} glow={look.shine} />
        </Defs>
        <Circle cx={look.shadow.x} cy={look.shadow.y} r={look.shadow.r} fill={`url(#${id}shadow)`} />
        <Circle r={1} fill={`url(#${id}body)`} />
        {turn ? (
          <RollingRibbon look={look.ribbon} turn={turn} />
        ) : (
          <>
            <Path d={REST_FAR} fill={look.ribbon.color} opacity={look.ribbon.behind} />
            <Path d={REST_NEAR} fill={look.ribbon.color} opacity={look.ribbon.opacity} />
          </>
        )}
        <Circle r={1} fill={`url(#${id}curve)`} />
        <Circle cx={look.bounce.x} cy={look.bounce.y} r={look.bounce.r} fill={`url(#${id}bounce)`} />
        <Circle r={look.rim.r} fill='none' stroke={look.rim.color} strokeWidth={look.rim.width} />
        <Circle cx={look.shine.x} cy={look.shine.y} r={look.shine.r} fill={`url(#${id}shine)`} />
      </Svg>
    </View>
  )
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute'
  }
})
