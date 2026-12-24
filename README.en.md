[繁體中文](README.md) ｜ [简体中文](README.zh-CN.md) ｜ [日本語](README.ja.md) ｜ **English** ｜ [Tiếng Việt](README.vi.md)

## [⬇ Download the extension (ZIP)](https://github.com/fung-crypto/be-task-auto-complete/archive/refs/heads/main.zip)

https://github.com/fung-crypto/be-task-auto-complete/archive/refs/heads/main.zip

# BE Task Auto-Complete

A Chrome extension that automatically marks tasks as done on the Best-Estate (`agent.best-estate.jp`) task list. The screen is in Chinese by default; choose English in the sidebar. Chinese labels are shown in brackets.

> **Read before installing:** auto-complete is ON by default for all four levels (HIGHEST / HIGH / MEDIUM / LOW). It starts completing tasks as soon as you open the task list. To stop this, untick **Auto-complete** (自動完成) in the sidebar.

## Install, step by step

**Step 1: Download.** On this GitHub page, click the green **Code** button → **Download ZIP**.

**[⬇ Download ZIP directly](https://github.com/fung-crypto/be-task-auto-complete/archive/refs/heads/main.zip)** (no sign-in needed)

<img src="images/download.png" alt="Click 1 Code, then 2 Download ZIP" width="480">

**Step 2: Unzip.** Right-click the ZIP → **Extract All** → **Extract**. (Mac: double-click the ZIP.) Keep the folder where it is; Chrome reads it directly, so do not delete or move it.

![Extensions page: 1 Developer mode, 2 Load unpacked, 3 the installed extension](images/extensions.png)

**Step 3: Open the extensions page.** Type `chrome://extensions` in the address bar and press Enter.

**Step 4: Turn on Developer mode** using the switch at the top right.

**Step 5: Load it.** Click **Load unpacked** at the top left → choose the folder that directly contains `manifest.json` → **Select Folder**.

**Step 6: Check.** The extension **BE Task Auto-Complete** (BE任務 MEDIUM 自動完成) should appear on the extensions page.

## Use, step by step

**Step 1:** Sign in to Best-Estate and open the task list (`/tasks`). If it is already open, press F5 (⌘R on Mac).

**Step 2:** Click the **☑ Task Auto-Complete** button at the bottom right (or the toolbar icon) to open the sidebar.

![The sidebar](images/sidebar.png)

**Step 3:** Under **Levels to process** (處理嘅等級), untick the levels you do not want completed.

**Step 4:** Choose a mode:
- Tick **Auto-complete on load / page change** (自動完成（載入／換頁時）) to complete the current page each time you open or change pages.
- Click **Complete all** (一鍵全部完成) to work from page 1 to the last page.

**Step 5:** Read the message under **Complete all**. It shows how many tasks were completed or failed. If any failed, click the button again.

## Sidebar

Click the extension icon in the toolbar to open it (if you cannot see the icon, pick it from the puzzle-piece button).

- Switch language: 繁體中文 / 简体中文 / 日本語 / English / Tiếng Việt
- **Open pending tasks** goes to `/tasks?status=pending`
- Change auto-complete and levels, or click **Complete all**
- Hide or show the button on the page

## Troubleshooting

**No button:** check the address is `agent.best-estate.jp/tasks`, then reload.

**To stop:** click the red **■ Stop** button in the sidebar. It stops the run and turns auto-complete off (the task in progress still finishes).

**Stops working after a site update:** the extension relies on the page's checkboxes and Japanese button text, so it may need updating.

## Updating

Overwrite the same folder with the new files. The extension checks the version every 30 seconds and reloads itself.

## Permissions

Runs only on `agent.best-estate.jp` and uses the `alarms` (version check), `storage` (settings) and `sidePanel` (sidebar) permissions. It sends no data anywhere else.
