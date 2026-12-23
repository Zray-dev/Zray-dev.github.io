// API https 入口（服务器只留 API）。隧道地址变更时只改这一行。
window.__API_BASE__ = "https://because-elevation-media-loaded.trycloudflare.com";
// 静态快照兜底：隧道连不上时（如国内网络拦 trycloudflare），GET 接口回退到同站 snapshot.json，保证文章可读。
(function () {
  var origFetch = window.fetch.bind(window);
  var snapPromise = null;
  function loadSnap() {
    if (!snapPromise) snapPromise = origFetch("/snapshot.json").then(function (r) { return r.json(); });
    return snapPromise;
  }
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var method = ((init && init.method) || (input && input.method) || "GET").toUpperCase();
    var isApi = url.indexOf(window.__API_BASE__) === 0;
    if (!isApi || method !== "GET") return origFetch(input, init);
    var path = url.slice(window.__API_BASE__.length).split("?")[0];
    return origFetch(input, init).then(function (res) {
      if (res.ok) return res;
      throw new Error("api " + res.status);
    }).catch(function () {
      return loadSnap().then(function (snap) {
        if (snap[path]) {
          return new Response(JSON.stringify(snap[path]), { status: 200, headers: { "Content-Type": "application/json" } });
        }
        throw new Error("no snapshot for " + path);
      });
    });
  };
})();
