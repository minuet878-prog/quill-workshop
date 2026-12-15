import type { EasterScene, SceneName, SpellName } from '../types'

export type Spell = { title: string; purpose: string; working: string }

export const SPELL_ORDER: readonly SpellName[] = ['potion', 'find', 'shape', 'review', 'story']

export const SPELLS: Record<SpellName, Spell> = {
  potion: { title: '魔藥工坊', purpose: '採集材料，熬出新點子', working: '熬煮中' },
  find: { title: '探痛術', purpose: '從痛點找出值得做的點子', working: '探測痛點中' },
  shape: { title: '顯形術', purpose: '把模糊的點子變成可以動手做的範圍', working: '顯形中' },
  review: { title: '回溯鏡', purpose: '回頭看上線後有沒有成功', working: '回溯中' },
  story: { title: '吟遊詩', purpose: '把專案寫成作品集與面試故事', working: '譜寫中' },
}

export const EASTER_META: Record<EasterScene, Spell> = {
  coffee: {
    title: '深夜特調',
    purpose: '凌晨還在寫程式？這杯熱咖啡算奎爾請的',
    working: '手沖特調中',
  },
  party: {
    title: '魔藥派對',
    purpose: '全員開趴！今天准許你先別管待辦清單',
    working: '狂歡施法中',
  },
  bug: {
    title: '工坊除蟲',
    purpose: '那不是 feature，玻璃罐裡真的抓到一隻發光小蟲',
    working: '抓蟲鑑定中',
  },
}

export const SCENE_LABEL: Record<SceneName, string> = {
  idle: '平常的工坊',
  potion: '魔藥工坊',
  find: '探痛術',
  shape: '顯形術',
  review: '回溯鏡',
  story: '吟遊詩',
  coffee: '深夜特調',
  party: '魔藥派對',
  bug: '工坊除蟲',
}

export const CAT_QUIPS: readonly string[] = [
  '黑貓呼嚕呼嚕地翻肚了，比你的點子還讓人安心。',
  '別只顧著摸貓，大釜裡的點子快熬乾了。',
  '黑貓瞇起眼睛，決定暫時原諒你上次跳過驗證。',
  '呼嚕聲＋1，工坊魔力穩定度稍微上升了一點。',
]

export const CAT_MAX_QUIPS: readonly string[] = [
  '♥ 親密度爆表！黑貓整個融化冒愛心雨——奎爾：「喂，這間工坊的主角是我還是牠？」',
  '♥ 黑貓宣布正式收編你為專屬鏟屎學徒，工坊幸運值暫時＋99。',
]

export const OWL_QUIPS: readonly string[] = [
  '貓頭鷹拍著翅膀叼來一卷羊皮紙，看起來比目前的規格清楚多了。',
  '咕咕！貓頭鷹歪頭盯著你，像在問這週的痛點找好了沒。',
  '貓頭鷹抖了抖羽毛，掉出一張寫著「先驗證再寫程式」的紙條。',
  '牠繞工坊飛了一圈，回報說中間的對話區還很乾淨。',
]

export const OWL_WIZARD_QUIPS: readonly string[] = [
  '★ 親密度解鎖！貓頭鷹戴上了迷你魔法帽，正式升格為「大魔導信使」並送來金色密函！',
  '★ 戴著魔法帽的貓頭鷹莊嚴地點了點頭：「咕咕（譯：這個架構可以過關）。」',
]

export const QUILL_QUIPS: readonly string[] = [
  '奎爾：「別戳，我在施法。要戳就去戳那個還沒驗證的假設。」',
  '奎爾：「法杖不是滑鼠，點我不會讓功能自己長出來。」',
  '奎爾：「這個計畫我看過了，最短的那一段叫做『範圍』。」',
  '奎爾：「想問我意見？先告訴我是誰在痛、多常痛。」',
]

export const FORTUNES: readonly string[] = [
  '🔮 大吉：今天改一行就過測試，連 linter 都對你微笑。',
  '🔮 大吉：靈感如泉湧，記得先把最危險的假設寫下來再動工。',
  '🔮 中吉：先寫清楚範圍再寫程式，能幫你省下三個小時的返工。',
  '🔮 中吉：刪掉一個多餘的功能，產品會瞬間順眼兩倍。',
  '🔮 吉：遇到卡關時先去喝口水，回來第一眼就會看到那個 typo。',
  '🔮 吉：今天適合回頭看上線後的真實回饋，別只看虛榮指標。',
  '🔮 末吉：架構不用一步到位，先做會動、能驗證的最小版本。',
  '🔮 小凶：切忌在週五傍晚重構核心模組，奎爾已經先幫你點蠟燭了。',
  '🔮 小凶：同時開第四個 side project 會讓前三個全部變成化石。',
  '🔮 隱藏大吉：書架上的黑貓剛剛對你眨眼，今天 PR 一次就 merge！',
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
  ['coffee', 'coffee'],
  ['cafe', 'coffee'],
  ['咖啡', 'coffee'],
  ['提神', 'coffee'],
  ['深夜特調', 'coffee'],
  ['party', 'party'],
  ['disco', 'party'],
  ['派對', 'party'],
  ['開趴', 'party'],
  ['bug', 'bug'],
  ['debug', 'bug'],
  ['除蟲', 'bug'],
  ['抓蟲', 'bug'],
])

export const isSpell = (s: SceneName): s is SpellName =>
  s === 'potion' || s === 'find' || s === 'shape' || s === 'review' || s === 'story'

export const isEasterScene = (s: SceneName): s is EasterScene =>
  s === 'coffee' || s === 'party' || s === 'bug'

/** The spell a skill casts. A plugin's skill may be named `plugin:skill`. */
export const spellOf = (skill: string): SpellName | undefined =>
  BY_SKILL.get(skill.slice(skill.lastIndexOf(':') + 1))

/** Parse a user argument passed to `/workshop <arg>` into a SceneName. */
export const parseSceneArg = (raw: string): SceneName | undefined =>
  ALIASES.get(raw.trim().toLowerCase())

/** Cycle idle -> potion -> find -> shape -> review -> story -> idle. */
export const nextScene = (current: SceneName): SceneName => {
  if (!isSpell(current)) return 'potion'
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
