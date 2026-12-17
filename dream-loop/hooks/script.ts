import type { Partner } from '../types'

const bare = (skill: string): string => skill.slice(skill.lastIndexOf(':') + 1)

const PRODUCT_LOOP = new Set(['idea-potion', 'find-ideas', 'shape-idea', 'review-outcome', 'project-story'])

// Typed by the person, each begins development. `grilling` is not one of them: it also
// serves to talk an idea over, before there is anything to develop.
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
    '   - `prompt` 也要寫明：實作細節都在那邊問。「留給夢境的問題」整份附上，作為 grill 的題目；要先驗證的實驗排在寫規格之前，判準一起附上；規格經使用者確認後才實作。',
    '   - 成品有畫面時，`prompt` 再加上：「畫面喜好」的內容，以及有裝才用的三個 skill：感覺說不清楚時用 `ui-feel`；改到 2 頁以上或換共用樣式前用 `ui-tryout`，先做一頁走過再推；新增或改寫畫面文字前用 `ui-trim`。專案的設計規範優先。沒有畫面就不要提。',
    '3. 不要呼叫 `mcp__ccd_window__open_session_in`：dream-loop 會自己切過去，切不過去時輸入框上方有「進入夢境」按鈕。',
    '4. 最後只回一兩句話，說明已經入夢，並附上那個 session 的連結：`[標題](#session_id)`。之後若收到那個 session 的進度通知，一句話回報即可。',
    '',
    `如果這個環境沒有 \`start_session\` 工具，就說明原因，改在這裡${opener}。`,
    said === '' ? '' : `\n使用者啟動時附上的話：${said}`,
  ].join('\n')
}

/** Added to shape-idea, so that agreeing to go on begins the dream. */
const SHAPE_NOTE = [
  '',
  '## 夢境迴圈',
  '',
  '這個 session 是工坊，只決定「做什麼、為什麼」。「怎麼做」留給夢境裡的開發 session。下面的分工優先於前面各步驟的寫法：',
  '',
  '- **在這裡問：** 使用者是誰、問題是什麼、參照物、使用者看到什麼和做得到什麼、不能接受什麼、風險、範圍、成功標準。',
  '- **不在這裡問：** 技術選擇、架構、資料怎麼存、檔案放哪、規則細項和數字上限、例外狀況怎麼處理、怎麼測試、怎麼拆工作。想到就記進 `docs/shape-idea.md` 的「留給夢境的問題」，一行一題，可附推薦，但不要問使用者。',
  '- **判斷方法：** 換一個答案，第一版要不要做、做給誰、怎樣算成功會跟著變，才在這裡問。不會變就留給夢境。',
  '- **步驟二（參照物），點子有使用者會看到的畫面時：** 有 `ui-feel` 這個 skill 才做。先讀它的收藏和詞彙本（位置寫在 `ui-feel` 說明檔的開頭），把相關的喜好複述給使用者確認。還是不清楚喜歡什麼，就問要不要用 `ui-feel` 的「挑風格」開挑選頁。在這裡只用「挑風格」，不做能操作的小樣，也不比較版面；使用者說先不選就繼續。選定的「喜歡、不喜歡」記進 `docs/shape-idea.md` 的「畫面喜好」。沒有畫面的點子整段跳過。',
  '- **步驟三：** 在這裡只問產品層面，最多 5 題，不要執行 `grilling` 或 `grill-me`。完成標準改成「範圍和成功標準寫得出來」。',
  '- **步驟四（技術詞彙表）：** 跳過，由夢境在碰到時再解釋。',
  '- **步驟五：** 照做，但技術上的坑只列會推翻整個點子的，其他記進「留給夢境的問題」。',
  '- **步驟七（實驗）：** 不在這裡做。只寫下要驗證什麼、成功和失敗的判準，列為夢境的第一件事。',
  '- 在這裡不寫程式、不做 skill、不做原型，也不改專案檔案，只寫 `docs/shape-idea.md`、點子清單、使用者輪廓，以及 `ui-feel` 的收藏和挑選頁。使用者在這裡要求開始做，就當作同意進入開發。',
  '',
  '步驟六定案並整理好摘要後，用一題問使用者要不要入夢。使用者同意進入開發（grill、spec、實作）時，立刻呼叫 `mcp__dream-loop__fall_asleep`，照它回覆的步驟交接到新的 session，不要先在這裡問第一題。還沒同意時不要呼叫。',
].join('\n')

/** Added to find-ideas, so that asking to build leads to shape-idea and never to code. */
const FIND_NOTE = [
  '',
  '## 夢境迴圈',
  '',
  '這個 session 是工坊，只找點子和選點子。下面的規則優先於前面各步驟的寫法：',
  '',
  '- **順序固定：** find-ideas → shape-idea → 入夢，到新的 session 先 grill、再寫 spec，使用者確認後才實作。',
  '- **使用者說「開工」「做」「做測試版」，或直接指定一個做法時：** 意思是選定這個點子，不是要你在這裡寫程式。把點子簡報和點子清單存好，再用 Skill 工具執行 `shape-idea`，把簡報路徑交給它。還沒做完的步驟，用一句話說明跳過的風險就好。',
  '- **在這裡不寫程式、不做 skill、不做原型，也不提議這些事。** 只讀資料的小工具、測試面板、可行性實驗都算寫程式。可以查文件、讀現有資料來判斷做不做得到。',
  '- **步驟五、六的驗證分兩種：** 不用寫程式的（問人、人工代打、用現成工具拼湊）可以在 shape-idea 之前做。要寫程式才能驗證的，不要在這裡做，也不要擋住 shape-idea；把要驗證什麼、成功和失敗的判準寫進點子簡報，留給夢境當第一件事。',
].join('\n')

const NOTES: Record<string, string> = { 'find-ideas': FIND_NOTE, 'shape-idea': SHAPE_NOTE }

/** What the workshop adds to a product-loop skill's own text, if anything. */
export const workshopNote = (skill: string): string | undefined => NOTES[bare(skill)]

export const reviewPrompt = (kind: 'review' | 'story', partner: Partner | undefined): string => {
  const work =
    partner === undefined
      ? '這個點子的開發已經告一段落。'
      : `這個點子的開發已經在 session ${partner.id}${partner.title === '' ? '' : `（${partner.title}）`} 告一段落，需要細節時可以查那個 session 的紀錄。`

  return kind === 'review'
    ? `${work}請用 product-loop 的 review-outcome skill 回顧成果。如果還沒上線，或上線時間太短看不出成效，直接告訴我該等到什麼時候、先記錄哪些數據。`
    : `${work}請用 product-loop 的 project-story skill 把它整理成作品集與面試素材。`
}
