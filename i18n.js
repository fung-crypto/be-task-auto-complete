// 三語字串（浮窗同側邊欄共用）
globalThis.BE_I18N = {
  zh: {
    title: "任務自動完成", auto: "自動完成（載入／換頁時）", levels: "處理嘅等級：", run: "一鍵全部完成",
    none: "（未有紀錄）", close: "關閉浮窗", showPanel: "喺網頁右下角顯示浮窗", open: "打開未完成任務", lang: "語言",
    noTab: "請先打開任務一覽頁（撳上面「打開未完成任務」），再試一次",
    idle: "自動檢查：第 {0} 頁冇需要完成嘅任務", autoRun: "自動處理中（第 {0} 頁）…",
    autoOk: "自動完成：第 {0} 頁已完成 {1} 個（今次載入累計）", autoFail: "自動處理失敗（第 {0} 頁），稍後重試",
    busy: "處理緊，請稍等…", first: "返去第 1 頁…", page: "第 {0} 頁處理中… 已完成 {1} 個",
    next: "第 {0} 頁完成，翻去下一頁… 已完成 {1} 個", done: "完成 {0} 個（手動：第 1–{1} 頁）",
    doneFail: "完成 {0} 個，失敗 {2} 個（手動：第 1–{1} 頁）",
  },
  ja: {
    title: "タスク自動完了", auto: "自動完了（読み込み・ページ切替時）", levels: "対象の優先度：", run: "すべて完了にする",
    none: "（記録なし）", close: "パネルを閉じる", showPanel: "ページ右下にパネルを表示", open: "未対応タスクを開く", lang: "言語",
    noTab: "先にタスク一覧を開いてください（上の「未対応タスクを開く」）",
    idle: "自動確認：{0}ページ目に対象タスクはありません", autoRun: "自動処理中（{0}ページ目）…",
    autoOk: "自動完了：{0}ページ目で{1}件完了（今回の累計）", autoFail: "自動処理に失敗（{0}ページ目）。後で再試行します",
    busy: "処理中です。お待ちください…", first: "1ページ目に戻ります…", page: "{0}ページ目を処理中… 完了{1}件",
    next: "{0}ページ目が完了、次のページへ… 完了{1}件", done: "{0}件完了（手動：1～{1}ページ）",
    doneFail: "{0}件完了、{2}件失敗（手動：1～{1}ページ）",
  },
  en: {
    title: "Task Auto-Complete", auto: "Auto-complete on load / page change", levels: "Levels to process:", run: "Complete all",
    none: "(no record yet)", close: "Close panel", showPanel: "Show the panel at the bottom right of the page", open: "Open pending tasks", lang: "Language",
    noTab: "Open the task list first (use “Open pending tasks” above), then try again",
    idle: "Auto check: nothing to complete on page {0}", autoRun: "Working (page {0})…",
    autoOk: "Auto: page {0}, {1} completed (this load)", autoFail: "Failed on page {0}, will retry",
    busy: "Still working, please wait…", first: "Going back to page 1…", page: "Page {0}… {1} completed",
    next: "Page {0} done, next page… {1} completed", done: "Completed {0} (manual: pages 1–{1})",
    doneFail: "Completed {0}, failed {2} (manual: pages 1–{1})",
  },
};
globalThis.BE_DEF = { auto: true, lang: "zh", showPanel: true, levels: { HIGHEST: true, HIGH: true, MEDIUM: true, LOW: true } };
globalThis.BE_MERGE = (c) => Object.assign({}, BE_DEF, c || {}, { levels: Object.assign({}, BE_DEF.levels, (c && c.levels) || {}) });
globalThis.BE_T = (lang, key, args = []) => ((BE_I18N[lang] || BE_I18N.zh)[key] || key).replace(/\{(\d)\}/g, (_, i) => args[i]);
globalThis.BE_LINE = (lang, last) => (last && last.key ? `${last.at} ${BE_T(lang, last.key, last.args)}` : BE_T(lang, "none"));
