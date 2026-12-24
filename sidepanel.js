(() => {
  const PENDING = "https://agent.best-estate.jp/tasks?status=pending";
  const $ = (id) => document.getElementById(id);
  let cfg = BE_MERGE(), last = null;

  for (const L of ["HIGHEST", "HIGH", "MEDIUM", "LOW"]) {
    const lab = document.createElement("label");
    const c = document.createElement("input");
    c.type = "checkbox"; c.dataset.level = L;
    c.onchange = () => { cfg.levels[L] = c.checked; save(); };
    lab.append(c, " " + L);
    $("levels").appendChild(lab);
  }

  function render() {
    document.documentElement.lang = { zh: "zh-Hant", cn: "zh-Hans", ja: "ja", en: "en", vi: "vi" }[cfg.lang];
    for (const el of document.querySelectorAll("[data-t]")) el.textContent = BE_T(cfg.lang, el.dataset.t);
    $("lang").value = cfg.lang;
    $("auto").checked = cfg.auto;
    $("showPanel").checked = cfg.showPanel;
    for (const c of document.querySelectorAll("[data-level]")) c.checked = !!cfg.levels[c.dataset.level];
    $("msg").textContent = BE_LINE(cfg.lang, last);
  }
  const save = () => { chrome.storage.local.set({ cfg }); render(); };

  $("lang").onchange = () => { cfg.lang = $("lang").value; save(); };
  $("auto").onchange = () => { cfg.auto = $("auto").checked; save(); };
  $("showPanel").onchange = () => { cfg.showPanel = $("showPanel").checked; save(); };

  const activeTab = async () => (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
  // 而家個分頁係 Best-Estate 就直接跳，唔係就開新分頁（唔蓋走其他網頁）
  $("open").onclick = async () => {
    const tab = await activeTab();
    if (tab?.url?.startsWith("https://agent.best-estate.jp/")) chrome.tabs.update(tab.id, { url: PENDING });
    else chrome.tabs.create({ url: PENDING });
  };
  // 停止：熄自動完成，同時叫任務頁停低「一鍵全部完成」
  $("stop").onclick = () => { cfg.auto = false; chrome.storage.local.set({ cfg, stopAt: Date.now() }); render(); };
  $("run").onclick = async () => {
    const tab = await activeTab();
    let ok = false;
    try { ok = (await chrome.tabs.sendMessage(tab.id, { type: "runAll" }))?.ok; } catch (e) {}
    if (!ok) $("msg").textContent = BE_T(cfg.lang, "noTab");
  };

  chrome.storage.onChanged.addListener((ch, area) => {
    if (area !== "local") return;
    if (ch.cfg) cfg = BE_MERGE(ch.cfg.newValue);
    if (ch.last) last = ch.last.newValue;
    render();
  });
  chrome.storage.local.get(["cfg", "last"], (got) => { cfg = BE_MERGE(got.cfg); last = got.last || null; render(); });
})();
