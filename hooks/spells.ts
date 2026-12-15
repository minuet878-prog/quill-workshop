import type { SpellName } from '../types'

export type Spell = { title: string; purpose: string; working: string }

export const SPELLS: Record<SpellName, Spell> = {
  potion: { title: '魔藥工坊', purpose: '採集材料，熬出新點子', working: '熬煮中' },
  find: { title: '探痛術', purpose: '從痛點找出值得做的點子', working: '探測痛點中' },
  shape: { title: '顯形術', purpose: '把模糊的點子變成可以動手做的範圍', working: '顯形中' },
  review: { title: '回溯鏡', purpose: '回頭看上線後有沒有成功', working: '回溯中' },
  story: { title: '吟遊詩', purpose: '把專案寫成作品集與面試故事', working: '譜寫中' },
}

const BY_SKILL = new Map<string, SpellName>([
  ['idea-potion', 'potion'],
  ['find-ideas', 'find'],
  ['shape-idea', 'shape'],
  ['review-outcome', 'review'],
  ['project-story', 'story'],
])

/** The spell a skill casts. A plugin's skill may be named `plugin:skill`. */
export const spellOf = (skill: string): SpellName | undefined =>
  BY_SKILL.get(skill.slice(skill.lastIndexOf(':') + 1))
