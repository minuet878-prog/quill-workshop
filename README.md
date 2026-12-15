<div align="center">

# 奎爾的工坊（quill-workshop）

**把 Claude 變成產品魔法師「奎爾」的 8-bit 像素風夜間魔法書房**

紫色石牆 · 琥珀燭光 · 黑貓與貓頭鷹小夥伴 · 隨咒語與施法狀態即時變化

[![License: MIT](https://img.shields.io/badge/license-MIT-0F6E56.svg)](LICENSE)
[![Claude Code mod](https://img.shields.io/badge/Claude%20Code-theme%20mod-7F77DD.svg)](#怎麼用)
[![Scenes](https://img.shields.io/badge/scenes-6-E8A33A.svg)](#咒語與場景)

**繁體中文** · [English](README.en.md)

</div>

<br>

<p align="center">
  <img src="assets/workshop.png" alt="夜裡的像素風魔法師工坊，有窗外夜空、燭台、書架黑貓、貓頭鷹、星象儀與奎爾" width="900">
</p>

搭配 [product-loop-skills](https://github.com/minuet878-prog/product-loop-skills) 使用時，工坊會跟著正在施展的咒語自動切換；沒有安裝 `product-loop-skills` 也能單獨使用，並透過 `/workshop` 手動切換場景。

## 工坊特色

- **維持中間對話區清爽**：豐富細節集中在左右兩側與頂部木樑框景（窗外夜空、壁掛燭台、書架上搖尾巴的黑貓、羽毛筆小凳、棲架上的貓頭鷹、晃動星象儀與鍊金卷軸），不干擾閱讀。
- **全場咒語連動**：切換 5 種咒語時，右下角法器、奎爾舉杖動作、法杖寶石顏色、窗外夜空（極光／閃電／星象／銀月／流星）與魔力塵埃會同步切換。
- **依 Claude 運作狀態即時反應**：沒開 skill 時也能動起來——執行工具時奎爾腳下亮起魔法陣、粒子加速、黑貓睜眼，並將動作轉成「翻閱典籍」「抄寫卷軸」「驅動機關」「眺望星象」等魔法提示；工具出錯時法杖會冒煙吐槽。
- **16-bit RPG 像素訊息框與復古音效**：帶立體像素邊框的對話氣泡，以及輕柔的 8-bit 方波音效提示。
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

## 怎麼用

在 Claude 桌面版開啟輸入框旁的 **+** → **Plugins**，加入並啟用 **Quill's Workshop** 即可套用主題。

啟用後可以使用 `/workshop` 指令控制工坊：

- `/workshop`：重新套用主題，並顯示目前繪製狀態與工坊資訊。
- `/workshop 魔藥`（或 `探痛`、`顯形`、`回溯`、`吟遊`、`收工`；亦支援英文 `potion`、`find`、`shape`、`review`、`story`、`idle`）：隨時手動切換場景。
- `/workshop bar`：開關輸入框上方的工坊常駐列，待機時也能直接按「換場景」逛工坊。

輸入框上方的咒語列會顯示目前咒語與即時施法狀態，按「換場景」可依序切換，按「收工」回到平常的工坊。

## 使用須知

- 完整像素場景、配色與 16-bit 訊息框樣式為桌面版設計；終端機環境會顯示咒語狀態列與動態等待文字（例如「熬煮中・翻閱典籍」）。
- 本主題為夜間場景，會固定使用深色模式。
- 8-bit 音效需先開啟對話標題列的喇叭圖示才會播放。
- 若畫面沒有出現變化，輸入 `/workshop` 可重新套用主題並檢視原因。

## 授權與隱私

- 授權：[MIT](LICENSE)
- 隱私權說明：[PRIVACY.md](PRIVACY.md)
