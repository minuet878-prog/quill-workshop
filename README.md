# 奎爾的工坊（quill-workshop）

把 Claude Code 變成產品魔法師「奎爾」的 8-bit 工坊：紫色石牆、琥珀色燭光。搭配 [product-loop-skills](https://github.com/minuet878-prog/product-loop-skills) 使用時，場景會跟著正在施展的咒語變化。

![夜裡的像素風工坊](assets/workshop.png)

## 咒語與場景

| Skill | 咒語 | 奎爾身旁的法器 |
| :-- | :-- | :-- |
| `idea-potion` | 魔藥工坊 | 洋紅色的大釜 |
| `find-ideas` | 探痛術 | 映出閃電的水晶球 |
| `shape-idea` | 顯形術 | 魔法陣上逐漸成形的方塊 |
| `review-outcome` | 回溯鏡 | 映出沙漏的魔鏡 |
| `project-story` | 吟遊詩 | 飄出音符的書 |

![五個咒語的場景](assets/spells.png)

輸入框上方會顯示目前的咒語，按「收工」回到平常的工坊。沒有安裝 product-loop-skills 也能使用，只是場景不會切換。

## 安裝

在終端機的 Claude Code 對話中輸入：

```
/plugin install quill-workshop --marketplace minuet878-prog/quill-workshop
```

出現 `Add marketplace?` 時輸入 `y`，再選擇安裝範圍（user 代表所有對話都套用）。

或直接在 shell 執行：

```
claude plugin install quill-workshop --marketplace minuet878-prog/quill-workshop
```

在 Claude 桌面版：按輸入框旁的「+」→ Plugins → Add marketplace，填入 `minuet878-prog/quill-workshop`，再按 Add plugin。

## 使用須知

- 完整場景、配色和訊息框樣式為桌面版設計。終端機只會顯示咒語列和等待文字。
- 這是夜間場景，會固定使用深色模式。
- 音效要先按對話標題列的喇叭才會播放。
- 畫面沒有變化時，輸入 `/workshop` 會重新套用主題，並說明主題有沒有畫出來。

## 授權

[MIT](LICENSE)
