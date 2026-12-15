import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeResult } from 'claude-code'

import type { MoodName, SceneName } from '../types'
import { BASE, LOOK, problems } from './look'
import { ICONS, sceneSvg } from './scenes'
import { nextScene, parseSceneArg, SCENE_LABEL, SPELLS, spellOf, toolActivity } from './spells'

const scene = atom({ plugin: 'quill-workshop', key: 'scene' } as const, 'idle' as SceneName)
const mood = atom({ plugin: 'quill-workshop', key: 'mood' } as const, 'calm' as MoodName)
const activity = atom({ plugin: 'quill-workshop', key: 'activity' } as const, '')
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
      description: '切換或檢查奎爾的工坊場景（/workshop 魔藥|探痛|顯形|回溯|吟遊|收工|bar）',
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
          ? '已開啟工坊常駐列，現在可以隨時在輸入框上方切換場景。'
          : '已收起工坊常駐列（施展咒語時仍會自動出現）。',
      }
    }

    if (lower === 'next' || arg === '下一個' || arg === '換場景') {
      const target = nextScene(await read($, scene))
      await update($, scene, () => target)
      await update($, mood, () => 'calm')
      return {
        text: `工坊已切換至「${SCENE_LABEL[target]}」。`,
      }
    }

    if (arg !== '') {
      const target = parseSceneArg(arg)
      if (target !== undefined) {
        await update($, scene, () => target)
        await update($, mood, () => 'calm')
        await update($, activity, () => '')
        return {
          text:
            target === 'idle'
              ? '收工！工坊已回到平常的模樣。'
              : `奎爾舉起法杖，工坊已切換至「${SCENE_LABEL[target]}」。`,
        }
      }
      return {
        text: `找不到場景「${arg}」。可用參數：魔藥 (potion)、探痛 (find)、顯形 (shape)、回溯 (review)、吟遊 (story)、收工 (idle)、下一個 (next)、常駐列 (bar)。`,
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
        '快速切換：/workshop 魔藥 | 探痛 | 顯形 | 回溯 | 吟遊 | 收工 | bar',
      ].join('\n'),
    }
  })

  // Raised for a skill typed as `/name` and for one Claude starts by itself.
  on('skill.prompt', async ($, e, next) => {
    const spell = spellOf(e.skill)

    if (spell !== undefined) {
      await update($, scene, () => spell)
      await update($, mood, () => 'calm')
    }

    return next(e)
  })

  // React to live tool execution so Quill's staff, runes and familiar come alive even without skills.
  on('tool.call', async ($, e, next) => {
    const label = toolActivity(e.tool)
    await update($, mood, () => 'working').catch(() => {})
    await update($, activity, () => label).catch(() => {})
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

    const { Svg } = $.ui.resolve(e)

    return (
      <Svg
        source={sceneSvg(curScene, curMood)}
        alt="夜裡的像素風魔法師工坊，奎爾、黑貓與貓頭鷹在法器旁運轉魔法"
        isInteractive
      />
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    count(`咒語列（${e.surface}）`)
    const name = await read($, scene)
    const curMood = await read($, mood)
    const curAct = await read($, activity)
    const pinned = await read($, barOpen)

    if (e.props.hasSurvey) {
      return next(e)
    }

    const workingNow = curMood === 'working' || Boolean(e.props.isWorking)
    if (name === 'idle' && !pinned && curMood === 'calm' && !workingNow) {
      return next(e)
    }

    const title = name === 'idle' ? '奎爾的工坊' : SPELLS[name].title
    const basePurpose = name === 'idle' ? '點「換場景」逛逛五種咒語工坊' : SPELLS[name].purpose
    const statusText =
      curMood === 'error'
        ? `⚠ 咒語走火了${curAct ? `（${curAct}）` : ''}`
        : workingNow
          ? `⚡ ${curAct || (name === 'idle' ? '施法運轉中' : SPELLS[name].working)}`
          : basePurpose

    const cycle = async () => {
      const target = nextScene(await read($, scene))
      await update($, scene, () => target)
      await update($, mood, () => 'calm')
    }

    const close = async () => {
      await update($, scene, () => 'idle' as const)
      await update($, mood, () => 'calm' as const)
      await update($, activity, () => '')
      await update($, barOpen, () => false)
    }

    if (e.surface === 'terminal') {
      const { Box, Button, Text } = $.ui.resolve(e)

      return (
        <Box gap={1}>
          <Text color="#e8a33a" weight="bold">
            ✦ {title}
          </Text>
          <Text color={curMood === 'error' ? '#d9566b' : '#9b7be0'}>{statusText}</Text>
          <Button key="next" label="換場景" onPress={cycle} />
          <Button key="close" label="收工" onPress={close} />
        </Box>
      )
    }

    const { Box, Button, Svg, Text } = $.ui.resolve(e)

    return (
      <Box gap={1} alignItems="center">
        <Svg source={ICONS[name]} alt="" width={26} height={26} />
        <Text color="#e8a33a" weight="bold">
          ✦ {title}
        </Text>
        <Text color={curMood === 'error' ? '#e87a86' : '#cfc2ea'}>{statusText}</Text>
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
