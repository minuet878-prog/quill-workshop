import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeResult } from 'claude-code'

import type { SceneName } from '../types'
import { BASE, LOOK, problems } from './look'
import { ICONS, SCENES } from './scenes'
import { SPELLS, spellOf } from './spells'

const scene = atom({ plugin: 'quill-workshop', key: 'scene' } as const, 'idle' as SceneName)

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

    await $.command.register({ name: 'workshop', description: '重新套用奎爾的工坊，並檢查主題有沒有畫出來' })
    const { refused } = await applyLook($)

    if (refused !== undefined) {
      $.ui.log(refused)
    }

    return next(e)
  })

  on('command.run', { command: 'workshop' }, async $ => {
    const { set, refused } = await applyLook($)
    const draws = [...asked].map(([what, times]) => `${what} × ${times}`).join('、')

    return {
      text: [
        set.isDrawn ? '主題：App 回報可以繪製' : `主題：沒有畫出來，原因：${set.reason}`,
        `音效與訊息樣式：${refused ?? '已接受'}`,
        `目前場景：${await read($, scene)}`,
        `App 要求繪製過：${draws || '沒有任何項目'}`,
      ].join('\n'),
    }
  })

  // Raised for a skill typed as `/name` and for one Claude starts by itself.
  on('skill.prompt', async ($, e, next) => {
    const spell = spellOf(e.skill)

    if (spell !== undefined) {
      await update($, scene, () => spell)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    count(`背景（${e.surface}）`)
    const isOurs = e.props.plugin === 'quill-workshop'

    if (!isOurs || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return (
      <Svg
        source={SCENES[await read($, scene)]}
        alt="夜裡的像素風魔法師工坊，奎爾站在他的法器旁"
        isInteractive
      />
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    count(`咒語列（${e.surface}）`)
    const name = await read($, scene)

    if (name === 'idle' || e.props.hasSurvey) {
      return next(e)
    }

    const { title, purpose } = SPELLS[name]
    const close = () => update($, scene, () => 'idle' as const)

    if (e.surface === 'terminal') {
      const { Box, Button, Text } = $.ui.resolve(e)

      return (
        <Box gap={1}>
          <Text color="#e8a33a" weight="bold">
            ✦ {title}
          </Text>
          <Text color="#9b7be0">{purpose}</Text>
          <Button key="close" label="收工" onPress={close} />
        </Box>
      )
    }

    const { Box, Button, Svg, Text } = $.ui.resolve(e)

    return (
      <Box gap={1} alignItems="center">
        <Svg source={ICONS[name]} alt="" width={26} height={26} />
        <Text color="#e8a33a" weight="bold">
          {title}
        </Text>
        <Text color="#cfc2ea">{purpose}</Text>
        <Button key="close" label="收工" onPress={close} />
      </Box>
    )
  })

  // On the desktop this row says what the step is doing, so it stays as it is.
  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const name = await read($, scene)

    if (e.surface !== 'terminal' || name === 'idle') {
      return next(e)
    }

    return next({ ...e, props: { ...e.props, word: SPELLS[name].working } })
  })
}
