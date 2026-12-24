/* 開發用自動熱重載（同通勤路線檢查一樣）：每 30 秒睇磁碟上 manifest 版本；同運行中嘅唔同（改完 code 升版本）→ 自己 chrome.runtime.reload() */
;(function devHotReload() {
  try {
    var RUNNING = chrome.runtime.getManifest().version, NAME = 'gtnHotReload';
    var check = function () {
      fetch(chrome.runtime.getURL('manifest.json') + '?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (m) { if (m && m.version && m.version !== RUNNING) chrome.runtime.reload(); })
        .catch(function () {});
    };
    chrome.alarms.get(NAME, function (a) { if (!a) chrome.alarms.create(NAME, { periodInMinutes: 0.5 }); });
    chrome.alarms.onAlarm.addListener(function (a) { if (a && a.name === NAME) check(); });
    check();
  } catch (e) {}
})();

// 撳工具列圖示＝開側邊欄
chrome.sidePanel?.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

// 網頁上嘅細掣 → 開側邊欄（要喺撳掣嗰下即刻開）
chrome.runtime.onMessage.addListener((m, sender) => {
  if (m?.type === "openSide" && sender.tab) chrome.sidePanel.open({ tabId: sender.tab.id }).catch(() => {});
});
