import type { ThemeMessageRule, ThemeSetArgs, ThemeSound } from 'claude-code'

import { makeColors } from './make-colors.js'

// A workshop at night: violet stone, lit by amber candles. Dark alone.
export const { theme, problems } = makeColors({
  label: '奎爾的工坊',
  only: 'dark',
  roles: {
    accent: '#e8a33a',
    danger: '#d9566b',
    success: '#62b58a',
    warning: '#d98a2b',
    pro: '#9b7be0',
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#171028',
        'surface-1': '#1d1531',
        'surface-2': '#241a3b',
        'surface-3': '#2b2045',
        'text-primary': '#f1eaff',
        'text-secondary': '#cfc2ea',
        'text-muted': '#aa9bcb',
      },
    },
  },
})

// A 16-bit RPG dialogue box with stepped corners, dark outer contour, and bright corner rivets.
const pixelBox = (
  edge: `#${string}`,
  highlight: `#${string}`,
  middle: `#${string}`,
): ThemeMessageRule => ({
  color: '#f1eaff',
  backgroundColor: middle,
  fill: {
    vector: {
      viewBox: 24,
      slice: 8,
      paths: [
        { d: 'M4 0H20V2H22V4H24V20H22V22H20V24H4V22H2V20H0V4H2V2H4Z', color: '#140b18' },
        { d: 'M4 1H20V3H22V4H23V20H22V21H20V23H4V21H2V20H1V4H2V3H4Z', color: edge },
        { d: 'M5 3H19V4H21V20H19V21H5V20H3V4H5Z', color: middle },
        { d: 'M5 2H19V3H5ZM3 4H5V5H3ZM19 4H21V5H19Z', color: highlight },
      ],
    },
  },
})

// Quiet square-wave chimes, in the manner of an old game cartridge.
const sound: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'crackle', drone: true, gain: 0.12, filter: { type: 'lowpass', hz: 1800 } },
      { wave: 'brown', drone: true, gain: 0.1, filter: { type: 'lowpass', hz: 300 } },
    ],
  },
  cues: {
    send: { layers: [{ wave: 'square', notes: ['E5', 'B5'], step: 0.06, release: 0.08, gain: 0.12 }] },
    tool: { layers: [{ wave: 'triangle', notes: ['A4', 'E5'], step: 0.05, release: 0.06, gain: 0.09 }] },
    done: {
      layers: [
        { wave: 'square', notes: ['C5', 'E5', 'G5', 'C6'], step: 0.08, release: 0.14, gain: 0.12 },
      ],
    },
    ask: { layers: [{ wave: 'square', notes: ['G4', 'D5'], step: 0.12, release: 0.16, gain: 0.12 }] },
    error: { layers: [{ wave: 'triangle', notes: ['E4', 'C4'], step: 0.14, release: 0.2, gain: 0.16 }] },
  },
}

export const BASE: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: 'workshop', glass: { blur: 10, tint: '#171028', opacity: 0.78 } },
}

export const LOOK: ThemeSetArgs = {
  ...BASE,
  sound,
  style: {
    Heading: { color: '#ffd37a', fontFamily: ['mono'], fontWeight: 'bold' },
    UserMessage: { ...pixelBox('#a8681a', '#e8a33a', '#35235c'), paddingX: 14, paddingY: 10 },
    AssistantMessage: { ...pixelBox('#5b3f8f', '#8968cc', '#1d1531'), paddingX: 16, paddingY: 12 },
    ToolUse: {
      color: '#ffd37a',
      backgroundColor: '#241a3b',
      fontFamily: ['mono'],
      radius: 0,
      paddingX: 8,
    },
  },
}
