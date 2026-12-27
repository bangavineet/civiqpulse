// Only the counter image uses this worker. Page and asset requests pass through.
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

const cacheName = "civiqpulse-site-visits-v1";
const badgePath = "/site-visit-count.svg";
let pending = Promise.resolve();

async function visitBadge(url) {
  const cache = await caches.open(cacheName);
  const key = new URL(badgePath, self.location.origin);
  key.searchParams.set("visit", url.searchParams.get("visit"));
  const saved = await cache.match(key);

  if (saved) return saved;
  const previous = await cache.keys();
  if (url.searchParams.has("read")) {
    // Another tab may have replaced the snapshot with a newer total.
    return previous.length ? cache.match(previous[previous.length - 1]) : Response.error();
  }

  const counter = new URL("https://hits.sh/civiqpulse.ca/site-opens-202612.svg");
  counter.search = new URLSearchParams({
    style: "flat-square", label: " ", extraCount: "1437",
    color: "transparent", labelColor: "transparent", load: key.searchParams.get("visit")
  }).toString();
  const result = await fetch(counter, {
    mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store"
  });
  // Keep one badge snapshot per browser, regardless of how many tabs are opened.
  await cache.put(key, result.clone());
  await Promise.all(previous.map(entry => cache.delete(entry)));
  return result;
}

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.destination !== "image" || url.origin !== self.location.origin ||
      url.pathname !== badgePath || !url.searchParams.has("visit")) return;

  // Serialize requests so a quick reload can reuse the first in-flight visit.
  const response = pending.then(() => visitBadge(url));
  pending = response.then(() => {}, () => {});
  event.respondWith(response);
});
