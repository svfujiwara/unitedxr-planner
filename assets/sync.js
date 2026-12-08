/* 共有サーバー(Cloudflare Worker)との通信だけを担当する。部屋の合言葉はハッシュにしてから送る。 */
(function (root) {
  'use strict';
  function timeout(ms) {
    if (typeof AbortController === 'undefined') return { signal: undefined, done: function () {} };
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, ms);
    return { signal: c.signal, done: function () { clearTimeout(t); } };
  }
  function call(endpoint, path, opts) {
    var to = timeout(8000);
    opts = opts || {}; opts.signal = to.signal; opts.cache = 'no-store'; opts.credentials = 'omit'; opts.referrerPolicy = 'no-referrer';
    return fetch(endpoint.replace(/\/+$/, '') + path, opts).then(function (r) {
      to.done();
      return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, data: d }; });
    }, function (e) { to.done(); return { ok: false, status: 0, data: {}, error: String(e && e.name || e) }; });
  }
  root.Sync = {
    get: function (endpoint, hash, since, code) { return call(endpoint, '/api/room/' + hash + (since != null ? '?since=' + encodeURIComponent(since) : ''), { headers: { 'X-Access-Code': code || '' } }); },
    put: function (endpoint, hash, who, ids, keepalive, code) { return call(endpoint, '/api/room/' + hash + '/' + who, { method: 'PUT', keepalive: !!keepalive, headers: { 'Content-Type': 'application/json', 'X-Access-Code': code || '' }, body: JSON.stringify({ ids: ids }) }); }
  };
})(typeof self !== 'undefined' ? self : this);
