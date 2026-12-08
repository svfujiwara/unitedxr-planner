/* UnitedXR Europe 2026 プランナーの計算部分(画面に依存しない。ブラウザでも node でも動く) */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Core = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var KEY_SEL = 'uxr26.sel', KEY_PREF = 'uxr26.prefs';
  var TRAVEL_MIN = 20; // 建物をまたぐとき、これ未満の間隔なら警告(分)

  // ---- 保存(localStorage が使えなくても壊れない) ----
  function safeStorage(getter) {
    var mem = {};
    function raw() { try { var s = getter(); return s || null; } catch (e) { return null; } }
    return {
      get: function (k) { try { var s = raw(); if (s) { var v = s.getItem(k); if (v !== null) return v; } } catch (e) {} return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
      set: function (k, v) { mem[k] = String(v); try { var s = raw(); if (s) s.setItem(k, String(v)); } catch (e) {} }
    };
  }
  function loadSelection(store, knownIds) {
    var out = [];
    try {
      var a = JSON.parse(store.get(KEY_SEL) || '[]');
      if (Array.isArray(a)) a.forEach(function (x) { x = Number(x); if (knownIds.has(x) && out.indexOf(x) < 0) out.push(x); });
    } catch (e) {}
    return out;
  }
  function saveSelection(store, ids) { store.set(KEY_SEL, JSON.stringify(Array.from(ids).sort(function (a, b) { return a - b; }))); }
  function loadPrefs(store) { try { var p = JSON.parse(store.get(KEY_PREF) || '{}'); return p && typeof p === 'object' ? p : {}; } catch (e) { return {}; } }
  function savePrefs(store, p) { store.set(KEY_PREF, JSON.stringify(p)); }

  // ---- 共有 URL(#sel=2679,2680) ----
  function encodeShare(ids) {
    var u = Array.from(new Set(Array.from(ids).map(Number).filter(function (n) { return n > 0 && isFinite(n); }))).sort(function (a, b) { return a - b; });
    return 'sel=' + u.join(',');
  }
  function decodeShare(hash, knownIds) {
    var m = /(?:^|[#&])sel=([^&]*)/.exec(String(hash || ''));
    if (m) { try { m = [m[0], decodeURIComponent(m[1])]; } catch (e) {} }
    if (!m) return null;
    var ids = [], unknown = 0;
    m[1].split(',').slice(0, 1000).forEach(function (s) {
      if (!s) return; var n = Number(s);
      if (!/^\d{1,9}$/.test(s)) return;
      if (knownIds.has(n)) { if (ids.indexOf(n) < 0) ids.push(n); } else unknown++;
    });
    return { ids: ids, unknown: unknown };
  }

  // ---- かち合い・移動 ----
  function overlap(a, b) { return a.day === b.day && a.start < b.end && b.start < a.end; }
  function analyze(sessions) {
    var list = sessions.filter(function (s) { return !s.ops; }).slice().sort(function (a, b) { return a.day - b.day || a.start - b.start || a.id - b.id; });
    var conflicts = {}, travel = {};
    function add(map, id, v) { (map[id] = map[id] || []).push(v); }
    for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
      var a = list[i], b = list[j];
      if (b.day !== a.day) break;
      if (overlap(a, b)) { add(conflicts, a.id, b.id); add(conflicts, b.id, a.id); }
      else if (a.bld && b.bld && a.bld !== b.bld) {
        var gap = b.start - a.end;
        if (gap >= 0 && gap < TRAVEL_MIN) { add(travel, a.id, { other: b.id, gap: gap }); add(travel, b.id, { other: a.id, gap: gap }); }
      }
    }
    return { conflicts: conflicts, travel: travel };
  }

  // ---- 絞り込み ----
  function norm(s) { return String(s || '').normalize('NFKC').toLowerCase(); }
  var hayCache = new WeakMap();
  function haystack(s) {
    var h = hayCache.get(s);
    if (!h) {
      h = norm([s.title, s.titleJa, s.desc, s.descJa, s.track, s.room, s.trackJa, s.roomJa, (s.speakers || []).map(function (p) { return [p.name, p.job, p.company].join(' '); }).join(' ')].join('\n'));
      hayCache.set(s, h);
    }
    return h;
  }
  function filterSessions(sessions, f, sel) {
    var terms = norm(f.q).split(/\s+/).filter(Boolean);
    return sessions.filter(function (s) {
      if (f.day !== 'all' && f.day != null && s.day !== f.day) return false;
      if (f.tracks && f.tracks.length && f.tracks.indexOf(s.track) < 0) return false;
      if (f.room && f.room !== 'all' && s.room !== f.room) return false;
      if (f.onlyMine && !sel.has(s.id)) return false;
      if (f.onlyStar && !s.star) return false;
      if (s.ops && f.showOps === false) return false;
      if (terms.length) { var h = haystack(s); for (var i = 0; i < terms.length; i++) if (h.indexOf(terms[i]) < 0) return false; }
      return true;
    });
  }
  function sortSessions(a) { return a.slice().sort(function (x, y) { return x.day - y.day || x.start - y.start || x.end - y.end || x.id - y.id; }); }

  // ---- おすすめ(日ごとの集計) ----
  function recsByDay(sessions) {
    var map = {}; sessions.forEach(function (s) { if (s.star) (map[s.day] = map[s.day] || []).push(s); });
    return Object.keys(map).map(Number).sort(function (a, b) { return a - b; }).map(function (d) { return { day: d, items: sortSessions(map[d]) }; });
  }

  // ---- 時間割のレーン割り当て(同じ会場で重なる枠を横に並べる) ----
  function assignLanes(items, minDur) {
    minDur = minDur || 0;
    var sorted = items.slice().sort(function (a, b) { return a.start - b.start || b.end - a.end || a.id - b.id; });
    var res = [], cluster = [], laneEnds = [], clusterEnd = -1;
    function flush() { var n = laneEnds.length; cluster.forEach(function (c) { c.lanes = n; res.push(c); }); cluster = []; laneEnds = []; }
    sorted.forEach(function (s) {
      var end = Math.max(s.end, s.start + minDur); // 短い枠は見た目の最小の高さ分を占める
      if (cluster.length && s.start >= clusterEnd) flush();
      var lane = 0; while (lane < laneEnds.length && laneEnds[lane] > s.start) lane++;
      laneEnds[lane] = end; clusterEnd = Math.max(clusterEnd, end);
      cluster.push({ s: s, lane: lane, lanes: 1 });
    });
    if (cluster.length) flush();
    return res;
  }

  // ---- .ics ----
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = '0' + n; return n; }
  function localStamp(dateStr, minutes) { // 会場(ブリュッセル)の現地時間そのまま。UTC には直さない
    var p = dateStr.split('-'); return p[0] + p[1] + p[2] + 'T' + pad(Math.floor(minutes / 60)) + pad(minutes % 60) + '00';
  }
  var TZ = 'Europe/Brussels', JST_DIFF = 480; // 12月: ブリュッセル UTC+1、日本 UTC+9 → +8時間
  function jstClock(min, lang) { var m = min + JST_DIFF, next = m >= 1440; return lang === 'en' ? hhmm(m % 1440) + (next ? '+1' : '') : (next ? '翌' : '') + hhmm(m % 1440); }
  function jstRange(start, end, lang) { return jstClock(start, lang) + '–' + jstClock(end, lang); }
  function googleCalendarUrl(s, o) {
    o = o || {};
    var spk = (s.speakers || []).map(function (p) { return [p.name, p.job, p.company].filter(Boolean).join(', '); });
    var title = s.titleJa && s.titleJa !== s.title ? s.titleJa + ' / ' + s.title : s.title;
    var venue = (s.bld === 'MDLP' ? 'Maison de la Poste, Brussels' : s.bld === 'SHED' ? 'Shed 1, Brussels' : 'Brussels') + (s.room ? ' / ' + (o.roomLabel ? o.roomLabel(s.room) : s.room) : '');
    var details = [s.url].concat(spk.length ? [''].concat(spk) : []).join('\n');
    var max = o.maxLength || 1800;
    function build(d) {
      return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) +
        '&dates=' + localStamp(s.date, s.start) + '/' + localStamp(s.date, s.end) + '&ctz=' + TZ +
        '&location=' + encodeURIComponent(venue) + '&details=' + encodeURIComponent(d);
    }
    var url = build(details);
    while (url.length > max && spk.length > 1) { spk.pop(); details = [s.url, ''].concat(spk).join('\n'); url = build(details); }
    if (url.length > max) url = build(s.url);
    return url;
  }
  function icsEscape(s) { return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r\n|\r|\n/g, '\\n'); }
  function fold(line) {
    var enc = new TextEncoder(), out = [], cur = '', curBytes = 0, limit = 75;
    Array.from(line).forEach(function (ch) {
      var n = enc.encode(ch).length;
      if (curBytes + n > limit) { out.push(cur); cur = ' '; curBytes = 1; limit = 75; }
      cur += ch; curBytes += n;
    });
    out.push(cur);
    return out.join('\r\n');
  }
  function buildICS(sessions, o) {
    o = o || {}; var lang = o.lang === 'en' ? 'en' : 'ja';
    var stamp = o.now || new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//UnitedXR Europe 2026 Planner//JA-EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:UnitedXR Europe 2026', 'X-WR-TIMEZONE:' + TZ,
      'BEGIN:VTIMEZONE', 'TZID:' + TZ,
      'BEGIN:STANDARD', 'DTSTART:19701025T030000', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD',
      'BEGIN:DAYLIGHT', 'DTSTART:19700329T020000', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
      'END:VTIMEZONE'];
    sortSessions(sessions).forEach(function (s) {
      var title = lang === 'en' ? s.title : s.titleJa;
      var venue = (s.bld === 'MDLP' ? 'Maison de la Poste' : s.bld === 'SHED' ? 'Shed 1' : '') + (s.room ? ' / ' + (o.roomLabel ? o.roomLabel(s.room) : s.room) : '');
      var desc = [];
      if (s.speakers && s.speakers.length) desc.push(s.speakers.map(function (p) { return [p.name, p.job, p.company].filter(Boolean).join(', '); }).join('\n'));
      desc.push(lang === 'en' ? s.desc : s.descJa);
      desc.push(s.url);
      L.push('BEGIN:VEVENT', 'UID:' + s.id + '@unitedxr-planner', 'DTSTAMP:' + stamp,
        'DTSTART;TZID=' + TZ + ':' + localStamp(s.date, s.start), 'DTEND;TZID=' + TZ + ':' + localStamp(s.date, s.end),
        'SUMMARY:' + icsEscape(title));
      if (venue) L.push('LOCATION:' + icsEscape(venue));
      L.push('DESCRIPTION:' + icsEscape(desc.join('\n\n')), 'URL:' + s.url, 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(function (l) { return fold(l); }).join('\r\n') + '\r\n';
  }

  // ================= v2: ブリュッセル時間・二人の選択・同期の判断(画面に依存しない) =================
  var PEOPLE = ['F', 'N'];
  var dtf = null;
  function brusselsParts(ms) { // 端末の時計・タイムゾーンに関係なく、ブリュッセルの日付と時刻を返す
    if (!dtf) dtf = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    var o = {}; dtf.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; });
    return { date: o.year + '-' + o.month + '-' + o.day, min: Number(o.hour) * 60 + Number(o.minute), sec: Number(o.second) };
  }
  function dayDiff(a, b) { // 日付文字列 a から b までの日数
    var x = a.split('-').map(Number), y = b.split('-').map(Number);
    return Math.round((Date.UTC(y[0], y[1] - 1, y[2]) - Date.UTC(x[0], x[1] - 1, x[2])) / 86400000);
  }
  // days: 会期の日付(昇順)。ids: 対象の人の参加予定。
  function nowState(sessions, days, ms, ids) {
    var info = brusselsParts(ms), dayIdx = days.indexOf(info.date);
    var phase = dayIdx >= 0 ? 'during' : (info.date < days[0] ? 'before' : info.date > days[days.length - 1] ? 'after' : 'between');
    var set = ids instanceof Set ? ids : new Set(ids || []);
    var ongoing = [], next = null;
    sessions.forEach(function (s) {
      if (s.ops || !set.has(s.id)) return;
      var dd = dayDiff(info.date, s.date);
      if (dd === 0 && s.start <= info.min && info.min < s.end) ongoing.push(s.id);
      var until = dd * 1440 + s.start - info.min;
      if (until > 0 && (!next || until < next.mins || (until === next.mins && s.id < next.id))) next = { id: s.id, mins: until };
    });
    ongoing.sort(function (a, b) { return a - b; });
    return { info: info, dayIdx: dayIdx, phase: phase, ongoing: ongoing, next: next };
  }
  function fmtUntil(mins, lang) { // 残り時間の言い方(分・時間・日)
    var d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
    if (lang === 'en') return d ? d + 'd ' + h + 'h' : h ? h + 'h ' + m + 'm' : m + ' min';
    return d ? d + '日' + h + '時間' : h ? h + '時間' + m + '分' : m + '分';
  }

  // ---- 二人の選択の並べ方 ----
  function duoRows(sessions, aIds, bIds) { // 時間順の行。一緒=同じ枠を二人とも選択、別行動=重なる別の枠
    var A = aIds instanceof Set ? aIds : new Set(aIds), B = bIds instanceof Set ? bIds : new Set(bIds);
    var list = sortSessions(sessions.filter(function (s) { return !s.ops && (A.has(s.id) || B.has(s.id)); }));
    var rows = [];
    list.forEach(function (s) {
      var inA = A.has(s.id), inB = B.has(s.id);
      if (inA && inB) { rows.push({ kind: 'together', start: s.start, end: s.end, day: s.day, both: s, a: [], b: [] }); return; }
      var side = inA ? 'a' : 'b', other = inA ? 'b' : 'a';
      for (var i = rows.length - 1; i >= 0 && i >= rows.length - 4; i--) { // 直近の行に、重なる反対側の枠があれば同じ行へ
        var r = rows[i];
        if (r.day !== s.day || r.kind === 'together') continue;
        if (r[other].length && !r[side].length && s.start < r.end && r.start < s.end) { r[side].push(s); r.kind = 'split'; r.start = Math.min(r.start, s.start); r.end = Math.max(r.end, s.end); return; }
        if (r[side].length && s.start < r.end && r.start < s.end && r.kind !== 'split') { r[side].push(s); r.end = Math.max(r.end, s.end); return; }
      }
      var row = { kind: 'solo', start: s.start, end: s.end, day: s.day, both: null, a: [], b: [] }; row[side].push(s); rows.push(row);
    });
    return rows;
  }

  // ---- 時間割の枠の状態(自分/相手の選択だけで決まる)・同時間帯の相手の別枠・相手の変更の差分 ----
  function slotState(id, mine, peer) {
    var m = mine.has(id), p = peer.has(id);
    return m && p ? 'together' : m ? 'mine' : p ? 'peer' : 'none';
  }
  function peerAt(s, sessions, peerIds) { // s と時間が重なる、相手が選んだ別の枠(運営枠は除く)
    var set = peerIds instanceof Set ? peerIds : new Set(peerIds);
    return sessions.filter(function (o) { return !o.ops && o.id !== s.id && set.has(o.id) && overlap(s, o); }).sort(function (a, b) { return a.start - b.start || a.id - b.id; });
  }
  function diffPeer(prev, next) {
    var a = prev instanceof Set ? prev : new Set(prev), b = next instanceof Set ? next : new Set(next);
    return { added: Array.from(b).filter(function (x) { return !a.has(x); }).sort(function (x, y) { return x - y; }), removed: Array.from(a).filter(function (x) { return !b.has(x); }).sort(function (x, y) { return x - y; }) };
  }

  // ---- 同期の判断(自分の分は自分が正。データを消さない) ----
  // local: { ids, dirty, syncedT }  remote: null か { ids, t }(t はサーバーの時計)
  // 返り値: { ids, push, adopt }。push=サーバーへ書く、adopt=サーバーの内容を取り込む
  function sameIds(a, b) { if (a.length !== b.length) return false; var s = new Set(a); return b.every(function (x) { return s.has(x); }); }
  function resolveSelection(local, remote) {
    var L = (local.ids || []).slice();
    var R = remote && Array.isArray(remote.ids) ? remote.ids.slice() : null;
    if (local.dirty && !local.syncedT && R && R.length) { var u0 = L.slice(); R.forEach(function (x) { if (u0.indexOf(x) < 0) u0.push(x); }); u0.sort(function (a, b) { return a - b; }); return { ids: u0, push: !sameIds(u0, R), adopt: !sameIds(u0, L) }; } // 最初の接続前に触った場合も、消さずに合わせる
  if (local.dirty) return { ids: L, push: !R || !sameIds(L, R), adopt: false };     // この端末の操作が未送信 → こちらが正
    if (!R) return { ids: L, push: L.length > 0, adopt: false };    // サーバーに記録が無い。手元に予定があれば上げる(空の手元では何も書かない)
    if (!local.syncedT) {                                                               // 最初の接続: 消さずに合わせる
      if (!L.length) return { ids: R, push: false, adopt: R.length > 0 };
      var u = L.slice(); R.forEach(function (x) { if (u.indexOf(x) < 0) u.push(x); }); u.sort(function (a, b) { return a - b; });
      return { ids: u, push: !sameIds(u, R), adopt: !sameIds(u, L) };
    }
    if (remote.t > local.syncedT && !sameIds(L, R)) return { ids: R, push: false, adopt: true };  // 別の端末で同じ人が変更した
    return { ids: L, push: false, adopt: false };
  }
  // 端末に保存してある選択のうち、公式から削除された枠(removed: id → 情報)に当たる物。未通知の分だけ返す
  function removedHits(rawIds, removed, seen) {
    var out = [], sn = new Set(seen || []); if (!Array.isArray(rawIds)) return out;
    rawIds.forEach(function (x) { x = Number(x); if (removed && Object.prototype.hasOwnProperty.call(removed, x) && !sn.has(x) && out.indexOf(x) < 0) out.push(x); });
    return out;
  }
  function sanitizeIds(arr, known) {
    var out = []; if (!Array.isArray(arr)) return out;
    arr.forEach(function (x) { x = Number(x); if (known.has(x) && out.indexOf(x) < 0) out.push(x); });
    return out.sort(function (a, b) { return a - b; });
  }

  // ---- 部屋の合言葉(URL の # に入れる。サーバーにはハッシュだけ送る) ----
  function parseRoomKey(hash) {
    var m = /(?:^|[#&])room=([A-Za-z0-9_-]{22,128})(?:&|$)/.exec(String(hash || ''));
    return m ? m[1] : null;
  }
  function stripRoomKey(hash) { // 他の項目(sel=)は残す。返り値は # なしの文字列
    return String(hash || '').replace(/^#/, '').split('&').filter(function (x) { return x && !/^room=/.test(x); }).join('&');
  }
  // URL の # から、部屋の合言葉・共有サーバーの場所・アクセスコードを取り出す(取り出した分は rest から除く。不正な値は捨てる)
  function extractSecrets(hash) {
    var out = { room: null, ep: null, code: null, rest: '' }, rest = [];
    String(hash || '').replace(/^#/, '').split('&').filter(Boolean).forEach(function (p) {
      var m = /^(room|ep|code)=(.*)$/.exec(p); if (!m) { rest.push(p); return; }
      var v; try { v = decodeURIComponent(m[2]); } catch (e) { return; }
      if (m[1] === 'room' && /^[A-Za-z0-9_-]{22,128}$/.test(v)) out.room = v;
      else if (m[1] === 'ep' && /^(https:\/\/[A-Za-z0-9.-]+|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/.test(v)) out.ep = v;
      else if (m[1] === 'code' && /^[A-Za-z0-9_-]{16,128}$/.test(v)) out.code = v;
    });
    out.rest = rest.join('&'); return out;
  }
  function newRoomKey(cryptoObj) {
    var c = cryptoObj || (typeof crypto !== 'undefined' ? crypto : null), b = new Uint8Array(24); c.getRandomValues(b);
    var s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function roomHash(key, cryptoObj) {
    var c = cryptoObj || (typeof crypto !== 'undefined' ? crypto : null);
    return c.subtle.digest('SHA-256', new TextEncoder().encode('uxr26|' + key)).then(function (buf) {
      return Array.from(new Uint8Array(buf)).map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }

  // ---- 時間帯の帯(自分/相手の占有を、時間で切って種類分けする) ----
  // sessions: その日の全枠(絞り込み前)。返り値: [{ start, end, kind, ids }]。kind: mine / peer / together(同じ枠) / apart(別の枠が重なる) / clash(自分同士が重なる)
  function busyBands(sessions, mineIds, peerIds, day) {
    var M = mineIds instanceof Set ? mineIds : new Set(mineIds || []), P = peerIds instanceof Set ? peerIds : new Set(peerIds || []);
    var list = sessions.filter(function (s) { return !s.ops && s.day === day && (M.has(s.id) || P.has(s.id)); });
    var pts = []; list.forEach(function (s) { pts.push(s.start, s.end); });
    pts = pts.filter(function (x, i) { return pts.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
    var out = [];
    for (var i = 0; i + 1 < pts.length; i++) {
      var a = pts[i], b = pts[i + 1];
      var cov = list.filter(function (s) { return s.start <= a && b <= s.end; });
      if (!cov.length) continue;
      var m = cov.filter(function (s) { return M.has(s.id); }), p = cov.filter(function (s) { return P.has(s.id); }), kind;
      if (m.length > 1) kind = 'clash';
      else if (m.length && p.length) kind = p.some(function (x) { return x.id === m[0].id; }) ? 'together' : 'apart';
      else kind = m.length ? 'mine' : 'peer';
      var ids = cov.map(function (s) { return s.id; }).sort(function (x, y) { return x - y; }).join(',');
      var last = out[out.length - 1];
      if (last && last.end === a && last.kind === kind && last.ids === ids) last.end = b; else out.push({ start: a, end: b, kind: kind, ids: ids });
    }
    return out;
  }
  // 「私の予定」の並び(日時順の枠)に対して、いまとの関係を決める。info は brusselsParts の結果
  // status: past(終了)・live(進行中)・future(これから)。今日の区切り線は、今日の最初の future の前、無ければ今日の最後の後
  function mineTimeline(sorted, info) {
    var status = {};
    sorted.forEach(function (s) { status[s.id] = s.date < info.date ? 'past' : s.date > info.date ? 'future' : s.end <= info.min ? 'past' : s.start <= info.min ? 'live' : 'future'; });
    var today = sorted.filter(function (s) { return s.date === info.date; }), first = today.filter(function (s) { return status[s.id] === 'future'; })[0];
    return { status: status, dividerBefore: first ? first.id : null, dividerAtEnd: !!(today.length && !first) };
  }
  // ヘッダーを畳むかの判断(下へ一定量で畳み、上へ少し戻すと出す。上端付近では常に出す)
  function headerStep(st, top, last) {
    var d = top - last, acc = (d > 0) === (st.acc > 0) ? st.acc + d : d, min = st.min;
    if (top <= 8) return { min: false, acc: 0 };
    if (!min && acc >= 30 && top > 80) min = true; else if (min && acc <= -14) min = false;
    return { min: min, acc: acc };
  }

  function hhmm(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  return { KEY_SEL: KEY_SEL, KEY_PREF: KEY_PREF, TRAVEL_MIN: TRAVEL_MIN, safeStorage: safeStorage, loadSelection: loadSelection, saveSelection: saveSelection,
    loadPrefs: loadPrefs, savePrefs: savePrefs, encodeShare: encodeShare, decodeShare: decodeShare, overlap: overlap, analyze: analyze,
    filterSessions: filterSessions, recsByDay: recsByDay, sortSessions: sortSessions, assignLanes: assignLanes, buildICS: buildICS, localStamp: localStamp, jstRange: jstRange, googleCalendarUrl: googleCalendarUrl, TZ: TZ, PEOPLE: PEOPLE, slotState: slotState, busyBands: busyBands, headerStep: headerStep, mineTimeline: mineTimeline, peerAt: peerAt, diffPeer: diffPeer, dayDiff: dayDiff, brusselsParts: brusselsParts, nowState: nowState, fmtUntil: fmtUntil, duoRows: duoRows, resolveSelection: resolveSelection, sanitizeIds: sanitizeIds, removedHits: removedHits, parseRoomKey: parseRoomKey, extractSecrets: extractSecrets, stripRoomKey: stripRoomKey, newRoomKey: newRoomKey, roomHash: roomHash, icsEscape: icsEscape, fold: fold, hhmm: hhmm };
});
