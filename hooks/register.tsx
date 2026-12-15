import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeResult } from 'claude-code'

import type { EmoteName, MoodName, SceneName } from '../types'
import { BASE, LOOK, problems } from './look'
import { ICONS, sceneSvg } from './scenes'
import {
  CAT_QUIPS,
  nextScene,
  OWL_QUIPS,
  parseSceneArg,
  pickQuip,
  SCENE_LABEL,
  SPELLS,
  spellOf,
  toolActivity,
} from './spells'

const scene = atom({ plugin: 'quill-workshop', key: 'scene' } as const, 'idle' as SceneName)
const mood = atom({ plugin: 'quill-workshop', key: 'mood' } as const, 'calm' as MoodName)
const emote = atom({ plugin: 'quill-workshop', key: 'emote' } as const, 'none' as EmoteName)
const activity = atom({ plugin: 'quill-workshop', key: 'activity' } as const, '')
const quip = atom({ plugin: 'quill-workshop', key: 'quip' } as const, '')
const petCount = atom({ plugin: 'quill-workshop', key: 'petCount' } as const, 0)
const barOpen = atom({ plugin: 'quill-workshop', key: 'barOpen' } as const, false)

const MOOD_LABEL: Record<MoodName, string> = {
  calm: '平靜',
  working: '施法運轉中',
  error: '咒語走火',
}

const applyLook = async ($: EngineInterface): Promise<{ set: ThemeResult; refused?: string }> => {
  try {
    return { set: await $.theme.set(LOOK) }
  } catch (error) {
    // A build that takes no `sound` or `style` still gets the colors and scene.
    return { set: await $.theme.set(BASE), refused: String(error) }
  }
}

const interactWith = async ($: EngineInterface, target: 'cat' | 'owl'): Promise<string> => {
  const n = await read($, petCount)
  const line = pickQuip(target === 'cat' ? CAT_QUIPS : OWL_QUIPS, n)
  await update($, petCount, v => v + 1)
  await update($, emote, () => target)
  await update($, quip, () => line)
  return line
}

