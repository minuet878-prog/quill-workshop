import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import type { Partner, Phase } from '../types'
import { BIT, BIT_BASE, DAWN, NIGHT, problems } from './look'
import { BOOT_MS, CLOSE_MS, dreamSvg, OPEN_MS } from './scenes'
import type { DreamScene } from './scenes'
import {
  handoff,
  homePrompt,
  isDevelopment,
  isGrilling,
  isProductLoop,
  isRetro,
  markFor,
  retroNote,
  reviewPrompt,
  sessionUrl,
  startedIn,
  sleeperOf,
  workshopNote,
} from './script'

const phaseAtom = atom({ plugin: 'dream-loop', key: 'phase' } as const, 'none' as Phase)
const partnerAtom = atom({ plugin: 'dream-loop', key: 'partner' } as const, { id: '', title: '' } as Partner)
const isBack = atom({ plugin: 'dream-loop', key: 'isBack' } as const, false)

const WORKSHOP = 'quill-workshop'
const POLL_MS = 2000
// How long the preview rests in each world.
const PREVIEW_STAY_MS = 7000

const SCENES: readonly DreamScene[] = ['closing', 'asleep', 'booting', 'bit', 'waking', 'dawn', 'opening']

// Where a passage ends, for a session that stops in the middle of one.
const SETTLED: Partial<Record<Phase, Phase>> = {
  closing: 'asleep',
  booting: 'bit',
  waking: 'dawn',
  opening: 'workshop',
}

const PHASE_LABEL: Record<Phase, string> = {
  none: '一般畫面',
  workshop: '奎爾的工坊',
  closing: '正在闔眼',
  asleep: '入睡中',
  opening: '正在睜眼',
  booting: '正在進入位元世界',
  bit: '位元世界',
  waking: '正在醒來',
  dawn: '天亮了',
}

const wakeKey = (id: string): string => `wake:${id}`

// The phase as this copy last set it: a theme is judged by it in the middle of a write.
let current: Phase = 'none'
// Each passage takes a number, so a later one cancels what an earlier one had planned.
let passage = 0
let workshopLook: ThemeSetArgs | undefined
let isRetroTurn = false
let poll: { cancel: () => void } | undefined

// The workshop's scene, as it hands it over when the eyes begin to close or open.
const workshopArt = async ($: EngineInterface): Promise<string | undefined> => {
  const { value } = (await $.state.get({ plugin: 'quill-workshop', key: 'drawing' } as never)) as { value?: unknown }

  return typeof value === 'string' && value !== '' && value.length < 110_000 ? value : undefined
}

// The app's own id for the session, which a restart of the engine keeps.
const home = async ($: EngineInterface): Promise<string> =>
  (await $.env.get('CLAUDE_CODE_HOST_SESSION_ID')) ?? (await $.session.id())

const setPhase = async ($: EngineInterface, phase: Phase): Promise<void> => {
  current = phase
  await $.state.set({ plugin: 'dream-loop', key: 'phase' }, phase, { lasts: 'transcript' })
}

const setPartner = async ($: EngineInterface, partner: Partner): Promise<void> => {
  await $.state.set({ plugin: 'dream-loop', key: 'partner' }, partner, { lasts: 'transcript' })
}

const paint = async ($: EngineInterface, phase: Phase): Promise<void> => {
  const over = (look: ThemeSetArgs, scene: DreamScene, tint: string, opacity: number): ThemeSetArgs => ({
    ...look,
    backdrop: { scene, glass: { blur: 0, tint, opacity } },
  })

  switch (phase) {
    case 'none':
      // Called only where this mod's own look stands.
      await $.theme.clear()
      break
    case 'workshop':
      // The workshop hears the phase and sets its own look, where it is loaded.
      if (workshopLook === undefined) {
        await $.theme.clear()
      }
      break
    case 'closing':
      await $.theme.set(over(workshopLook ?? NIGHT, 'closing', '#000000', 0.3))
      break
    case 'asleep':
      await $.theme.set(NIGHT)
      break
    case 'opening':
      await $.theme.set(over(workshopLook ?? NIGHT, 'opening', '#171028', 0.35))
      break
    case 'booting':
    case 'bit': {
      const backdrop = phase === 'bit' ? BIT.backdrop : { scene: 'booting', glass: { blur: 0, tint: '#000000', opacity: 0.6 } }
      try {
        await $.theme.set({ ...BIT, backdrop })
      } catch (error) {
        // A build that takes no `sound` or `style` still gets the colors and scene.
        $.ui.log(String(error))
        await $.theme.set({ ...BIT_BASE, backdrop })
      }
      break
    }
    case 'waking':
      await $.theme.set(over(DAWN, 'waking', '#fffbf1', 0.45))
      break
    case 'dawn':
      await $.theme.set(DAWN)
      break
  }
}

