import type { SceneName, SpellName } from '../types'

export type Spell = { title: string; purpose: string; working: string }

export const SPELL_ORDER: readonly SpellName[] = ['potion', 'find', 'shape', 'review', 'story']

export const SPELLS: Record<SpellName, Spell> = {
  potion: { title: '魔藥工坊', purpose: '採集材料，熬出新點子', working: '熬煮中' },
  find: { title: '探痛術', purpose: '從痛點找出值得做的點子', working: '探測痛點中' },
  shape: { title: '顯形術', purpose: '把模糊的點子變成可以動手做的範圍', working: '顯形中' },
  review: { title: '回溯鏡', purpose: '回頭看上線後有沒有成功', working: '回溯中' },
  story: { title: '吟遊詩', purpose: '把專案寫成作品集與面試故事', working: '譜寫中' },
}

export const SCENE_LABEL: Record<SceneName, string> = {
  idle: '平常的工坊',
  potion: '魔藥工坊',
  find: '探痛術',
  shape: '顯形術',
  review: '回溯鏡',
  story: '吟遊詩',
}

export const CAT_QUIPS: readonly string[] = [
  '黑貓呼嚕呼嚕地翻肚了，比你的點子還讓人安心。',
  '別只顧著摸貓，大釜裡的點子快熬乾了。',
  '黑貓瞇起眼睛，決定暫時原諒你上次跳過驗證。',
  '呼嚕聲＋1，工坊魔力穩定度稍微上升了一點。',
]

export const OWL_QUIPS: readonly string[] = [
  '貓頭鷹拍著翅膀叼來一卷羊皮紙，看起來比目前的規格清楚多了。',
  '咕咕！貓頭鷹歪頭盯著你，像在問這週的痛點找好了沒。',
  '貓頭鷹抖了抖羽毛，掉出一張寫著「先驗證再寫程式」的紙條。',
  '牠繞工坊飛了一圈，回報說中間的對話區還很乾淨。',
]

export const pickQuip = (list: readonly string[], count: number): string =>
  list[count % list.length] ?? list[0] ?? ''

const BY_SKILL = new Map<string, SpellName>([
  ['idea-potion', 'potion'],
  ['find-ideas', 'find'],
  ['shape-idea', 'shape'],
  ['review-outcome', 'review'],
  ['project-story', 'story'],
])

const ALIASES = new Map<string, SceneName>([
  ['idle', 'idle'],
  ['off', 'idle'],
  ['reset', 'idle'],
  ['收工', 'idle'],
  ['平常', 'idle'],
  ['待機', 'idle'],
  ['potion', 'potion'],
  ['idea-potion', 'potion'],
  ['魔藥', 'potion'],
  ['魔藥工坊', 'potion'],
  ['find', 'find'],
  ['find-ideas', 'find'],
  ['探痛', 'find'],
  ['探痛術', 'find'],
  ['shape', 'shape'],
  ['shape-idea', 'shape'],
  ['顯形', 'shape'],
  ['顯形術', 'shape'],
  ['review', 'review'],
  ['review-outcome', 'review'],
  ['回溯', 'review'],
  ['回溯鏡', 'review'],
  ['story', 'story'],
  ['project-story', 'story'],
  ['吟遊', 'story'],
  ['吟遊詩', 'story'],
])

/** The spell a skill casts. A plugin's skill may be named `plugin:skill`. */
export const spellOf = (skill: string): SpellName | undefined =>
  BY_SKILL.get(skill.slice(skill.lastIndexOf(':') + 1))

/** Parse a user argument passed to `/workshop <arg>` into a SceneName. */
export const parseSceneArg = (raw: string): SceneName | undefined =>
  ALIASES.get(raw.trim().toLowerCase())

/** Cycle idle -> potion -> find -> shape -> review -> story -> idle. */
export const nextScene = (current: SceneName): SceneName => {
  if (current === 'idle') return 'potion'
  const idx = SPELL_ORDER.indexOf(current)
  return idx >= 0 ? (SPELL_ORDER[idx + 1] ?? 'idle') : 'idle'
}

/** Translate a Claude Code tool name into a short wizard workshop activity. */
export const toolActivity = (tool: string): string => {
  const t = tool.toLowerCase()
  if (t.includes('read') || t.includes('glob') || t.includes('grep') || t.includes('search_file')) {
    return '翻閱典籍'
  }
  if (t.includes('edit') || t.includes('write') || t.includes('notebook')) {
    return '抄寫卷軸'
  }
  if (t.includes('bash') || t.includes('shell') || t.includes('command')) {
    return '驅動機關'
  }
  if (t.includes('web') || t.includes('fetch')) {
    return '眺望星象'
  }
  if (t.includes('agent') || t.includes('task')) {
    return '召喚使魔'
  }
  return '施展法術'
}
