export type Spot = 'cat' | 'owl' | 'quill'

type Zone = { spot: Spot; x: readonly [number, number]; y: readonly [number, number] }

// A click comes as a share of the window, whose size a mod is never told, and the art keeps
// its shape as the window changes. So each zone is roomy enough for windows from 1.3 to 2.2
// times as wide as they are tall. tests/workshop.test.tsx holds where each one is drawn.
const ZONES: readonly Zone[] = [
  { spot: 'cat', x: [0.1, 0.25], y: [0.42, 0.64] },
  { spot: 'owl', x: [0.81, 0.96], y: [0.25, 0.48] },
  { spot: 'quill', x: [0.68, 0.89], y: [0.72, 1] },
]

/** Who stands where the person clicked on the backdrop, if anyone does. */
export const spotAt = (x: number, y: number): Spot | undefined =>
  ZONES.find(zone => x >= zone.x[0] && x < zone.x[1] && y >= zone.y[0] && y < zone.y[1])?.spot
