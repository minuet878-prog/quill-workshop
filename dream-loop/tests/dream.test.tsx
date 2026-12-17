import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { problems } from '../hooks/look'
import { CLOSE_MS, dreamSvg, OPEN_MS } from '../hooks/scenes'
import { markFor, sessionUrl, sleeperOf, startedIn } from '../hooks/script'

const BAND = {
  plugin: 'dream-loop',
  component: 'AbovePrompt',
  requestId: 'band',
  surface: 'desktop',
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

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

// The engine's side of every call the mod makes; answers the scenes shown, in order.
const stage = (on: On) => {
  const clock = mock.clock(on)
  const kept = new Map<string, unknown>()
  on('store.get', (_, e) => ({ value: kept.get(e.key) }))
  on('store.set', (_, e) => {
    kept.set(e.key, e.value)
    return { value: undefined }
  })
  on('store.delete', (_, e) => {
    kept.delete(e.key)
    return { value: undefined }
  })
  mock.env(on, { CLAUDE_CODE_HOST_SESSION_ID: 'local_home' })
  const scenes: string[] = []
  const prompts: string[] = []
  on('theme.set', (_, e) => {
    const scene = e.backdrop?.scene
    if (scene !== undefined) scenes.push(scene)
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('theme.clear', () => {
    scenes.push('none')
    return { value: { isDrawn: false, reason: 'cleared' } }
  })
  on('command.register', () => ({ value: { command: 'dream' } }))
  on('tool.register', () => ({ value: { tool: 'mcp__dream-loop__fall_asleep' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('skill.prompt', (_, e) => ({ text: e.text }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('prompt.submit', (_, e) => {
    if (app.drop !== undefined) return { drop: app.drop }
    prompts.push(e.text)
    return { text: e.text }
  })
  const shown: string[] = []
  // As the app does while the cursor is in the message box.
  const app = { isRefusing: false, drop: undefined as string | undefined, platform: 'macos' as 'macos' | 'windows', exitCode: 0 }
  on('mcp.call', (_, e) => {
    shown.push(String(e.args.session_id))
    return { value: { content: [], isError: app.isRefusing } }
  })
  on('tool.call', { tool: 'mcp__ccd_session__start_session' }, () => ({
    result: 'Started session "夢" (session_id: local_dream, name: dream).',
    text: 'Started session "夢" (session_id: local_dream, name: dream).',
  }))
  const opened: string[][] = []
  on('session.info', () => ({ value: { platform: app.platform } }) as never)
  on('ui.log', () => ({ value: undefined }))
  on('process.run', (_, e) => {
    opened.push([...e.argv])
    return { value: { exitCode: app.exitCode, stdout: '', stderr: '' } }
  })
  return { clock, kept, scenes, prompts, shown, opened, app }
}

test('the desktop paints every look', () => {
  for (const lines of Object.values(problems)) {
    expect(lines.filter(line => line.startsWith("Desktop won't paint")).length).toBe(0)
  }
})

test('every scene fits, with the largest workshop behind it', () => {
  const behind = `<svg>${' '.repeat(109_000)}</svg>`
  for (const scene of ['closing', 'asleep', 'booting', 'bit', 'waking', 'dawn', 'opening'] as const) {
    expect(dreamSvg(scene, behind).length < 131_072).toBe(true)
  }
})

test('the mark survives a brief around it', () => {
  expect(sleeperOf(`前言\n${markFor('local_a-1')}\n內容`)).toBe('local_a-1')
  expect(sleeperOf('沒有記號')).toBe(undefined)
})

test('only a session id becomes a link', () => {
  expect(sessionUrl('local_a-1')).toBe('claude://code/continue?session=local_a-1')
  expect(sessionUrl('local_a&x=1')).toBe(undefined)
  expect(sessionUrl('last')).toBe(undefined)
  expect(sessionUrl('')).toBe(undefined)
})

test('a plain session is left alone', async ($, on) => {
  const { scenes } = stage(on)
  await $.session.start(START)
  const { text } = await $.skill.prompt({ skill: 'mattpocock-skills:grill-me', text: 'body' })
  expect(text).toBe('body')
  expect(scenes.length).toBe(0)
})

test('find-ideas leads to shape-idea and leaves code to the dream', async ($, on) => {
  stage(on)
  await $.session.start(START)
  const { text } = await $.skill.prompt({ skill: 'product-loop:find-ideas', text: 'body' })
  expect(text).toMatch(/^body\n/)
  expect(text).toMatch(/開工.*shape-idea/)
  expect(text).toMatch(/留給夢境當第一件事/)
  // Only shape-idea closes the eyes.
  expect(text).not.toMatch(/fall_asleep/)

  const other = await $.skill.prompt({ skill: 'product-loop:idea-potion', text: 'body' })
  expect(other.text).toBe('body')
})

test('a development skill in the workshop closes the eyes and hands over', async ($, on) => {
  const { clock, scenes } = stage(on)
  await $.session.start(START)
  const shaped = await $.skill.prompt({ skill: 'product-loop:shape-idea', text: 'body' })
  expect(shaped.text).toMatch(/fall_asleep/)

  // How to build it is asked in the dream, so shape-idea only notes those questions down.
  expect(shaped.text).toMatch(/留給夢境的問題/)
  expect(shaped.text).toMatch(/ui-feel/)

  // Grilling by itself leaves the workshop as it is.
  expect((await $.skill.prompt({ skill: 'mattpocock-skills:grilling', text: 'ask' })).text).toBe('ask')

  const { text } = await $.skill.prompt({
    skill: 'mattpocock-skills:grill-me',
    text: 'body\n\nARGUMENTS: 記帳 App',
  })
  expect(text).toMatch(/\[dream-loop from=local_home\]/)
  expect(text).toMatch(/記帳 App/)
  expect(text).toMatch(/不要呼叫 `mcp__ccd_window__open_session_in`/)
  expect(text).toMatch(/留給夢境的問題/)
  expect(text).toMatch(/ui-tryout.*ui-trim/)
  expect(scenes.at(-1)).toBe('closing')
  await clock.advance(CLOSE_MS + 10)
  expect(scenes.at(-1)).toBe('asleep')
})

test('the new session boots into the bit world, and a retro wakes it', async ($, on) => {
  const { clock, kept, scenes } = stage(on)
  await $.session.start(START)
  await $.prompt.submit({ text: `${markFor('local_workshop')}\n做一個記帳 App`, wait: false, origin: { kind: 'composer' } } as never)
  expect(scenes.at(-1)).toBe('booting')
  await clock.advance(4000)
  expect(scenes.at(-1)).toBe('bit')

  const retro = await $.skill.prompt({ skill: 'mattpocock-skills:retro', text: 'body' })
  expect(retro.text).toMatch(/\[回到工坊\]\(#local_workshop\)/)
  const turn = { answer: 'ok', durationMs: 1, isAborted: false, turnId: 't', reason: 'answer' } as const
  await $.turn.complete({ ...turn, agentId: 'helper' })
  expect(scenes.at(-1)).toBe('bit')
  await $.turn.complete(turn)
  expect(scenes.at(-1)).toBe('waking')
  expect(kept.get('wake:local_workshop')).toBeDefined()
  await clock.advance(9000)
  expect(scenes.at(-1)).toBe('dawn')
})

test('at dawn a button goes back to the workshop', async ($, on) => {
  const { clock, prompts, scenes, opened, app } = stage(on)
  const toasts: string[] = []
  on('ui.toast', (_, e) => {
    toasts.push(e.text)
    return { value: undefined }
  })
  await $.session.start(START)
  await $.prompt.submit({ text: `${markFor('local_workshop')}\n做事`, wait: false, origin: { kind: 'composer' } } as never)
  await clock.advance(4000)
  const bit = await $.ui.mount(BAND)
  await bit.press({ key: 'wake' })
  await bit.unmount()
  await clock.advance(OPEN_MS + 10)
  expect(scenes.at(-1)).toBe('dawn')

  const band = await $.ui.mount(BAND)
  const before = prompts.length
  await band.press({ key: 'home' })
  expect(opened).toEqual([['/usr/bin/open', 'claude://code/continue?session=local_workshop']])
  expect(prompts.length).toBe(before)

  // Where the app's link cannot be opened, Claude is asked for one to press.
  app.exitCode = 1
  await band.press({ key: 'home' })
  expect(prompts.at(-1)).toMatch(/\[回到工坊\]\(#local_workshop\)/)
  expect(toasts.length).toBe(0)
  app.platform = 'windows'
  await band.press({ key: 'home' })
  expect(opened.length).toBe(2)
  expect(prompts.length).toBe(before + 2)

  app.drop = '測試拒絕'
  await band.press({ key: 'home' })
  expect(toasts.at(-1)).toMatch(/側邊欄.*測試拒絕/)
  await band.unmount()
})

test('the workshop wakes on word from the other session and offers what comes next', async ($, on) => {
  const { clock, kept, scenes, prompts } = stage(on)
  await $.session.start(START)
  await $.skill.prompt({ skill: 'shape-idea', text: 'body' })
  await $.skill.prompt({ skill: 'grill-with-docs', text: 'body' })
  await clock.advance(CLOSE_MS + 3000)
  expect(scenes.at(-1)).toBe('asleep')

  kept.set('wake:local_home', { id: 'local_dev', title: '' })
  await clock.advance(2100)
  expect(scenes.at(-1)).toBe('opening')
  await clock.advance(9000)

  const band = await $.ui.mount(BAND)
  expect(await band.find({ type: 'Text', text: /歡迎回到工坊/ })).toBeDefined()
  await band.press({ key: 'review' })
  expect(prompts.at(-1)).toMatch(/review-outcome/)
  expect(prompts.at(-1)).toMatch(/local_dev/)
  await band.unmount()
})

const OPEN = { tool: 'mcp__ccd_session__start_session', title: '夢', prompt: `${markFor('local_home')}\n做事` } as const
const SLEEP = { command: 'dream', args: '入睡' } as const

test('the answer of start_session names the session', () => {
  expect(startedIn('Started session "a" (session_id: local_6e3a-1, name: b).')).toBe('local_6e3a-1')
  expect(startedIn('refused')).toBe(undefined)
})

test('the screen follows the dream once the eyes are closed', async ($, on) => {
  const { clock, prompts, shown } = stage(on)
  await $.session.start(START)
  await $.command.run(SLEEP as never)
  await clock.advance(250)
  expect(prompts.length).toBe(1)
  await $.tool.call(OPEN as never)
  expect(shown.length).toBe(0)
  await clock.advance(CLOSE_MS + 10)
  expect(shown).toEqual(['local_dream'])
})

test('where the app refuses, a button leads there', async ($, on) => {
  const { clock, shown, app } = stage(on)
  app.isRefusing = true
  await $.session.start(START)
  await $.command.run(SLEEP as never)
  await clock.advance(CLOSE_MS + 10)
  expect(shown.length).toBe(0)
  await $.tool.call(OPEN as never)
  await clock.advance(10)
  expect(shown.length).toBe(1)

  app.isRefusing = false
  const band = await $.ui.mount(BAND)
  await band.press({ key: 'follow' })
  expect(shown).toEqual(['local_dream', 'local_dream'])
  await band.unmount()
})

test('another session started meanwhile is not the dream', async ($, on) => {
  const { clock, shown } = stage(on)
  await $.session.start(START)
  await $.command.run(SLEEP as never)
  await $.tool.call({ ...OPEN, prompt: '別的事' } as never)
  await clock.advance(CLOSE_MS + 10)
  expect(shown.length).toBe(0)
})

test('a hand-over that does not enter wakes the workshop again', async ($, on) => {
  const { clock, scenes, app } = stage(on)
  const toasts: string[] = []
  on('ui.toast', (_, e) => {
    toasts.push(e.text)
    return { value: undefined }
  })
  app.drop = '測試拒絕'
  await $.session.start(START)
  await $.command.run(SLEEP as never)
  await clock.advance(250)
  expect(toasts.at(-1)).toMatch(/交接沒有送出.*測試拒絕/)
  expect(scenes.at(-1)).toBe('opening')
  // The closing passage was cancelled, so nothing puts it back to sleep.
  await clock.advance(CLOSE_MS + OPEN_MS)
  expect(scenes.includes('asleep')).toBe(false)
})

test('falling asleep and waking take four seconds', () => {
  expect(CLOSE_MS).toBe(4000)
  expect(OPEN_MS).toBe(4000)
})

test('the eyelids close over the scene the workshop hands over', async ($, on) => {
  stage(on)
  on('state.get', { plugin: 'quill-workshop', key: 'drawing' } as never, () => ({ value: { value: '<g id="cauldron"/>', version: 1 } }) as never)
  await $.session.start(START)
  const backdrop = await $.ui.mount({
    plugin: 'dream-loop',
    component: 'Backdrop',
    requestId: 'backdrop',
    surface: 'desktop',
    props: { plugin: 'dream-loop', scene: 'closing' },
  } as never)
  expect(JSON.stringify(await backdrop.find({ type: 'Svg' }))).toMatch(/cauldron/)
  await backdrop.unmount()
})
