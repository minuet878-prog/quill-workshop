import { expect, mock, test } from 'claude-code/testing'

import { problems } from '../hooks/look'
import { SCENES, sceneSvg } from '../hooks/scenes'
import { withBubble, wrapLine } from '../hooks/bubble'
import { CAT_MAX_QUIPS, CAT_QUIPS, FORTUNES, OWL_QUIPS, OWL_WIZARD_QUIPS, QUILL_QUIPS } from '../hooks/spells'
import { spotAt } from '../hooks/spots'
import { register } from '../hooks/register'

const BACKDROP = {
  plugin: 'quill-workshop',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: { scene: 'workshop', plugin: 'quill-workshop', glass: false },
} as const

const BAND = {
  plugin: 'quill-workshop',
  component: 'AbovePrompt',
  requestId: 'band',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

// A drawn scene without Quill's speech bubble, to hold against `sceneSvg`.
const bare = (source: unknown): string =>
  String(source)
    .trim()
    .replace(/<svg [^>]*><g pointer-events="none">.*<\/svg><\/svg>$/s, '</svg>')

const CASES = [
  ['product-loop:idea-potion', 'potion', '魔藥工坊'],
  ['find-ideas:find-ideas', 'find', '探痛術'],
  ['shape-idea', 'shape', '顯形術'],
  ['review-outcome', 'review', '回溯鏡'],
  ['project-story', 'story', '吟遊詩'],
] as const

test('the desktop paints the colors', () => {
  expect(problems.filter(line => line.startsWith("Desktop won't paint")).length).toBe(0)
})

test('the theme is set when a session starts', async ($, on) => {
  let label: string | undefined
  on('theme.set', (_, e) => {
    label = e.colors?.label

    return { value: { isDrawn: true, requestId: 'theme' } }
  })
  on('command.register', () => ({ value: { command: 'workshop' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(label).toBe('奎爾的工坊')
})

for (const [skill, name, title] of CASES) {
  test(`${skill} changes the scene and the band`, async ($, on) => {
    on('skill.prompt', (_, e) => ({ text: e.text }))
    await $.skill.prompt({ skill, text: 'body' })

    const backdrop = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })
    expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(SCENES[name])
    await backdrop.unmount()

    for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
      const band = await $.ui.mount({ ...BAND, surface })
      expect(await band.find({ type: 'Text', text: new RegExp(title) })).toBeDefined()
      await band.unmount()
    }
  })
}

test('another skill leaves the workshop idle, and closing returns to it', async ($, on) => {
  on('skill.prompt', (_, e) => ({ text: e.text }))
  const backdrop = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })

  await $.skill.prompt({ skill: 'commit', text: 'body' })
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(SCENES.idle)

  await $.skill.prompt({ skill: 'idea-potion', text: 'body' })
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(SCENES.potion)

  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await band.press({ key: 'close' })
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(SCENES.idle)
  await band.unmount()
  await backdrop.unmount()
})

test('/workshop says why a theme is not drawn', async ($, on) => {
  on('theme.set', () => ({ value: { isDrawn: false, reason: 'no client' } }))

  const { text } = await $.command.run({
    command: 'workshop',
    args: '',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })
  expect(text).toMatch(/沒有畫出來，原因：no client/)
})

test('/workshop switches scenes manually and toggles the persistent bar', async $ => {
  const backdrop = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })

  const r1 = await $.command.run({
    command: 'workshop',
    args: '魔藥',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })
  expect(r1.text).toMatch(/魔藥工坊/)
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(SCENES.potion)

  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  for (const key of ['pet-cat', 'poke-owl', 'next']) {
    expect(await band.find({ type: 'Button', key })).toBe(undefined)
  }
  await $.command.run({
    command: 'workshop',
    args: '換場景',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(SCENES.find)

  await band.press({ key: 'close' })
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(SCENES.idle)

  const rBar = await $.command.run({
    command: 'workshop',
    args: 'bar',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })
  expect(rBar.text).toMatch(/常駐列/)
  expect(await band.find({ type: 'Text', text: /奎爾的工坊/ })).toBeDefined()

  await band.unmount()
  await backdrop.unmount()
})

