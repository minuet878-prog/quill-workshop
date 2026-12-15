<div align="center">

# 奎爾的工坊（quill-workshop）

**把 Claude 變成產品魔法師「奎爾」的 8-bit 像素風夜間魔法書房**

紫色石牆 · 琥珀燭光 · 黑貓與貓頭鷹小夥伴 · 隨咒語與施法狀態即時變化

[![License: MIT](https://img.shields.io/badge/license-MIT-0F6E56.svg)](LICENSE)
[![Claude Code mod](https://img.shields.io/badge/Claude%20Code-theme%20mod-7F77DD.svg)](#安裝與使用)
[![Scenes](https://img.shields.io/badge/scenes-6-E8A33A.svg)](#咒語與場景)

**繁體中文** · [English](README.en.md)

</div>

<br>

<p align="center">
  <img src="assets/workshop.png" alt="夜裡的像素風魔法師工坊，有窗外夜空、燭台、書架黑貓、貓頭鷹、星象儀與奎爾" width="900">
</p>

搭配 [product-loop-skills](https://github.com/minuet878-prog/product-loop-skills) 使用時，工坊會跟著正在施展的咒語自動切換，並在進入開發時播放過場；沒有安裝 `product-loop-skills` 也能單獨使用，輸入 `/workshop` 打開工坊並手動切換場景。

## 夢境迴圈（dream-loop）：從點子到開發的過場

這個 repo 包含兩個 mod：**quill-workshop** 是工坊的畫面，**[dream-loop](dream-loop/README.md)** 負責過場，把 product-loop 的流程演成一場夢。安裝 quill-workshop 時，dream-loop 會自動一起安裝。

<p align="center">
  <img src="assets/dream.png" alt="過場的四個畫面：眼皮在工坊裡闔上、黑白的位元世界、睜開眼睛、天亮" width="900">
  <br>
  <sub>左上：在工坊裡闔眼 · 右上：位元世界 · 左下：睜開眼睛 · 右下：天亮了</sub>
</p>

和 product-loop 一起使用時，過場會自動套用，不需要設定：

1. 使用 product-loop 的 skill 時，**工坊開門**；平常的對話維持 app 原本的樣子。
2. 點子成形、進入開發時，眼皮慢慢**闔上**，Claude 把摘要交接到一個新的 session。
3. 新 session 是黑白的**位元世界**，專心開發。
4. `/retro` 做完或按「醒來」，**天亮了**，原本的工坊同時醒來，接著回顧成果或整理作品集。

也可以用 `/dream` 指令手動控制：

| 指令 | 作用 |
| :-- | :-- |
| `/dream` | 顯示目前在哪一段 |
| `/dream 預覽` | 播一輪動畫（約 28 秒），不開新的 session |
| `/dream 入睡` | 直接進入開發 |
| `/dream 醒來` | 結束夢境 |
| `/dream 工坊`、`/dream 位元`、`/dream 關閉` | 手動切換畫面 |

過場動畫只在 Claude 桌面與手機 app 顯示，自動開新 session 只有桌面 app 可用。完整流程與整合方式見 [docs/product-loop-flow.md](docs/product-loop-flow.md)。

## 工坊特色

- **更細緻的 16-bit 繪畫風像素光影**：以高解析像素網格繪製紫色暮空群山、發光湖霧、斜射月光束與營火暖光暈，並維持中間對話區清爽易讀。
- **活靈活現的小夥伴與互動**：
  - **貓頭鷹**：平常會眨眼、歪頭張望與偶爾拍翅抖羽；工具執行或互動時會展開雙翅、叼起封蠟羊皮紙並飄出音符。
  - **黑貓**：平常會搖尾巴打盹冒出 `Zzz`；互動時會瞇眼微笑並飄出粉紅像素愛心。
  - **直接點**場景裡的黑貓、貓頭鷹或奎爾就會有反應（桌面版，限沒有被對話或側邊欄蓋住的地方），也可以輸入 `/workshop 摸貓`、`/workshop 逗鳥` 觸發專屬動畫；奎爾的吐槽會出現在他頭上的像素對話框裡。
- **全場咒語連動**：切換 5 種咒語時，右下角法器、奎爾舉杖動作、法杖寶石顏色、窗外夜空（極光／閃電／星象／銀月／流星）與魔力塵埃會同步切換。
- **依 Claude 運作狀態即時反應**：執行工具時奎爾腳下亮起魔法陣、貓頭鷹展翅送信、黑貓睜眼盯場，並顯示「翻閱典籍」「抄寫卷軸」「驅動機關」「眺望星象」等提示；工具出錯時法杖會冒煙吐槽。
- **純本機零連線**：不發送任何網路請求，也不讀寫使用者檔案（詳見 [隱私權說明](PRIVACY.md)）。

## 咒語與場景

| Skill | 咒語 | 奎爾身旁的法器 | 窗外夜空變化 |
| :-- | :-- | :-- | :-- |
| `idea-potion` | 魔藥工坊 | 沸騰冒泡的洋紅大釜 | 紫紅極光帶 |
| `find-ideas` | 探痛術 | 閃動雷電的水晶球 | 遠方閃電夜空 |
| `shape-idea` | 顯形術 | 魔法陣上逐漸成形的方塊 | 暮金星象連線 |
| `review-outcome` | 回溯鏡 | 映出沙漏的雕花魔鏡 | 銀白滿月與薄霧 |
| `project-story` | 吟遊詩 | 飄出音符與羽毛筆的魔導書 | 劃過夜空的流星 |

<p align="center">
  <img src="assets/spells.png" alt="五個咒語對應的像素風場景與奎爾舉杖施法動作" width="900">
</p>

## 安裝與使用

本外掛透過 GitHub Marketplace 獨立發佈，可透過以下任一方式一鍵安裝：

### 終端機（Claude Code 對話中）

```bash
/plugin install quill-workshop --marketplace minuet878-prog/quill-workshop
```

過場用的 [dream-loop](dream-loop/README.md) 會自動一起安裝。出現 `Add marketplace?` 時輸入 `y`，再選擇安裝範圍（`user` 代表所有對話都套用）。

### 或直接在 Shell 執行

```bash
claude plugin install quill-workshop --marketplace minuet878-prog/quill-workshop
```

### Claude 桌面版

按輸入框旁的 **+** → **Plugins** → **Add marketplace**，填入 `minuet878-prog/quill-workshop`，再按 **Add plugin** 即可套用主題。

---

### `/workshop` 指令與彩蛋

- `/workshop`：打開工坊、重新套用主題，並顯示目前繪製狀態、親密度與工坊資訊。
- `/workshop 魔藥`（或 `探痛`、`顯形`、`回溯`、`吟遊`、`收工`；亦支援英文 `potion`、`find`、`shape`、`review`、`story`、`idle`）：隨時手動切換場景。
- `/workshop 摸貓`（`cat`）與 `/workshop 逗鳥`（`owl`）：摸摸書架黑貓或逗逗貓頭鷹；各自每互動滿 **5 次**觸發一次隱藏彩蛋，之後重新計數（黑貓臉紅愛心雨／貓頭鷹戴上迷你魔法帽）。
- `/workshop 占卜`（`fortune`）：點亮水晶球，抽一張今日奎爾開發運勢籤。
- `/workshop 血月`（`bloodmoon`）：切換窗外深夜血月（凌晨 00:00–04:59 啟動也會自動觸發）。
- 秘密彩蛋場景：`/workshop coffee`（深夜特調咖啡杯）、`/workshop party`（霓虹魔藥派對）、`/workshop bug`（玻璃罐除蟲標本）。
- `/workshop bar`：開關輸入框上方的工坊常駐列，待機時也會顯示目前場景與狀態。

> 隱藏小驚喜：滑鼠移到書架上的**骷髏頭**、**螢光菇玻璃罩**、**窗外夜空**與**牆上鍊金卷軸**都有隱藏微互動；連續呼叫工具 5 次還會觸發雙色「魔力過載」法陣！

輸入框上方的咒語列會顯示目前咒語與即時施法狀態，輸入 `/workshop 換場景` 可依序切換，按「收工」回到平常的工坊。

## 使用須知

- 完整像素場景、配色與 16-bit 訊息框樣式為桌面版設計；終端機環境會顯示咒語狀態列與動態等待文字（例如「熬煮中・翻閱典籍」）。
- 本主題為夜間場景，會固定使用深色模式。
- 8-bit 音效需先開啟對話標題列的喇叭圖示才會播放。
- 若畫面沒有出現變化，輸入 `/workshop` 可重新套用主題並檢視原因。

## 授權與隱私

- 授權：[MIT](LICENSE)
- 隱私權說明：[PRIVACY.md](PRIVACY.md)
