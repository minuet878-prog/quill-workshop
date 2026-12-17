# 完整流程：product-loop × 奎爾的工坊

這份文件說明三個部分怎麼接在一起：

| 部分 | 在哪裡 | 負責什麼 |
| :-- | :-- | :-- |
| [product-loop](https://github.com/minuet878-prog/product-loop-skills) | 另一個 repo | 工作流程本身：五個 skill，純文字指示，不含程式 |
| quill-workshop | 本 repo 根目錄 | 工坊的畫面：場景、咒語列、小夥伴 |
| dream-loop | 本 repo 的 [`dream-loop/`](../dream-loop) | 過場與交接：決定工坊何時開門，並把開發帶到新的 session |

三者都能單獨存在。product-loop 不知道有主題；兩個 mod 靠 skill 的名稱認出流程走到哪裡。

## 裝了什麼會發生什麼

| 安裝 | 結果 |
| :-- | :-- |
| 只有 product-loop | 五個 skill 照常運作，畫面不變 |
| 只有 quill-workshop | dream-loop 會自動一起安裝。工坊平常不開門，輸入 `/workshop` 才打開 |
| 兩個都裝 | 下面的完整流程，不需要任何設定 |

## 流程

```mermaid
flowchart TD
  none["一般畫面"] -->|"使用 product-loop 的 skill，或輸入 /workshop"| shop["奎爾的工坊<br/>idea-potion → find-ideas → shape-idea"]
  shop -->|"同意進入開發，或輸入 /grill-with-docs 等"| close["闔眼（4 秒）"]
  close --> sleep["工坊熄燈，等待"]
  close -->|"Claude 寫好簡報，開新 session"| boot["開機（3.2 秒）"]
  subgraph dev["新的 session"]
    boot --> bit["黑白位元世界<br/>grill → spec → implement → review"]
    bit -->|"/retro 做完，或按「醒來」"| wake["睜眼（4 秒）"]
    wake --> dawn["天亮了"]
  end
  dawn -.->|"留一句話給工坊"| sleep
  sleep --> open["睜眼（4 秒）"]
  open --> back["歡迎回到工坊<br/>review-outcome 或 project-story"]
  back -->|"新的痛點"| shop
```

1. **工坊開門**：使用五個 product-loop skill 的任何一個，工坊就打開，場景換成那個 skill 的咒語。
2. **入睡**：有兩個入口。
   - 在工坊裡輸入 `/grill-me`、`/grill-with-docs`、`/to-spec`、`/to-tickets`、`/wayfinder`、`/implement` 或 `/implement-spec`。
   - shape-idea 收尾時同意進入開發，Claude 會呼叫 `fall_asleep`。單獨使用 `grilling` 不會觸發。
3. **交接**：Claude 把點子的摘要、「留給夢境的問題」和要先做的實驗寫成簡報，開一個新的 session。簡報第一行是 `[dream-loop from=…]`，新 session 靠它認出自己是夢境。
4. **位元世界**：開發在新 session 進行，畫面會自動切過去。游標在輸入框裡時 app 不允許切換，改按「進入夢境」。
5. **醒來**：`/retro` 做完或按「醒來」，開發的 session 天亮，原本的工坊也在幾秒內醒來。按「回工坊」就直接切回去（macOS；其他系統會改貼連結）。
6. **回到工坊**：輸入框上方出現「回溯鏡：看成果」（review-outcome）與「吟遊詩：寫故事」（project-story），接上迴圈的後半段。

## 工坊和夢境的分工

dream-loop 會在 shape-idea 後面附上這份分工。只裝 product-loop 時沒有夢境可以交接，shape-idea 照原本的步驟進行。

| | 工坊（shape-idea） | 夢境（開發 session） |
| :-- | :-- | :-- |
| 問什麼 | 給誰用、解決什麼、要看到什麼、不能接受什麼、風險、範圍、成功標準 | 技術選擇、資料怎麼存、規則細項、例外狀況、怎麼測試 |
| 做什麼 | 只寫摘要和紀錄，不寫程式也不做原型 | 先做實驗，再 grill、寫規格，確認後才實作 |

工坊裡想到的實作問題會記進 `docs/shape-idea.md` 的「留給夢境的問題」，交接時整份帶過去。

find-ideas 也會附上一段規則：在那裡說「開工」「做」，代表選定點子並接到 shape-idea，不會直接寫程式。要寫程式才能做的驗證寫進點子簡報，留給夢境先做。

### 搭配 UI skill（選用）

點子有畫面、又裝了 [ui-feel-skills](https://github.com/minuet878-prog/ui-feel-skills) 時才會用到：

- **工坊**：找參照物時用 `ui-feel` 查收藏或開挑選頁，選好的喜好寫進摘要。
- **夢境**：感覺說不清楚用 `ui-feel`，改到多頁前用 `ui-tryout`，增改畫面文字用 `ui-trim`。

## 需要的環境

- 過場動畫與場景只在 Claude 桌面與手機 app 顯示。自動開新 session 只有桌面 app 可用，其他環境會留在原本的 session 繼續。
- 開發階段的 skill 來自 [Matt Pocock 的 skills](https://github.com/mattpocock/skills)，不是必要條件。沒有安裝時，新 session 會直接一題一題把需求問清楚，結束時按「醒來」即可。
- 兩個 session 都要載入這兩個 mod。安裝範圍選 `user` 就會自動符合。

想先看一次動畫，輸入 `/dream 預覽`（約 28 秒，不會開新的 session）。

## 給維護者：兩個 repo 之間的約定

改動下面任何一項時，另一邊也要跟著改。

| 約定 | 定義的地方 | 用到的地方 |
| :-- | :-- | :-- |
| 五個 skill 的名稱 | product-loop `skills/*/SKILL.md` | `hooks/spells.ts`、`dream-loop/hooks/script.ts` 的 `PRODUCT_LOOP` |
| 點子摘要的位置 `docs/shape-idea.md` | product-loop `shape-idea` | `dream-loop/hooks/script.ts` 的 `handoff` |
| find-ideas 的步驟編號與內容 | product-loop `find-ideas` | `dream-loop/hooks/script.ts` 的 `FIND_NOTE` |
| shape-idea 的步驟編號與內容 | product-loop `shape-idea` | `dream-loop/hooks/script.ts` 的 `SHAPE_NOTE` |
| UI skill 的名稱，以及 `ui-feel` 的「挑風格」 | ui-feel-skills | `dream-loop/hooks/script.ts` 的 `SHAPE_NOTE`、`handoff` |
| 開發 skill 的名稱 | Matt Pocock 的 skills | `dream-loop/hooks/script.ts` 的 `DEVELOPMENT`、`OPENERS` |

兩個 mod 之間只靠 plugin 狀態溝通，所以哪一個先載入都可以：

| 狀態 | 誰寫 | 意思 |
| :-- | :-- | :-- |
| `dream-loop.phase` | dream-loop | 目前在哪一段。不是 `workshop` 時，工坊不畫咒語列 |
| `dream-loop.isBack` | dream-loop | 剛從夢裡回來，咒語列讓位給「歡迎回到工坊」 |
| `quill-workshop.knocks` | quill-workshop | 工坊關著時有人輸入 `/workshop`，請 dream-loop 開門 |
| `quill-workshop.drawing` | quill-workshop | 闔眼或睜眼那一刻的場景，讓眼皮蓋在上面 |

不要改成依賴 hook 的先後順序：從 marketplace 安裝時，宣告相依的 quill-workshop 會排在外層；用本機資料夾載入時，則可能相反。

測試請跑 `./scripts/test.sh`，它會分別測兩個 mod。