test('tool.call animates the workshop while working and flags errors', async ($, on) => {
  let seenDuringTool: unknown
  let shouldError = false
  let readSvg: (() => Promise<unknown>) | undefined

  on('tool.call', async () => {
    if (readSvg !== undefined) {
      seenDuringTool = await readSvg()
    }
    return shouldError ? { result: 'boom', isError: true } : { result: 'ok' }
  })

  const backdrop = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })
  readSvg = async () => bare((await backdrop.find({ type: 'Svg' }))?.props.source)

  await $.tool.call({ tool: 'Read', file_path: 'README.md' })
  expect(seenDuringTool).toBe(sceneSvg('idle', 'working'))
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(SCENES.idle)

  shouldError = true
  await $.tool.call({ tool: 'Bash', command: 'false' })
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(sceneSvg('idle', 'error'))

  await backdrop.unmount()
})

test('petting the black cat and poking the owl trigger animated emotes and quips', async $ => {
  const backdrop = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })

  const rCat = await $.command.run({
    command: 'workshop',
    args: '摸貓',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })
  expect(rCat.text).toMatch(/黑貓/)
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(sceneSvg('idle', 'calm', 'cat'))

  expect(String((await backdrop.find({ type: 'Svg' }))?.props.source)).toMatch(/<text [^>]*>黑貓/)

  await $.command.run({
    command: 'workshop',
    args: 'bar',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })
  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await $.command.run({
    command: 'workshop',
    args: '逗鳥',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(sceneSvg('idle', 'calm', 'owl'))
  expect(String((await backdrop.find({ type: 'Svg' }))?.props.source)).toMatch(/<text [^>]*>貓頭鷹/)
  expect(await band.find({ type: 'Text', text: /貓頭鷹拍著/ })).toBe(undefined)

  await $.command.run({
    command: 'workshop',
    args: '摸貓',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(sceneSvg('idle', 'calm', 'cat'))

  await band.press({ key: 'close' })
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(SCENES.idle)

  await band.unmount()
  await backdrop.unmount()
})

test('intimacy unlocks cat heart rain and wizard-hat owl at 5 interactions', async $ => {
  const backdrop = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })

  for (let i = 0; i < 4; i++) {
    await $.command.run({
      command: 'workshop',
      args: 'cat',
      origin: { kind: 'composer' },
      presentation: { isFullscreen: false, columns: 80 },
    })
  }
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(sceneSvg('idle', 'calm', 'cat'))

  const r5 = await $.command.run({
    command: 'workshop',
    args: 'cat',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })
  expect(r5.text).toMatch(/親密度爆表/)
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(sceneSvg('idle', 'calm', 'cat_max'))

  for (let i = 0; i < 5; i++) {
    await $.command.run({
      command: 'workshop',
      args: 'owl',
      origin: { kind: 'composer' },
      presentation: { isFullscreen: false, columns: 80 },
    })
  }
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(sceneSvg('idle', 'calm', 'owl_wizard'))

  await backdrop.unmount()
})

test('easter egg scenes, blood moon toggle, and developer fortune work', async $ => {
  const backdrop = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })

  for (const [arg, key] of [
    ['coffee', 'coffee'],
    ['party', 'party'],
    ['bug', 'bug'],
  ] as const) {
    const res = await $.command.run({
      command: 'workshop',
      args: arg,
      origin: { kind: 'composer' },
      presentation: { isFullscreen: false, columns: 80 },
    })
    expect(res.text).toMatch(/彩蛋/)
    expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(SCENES[key])
  }

  const bmOn = await $.command.run({
    command: 'workshop',
    args: '血月',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })
  expect(bmOn.text).toMatch(/血月/)
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(sceneSvg('bug', 'calm', 'none', true))

  const fort = await $.command.run({
    command: 'workshop',
    args: '占卜',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })
  expect(fort.text).toMatch(/🔮/)
  expect(bare((await backdrop.find({ type: 'Svg' }))?.props.source)).toBe(sceneSvg('find', 'calm', 'none', true))

  await backdrop.unmount()
})

test('5 consecutive tool calls trigger Overdrive surge', async ($, on) => {
  let lastDuringTool: unknown
  let readSvg: (() => Promise<unknown>) | undefined

  on('tool.call', async () => {
    if (readSvg !== undefined) {
      lastDuringTool = await readSvg()
    }
    return { result: 'ok' }
  })

  const backdrop = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })
  readSvg = async () => bare((await backdrop.find({ type: 'Svg' }))?.props.source)

  for (let i = 0; i < 5; i++) {
    await $.tool.call({ tool: 'Read', file_path: 'README.md' })
  }
  expect(lastDuringTool).toBe(sceneSvg('idle', 'overdrive'))

  await backdrop.unmount()
})

