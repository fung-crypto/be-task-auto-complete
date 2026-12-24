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

  // 設定：auto＝自動開關；levels＝邊啲等級會被處理（自動＋手動共用）
  const defCfg = { auto: true, levels: { HIGHEST: true, HIGH: true, MEDIUM: true, LOW: true } };
  let cfg;
  try { cfg = JSON.parse(localStorage.getItem(CFG_KEY) || "null"); } catch (e) { cfg = null; }
  cfg = Object.assign({}, defCfg, cfg || {});
  cfg.levels = Object.assign({}, defCfg.levels, cfg.levels || {});
  const saveCfg = () => localStorage.setItem(CFG_KEY, JSON.stringify(cfg));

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

  let busy = false;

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

  // ---- 狀態訊息（面板底部，並記住上次結果）----
  const LAST_KEY = "be_medium_last_v1";
  let msgEl = null;
  const stamp = () => { const d = new Date(); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
  function status(m) {
    const line = `${stamp()} ${m}`;
    if (msgEl) msgEl.textContent = line;
    try { localStorage.setItem(LAST_KEY, line); } catch (e) {}
  }
  // 現時第幾頁：數字掣入面 class 同其他唔同嘅就係現頁（搵唔到就 ?）
  function curPage() {
    const m = (document.body.innerText || "").match(/(\d+)\s*\/\s*(\d+)\s*ページ/);
    return m ? m[1] : "?";
  }

  let autoCount = 0, lastIdleKey = "";
  async function autoOne() {
    if (busy || !cfg.auto || !onTasks()) return;
    const t = findTarget(false);
    if (!t) {
      const k = [...document.querySelectorAll("tbody tr")].map(sig).join("¦");
      if (k && k !== lastIdleKey && !dialogOpen()) {
        lastIdleKey = k;
        status(`自動檢查：第 ${curPage()} 頁冇需要完成嘅任務`);
      }
      return;
    }
    busy = true;
    tried.set(t.s, (tried.get(t.s) || 0) + 1);
    try {
      const pg = curPage();
      status(`自動處理中（第 ${pg} 頁）…`);
      if (await completeOne(t)) { autoCount++; status(`自動完成：第 ${pg} 頁已完成 ${autoCount} 個（今次載入累計）`); }
      else status(`自動處理失敗（第 ${pg} 頁），稍後重試`);
    } finally { busy = false; lastIdleKey = ""; setTimeout(kick, 300); }
  }

  async function runAll() {
    const setMsg = status;
    if (!onTasks()) return;
    if (busy) { setMsg("處理緊，請稍等…"); return; }
    busy = true;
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
      if (usable(first)) { setMsg("返去第 1 頁…"); await go(first); }
      for (let guard = 0; guard < 100; guard++) {
        for (;;) {
          const t = findTarget(true, seen);
          if (!t) break;
          seen.add(t.s);
          setMsg(`第 ${pages} 頁處理中… 已完成 ${ok} 個`);
          (await completeOne(t)) ? ok++ : fail++;
          await sleep(250);
        }
        const next = pageBtn("次のページ") || pageBtn("go to next page");
        if (!usable(next)) break;
        setMsg(`第 ${pages} 頁完成，翻去下一頁… 已完成 ${ok} 個`);
        if (!(await go(next))) break;
        pages++;
      }
    } finally { busy = false; }
    setMsg(`完成 ${ok} 個${fail ? `，失敗 ${fail} 個` : ""}（手動：第 1–${pages} 頁）`);
    setTimeout(kick, 300);
  }

  // ---- 面板 ----
  function buildPanel() {
    if (document.getElementById("be-autodone-panel")) return;
    const box = document.createElement("div");
    box.id = "be-autodone-panel";
    box.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:2147483000;background:#fff;border:1px solid #cbd5e1;border-radius:10px;box-shadow:0 4px 16px rgba(0,0,0,.18);padding:8px 10px;font:12px/1.5 sans-serif;color:#1e293b;width:200px";
    box.innerHTML = `
      <div style="font-weight:700;margin-bottom:4px">任務自動完成</div>
      <label style="display:block"><input type="checkbox" data-auto> 自動完成（載入／換頁時）</label>
      <div style="margin:4px 0 2px;color:#64748b">處理嘅等級：</div>
      <div data-levels style="display:flex;flex-wrap:wrap;gap:2px 10px"></div>
      <button data-run style="margin-top:6px;width:100%;padding:5px 0;border:0;border-radius:6px;background:#2f8be6;color:#fff;font-weight:700;cursor:pointer">一鍵全部完成</button>
      <div data-msg style="margin-top:4px;color:#475569;min-height:16px"></div>`;
    const auto = box.querySelector("[data-auto]");
    auto.checked = cfg.auto;
    auto.onchange = () => { cfg.auto = auto.checked; saveCfg(); if (cfg.auto) kick(); };
    const lv = box.querySelector("[data-levels]");
    for (const L of LEVELS) {
      const lab = document.createElement("label");
      lab.innerHTML = `<input type="checkbox"> ${L}`;
      const c = lab.firstElementChild;
      c.checked = !!cfg.levels[L];
      c.onchange = () => { cfg.levels[L] = c.checked; saveCfg(); if (cfg.auto) kick(); };
      lv.appendChild(lab);
    }
    const msg = box.querySelector("[data-msg]");
    msgEl = msg;
    msg.style.whiteSpace = "pre-wrap";
    msg.textContent = localStorage.getItem(LAST_KEY) || "（未有紀錄）";
    box.querySelector("[data-run]").onclick = () => runAll();
    document.body.appendChild(box);
  }

  let t;
  const kick = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      if (!onTasks()) { document.getElementById("be-autodone-panel")?.remove(); msgEl = null; return; }
      buildPanel(); autoOne();
    }, 400);
  };
  new MutationObserver(kick).observe(document.body, { childList: true, subtree: true });
  kick();
})();
