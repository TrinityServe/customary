/* Offline copy: keeps the app working in the sacristy once it has loaded once. */
const CACHE = "customary-v38-2026-12-16j";
const FILES = ["./", "index.html", "app.css?v=20261216ad", "app.js?v=20261216ad", "engine.js?v=20261216ad", "textview.js?v=20261216ad", "scenes.js?v=20261216ad", "data.js?v=20261216ad", "favicon-32.png", "favicon-192.png", "icon-192.png", "icon-512.png", "manifest.webmanifest",
  "fonts/Quattrocento-Regular.ttf", "fonts/Quattrocento-Bold.ttf", "fonts/QuattrocentoSans-Regular.ttf", "fonts/QuattrocentoSans-Bold.ttf",
  "fonts/QuattrocentoSans-Italic.ttf", "fonts/QuattrocentoSans-BoldItalic.ttf", "fonts/Cardo-Regular.ttf", "apple-touch-icon.png", "fonts/OFL.txt",
  "img/trinity-oshkosh-altar-cruets.jpg", "img/trinity-oshkosh-celebrant-deacon-altar.jpg", "img/trinity-oshkosh-altar-cross-candle.jpg",
  "img/trinity-oshkosh-gospel-book.jpg",   // the home cards' photographs (December 16, 2026)
  "quiz.js?v=20261216ad", "quiz-view.js?v=20261216ad"];   // the quiz (v39): fetched when opened, kept for the offline copy
const HARDCOPY = "customary-hard-copy.pdf";   // not in FILES: fetched when a reader first opens it, then kept (ruling 145)
/* In the public build the app links the hard copy to the PDF attached to the version's GitHub Release (ruling 427.2). That is
   another site's file, which this worker leaves alone (see the fetch handler below), so it is not kept offline there. */
/* The hard copy is kept in a store of its own, named for the hard copy's version (v35, finding R5-09): a release that
   changes only the app keeps it, and a release with a new hard copy names a new store, so the old one goes and the new
   file is fetched when next opened. At each release CACHE changes; HARDCOPY_CACHE changes whenever the PDF does. */
const HARDCOPY_CACHE = "customary-hard-copy-colours-v38";   // the role colours of December 16, 2026: a new store, so phones fetch the PDF again
const WAIT = 4000;                            // milliseconds to wait on the network before a stored copy answers
const ROOT = new URL("./", self.location).pathname;   // the app's own folder

// each file is fetched from the server itself, not from the browser's own cache, so that a new store never takes in the
// page of the version before (v35, finding R5-08)
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())); });
// an earlier version's copy goes, and an earlier hard copy's; a cache that is not the customary's is left alone
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("customary-") && k !== CACHE && k !== HARDCOPY_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const good = (r) => r.status === 200 && r.type === "basic";   // a whole, successful answer from the app's own address
const keepAlive = (e, work) => { try { e.waitUntil(work); } catch (x) { /* the event has ended; the work goes on */ } };
const notOffline = () => new Response(
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">` +
  `<title>Not available offline</title><body style="font-family: sans-serif; line-height: 1.5; margin: 2em auto; max-width: 32em; padding: 0 1em">` +
  `<h1 style="font-size: 1.4em">Not available offline</h1>` +
  `<p>This has not been stored on this device, and there is no connection now. Open it once with a connection and it is kept.</p>` +
  `<p><a href="${ROOT}">Back to the customary</a></p></body></html>`,
  { status: 503, statusText: "Not available offline", headers: { "Content-Type": "text/html; charset=utf-8" } });

/* When neither the network nor the stored copy can answer: the app's own page for a visit to the app itself,
   a plain page for any other document, and an error for a script, a font, or an image. */
function unavailable(req, cache) {
  const path = new URL(req.url).pathname;
  if (req.mode !== "navigate") return Response.error();
  if (path === ROOT || path === ROOT + "index.html") return cache.match("index.html").then((r) => r || notOffline());
  return notOffline();
}

/* The app's files: the network first. Only a good answer is stored. A server's error page is not stored, and the
   stored copy answers in its place. The stored copy also answers when the network fails or takes longer than WAIT;
   the network's answer, when it comes, still renews the stored copy. */
/* The app's page itself (a visit, or index.html) is asked of the server with its cache revalidated, so that a reload
   after a release brings the new page and not the browser's older copy (v35, finding R5-08). A visit's own request
   cannot be copied with new settings, so it is asked again by its address, with redirects left to the browser as before. */
function fresh(req) {
  const path = new URL(req.url).pathname;
  if (req.mode === "navigate") return fetch(req.url, { cache: "no-cache", credentials: "same-origin", redirect: "manual" });
  if (path === ROOT || path === ROOT + "index.html") return fetch(new Request(req, { cache: "no-cache" }));
  return fetch(req);
}
function appFile(e, cache) {
  const req = e.request;
  return cache.match(req).then((stored) => {
    const net = fresh(req).then((r) => {
      if (good(r)) { keepAlive(e, cache.put(req, r.clone()).catch(() => {})); return r; }
      return r.type === "opaqueredirect" ? r : (stored || r);
    });
    if (!stored) return net.catch(() => unavailable(req, cache));
    keepAlive(e, net.catch(() => {}));
    return Promise.race([net.catch(() => stored), new Promise((done) => setTimeout(() => done(stored), WAIT))]);
  });
}

/* A PDF viewer may ask for the hard copy in parts. Each part is cut from the stored copy. */
function partOf(stored, range) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(range || "");
  if (!m || (m[1] === "" && m[2] === "")) return stored;
  return stored.blob().then((b) => {
    const size = b.size;
    const start = m[1] === "" ? Math.max(0, size - Number(m[2])) : Number(m[1]);
    const end = m[1] === "" || m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
    if (start > end) return new Response("", { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    return new Response(b.slice(start, end + 1), { status: 206, statusText: "Partial Content", headers: {
      "Content-Type": stored.headers.get("Content-Type") || "application/pdf", "Content-Range": `bytes ${start}-${end}/${size}`,
      "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" } });
  });
}

/* The hard copy (ruling 145): once stored, it is served from the store, with or without a signal. The first time a
   reader opens it, the whole file is fetched and kept. It is many times the size of the app, so it is never fetched
   before then. */
let keeping = false;      // true while the one fetch that stores the whole file is running
function hardCopy(e, cache) {
  const req = e.request, range = req.headers.get("range");
  return cache.match(req.url).then((stored) => {
    if (stored) return partOf(stored, range);
    if (range || keeping) return fetch(req).catch(() => unavailable(req, cache));   // a part, or a second request meanwhile
    keeping = true;
    return fetch(req).then((r) => {
      if (good(r)) keepAlive(e, cache.put(req.url, r.clone()).catch(() => {}).then(() => { keeping = false; }));
      else keeping = false;
      return r;
    }).catch(() => { keeping = false; return unavailable(req, cache); });
  });
}

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(url.pathname === ROOT + HARDCOPY ? caches.open(HARDCOPY_CACHE).then((hc) => hardCopy(e, hc)) : caches.open(CACHE).then((cache) => appFile(e, cache)));
});
