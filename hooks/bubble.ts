// Quill's speech bubble: pixel parchment over his hat, inside the right panel's own grid.
const PANEL = '<svg x="67%" y="0" width="33%" height="100%" viewBox="0 0 160 300" preserveAspectRatio="xMaxYMax meet">'
const LEFT = 40
const RIGHT = 158
const BOTTOM = 192
const FONT = 6.4
const LINE = 8.6
const PADDING = 5
const MAX_EM = (RIGHT - LEFT - PADDING * 2) / FONT

// What may not open a line: it stays with the word before it.
const CLOSERS = new Set('，。！？、；：」』）…—.,!?;:)')

const widthOf = (text: string): number => {
  let em = 0

  for (const char of text) {
    const code = char.codePointAt(0) ?? 0
    em += code < 0x2000 ? 0.56 : code > 0xffff ? 1.3 : 1
  }

  return em
}

/** Breaks a line of Chinese, Latin words kept whole, to the bubble's width. */
export const wrapLine = (text: string): string[] => {
  const words: string[] = []

  for (const part of text.match(/[!-~]+|\s+|./gu) ?? []) {
    const last = words.length - 1

    if (last >= 0 && CLOSERS.has(part)) {
      words[last] += part
    } else if (last >= 0 && /[「『（]$/.test(words[last] ?? '')) {
      words[last] += part
    } else {
      words.push(part)
    }
  }
  const lines: string[] = []
  let line = ''

  for (const word of words) {
    if (line !== '' && widthOf(line + word) > MAX_EM) {
      lines.push(line.trim())
      line = word.trimStart()
    } else {
      line += word
    }
  }

  return line.trim() === '' ? lines : [...lines, line.trim()]
}

const escaped = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const rect = (x: number, y: number, width: number, height: number, fill: string): string =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`

/** The scene with Quill saying `line`, or as it was when he has nothing to say. */
export const withBubble = (scene: string, line: string): string => {
  const lines = wrapLine(line)

  if (lines.length === 0) {
    return scene
  }
  const height = Math.ceil(lines.length * LINE + PADDING * 2 - 2)
  const top = BOTTOM - height
  const width = RIGHT - LEFT
  const edge = '#4a2b20'
  const paper = '#f2dec0'
  const box =
    rect(LEFT + 2, top, width - 4, height, edge) +
    rect(LEFT, top + 2, width, height - 4, edge) +
    rect(LEFT + 1, top + 1, width - 2, height - 2, edge) +
    rect(LEFT + 2, top + 2, width - 4, height - 4, paper) +
    rect(LEFT + 2, BOTTOM - 4, width - 4, 2, '#d9be9a')
  // The tail steps down to the tip of his hat.
  const tail =
    rect(60, BOTTOM - 2, 12, 4, edge) +
    rect(60, BOTTOM + 2, 9, 3, edge) +
    rect(60, BOTTOM + 5, 6, 3, edge) +
    rect(60, BOTTOM + 8, 3, 3, edge) +
    rect(62, BOTTOM - 2, 8, 3, '#d9be9a') +
    rect(62, BOTTOM + 1, 5, 3, '#d9be9a') +
    rect(62, BOTTOM + 4, 2, 2, '#d9be9a')
  const words = lines
    .map(
      (text, index) =>
        `<text x="${LEFT + PADDING}" y="${(top + PADDING + FONT * 0.82 + index * LINE).toFixed(1)}">${escaped(text)}</text>`,
    )
    .join('')

  return (
    scene.slice(0, scene.lastIndexOf('</svg>')) +
    PANEL +
    '<g pointer-events="none">' +
    box +
    tail +
    `<g fill="#2e1a3a" font-family="PingFang TC, Microsoft JhengHei, Noto Sans TC, sans-serif" font-weight="600" font-size="${FONT}">${words}</g>` +
    '</g></svg></svg>'
  )
}