test('a new prompt starts the combo again', async ($, on) => {
  let lastDuringTool: unknown
  let readSvg: (() => Promise<unknown>) | undefined

  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('tool.call', async () => {
    lastDuringTool = await readSvg?.()

    return { result: 'ok' }
  })

  const backdrop = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })
  readSvg = async () => bare((await backdrop.find({ type: 'Svg' }))?.props.source)

  for (let i = 0; i < 6; i++) {
    await $.tool.call({ tool: 'Read', file_path: 'README.md' })
  }
  expect(lastDuringTool).toBe(sceneSvg('idle', 'overdrive'))

  await $.prompt.submit({ text: 'next', wait: false, origin: { kind: 'composer' } })
  await $.tool.call({ tool: 'Read', file_path: 'README.md' })
  expect(lastDuringTool).toBe(sceneSvg('idle', 'working'))

  await backdrop.unmount()
})

test('every scene leaves the desktop room to write it out again', () => {
  for (const scene of Object.keys(SCENES) as (keyof typeof SCENES)[]) {
    for (const mood of ['calm', 'working', 'overdrive', 'error'] as const) {
      for (const emote of ['none', 'cat', 'cat_max', 'owl', 'owl_wizard', 'quill'] as const) {
        expect(sceneSvg(scene, mood, emote, true).length < 110_000).toBe(true)
      }
    }
  }
})

// Where a point of a side panel (160 by 300, 33% of the window, resting on its floor) is drawn.
const onScreen = (side: 'left' | 'right', x: number, y: number, aspect: number) => {
  const scale = Math.min((0.33 * aspect) / 160, 1 / 300)

  return {
    x: side === 'left' ? (x * scale) / aspect : 1 - ((160 - x) * scale) / aspect,
    y: 1 - (300 - y) * scale,
  }
}

test('a click finds each character in windows of many shapes', () => {
  for (const aspect of [1.3, 1.45, 1.6, 1.78, 2, 2.2]) {
    const at = (side: 'left' | 'right', x: number, y: number) => {
      const point = onScreen(side, x, y, aspect)

      return spotAt(point.x, point.y)
    }

    expect(at('left', 85, 152)).toBe('cat')
    expect(at('right', 99, 92)).toBe('owl')
    expect(at('right', 56, 225)).toBe('quill')
    expect(at('right', 56, 270)).toBe('quill')
  }
  expect(spotAt(0.5, 0.5)).toBe(undefined)
  expect(spotAt(0.1, 0.2)).toBe(undefined)
})

// The kit raises no `ui.pointer`, so this hands the hook a click, over a state kept in a Map.
test('clicking a character on the backdrop gets its reaction', async () => {
  const held = new Map<string, unknown>()
  const state = {
    get: async ({ key }: { key: string }) => ({ value: held.get(key), version: held.has(key) ? 1 : 0 }),
    set: async ({ key }: { key: string }, value: unknown) => {
      held.set(key, value)

      return { isSet: true, version: 1 }
    },
  }
  const clock = { after: () => ({ cancel: () => {} }) }
  const hooks = new Map<string, (...args: unknown[]) => unknown>()
  const on = (event: string, ...rest: unknown[]) => {
    hooks.set(event, rest.at(-1) as (...args: unknown[]) => unknown)
  }
  register(on as unknown as Parameters<typeof register>[0], {})

  const click = (x: number, y: number) => hooks.get('ui.pointer')?.({ state, clock }, { x, y }, async () => ({}))

  await click(0.5, 0.2)
  expect(held.size).toBe(0)

  await click(0.18, 0.52)
  expect(held.get('emote')).toBe('cat')
  expect(held.get('catPets')).toBe(1)

  await click(0.87, 0.33)
  expect(held.get('emote')).toBe('owl')
  expect(held.get('owlPets')).toBe(1)

  await click(0.78, 0.85)
  expect(held.get('emote')).toBe('quill')
  expect(String(held.get('quip'))).toMatch(/別戳/)
})

