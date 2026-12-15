import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeResult } from 'claude-code'

import type { EmoteName, MoodName, SceneName, SkyOverride } from '../types'
import { withBubble } from './bubble'
import { BASE, LOOK, problems } from './look'
import { ICONS, sceneSvg } from './scenes'
import {
  CAT_MAX_QUIPS,
  CAT_QUIPS,
  EASTER_META,
  FORTUNES,
  isEasterScene,
  isSpell,
  nextScene,
  OWL_QUIPS,
  OWL_WIZARD_QUIPS,
  parseSceneArg,
  pickQuip,
  QUILL_QUIPS,
  SCENE_LABEL,
  SPELLS,
  spellOf,
  toolActivity,
} from './spells'
import { spotAt } from './spots'

const scene = atom({ plugin: 'quill-workshop', key: 'scene' } as const, 'idle' as SceneName)
const mood = atom({ plugin: 'quill-workshop', key: 'mood' } as const, 'calm' as MoodName)
const emote = atom({ plugin: 'quill-workshop', key: 'emote' } as const, 'none' as EmoteName)
const sky = atom({ plugin: 'quill-workshop', key: 'sky' } as const, 'auto' as SkyOverride)
const activity = atom({ plugin: 'quill-workshop', key: 'activity' } as const, '')
const quip = atom({ plugin: 'quill-workshop', key: 'quip' } as const, '')
const catPets = atom({ plugin: 'quill-workshop', key: 'catPets' } as const, 0)
const owlPets = atom({ plugin: 'quill-workshop', key: 'owlPets' } as const, 0)
// Counts reactions, so that the same one twice in a row is drawn anew and plays again.
const beat = atom({ plugin: 'quill-workshop', key: 'beat' } as const, 0)
const combo = atom({ plugin: 'quill-workshop', key: 'combo' } as const, 0)
const errStreak = atom({ plugin: 'quill-workshop', key: 'errStreak' } as const, 0)
const fortuneIdx = atom({ plugin: 'quill-workshop', key: 'fortuneIdx' } as const, 0)
// The scene as it stood when the eyes began to close or open: dream-loop draws its eyelids over it.
const drawing = atom({ plugin: 'quill-workshop', key: 'drawing' } as const, '')
// Counts the times the workshop was asked for while shut: dream-loop hears each and opens the door.
const knocks = atom({ plugin: 'quill-workshop', key: 'knocks' } as const, 0)
const barOpen = atom({ plugin: 'quill-workshop', key: 'barOpen' } as const, false)

const INTIMACY_THRESHOLD = 5
const OVERDRIVE_THRESHOLD = 5

