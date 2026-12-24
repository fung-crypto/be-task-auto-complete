**繁體中文** ｜ [简体中文](README.zh-CN.md) ｜ [日本語](README.ja.md) ｜ [English](README.en.md) ｜ [Tiếng Việt](README.vi.md)

## [⬇ 下載插件（ZIP）](https://github.com/fung-crypto/be-task-auto-complete/archive/refs/heads/main.zip)

https://github.com/fung-crypto/be-task-auto-complete/archive/refs/heads/main.zip

# BE 任務自動完成

Chrome 擴充功能：在 Best-Estate（`agent.best-estate.jp`）的任務列表，自動把任務勾選為「対応済み」（已完成）。

> **安裝前請注意：** 預設開啟「自動完成」，四個優先度（HIGHEST／HIGH／MEDIUM／LOW）全部處理。安裝後一打開任務列表就會立刻開始完成任務。不想這樣的話，請馬上在側邊欄取消「自動完成」。

## 安裝步驟

**步驟 1：下載**
在這個 GitHub 頁面按綠色 **Code** 按鈕 → **Download ZIP**。

**[⬇ 直接下載 ZIP](https://github.com/fung-crypto/be-task-auto-complete/archive/refs/heads/main.zip)**（按一下就下載，不用登入）

<img src="images/download.png" alt="按 1 Code → 2 Download ZIP" width="480">

**步驟 2：解壓縮**
在 ZIP 上按右鍵 → **解壓縮全部**。（Mac：按兩下 ZIP。）解壓縮後的資料夾請放在固定位置，不要刪除或移動（Chrome 會直接讀取它）。

![擴充功能頁：1 開發人員模式、2 載入未封裝項目、3 安裝完成](images/extensions.png)

**步驟 3：** 在網址列輸入 `chrome://extensions`，按 Enter。

**步驟 4：** 開啟右上角的 **開發人員模式**。

**步驟 5：** 按左上角 **載入未封裝項目** → 選擇直接包含 `manifest.json` 的資料夾。

**步驟 6：** 擴充功能頁出現「BE任務 MEDIUM 自動完成」即完成。

## 使用方法

**步驟 1：** 登入 Best-Estate，打開任務列表（`/tasks`）。已經開著就按 F5（Mac 按 ⌘R）。

**步驟 2：** 按右下角的「☑ 任務自動完成」按鈕（或工具列圖示）打開側邊欄。

![側邊欄](images/sidebar.png)

**步驟 3：** 在「要處理的優先度」取消不想自動完成的項目。

**步驟 4：** 選擇模式：
- 勾選「自動完成」：開啟或換頁時自動處理目前這一頁。
- 按「一鍵全部完成」：從第 1 頁處理到最後一頁。

**步驟 5：** 查看下方訊息確認結果；如有失敗，再按一次。

## 側邊欄

按工具列上的擴充功能圖示開啟（找不到圖示就按拼圖按鈕）。

- 語言：繁體中文／简体中文／日本語／English／Tiếng Việt
- **開啟未完成任務**：前往 `/tasks?status=pending`
- 右下角按鈕可在側邊欄關閉或重新顯示

## 常見問題

**看不到按鈕？** 確認網址是 `agent.best-estate.jp/tasks`，再重新整理。

**想停止？** 在側邊欄按紅色 **■ 停止**：會停止批次處理並關閉「自動完成」（正在處理的那一個會先做完）。

**網站改版後失效？** 本功能依賴頁面上的核取方塊與日文按鈕文字，可能需要更新。

## 更新與權限

以新檔案覆蓋原資料夾即可，會自動重新載入。只在 `agent.best-estate.jp` 運作；權限為 `alarms`、`storage`、`sidePanel`。不會把資料傳到外部。
