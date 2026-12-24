// BE任務 自動完成（四個等級預設全開，可自行取消；另有「一鍵全部完成」手動掣）
// 實測流程（2026-12-17）：撳勾選框 → 彈出確認框「タスクを対応済みにする」→
//   要再撳「対応済みにする」先真正完成。每一步：撳勾 → 等確認框 → 撳確認 →
//   等確認框收埋 → 核對該任務真係變成已完成 → 先記錄為己做過。
(() => {
  const DONE_KEY = "be_medium_autodone_v2";
  const DONE_TTL = 10 * 60 * 1000; // 剛完成嘅任務 10 分鐘內唔再自動剔（俾你有時間取消返）
  const CFG_KEY = "be_medium_cfg_v1";
  const LEVELS = ["HIGHEST", "HIGH", "MEDIUM", "LOW"];
  const RE = /[【\[]\s*(HIGHEST|HIGH|MEDIUM|LOW)\s*[】\]]/i;
  const CONFIRM_TEXT = "対応済みにする";
  const MAX_TRY = 3;

  // 設定存喺 chrome.storage（同側邊欄共用）；未讀到之前唔做任何嘢
  let cfg = null;
  const saveCfg = () => chrome.storage.local.set({ cfg });

  // done：任務內容 → 完成時間。過咗 10 分鐘就唔記，之後出現一模一樣嘅新任務照做
  let done = {};
  try { done = JSON.parse(localStorage.getItem(DONE_KEY) || "{}") || {}; } catch (e) {}
  const tried = new Map();
  const recentlyDone = (s) => Date.now() - (done[s] || 0) < DONE_TTL;
  const markDone = (s) => {
    done[s] = Date.now();
    for (const k in done) if (!recentlyDone(k)) delete done[k];
    localStorage.setItem(DONE_KEY, JSON.stringify(done));
  };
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

  // manual＝手動模式：唔理「已做過」記錄；只係跳過本輪已經失敗兩次嘅（防死循環）
  function findTarget(manual, failed) {
    if (!onTasks()) return null;
    if (dialogOpen()) return null;
    for (const row of document.querySelectorAll("tbody tr")) {
      const cb = row.querySelector('[role="checkbox"]');
      if (!cb || cb.getAttribute("aria-checked") !== "false") continue;
      const lv = levelOf(row);
      if (!lv || !cfg.levels[lv]) continue;
      const s = sig(row);
      if (manual) {
        if ((failed.get(s) || 0) >= 2) continue;
      } else {
        if (recentlyDone(s) || (tried.get(s) || 0) >= MAX_TRY) continue;
      }
      return { cb, s };
    }
    return null;
  }

  let busy = false, stopped = false; // stopped＝撳咗「停止」

  // 完成一個任務；返回 true＝已確認完成
  async function completeOne(t) {
    const { cb, s } = t;
    // 同內容嘅任務可能唔止一個：用「未完成嘅數目少咗」去判斷，唔好淨係睇內容仲喺唔喺度
    const openSame = () => [...document.querySelectorAll("tbody tr")].filter((r) =>
      sig(r) === s && r.querySelector('[role="checkbox"]')?.getAttribute("aria-checked") === "false").length;
    const before = openSame();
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
    // 列表重畫會令舊勾選框消失，所以「個框唔見咗」唔算完成
    const sameRow = () => cb.isConnected && sig(cb.closest("tr")) === s;
    const ok = await waitFor(() => (sameRow() && cb.getAttribute("aria-checked") === "true") || openSame() < before, 5000);
    // 仲有一模一樣嘅未做，就唔好記做「做過」，否則自動模式會跳過佢
    if (ok) { tried.delete(s); if (openSame() === 0) markDone(s); }
    if (ok) return true;
    return sameRow() ? false : null; // null＝睇唔清（列表重畫咗），之後搵返佢再做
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
    const failed = new Map();
    let ok = 0, pages = 1;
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
    // 等列表靜止 2.5 秒（最多 12 秒）：剔完嘅任務消失、後面補上嚟要時間
    async function settle() {
      let key = rowsKey(), since = Date.now();
      const t0 = since;
      while (!stopped && Date.now() - since < 2500 && Date.now() - t0 < 12000) {
        await sleep(200);
        const k = rowsKey();
        if (k !== key) { key = k; since = Date.now(); }
      }
    }
    try {
      // 一輪做完仲有嘢做過（任務會向前移），就由第 1 頁再查一輪，直到冇漏
      for (let pass = 0; pass < 10 && !stopped; pass++) {
        const first = pageBtn("最初のページ") || pageBtn("go to first page");
        if (usable(first)) { status("first"); await go(first); }
        const okBefore = ok;
        pages = 1;
        for (let guard = 0; guard < 100 && !stopped; guard++) {
          for (let n = 0; n < 500 && !stopped; n++) {
            let t = findTarget(true, failed);
            if (!t) { await settle(); if (stopped) break; t = findTarget(true, failed); }
            if (!t) break;
            status("page", pages, ok);
            const r = await completeOne(t);
            if (r) { ok++; failed.delete(t.s); }
            else if (r === false) failed.set(t.s, (failed.get(t.s) || 0) + 1);
            await sleep(250);
          }
          const next = pageBtn("次のページ") || pageBtn("go to next page");
          if (stopped || !usable(next)) break;
          status("next", pages, ok);
          if (!(await go(next))) break;
          pages++;
        }
        if (ok === okBefore || pages === 1) break;
      }
    } finally { busy = false; }
    const fail = failed.size;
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