const MOOD_LABEL: Record<MoodName, string> = {
  calm: '平靜',
  working: '施法運轉中',
  overdrive: '魔力過載！',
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

// The dream-loop mod, where it is loaded, says when the workshop is on. Alone, it always is.
const isOffstage = async ($: EngineInterface): Promise<boolean> => {
  const { value } = await $.state.get({ plugin: 'dream-loop', key: 'phase' })

  return value !== undefined && value !== 'workshop'
}

// Back from a dream, dream-loop's band asks what comes next, so this one gives way to it.
const isWelcoming = async ($: EngineInterface): Promise<boolean> => {
  const { value } = await $.state.get({ plugin: 'dream-loop', key: 'isBack' })

  return value === true
}

// A reaction plays once and settles; its words stay long enough to read.
const REACTION_MS = 2500
const QUIP_MS = 7000
let latestReaction = 0
let latestLine = 0

// What Quill says: in his bubble on the desktop, and in the band elsewhere.
const say = async ($: EngineInterface, line: string): Promise<void> => {
  latestLine += 1
  const mine = latestLine
  await update($, quip, () => line)

  if (line !== '') {
    $.clock.after(QUIP_MS, () => {
      if (mine === latestLine) {
        void update($, quip, () => '')
      }
    })
  }
}

const react = async ($: EngineInterface, pose: EmoteName, line: string): Promise<void> => {
  latestReaction += 1
  const mine = latestReaction
  await update($, beat, n => n + 1)
  await update($, emote, () => pose)
  await say($, line)
  $.clock.after(REACTION_MS, () => {
    if (mine === latestReaction) {
      void update($, emote, () => 'none')
    }
  })
}

// Every fifth visit brings the Easter egg, and the four between it the plain reaction.
const visit = (
  visits: number,
  plain: readonly string[],
  egg: readonly string[],
): { isEgg: boolean; line: string } => {
  const eggs = Math.floor(visits / INTIMACY_THRESHOLD)
  const isEgg = visits % INTIMACY_THRESHOLD === 0

  return { isEgg, line: isEgg ? pickQuip(egg, eggs - 1) : pickQuip(plain, visits - eggs - 1) }
}

const petCatAction = async ($: EngineInterface): Promise<string> => {
  const visits = (await read($, catPets)) + 1
  await update($, catPets, () => visits)
  const { isEgg, line } = visit(visits, CAT_QUIPS, CAT_MAX_QUIPS)
  await react($, isEgg ? 'cat_max' : 'cat', line)
  return line
}

const pokeOwlAction = async ($: EngineInterface): Promise<string> => {
  const visits = (await read($, owlPets)) + 1
  await update($, owlPets, () => visits)
  const { isEgg, line } = visit(visits, OWL_QUIPS, OWL_WIZARD_QUIPS)
  await react($, isEgg ? 'owl_wizard' : 'owl', line)
  return line
}

const drawFortuneAction = async ($: EngineInterface): Promise<string> => {
  const idx = await read($, fortuneIdx)
  const seed = idx + new Date().getDate() + new Date().getHours()
  const fortune = pickQuip(FORTUNES, seed)
  await update($, fortuneIdx, v => v + 1)
  await update($, scene, () => 'find')
  await update($, mood, () => 'calm')
  await update($, emote, () => 'none')
  await say($, fortune)
  return fortune
}

const isLateNightHour = (): boolean => {
  const hour = new Date().getHours()
  return hour >= 0 && hour < 5
}

export const register: Register = on => {
  let quillPokes = 0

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
      description: '控制奎爾的工坊（場景、摸貓、逗鳥、占卜、血月、coffee、party、bug、bar）',
    })
    // A reload drops the timer that would have settled a reaction.
    await update($, emote, () => 'none')
    await update($, quip, () => '')
    const { refused } = await applyLook($)

    if (refused !== undefined) {
      $.ui.log(refused)
    }

    // Late-night overtime Easter egg (00:00 - 04:59): switch window sky to Blood Moon!
    if ((await read($, sky)) === 'auto' && isLateNightHour()) {
      await update($, sky, () => 'bloodmoon')
      await say($, '🩸 血月升起了。凌晨還在寫程式？該去睡覺了。')
    }

    return next(e)
  })

  on('command.run', { command: 'workshop' }, async ($, e) => {
    // A person who asks for the workshop by name gets it, whichever of the two mods loaded first.
    if (await isOffstage($)) {
      await update($, knocks, n => n + 1)
    }

    const arg = (e.args ?? '').trim()
    const lower = arg.toLowerCase()

    if (lower === 'bar' || arg === '列' || arg === '常駐') {
      const nextOpen = !(await read($, barOpen))
      await update($, barOpen, () => nextOpen)
      return {
        text: nextOpen
          ? '已開啟工坊常駐列，輸入框上方會一直顯示目前場景與施法狀態。'
          : '已收起工坊常駐列（施展咒語或互動時仍會自動出現）。',
      }
    }

    if (lower === 'cat' || arg === '摸貓' || arg === '黑貓' || arg === '貓') {
      const line = await petCatAction($)
      return { text: `♥ ${line}` }
    }

    if (lower === 'owl' || arg === '逗鳥' || arg === '貓頭鷹' || arg === '餵鳥' || arg === '鳥') {
      const line = await pokeOwlAction($)
      return { text: `♪ ${line}` }
    }

    if (lower === 'fortune' || arg === '占卜' || arg === '抽籤' || arg === '運勢') {
      const fortune = await drawFortuneAction($)
      return { text: fortune }
    }

    if (lower === 'bloodmoon' || lower === 'moon' || arg === '血月' || arg === '深夜') {
      const curSky = await read($, sky)
      const nextSky: SkyOverride = curSky === 'bloodmoon' ? 'normal' : 'bloodmoon'
      await update($, sky, () => nextSky)
      const msg =
        nextSky === 'bloodmoon'
          ? '🩸 窗外升起神秘的深夜血月，遠方高塔亮起了加班燈火。'
          : '🌙 窗外恢復平靜的紫金新月夜空。'
      await say($, msg)
      return { text: msg }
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
        const easterMsg = isEasterScene(target) ? EASTER_META[target].purpose : ''
        await say($, easterMsg)
        return {
          text:
            target === 'idle'
              ? '收工！工坊已回到平常的模樣。'
              : isEasterScene(target)
                ? `✨ 觸發隱藏彩蛋「${SCENE_LABEL[target]}」：${easterMsg}`
                : `奎爾舉起法杖，工坊已切換至「${SCENE_LABEL[target]}」。`,
        }
      }
      return {
        text: `找不到指令「${arg}」。可用參數：魔藥 (potion)、探痛 (find)、顯形 (shape)、回溯 (review)、吟遊 (story)、摸貓 (cat)、逗鳥 (owl)、占卜 (fortune)、血月 (bloodmoon)、咖啡 (coffee)、派對 (party)、除蟲 (bug)、收工 (idle)、常駐列 (bar)。`,
      }
    }

    const { set, refused } = await applyLook($)
    const draws = [...asked].map(([what, times]) => `${what} × ${times}`).join('、')
    const curScene = await read($, scene)
    const curMood = await read($, mood)
    const curAct = await read($, activity)
    const curSky = await read($, sky)
    const curCats = await read($, catPets)
    const curOwls = await read($, owlPets)

    return {
      text: [
        set.isDrawn ? '主題：App 回報可以繪製' : `主題：沒有畫出來，原因：${set.reason}`,
        `音效與訊息樣式：${refused ?? '已接受'}`,
        `目前場景：${curScene}（${SCENE_LABEL[curScene]}）${curSky === 'bloodmoon' ? ' · 🩸血月' : ''}`,
        `工坊狀態：${MOOD_LABEL[curMood]}${curAct ? `・${curAct}` : ''}`,
        `小夥伴親密度：黑貓 ${curCats % INTIMACY_THRESHOLD}/${INTIMACY_THRESHOLD} · 貓頭鷹 ${curOwls % INTIMACY_THRESHOLD}/${INTIMACY_THRESHOLD}`,
        `App 要求繪製過：${draws || '沒有任何項目'}`,
        '快速操作：/workshop 魔藥 | 探痛 | 顯形 | 回溯 | 吟遊 | 摸貓 | 逗鳥 | 占卜 | 血月 | coffee | party | bug | 收工 | bar',
      ].join('\n'),
    }
  })

  on('state.set', { plugin: 'dream-loop', key: 'phase' }, async ($, e, next) => {
    if (e.value === 'opening' || (e.value === 'closing' && e.previous === 'workshop')) {
      const isBloodMoon = (await read($, sky)) === 'bloodmoon'
      const svg = sceneSvg(await read($, scene), 'calm', 'none', isBloodMoon)
      await update($, drawing, () => svg)
    }

    const written = await next(e)

    if (e.value === 'workshop') {
      await applyLook($)
    }

    return written
  })

  // Raised for a skill typed as `/name` and for one Claude starts by itself.
  on('skill.prompt', async ($, e, next) => {
    const spell = spellOf(e.skill)

    if (spell !== undefined) {
      await update($, scene, () => spell)
      await update($, mood, () => 'calm')
      await update($, emote, () => 'none')
      await update($, quip, () => '')
      await update($, combo, () => 0)
      await update($, errStreak, () => 0)
    }

    return next(e)
  })

  // A combo counts the tool calls of one request, so the next prompt starts it again.
  on('prompt.submit', async ($, e, next) => {
    await update($, combo, () => 0).catch(() => {})

    return next(e)
  })

  // React to live tool execution: combos trigger Overdrive at >= 5, consecutive errors trigger double snark!
  on('tool.call', async ($, e, next) => {
    const label = toolActivity(e.tool)
    const nextCombo = (await read($, combo).catch(() => 0)) + 1
    const nextMood: MoodName = nextCombo >= OVERDRIVE_THRESHOLD ? 'overdrive' : 'working'
    await update($, combo, () => nextCombo).catch(() => {})
    await update($, mood, () => nextMood).catch(() => {})
    await update($, activity, () => label).catch(() => {})
    await update($, emote, () => 'none').catch(() => {})
    try {
      const result = await next(e)
      const isErr =
        typeof result === 'object' &&
        result !== null &&
        'isError' in result &&
        Boolean((result as { isError?: unknown }).isError)
      if (isErr) {
        const errs = (await read($, errStreak).catch(() => 0)) + 1
        await update($, errStreak, () => errs).catch(() => {})
        await update($, combo, () => 0).catch(() => {})
        await update($, mood, () => 'error').catch(() => {})
        if (errs >= 2) {
          await say($, '💨 連續走火了！冷靜點，先看錯誤訊息，別再硬猜了。').catch(() => {})
        }
      } else {
        await update($, errStreak, () => 0).catch(() => {})
        await update($, mood, () => 'calm').catch(() => {})
        await update($, activity, () => '').catch(() => {})
      }
      return result
    } catch (err) {
      const errs = (await read($, errStreak).catch(() => 0)) + 1
      await update($, errStreak, () => errs).catch(() => {})
      await update($, combo, () => 0).catch(() => {})
      await update($, mood, () => 'error').catch(() => {})
      if (errs >= 2) {
        await say($, '💨 連續走火了！冷靜點，先看錯誤訊息，別再硬猜了。').catch(() => {})
      }
      throw err
    }
  })

  // Only clicks on the bare backdrop arrive here, and only while this mod's theme stands.
  on('ui.pointer', async ($, e, next) => {
    const spot = spotAt(e.x, e.y)

    if (spot === 'cat') {
      await petCatAction($)
    } else if (spot === 'owl') {
      await pokeOwlAction($)
    } else if (spot === 'quill') {
      const line = pickQuip(QUILL_QUIPS, quillPokes)
      quillPokes += 1
      await react($, 'quill', line)
    }

    return next(e)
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
    const bloodMoon = (await read($, sky)) === 'bloodmoon'

    const line = await read($, quip)
    const isOdd = curEmote !== 'none' && (await read($, beat)) % 2 === 1

    const { Svg } = $.ui.resolve(e)

    return (
      <Svg
        source={withBubble(sceneSvg(curScene, curMood, curEmote, bloodMoon), line) + (isOdd ? '\n' : '')}
        alt={line === '' ? '夜裡的精細像素風魔法師工坊，奎爾、黑貓與貓頭鷹在法器旁運轉魔法' : `奎爾說：${line}`}
        isInteractive
      />
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    count(`咒語列（${e.surface}）`)
    const name = await read($, scene)
    const curMood = await read($, mood)
    // On the desktop Quill speaks in his bubble, so a reaction leaves the band alone.
    const isInScene = e.surface === 'desktop'
    const curEmote = isInScene ? 'none' : await read($, emote)
    const curAct = await read($, activity)
    const curQuip = isInScene ? '' : await read($, quip)
    const curCombo = await read($, combo)
    const pinned = await read($, barOpen)

    if (e.props.hasSurvey || (await isOffstage($)) || (await isWelcoming($))) {
      return next(e)
    }

    const workingNow = curMood === 'working' || curMood === 'overdrive' || Boolean(e.props.isWorking)
    if (name === 'idle' && !pinned && curMood === 'calm' && curEmote === 'none' && !curQuip && !workingNow) {
      return next(e)
    }

    const meta = isSpell(name) ? SPELLS[name] : isEasterScene(name) ? EASTER_META[name] : undefined
    const title = meta ? meta.title : '奎爾的工坊'
    const basePurpose = meta ? meta.purpose : '點點場景裡的黑貓、貓頭鷹或奎爾'
    const statusText =
      curMood === 'error'
        ? curQuip || `⚠ 咒語走火了${curAct ? `（${curAct}）` : ''}`
        : curMood === 'overdrive'
          ? `🔥 魔力過載 ×${curCombo}・${curAct || '全力施法中'}`
          : workingNow
            ? `⚡ ${curAct || (meta ? meta.working : '施法運轉中')}${curCombo > 1 ? ` ×${curCombo}` : ''}`
            : curQuip || basePurpose

    const close = async () => {
      await update($, scene, () => 'idle' as const)
      await update($, mood, () => 'calm' as const)
      await update($, emote, () => 'none' as const)
      await update($, activity, () => '')
      await update($, quip, () => '')
      await update($, combo, () => 0)
      await update($, errStreak, () => 0)
      await update($, barOpen, () => false)
    }

    const statusColor =
      curMood === 'error'
        ? '#e87a86'
        : curMood === 'overdrive'
          ? '#9cf5dc'
          : curEmote === 'cat' || curEmote === 'cat_max'
            ? '#f57de0'
            : curEmote === 'owl' || curEmote === 'owl_wizard'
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
        <Button key="close" label="收工" onPress={close} />
      </Box>
    )
  })

  // On the desktop this row says what the step is doing, so it stays as it is.
  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const name = await read($, scene)
    const curAct = await read($, activity)
    const curCombo = await read($, combo)

    if (e.surface !== 'terminal' || (await isOffstage($))) {
      return next(e)
    }

    const meta = isSpell(name) ? SPELLS[name] : isEasterScene(name) ? EASTER_META[name] : undefined
    if (!meta && !curAct) {
      return next(e)
    }

    const base = !meta ? curAct : curAct ? `${meta.working}・${curAct}` : meta.working
    const word = curCombo >= OVERDRIVE_THRESHOLD ? `🔥${base} ×${curCombo}` : base

    return next({ ...e, props: { ...e.props, word } })
  })
}