const enter = async ($: EngineInterface, phase: Phase): Promise<void> => {
  await setPhase($, phase)
  await paint($, phase)
}

/** Plays the scenes in turn, unless another passage begins first. */
const play = async (
  $: EngineInterface,
  steps: readonly (readonly [phase: Phase, ms: number])[],
  last: Phase,
  then?: () => Promise<void>,
): Promise<void> => {
  passage += 1
  const mine = passage

  const step = async (index: number): Promise<void> => {
    if (mine !== passage) {
      return
    }
    const now = steps[index]
    if (now === undefined) {
      await enter($, last)
      await then?.()
      return
    }
    await enter($, now[0])
    $.clock.after(now[1], () => void step(index + 1).catch(error => $.ui.log(String(error))))
  }

  await step(0)
}

const wakeHere = async ($: EngineInterface, partner: Partner | undefined): Promise<void> => {
  poll?.cancel()
  poll = undefined
  if (partner !== undefined) {
    await setPartner($, partner)
  }
  await play($, [['opening', OPEN_MS]], 'workshop', async () => {
    await update($, isBack, () => true)
  })
}

// Asleep, this session watches for the other one to wake it.
const watch = ($: EngineInterface): void => {
  poll?.cancel()
  const look = async (): Promise<void> => {
    if (current !== 'asleep') {
      return
    }
    const key = wakeKey(await home($))
    const word = await $.store.get(key)
    if (word === undefined) {
      return
    }
    await $.store.delete(key)
    const { id = '', title = '' } = (word ?? {}) as Partial<Partner>
    await wakeHere($, { id: String(id), title: String(title) })
  }
  poll = $.clock.every(POLL_MS, () => void look().catch(error => $.ui.log(String(error))))
}

/** Shows the session the dream goes on in. The app refuses while the person's cursor is in a text field. */
const followDream = async ($: EngineInterface): Promise<boolean> => {
  const { id } = await read($, partnerAtom)
  if (id === '') {
    return false
  }
  try {
    const { isError } = await $.mcp.call('ccd_window', 'open_session_in', { session_id: id, target: 'focus' })
    return !isError
  } catch (error) {
    $.ui.log(String(error))
    return false
  }
}

/** Opens a session by the app's own link, for the person's own press. macOS alone has `open`. */
const openSession = async ($: EngineInterface, id: string): Promise<boolean> => {
  const url = sessionUrl(id)
  try {
    if (url === undefined || (await $.session.info()).platform !== 'macos') {
      return false
    }
    const { exitCode, stderr } = await $.process.run(['/usr/bin/open', url], { timeoutMs: 5000 })
    if (exitCode !== 0) {
      $.ui.log(stderr)
    }
    return exitCode === 0
  } catch (error) {
    $.ui.log(String(error))
    return false
  }
}

/** Submits for the person's own press or command; answers why it did not enter, if it did not. */
const submit = async ($: EngineInterface, text: string, consent: string): Promise<string | undefined> => {
  try {
    return (await $.prompt.submit({ text, consent })).drop
  } catch (error) {
    return String(error)
  }
}

const fallAsleep = async ($: EngineInterface): Promise<void> => {
  // A word left from an earlier round must not wake this one.
  await $.store.delete(wakeKey(await home($)))
  await update($, isBack, () => false)
  await setPartner($, { id: '', title: '' })
  await play($, [['closing', CLOSE_MS]], 'asleep', async () => {
    watch($)
    // The new session may have opened while the eyes were still closing.
    await followDream($)
  })
}

