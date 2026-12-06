(function () {
  'use strict';
  var D = window.UXR_DATA, C = window.Core;
  if (!D || !C) { var ld = document.getElementById('loading'); if (ld) ld.textContent = 'データを読み込めませんでした。ページを再読み込みしてください。 / Could not load the data. Please reload.'; return; }
  var S = D.sessions, byId = {};
  S.forEach(function (s) { byId[s.id] = s; });
  var known = new Set(S.filter(function (s) { return !s.ops; }).map(function (s) { return s.id; })); // 参加予定にできる枠(運営枠を除く)
  var store = C.safeStorage(function () { return window.localStorage; });
  var prefs = C.loadPrefs(store);
  var narrowMQ = window.matchMedia('(max-width:719px)');

  var T = {
    ja: {
      title: 'UnitedXR Europe 2026 日程プランナー', subtitle: '12月7日〜9日・ブリュッセル(時刻は現地時間)',
      intro: '気になる枠の「参加」を押すと参加予定に入ります(選択はこのブラウザに保存されます)。題や説明を押すと、説明文の全文・登壇者・公式リンクが開きます。',
      introClose: '案内を閉じる', skip: '本文へ移動',
      grid: '時間割', list: '一覧', mine: '私の予定', viewLabel: '表示の切り替え', dayLabel: '日付', allDays: 'すべての日',
      search: '検索', searchPh: '題・説明・登壇者・会社で検索', filters: '絞り込み', filtersActive: '絞り込み(%n)', tracks: 'トラック', room: '会場', allRooms: 'すべての会場',
      onlyMine: '参加予定のみ', onlyStar: '★ おすすめのみ', showOps: '運営枠(昼食・展示時間)を表示', clear: '条件をクリア',
      pickStars: '★ おすすめだけ選ぶ', pickStarsReplace: '★ おすすめだけに置き換える(%n件)', pickStarsN: '★ おすすめだけ選ぶ(%n件)', starsSet: 'おすすめ %n 件だけを参加予定にしました',
      join: '参加', joined: '参加予定', joinAria: '参加予定にする', leave: '予定から外す',
      joinedAdd: '参加予定に追加しました(計 %n 件)', joinedDel: '参加予定から外しました(計 %n 件)',
      count: '%n 件', countOf: '%n 件のセッション', none: '条件に合うセッションがありません。', noneHint: '絞り込みを減らすか、「条件をクリア」を押してください。',
      ops: '運営枠', star: '★ R&D おすすめ', starTip: 'R&D 担当が選んだおすすめ', vip: 'VIP プログラム限定', reg: '登録・承認が必要',
      min: '%n分', dur: '%n 分', noRoom: '会場の指定なし',
      mdlp: 'Maison de la Poste(講演棟)', shed: 'Shed 1(展示棟)',
      conflictWith: '⚠ かち合い: 「%t」(%r)と重なっています', conflictHint: 'ℹ 参加予定の「%t」(%r)と時間が重なります',
      travel: '⚠ 移動に注意: 「%t」(%r)とは建物が違い(%a ⇄ %b)、間隔は %m 分です', travel0: '⚠ 移動に注意: 「%t」(%r)とは建物が違い(%a ⇄ %b)、間隔がありません',
      detail: 'セッションの詳細', close: '閉じる', prev: '前のセッション', next: '次のセッション', when: '日時', where: '会場', trackL: 'トラック',
      speakers: '登壇者', noSpeakers: '登壇者の掲載はありません', descJa: '説明(日本語訳)', descEn: '説明(公式の英語原文)', descJaNote: 'AI による全文訳です。迷ったときは英語原文と公式ページを確認してください。',
      official: '公式ページを開く ↗', officialNote: '(新しいタブで開きます)',
      openDetail: '詳しく読む', mineTitle: '私の予定', mineN: '参加予定 %n 件', mineEmpty: 'まだ参加予定がありません。', mineEmptyHint: '「時間割」または「一覧」で、気になる枠の「参加」を押してください。',
      print: '印刷', ics: 'カレンダー(.ics)に書き出す', share: '共有リンク', copy: 'コピー', copied: 'コピーしました', copyFail: '選択して手動でコピーしてください',
      shareHelp: 'このリンクを送ると、受け取った人は内容を確認してから自分の予定に取り込めます(サーバーは使いません)。',
      clearAll: 'すべて解除', cleared: '参加予定をすべて解除しました', undo: '元に戻す', undone: '元に戻しました',
      sumConf: '⚠ かち合い %c 組・移動に注意 %t 件', sumOk: '✓ かち合いはありません', free: '空き %m 分',
      shareNone: '共有リンクから読み取れる予定がありませんでした', shareTitle: '共有された予定が %n 件あります', shareUnknown: '(読み取れなかった %n 件は無視しました)', shareMerge: '自分の予定に追加する', shareReplace: '置き換える(いまの %n 件は消えます)', shareView: '中身を見る', shareIgnore: '取り込まない',
      shareMerged: '共有された予定を追加しました(計 %n 件)', shareReplaced: '共有された予定に置き換えました(計 %n 件)',
      theme: 'テーマ', themeAuto: '自動', themeLight: 'ライト', themeDark: 'ダーク', lang: '言語',
      fab: '私の予定を見る(%n)',
      tzNote: '時刻はブリュッセル現地時間です。', srcNote: '情報源: UnitedXR Europe 公式アジェンダ(awexr.com)の写し(取得 %d)。最新の内容は公式ページでご確認ください。',
      trNote: '日本語は AI による全文訳です。固有名詞は原語のままにしています。', privNote: '選択はこのブラウザの localStorage にだけ保存され、外部には送信されません。',
      expoBand: '展示・プレイグラウンド開場', lunch: 'ランチ', gridHint: '横にスクロールできます。時刻はブリュッセル現地時間です。', allHidden: '右にも会場があります',
      gcal: 'Google カレンダーに追加', gcalHelp: 'まとめて入れるときは、上の「カレンダー(.ics)に書き出す」で作ったファイルを、Google カレンダーの 設定 → インポート/エクスポート → インポート で選びます。(Google の URL では一括追加できません。)', localNote: 'ブリュッセル現地時間', local: '現地', gcalAria: '%t を Google カレンダーに追加(新しいタブで開きます)', jst: '日本時間 %r', jstShort: '日本 %r',
      recShort: 'おすすめ', recs: '★ おすすめ', recsTitle: 'R&D のおすすめ(%n 件)', recsLead: 'R&D 担当が選んだ、日ごとのおすすめです。「見どころ」の一言は、題・説明・登壇者から言える範囲だけを書いています。', pickStarsDone: '★ おすすめを選択済み', recsDay: '%d・%n 件', why: '見どころ', onlyStarChip: '★ おすすめのみ', legendRec: '★ R&D 担当のおすすめ', legendSel: '✓ 参加予定', legendWarn: '⚠ かち合い・移動注意', legendLabel: '印の見方',
      selected: '選択中', conflictBadge: 'かち合い', travelBadge: '移動注意'
    },
    en: {
      title: 'UnitedXR Europe 2026 Planner', subtitle: '7–9 Dec · Brussels (times are local)',
      intro: 'Press "Join" on any session to add it to your plan (saved in this browser). Open a title to read the full description, speakers and the official link.',
      introClose: 'Dismiss', skip: 'Skip to content',
      grid: 'Timetable', list: 'List', mine: 'My plan', viewLabel: 'Switch view', dayLabel: 'Day', allDays: 'All days',
      search: 'Search', searchPh: 'Search sessions, speakers', filters: 'Filters', filtersActive: 'Filters (%n)', tracks: 'Tracks', room: 'Venue', allRooms: 'All venues',
      onlyMine: 'My plan only', onlyStar: '★ Picks only', showOps: 'Show logistics (lunch, expo hours)', clear: 'Clear filters',
      pickStars: '★ Select the picks only', pickStarsReplace: '★ Replace my plan with the picks (%n)', pickStarsN: '★ Select the picks only (%n)', starsSet: 'Your plan is now the %n R&D picks',
      join: 'Join', joined: 'In my plan', joinAria: 'Join', leave: 'Remove',
      joinedAdd: 'Added to your plan (%n total)', joinedDel: 'Removed from your plan (%n total)',
      count: '%n', countOf: '%n sessions', none: 'No sessions match.', noneHint: 'Loosen the filters or press "Clear filters".',
      ops: 'Logistics', star: '★ R&D pick', starTip: 'Picked by the R&D team', vip: 'VIP program only', reg: 'Registration required',
      min: '%n min', dur: '%n min', noRoom: 'No venue listed',
      mdlp: 'Maison de la Poste (talks)', shed: 'Shed 1 (expo)',
      conflictWith: '⚠ Clash: overlaps "%t" (%r)', conflictHint: 'ℹ Overlaps "%t" (%r) in your plan',
      travel: '⚠ Mind the walk: "%t" (%r) is in another building (%a ⇄ %b), %m min apart', travel0: '⚠ Mind the walk: "%t" (%r) is in another building (%a ⇄ %b), back to back',
      detail: 'Session details', close: 'Close', prev: 'Previous session', next: 'Next session', when: 'When', where: 'Where', trackL: 'Track',
      speakers: 'Speakers', noSpeakers: 'No speakers listed', descJa: 'Description (Japanese translation)', descEn: 'Description (official English original)', descJaNote: 'AI translation of the full text. When in doubt, check the English original and the official page.',
      official: 'Open official page ↗', officialNote: '(opens in a new tab)',
      openDetail: 'Read more', mineTitle: 'My plan', mineN: '%n sessions in your plan', mineEmpty: 'Your plan is empty.', mineEmptyHint: 'In "Timetable" or "List", press "Join" on sessions you like.',
      print: 'Print', ics: 'Export to calendar (.ics)', share: 'Share link', copy: 'Copy', copied: 'Copied', copyFail: 'Select the text and copy it manually',
      shareHelp: 'Whoever opens this link can review it and then import it into their own plan (no server involved).',
      clearAll: 'Remove all', cleared: 'Removed all sessions from your plan', undo: 'Undo', undone: 'Undone',
      sumConf: '⚠ %c clash(es), %t walking warning(s)', sumOk: '✓ No clashes', free: '%m min free',
      shareNone: 'No readable sessions in the shared link', shareTitle: 'A shared plan with %n session(s)', shareUnknown: '(%n unreadable item(s) ignored)', shareMerge: 'Add to my plan', shareReplace: 'Replace my plan (%n current will be lost)', shareView: 'See contents', shareIgnore: 'Ignore',
      shareMerged: 'Shared sessions added (%n total)', shareReplaced: 'Replaced with the shared plan (%n total)',
      theme: 'Theme', themeAuto: 'Auto', themeLight: 'Light', themeDark: 'Dark', lang: 'Language',
      fab: 'View my plan (%n)',
      tzNote: 'Times are Brussels local time.', srcNote: 'Source: a copy of the official UnitedXR Europe agenda (awexr.com), fetched %d. Check the official pages for the latest.',
      trNote: 'Japanese text is an AI translation of the full text.', privNote: 'Your selection is stored only in this browser (localStorage) and never sent anywhere.',
      expoBand: 'Expo & Playground open', lunch: 'Lunch', gridHint: 'Scroll sideways. Times are Brussels local time.', allHidden: 'More venues to the right',
      gcal: 'Add to Google Calendar', gcalHelp: 'To add many at once, use "Export to calendar (.ics)" above and import it in Google Calendar: Settings → Import & export → Import. (Google has no bulk-add URL.)', localNote: 'Brussels local time', local: 'Local', gcalAria: 'Add %t to Google Calendar (opens in a new tab)', jst: 'Japan time %r', jstShort: 'JST %r',
      recShort: 'Pick', recs: '★ Picks', recsTitle: 'R&D picks (%n)', recsLead: 'Sessions picked by the R&D team, grouped by day. Each highlight is limited to what the title, description and speakers say.', pickStarsDone: '★ Picks already selected', recsDay: '%d · %n', why: 'Highlight', onlyStarChip: '★ Picks only', legendRec: '★ R&D pick', legendSel: '✓ In my plan', legendWarn: '⚠ Clash / walking warning', legendLabel: 'Legend',
      selected: 'Selected', conflictBadge: 'Clash', travelBadge: 'Walk'
    }
  };
  var WD = { ja: ['日', '月', '火', '水', '木', '金', '土'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };

  var state = {
    lang: prefs.lang === 'en' ? 'en' : 'ja',
    view: ['grid', 'list', 'recs', 'mine'].indexOf(prefs.view) >= 0 ? prefs.view : (narrowMQ.matches ? 'list' : 'grid'),
    day: 'all', tracks: [], room: 'all', q: '', onlyMine: false, onlyStar: false, showOps: true,
    theme: prefs.theme === 'light' || prefs.theme === 'dark' ? prefs.theme : 'auto', filtersOpen: false,
    introDismissed: !!prefs.introDismissed, openId: null
  };
  var sel = new Set(C.loadSelection(store, known));
  var days = [];
  S.forEach(function (s) { if (!days[s.day]) days[s.day] = s.date; });
  if (state.view === 'grid') state.day = 0;

  function t(k, o) {
    var s = T[state.lang][k]; if (s == null) s = T.ja[k];
    if (o) for (var key in o) s = s.replace('%' + key, function () { return String(o[key]); });
    return s;
  }
  function savePrefs() { C.savePrefs(store, { lang: state.lang, view: state.view, theme: state.theme, introDismissed: state.introDismissed }); }
  function saveSel() { C.saveSelection(store, sel); }

  // ---------- DOM ヘルパー(データは textContent だけで入れる) ----------
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k]; if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'style') el.setAttribute('style', v);
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(function (x) { add(el, x); }); else el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }
  function $(id) { return document.getElementById(id); }

  // ---------- 表示用の整形 ----------
  function title(s) { return state.lang === 'en' ? s.title : s.titleJa; }
  function title2(s) { return state.lang === 'en' ? s.titleJa : s.title; }
  function trackLabel(tr) { return state.lang === 'en' ? tr : (D.trackJa[tr] || tr); }
  function roomLabel(r) { return !r ? '' : (state.lang === 'en' ? r : (D.roomJa[r] || r)); }
  function bldLabel(b) { return b === 'MDLP' ? t('mdlp') : b === 'SHED' ? t('shed') : ''; }
  function bldShort(b) { return b === 'MDLP' ? 'Maison de la Poste' : 'Shed 1'; }
  function trackIdx(tr) { return D.tracks.indexOf(tr); }
  function trackHue(tr) { return Math.round((trackIdx(tr) * 137.5 + 20) % 360); }
  function fmtDate(date, long) {
    var p = date.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2])), w = WD[state.lang][d.getUTCDay()];
    return long ? (state.lang === 'en' ? w + ' ' + p[2] + ' Dec' : p[1] + '月' + p[2] + '日(' + w + ')') : (state.lang === 'en' ? w + ' ' + p[2] + ' Dec' : p[1] + '/' + p[2] + '(' + w + ')');
  }
  function fmtRange(s) { return C.hhmm(s.start) + '–' + C.hhmm(s.end); }
  function where(s) { return s.room ? (bldShort(s.bld) + ' · ' + roomLabel(s.room)) : t('noRoom'); }
  function selected() { return S.filter(function (s) { return sel.has(s.id); }); }

  function warnings(s, analysis) {
    var out = [];
    if (s.ops) return out;
    if (sel.has(s.id)) {
      (analysis.conflicts[s.id] || []).forEach(function (id) { var o = byId[id]; out.push({ kind: 'c', text: t('conflictWith', { t: title(o), r: fmtRange(o) }) }); });
      (analysis.travel[s.id] || []).forEach(function (x) {
        var o = byId[x.other]; out.push({ kind: 't', text: t(x.gap ? 'travel' : 'travel0', { t: title(o), r: fmtRange(o), a: bldShort(s.bld), b: bldShort(o.bld), m: x.gap }) });
      });
    } else {
      selected().forEach(function (o) { if (!o.ops && C.overlap(s, o)) out.push({ kind: 'h', text: t('conflictHint', { t: title(o), r: fmtRange(o) }) }); });
    }
    return out;
  }

  // ---------- 状態の変更 ----------
  var liveEl, toastTimer;
  function say(msg) { liveEl.textContent = ''; setTimeout(function () { liveEl.textContent = msg; }, 30); }
  function toast(msg, undoFn) {
    var el = $('toast'); el.replaceChildren(h('span', { text: msg }));
    if (undoFn) el.appendChild(h('button', { type: 'button', class: 'btn-undo', text: t('undo'), onclick: function () { undoFn(); hideToast(); say(t('undone')); } }));
    el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(hideToast, undoFn ? 15000 : 7000);
  }
  function hideToast() { $('toast').hidden = true; }
  function starIds() { return S.filter(function (s) { return s.star; }).map(function (s) { return s.id; }); }
  function starsDone() { var ids = starIds(); return ids.length === sel.size && ids.every(function (i) { return sel.has(i); }); }
  function starsLabel(n) { return starsDone() ? t('pickStarsDone') : sel.size ? t('pickStarsReplace', { n: n }) : t('pickStars'); }
  function setSel(ids, msg, undoable) {
    var before = Array.from(sel);
    sel = new Set(ids); saveSel(); render();
    if (msg) toast(msg, undoable ? function () { sel = new Set(before); saveSel(); render(); var fb = document.querySelector('[data-act="stars"]') || $('main'); fb.focus(); } : null);
    if (msg && undoable) { var ub = $('toast').querySelector('.btn-undo'); if (ub) ub.focus(); }
  }
  function toggle(id) {
    var s = byId[id]; if (!s || s.ops) return;
    if (sel.has(id)) sel.delete(id); else sel.add(id);
    saveSel(); render();
    say(t(sel.has(id) ? 'joinedAdd' : 'joinedDel', { n: sel.size }) + ': ' + title(s));
    if (!sel.has(id)) toast(t('joinedDel', { n: sel.size }), function () { sel.add(id); saveSel(); render(); });
  }
  function setView(v) {
    state.view = v;
    if (v === 'grid' && state.day === 'all') state.day = 0;
    savePrefs(); render(); window.scrollTo(0, 0);
  }

  // ---------- 一覧のカード ----------
  function badges(s) {
    var b = [];
    if (s.ops) b.push(h('span', { class: 'badge b-ops', text: t('ops') }));
    if (s.star) b.push(h('span', { class: 'badge b-star', text: t('star'), title: t('starTip') }));
    if (s.vip) b.push(h('span', { class: 'badge b-note', text: t('vip') }));
    if (s.reg) b.push(h('span', { class: 'badge b-note', text: t('reg') }));
    return b;
  }
  function trackChip(s) { return h('span', { class: 'track tr', style: '--h:' + trackHue(s.track) }, h('i', { class: 'dot', 'aria-hidden': 'true' }), trackLabel(s.track)); }
  function toggleBtn(s, cls) {
    var on = sel.has(s.id);
    return h('button', { type: 'button', class: 'tog ' + (cls || ''), 'data-act': 'tog', 'data-id': s.id, 'aria-pressed': on ? 'true' : 'false', 'aria-label': t('joinAria') + ': ' + title(s) },
      h('span', { class: 'tog-mark', 'aria-hidden': 'true', text: on ? '✓' : '＋' }), h('span', { class: 'tog-txt', text: on ? t('joined') : t('join') }));
  }
  function warnEls(s, analysis) { return warnings(s, analysis).map(function (w) { return h('p', { class: 'warn w-' + w.kind, text: w.text }); }); }
  function speakerLine(s) {
    if (!s.speakers.length) return null;
    return h('p', { class: 'spk', text: s.speakers.map(function (p) { return p.name + (p.company ? '(' + (p.job ? p.job + ', ' : '') + p.company + ')' : p.job ? '(' + p.job + ')' : ''); }).join(' / ') });
  }
  function whyText(s) { return s.why ? (state.lang === 'en' ? s.why.en : s.why.ja) : ''; }
  function whyEl(s) { return s.star && s.why ? h('p', { class: 'why', lang: state.lang === 'en' ? 'en' : 'ja' }, h('b', { text: '★ ' + t('why') + ': ' }), whyText(s)) : null; }
  function excerpt(s) { return state.lang === 'en' ? s.desc : s.descJa; }
  function gcalLink(s, cls) {
    return h('a', { class: cls || 'btn', href: C.googleCalendarUrl(s, { roomLabel: roomLabel }), target: '_blank', rel: 'noopener noreferrer', 'data-gcal': s.id, 'aria-label': t('gcalAria', { t: title(s) }) }, t('gcal'), h('span', { 'aria-hidden': 'true', text: ' ↗' }));
  }
  function card(s, analysis, o) {
    o = o || {};
    var on = sel.has(s.id), cf = analysis.conflicts[s.id], tv = analysis.travel[s.id];
    return h('article', { class: 'card tr' + (s.star ? ' is-rec' : '') + (on ? ' is-sel' : '') + (s.ops ? ' is-ops' : '') + (cf ? ' has-conf' : ''), 'data-id': s.id, style: '--h:' + trackHue(s.track) },
      h('div', { class: 'time' }, h('span', { class: 'time-r', text: fmtRange(s) }), h('span', { class: 'time-d', text: t('local') + ' · ' + t('min', { n: s.end - s.start }) }), h('span', { class: 'time-j', text: t('jstShort', { r: C.jstRange(s.start, s.end, state.lang) }) })),
      h('div', { class: 'cbody' },
        h('div', { class: 'meta' }, trackChip(s), h('span', { class: 'room', text: where(s) }), badges(s)),
        h('h3', { class: 'ctitle' }, h('button', { type: 'button', class: 'open', 'data-act': 'open', 'data-id': s.id, text: title(s), lang: state.lang === 'en' ? 'en' : 'ja' })),
        h('p', { class: 'ctitle2', lang: state.lang === 'en' ? 'ja' : 'en', text: title2(s) }),
        whyEl(s),
        speakerLine(s),
        o.compact ? null : h('p', { class: 'excerpt', lang: state.lang === 'en' ? 'en' : 'ja', text: excerpt(s) }),
        warnEls(s, analysis),
        o.compact && !s.ops ? gcalLink(s, 'gcal-row no-print') : null),
      s.ops ? null : toggleBtn(s));
  }

  function listView(list, analysis) {
    var root = h('div', { class: 'list' });
    root.appendChild(h('p', { class: 'result-count', 'aria-live': 'polite', text: t('countOf', { n: list.length }) }));
    if (!list.length) return emptyBlock(root, t('none'), t('noneHint'));
    var cur = -1, sec;
    C.sortSessions(list).forEach(function (s) {
      if (s.day !== cur) { cur = s.day; sec = h('section', { class: 'day-sec', 'aria-labelledby': 'dh' + s.day }, h('h2', { class: 'day-h', id: 'dh' + s.day, text: fmtDate(days[s.day], true) })); root.appendChild(sec); }
      sec.appendChild(card(s, analysis));
    });
    return root;
  }
  function emptyBlock(root, a, b) { root.appendChild(h('div', { class: 'empty' }, h('p', { class: 'empty-t', text: a }), b ? h('p', { text: b }) : null, h('p', {}, h('button', { type: 'button', class: 'btn', 'data-fk': 'empty-clear', onclick: resetFilters, text: t('clear') })))); return root; }

  // ---------- 時間割 ----------
  var PX = 2.4, MIN_DUR = 20;
  function gridView(list, analysis) {
    var day = state.day === 'all' ? 0 : state.day;
    var items = list.filter(function (s) { return s.day === day; });
    var root = h('div', { class: 'gridwrap' });
    root.appendChild(h('p', { class: 'result-count', 'aria-live': 'polite', text: fmtDate(days[day], true) + ' · ' + t('countOf', { n: items.filter(function (s) { return !s.ops; }).length }) }));
    var rooms = D.rooms.filter(function (r) { return items.some(function (s) { return s.room === r; }); });
    if (!items.length || !rooms.length) return emptyBlock(root, t('none'), t('noneHint'));
    var min = Math.floor(Math.min.apply(null, items.map(function (s) { return s.start; })) / 60) * 60;
    var max = Math.ceil(Math.max.apply(null, items.map(function (s) { return Math.max(s.end, s.start + MIN_DUR); })) / 60) * 60;
    var H = (max - min) * PX;
    var laneMax = {}; rooms.forEach(function (r) { laneMax[r] = Math.max.apply(null, C.assignLanes(items.filter(function (s) { return s.room === r && !s.ops; }), MIN_DUR).map(function (p) { return p.lanes; }).concat([1])); });
    var cols = '56px ' + rooms.map(function (r) { return 'minmax(' + (laneMax[r] > 1 ? 300 : 184) + 'px,' + laneMax[r] + 'fr)'; }).join(' ');
    var minW = 56 + rooms.reduce(function (a, r) { return a + (laneMax[r] > 1 ? 300 : 184); }, 0);
    var head = h('div', { class: 'tt-head', style: 'grid-template-columns:' + cols }, h('div', { class: 'tt-corner' }));
    rooms.forEach(function (r) {
      var b = items.filter(function (s) { return s.room === r; })[0].bld;
      var rl = roomLabel(r), pi = rl.search(/[(（]/), main = pi > 0 ? rl.slice(0, pi) : rl, subr = pi > 0 ? rl.slice(pi) : '';
      head.appendChild(h('div', { class: 'tt-room' }, h('b', { text: main }), subr ? h('span', { class: 'tt-sub', text: subr }) : null, h('small', { text: bldShort(b) })));
    });
    var axis = h('div', { class: 'tt-axis', style: 'height:' + H + 'px' });
    for (var m = min; m < max; m += 60) axis.appendChild(h('span', { style: 'top:' + ((m - min) * PX) + 'px', text: C.hhmm(m) }));
    var body = h('div', { class: 'tt-body', style: 'height:' + H + 'px;--hr:' + (60 * PX) + 'px' });
    var bodyGrid = h('div', { class: 'tt-cols', style: 'grid-template-columns:' + cols });
    bodyGrid.appendChild(axis);
    items.filter(function (s) { return s.ops && !s.room; }).forEach(function (s) {
      body.appendChild(h('div', { class: 'band band-all', style: 'top:' + ((s.start - min) * PX) + 'px;height:' + ((s.end - s.start) * PX) + 'px', 'aria-hidden': 'true' }, h('span', { text: title(s) + ' ' + fmtRange(s) })));
    });
    rooms.forEach(function (r) {
      var col = h('div', { class: 'tt-col', role: 'group', 'aria-label': roomLabel(r) });
      var inRoom = items.filter(function (s) { return s.room === r; });
      inRoom.filter(function (s) { return s.ops; }).forEach(function (s) {
        col.appendChild(h('div', { class: 'band band-expo', style: 'top:' + ((s.start - min) * PX) + 'px;height:' + ((s.end - s.start) * PX) + 'px', 'aria-hidden': 'true' }, h('span', { text: t('expoBand') + ' ' + fmtRange(s) })));
      });
      C.assignLanes(inRoom.filter(function (s) { return !s.ops; }), MIN_DUR).forEach(function (p) {
        var s = p.s, on = sel.has(s.id), cf = analysis.conflicts[s.id], tv = analysis.travel[s.id];
        var hgt = Math.max(s.end - s.start, MIN_DUR) * PX - 2;
        col.appendChild(h('div', { class: 'slot tr' + (s.star ? ' is-rec' : '') + (on ? ' is-sel' : '') + (cf ? ' has-conf' : '') + (tv ? ' has-travel' : '') + (hgt < 52 ? ' tight1' : hgt < 70 ? ' tight' : '') + (p.lanes > 1 ? ' lanes' : ''), 'data-id': s.id,
          style: 'top:' + ((s.start - min) * PX) + 'px;height:' + hgt + 'px;left:calc(' + (p.lane * 100 / p.lanes) + '% + 2px);width:calc(' + (100 / p.lanes) + '% - 4px);--h:' + trackHue(s.track) },
          h('button', { type: 'button', class: 'slot-open', 'data-act': 'open', 'data-id': s.id },
            h('span', { class: 'slot-t' }, s.star ? h('span', { class: 'rec-mark', text: (hgt >= 60 && p.lanes === 1) ? '★ ' + t('recShort') : '★' }) : null, C.hhmm(s.start) + (hgt >= 60 ? '–' + C.hhmm(s.end) : ''), (cf || tv) ? h('span', { class: 'warn-mark', text: '⚠' }) : null),
            h('span', { class: 'slot-n', lang: state.lang === 'en' ? 'en' : 'ja', text: title(s) })),
          h('button', { type: 'button', class: 'tog tog-mini', 'data-act': 'tog', 'data-id': s.id, 'aria-pressed': on ? 'true' : 'false', 'aria-label': t('joinAria') + ': ' + title(s) },
            h('span', { class: 'tog-mark', 'aria-hidden': 'true', text: on ? '✓' : '＋' }))));
      });
      bodyGrid.appendChild(col);
    });
    body.appendChild(bodyGrid);
    var tt = h('div', { class: 'tt', style: 'min-width:' + minW + 'px' }, head, body);
    root.appendChild(h('div', { class: 'tt-scroll', id: 'ttScroll', tabindex: '0', role: 'region', 'aria-label': t('grid') + ' ' + fmtDate(days[day], true) }, tt));
    root.appendChild(h('p', { class: 'grid-hint', text: t('gridHint') }));
    return root;
  }

  // ---------- おすすめ(日ごと) ----------
  function recsView(analysis) {
    var groups = C.recsByDay(S), total = S.filter(function (s) { return s.star; }).length;
    var root = h('div', { class: 'recs' });
    root.appendChild(h('h2', { class: 'mine-h', text: t('recsTitle', { n: total }) }));
    root.appendChild(h('p', { class: 'recs-lead', text: t('recsLead') }));
    root.appendChild(h('p', {}, h('button', { type: 'button', class: 'btn btn-primary btn-big', 'data-act': 'stars', 'aria-disabled': starsDone() ? 'true' : null, text: starsDone() ? t('pickStarsDone') : sel.size ? t('pickStarsReplace', { n: total }) : t('pickStarsN', { n: total }) })));
    groups.forEach(function (g) {
      var sec = h('section', { class: 'day-sec' }, h('h2', { class: 'day-h', text: t('recsDay', { d: fmtDate(days[g.day], true), n: g.items.length }) }));
      g.items.forEach(function (s) { sec.appendChild(card(s, analysis)); });
      root.appendChild(sec);
    });
    return root;
  }

  // ---------- 私の予定 ----------
  function shareUrl() {
    var base = location.href.split('#')[0];
    return base + '#' + C.encodeShare(sel);
  }
  function mineView(analysis) {
    var list = C.sortSessions(selected()), root = h('div', { class: 'mine', id: 'mine' });
    root.appendChild(h('h2', { class: 'mine-h', text: t('mineTitle') }));
    if (!list.length) {
      root.appendChild(h('div', { class: 'empty' }, h('p', { class: 'empty-t', text: t('mineEmpty') }), h('p', { text: t('mineEmptyHint' ) }),
        h('p', {}, h('button', { type: 'button', class: 'btn', 'data-act': 'stars', text: t('pickStarsN', { n: S.filter(function (s) { return s.star; }).length }) }))));
      return root;
    }
    var nt = Object.keys(analysis.travel).length;
    var pairs = 0; Object.keys(analysis.conflicts).forEach(function (k) { pairs += analysis.conflicts[k].length; }); pairs = pairs / 2;
    root.appendChild(h('div', { class: 'mine-sum' }, h('p', { class: 'mine-n', text: t('mineN', { n: list.length }) }),
      h('p', { class: 'mine-s ' + ((pairs || nt) ? 'bad' : 'good'), text: (pairs || nt) ? t('sumConf', { c: pairs, t: Math.round(nt / 2) }) : t('sumOk') })));
    root.appendChild(h('div', { class: 'mine-actions no-print' },
      h('button', { type: 'button', class: 'btn', 'data-act': 'print', text: t('print') }),
      h('button', { type: 'button', class: 'btn', 'data-act': 'ics', text: t('ics') }),
      h('button', { type: 'button', class: 'btn btn-quiet', 'data-act': 'clearall', text: t('clearAll') })));
    root.appendChild(h('p', { class: 'share-help no-print', text: t('gcalHelp') }));
    var url = shareUrl();
    root.appendChild(h('div', { class: 'share no-print' }, h('label', { for: 'shareUrl', class: 'share-l', text: t('share') }),
      h('div', { class: 'share-row' }, h('input', { id: 'shareUrl', type: 'text', readonly: true, value: url, class: 'share-in' }), h('button', { type: 'button', class: 'btn', 'data-act': 'copy', text: t('copy') })),
      h('p', { class: 'share-help', text: t('shareHelp') })));
    var cur = -1, sec, prev = null;
    list.forEach(function (s) {
      if (s.day !== cur) { cur = s.day; prev = null; sec = h('section', { class: 'day-sec' }, h('h2', { class: 'day-h', text: fmtDate(days[s.day], true) })); root.appendChild(sec); }
      if (prev && s.start > prev.end && !(s.start < prev.end)) { var gap = s.start - prev.end; if (gap >= 15) sec.appendChild(h('p', { class: 'gap', text: t('free', { m: gap }) })); }
      sec.appendChild(card(s, analysis, { compact: true }));
      if (!prev || s.end > prev.end) prev = s;
    });
    return root;
  }

  // ---------- 詳細(ドロワー) ----------
  var visibleOrder = [], lastOpener = null;
  function linkify(text) {
    var frag = document.createDocumentFragment(), re = /https?:\/\/[^\s<>"'`]+/g, last = 0, m;
    while ((m = re.exec(text))) {
      var url = m[0], trail = '';
      var mt = /[.,;:!?)\]」』）、。]+$/.exec(url); if (mt) { trail = mt[0]; url = url.slice(0, -trail.length); }
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      frag.appendChild(h('a', { href: url, target: '_blank', rel: 'noopener noreferrer', text: url }));
      if (trail) frag.appendChild(document.createTextNode(trail));
      last = m.index + m[0].length;
    }
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    return frag;
  }
  function prose(text, lang) {
    var box = h('div', { class: 'prose', lang: lang });
    String(text).split('\n').forEach(function (line) { if (line.trim()) box.appendChild(h('p', {}, linkify(line))); });
    return box;
  }
  function renderDrawer() {
    var dr = $('drawer'), s = byId[state.openId];
    if (!s) return;
    var prevScroll = $('dScroll') ? $('dScroll').scrollTop : 0;
    var analysis = C.analyze(selected()), on = sel.has(s.id), idx = visibleOrder.indexOf(s.id);
    var ja = h('section', { class: 'dsec' }, h('h3', { text: t('descJa') }), prose(s.descJa, 'ja'), h('p', { class: 'note', text: t('descJaNote') }));
    var en = h('section', { class: 'dsec' }, h('h3', { text: t('descEn') }), prose(s.desc, 'en'));
    var spk = h('section', { class: 'dsec' }, h('h3', { text: t('speakers') }));
    if (s.speakers.length) spk.appendChild(h('ul', { class: 'spk-list' }, s.speakers.map(function (p) {
      return h('li', {}, h('b', { text: p.name }), (p.job || p.company) ? h('span', { class: 'spk-sub', text: [p.job, p.company].filter(Boolean).join(' · ') }) : null);
    }))); else spk.appendChild(h('p', { class: 'note', text: t('noSpeakers') }));
    dr.replaceChildren(
      h('div', { class: 'd-top' },
        h('button', { type: 'button', class: 'icon-btn', 'data-act': 'prev', 'aria-label': t('prev'), text: '‹', disabled: idx <= 0 }),
        h('button', { type: 'button', class: 'icon-btn', 'data-act': 'next', 'aria-label': t('next'), text: '›', disabled: idx < 0 || idx >= visibleOrder.length - 1 }),
        h('span', { class: 'd-label', text: t('detail') }),
        h('button', { type: 'button', class: 'icon-btn d-close', 'data-act': 'close', 'aria-label': t('close'), text: '✕', id: 'dClose' })),
      h('div', { class: 'd-scroll', id: 'dScroll' },
        h('div', { class: 'meta' }, trackChip(s), badges(s)),
        h('h2', { class: 'd-title', id: 'dTitle', lang: state.lang === 'en' ? 'en' : 'ja', text: title(s) }),
        h('p', { class: 'd-title2', lang: state.lang === 'en' ? 'ja' : 'en', text: title2(s) }),
        h('dl', { class: 'facts' },
          h('div', {}, h('dt', { text: t('when') }), h('dd', {}, fmtDate(s.date, true) + ' ' + fmtRange(s) + '(' + t('dur', { n: s.end - s.start }) + ')', h('span', { class: 'tz-note', text: t('localNote') + ' · ' + t('jst', { r: C.jstRange(s.start, s.end, state.lang) }) }))),
          h('div', {}, h('dt', { text: t('where') }), h('dd', { text: s.room ? roomLabel(s.room) + ' — ' + bldLabel(s.bld) : t('noRoom') }))),
        s.star && s.why ? h('p', { class: 'd-why', lang: state.lang === 'en' ? 'en' : 'ja' }, h('b', { text: '★ ' + t('why') }), whyText(s)) : null,
        s.ops ? null : toggleBtn(s, 'tog-big'),
        s.ops ? null : h('p', { class: 'd-gcal' }, gcalLink(s, 'btn btn-wide')),
        warnEls(s, analysis),
        spk, state.lang === 'en' ? [en, ja] : [ja, en],
        h('p', { class: 'd-official' }, h('a', { class: 'btn', href: s.url, target: '_blank', rel: 'noopener noreferrer', 'aria-label': t('official').replace(' ↗', '') + ' — ' + title(s) }, t('official')), h('span', { class: 'note', text: ' ' + t('officialNote') }))));
    if (prevScroll) $('dScroll').scrollTop = prevScroll;
  }
  var pushed = false, ignorePops = 0;
  function openDetail(id, opener) {
    state.openId = Number(id); if (opener) lastOpener = opener;
    if (!pushed) { try { history.pushState({ uxr: 1 }, ''); pushed = true; } catch (e) {} }
    renderDrawer(); setInert(true);
    $('drawer').hidden = false; $('scrim').hidden = false; document.body.classList.add('lock');
    $('dScroll').scrollTop = 0;
    var c = $('dClose'); if (c) c.focus();
  }
  function closeDetail(fromPop) {
    if (state.openId == null) return;
    if (pushed) { pushed = false; if (!fromPop) { try { ignorePops++; history.back(); } catch (e) { ignorePops--; } } }
    var id = state.openId; state.openId = null;
    $('drawer').hidden = true; $('scrim').hidden = true; document.body.classList.remove('lock'); setInert(false);
    var back = document.querySelector('[data-act="open"][data-id="' + id + '"]') || lastOpener;
    if (back && document.contains(back)) back.focus(); else $('main').focus();
  }
  function setInert(on) { ['hd', 'bar', 'main', 'ft', 'shareBanner', 'intro', 'fab'].forEach(function (id) { var e = $(id); if (e) { if (on) e.setAttribute('inert', ''); else e.removeAttribute('inert'); } }); }
  function stepDetail(dir) {
    var i = visibleOrder.indexOf(state.openId) + dir; if (i < 0 || i >= visibleOrder.length) return;
    state.openId = visibleOrder[i]; renderDrawer(); $('dScroll').scrollTop = 0;
    var b = document.querySelector('#drawer [data-act="' + (dir < 0 ? 'prev' : 'next') + '"]'); (b && !b.disabled ? b : $('dClose')).focus();
  }

  // ---------- 上のバー ----------
  var searchInput;
  function seg(label, pressed, onclick, extra, fk) { return h('button', { type: 'button', 'data-fk': fk, class: 'seg' + (extra ? ' ' + extra : ''), 'aria-pressed': pressed ? 'true' : 'false', onclick: onclick, text: label }); }
  function activeFilterCount() { return (state.tracks.length ? 1 : 0) + (state.room !== 'all' ? 1 : 0) + (state.onlyMine ? 1 : 0) + (state.showOps ? 0 : 1); }
  function resetFilters() { state.tracks = []; state.room = 'all'; state.onlyMine = false; state.onlyStar = false; state.showOps = true; state.q = ''; searchInput.value = ''; render(); }
  function renderBar() {
    var bar = $('bar'), nStars = S.filter(function (s) { return s.star; }).length;
    var tabs = h('div', { class: 'tabs', role: 'group', 'aria-label': t('viewLabel') });
    [['grid', t('grid')], ['list', t('list')], ['recs', t('recs') + ' ' + nStars], ['mine', t('mine') + ' ' + sel.size]].forEach(function (x) {
      tabs.appendChild(h('button', { type: 'button', class: 'tab', 'aria-pressed': state.view === x[0] ? 'true' : 'false', 'data-fk': 'view-' + x[0], onclick: function () { setView(x[0]); } }, x[1] + ''));
    });
    var row1 = h('div', { class: 'row r1' }, tabs);
    var kids = [row1];
    var dayseg = null;
    if (state.view !== 'mine' && state.view !== 'recs') {
      dayseg = h('div', { class: 'daysegs', role: 'group', 'aria-label': t('dayLabel') });
      if (state.view !== 'grid') dayseg.appendChild(seg(t('allDays'), state.day === 'all', function () { state.day = 'all'; render(); }, '', 'day-all'));
      days.forEach(function (d, i) { dayseg.appendChild(seg(fmtDate(d), state.day === i, function () { state.day = i; render(); }, '', 'day-' + i)); });
      row1.appendChild(dayseg);
      var trackBox = h('div', { class: 'chips', role: 'group', 'aria-label': t('tracks') });
      D.tracks.forEach(function (tr) {
        trackBox.appendChild(h('button', { type: 'button', class: 'chip tr', 'data-fk': 'trk-' + trackIdx(tr), style: '--h:' + trackHue(tr), 'aria-pressed': state.tracks.indexOf(tr) >= 0 ? 'true' : 'false',
          onclick: function () { var i = state.tracks.indexOf(tr); if (i >= 0) state.tracks.splice(i, 1); else state.tracks.push(tr); render(); } }, h('i', { class: 'dot', 'aria-hidden': 'true' }), trackLabel(tr)));
      });
      var roomSel = h('select', { id: 'roomSel', 'data-fk': 'room', class: 'sel', onchange: function () { state.room = this.value; render(); } }, h('option', { value: 'all', text: t('allRooms') }),
        D.rooms.map(function (r) { return h('option', { value: r, text: roomLabel(r), selected: state.room === r }); }));
      roomSel.value = state.room;
      var tg = function (key, label) { return h('label', { class: 'check' }, h('input', { type: 'checkbox', 'data-fk': 'chk-' + key, checked: state[key], onchange: function () { state[key] = this.checked; render(); } }), h('span', { text: label })); };
      var n = activeFilterCount();
      var det = h('details', { class: 'filters', ontoggle: function () { state.filtersOpen = this.open; } },
        h('summary', { text: n ? t('filtersActive', { n: n }) : t('filters') }),
        h('div', { class: 'fl-body' }, h('p', { class: 'fl-l', text: t('tracks') }), trackBox,
          h('div', { class: 'fl-row' }, h('label', { for: 'roomSel', class: 'fl-l', text: t('room') }), roomSel),
          h('div', { class: 'fl-row checks' }, tg('onlyMine', t('onlyMine')), tg('showOps', t('showOps'))),
          h('button', { type: 'button', 'data-fk': 'reset', class: 'btn btn-quiet', onclick: resetFilters, text: t('clear') })));
      if (state.filtersOpen) det.setAttribute('open', '');
      var sw = h('div', { class: 'searchwrap' }, h('label', { for: 'q', class: 'sr-only', text: t('search') }), searchInput);
      searchInput.placeholder = t('searchPh');
      kids.push(h('div', { class: 'row r3' }, sw, h('button', { type: 'button', class: 'chip chip-rec', 'data-fk': 'chk-onlyStar', 'aria-pressed': state.onlyStar ? 'true' : 'false', onclick: function () { state.onlyStar = !state.onlyStar; render(); }, text: t('onlyStarChip') }), det, h('button', { type: 'button', class: 'btn btn-star', 'data-act': 'stars', 'aria-disabled': starsDone() ? 'true' : null, text: starsLabel(nStars) })));
    }
    bar.replaceChildren.apply(bar, kids);
  }

  // ---------- 全体の描画 ----------
  var savedScroll = {};
  function render() {
    var ae = document.activeElement, focusKey = null;
    if (ae && ae.getAttribute && ae.getAttribute('data-act')) focusKey = { act: ae.getAttribute('data-act'), id: ae.getAttribute('data-id'), inDrawer: $('drawer').contains(ae) };
    else if (ae && ae.getAttribute && ae.getAttribute('data-fk')) focusKey = { fk: ae.getAttribute('data-fk') };
    var sc = $('ttScroll'); if (sc) savedScroll = { l: sc.scrollLeft, t: sc.scrollTop, same: state.view === 'grid' };
    if (state.view === 'grid' && state.day === 'all') state.day = 0;
    document.documentElement.lang = state.lang; document.title = t('title');
    document.body.setAttribute('data-mode', state.view);
    renderChrome(); renderBar(); renderView();
    if (state.openId != null) { visibleOrder = currentOrder(); renderDrawer(); }
    var fab = $('fab'); fab.hidden = !(sel.size && state.view === 'list'); fab.textContent = t('fab', { n: sel.size });
    var sc2 = $('ttScroll'); if (sc2 && savedScroll.same) { sc2.scrollLeft = savedScroll.l; sc2.scrollTop = savedScroll.t; }
    if (focusKey) {
      var q = focusKey.fk ? '[data-fk="' + focusKey.fk.replace(/"/g, '') + '"]' : (focusKey.inDrawer ? '#drawer ' : '#view ') + '[data-act="' + focusKey.act + '"]' + (focusKey.id ? '[data-id="' + focusKey.id + '"]' : '');
      var el = document.querySelector(q) || (focusKey.act ? document.querySelector('#bar [data-act="' + focusKey.act + '"]') : null);
      if (el && el !== document.activeElement) el.focus();
      else if (!el && (!document.activeElement || document.activeElement === document.body) && state.openId == null) $('main').focus();
    }
  }
  function currentList() {
    var f = { day: state.view === 'grid' ? state.day : state.day, tracks: state.tracks, room: state.room, q: state.q, onlyMine: state.onlyMine, onlyStar: state.onlyStar, showOps: state.showOps };
    return C.filterSessions(S, f, sel);
  }
  function currentOrder() {
    if (state.view === 'mine') return C.sortSessions(selected()).map(function (s) { return s.id; });
    if (state.view === 'recs') return C.recsByDay(S).reduce(function (a, g) { return a.concat(g.items.map(function (s) { return s.id; })); }, []);
    var l = currentList().filter(function (s) { return !(state.view === 'grid' && s.ops); });
    if (state.view === 'grid') { var d = state.day === 'all' ? 0 : state.day; l = l.filter(function (s) { return s.day === d; }); }
    return C.sortSessions(l).map(function (s) { return s.id; });
  }
  function renderView() {
    var v = $('view'), analysis = C.analyze(selected()), list = (state.view === 'mine' || state.view === 'recs') ? [] : currentList(), node;
    if (state.view === 'grid') node = gridView(list, analysis); else if (state.view === 'list') node = listView(list, analysis); else if (state.view === 'recs') node = recsView(analysis); else node = mineView(analysis);
    v.replaceChildren(node); $('loading').hidden = true;
    visibleOrder = currentOrder();
  }
  function renderChrome() {
    $('h1').textContent = t('title'); $('subtitle').textContent = t('subtitle'); $('skip').textContent = t('skip');
    var th = state.theme, thLabel = th === 'light' ? t('themeLight') : th === 'dark' ? t('themeDark') : t('themeAuto');
    if (th === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', th);
    $('hdTools').replaceChildren(
      h('div', { class: 'langseg', role: 'group', 'aria-label': t('lang') },
        h('button', { type: 'button', 'data-fk': 'lang-ja', class: 'seg', lang: 'ja', 'aria-pressed': state.lang === 'ja' ? 'true' : 'false', onclick: function () { state.lang = 'ja'; savePrefs(); render(); }, text: '日本語' }),
        h('button', { type: 'button', 'data-fk': 'lang-en', class: 'seg', lang: 'en', 'aria-pressed': state.lang === 'en' ? 'true' : 'false', onclick: function () { state.lang = 'en'; savePrefs(); render(); }, text: 'English' })),
      h('button', { type: 'button', 'data-fk': 'theme', class: 'btn theme-btn', onclick: function () { state.theme = state.theme === 'auto' ? 'light' : state.theme === 'light' ? 'dark' : 'auto'; savePrefs(); render(); }, 'aria-label': t('theme') + ': ' + thLabel, text: t('theme') + ': ' + thLabel }));
    $('legend').replaceChildren(h('span', { class: 'lg-label', text: t('legendLabel') + ':' }), h('span', { class: 'lg lg-rec', text: t('legendRec') }), h('span', { class: 'lg lg-sel', text: t('legendSel') }), h('span', { class: 'lg lg-warn', text: t('legendWarn') }));
    var intro = $('intro');
    intro.hidden = state.introDismissed;
    if (!state.introDismissed) intro.replaceChildren(h('p', { text: t('intro') }), h('button', { type: 'button', class: 'icon-btn intro-x', 'aria-label': t('introClose'), text: '✕', onclick: function () { state.introDismissed = true; savePrefs(); render(); } }));
    $('ft').replaceChildren(h('p', { text: t('tzNote') + ' ' + t('srcNote', { d: D.builtAt }) }), h('p', { text: t('trNote') + ' ' + t('privNote') }));
    renderShareBanner();
  }

  // ---------- 共有リンクの受け取り ----------
  var pendingShare = null;
  function checkHash() {
    var r = C.decodeShare(location.hash, known);
    if (!r) return;
    if (!r.ids.length) { clearHash(); toast(t('shareNone')); return; }
    pendingShare = r; render();
  }
  function clearHash() { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; } }
  function renderShareBanner() {
    var b = $('shareBanner');
    if (!pendingShare) { b.hidden = true; b.replaceChildren(); return; }
    var p = pendingShare, list = C.sortSessions(p.ids.map(function (id) { return byId[id]; }));
    b.hidden = false;
    b.replaceChildren(
      h('p', { class: 'sb-t', text: t('shareTitle', { n: list.length }) + (p.unknown ? ' ' + t('shareUnknown', { n: p.unknown }) : '') }),
      h('details', { class: 'sb-d' }, h('summary', { text: t('shareView') }), h('ul', {}, list.map(function (s) { return h('li', { text: fmtDate(s.date, true) + ' ' + fmtRange(s) + ' ' + title(s) }); }))),
      h('div', { class: 'sb-a' },
        h('button', { type: 'button', class: 'btn btn-primary', text: t('shareMerge'), onclick: function () { var ids = Array.from(sel).concat(p.ids); pendingShare = null; clearHash(); state.view = 'mine'; savePrefs(); setSel(ids, t('shareMerged', { n: new Set(ids).size }), true); window.scrollTo(0, 0); } }),
        sel.size ? h('button', { type: 'button', class: 'btn', text: t('shareReplace', { n: sel.size }), onclick: function () { pendingShare = null; clearHash(); state.view = 'mine'; savePrefs(); setSel(p.ids, t('shareReplaced', { n: p.ids.length }), true); window.scrollTo(0, 0); } }) : null,
        h('button', { type: 'button', class: 'btn btn-quiet', text: t('shareIgnore'), onclick: function () { pendingShare = null; clearHash(); render(); } })));
  }

  // ---------- 動作(.ics・コピー・印刷) ----------
  function downloadICS() {
    var ics = C.buildICS(selected().filter(function (s) { return !s.ops; }), { lang: state.lang, roomLabel: roomLabel });
    var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' }), url = URL.createObjectURL(blob);
    var a = h('a', { href: url, download: 'unitedxr-europe-2026.ics' }); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function copyShare() {
    var inp = $('shareUrl'); if (!inp) return; inp.value = shareUrl(); inp.focus(); inp.select();
    var ok = false;
    function done(good) { toast(good ? t('copied') : t('copyFail')); say(good ? t('copied') : t('copyFail')); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(inp.value).then(function () { done(true); }, function () { try { ok = document.execCommand('copy'); } catch (e) {} done(ok); });
    else { try { ok = document.execCommand('copy'); } catch (e) {} done(ok); }
  }

  // ---------- イベント ----------
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null;
    if (b) {
      var act = b.getAttribute('data-act'), id = b.getAttribute('data-id');
      if (act === 'tog') toggle(Number(id));
      else if (act === 'open') { var gs = window.getSelection && window.getSelection().toString(); if (gs && gs.trim()) return; openDetail(id, b); }
      else if (act === 'close') closeDetail();
      else if (act === 'prev') stepDetail(-1); else if (act === 'next') stepDetail(1);
      else if (act === 'print') window.print();
      else if (act === 'ics') downloadICS();
      else if (act === 'copy') copyShare();
      else if (act === 'clearall') { if (sel.size) setSel([], t('cleared'), true); }
      else if (act === 'stars') {
        if (starsDone()) return;
        var ids = starIds();
        setSel(ids, t('starsSet', { n: ids.length }), true);
      }
      return;
    }
    var c = e.target.closest ? e.target.closest('.card') : null;
    if (c && !e.target.closest('a,button,input,select,summary') && !(window.getSelection && window.getSelection().toString().trim())) openDetail(c.getAttribute('data-id'), c.querySelector('.open'));
    if (e.target.id === 'scrim') closeDetail();
  });
  document.addEventListener('keydown', function (e) {
    if (state.openId == null) return;
    if (e.key === 'Escape') { e.preventDefault(); closeDetail(); return; }
    if (e.key === 'Tab') {
      var f = Array.prototype.filter.call($('drawer').querySelectorAll('a[href],button:not([disabled]),input,select,[tabindex="0"]'), function (x) { return x.offsetParent !== null; });
      if (!f.length) return; var first = f[0], last = f[f.length - 1];
      if (!$('drawer').contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('hashchange', checkHash);
  window.addEventListener('popstate', function () { if (ignorePops > 0) { ignorePops--; return; } if (state.openId != null) { pushed = false; closeDetail(true); } });
  window.addEventListener('storage', function (e) { if (e.key === C.KEY_SEL) { sel = new Set(C.loadSelection(store, known)); render(); } });
  var viewBeforePrint = null;
  window.addEventListener('beforeprint', function () { if (state.view !== 'mine') { viewBeforePrint = state.view; state.view = 'mine'; render(); } });
  window.addEventListener('afterprint', function () { if (viewBeforePrint) { state.view = viewBeforePrint; viewBeforePrint = null; render(); } });

  // ---------- 起動 ----------
  liveEl = h('div', { class: 'sr-only', 'aria-live': 'polite', id: 'live' }); document.body.appendChild(liveEl);
  document.body.appendChild(h('button', { type: 'button', class: 'fab', id: 'fab', hidden: true, onclick: function () { setView('mine'); } }));
  searchInput = h('input', { type: 'search', id: 'q', 'data-fk': 'q', class: 'q', autocomplete: 'off', enterkeyhint: 'search', oninput: function () { state.q = this.value; renderView(); if (state.openId != null) { /* 閉じてから探す */ } } });
  window.__uxr = { state: state, sel: function () { return Array.from(sel); } };
  render(); checkHash();
})();
