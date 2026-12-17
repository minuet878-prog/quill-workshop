# dream-loop 夢境迴圈

把 [product-loop](https://github.com/minuet878-prog/product-loop-skills) 的工作流程演成一場夢，搭配 [奎爾的工坊](https://github.com/minuet878-prog/quill-workshop) 使用。

<p align="center"><img src="../assets/dream.png" alt="過場的四個畫面：闔眼、位元世界、睜眼、天亮" width="720"></p>

1. 用 find-ideas、shape-idea 等 skill 時，奎爾的工坊開門。平常的 session 維持 app 原本的樣子。
2. 在工坊裡輸入 `/grill-me`、`/grill-with-docs`、`/to-spec` 等開發用的 skill，或 shape-idea 收尾時同意進入開發，眼皮會慢慢變重、闔上。
   工坊只談「做什麼、為什麼」；實作細節和要先做的實驗記成清單，留到新的 session 再問、再做。
   在 find-ideas 說「開工」也不會直接寫程式，會先存好點子簡報，再接到 shape-idea。
3. Claude 寫好簡報並開一個新的 session，新 session 進入黑白位元世界。畫面會自動切過去；游標在輸入框裡時 app 不讓它切，改按輸入框上方的「進入夢境」。
4. `/retro` 做完，或按「醒來」，就睜開眼睛，天亮了。按「天亮了」旁邊的「回工坊」，就直接切回工坊；`/retro` 的回覆結尾也會附上工坊連結。直接切換目前只支援 macOS，其他系統或打不開時，Claude 會改貼工坊連結讓你點。
5. 原本的工坊同時醒來，可以接著跑 review-outcome 或 project-story。

| 指令 | 作用 |
| :-- | :-- |
| `/dream 預覽` | 播一輪動畫，不開 session |
| `/dream 入睡` | 直接進入開發 |
| `/dream 醒來` | 結束夢境 |
| `/dream 工坊`、`/dream 位元`、`/dream 關閉` | 手動切換畫面 |

安裝 quill-workshop 時會自動一起安裝，不必另外裝。完整流程與整合方式見 [docs/product-loop-flow.md](../docs/product-loop-flow.md)。

兩個 session 都要載入 dream-loop 和支援它的 quill-workshop。主題只在 Claude 桌面與手機 app 裡顯示，自動開新 session 只在桌面 app 可用。
