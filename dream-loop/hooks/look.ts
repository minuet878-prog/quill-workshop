import type { ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

const night = makeColors({
  label: '闔上眼睛',
  only: 'dark',
  roles: { accent: '#8a7fb0', danger: '#d9566b', success: '#62b58a', warning: '#c98a3b', pro: '#8f7fc0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#000000',
        'surface-1': '#050408',
        'surface-2': '#0a080f',
        'surface-3': '#100d17',
        'text-primary': '#b9b2c9',
        'text-secondary': '#9a93ab',
        'text-muted': '#857e96',
      },
    },
  },
})

// Black and white, and only meaning keeps a trace of color.
const bit = makeColors({
  label: '位元世界',
  only: 'dark',
  roles: { accent: '#d9d9d9', danger: '#e58a8a', success: '#a9d3b2', warning: '#dcc48f', pro: '#c9c9c9' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#000000',
        'surface-1': '#0a0a0a',
        'surface-2': '#111111',
        'surface-3': '#191919',
        'text-primary': '#ffffff',
        'text-secondary': '#d0d0d0',
        'text-muted': '#a3a3a3',
      },
    },
  },
})

const dawn = makeColors({
  label: '天亮了',
  only: 'light',
  roles: { accent: '#b5651d', danger: '#b3392f', success: '#4e7d3a', warning: '#a86f14', pro: '#6b4fa0' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#fbf1dc',
        'surface-1': '#fdf6e6',
        'surface-2': '#fffbf1',
        'surface-3': '#fffbf1',
        'text-primary': '#2e2418',
        'text-secondary': '#57482f',
        'text-muted': '#6b5a3e',
      },
    },
  },
})

export const problems = { night: night.problems, bit: bit.problems, dawn: dawn.problems }

export const NIGHT: ThemeSetArgs = {
  colors: night.theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: 'asleep', glass: { blur: 0, tint: '#000000', opacity: 0.6 } },
}

// A box of one-pixel steps, as an early desktop drew its windows.
const chip = (edge: `#${string}`, face: `#${string}`, ink: `#${string}`): ThemeMessageRule => ({
  color: ink,
  backgroundColor: face,
  fill: {
    vector: {
      viewBox: 24,
      slice: 8,
      paths: [
        { d: 'M4 0H20V2H22V4H24V20H22V22H20V24H4V22H2V20H0V4H2V2H4Z', color: edge },
        { d: 'M4 2H20V4H22V20H20V22H4V20H2V4H4Z', color: face },
      ],
    },
  },
})

export const BIT_BASE: ThemeSetArgs = {
  colors: bit.theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: 'bit', glass: { blur: 2, tint: '#000000', opacity: 0.8 } },
}

export const BIT: ThemeSetArgs = {
  ...BIT_BASE,
  sound: {
    ambience: {
      layers: [{ wave: 'brown', drone: true, gain: 0.09, filter: { type: 'lowpass', hz: 220 } }],
    },
    cues: {
      send: { layers: [{ wave: 'square', notes: ['C6'], step: 0.05, release: 0.05, gain: 0.09 }] },
      tool: { layers: [{ wave: 'square', notes: ['C5'], step: 0.04, release: 0.03, gain: 0.06 }] },
      done: { layers: [{ wave: 'square', notes: ['G5', 'C6'], step: 0.07, release: 0.1, gain: 0.1 }] },
      error: { layers: [{ wave: 'square', notes: ['C4', 'G3'], step: 0.12, release: 0.16, gain: 0.1 }] },
    },
  },
  style: {
    Text: { fontFamily: ['mono'] },
    Heading: { color: '#ffffff', fontFamily: ['mono'], fontWeight: 'bold', letterSpacing: 1 },
    UserMessage: { ...chip('#000000', '#ffffff', '#000000'), paddingX: 14, paddingY: 10 },
    AssistantMessage: { ...chip('#ffffff', '#000000', '#ffffff'), paddingX: 16, paddingY: 12 },
    ToolUse: { color: '#d0d0d0', backgroundColor: '#0a0a0a', fontFamily: ['mono'], radius: 0, paddingX: 8 },
  },
}

export const DAWN: ThemeSetArgs = {
  colors: dawn.theme,
  overrideColorScheme: 'light',
  backdrop: { scene: 'dawn', glass: { blur: 8, tint: '#fffbf1', opacity: 0.72 } },
}
