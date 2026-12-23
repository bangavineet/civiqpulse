// Each badge request increments one shared total for the live site.
(() => {
  if (location.hostname !== "civiqpulse.ca" && location.hostname !== "www.civiqpulse.ca") return;

  const badge = document.getElementById("visitBadge");
  const registerVisit = () => {
    const url = new URL("https://hits.sh/civiqpulse.ca/site-opens-202612.svg");
    // Hits counts the request before rendering, so the first opening shows 1,438.
    url.search = new URLSearchParams({
      style: "flat-square",
      label: " ",
      extraCount: "1437",
      color: "transparent",
      labelColor: "transparent",
      load: crypto.randomUUID()
    }).toString();
    badge.addEventListener("load", () => { badge.parentElement.hidden = false; }, { once: true });
    badge.src = url.href;
  };

  if (document.prerendering) {
    document.addEventListener("prerenderingchange", registerVisit, { once: true });
  } else {
    registerVisit();
  }
})();
