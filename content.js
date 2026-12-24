// BE任務 自動完成（四個等級預設全開，可自行取消；另有「一鍵全部完成」手動掣）
// 實測流程（2026-12-17）：撳勾選框 → 彈出確認框「タスクを対応済みにする」→
//   要再撳「対応済みにする」先真正完成。每一步：撳勾 → 等確認框 → 撳確認 →
//   等確認框收埋 → 核對該任務真係變成已完成 → 先記錄為己做過。
(() => {
  const DONE_KEY = "be_medium_autodone_v1";
  const CFG_KEY = "be_medium_cfg_v1";
  const LEVELS = ["HIGHEST", "HIGH", "MEDIUM", "LOW"];
  const RE = /[【\[]\s*(HIGHEST|HIGH|MEDIUM|LOW)\s*[】\]]/i;
  const CONFIRM_TEXT = "対応済みにする";
  const MAX_TRY = 3;

  // 設定存喺 chrome.storage（同側邊欄共用）；未讀到之前唔做任何嘢
  let cfg = null;
  const saveCfg = () => chrome.storage.local.set({ cfg });

  const done = new Set(JSON.parse(localStorage.getItem(DONE_KEY) || "[]"));
  const tried = new Map();
  const saveDone = () => localStorage.setItem(DONE_KEY, JSON.stringify([...done].slice(-3000)));

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function waitFor(fn, timeout, step = 120) {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      const v = fn();
      if (v) return v;
      await sleep(step);
    }
    return null;
  }

  function sig(row) {
    const cells = [...row.querySelectorAll("td")].map((td) => td.innerText.replace(/\s+/g, " ").trim());
    const href = row.querySelector('a[href*="/cases/detail/"]')?.getAttribute("href") || "";
    return cells.slice(1, 4).join("|") + "|" + href;
  }
  function levelOf(row) {
    const m = RE.exec(row.innerText);
    return m ? m[1].toUpperCase() : null;
  }
  // 只喺 /tasks 頁作用（網站係 SPA，換頁唔會重新載入，所以每次都要檢查路徑）
  const onTasks = () => location.pathname.replace(/\/+$/, "").startsWith("/tasks");
  const dialogOpen = () => document.querySelector('[role="alertdialog"], [role="dialog"]');

  // manual＝手動模式：唔理「已做過」記錄，用本輪嘅 seen 防止死循環
  function findTarget(manual, seen) {
    if (!onTasks()) return null;
    if (dialogOpen()) return null;
    for (const row of document.querySelectorAll("tbody tr")) {
      const cb = row.querySelector('[role="checkbox"]');
      if (!cb || cb.getAttribute("aria-checked") !== "false") continue;
      const lv = levelOf(row);
      if (!lv || !cfg.levels[lv]) continue;
      const s = sig(row);
      if (manual) {
        if (seen.has(s)) continue;
      } else {
        if (done.has(s) || (tried.get(s) || 0) >= MAX_TRY) continue;
      }
      return { cb, s };
    }
    return null;
  }

  let busy = false, stopped = false; // stopped＝撳咗「停止」

  // 完成一個任務；返回 true＝已確認完成
  async function completeOne(t) {
    const { cb, s } = t;
    cb.click();
    const dlg = await waitFor(() => {
      const d = dialogOpen();
      return d && (d.innerText || "").includes(CONFIRM_TEXT) ? d : null;
    }, 4000);
    if (!dlg) return false;
    const btn = [...dlg.querySelectorAll("button")].find((b) => (b.innerText || "").trim().includes(CONFIRM_TEXT));
    if (!btn) {
      const cancel = [...dlg.querySelectorAll("button")].find((b) => /キャンセル|Cancel/i.test(b.innerText || ""));
      if (cancel) cancel.click();
      return false;
    }
    btn.click();
    await waitFor(() => !dialogOpen(), 6000);
    const ok = await waitFor(() => {
      for (const row of document.querySelectorAll("tbody tr")) {
        if (sig(row) !== s) continue;
        const c = row.querySelector('[role="checkbox"]');
        if (!c) return true;
        return c.getAttribute("aria-checked") === "true" ? true : null;
      }
      return true;
    }, 5000);
    if (ok) { done.add(s); saveDone(); }
    return !!ok;
  }

  // ---- 狀態訊息（記低 key＋數字，換語言都睇得明）----
  const stamp = () => { const d = new Date(); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
  function status(key, ...args) {
    chrome.storage.local.set({ last: { at: stamp(), key, args } });
  }
  // 現時第幾頁：數字掣入面 class 同其他唔同嘅就係現頁（搵唔到就 ?）
  function curPage() {
    const m = (document.body.innerText || "").match(/(\d+)\s*\/\s*(\d+)\s*ページ/);
    return m ? m[1] : "?";
  }

  let autoCount = 0, lastIdleKey = "";
  async function autoOne() {
    if (!cfg || busy || !cfg.auto || !onTasks()) return;
    const t = findTarget(false);
    if (!t) {
      const k = [...document.querySelectorAll("tbody tr")].map(sig).join("¦");
      if (k && k !== lastIdleKey && !dialogOpen()) {
        lastIdleKey = k;
        status("idle", curPage());
      }
      return;
    }
    busy = true;
    tried.set(t.s, (tried.get(t.s) || 0) + 1);
    try {
      const pg = curPage();
      status("autoRun", pg);
      if (await completeOne(t)) { autoCount++; status("autoOk", pg, autoCount); }
      else status("autoFail", pg);
    } finally { busy = false; lastIdleKey = ""; setTimeout(kick, 300); }
  }

  async function runAll() {
    if (!cfg || !onTasks()) return;
    if (busy) { status("busy"); return; }
    busy = true;
    stopped = false;
    const seen = new Set();
    let ok = 0, fail = 0, pages = 1;
    const pageBtn = (name) => [...document.querySelectorAll("button,a,[role=button]")].find((b) =>
      (b.getAttribute("aria-label") || b.innerText || "").trim().toLowerCase().includes(name));
    const usable = (b) => b && !b.disabled && b.getAttribute("aria-disabled") !== "true";
    const rowsKey = () => [...document.querySelectorAll("tbody tr")].map(sig).join("¦");
    // 撳翻頁掣，等列表內容真係變咗先算
    async function go(btn) {
      const k0 = rowsKey();
      btn.click();
      const changed = await waitFor(() => rowsKey() !== k0, 8000);
      await sleep(500);
      return !!changed;
    }
    try {
      // 先返去第一頁
      const first = pageBtn("最初のページ") || pageBtn("go to first page");
      if (usable(first)) { status("first"); await go(first); }
      for (let guard = 0; guard < 100; guard++) {
        for (;;) {
          if (stopped) break;
          const t = findTarget(true, seen);
          if (!t) break;
          seen.add(t.s);
          status("page", pages, ok);
          (await completeOne(t)) ? ok++ : fail++;
          await sleep(250);
        }
        if (stopped) break;
        const next = pageBtn("次のページ") || pageBtn("go to next page");
        if (!usable(next)) break;
        status("next", pages, ok);
        if (!(await go(next))) break;
        pages++;
      }
    } finally { busy = false; }
    if (stopped) status("stopped", ok);
    else status(fail ? "doneFail" : "done", ok, pages, fail);
    setTimeout(kick, 300);
  }

  // ---- 右下角細掣：撳一下開側邊欄（所有設定都喺側邊欄）----
  const removePanel = () => document.getElementById("be-autodone-panel")?.remove();
  function buildPanel() {
    if (!cfg.showPanel) return removePanel();
    if (document.getElementById("be-autodone-panel")) return;
    const btn = document.createElement("button");
    btn.id = "be-autodone-panel";
    btn.type = "button";
    btn.textContent = "☑ " + BE_T(cfg.lang, "title");
    btn.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:2147483000;border:0;border-radius:999px;background:#2f8be6;color:#fff;box-shadow:0 4px 16px rgba(0,0,0,.18);padding:8px 14px;font:700 12px/1.5 sans-serif;cursor:pointer";
    btn.onclick = () => chrome.runtime.sendMessage({ type: "openSide" });
    document.body.appendChild(btn);
  }

  let t;
  const kick = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      if (!cfg) return;
      if (!onTasks()) return removePanel();
      buildPanel(); autoOne();
    }, 400);
  };

  chrome.runtime.onMessage.addListener((m, sender, reply) => {
    if (m?.type !== "runAll") return;
    const ok = !!cfg && onTasks();
    if (ok) runAll();
    reply({ ok });
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes.stopAt) { stopped = true; if (!busy) status("stopped", 0); } // 撳緊嗰個任務會做埋先停
    if (!changes.cfg) return;
    const next = BE_MERGE(changes.cfg.newValue);
    if (JSON.stringify(next) === JSON.stringify(cfg)) return;
    cfg = next;
    removePanel(); // 用新語言／新設定重畫
    kick();
  });
  chrome.storage.local.get(["cfg"], (got) => {
    let old = null; // 1.5.0 嘅設定放喺網站 localStorage，第一次搬過嚟
    try { old = JSON.parse(localStorage.getItem("be_medium_cfg_v1") || "null"); } catch (e) {}
    cfg = BE_MERGE(got.cfg || old);
    if (!got.cfg) saveCfg();
    new MutationObserver(kick).observe(document.body, { childList: true, subtree: true });
    kick();
  });
})();
