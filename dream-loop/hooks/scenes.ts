import { BIT_ART, BIT_CSS, DAWN_ART, DAWN_CSS } from './art'

export type DreamScene = 'closing' | 'asleep' | 'booting' | 'bit' | 'waking' | 'dawn' | 'opening'

// How long each passage runs. The CSS below is written from the same numbers.
export const CLOSE_MS = 4000
export const BOOT_MS = 3200
export const OPEN_MS = 4000

// Both lids follow one curve, so they meet with no gap, and their edges fall off in steps.
const UPPER =
  `<path opacity=".25" d="M-20 -420V182Q240 246 500 182V-420z"/><path opacity=".45" d="M-20 -420V174Q240 238 500 174V-420z"/>` +
  `<path opacity=".7" d="M-20 -420V167Q240 231 500 167V-420z"/><path d="M-20 -420V160Q240 224 500 160V-420z"/>`
const LOWER =
  `<path opacity=".25" d="M-20 720V134Q240 198 500 134V720z"/><path opacity=".45" d="M-20 720V142Q240 206 500 142V720z"/>` +
  `<path opacity=".7" d="M-20 720V149Q240 213 500 149V720z"/><path d="M-20 720V156Q240 220 500 156V720z"/>`

// Each stop is when, and how far open: 0 is shut and 1 is wide.
type Stop = readonly [at: number, open: number]

// Heavy: each blink falls slowly, holds longer, and opens less than the one before.
const CLOSING: readonly Stop[] = [
  [0, 1], [18, 0.4], [26, 0.46], [44, 0], [52, 0], [68, 0.3], [75, 0.26], [100, 0],
]
// Light: a sliver, a blink against the brightness, then wide.
const OPENING: readonly Stop[] = [[0, 0], [8, 0], [28, 0.18], [42, 0], [50, 0], [100, 1]]

const frames = (name: string, stops: readonly Stop[], reach: number): string =>
  `@keyframes ${name}{${stops.map(([at, open]) => `${at}%{transform:translateY(${Math.round(open * reach)}px)}`).join('')}}`

const lids = (stops: readonly Stop[], ms: number, isOpenAtRest: boolean): string => {
  const rest = (reach: number) => (isOpenAtRest ? ` transform="translate(0 ${reach})"` : '')

  return (
    `<style>${frames('lidu', stops, -260)}${frames('lidl', stops, 210)}` +
    `.lu{animation:lidu ${ms}ms ease-in-out both}.ll{animation:lidl ${ms}ms ease-in-out both}</style>` +
    `<svg width="100%" height="100%" viewBox="0 0 480 300" preserveAspectRatio="none">` +
    `<g class="lu"${rest(-260)}>${UPPER}</g><g class="ll"${rest(210)}>${LOWER}</g></svg>`
  )
}

const wrap = (body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" shape-rendering="crispEdges">${body}</svg>`

const DUSK =
  '<defs><linearGradient id="dk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2045"/><stop offset="1" stop-color="#171028"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#dk)"/>'
const BLACK = '<rect width="100%" height="100%" fill="#000"/>'

// Warm light that fills the opening, then thins until what is behind it shows.
const GLOW =
  `<style>@keyframes glw{0%,45%{opacity:1}100%{opacity:0}}.gw{opacity:0;animation:glw ${OPEN_MS}ms ease-in both}</style>` +
  '<defs><radialGradient id="gl" cx=".5" cy=".52" r=".75"><stop offset="0" stop-color="#fffdf2"/><stop offset=".5" stop-color="#ffeebf"/><stop offset="1" stop-color="#f3bd72"/></radialGradient></defs>' +
  '<rect class="gw" width="100%" height="100%" fill="url(#gl)"/>'

const BIT = `<style>${BIT_CSS}</style><g fill="#fff">${BIT_ART}</g>`
const DAWN = `<style>${DAWN_CSS}</style>${DAWN_ART}`

// A picture tube coming on: a line draws itself, then the dark parts from it.
// Both halves rest parted, for a person who asked for no motion.
const TUBE =
  `<style>.bu{animation:dlu ${BOOT_MS - 1100}ms steps(38) 1100ms both}.bd{animation:dld ${BOOT_MS - 1100}ms steps(38) 1100ms both}.bl{opacity:0;transform-origin:240px 150px;animation:dlw 1600ms steps(24) both}</style>` +
  '<svg width="100%" height="100%" viewBox="0 0 480 300" preserveAspectRatio="none"><g transform="translate(0 -152)"><path class="bu" d="M0 -10h480v160h-480z"/></g>' +
  '<g transform="translate(0 152)"><path class="bd" d="M0 150h480v160h-480z"/></g><path class="bl" fill="#fff" d="M0 149h480v2h-480z"/></svg>'

/** The markup of a scene. `behind` is the last drawing of the workshop, where one was seen. */
export const dreamSvg = (scene: DreamScene, behind?: string): string => {
  switch (scene) {
    case 'closing':
      return wrap((behind ?? DUSK) + lids(CLOSING, CLOSE_MS, false))
    case 'asleep':
      return wrap(BLACK)
    case 'booting':
      return wrap(BIT + TUBE)
    case 'bit':
      return wrap(BIT)
    case 'waking':
      return wrap(DAWN + GLOW + lids(OPENING, OPEN_MS, true))
    case 'dawn':
      return wrap(DAWN)
    case 'opening':
      return wrap((behind ?? DUSK) + GLOW + lids(OPENING, OPEN_MS, true))
  }
}
