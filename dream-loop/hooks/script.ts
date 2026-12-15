import type { Partner } from '../types'

const bare = (skill: string): string => skill.slice(skill.lastIndexOf(':') + 1)

const PRODUCT_LOOP = new Set(['idea-potion', 'find-ideas', 'shape-idea', 'review-outcome', 'project-story'])

// Typed by the person, each begins development. `grilling` is not one of them: shape-idea
// runs it by itself halfway, before there is anything to develop.
const DEVELOPMENT = new Set([
  'grill-me',
  'grill-with-docs',
  'to-spec',
  'to-tickets',
  'wayfinder',
  'implement',
  'implement-spec',
])

export const isProductLoop = (skill: string): boolean => PRODUCT_LOOP.has(bare(skill))
export const isDevelopment = (skill: string): boolean => DEVELOPMENT.has(bare(skill))
export const isShapeIdea = (skill: string): boolean => bare(skill) === 'shape-idea'
export const isRetro = (skill: string): boolean => bare(skill) === 'retro'
export const isGrilling = (skill: string): boolean => bare(skill) === 'grilling'

// A skill Claude may not start by itself is reached through the ones it may.
const OPENERS: Record<string, string> = {
  'grill-me': '用 Skill 工具執行 `mattpocock-skills:grilling`',
  'grill-with-docs': '用 Skill 工具執行 `mattpocock-skills:grilling` 與 `mattpocock-skills:domain-modeling`',
}

const MARK = /\[dream-loop from=([\w-]{1,80})\]/

export const markFor = (id: string): string => `[dream-loop from=${id}]`

/** The session that sent this one its first prompt, if the prompt carries the mark. */
export const sleeperOf = (text: string): string | undefined => MARK.exec(text)?.[1]

/** The session a `start_session` call opened, as its answer names it. */
export const startedIn = (answer: string): string | undefined => /session_id: (local_[\w-]{1,80})/.exec(answer)?.[1]

/** Added to a retro in the dream: the way back, since the app won't let this session show the workshop. */
export const retroNote = (workshop: string): string =>
  [
    '',
    '## 夢境迴圈',
    '',
    `這次回顧的最後一則回覆，結尾請單獨一行附上這個連結，讓使用者點回原本的工坊：[回到工坊](#${workshop})`,
  ].join('\n')

/** The app's own link to one of its sessions. It only shows the session; nothing is sent there. */
export const sessionUrl = (id: string): string | undefined =>
  /^local_[A-Za-z0-9-]{1,64}$/.test(id) ? `claude://code/continue?session=${id}` : undefined

/** Asks Claude for the way back, where the link above cannot be opened. */
export const homePrompt = (workshop: string): string =>
  `夢醒了，我要回工坊。不要用任何工具，只回這一行連結：[回到工坊](#${workshop})`

/** What Claude does while the eyes close: write the brief and open the next session. */
export const handoff = (skill: string, home: string, said: string): string => {
  const name = bare(skill)
  const opener = OPENERS[name] ?? `照 \`${name}\` 這個 skill 的流程進行（使用者可以輸入 \`/${name}\` 啟動）`

  return [
    '使用者設定了「夢境迴圈」：點子成形後，開發要在一個新的 session 進行，這個 session 留著當工坊。',
    '畫面正在播放閉眼動畫。不要在這裡開始拷問或寫程式，請直接完成下面的交接，不必再問要不要開新 session：',
    '',
    '1. 若開發該在哪個專案資料夾進行還不清楚，先問使用者這一題；其他不用問。',
    '2. 呼叫 `mcp__ccd_session__start_session`（還沒載入就先用 ToolSearch 載入）：`initiation` 用 `user_asked`、`context` 用 `fresh`；專案不在目前資料夾時才給 `cwd`。',
    `   - \`prompt\` 的第一行必須原封不動是：${markFor(home)}`,
    `   - 接著請對方先${opener}（那邊沒有這個 skill 時，改成直接一次一題把需求問清楚），再寫清楚要做什麼、相關檔案、怎樣算完成。`,
    '   - `background` 寫進點子的摘要：要解決誰的什麼問題、必做與不做的範圍、成功標準、已知的坑與應對、未查證的事。`docs/shape-idea.md` 若存在，附上絕對路徑。',
    '3. 不要呼叫 `mcp__ccd_window__open_session_in`：dream-loop 會自己切過去，切不過去時輸入框上方有「進入夢境」按鈕。',
    '4. 最後只回一兩句話，說明已經入夢，並附上那個 session 的連結：`[標題](#session_id)`。之後若收到那個 session 的進度通知，一句話回報即可。',
    '',
    `如果這個環境沒有 \`start_session\` 工具，就說明原因，改在這裡${opener}。`,
    said === '' ? '' : `\n使用者啟動時附上的話：${said}`,
  ].join('\n')
}

/** Added to shape-idea, so that agreeing to go on begins the dream. */
export const SHAPE_NOTE = [
  '',
  '## 夢境迴圈',
  '',
  '收尾完成、而且使用者同意進入開發（grill、spec、實作）時，呼叫 `mcp__dream-loop__fall_asleep`，照它回覆的步驟交接到新的 session。',
  '步驟三的 grilling 還在塑形，留在這裡做，不要呼叫。使用者還沒同意進入開發時也不要呼叫。',
].join('\n')

export const reviewPrompt = (kind: 'review' | 'story', partner: Partner | undefined): string => {
  const work =
    partner === undefined
      ? '這個點子的開發已經告一段落。'
      : `這個點子的開發已經在 session ${partner.id}${partner.title === '' ? '' : `（${partner.title}）`} 告一段落，需要細節時可以查那個 session 的紀錄。`

  return kind === 'review'
    ? `${work}請用 product-loop 的 review-outcome skill 回顧成果。如果還沒上線，或上線時間太短看不出成效，直接告訴我該等到什麼時候、先記錄哪些數據。`
    : `${work}請用 product-loop 的 project-story skill 把它整理成作品集與面試素材。`
}
