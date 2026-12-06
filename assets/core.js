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

  function hhmm(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  return { KEY_SEL: KEY_SEL, KEY_PREF: KEY_PREF, TRAVEL_MIN: TRAVEL_MIN, safeStorage: safeStorage, loadSelection: loadSelection, saveSelection: saveSelection,
    loadPrefs: loadPrefs, savePrefs: savePrefs, encodeShare: encodeShare, decodeShare: decodeShare, overlap: overlap, analyze: analyze,
    filterSessions: filterSessions, recsByDay: recsByDay, sortSessions: sortSessions, assignLanes: assignLanes, buildICS: buildICS, localStamp: localStamp, jstRange: jstRange, googleCalendarUrl: googleCalendarUrl, TZ: TZ, icsEscape: icsEscape, fold: fold, hhmm: hhmm };
});