test('Quill raises his staff when he is clicked', () => {
  expect(sceneSvg('idle', 'calm', 'quill') === SCENES.idle).toBe(false)
})

test('a reaction settles by itself, and only each fifth one is the Easter egg', async ($, on) => {
  const clock = mock.clock(on)
  const backdrop = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })
  const source = async () => String((await backdrop.find({ type: 'Svg' }))?.props.source)
  const pet = () =>
    $.command.run({
      command: 'workshop',
      args: 'cat',
      origin: { kind: 'composer' },
      presentation: { isFullscreen: false, columns: 80 },
    })
  const poses: string[] = []
  let before = ''

  for (let i = 1; i <= 10; i++) {
    await pet()
    const now = await source()
    expect(now === before).toBe(false)
    before = now
    poses.push(bare(now) === sceneSvg('idle', 'calm', 'cat_max') ? 'egg' : 'cat')
  }
  expect(poses.join()).toBe('cat,cat,cat,cat,egg,cat,cat,cat,cat,egg')

  // The pose settles first, and the bubble stays a while to be read.
  await clock.advance(2600)
  expect(bare(await source())).toBe(SCENES.idle)
  expect(await source()).toMatch(/<text /)
  await clock.advance(5000)
  expect(await source()).toBe(SCENES.idle)

  await backdrop.unmount()
})

test('every line fits the bubble, with no mark left to open a row', () => {
  const said = [...QUILL_QUIPS, ...CAT_QUIPS, ...CAT_MAX_QUIPS, ...OWL_QUIPS, ...OWL_WIZARD_QUIPS, ...FORTUNES]

  for (const line of said) {
    const rows = wrapLine(line)
    expect(rows.length <= 3).toBe(true)
    expect(rows.some(row => /^[，。！？、：」』）]/.test(row))).toBe(false)
    expect(rows.join('').replace(/\s/g, '')).toBe(line.replace(/\s/g, ''))
  }
  expect(withBubble(SCENES.idle, '')).toBe(SCENES.idle)
  expect(withBubble(SCENES.idle, 'a < b & c')).toMatch(/a &lt; b &amp; c/)
})

test('where dream-loop is loaded, the band waits offstage until its phase is the workshop', async ($, on) => {
  let phase = 'none'
  on('state.get', { plugin: 'dream-loop', key: 'phase' }, () => ({ value: { value: phase, version: 1 } }))
  on('skill.prompt', (_, e) => ({ text: e.text }))
  await $.skill.prompt({ skill: 'shape-idea', text: 'body' })

  for (const [now, isShown] of [['none', false], ['bit', false], ['workshop', true]] as const) {
    phase = now
    const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
    expect((await band.find({ type: 'Text', text: /顯形術/ })) !== undefined).toBe(isShown)
    await band.unmount()
  }
})

test('/workshop knocks while dream-loop keeps the door shut, and only then', async ($, on) => {
  let phase: string | undefined = 'none'
  let knocks = 0
  on('state.get', { plugin: 'dream-loop', key: 'phase' }, () => ({ value: { value: phase, version: 1 } }))
  on('state.set', { plugin: 'quill-workshop', key: 'knocks' }, (_, e, next) => {
    knocks += 1
    return next(e)
  })
  const call = {
    command: 'workshop',
    args: '魔藥',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  } as const

  await $.command.run(call)
  expect(knocks).toBe(1)

  // Open already, or with no dream-loop at all, there is no door to knock on.
  for (const now of ['workshop', undefined]) {
    phase = now
    await $.command.run(call)
  }
  expect(knocks).toBe(1)
})

test('back from a dream, the band gives way to the welcome', async ($, on) => {
  let isBack = true
  on('state.get', { plugin: 'dream-loop', key: 'phase' }, () => ({ value: { value: 'workshop', version: 1 } }))
  on('state.get', { plugin: 'dream-loop', key: 'isBack' }, () => ({ value: { value: isBack, version: 1 } }))
  on('skill.prompt', (_, e) => ({ text: e.text }))
  await $.skill.prompt({ skill: 'shape-idea', text: 'body' })

  for (const now of [true, false]) {
    isBack = now
    const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
    expect((await band.find({ type: 'Text', text: /顯形術/ })) !== undefined).toBe(!now)
    await band.unmount()
  }
})
