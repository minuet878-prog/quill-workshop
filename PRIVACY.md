# 隱私權說明 / Privacy

最後更新 / Last updated: 2026-12-15

## 中文

quill-workshop 是一個純本機運行的 Claude Code 介面主題 mod，本身不經營任何伺服器，不發送任何網路請求，也不讀寫你的任何本機檔案。作者不會收到、看到或保存你的任何資料。

- **運作方式**：本 mod 僅在記憶體中觀察目前啟動的 skill 名稱與工具名稱（例如 `Read`、`Edit`、`Bash`），用來切換工坊像素場景與顯示簡短狀態字樣（例如「翻閱典籍」）；你點擊工坊背景時，也會用點擊位置判斷點到哪個角色，用完不保存。工坊主題本身**不會**讀取、記錄或傳送你的對話內容、程式碼、工具參數或輸出結果。
- **儲存的資料**：僅在目前 Claude Code 工作階段的 plugin 狀態中保存輕量介面欄位（`scene`、`mood`、`emote`、`sky`、`activity`、`quip`、`catPets`、`owlPets`、`beat`、`combo`、`errStreak`、`fortuneIdx`、`barOpen`、`drawing`、`knocks`），用於記住目前工坊場景、親密度彩蛋、連擊特效與狀態列開關。
- **過場（dream-loop）**：一起安裝的 dream-loop 會檢查你送出的訊息裡有沒有交接記號 `[dream-loop from=…]`，其他內容不保存。進入開發時，它會請 Claude 把點子摘要交給新的 session；你輸入指令後附上的話會放進這段交接指示。它會在本機保存目前階段、另一個 session 的編號與標題，用來互相叫醒。在 macOS 上按「回工坊」時，它會在本機執行 `open`，用 app 自己的 `claude://` 連結打開工坊的 session，連結裡只有那個 session 的編號。
- **傳送的資料**：本 mod 不會把資料傳給作者或第三方；交接內容和平常的對話一樣由 Claude 處理。本 mod 不含任何外部連線或遙測（telemetry）。
- **保存與刪除**：停用或移除本 plugin 即可完全清除。
- **對象**：本 plugin 不以未滿 18 歲的使用者為對象。

## English

quill-workshop is a purely local Claude Code visual theme mod. It runs no servers, makes no network requests, and reads or writes no user files. The author never receives, sees, or stores any of your data.

- **How it works**: the mod only observes the active skill name and tool name (such as `Read`, `Edit`, or `Bash`) in memory to update the pixel-art backdrop and short status label. When you click the backdrop, it uses the click's position to tell which character you clicked, and does not keep it. The workshop theme itself never reads, logs, or transmits your prompts, code, tool inputs, or tool outputs.
- **What is stored**: only lightweight UI state fields (`scene`, `mood`, `emote`, `sky`, `activity`, `quip`, `catPets`, `owlPets`, `beat`, `combo`, `errStreak`, `fortuneIdx`, `barOpen`, `drawing`, `knocks`) inside Claude Code's session plugin state to remember the current workshop scene, familiar intimacy unlocks, combo visual state, and bar toggle.
- **Passages (dream-loop)**: dream-loop, installed along with it, checks the messages you submit for the hand-over mark `[dream-loop from=…]` and keeps nothing else from them. On the way to development it asks Claude to pass a summary of the idea to a new session, and includes any words you typed after the command. It keeps the current phase and the other session's id and title on your machine, so that the two can wake each other. On macOS, pressing "回工坊" (back to the workshop) runs `open` on your machine with the app's own `claude://` link, which carries only that session's id.
- **What is sent**: nothing goes to the author or a third party; the hand-over is handled by Claude like the rest of your conversation. The mod contains no network calls or telemetry.
- **Retention and deletion**: disable or uninstall the plugin to remove it completely.
- **Audience**: this plugin is not intended for people under 18.

## 聯絡 / Contact

請在 GitHub 開 issue / Open an issue on GitHub: https://github.com/minuet878-prog/quill-workshop/issues
