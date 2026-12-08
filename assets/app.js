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
      print: '印刷', ics: 'カレンダー(.ics)に書き出す', share: '予定のバックアップ(リンク)', copy: 'コピー', copied: 'コピーしました', copyFail: '選択して手動でコピーしてください',
      shareHelp: 'このリンクは予定のコピーです。二人の同期とは別物で、開いた端末では「その人自身の予定」だけが変わります(相手の予定には入りません)。取り込む前に確認が出ます。',
      clearAll: 'すべて解除', cleared: '参加予定をすべて解除しました', undo: '元に戻す', undone: '元に戻しました',
      sumConf: '', sumPairs: 'かち合い %c 組', sumTravel: '移動に注意 %t 件', sumOk: '✓ かち合いはありません', free: '空き %m 分',
      shareNone: '共有リンクから読み取れる予定がありませんでした', shareTitle: '予定のバックアップのリンクです(%n件)。取り込んでも変わるのは、あなた(自分)の予定だけで、相手の予定には入りません', shareUnknown: '(読み取れなかった %n 件は無視しました)', shareMerge: 'あなたの予定に加える', shareReplace: '置き換える(いまの %n 件は消えます)', shareView: '中身を見る', shareIgnore: '取り込まない(そのまま)',
      shareMerged: '共有された予定を追加しました(計 %n 件)', shareReplaced: '共有された予定に置き換えました(計 %n 件)',
      theme: 'テーマ', themeAuto: '自動', themeLight: 'ライト', themeDark: 'ダーク', lang: '言語',
      fab: '私の予定を見る(%n)',
      tzNote: '時刻はブリュッセル現地時間です。', srcNote: '情報源: UnitedXR Europe 公式アジェンダ(awexr.com)の写し(取得 %d)。最新の内容は公式ページでご確認ください。',
      trNote: '日本語は AI による全文訳です。固有名詞は原語のままにしています。', privNote: '選択はこのブラウザの localStorage にだけ保存され、外部には送信されません。',
      expoBand: '展示・プレイグラウンド開場', lunch: 'ランチ', gridHint: '横にスクロールできます。時刻はブリュッセル現地時間です。', allHidden: '右にも会場があります',
      gcal: 'Google カレンダーに追加', gcalHelp: 'まとめて入れるときは、上の「カレンダー(.ics)に書き出す」で作ったファイルを、Google カレンダーの 設定 → インポート/エクスポート → インポート で選びます。(Google の URL では一括追加できません。)', localNote: 'ブリュッセル現地時間', local: '現地', gcalAria: '%t を Google カレンダーに追加(新しいタブで開きます)', jst: '日本時間 %r', jstShort: '日本 %r',
      recShort: 'おすすめ', recs: '★ おすすめ', recsTitle: 'R&D のおすすめ(%n 件)', recsLead: 'R&D 担当が選んだ、日ごとのおすすめです。「見どころ」の一言は、題・説明・登壇者から言える範囲だけを書いています。', pickStarsDone: '★ おすすめを選択済み', recsDay: '%d・%n 件', why: '見どころ', onlyStarChip: '★ おすすめのみ', legendRec: '★ R&D 担当のおすすめ', legendSel: '✓ 参加予定', legendWarn: '⚠ かち合い・移動注意', legendLabel: '印の見方',
      selected: '選択中', conflictBadge: 'かち合い', travelBadge: '移動注意',
      titleShort: 'UnitedXR 2026', allShort: '全日', navDuo: '二人', navMine: '私の予定', navMenu: 'メニュー', navAria: '表示の切り替え', duoTitle: '二人の予定',
      now: 'いま', nowLive: '進行中', nowNext: '次', nowIn: 'あと%u', nowTill: '〜%t', nowNone: '次の予定はありません', nowEmpty: '予定を選ぶと「次」が出ます', nowBefore: '開幕まで あと%d日', nowAfter: '会期は終了しました', nowBetween: '会期外です',
      nowOutToast: '会期外です。ブリュッセルはいま %d %t です(会期は 12/7〜9)', nowLineAria: 'ブリュッセルの現在時刻 %t', cnt: '件', mineNextAria: '次の予定', mineNoNext: '次の予定はありません', mineNone: '予定なし', mineEnded: '終了', mineMore: '印刷・書き出し・バックアップ', moveTo: '移動 → %b', peerAway: '%w は %t %r', removedNote: '公式の日程から削除された予定があり、参加予定から外しました(%n件): %t', hintPlus: '丸い「＋」を押すと参加予定に入ります。横にスクロールすると他の会場が見えます。★ は R&D のおすすめです。', legendBands: '左の時刻の帯: 青=自分の予定の時間、線=相手(%w)の予定の時間。「一緒」=同じ枠、「別行動」=重なる別の枠。', syncShort_ok_: '', syncShort_ok: '共有中', syncShort_pending: '未送信', syncShort_offline: '圏外', syncShort_error: '異常', syncShort_wait: '接続中', syncShort_off: '', duoIdle: '%w はいま予定なし・次は', nowLocal: '現地', nowLiveFull: 'いま進行中', clockZone: 'ブリュッセル', clockBefore: 'あと%d日', clockAfter: '終了', nowJump: 'いまの位置へ移動',
      whoTitle: 'あなたは誰ですか?', whoLead: 'F と N は、二人の予定を見分けるための印です(イニシャルだけ)。相手が N なら、あなたは F を選びます。この端末に記憶され、あとからいつでも切り替えられます。', whoLater: '1人で使う(あとで決める)', whoSet: '%w として使います', whoBadgeAria: '自分は %w(押すと切り替え)', whoUnsetAria: '自分は誰か選ぶ', whoHow: '「＋ 参加」で参加予定に入ります。題を押すと全文・登壇者・公式リンクが開きます。時刻はブリュッセル現地時間です。',
      roomTitle: '二人で共有', roomHint: '相手の予定をここに出すには、共有ルームを作って相手を招待します。', roomCreateShort: '共有ルームを作る', roomLead: '二人の予定が自動で同期されています。サーバーに保存されるのは、選んだセッションの番号と F / N の印だけです。自分が F か N かは、メニューの「あなたは誰ですか?」でいつでも切り替えられます。', roomCreate: '共有ルームを作る', roomInvite: '招待リンクをコピー', roomSend: '招待リンクを送る', roomInviteHelp: 'リンクを知っている人は誰でもこのルームに入れます。二人以外には送らないでください。', roomLeave: 'この端末の共有をやめる', roomLeft: '共有をやめました(予定はこの端末に残ります)', roomNoServer: '二人共有はまだ始まっていません。開始リンク(または QR)を開くと始まります。一人用ではそのまま使えます。', epSwitchConfirm: '共有サーバーの場所が、いまのものと違うリンクです。切り替えると、予定の送り先が変わります。信頼できる相手のリンクのときだけ続けてください。切り替えますか?', roomSwitchConfirm: 'いまの共有ルームから、リンクの共有ルームへ切り替えます。よろしいですか?(いまの部屋の予定はこの端末に残りますが、もう同期されません)', setupDone: '二人共有の設定を取り込みました', syncDenied: 'アクセスコードが合いません。開始リンクを開き直してください。', statusNone: '二人共有はまだ始まっていません。開始リンク(または QR)を開いてください。', statusWho: '自分が F か N かを選ぶと、共有が始まります。', statusError: '共有サーバーに届いていません。通信を確かめるか、開始リンクを開き直してください。', startedAs: '%w として、二人共有を始めました', sharedNote: '参加予定に追加しました。相手の画面にも数秒で出ます', syncNone: '共有なし', roomJoined: '共有ルームに接続しました', copiedInvite: '招待リンクをコピーしました', roomYou: '自分',
      syncOk: '同期済み', syncPending: '未送信', syncOffline: 'オフライン', syncError: '接続エラー', syncWait: '接続中', syncOff: '共有なし',
      duoNone: '共有ルームを作るか、招待リンクを開くと、二人の予定がここに並びます。', duoEmpty: 'まだ誰も参加予定を選んでいません。', together: '一緒', apart: '別行動', onlyW: '%w だけ', duoNow: 'いまの二人', whoUsed: '相手が使っている印', duoStale: '通信できていません。相手の予定は %h 時点の内容です(現地時間)。',  duoAt: '%w はいま', duoNextOf: '%w は次', duoNothing: '予定なし', duoLead: '同じ枠なら「一緒」、重なる別の枠なら「別行動」です。',
      menuTitle: 'メニュー', filtersTitle: '検索・絞り込み', showResults: '%n 件を見る', menuRecs: '★ おすすめ一覧を開く', helpTitle: '使い方・凡例', done: '閉じる', display: '表示', sheetClose: '閉じる',
      privNote2: '共有ルームを使うときだけ、選んだセッションの番号と F / N の印が共有サーバー(Cloudflare)に送られます。', peerUpdated: '%w の予定が更新されました', peerAdded: '%w が %t を選びました', bandHelp: '相手の予定は、各枠のイニシャルの印と、会場見出しの件数で分かります。', peerRemoved: '%w が %t を外しました', peerMany: '%w の予定が %n 件変わりました(%t ほか)', flowBtn: '二人の流れ', stNone: ''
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
      sumConf: '', sumPairs: '%c clash(es)', sumTravel: '%t walking warning(s)', sumOk: '✓ No clashes', free: '%m min free',
      shareNone: 'No readable sessions in the shared link', shareTitle: 'This is a plan backup link (%n session(s)). Importing changes only YOUR plan; it does not go into the other person\'s plan', shareUnknown: '(%n unreadable item(s) ignored)', shareMerge: 'Add to my plan', shareReplace: 'Replace my plan (%n current will be lost)', shareView: 'See contents', shareIgnore: 'Ignore',
      shareMerged: 'Shared sessions added (%n total)', shareReplaced: 'Replaced with the shared plan (%n total)',
      theme: 'Theme', themeAuto: 'Auto', themeLight: 'Light', themeDark: 'Dark', lang: 'Language',
      fab: 'View my plan (%n)',
      tzNote: 'Times are Brussels local time.', srcNote: 'Source: a copy of the official UnitedXR Europe agenda (awexr.com), fetched %d. Check the official pages for the latest.',
      trNote: 'Japanese text is an AI translation of the full text.', privNote: 'Your selection is stored only in this browser (localStorage) and never sent anywhere.',
      expoBand: 'Expo & Playground open', lunch: 'Lunch', gridHint: 'Scroll sideways. Times are Brussels local time.', allHidden: 'More venues to the right',
      gcal: 'Add to Google Calendar', gcalHelp: 'To add many at once, use "Export to calendar (.ics)" above and import it in Google Calendar: Settings → Import & export → Import. (Google has no bulk-add URL.)', localNote: 'Brussels local time', local: 'Local', gcalAria: 'Add %t to Google Calendar (opens in a new tab)', jst: 'Japan time %r', jstShort: 'JST %r',
      recShort: 'Pick', recs: '★ Picks', recsTitle: 'R&D picks (%n)', recsLead: 'Sessions picked by the R&D team, grouped by day. Each highlight is limited to what the title, description and speakers say.', pickStarsDone: '★ Picks already selected', recsDay: '%d · %n', why: 'Highlight', onlyStarChip: '★ Picks only', legendRec: '★ R&D pick', legendSel: '✓ In my plan', legendWarn: '⚠ Clash / walking warning', legendLabel: 'Legend',
      selected: 'Selected', conflictBadge: 'Clash', travelBadge: 'Walk',
      titleShort: 'UnitedXR 2026', allShort: 'All', navDuo: 'Together', navMine: 'My plan', navMenu: 'Menu', navAria: 'Switch view', duoTitle: 'Our plans',
      now: 'Now', nowLive: 'Live', nowNext: 'Next', nowIn: 'in %u', nowTill: 'until %t', nowNone: 'Nothing planned next', nowEmpty: 'Pick sessions and the next one shows here', nowBefore: 'Starts in %d day(s)', nowAfter: 'The event has ended', nowBetween: 'Outside the event',
      nowOutToast: 'Outside the event. It is %d %t in Brussels (event: 7–9 Dec)', nowLineAria: 'Current time in Brussels %t', cnt: '', mineNextAria: 'Next', mineNoNext: 'Nothing planned next', mineNone: 'Nothing planned', mineEnded: 'Ended', mineMore: 'Print, export, backup', moveTo: 'Move → %b', peerAway: '%w at %t %r', removedNote: 'Sessions removed from the official agenda were dropped from your plan (%n): %t', hintPlus: 'Press the round "+" to add a session. Scroll sideways for other venues. ★ marks the R&D picks.', legendBands: 'Bands by the time axis: blue = your time, line = the other person (%w). "Together" = same session, "Apart" = overlapping different sessions.', syncShort_ok_: '', syncShort_ok: 'Synced', syncShort_pending: 'Unsent', syncShort_offline: 'Offline', syncShort_error: 'Error', syncShort_wait: '…', syncShort_off: '', duoIdle: '%w: nothing now · next', nowLocal: 'Local', nowLiveFull: 'In progress now', clockZone: 'Brussels', clockBefore: 'in %d d', clockAfter: 'ended', nowJump: 'Jump to now',
      whoTitle: 'Who are you?', whoLead: 'A mark to tell your two plans apart (initial only, remembered on this device). You can switch any time.', whoLater: 'Decide later', whoSet: 'Using as %w', whoBadgeAria: 'I am %w (press to switch)', whoUnsetAria: 'Choose who you are', whoHow: 'Press "Join" to add a session. Open a title for the full text, speakers and the official link. Times are Brussels local time.',
      roomTitle: 'Share with each other', roomHint: 'To see the other person\'s plan here, create a shared room and invite them.', roomCreateShort: 'Create shared room', roomLead: 'Your two plans sync automatically. Only the numbers of the sessions you pick and your F / N mark are stored on the server. You can switch between F and N any time in the menu.', roomCreate: 'Create a shared room', roomInvite: 'Copy invite link', roomSend: 'Send invite link', roomInviteHelp: 'Anyone with the link can join this room. Send it to the two of you only.', roomLeave: 'Stop sharing on this device', roomLeft: 'Stopped sharing (your plan stays on this device)', roomNoServer: 'Sharing has not started. Open the start link (or QR) to begin. Solo use works as is.', epSwitchConfirm: 'This link points to a different sync server, so your plan would be sent elsewhere. Continue only if you trust the sender. Switch?', roomSwitchConfirm: 'Switch from the current shared room to the one in this link? (Your current plan stays on this device but will no longer sync.)', setupDone: 'Sharing is set up', syncDenied: 'The access code does not match. Open the start link again.', statusNone: 'Two-person sharing has not started. Open the start link (or QR).', statusWho: 'Choose whether you are F or N to start sharing.', statusError: 'Cannot reach the sync server. Check your connection or open your start link again.', startedAs: 'Sharing started as %w', sharedNote: 'Added. It appears on the other person\'s screen within seconds', syncNone: 'Not shared', roomJoined: 'Connected to the shared room', copiedInvite: 'Invite link copied', roomYou: 'You',
      syncOk: 'Synced', syncPending: 'Unsent', syncOffline: 'Offline', syncError: 'Connection error', syncWait: 'Connecting', syncOff: 'Not shared',
      duoNone: 'Create a shared room or open an invite link to see both plans here.', duoEmpty: 'Nobody has picked sessions yet.', together: 'Together', apart: 'Apart', onlyW: 'Only %w', duoNow: 'Right now', whoUsed: 'In use on another device', duoStale: 'Not connected. The other plan is as of %h (local time).',  duoAt: '%w is at', duoNextOf: '%w next', duoNothing: 'Nothing planned', duoLead: 'The same session = together; overlapping different sessions = apart.',
      menuTitle: 'Menu', filtersTitle: 'Search & filters', showResults: 'Show %n', menuRecs: 'Open the ★ picks list', helpTitle: 'Help & legend', done: 'Close', display: 'Display', sheetClose: 'Close',
      privNote2: 'Only when you use a shared room, the numbers of your picked sessions and your F / N mark are sent to the sync server (Cloudflare).', peerUpdated: '%w updated their plan', peerAdded: '%w picked %t', bandHelp: 'The other person\'s picks show as their initial on each session and a count on the venue header.', peerRemoved: '%w dropped %t', peerMany: '%w changed %n sessions (%t and more)', flowBtn: 'Our day', stNone: ''
    }
  };
  var WD = { ja: ['日', '月', '火', '水', '木', '金', '土'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };

  var state = {
    lang: prefs.lang === 'en' ? 'en' : 'ja',
    view: ['grid', 'list', 'recs', 'mine'].indexOf(prefs.view) >= 0 ? prefs.view : 'grid',
    day: 'all', tracks: [], room: 'all', q: '', onlyMine: false, onlyStar: false, showOps: true,
    theme: prefs.theme === 'light' || prefs.theme === 'dark' ? prefs.theme : 'auto', filtersOpen: false,
    introDismissed: !!prefs.introDismissed, openId: null, mineDay: null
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
  function saveSel() { C.saveSelection(store, sel); if (who) { selby[who] = Array.from(sel); store.set(KEY_SELBY, JSON.stringify(selby)); } if (who && roomKey && canShare()) { getMeta().dirty = true; sync.editSeq++; saveMeta(); setStatus('pending'); pokeSync(); } }
  // ---------- v2: 二人の共有・時計 ----------
  var KEY_WHO = 'uxr26.who', KEY_ROOM = 'uxr26.room', KEY_META = 'uxr26.syncmeta', KEY_SELBY = 'uxr26.selby', KEY_PEER = 'uxr26.peer', KEY_ASKED = 'uxr26.whoAsked';
  var PEOPLE = C.PEOPLE, ENDPOINT = '', CODE = '';
  (function () { var e = C.extractSecrets('#ep=' + encodeURIComponent(store.get('uxr26.ep') || '') + '&code=' + encodeURIComponent(store.get('uxr26.code') || '')); ENDPOINT = e.ep || D.syncEndpoint || ''; CODE = e.code || ''; })();
  function canShare() { return !!(ENDPOINT && CODE); }
  function readJSON(k, d) { try { var v = JSON.parse(store.get(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  var who = PEOPLE.indexOf(store.get(KEY_WHO)) >= 0 ? store.get(KEY_WHO) : null;
  var roomKey = /^[A-Za-z0-9_-]{22,128}$/.test(store.get(KEY_ROOM) || '') ? store.get(KEY_ROOM) : null;
  var meta = readJSON(KEY_META, {}); if (typeof meta !== 'object' || Array.isArray(meta)) meta = {};
  var selby = readJSON(KEY_SELBY, {}); if (typeof selby !== 'object' || Array.isArray(selby)) selby = {};
  var peer = { ids: new Set() };
  (function () { var c = readJSON(KEY_PEER, null); if (c && c.me === who && Array.isArray(c.ids)) peer.ids = new Set(C.sanitizeIds(c.ids, known)); })();
  var live = new Set(), lastBrowse = 'grid';
  var sync = { people: null, lastOk: 0, gen: 0, status: 'off', rev: null, timer: null, busy: false, fails: 0, lastActive: Date.now(), editSeq: 0, hash: null, firstGet: true };
  function otherOf(w) { return w === 'F' ? 'N' : 'F'; }
  function localPeer() { return who ? new Set(C.sanitizeIds(selby[otherOf(who)] || [], known)) : new Set(); }   // 同じ端末で切り替えて使うときの、もう一人の予定
  function roomOn() { return !!(roomKey && canShare()); }
  function duoOn() { return !!(who && (roomOn() || localPeer().size > 0)); }
  function getMeta() { if (!who) return { dirty: false, syncedT: 0 }; return meta[who] || (meta[who] = { dirty: false, syncedT: 0 }); }
  function saveMeta() { store.set(KEY_META, JSON.stringify(meta)); }
  function savePeer() { store.set(KEY_PEER, JSON.stringify({ me: who, ids: Array.from(peer.ids) })); }
  function idsOf(w) { return w === who ? sel : peer.ids; }
  function membership(s) { var o = {}; if (!duoOn()) return o; o[who] = sel.has(s.id); o[otherOf(who)] = peer.ids.has(s.id); return o; }
  function pbs(s, withLabel) {
    var m = membership(s), l = PEOPLE.filter(function (w) { return m[w]; });
    if (!l.length || !m[otherOf(who)]) return null;   // 自分だけの枠は印を出さない(✓ で分かる)。相手が関わるときだけ
    var both = l.length === 2, kids = l.map(function (w) { return h('span', { class: 'pb pb-' + w, 'aria-hidden': 'true', text: w }); });
    if (withLabel && both) kids.push(h('span', { class: 'pb-t pb-both', 'aria-hidden': 'true', text: t('together') }));
    return h('span', { class: 'pbs' + (both ? ' is-both' : ''), role: 'img', 'aria-label': both ? t('together') + ': ' + l.join(', ') : l[0] + ' ' + t('joined') }, kids);
  }
  function nowMs() { return Date.now(); }
  function nowFor(ids) { return C.nowState(S, days, nowMs(), ids); }
  function liveSet() { var a = nowFor(sel).ongoing, b = duoOn() ? nowFor(peer.ids).ongoing : []; return new Set(a.concat(b)); }

  // ----- 同期(見えている間だけ、数秒おきに確認する) -----
  function setStatus(st) { if (sync.status !== st) { var was = sync.status; sync.status = st; renderSync(); renderStatusBar(); if (/offline|error/.test(st) !== /offline|error/.test(was) && state.openId == null && (state.view === 'grid' || state.sheet === 'flow')) render(); } }
  function syncEnabled() { return !!(canShare() && roomKey); }
  function syncInterval() { var base = Date.now() - sync.lastActive < 60000 ? 4000 : 10000; return sync.fails ? Math.min(30000, base * Math.pow(2, sync.fails)) : base; }
  function schedule(ms) { clearTimeout(sync.timer); if (document.hidden || !syncEnabled()) return; sync.timer = setTimeout(syncTick, ms); }
  function stopSync() { clearTimeout(sync.timer); sync.timer = null; sync.hash = null; sync.rev = null; }
  function startSync() {
    stopSync();
    if (!syncEnabled()) { setStatus('off'); return; }
    setStatus(getMeta().dirty ? 'pending' : 'wait');
    var key = roomKey; sync.firstGet = true;
    C.roomHash(key).then(function (hs) { if (key !== roomKey) return; sync.hash = hs; sync.rev = null; schedule(0); }, function () { setStatus('error'); });
  }
  function pokeSync() { sync.lastActive = Date.now(); schedule(400); }
  function syncFail(r) {
    sync.fails = Math.min(sync.fails + 1, 5); sync.denied = r.status === 401;
    setStatus(getMeta().dirty ? 'pending' : (r.status === 0 ? 'offline' : 'error'));
    schedule(r.status === 429 ? 30000 : syncInterval());
  }
  function syncTick() {
    if (sync.busy || !syncEnabled() || !sync.hash || document.hidden) return;
    sync.busy = true; var m = getMeta(), me = who, hs = sync.hash;
    if (m.dirty) {
      var seq = sync.editSeq, ids = Array.from(sel).sort(function (a, b) { return a - b; });
      Sync.put(ENDPOINT, hs, me, ids, false, CODE).then(function (r) {
        sync.busy = false; if (me !== who || hs !== sync.hash) { schedule(0); return; }
        if (!r.ok) return syncFail(r);
        sync.fails = 0; sync.denied = false; sync.lastOk = Date.now(); if (sync.editSeq === seq) m.dirty = false; m.syncedT = r.data.t || m.syncedT; sync.rev = null; saveMeta();
        setStatus(m.dirty ? 'pending' : 'ok'); schedule(m.dirty ? 300 : 1500);
      });
      return;
    }
    Sync.get(ENDPOINT, hs, sync.rev, CODE).then(function (r) {
      sync.busy = false; if (me !== who || hs !== sync.hash) { schedule(0); return; }
      if (!r.ok) return syncFail(r);
      sync.fails = 0; sync.lastOk = Date.now();
      if (r.data.same) { setStatus(getMeta().dirty ? 'pending' : 'ok'); schedule(syncInterval()); return; }
      sync.rev = r.data.rev; handleRemote(r.data.people || {});
    });
  }
  function handleRemote(people) {
    sync.people = people;
    if (!who) { setStatus('off'); schedule(syncInterval()); if (state.sheet === 'who') renderSheet(); return; }
    var m = getMeta(), changed = false, pw = otherOf(who), pr = people[pw];
    var pids = pr && Array.isArray(pr.ids) ? C.sanitizeIds(pr.ids, known) : Array.from(localPeer());   // サーバーに相手の記録が無いときは、この端末にある分を使う
    var dp = C.diffPeer(peer.ids, new Set(pids));
    if (dp.added.length || dp.removed.length) {
      var first = sync.firstGet; peer.ids = new Set(pids); savePeer(); changed = true; sync.lastActive = Date.now();
      if (!first) announcePeer(pw, dp);
    }
    sync.firstGet = false;
    var mine = people[who], remote = mine && Array.isArray(mine.ids) ? { ids: C.sanitizeIds(mine.ids, known), t: Number(mine.t) || 0 } : null;
    var r = C.resolveSelection({ ids: Array.from(sel), dirty: m.dirty, syncedT: m.syncedT }, remote);
    if (r.adopt) { sel = new Set(r.ids); C.saveSelection(store, sel); changed = true; }
    if (r.push) m.dirty = true; else if (remote && remote.t > m.syncedT) m.syncedT = remote.t;
    saveMeta();
    if (changed) render();
    setStatus(m.dirty ? 'pending' : 'ok'); schedule(m.dirty ? 100 : syncInterval());
  }
  function announcePeer(pw, dp) {
    var n = dp.added.length + dp.removed.length, msg;
    function lbl(id) { var s = byId[id]; return fmtShort(s.date) + ' ' + C.hhmm(s.start); }
    if (n === 1) msg = t(dp.added.length ? 'peerAdded' : 'peerRemoved', { w: pw, t: lbl(dp.added.length ? dp.added[0] : dp.removed[0]) });
    else msg = t('peerMany', { w: pw, n: n, t: lbl(dp.added.length ? dp.added[0] : dp.removed[0]) });
    sync.flash = new Set(dp.added.concat(dp.removed));
    var undo = $('toast').querySelector('.btn-undo');
    if (state.sheet || (undo && !$('toast').hidden)) { say(msg); return; }   // 自分の「元に戻す」やシートを隠さない
    toast(msg);
  }
  function setRoom(key, joined) {
    var changedKey = key !== roomKey;
    roomKey = key; store.set(KEY_ROOM, key || '');
    if (changedKey) { peer.ids = new Set(); savePeer(); meta = {}; saveMeta(); sync.people = null; }
    startSync(); render();
    if (joined && who) toast(t('roomJoined'));
    if (!who && !state.sheet) openSheet('who');
  }
  function switchWho(w) {
    if (w === who) return;
    if (who) { selby[who] = Array.from(sel); store.set(KEY_SELBY, JSON.stringify(selby)); sel = new Set(C.sanitizeIds(selby[w] || [], known)); C.saveSelection(store, sel); }
    who = w; store.set(KEY_WHO, w); peer.ids = localPeer(); savePeer(); sync.people = null;
    stopSync(); startSync(); render();
  }
  function copyText(text, okMsg) {
    function done(ok) { toast(ok ? okMsg : t('copyFail')); say(ok ? okMsg : t('copyFail')); }
    function legacy() { var ta = h('textarea', { readonly: true, style: 'position:fixed;left:-9999px;top:0;font-size:16px' }); ta.value = text; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); done(ok); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, legacy); else legacy();
  }
  function renderSync() {
    var el = $('sync'); if (!el) return;
    if (!canShare() || !roomKey) { el.replaceChildren(); el.hidden = true; return; }
    var st = who ? sync.status : 'off';
    if (st === 'ok') { el.replaceChildren(); el.hidden = true; return; }   // うまくいっているときは出さない(問題のときだけ)
    el.hidden = false;
    st = who ? sync.status : 'off';
    var  label = t({ ok: 'syncOk', pending: 'syncPending', offline: 'syncOffline', error: 'syncError', wait: 'syncWait', off: 'syncOff' }[st]);
    el.replaceChildren(h('button', { type: 'button', class: 'sync-b', 'data-s': st, 'data-act': 'menu', 'aria-label': t('roomTitle') + ': ' + label }, h('i', { class: 'sync-dot', 'aria-hidden': 'true' }), h('span', { text: label }), h('em', { class: 'sync-s', 'aria-hidden': 'true', text: t('syncShort_' + st) })));
  }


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
  function shortRoom(r) { var rl = roomLabel(r), q = rl.search(/[(（ ]/); return q > 0 ? rl.slice(0, q) : rl; }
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
    el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(hideToast, undoFn ? 15000 : 4000);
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
    if (v === 'mine') { state.mineDay = null; wantMine = true; }
    savePrefs(); render();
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
  function whyEl(s) { return s.star && s.why ? h('p', { class: 'why', lang: state.lang === 'en' ? 'en' : 'ja' }, h('b', { text: t('why') + ': ' }), whyText(s)) : null; }
  function excerpt(s) { return state.lang === 'en' ? s.desc : s.descJa; }
  function gcalLink(s, cls) {
    return h('a', { class: cls || 'btn', href: C.googleCalendarUrl(s, { roomLabel: roomLabel }), target: '_blank', rel: 'noopener noreferrer', 'data-gcal': s.id, 'aria-label': t('gcalAria', { t: title(s) }) }, t('gcal'), h('span', { 'aria-hidden': 'true', text: ' ↗' }));
  }
  function card(s, analysis, o) {
    o = o || {};
    var on = sel.has(s.id), cf = analysis.conflicts[s.id], tv = analysis.travel[s.id];
    var isLive = live.has(s.id);
    return h('article', { class: 'card tr' + (o.past ? ' is-past' : '') + (s.star ? ' is-rec' : '') + (on ? ' is-sel' : '') + (s.ops ? ' is-ops' : '') + (cf ? ' has-conf' : '') + (isLive ? ' is-live' : ''), 'data-id': s.id, style: '--h:' + trackHue(s.track) },
      h('div', { class: 'time' }, h('span', { class: 'time-r', text: fmtRange(s) }), h('span', { class: 'time-d', text: t('local') + ' · ' + t('min', { n: s.end - s.start }) }), h('span', { class: 'time-j', text: t('jstShort', { r: C.jstRange(s.start, s.end, state.lang) }) })),
      h('div', { class: 'cbody' },
        h('div', { class: 'meta' }, trackChip(s), h('span', { class: 'room', text: where(s) }), isLive ? h('span', { class: 'badge b-live', text: o.liveText || t('nowLive') }) : null, o.nextText ? h('span', { class: 'badge b-next', text: o.nextText }) : null, badges(s), pbs(s, true)),
        h('h3', { class: 'ctitle' }, h('button', { type: 'button', class: 'open', 'data-act': 'open', 'data-id': s.id, text: title(s), lang: state.lang === 'en' ? 'en' : 'ja' })),
        h('p', { class: 'ctitle2', lang: state.lang === 'en' ? 'ja' : 'en', text: title2(s) }),
        whyEl(s),
        speakerLine(s),
        o.compact ? null : h('p', { class: 'excerpt', lang: state.lang === 'en' ? 'en' : 'ja', text: excerpt(s) }),
        warnEls(s, analysis),
        o.compact && !s.ops ? gcalLink(s, 'gcal-row no-print') : null),
      s.ops ? null : toggleBtn(s));
  }

  function nowMarkerEl(ns) { return h('div', { class: 'now-marker', role: 'separator', 'aria-label': t('nowLineAria', { t: C.hhmm(ns.info.min) }) }, h('span', { class: 'now-tag', text: t('now') + ' ' + C.hhmm(ns.info.min) }), h('i', {})); }
  function listView(list, analysis) {
    var root = h('div', { class: 'list' });
    root.appendChild(h('p', { class: 'result-count', 'aria-live': 'polite', text: t('countOf', { n: list.length }) }));
    if (!list.length) return emptyBlock(root, t('none'), t('noneHint'));
    var cur = -1, sec, ns = nowFor(sel), markerDone = false;
    function marker() { return nowMarkerEl(ns); }
    var sorted = C.sortSessions(list);
    sorted.forEach(function (s, i) {
      if (s.day !== cur) {
        if (!markerDone && sec && ns.phase === 'during' && cur === ns.dayIdx) { sec.appendChild(marker()); markerDone = true; }
        cur = s.day; sec = h('section', { class: 'day-sec', 'aria-labelledby': 'dh' + s.day }, h('h2', { class: 'day-h', id: 'dh' + s.day, text: fmtDate(days[s.day], true) })); root.appendChild(sec);
      }
      if (!markerDone && ns.phase === 'during' && s.day === ns.dayIdx && s.start > ns.info.min && !s.ops) { sec.appendChild(marker()); markerDone = true; }
      sec.appendChild(card(s, analysis));
    });
    if (!markerDone && sec && ns.phase === 'during' && cur === ns.dayIdx) sec.appendChild(marker());
    return root;
  }
  function emptyBlock(root, a, b) { root.appendChild(h('div', { class: 'empty' }, h('p', { class: 'empty-t', text: a }), b ? h('p', { text: b }) : null, h('p', {}, h('button', { type: 'button', class: 'btn', 'data-fk': 'empty-clear', onclick: resetFilters, text: t('clear') })))); return root; }

  // ---------- 時間割 ----------
  var PX = 2.4, MIN_DUR = 20;
  function gridView(list, analysis) {
    var day = state.day === 'all' ? 0 : state.day;
    var items = list.filter(function (s) { return s.day === day; });
    var root = h('div', { class: 'gridwrap' });
    root.appendChild(h('p', { class: 'result-count sr-only', 'aria-live': 'polite', text: fmtDate(days[day], true) + ' · ' + t('countOf', { n: items.filter(function (s) { return !s.ops; }).length }) }));
    var rooms = D.rooms.filter(function (r) { return items.some(function (s) { return s.room === r; }); });
    if (!items.length || !rooms.length) return emptyBlock(root, t('none'), t('noneHint'));
    var min = Math.floor(Math.min.apply(null, items.map(function (s) { return s.start; })) / 60) * 60;
    var max = Math.ceil(Math.max.apply(null, items.map(function (s) { return Math.max(s.end, s.start + MIN_DUR); })) / 60) * 60;
    var H = (max - min) * PX;
    var laneMax = {}; rooms.forEach(function (r) { laneMax[r] = Math.max.apply(null, C.assignLanes(items.filter(function (s) { return s.room === r && !s.ops; }), MIN_DUR).map(function (p) { return p.lanes; }).concat([1])); });
    var cols = '56px ' + rooms.map(function (r) { return 'minmax(' + (laneMax[r] > 1 ? 300 : 184) + 'px,' + laneMax[r] + 'fr)'; }).join(' ');
    var minW = 56 + rooms.reduce(function (a, r) { return a + (laneMax[r] > 1 ? 300 : 184); }, 0);
    var duo = duoOn(), pw = duo ? otherOf(who) : null, dayS = S.filter(function (s) { return s.day === day; });
    var peerToday = duo ? dayS.filter(function (s) { return !s.ops && peer.ids.has(s.id); }) : [];
    if (duo && roomOn() && (!sync.lastOk || Date.now() - sync.lastOk > 60000 || sync.status === 'offline' || sync.status === 'error')) root.classList.add('peer-stale');
    if (duo && (sync.status === 'offline' || sync.status === 'error')) { root.appendChild(h('p', { class: 'duo-stale', role: 'status', text: t('duoStale', { h: sync.lastOk ? C.hhmm(C.brusselsParts(sync.lastOk).min) : '--:--' }) })); }
    if (!sel.size) root.appendChild(h('p', { class: 'hint-line', text: t('hintPlus') }));
    var head = h('div', { class: 'tt-head', style: 'grid-template-columns:' + cols }, h('div', { class: 'tt-corner' }));
    rooms.forEach(function (r) {
      var b = items.filter(function (s) { return s.room === r; })[0].bld;
      var rl = roomLabel(r), pi = rl.search(/[(（]/), main = pi > 0 ? rl.slice(0, pi) : rl, subr = pi > 0 ? rl.slice(pi) : '';
      var pn = peerToday.filter(function (s) { return s.room === r; }).length;
      head.appendChild(h('div', { class: 'tt-room', title: rl + ' — ' + bldShort(b) }, h('b', { text: main }),
        pn ? h('span', { class: 'tt-peer', role: 'img', 'aria-label': pw + ' ' + t('joined') + ' ' + pn }, h('span', { class: 'pb pb-' + pw, 'aria-hidden': 'true', text: pw }), h('span', { 'aria-hidden': 'true', text: pn + t('cnt') })) : null));
    });
    var axis = h('div', { class: 'tt-axis', style: 'height:' + H + 'px' });
    for (var m = min; m < max; m += 60) axis.appendChild(h('span', { style: 'top:' + ((m - min) * PX) + 'px', text: C.hhmm(m) }));
    var body = h('div', { class: 'tt-body', style: 'height:' + H + 'px;--hr:' + (60 * PX) + 'px' });
    var bodyGrid = h('div', { class: 'tt-cols', style: 'grid-template-columns:' + cols });
    C.busyIntervals(dayS, sel, day).forEach(function (iv) {   // 自分の予定が入っている時間: 全会場の行に、薄い単色(青)だけを敷く
      if (iv[1] <= min || iv[0] >= max) return;
      var a = Math.max(iv[0], min), b = Math.min(iv[1], max);
      body.appendChild(h('div', { class: 'row-band', 'aria-hidden': 'true', style: 'top:' + ((a - min) * PX) + 'px;height:' + (Math.max(b - a, MIN_DUR) * PX) + 'px' }));
    });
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
        var isLive = live.has(s.id), st = duo ? C.slotState(s.id, sel, peer.ids) : (on ? 'mine' : 'none'), stTxt = null, away = false;
        if (duo && hgt >= 70 && p.lanes === 1) {
          if (st === 'together') stTxt = t('together');
        }
        col.appendChild(h('div', { class: 'slot tr' + (duo && st === 'together' ? ' st-together' : '') + (duo && st === 'peer' ? ' st-peer' : '') + (stTxt ? ' has-st' : '') + (sync.flash && sync.flash.has(s.id) ? ' peer-new' : '') + (s.star ? ' is-rec' : '') + (on ? ' is-sel' : '') + (cf ? ' has-conf' : '') + (tv ? ' has-travel' : '') + (hgt < 52 ? ' tight1' : hgt < 70 ? ' tight' : '') + (p.lanes > 1 ? ' lanes' : ''), 'data-id': s.id,
          style: 'top:' + ((s.start - min) * PX) + 'px;height:' + hgt + 'px;left:calc(' + (p.lane * 100 / p.lanes) + '% + 2px);width:calc(' + (100 / p.lanes) + '% - 4px);--h:' + trackHue(s.track) },
          h('button', { type: 'button', class: 'slot-open', 'data-act': 'open', 'data-id': s.id },
            h('span', { class: 'slot-t' }, s.star ? h('span', { class: 'rec-mark', text: (hgt >= 60 && p.lanes === 1) ? '★ ' + t('recShort') : '★' }) : null, isLive ? h('span', { class: 'sr-only', text: t('nowLive') + ' ' }) : null, C.hhmm(s.start) + (hgt >= 60 ? '–' + C.hhmm(s.end) : ''), (cf || tv) ? h('span', { class: 'warn-mark', text: '⚠' }) : null, pbs(s, false)),
            stTxt ? h('span', { class: 'slot-st' + (away ? ' away' : ''), text: stTxt }) : null,
            h('span', { class: 'slot-n', lang: state.lang === 'en' ? 'en' : 'ja', text: title(s) })),
          h('button', { type: 'button', class: 'tog tog-mini', 'data-act': 'tog', 'data-id': s.id, 'aria-pressed': on ? 'true' : 'false', 'aria-label': t('joinAria') + ': ' + title(s) },
            h('span', { class: 'tog-mark', 'aria-hidden': 'true', text: on ? '✓' : '＋' }))));
      });
      bodyGrid.appendChild(col);
    });
    body.appendChild(bodyGrid);
    var ns = nowFor(sel);
    if (ns.phase === 'during' && ns.dayIdx === day && ns.info.min >= min && ns.info.min <= max) {
      var I = ns.info;
      body.appendChild(h('div', { class: 'now-line', 'data-min0': String(min), role: 'separator', 'aria-label': t('nowLineAria', { t: C.hhmm(I.min) }), style: 'top:' + ((I.min + I.sec / 60 - min) * PX) + 'px' }, h('span', { class: 'now-tag', text: C.hhmm(I.min) })));
    }
    var tt = h('div', { class: 'tt', style: 'min-width:' + minW + 'px' }, head, body);
    root.appendChild(h('div', { class: 'tt-scroll', role: 'group', 'aria-label': t('grid') + ' ' + fmtDate(days[day], true) }, tt));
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
  // ---------- 私の予定: 選び終えたあと、会場で「次はいつ・どこか」を数秒で確かめる画面 ----------
  function clockText(ns) {
    var I = ns.info, extra = '';
    if (ns.phase === 'before') extra = ' · ' + t('clockBefore', { d: C.dayDiff(I.date, days[0]) }); else if (ns.phase === 'after') extra = ' · ' + t('clockAfter');
    return (ns.phase === 'during' ? t('now') : fmtShort(I.date)) + ' ' + C.hhmm(I.min) + ' ' + t('clockZone') + extra;
  }
  function mineNextBlock(ns) {   // 最上部(固定): いま進行中、または次の予定の時刻・場所・あと◯分
    var box = h('div', { class: 'mine-next', role: 'group', 'aria-label': t('mineNextAria') }), s = null, live = false;
    box.appendChild(h('p', { class: 'mn-clock', text: clockText(ns) }));
    if (ns.ongoing.length) { s = byId[ns.ongoing[0]]; live = true; } else if (ns.next) s = byId[ns.next.id];
    if (!s) { box.appendChild(h('p', { class: 'mn-none', text: t('mineNoNext') })); return box; }
    box.appendChild(h('div', { class: 'mn-main' }, live ? null : h('span', { class: 'mn-k', text: t('nowNext') }), h('span', { class: 'mn-time', text: C.hhmm(s.start) }),
      live ? h('span', { class: 'mn-in mn-live', text: t('nowLiveFull') + ' · ' + t('nowTill', { t: C.hhmm(s.end) }) }) : h('span', { class: 'mn-in', text: (s.date === ns.info.date ? '' : fmtShort(s.date) + ' ') + t('nowIn', { u: C.fmtUntil(ns.next.mins, state.lang) }) })));
    box.appendChild(h('p', { class: 'mn-bld', text: s.bld ? bldShort(s.bld) : '' }));
    box.appendChild(h('p', { class: 'mn-where', text: s.room ? roomLabel(s.room) : t('noRoom') }));
    box.appendChild(h('p', { class: 'mn-title', lang: state.lang === 'en' ? 'en' : 'ja', text: title(s) }));
    return box;
  }
  function mineRow(s, st, analysis) {
    var warn = analysis.conflicts[s.id] || analysis.travel[s.id];
    return h('button', { type: 'button', class: 'mrow' + (st === 'past' ? ' is-past' : '') + (st === 'live' ? ' is-live' : ''), 'data-act': 'open', 'data-id': s.id, 'aria-label': fmtRange(s) + ' ' + title(s) + ', ' + where(s) },
      h('span', { class: 'mr-t' }, h('b', { text: C.hhmm(s.start) }), h('small', { text: '〜' + C.hhmm(s.end) })),
      h('span', { class: 'mr-b' }, h('span', { class: 'mr-n', lang: state.lang === 'en' ? 'en' : 'ja', text: title(s) }), h('span', { class: 'mr-p', text: where(s) })),
      h('span', { class: 'mr-s' }, warn ? h('span', { class: 'mr-w', 'aria-label': t('conflictBadge'), text: '⚠' }) : null, st === 'live' ? h('span', { class: 'mr-live', text: t('nowLive') }) : null, st === 'past' ? h('span', { class: 'mr-end', text: t('mineEnded') }) : null, h('span', { class: 'mr-chev', 'aria-hidden': 'true', text: '›' })));
  }
  function mineView(analysis) {
    var list = C.sortSessions(selected()), root = h('div', { class: 'mine', id: 'mine' });
    if (!list.length) {
      root.appendChild(h('div', { class: 'empty' }, h('p', { class: 'empty-t', text: t('mineEmpty') }), h('p', { text: t('mineEmptyHint' ) }),
        h('p', {}, h('button', { type: 'button', class: 'btn', 'data-act': 'stars', text: t('pickStarsN', { n: S.filter(function (s) { return s.star; }).length }) }))));
      return root;
    }
    var ns = nowFor(sel), tl = C.mineTimeline(list, ns.info);
    root.appendChild(mineNextBlock(ns));
    days.forEach(function (d, i) {
      var sec = h('section', { class: 'mine-day', id: 'mday-' + i }, h('h2', { class: 'mine-dh', text: fmtDate(d, true) })), items = list.filter(function (s) { return s.day === i; }), prev = null;
      if (!items.length) sec.appendChild(h('p', { class: 'mine-none', text: t('mineNone') }));
      items.forEach(function (s) {
        if (tl.dividerBefore === s.id) sec.appendChild(nowMarkerEl(ns));
        if (prev && s.start >= prev.end) {   // 予定の間: 空き時間(数字だけ)と、建物が変わる所の印。移動時間は推測しない
          var gap = s.start - prev.end, moved = prev.bld && s.bld && prev.bld !== s.bld;
          if (gap >= 10 || moved) sec.appendChild(h('p', { class: 'mine-gap', text: [gap >= 10 ? t('free', { m: gap }) : '', moved ? t('moveTo', { b: bldShort(s.bld) }) : ''].filter(Boolean).join(' · ') }));
        }
        sec.appendChild(mineRow(s, tl.status[s.id], analysis));
        if (!prev || s.end > prev.end) prev = s;
      });
      if (tl.dividerAtEnd && d === ns.info.date) sec.appendChild(nowMarkerEl(ns));
      root.appendChild(sec);
    });
    var tools = h('details', { class: 'mine-tools no-print' }, h('summary', { class: 'share-l', text: t('mineMore') }));
    tools.appendChild(h('div', { class: 'mine-actions no-print' },
      h('button', { type: 'button', class: 'btn', 'data-act': 'print', text: t('print') }),
      h('button', { type: 'button', class: 'btn', 'data-act': 'ics', text: t('ics') }),
      h('button', { type: 'button', class: 'btn', 'data-act': 'clearall', text: t('clearAll') })));
    tools.appendChild(h('p', { class: 'share-help no-print', text: t('gcalHelp') }));
    tools.appendChild(h('details', { class: 'share no-print' }, h('summary', { class: 'share-l', text: t('share') }), h('label', { for: 'shareUrl', class: 'sr-only', text: t('share') }),
      h('div', { class: 'share-row' }, h('input', { id: 'shareUrl', type: 'text', readonly: true, value: shareUrl(), class: 'share-in' }), h('button', { type: 'button', class: 'btn', 'data-act': 'copy', text: t('copy') })),
      h('p', { class: 'share-help', text: t('shareHelp') })));
    root.appendChild(tools);
    return root;
  }
  function ensureMineDay() { if (state.mineDay == null) { var ns = nowFor(sel); state.mineDay = ns.dayIdx >= 0 ? ns.dayIdx : 0; } }
  function scrollMineTo(i) {
    var el = $('mday-' + i), m = $('main'), nb = m.querySelector('.mine-next'); if (!el) return;
    hdSkip = true; m.scrollTop = Math.max(0, el.offsetTop - (nb ? nb.offsetHeight : 0) - 4);
  }
  function mineSpy() {   // スクロールに合わせて、日付チップの選択を追従させる
    if (state.view !== 'mine') return;
    var m = $('main'), nb = m.querySelector('.mine-next'), top = m.scrollTop + (nb ? nb.offsetHeight : 0) + 12, cur = 0;
    days.forEach(function (d, i) { var el = $('mday-' + i); if (el && el.offsetTop <= top) cur = i; });
    if (m.scrollTop + m.clientHeight >= m.scrollHeight - 4) cur = days.length - 1;
    if (cur !== state.mineDay) { state.mineDay = cur; Array.prototype.forEach.call(document.querySelectorAll('#dayBar .dchip'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-fk') === 'day-' + cur ? 'true' : 'false'); }); }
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
        h('div', { class: 'meta' }, trackChip(s), badges(s), pbs(s, true)),
        h('h2', { class: 'd-title', id: 'dTitle', lang: state.lang === 'en' ? 'en' : 'ja', text: title(s) }),
        h('p', { class: 'd-title2', lang: state.lang === 'en' ? 'ja' : 'en', text: title2(s) }),
        h('dl', { class: 'facts' },
          h('div', {}, h('dt', { text: t('when') }), h('dd', {}, fmtDate(s.date, true) + ' ' + fmtRange(s) + '(' + t('dur', { n: s.end - s.start }) + ')', h('span', { class: 'tz-note', text: t('localNote') + ' · ' + t('jst', { r: C.jstRange(s.start, s.end, state.lang) }) }))),
          h('div', {}, h('dt', { text: t('where') }), h('dd', { text: s.room ? roomLabel(s.room) + ' — ' + bldLabel(s.bld) : t('noRoom') }))),
        s.star && s.why ? h('p', { class: 'd-why', lang: state.lang === 'en' ? 'en' : 'ja' }, h('b', { text: t('why') }), whyText(s)) : null,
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
    dropHistory(fromPop);
    var id = state.openId; state.openId = null;
    $('drawer').hidden = true; $('scrim').hidden = true; document.body.classList.remove('lock'); setInert(false);
    var back = document.querySelector('[data-act="open"][data-id="' + id + '"]') || lastOpener;
    if (back && document.contains(back)) back.focus(); else $('main').focus();
  }
  function setInert(on) { ['hd', 'main', 'nav'].forEach(function (id) { var e = $(id); if (e) { if (on) e.setAttribute('inert', ''); else e.removeAttribute('inert'); } }); }
  function stepDetail(dir) {
    var i = visibleOrder.indexOf(state.openId) + dir; if (i < 0 || i >= visibleOrder.length) return;
    state.openId = visibleOrder[i]; renderDrawer(); $('dScroll').scrollTop = 0;
    var b = document.querySelector('#drawer [data-act="' + (dir < 0 ? 'prev' : 'next') + '"]'); (b && !b.disabled ? b : $('dClose')).focus();
  }

  // ---------- 上の部分(ヘッダー・日付・いま)と下のナビ ----------
  var searchInput;
  var ICON = {
    grid: '<path d="M4 5h16v14H4zM4 10h16M10 5v14"/>', list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    duo: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 1.5 6 4.5"/>',
    mine: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    now: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>'
  };
  function icon(name) { var sp = h('span', { class: 'ico', 'aria-hidden': 'true' }); sp.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + ICON[name] + '</svg>'; return sp; }
  function activeFilterCount() { return (state.tracks.length ? 1 : 0) + (state.room !== 'all' ? 1 : 0) + (state.onlyMine ? 1 : 0) + (state.onlyStar ? 1 : 0) + (state.showOps ? 0 : 1) + (state.q.trim() ? 1 : 0); }
  function resetFilters() { state.tracks = []; state.room = 'all'; state.onlyMine = false; state.onlyStar = false; state.showOps = true; state.q = ''; searchInput.value = ''; render(); }
  function seg(label, pressed, onclick, extra, fk) { return h('button', { type: 'button', 'data-fk': fk, class: 'seg' + (extra ? ' ' + extra : ''), 'aria-pressed': pressed ? 'true' : 'false', onclick: onclick, text: label }); }
  function fmtShort(date) { var p = date.split('-').map(Number); return p[1] + '/' + p[2]; }

  function renderNav() {
    var nav = $('nav'), items = [['grid', t('grid')], ['list', t('list')], ['mine', t('navMine')], ['menu', t('navMenu')]];
    nav.setAttribute('aria-label', t('navAria'));
    nav.replaceChildren.apply(nav, items.map(function (x) {
      var cur = x[0] === 'menu' ? state.sheet === 'menu' : state.view === x[0];
      return h('button', { type: 'button', class: 'nav-b', 'data-fk': 'nav-' + x[0], 'aria-current': cur && x[0] !== 'menu' ? 'page' : null, 'aria-pressed': x[0] === 'menu' ? (cur ? 'true' : 'false') : null, 'aria-haspopup': x[0] === 'menu' ? 'dialog' : null,
        onclick: function () { if (x[0] === 'menu') openSheet('menu', this); else setView(x[0]); } },
        icon(x[0]), h('span', { class: 'nav-l', text: x[1] }), x[0] === 'mine' && sel.size ? h('span', { class: 'nav-n', text: String(sel.size), 'aria-label': t('mineN', { n: sel.size }) }) : null);
    }));
  }
  function renderDayBar() {
    var b = $('dayBar'), show = state.view === 'grid' || state.view === 'list' || state.view === 'mine';
    if (state.view === 'mine') ensureMineDay();
    b.hidden = !show; if (!show) { b.replaceChildren(); return; }
    var today = nowFor(sel), kids = [];
    function chip(val, big, small, aria) {
      return h('button', { type: 'button', class: 'dchip', 'data-fk': 'day-' + val, 'aria-pressed': (state.view === 'mine' ? state.mineDay : state.day) === val ? 'true' : 'false', 'aria-label': aria,
        onclick: function () { if (state.view === 'mine') { state.mineDay = val; renderDayBar(); scrollMineTo(val); return; } state.day = val; render(); } }, h('b', { text: big }), small ? h('small', { text: small }) : null);
    }
    if (state.view === 'list') kids.push(chip('all', t('allShort'), '', t('allDays')));
    days.forEach(function (d, i) { var p = d.split('-').map(Number), w = WD[state.lang][new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()]; kids.push(chip(i, p[1] + '/' + p[2], w, fmtDate(d, true))); });
    b.replaceChildren(h('div', { class: 'dchips', role: 'group', 'aria-label': t('dayLabel') }, kids));
  }
  function buildNowStrip() {
    var el = $('nowStrip');
    el.replaceChildren(h('button', { type: 'button', class: 'now-b', 'data-act': 'now', 'data-fk': 'now' },
      h('span', { class: 'now-l' }, icon('now'), h('b', { class: 'now-k' }), h('small', { class: 'now-z' }), h('b', { class: 'now-t' })),
      h('span', { class: 'now-mid' }), h('span', { class: 'now-r' }), h('span', { class: 'now-chev', 'aria-hidden': 'true', text: '›' })),
      h('button', { type: 'button', class: 'flow-b', 'data-act': 'flow', 'data-fk': 'flow', hidden: true }));
  }
  function renderClock() {
    var el = $('clock'); if (!el) return;
    var I = nowFor(sel).info, ns = nowFor(sel), extra = '';
    if (ns.phase === 'before') extra = ' · ' + t('clockBefore', { d: C.dayDiff(I.date, days[0]) }); else if (ns.phase === 'after') extra = ' · ' + t('clockAfter');
    var kids = [h('b', { text: (ns.phase === 'during' ? t('now') : fmtShort(I.date)) + ' ' + C.hhmm(I.min) }), h('small', { text: t('clockZone') })]; if (extra) kids.push(h('small', { class: 'clock-x', text: extra })); el.replaceChildren.apply(el, kids);
    el.setAttribute('aria-label', t('nowLineAria', { t: C.hhmm(I.min) }) + extra);
  }
  function renderNow() {
    renderClock();
    var el = $('nowStrip'); if (!el.firstChild) buildNowStrip();
    var ns = nowFor(sel), I = ns.info, mid = '', right = '', btn = el.firstChild;
    function q(c) { return btn.querySelector('.' + c); }
    if (ns.ongoing.length) { var o = byId[ns.ongoing[0]]; mid = t('nowLive') + ' ' + title(o); right = t('nowTill', { t: C.hhmm(o.end) }); }
    else if (ns.next) {
      var n = byId[ns.next.id]; mid = t('nowNext') + ' ' + (n.date === I.date ? '' : fmtShort(n.date) + ' ') + C.hhmm(n.start);
      right = t('nowIn', { u: C.fmtUntil(ns.next.mins, state.lang) });
    } else if (ns.phase === 'before') { var dd = C.dayDiff(I.date, days[0]); mid = t('nowBefore', { d: dd }); }
    else if (ns.phase === 'after') mid = t('nowAfter');
    else mid = sel.size ? t('nowNone') : t('nowEmpty');
    el.classList.toggle('is-off', ns.phase !== 'during');
    var fb = el.querySelector('.flow-b'); fb.hidden = !duoOn(); fb.replaceChildren(h('span', { class: 'pbs', 'aria-hidden': 'true' }, h('span', { class: 'pb pb-F', text: 'F' }), h('span', { class: 'pb pb-N', text: 'N' })), h('span', { text: t('flowBtn') })); fb.setAttribute('aria-haspopup', 'dialog'); fb.setAttribute('aria-label', t('flowBtn')); fb.title = t('flowBtn');
    q('now-k').textContent = ns.phase === 'during' ? t('now') : fmtShort(I.date); q('now-z').textContent = t('nowLocal'); q('now-t').textContent = C.hhmm(I.min);
    q('now-mid').textContent = mid; q('now-r').textContent = right;
    btn.setAttribute('aria-label', t('nowLineAria', { t: C.hhmm(I.min) }) + '. ' + mid + (right ? ' ' + right : ''));
  }
  // 同期が始まっていない・失敗しているときに、理由と次の一手を時間割の上に出す(黙らせない)
  function renderStatusBar() {
    var el = $('statusBar'), msg = '', act = null;
    if (!canShare() || !roomKey) msg = t('statusNone');
    else if (!who) { msg = t('statusWho'); act = ['who', t('whoTitle')]; }
    else if (sync.denied) msg = t('syncDenied');
    else if (sync.status === 'error') msg = t('statusError');
    el.hidden = !msg; if (!msg) { el.replaceChildren(); return; }
    el.replaceChildren(h('span', { text: msg }), act ? h('button', { type: 'button', class: 'btn', 'data-act': act[0], text: act[1] }) : null);
  }
  function renderChrome() {
    $('h1').textContent = t('titleShort'); $('skip').textContent = t('skip');
    if (state.theme === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', state.theme);
    var n = activeFilterCount(), whoBtn = who
      ? h('span', { class: 'pb pb-' + who, 'aria-hidden': 'true', text: who })
      : h('span', { class: 'pb pb-unset', 'aria-hidden': 'true', text: '?' });
    whoBtn = h('span', { class: 'who-pill', 'aria-hidden': 'true' }, whoBtn, h('i', { class: 'caret' }));
    $('hdTools').replaceChildren(
      h('button', { type: 'button', class: 'hd-btn', 'data-act': 'filters', 'data-fk': 'filters', 'aria-label': t('filtersTitle') + (n ? ' (' + n + ')' : '') }, icon('search'), n ? h('span', { class: 'hd-n', text: String(n), 'aria-hidden': 'true' }) : null),
      h('button', { type: 'button', class: 'hd-btn hd-who', 'data-act': 'who', 'data-fk': 'who', 'aria-label': who ? t('whoBadgeAria', { w: who }) : t('whoUnsetAria') }, whoBtn));
    renderSync(); renderDayBar(); renderNow(); renderNav(); renderShareBanner(); renderStatusBar();
  }

  // ---------- シート(検索・メニュー・自分は誰か) ----------
  function sheetFrame(title, body) {
    return [h('div', { class: 'd-top' }, h('span', { class: 'd-label sh-title', id: 'sTitle', text: title }), whyForced() ? null : h('button', { type: 'button', class: 'icon-btn d-close', 'data-act': 'sclose', 'aria-label': t('sheetClose'), text: '✕', id: 'sheetClose' })),
      h('div', { class: 'd-scroll sh-scroll', id: 'sScroll' }, body)];
  }
  function usedNote(w) {
    var rec = sync.people && sync.people[w]; if (!rec || w === who || !(rec.ids || []).length) return null;
    return h('small', { text: t('whoUsed') });
  }
  function whoPicker(compact) {
    var row = h('div', { class: 'who-row', role: 'group', 'aria-label': t('whoTitle') });
    PEOPLE.forEach(function (w) {
      row.appendChild(h('button', { type: 'button', class: 'who-opt', 'data-act': 'setwho', 'data-who': w, 'data-fk': 'who-' + w, 'aria-pressed': who === w ? 'true' : 'false' }, h('span', { class: 'pb pb-' + w + ' pb-lg', 'aria-hidden': 'true', text: w }), h('span', { class: 'wo-t' }, h('span', { text: w }), usedNote(w))));
    });
    return row;
  }
  function filtersBody() {
    var trackBox = h('div', { class: 'chips', role: 'group', 'aria-label': t('tracks') });
    D.tracks.forEach(function (tr) {
      trackBox.appendChild(h('button', { type: 'button', class: 'chip tr', 'data-fk': 'trk-' + trackIdx(tr), style: '--h:' + trackHue(tr), 'aria-pressed': state.tracks.indexOf(tr) >= 0 ? 'true' : 'false',
        onclick: function () { var i = state.tracks.indexOf(tr); if (i >= 0) state.tracks.splice(i, 1); else state.tracks.push(tr); render(); } }, h('i', { class: 'dot', 'aria-hidden': 'true' }), trackLabel(tr)));
    });
    var roomSel = h('select', { id: 'roomSel', 'data-fk': 'room', class: 'sel', onchange: function () { state.room = this.value; render(); } }, h('option', { value: 'all', text: t('allRooms') }),
      D.rooms.map(function (r) { return h('option', { value: r, text: roomLabel(r) }); }));
    roomSel.value = state.room;
    var tg = function (key, label) { return h('label', { class: 'check' }, h('input', { type: 'checkbox', 'data-fk': 'chk-' + key, checked: state[key], onchange: function () { state[key] = this.checked; render(); } }), h('span', { text: label })); };
    searchInput.placeholder = t('searchPh');
    var cnt = (state.view === 'mine' || state.view === 'recs') ? currentList().length : currentOrder().length;
    return [h('div', { class: 'searchwrap' }, h('label', { for: 'q', class: 'sr-only', text: t('search') }), searchInput),
      h('p', { class: 'fl-l', text: t('tracks') }), trackBox,
      h('div', { class: 'fl-row' }, h('label', { for: 'roomSel', class: 'fl-l', text: t('room') }), roomSel),
      h('div', { class: 'fl-row checks' }, tg('onlyStar', t('onlyStar')), tg('onlyMine', t('onlyMine')), tg('showOps', t('showOps'))),
      h('div', { class: 'sh-actions' }, h('button', { type: 'button', 'data-fk': 'reset', class: 'btn btn-quiet', onclick: resetFilters, text: t('clear') }),
        h('button', { type: 'button', class: 'btn btn-primary', 'data-act': 'sclose', id: 'filterDone', text: t('showResults', { n: cnt }) }))];
  }
  function whoBody(first) {
    return [h('p', { class: 'sh-lead', text: t('whoLead') }), whoPicker(), first ? h('p', { class: 'note', text: t('whoHow') }) : null,
      whyForced() ? null : h('div', { class: 'sh-actions' }, h('button', { type: 'button', class: who ? 'btn btn-quiet' : 'btn', 'data-act': 'sclose', text: who ? t('done') : t('whoLater') }))];
  }
  function roomSection() {
    var sec = h('section', { class: 'dsec' }, h('h3', { text: t('roomTitle') }));
    var st = who && roomOn() ? sync.status : 'off', label = t({ ok: 'syncOk', pending: 'syncPending', offline: 'syncOffline', error: 'syncError', wait: 'syncWait', off: 'syncOff' }[st]);
    sec.appendChild(h('p', { class: 'sync-line' }, h('span', { class: 'sync-b', 'data-s': st }, h('i', { class: 'sync-dot', 'aria-hidden': 'true' }), h('span', { text: roomOn() && who ? label : t('syncNone') }))));
    sec.appendChild(h('p', { class: 'note sh-first', text: roomOn() ? t('roomLead') : t('roomNoServer') }));
    sec.appendChild(h('p', { class: 'fl-l', text: t('whoTitle') })); sec.appendChild(whoPicker());
    return sec;
  }
  function menuBody() {
    var th = state.theme, thLabel = th === 'light' ? t('themeLight') : th === 'dark' ? t('themeDark') : t('themeAuto');
    var help = h('details', { class: 'help' }, h('summary', { text: t('helpTitle') }),
      h('p', { text: t('intro') }), h('p', { class: 'help-leg' }, h('span', { class: 'lg lg-rec', text: t('legendRec') }), h('span', { class: 'lg lg-sel', text: t('legendSel') }), h('span', { class: 'lg lg-warn', text: t('legendWarn') })),
      h('p', { text: t('bandHelp') }), h('p', { text: t('tzNote') + ' ' + t('srcNote', { d: D.builtAt }) }), h('p', { text: t('trNote') + ' ' + t('privNote') + ' ' + t('privNote2') }));
    return [duoOn() ? h('p', {}, h('button', { type: 'button', class: 'btn btn-wide', 'data-act': 'flow', text: t('flowBtn') })) : null, roomSection(),
      h('section', { class: 'dsec' }, h('h3', { text: t('display') }), h('div', { class: 'hd-row' },
        h('div', { class: 'langseg', role: 'group', 'aria-label': t('lang') },
          h('button', { type: 'button', 'data-fk': 'lang-ja', class: 'seg', lang: 'ja', 'aria-pressed': state.lang === 'ja' ? 'true' : 'false', onclick: function () { state.lang = 'ja'; savePrefs(); render(); }, text: '日本語' }),
          h('button', { type: 'button', 'data-fk': 'lang-en', class: 'seg', lang: 'en', 'aria-pressed': state.lang === 'en' ? 'true' : 'false', onclick: function () { state.lang = 'en'; savePrefs(); render(); }, text: 'English' })),
        h('button', { type: 'button', 'data-fk': 'theme', class: 'btn theme-btn', onclick: function () { state.theme = state.theme === 'auto' ? 'light' : state.theme === 'light' ? 'dark' : 'auto'; savePrefs(); render(); }, 'aria-label': t('theme') + ': ' + thLabel, text: t('theme') + ': ' + thLabel }))),
      h('p', {}, h('button', { type: 'button', class: 'btn btn-wide', 'data-act': 'gotorecs', text: t('menuRecs') })), help];
  }
  function renderSheet() {
    var el = $('sheet'), k = state.sheet; if (!k) return;
    var prev = $('sScroll') ? $('sScroll').scrollTop : 0, ttl, body;
    if (k === 'menu') { ttl = t('menuTitle'); body = menuBody(); }
    else if (k === 'filters') { ttl = t('filtersTitle'); body = filtersBody(); }
    else if (k === 'flow') { ttl = t('duoTitle'); body = [duoView()]; }
    else { ttl = t('whoTitle'); body = whoBody(!who && !store.get(KEY_ASKED)); }
    el.replaceChildren.apply(el, sheetFrame(ttl, body));
    if (prev) $('sScroll').scrollTop = prev;
  }
  function openSheet(kind, opener) {
    if (state.openId != null) return;
    if (state.sheet) { state.sheet = kind; renderSheet(); return; }
    state.sheet = kind; if (opener) lastOpener = opener;
    if (!pushed) { try { history.pushState({ uxr: 1 }, ''); pushed = true; } catch (e) {} }
    renderSheet(); setInert(true); $('sheet').hidden = false; $('scrim').hidden = false;
    if (kind === 'flow') { var nr = $('sheet').querySelector('[data-now]'); if (nr) $('sScroll').scrollTop = Math.max(0, nr.offsetTop - $('sScroll').offsetTop - 120); }
    var f = kind === 'filters' ? $('q') : $('sheet').querySelector('.who-opt') || $('sheetClose');
    if (kind === 'menu' || kind === 'flow') f = $('sheetClose');
    if (f) f.focus();
    renderNav();
  }
  function whyForced() { return state.sheet === 'who' && !who && canShare() && !!roomKey; }   // 同期の設定直後は、F か N を選ぶまで閉じない
  function closeSheet(fromPop) {
    if (!state.sheet || whyForced()) return;
    var k = state.sheet; state.sheet = null; dropHistory(fromPop);
    $('sheet').hidden = true; $('scrim').hidden = true; setInert(false);
    if (k === 'who') store.set(KEY_ASKED, '1');
    renderNav(); renderChrome();
    var back = lastOpener && document.contains(lastOpener) ? lastOpener : null;
    if (k === 'filters') back = document.querySelector('[data-act="filters"]'); else if (k === 'who' && !back) back = document.querySelector('[data-act="who"]');
    if (k === 'menu') back = document.querySelector('[data-fk="nav-menu"]');
    if (back) back.focus(); else $('main').focus();
  }
  function dropHistory(fromPop) { if (pushed) { pushed = false; if (!fromPop) { try { ignorePops++; history.back(); } catch (e) { ignorePops--; } } } }
  function closeLayer(fromPop) { if (state.openId != null) closeDetail(fromPop); else if (state.sheet) closeSheet(fromPop); }

  // ---------- 全体の描画 ----------
  var shownKey = null, wantNow = false, lastSig = '', hdSkip = false, wantMine = false;
  function scrollMainTo(el, frac) {
    var m = $('main'); if (!el) return;
    var y = el.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop - m.clientHeight * (frac == null ? 0.3 : frac);
    hdSkip = true; m.scrollTop = Math.max(0, y);
  }
  function scrollToNow() { var el = document.querySelector('.now-line') || document.querySelector('.now-marker'); if (el) scrollMainTo(el, 0.3); }
  function jumpNow() {
    var ns = nowFor(sel);
    if (ns.phase !== 'during') { toast(t('nowOutToast', { d: fmtShort(ns.info.date), t: C.hhmm(ns.info.min) })); return; }
    var changed = false;
    if (state.view === 'mine' || state.view === 'recs') { state.view = lastBrowse; changed = true; }
    if (state.day !== ns.dayIdx && !(state.view !== 'grid' && state.day === 'all')) { state.day = ns.dayIdx; changed = true; }
    if (changed) { savePrefs(); render(); }
    requestAnimationFrame(scrollToNow);
  }
  function nowSig() {
    var ns = nowFor(sel), live2 = liveSet(), idx = 0;
    if (ns.phase === 'during') S.forEach(function (s) { if (!s.ops && s.date === ns.info.date && s.start <= ns.info.min) idx++; });
    return ns.phase + ns.dayIdx + ':' + Array.from(live2).join(',') + '|' + idx;
  }
  function tickNow() {
    if (document.hidden) return;
    var sg = nowSig();
    if (sg !== lastSig) { lastSig = sg; render(); return; }
    renderNow();
    var line = document.querySelector('.now-line');
    if (line) { var I = nowFor(sel).info, g = line.getAttribute('data-min0'); line.style.top = ((I.min + I.sec / 60 - Number(g)) * PX) + 'px'; var lt = line.querySelector('.now-tag'); if (lt) lt.textContent = C.hhmm(I.min); }
    var nsx = nowFor(sel), mk2 = document.querySelector('.now-marker .now-tag'); if (mk2) { mk2.textContent = t('now') + ' ' + C.hhmm(nsx.info.min); var sep = mk2.parentNode; if (sep) sep.setAttribute('aria-label', t('nowLineAria', { t: C.hhmm(nsx.info.min) })); }
    var nb = document.querySelector('.badge.b-next'); if (nb && nsx.next) nb.textContent = t('nowIn', { u: C.fmtUntil(nsx.next.mins, state.lang) });
    var mc = document.querySelector('.mn-clock'); if (mc) mc.textContent = clockText(nsx);
    var mi = document.querySelector('.mn-in:not(.mn-live)'); if (mi && nsx.next) mi.textContent = (byId[nsx.next.id].date === nsx.info.date ? '' : fmtShort(byId[nsx.next.id].date) + ' ') + t('nowIn', { u: C.fmtUntil(nsx.next.mins, state.lang) });
  }
  function render() {
    var ae = document.activeElement, focusKey = null, main = $('main');
    if (ae && ae.getAttribute && ae.getAttribute('data-act') && ae.getAttribute('data-act') !== 'sclose') focusKey = { act: ae.getAttribute('data-act'), id: ae.getAttribute('data-id'), inDrawer: $('drawer').contains(ae), inSheet: $('sheet').contains(ae) };
    else if (ae && ae.getAttribute && ae.getAttribute('data-fk')) focusKey = { fk: ae.getAttribute('data-fk') };
    var key = state.view + ':' + state.day + ':' + state.lang, pos = { l: main.scrollLeft, t: main.scrollTop };
    if (state.view === 'grid' && state.day === 'all') state.day = 0;
    if (state.view === 'grid' || state.view === 'list') lastBrowse = state.view;
    document.documentElement.lang = state.lang; document.title = t('title');
    document.body.setAttribute('data-mode', state.view);
    live = liveSet(); lastSig = nowSig();
    renderChrome(); renderView(); sync.flash = null;
    if (state.openId != null) { visibleOrder = currentOrder(); renderDrawer(); }
    if (state.sheet) renderSheet();
    if (shownKey === key) { main.scrollLeft = pos.l; main.scrollTop = pos.t; } else { main.scrollLeft = 0; main.scrollTop = 0; }
    shownKey = key;
    if (wantNow) { wantNow = false; requestAnimationFrame(scrollToNow); }
    if (wantMine && state.view === 'mine') { wantMine = false; ensureMineDay(); renderDayBar(); scrollMineTo(state.mineDay); }
    requestAnimationFrame(updateNowFab);
    if (focusKey) {
      var q = focusKey.fk ? '[data-fk="' + focusKey.fk.replace(/"/g, '') + '"]' : (focusKey.inSheet ? '#sheet ' : focusKey.inDrawer ? '#drawer ' : '#view ') + '[data-act="' + focusKey.act + '"]' + (focusKey.id ? '[data-id="' + focusKey.id + '"]' : '');
      var el = document.querySelector(q) || (focusKey.act ? document.querySelector('#hd [data-act="' + focusKey.act + '"]') : null);
      if (el && el !== document.activeElement) el.focus();
      else if (!el && (!document.activeElement || document.activeElement === document.body) && state.openId == null && !state.sheet) $('main').focus();
    }
  }
  function currentList() {
    var f = { day: state.day, tracks: state.tracks, room: state.room, q: state.q, onlyMine: state.onlyMine, onlyStar: state.onlyStar, showOps: state.showOps };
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

  // ---------- 二人の予定(時間順の行。同じ枠=一緒、重なる別の枠=別行動) ----------
  function duoItem(s) {
    var isLive = live.has(s.id);
    return h('div', { class: 'duo-item tr' + (isLive ? ' is-live' : '') + (s.star ? ' is-rec' : ''), 'data-sid': s.id, style: '--h:' + trackHue(s.track) },
      h('span', { class: 'di-t', text: fmtRange(s) }), isLive ? h('b', { class: 'di-live', text: t('nowLive') }) : null, h('span', { class: 'di-n', lang: state.lang === 'en' ? 'en' : 'ja', text: title(s) }), h('span', { class: 'di-r', text: where(s) }));
  }
  function duoView() {
    var root = h('div', { class: 'duo' });
    if (!duoOn()) { root.appendChild(h('div', { class: 'empty' }, h('p', { class: 'empty-t', text: t('duoTitle') }), h('p', { text: canShare() ? t('duoNone') : t('roomNoServer') }), canShare() ? h('p', {}, h('button', { type: 'button', class: 'btn btn-primary', 'data-act': 'menu', text: t('roomTitle') })) : null)); return root; }
    var F = idsOf('F'), N = idsOf('N');
    var rows = C.duoRows(state.day === 'all' ? S : S.filter(function (s) { return s.day === state.day; }), F, N);
    if (!rows.length) { root.appendChild(h('div', { class: 'empty' }, h('p', { class: 'empty-t', text: t('duoEmpty' ) }), h('p', { text: t('noneHint') }))); return root; }
    root.appendChild(h('p', { class: 'duo-lead', text: t('duoLead') }));
    var cur = -1, sec, nowInfo = nowFor(sel).info, nowRowDone = false;
    rows.forEach(function (r) {
      if (r.day !== cur) {
        cur = r.day;
        sec = h('section', { class: 'day-sec', 'aria-labelledby': 'dh' + r.day }, h('h2', { class: 'day-h', id: 'dh' + r.day, text: fmtDate(days[r.day], true) }),
          h('div', { class: 'duo-head', 'aria-hidden': 'true' }, h('span', {}), PEOPLE.map(function (w) { return h('span', { class: 'dh-c' }, h('span', { class: 'pb pb-' + w, text: w }), w === who ? h('small', { text: t('roomYou') }) : null); })));
        root.appendChild(sec);
      }
      var tag = r.kind === 'together' ? t('together') : r.kind === 'split' ? t('apart') : '';
      var timeCell = h('div', { class: 'dr-time' }, h('span', { text: C.hhmm(r.start) }), h('small', { text: C.hhmm(r.end) }), tag ? h('em', { class: 'dr-tag k-' + r.kind, text: tag }) : null);
      var cells = r.kind === 'together'
        ? [h('div', { class: 'dr-cell span2' }, pbs(r.both, false), duoItem(r.both))]
        : [h('div', { class: 'dr-cell' + (r.a.length ? '' : ' none') }, r.a.length ? r.a.map(duoItem) : h('span', { class: 'dr-none', 'aria-hidden': 'true', text: '–' })),
           h('div', { class: 'dr-cell' + (r.b.length ? '' : ' none') }, r.b.length ? r.b.map(duoItem) : h('span', { class: 'dr-none', 'aria-hidden': 'true', text: '–' }))];
      var rowEl = h('div', { class: 'duo-row k-' + r.kind }, timeCell, cells);
      if (!nowRowDone && days[r.day] === nowInfo.date && r.end > nowInfo.min) { sec.appendChild(nowMarkerEl(nowFor(sel))); rowEl.setAttribute('data-now', '1'); nowRowDone = true; }
      sec.appendChild(rowEl);
    });
    return root;
  }

  // ---------- 共有リンクの受け取り ----------
  var pendingShare = null;
  function adoptRoomFromHash() {   // 開始リンク(#ep= #code= #room= #as=)を取り込み、取り込んだ分はアドレスから消す
    var ex = C.extractSecrets(location.hash);
    if (!/(^|[#&])(room|ep|code)=/.test(location.hash)) return;
    try { history.replaceState(null, '', location.pathname + location.search + (ex.rest ? '#' + ex.rest : '')); } catch (e) {}
    var epChange = !!(ex.ep && ENDPOINT && ex.ep !== ENDPOINT), roomChange = !!(ex.room && roomKey && ex.room !== roomKey);
    if ((epChange || roomChange) && !window.confirm(t(epChange ? 'epSwitchConfirm' : 'roomSwitchConfirm'))) return;   // 確認を通るまで何も保存しない
    var cfg = false;
    if (ex.ep && ex.ep !== ENDPOINT) { if (epChange && !ex.code) { CODE = ''; store.set('uxr26.code', ''); } ENDPOINT = ex.ep; store.set('uxr26.ep', ex.ep); cfg = true; }   // 場所が変わるときは、古いコードを新しい場所へ送らない
    if (ex.code && ex.code !== CODE) { CODE = ex.code; store.set('uxr26.code', ex.code); cfg = true; }
    if (ex.room && ex.room !== roomKey) { setRoom(ex.room, false); cfg = true; }
    if (cfg) { startSync(); render(); if (roomOn() && !who && !state.sheet) openSheet('who'); }
  }
  function checkHash() {
    adoptRoomFromHash();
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
        h('button', { type: 'button', class: 'btn', text: t('shareMerge'), onclick: function () { var ids = Array.from(sel).concat(p.ids); pendingShare = null; clearHash(); state.view = 'mine'; savePrefs(); setSel(ids, t('shareMerged', { n: new Set(ids).size }), true); $('main').scrollTop = 0; } }),
        sel.size ? h('button', { type: 'button', class: 'btn', text: t('shareReplace', { n: sel.size }), onclick: function () { pendingShare = null; clearHash(); state.view = 'mine'; savePrefs(); setSel(p.ids, t('shareReplaced', { n: p.ids.length }), true); $('main').scrollTop = 0; } }) : null,
        h('button', { type: 'button', class: 'btn btn-primary', text: t('shareIgnore'), onclick: function () { pendingShare = null; clearHash(); render(); } })));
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
      else if (act === 'sclose') closeSheet();
      else if (act === 'filters') openSheet('filters', b);
      else if (act === 'flow') { if (state.sheet) closeSheet(); openSheet('flow', b); }
      else if (act === 'who') openSheet('who', b);
      else if (act === 'menu') { if (state.sheet === 'menu') return; if (state.sheet) closeSheet(); openSheet('menu', b); }
      else if (act === 'now') jumpNow();
      else if (act === 'setwho') { var w = b.getAttribute('data-who'); store.set(KEY_ASKED, '1'); switchWho(w); say(t('whoSet', { w: w })); if (state.sheet === 'who') closeSheet(); else renderSheet(); toast(t('whoSet', { w: w })); }
      else if (act === 'gotorecs') { closeSheet(); state.view = 'recs'; savePrefs(); render(); }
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
    if (e.target.id === 'scrim') closeLayer();
  });
  document.addEventListener('keydown', function (e) {
    if (state.openId == null && !state.sheet) return;
    var layer = state.sheet ? $('sheet') : $('drawer');
    if (e.key === 'Escape') { e.preventDefault(); closeLayer(); return; }
    if (e.key === 'Tab') {
      var f = Array.prototype.filter.call(layer.querySelectorAll('a[href],button:not([disabled]),input,select,summary,[tabindex="0"]'), function (x) { return x.offsetParent !== null; });
      if (!f.length) return; var first = f[0], last = f[f.length - 1];
      if (!layer.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('hashchange', checkHash);
  window.addEventListener('popstate', function () { if (ignorePops > 0) { ignorePops--; return; } if (state.openId != null || state.sheet) { pushed = false; closeLayer(true); } });
  window.addEventListener('storage', function (e) { if (e.key === C.KEY_SEL) { sel = new Set(C.loadSelection(store, known)); render(); } });
  var viewBeforePrint = null;
  window.addEventListener('beforeprint', function () { if (state.view !== 'mine') { viewBeforePrint = state.view; state.view = 'mine'; render(); } });
  window.addEventListener('afterprint', function () { if (viewBeforePrint) { state.view = viewBeforePrint; viewBeforePrint = null; render(); } });

  // ---------- ヘッダーの畳み(下へスクロールで「いま」行を畳み、少し戻すと出す) ----------
  (function () {
    var main = $('main'), hd = $('hd'), st = { min: false, acc: 0 }, last = 0, tk = false;
    function apply(min) {
      var top0 = main.scrollTop, h0 = hd.offsetHeight; hd.classList.toggle('hd-min', min); var dh = h0 - hd.offsetHeight;
      if (dh && !(top0 <= 8 && !min)) main.scrollTop = Math.max(0, top0 - dh);   // main の上端が動く分だけ戻して、枠が画面で跳ばないようにする
      last = main.scrollTop;
    }
    window.__expandHd = function () { if (st.min) { st = { min: false, acc: 0 }; apply(false); } };
    main.addEventListener('scroll', function () {
      if (tk) return; tk = true;
      requestAnimationFrame(function () {
        tk = false; var ae = document.activeElement;
        if (hdSkip) { hdSkip = false; last = main.scrollTop; st = { min: st.min, acc: 0 }; updateNowFab(); return; }   // 「いま」への移動など、プログラムによる移動では畳まない
        if ((ae && /INPUT|SELECT|TEXTAREA/.test(ae.tagName)) || sync.status === 'error' || sync.status === 'offline') { st = { min: st.min, acc: 0 }; last = main.scrollTop; if (st.min && !(ae && /INPUT|SELECT|TEXTAREA/.test(ae.tagName))) { st.min = false; apply(false); } updateNowFab(); return; }
        var was = st.min, nx = C.headerStep(st, main.scrollTop, last); last = main.scrollTop;
        st = { min: was, acc: nx.acc };
        if (nx.min !== was) { st.min = nx.min; apply(nx.min); }
        updateNowFab(); mineSpy();
      });
    }, { passive: true });
  })();

  // ---------- 「いま」が画面の外のとき、押せる「いま」ボタンを下に出す ----------
  var nowFab = h('button', { type: 'button', class: 'now-fab', id: 'nowFab', 'data-act': 'now', hidden: true });
  document.body.appendChild(nowFab);
  function updateNowFab() {
    var main = $('main'), el = document.querySelector('.now-line') || document.querySelector('.now-marker'), show = false, up = false;
    if (el && !state.sheet && state.openId == null && (state.view === 'grid' || state.view === 'list')) { var r = el.getBoundingClientRect(), m = main.getBoundingClientRect(); if (r.bottom < m.top + 40) { show = true; up = true; } else if (r.top > m.bottom - 8) show = true; }
    nowFab.hidden = !show;
    if (show && nowFab.getAttribute('data-up') !== (up ? '1' : '0')) { nowFab.setAttribute('data-up', up ? '1' : '0'); nowFab.replaceChildren(icon('now'), h('span', { text: (up ? '↑ ' : '↓ ') + t('now') })); }
    nowFab.setAttribute('aria-label', t('now') + ': ' + t('nowJump'));
  }

  // ---------- 公式から削除された枠が、端末に保存済みの選択に残っていたら一度だけ知らせる ----------
  function noticeRemoved() {
    var rm = D.removed || {}, hits = C.removedHits(readJSON(C.KEY_SEL, []), rm, readJSON('uxr26.rmSeen', []));
    if (!hits.length) return;
    store.set('uxr26.rmSeen', JSON.stringify(readJSON('uxr26.rmSeen', []).concat(hits)));
    var names = hits.map(function (id) { var r = rm[id]; return (r.title || '') + (r.when ? '(' + r.when + ')' : ''); }).join(' / ');
    setTimeout(function () { toast(t('removedNote', { n: hits.length, t: names })); }, 800);
  }
  // ---------- 起動 ----------
  liveEl = h('div', { class: 'sr-only', 'aria-live': 'polite', id: 'live' }); document.body.appendChild(liveEl);
  searchInput = h('input', { type: 'search', id: 'q', 'data-fk': 'q', class: 'q', autocomplete: 'off', autocapitalize: 'off', enterkeyhint: 'search', oninput: function () { state.q = this.value; renderView(); renderDayBar(); var d = $('filterDone'); if (d) d.textContent = t('showResults', { n: currentOrder().length }); renderChrome(); } });
  window.__uxr = { state: state, sel: function () { return Array.from(sel); }, peer: function () { return Array.from(peer.ids); }, sync: sync };
  (function initialDay() { var ns = nowFor(sel); if (ns.phase === 'during') { state.day = ns.dayIdx; wantNow = state.view === 'grid' || state.view === 'list'; } })();
  if (state.view === 'grid' && state.day === 'all') state.day = 0;
  document.addEventListener('visibilitychange', function () { if (document.hidden) { clearTimeout(sync.timer); if (syncEnabled() && who && sync.hash && getMeta().dirty) Sync.put(ENDPOINT, sync.hash, who, Array.from(sel), true, CODE); } else { sync.lastActive = Date.now(); sync.fails = 0; schedule(0); tickNow(); } });
  window.addEventListener('online', function () { sync.fails = 0; schedule(0); });
  window.addEventListener('offline', function () { if (syncEnabled()) setStatus(getMeta().dirty ? 'pending' : 'offline'); });
  setInterval(tickNow, 15000);
  noticeRemoved();
  render(); adoptRoomFromHash(); checkHash(); startSync();
  if (!who && !state.sheet && (roomOn() || (!store.get(KEY_ASKED) && !pendingShare))) openSheet('who');
})();
