// The tab keeps its visit ID across reloads, links and history navigation.
(() => {
  if (!["civiqpulse.ca", "www.civiqpulse.ca"].includes(location.hostname)) return;

  async function showVisits() {
    if (!("serviceWorker" in navigator)) return;
    const workers = navigator.serviceWorker;
    const visitKey = "civiqpulse.visitId";
    const countedKey = "civiqpulse.countedVisit";
    let id = sessionStorage.getItem(visitKey);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(visitKey, id);
    }

    await workers.register("/site-visits-worker.js");
    await workers.ready;
    if (!workers.controller) {
      await new Promise(resolve => workers.addEventListener("controllerchange", resolve, { once: true }));
    }

    const badge = document.getElementById("visitBadge");
    const url = new URL("/site-visit-count.svg", location.origin);
    url.searchParams.set("visit", id);
    if (sessionStorage.getItem(countedKey) === id) url.searchParams.set("read", "1");
    badge.addEventListener("load", () => {
      sessionStorage.setItem(countedKey, id);
      badge.parentElement.hidden = false;
    }, { once: true });
    badge.src = url.href;
  }

  // When storage or the worker is unavailable, avoid sending an untracked hit.
  const start = () => showVisits().catch(() => {});
  if (document.prerendering) {
    document.addEventListener("prerenderingchange", start, { once: true });
  } else {
    start();
  }
})();