const handOverLater = async ($: EngineInterface): Promise<void> => {
  const text = handoff('grill-with-docs', await home($), '')
  const reason = await $.prompt.submit({ text }).then(
    sent => sent.drop,
    error => String(error),
  )
  if (reason === undefined) {
    return
  }
  // Nobody will open the dream, so the eyes open again.
  poll?.cancel()
  poll = undefined
  $.ui.toast(`交接沒有送出，先醒來：${reason}`)
  await play($, [['opening', OPEN_MS]], 'workshop')
}

const enterBit = ($: EngineInterface): Promise<void> => {
  poll?.cancel()
  poll = undefined

  return play($, [['booting', BOOT_MS]], 'bit')
}

// Ends the development's dream, and leaves word for the workshop that sent it.
const wakeUp = async ($: EngineInterface): Promise<void> => {
  isRetroTurn = false
  const partner = await read($, partnerAtom)
  if (partner.id !== '') {
    await $.store.set(wakeKey(partner.id), { id: await home($), title: '' })
    await play($, [['waking', OPEN_MS]], 'dawn')
    return
  }
  // The dream was dreamt in the workshop's own session.
  await wakeHere($, undefined)
}

const preview = async ($: EngineInterface): Promise<void> => {
  const back: Phase = current === 'workshop' ? 'workshop' : 'none'
  await play(
    $,
    [
      ['closing', CLOSE_MS],
      ['asleep', 1500],
      ['booting', BOOT_MS],
      ['bit', PREVIEW_STAY_MS],
      ['asleep', 1500],
      ['waking', OPEN_MS],
      ['dawn', PREVIEW_STAY_MS],
    ],
    back,
  )
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    for (const line of [...problems.night, ...problems.bit, ...problems.dawn]) {
      if (line.startsWith("Desktop won't paint")) {
        $.ui.log(line)
      }
    }

    await $.command.register({
      name: 'dream',
      description: '夢境迴圈：預覽 | 入睡 | 醒來 | 工坊 | 位元 | 關閉',
      argumentHint: '預覽 | 入睡 | 醒來 | 工坊 | 位元 | 關閉',
    })
    await $.tool.register({
      name: 'fall_asleep',
      description:
        'Begins the hand-over from shaping an idea to developing it: plays the closing-eyes passage and returns the steps that open the development session. Call it only when shape-idea is finished and the user has agreed to go on to development.',
      isDeferred: false,
    })

    const kept = await read($, phaseAtom)
    const phase = SETTLED[kept] ?? kept
    await setPhase($, phase)
    if (phase !== 'none' && phase !== 'workshop') {
      await paint($, phase)
    }
    if (phase === 'asleep') {
      watch($)
    }

    return next(e)
  })

  // The workshop dresses the session as it starts. Here it waits until the loop calls it.
  on('theme.set', async ($, e, next) => {
    if (next.origin.plugin !== WORKSHOP) {
      return next(e)
    }
    workshopLook = e

    return current === 'workshop'
      ? next(e)
      : { value: { isDrawn: false, reason: 'dream-loop：工坊還沒開門（輸入 /dream 工坊，或使用 product-loop 的 skill）' } }
  })

  // A person who asks for the workshop by name gets it. The workshop may answer its command
  // before this mod hears of it, so it knocks instead.
  on('state.set', { plugin: 'quill-workshop', key: 'knocks' } as never, async ($, e, next) => {
    const written = await next(e)
    if (current === 'none') {
      await setPhase($, 'workshop')
    }

    return written
  })

  on('skill.prompt', async ($, e, next) => {
    if (isDevelopment(e.skill) && current === 'workshop') {
      const said = /(?:^|\n)ARGUMENTS: ([\s\S]*)$/.exec(e.text)?.[1]?.trim() ?? ''
      await fallAsleep($)

      return { text: handoff(e.skill, await home($), said) }
    }

    if (isGrilling(e.skill) && (current === 'closing' || current === 'asleep')) {
      // No second session could be opened, so the dream goes on in this one.
      await setPartner($, { id: '', title: '' })
      await enterBit($)
    } else if (isProductLoop(e.skill)) {
      if (current !== 'workshop') {
        passage += 1
        poll?.cancel()
        poll = undefined
        await enter($, 'workshop')
      }
      await update($, isBack, () => false)
    } else if (isRetro(e.skill) && current === 'bit') {
      isRetroTurn = true
      const { id } = await read($, partnerAtom)
      if (id !== '') {
        return next({ ...e, text: `${e.text}\n${retroNote(id)}` })
      }
    }

    const note = workshopNote(e.skill)

    return next(note === undefined ? e : { ...e, text: `${e.text}\n${note}` })
  })

  on('tool.run', { tool: 'mcp__dream-loop__fall_asleep' }, async $ => {
    await fallAsleep($)

    return { result: handoff('grill-with-docs', await home($), '') }
  })

  // Claude opens the session the dream goes on in; this one remembers it and leads the way.
  on('tool.call', { tool: 'mcp__ccd_session__start_session' }, async ($, e, next) => {
    const ran = await next(e)
    if ((current !== 'closing' && current !== 'asleep') || !String(e.prompt ?? '').includes(markFor(await home($)))) {
      return ran
    }
    const id = ran.deny === undefined && ran.isError !== true ? startedIn(ran.text ?? JSON.stringify(ran.result)) : undefined
    if (id !== undefined) {
      await setPartner($, { id, title: String(e.title ?? '') })
      // Still closing, the passage itself leads there once it ends.
      if (current === 'asleep') {
        void followDream($)
      }
    }

    return ran
  })

  on('prompt.submit', async ($, e, next) => {
    const sleeper = current === 'none' ? sleeperOf(e.text) : undefined

    if (sleeper !== undefined && sleeper !== (await home($))) {
      await setPartner($, { id: sleeper, title: '' })
      await enterBit($)
    }

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const done = await next(e)

    if (isRetroTurn && e.agentId === undefined) {
      if (e.reason === 'answer' && current === 'bit') {
        await wakeUp($)
      }
      isRetroTurn = false
    }

    return done
  })

  on('command.run', { command: 'dream' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()

    if (arg === '預覽' || arg === 'preview') {
      if (current !== 'none' && current !== 'workshop') {
        return { text: `現在是「${PHASE_LABEL[current]}」，預覽要在一般畫面或工坊裡播放。` }
      }
      await preview($)
      return { text: '開始預覽：闔眼 → 位元世界 → 睜眼 → 天亮，大約 28 秒後回到原本的畫面。不會開新的 session。' }
    }

    if (arg === '入睡' || arg === 'sleep') {
      if (current === 'bit' || current === 'booting' || current === 'asleep' || current === 'closing') {
        return { text: `現在是「${PHASE_LABEL[current]}」，已經在夢裡了。` }
      }
      const failed = await submit($, handoff('grill-with-docs', await home($), ''), '輸入 /dream 入睡')
      await fallAsleep($)
      if (failed !== undefined) {
        // Only a command the person typed may submit from its own hook. Any other waits until it has returned.
        $.ui.log(failed)
        $.clock.after(200, () => void handOverLater($))
      }
      return { text: '眼皮越來越重……正在把點子交給新的 session。' }
    }

    if (arg === '醒來' || arg === 'wake') {
      if (current === 'bit' || current === 'booting') {
        await wakeUp($)
        return { text: '睜開眼睛，天亮了。工坊那邊也會跟著醒來。' }
      }
      if (current === 'asleep' || current === 'closing') {
        await wakeHere($, undefined)
        return { text: '睜開眼睛，回到工坊。' }
      }
      return { text: `現在是「${PHASE_LABEL[current]}」，本來就醒著。` }
    }

    if (arg === '工坊' || arg === 'workshop') {
      passage += 1
      poll?.cancel()
      await enter($, 'workshop')
      return { text: workshopLook === undefined ? '找不到奎爾的工坊：這個 session 沒有載入 quill-workshop。' : '工坊開門了。' }
    }

    if (arg === '位元' || arg === 'bit') {
      await setPartner($, { id: '', title: '' })
      await enterBit($)
      return { text: '正在進入位元世界。輸入 /dream 醒來 可以離開。' }
    }

    if (arg === '關閉' || arg === 'off') {
      passage += 1
      poll?.cancel()
      await enter($, 'none')
      return { text: '已回到一般畫面。' }
    }

    return {
      text: [
        `目前：${PHASE_LABEL[current]}`,
        `奎爾的工坊：${workshopLook === undefined ? '這個 session 沒有載入' : '已載入'}`,
        '可用：/dream 預覽 | 入睡 | 醒來 | 工坊 | 位元 | 關閉',
      ].join('\n'),
    }
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const scene = SCENES.find(name => name === e.props.scene)
    if (e.props.plugin !== 'dream-loop' || scene === undefined) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={dreamSvg(scene, await workshopArt($))} alt={PHASE_LABEL[scene]} isInteractive />
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const phase = await read($, phaseAtom)
    const hasReturned = await read($, isBack)

    if (e.props.hasSurvey || (!hasReturned && !['asleep', 'bit', 'dawn'].includes(phase))) {
      return next(e)
    }

    const { Box, Button, Text } = $.ui.resolve(e)

    if (phase === 'asleep') {
      const { id } = await read($, partnerAtom)
      const follow = async () => {
        if (!(await followDream($))) {
          $.ui.toast('沒辦法直接打開夢境，請從側邊欄點開新的 session')
        }
      }

      return (
        <Box gap={1} alignItems="center">
          <Text color="#9a93ab">工坊熄燈了，夢在另一個 session 裡繼續</Text>
          {id !== '' && <Button key="follow" label="進入夢境" onPress={follow} />}
          <Button key="wake" label="睜開眼睛" onPress={() => wakeHere($, undefined)} />
        </Box>
      )
    }

    if (phase === 'bit') {
      return (
        <Box gap={1} alignItems="center">
          <Text color="#ffffff" weight="bold">
            ▚ 位元世界
          </Text>
          <Text color="#a3a3a3">/retro 做完會自動醒來</Text>
          <Button key="wake" label="醒來" onPress={() => wakeUp($)} />
        </Box>
      )
    }

    if (phase === 'dawn') {
      // The window tool shows only the sessions this one started, so the button opens the app's own link.
      const { id } = await read($, partnerAtom)
      const goHome = async () => {
        if (await openSession($, id)) {
          return
        }
        const failed = await submit($, homePrompt(id), '按了「回工坊」')
        if (failed !== undefined) {
          $.ui.toast(`沒有送出，請從側邊欄回工坊：${failed}`)
        }
      }

      return (
        <Box gap={1} alignItems="center">
          <Text color="#8a4a12" weight="bold">
            ☀ 天亮了
          </Text>
          <Text color="#57482f">工坊也醒了，從側邊欄就能回去</Text>
          {id !== '' && <Button key="home" label="回工坊" onPress={goHome} />}
        </Box>
      )
    }

    if (phase !== 'workshop') {
      return next(e)
    }

    const start = async (kind: 'review' | 'story') => {
      const partner = await read($, partnerAtom)
      const text = reviewPrompt(kind, partner.id === '' ? undefined : partner)
      const failed = await submit($, text, kind === 'review' ? '按了「回溯鏡：看成果」' : '按了「吟遊詩：寫故事」')
      if (failed !== undefined) {
        $.ui.toast(`沒有送出：${failed}`)
        return
      }
      await update($, isBack, () => false)
    }

    return (
      <Box gap={1} alignItems="center">
        <Text color="#f7bd4f" weight="bold">
          ✦ 歡迎回到工坊
        </Text>
        <Text color="#cfc2ea">夢裡做出來的東西，要怎麼處理？</Text>
        <Button key="review" label="回溯鏡：看成果" onPress={() => start('review')} />
        <Button key="story" label="吟遊詩：寫故事" onPress={() => start('story')} />
        <Button key="later" label="晚點再說" onPress={() => update($, isBack, () => false)} />
      </Box>
    )
  })
}
