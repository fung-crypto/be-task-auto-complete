[繁體中文](README.md) ｜ [简体中文](README.zh-CN.md) ｜ [日本語](README.ja.md) ｜ **English** ｜ [Tiếng Việt](README.vi.md)

# BE Task Auto-Complete

A Chrome extension that automatically marks tasks as done on the Best-Estate (`agent.best-estate.jp`) task list. The screen is in Chinese by default; choose English in the sidebar. Chinese labels are shown in brackets.

> **Read before installing:** auto-complete is ON by default for all four levels (HIGHEST / HIGH / MEDIUM / LOW). It starts completing tasks as soon as you open the task list. To stop this, untick **Auto-complete** (自動完成) in the bottom-right panel.

## Install, step by step

**Step 1: Download.** On this GitHub page, click the green **Code** button → **Download ZIP**.

**Step 2: Unzip.** Right-click the ZIP → **Extract All** → **Extract**. (Mac: double-click the ZIP.) Keep the folder where it is; Chrome reads it directly, so do not delete or move it.

![Extensions page: 1 Developer mode, 2 Load unpacked, 3 the installed extension](images/extensions.png)

**Step 3: Open the extensions page.** Type `chrome://extensions` in the address bar and press Enter.

**Step 4: Turn on Developer mode** using the switch at the top right.

**Step 5: Load it.** Click **Load unpacked** at the top left → choose the folder that directly contains `manifest.json` → **Select Folder**.

**Step 6: Check.** The extension **BE Task Auto-Complete** (BE任務 MEDIUM 自動完成) should appear on the extensions page.

## Use, step by step

**Step 1:** Sign in to Best-Estate and open the task list (`/tasks`). If it is already open, press F5 (⌘R on Mac).

**Step 2:** Find the **Task Auto-Complete** panel (任務自動完成) at the bottom right.

![The panel. Top to bottom: title, Auto-complete switch, levels to process, Complete all button, status message](images/panel.png)

**Step 3:** Under **Levels to process** (處理嘅等級), untick the levels you do not want completed.

**Step 4:** Choose a mode:
- Tick **Auto-complete on load / page change** (自動完成（載入／換頁時）) to complete the current page each time you open or change pages.
- Click **Complete all** (一鍵全部完成) to work from page 1 to the last page.

**Step 5:** Read the message at the bottom of the panel. **Completed N** (完成 N 個) means N tasks were completed; **Failed** (失敗) shows failures. If any failed, click the button again.

## Sidebar

Click the extension icon in the toolbar to open it (if you cannot see the icon, pick it from the puzzle-piece button).

- Switch language: 繁體中文 / 简体中文 / 日本語 / English / Tiếng Việt (the panel on the page follows)
- **Open pending tasks** goes to `/tasks?status=pending`
- Change auto-complete and levels, or click **Complete all**
- Close the panel on the page with ×, and turn it back on here

![Sidebar](images/sidebar.png)

## Troubleshooting

**No panel:** check the address is `agent.best-estate.jp/tasks`, then reload.

**To stop:** untick **Auto-complete** (自動完成). If the "complete all" run is in progress, reload the page.

**Stops working after a site update:** the extension relies on the page's checkboxes and Japanese button text, so it may need updating.

## Updating

Overwrite the same folder with the new files. The extension checks the version every 30 seconds and reloads itself.

## Permissions

Runs only on `agent.best-estate.jp` and uses the `alarms` (version check), `storage` (settings) and `sidePanel` (sidebar) permissions. It sends no data anywhere else.