export const register: Register = on => {
  // What each surface has asked this mod to draw since it loaded, for `/workshop`.
  const asked = new Map<string, number>()
  const count = (what: string) => asked.set(what, (asked.get(what) ?? 0) + 1)

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.log(unpainted)
    }

    await $.command.register({
      name: 'workshop',
      description: '控制奎爾的工坊（/workshop 魔藥|探痛|顯形|回溯|吟遊|摸貓|逗鳥|收工|bar）',
    })
    const { refused } = await applyLook($)

    if (refused !== undefined) {
      $.ui.log(refused)
    }

    return next(e)
  })

  on('command.run', { command: 'workshop' }, async ($, e) => {
    const arg = (e.args ?? '').trim()
    const lower = arg.toLowerCase()

    if (lower === 'bar' || arg === '列' || arg === '常駐') {
      const nextOpen = !(await read($, barOpen))
      await update($, barOpen, () => nextOpen)
      return {
        text: nextOpen
          ? '已開啟工坊常駐列，現在可以隨時在輸入框上方摸貓、逗鳥或換場景。'
          : '已收起工坊常駐列（施展咒語或互動時仍會自動出現）。',
      }
    }

    if (lower === 'cat' || arg === '摸貓' || arg === '黑貓' || arg === '貓') {
      const line = await interactWith($, 'cat')
      return { text: `♥ ${line}` }
    }

    if (lower === 'owl' || arg === '逗鳥' || arg === '貓頭鷹' || arg === '餵鳥' || arg === '鳥') {
      const line = await interactWith($, 'owl')
      return { text: `♪ ${line}` }
    }

    if (lower === 'next' || arg === '下一個' || arg === '換場景') {
      const target = nextScene(await read($, scene))
      await update($, scene, () => target)
      await update($, mood, () => 'calm')
      await update($, emote, () => 'none')
      await update($, quip, () => '')
      return {
        text: `工坊已切換至「${SCENE_LABEL[target]}」。`,
      }
    }

    if (arg !== '') {
      const target = parseSceneArg(arg)
      if (target !== undefined) {
        await update($, scene, () => target)
        await update($, mood, () => 'calm')
        await update($, emote, () => 'none')
        await update($, activity, () => '')
        await update($, quip, () => '')
        return {
          text:
            target === 'idle'
              ? '收工！工坊已回到平常的模樣。'
              : `奎爾舉起法杖，工坊已切換至「${SCENE_LABEL[target]}」。`,
        }
      }
      return {
        text: `找不到指令「${arg}」。可用參數：魔藥 (potion)、探痛 (find)、顯形 (shape)、回溯 (review)、吟遊 (story)、摸貓 (cat)、逗鳥 (owl)、收工 (idle)、換場景 (next)、常駐列 (bar)。`,
      }
    }

    const { set, refused } = await applyLook($)
    const draws = [...asked].map(([what, times]) => `${what} × ${times}`).join('、')
    const curScene = await read($, scene)
    const curMood = await read($, mood)
    const curAct = await read($, activity)

    return {
      text: [
        set.isDrawn ? '主題：App 回報可以繪製' : `主題：沒有畫出來，原因：${set.reason}`,
        `音效與訊息樣式：${refused ?? '已接受'}`,
        `目前場景：${curScene}（${SCENE_LABEL[curScene]}）`,
        `工坊狀態：${MOOD_LABEL[curMood]}${curAct ? `・${curAct}` : ''}`,
        `App 要求繪製過：${draws || '沒有任何項目'}`,
        '快速操作：/workshop 魔藥 | 探痛 | 顯形 | 回溯 | 吟遊 | 摸貓 | 逗鳥 | 收工 | bar',
      ].join('\n'),
    }
  })

  // Raised for a skill typed as `/name` and for one Claude starts by itself.
  on('skill.prompt', async ($, e, next) => {
    const spell = spellOf(e.skill)

    if (spell !== undefined) {
      await update($, scene, () => spell)
      await update($, mood, () => 'calm')
      await update($, emote, () => 'none')
      await update($, quip, () => '')
    }

    return next(e)
  })

  // React to live tool execution so Quill's staff, runes, cat and messenger owl come alive.
  on('tool.call', async ($, e, next) => {
    const label = toolActivity(e.tool)
    await update($, mood, () => 'working').catch(() => {})
    await update($, activity, () => label).catch(() => {})
    await update($, emote, () => 'none').catch(() => {})
    await update($, quip, () => '').catch(() => {})
    try {
      const result = await next(e)
      const isErr =
        typeof result === 'object' &&
        result !== null &&
        'isError' in result &&
        Boolean((result as { isError?: unknown }).isError)
      await update($, mood, () => (isErr ? 'error' : 'calm')).catch(() => {})
      if (!isErr) {
        await update($, activity, () => '').catch(() => {})
      }
      return result
    } catch (err) {
      await update($, mood, () => 'error').catch(() => {})
      throw err
    }
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    count(`背景（${e.surface}）`)
    const isOurs = e.props.plugin === 'quill-workshop'

    if (!isOurs || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }

    const curScene = await read($, scene)
    const curMood = await read($, mood)
    const curEmote = await read($, emote)

    const { Svg } = $.ui.resolve(e)

    return (
      <Svg
        source={sceneSvg(curScene, curMood, curEmote)}
        alt="夜裡的精細像素風魔法師工坊，奎爾、黑貓與拍翅的貓頭鷹在法器旁運轉魔法"
        isInteractive
      />
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    count(`咒語列（${e.surface}）`)
    const name = await read($, scene)
    const curMood = await read($, mood)
    const curEmote = await read($, emote)
    const curAct = await read($, activity)
    const curQuip = await read($, quip)
    const pinned = await read($, barOpen)

    if (e.props.hasSurvey) {
      return next(e)
    }

    const workingNow = curMood === 'working' || Boolean(e.props.isWorking)
    if (name === 'idle' && !pinned && curMood === 'calm' && curEmote === 'none' && !workingNow) {
      return next(e)
    }

    const title = name === 'idle' ? '奎爾的工坊' : SPELLS[name].title
    const basePurpose = name === 'idle' ? '摸摸黑貓、逗逗貓頭鷹，或切換咒語場景' : SPELLS[name].purpose
    const statusText =
      curMood === 'error'
        ? `⚠ 咒語走火了${curAct ? `（${curAct}）` : ''}`
        : workingNow
          ? `⚡ ${curAct || (name === 'idle' ? '施法運轉中' : SPELLS[name].working)}`
          : curQuip || basePurpose

    const petCat = async () => {
      await interactWith($, 'cat')
    }

    const pokeOwl = async () => {
      await interactWith($, 'owl')
    }

    const cycle = async () => {
      const target = nextScene(await read($, scene))
      await update($, scene, () => target)
      await update($, mood, () => 'calm')
      await update($, emote, () => 'none')
      await update($, quip, () => '')
    }

    const close = async () => {
      await update($, scene, () => 'idle' as const)
      await update($, mood, () => 'calm' as const)
      await update($, emote, () => 'none' as const)
      await update($, activity, () => '')
      await update($, quip, () => '')
      await update($, barOpen, () => false)
    }

    const statusColor =
      curMood === 'error'
        ? '#e87a86'
        : curEmote === 'cat'
          ? '#f57de0'
          : curEmote === 'owl'
            ? '#9cf5dc'
            : '#cfc2ea'

    if (e.surface === 'terminal') {
      const { Box, Button, Text } = $.ui.resolve(e)

      return (
        <Box gap={1}>
          <Text color="#f7bd4f" weight="bold">
            ✦ {title}
          </Text>
          <Text color={statusColor}>{statusText}</Text>
          <Button key="pet-cat" label="摸貓" onPress={petCat} />
          <Button key="poke-owl" label="逗鳥" onPress={pokeOwl} />
          <Button key="next" label="換場景" onPress={cycle} />
          <Button key="close" label="收工" onPress={close} />
        </Box>
      )
    }

    const { Box, Button, Svg, Text } = $.ui.resolve(e)

    return (
      <Box gap={1} alignItems="center">
        <Svg source={ICONS[name]} alt="" width={26} height={26} />
        <Text color="#f7bd4f" weight="bold">
          ✦ {title}
        </Text>
        <Text color={statusColor}>{statusText}</Text>
        <Button key="pet-cat" label="摸貓" onPress={petCat} />
        <Button key="poke-owl" label="逗鳥" onPress={pokeOwl} />
        <Button key="next" label="換場景" onPress={cycle} />
        <Button key="close" label="收工" onPress={close} />
      </Box>
    )
  })

  // On the desktop this row says what the step is doing, so it stays as it is.
  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const name = await read($, scene)
    const curAct = await read($, activity)

    if (e.surface !== 'terminal') {
      return next(e)
    }

    if (name === 'idle' && !curAct) {
      return next(e)
    }

    const word =
      name === 'idle'
        ? curAct
        : curAct
          ? `${SPELLS[name].working}・${curAct}`
          : SPELLS[name].working

    return next({ ...e, props: { ...e.props, word } })
  })
}
