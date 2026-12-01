document.addEventListener("DOMContentLoaded", () => {
  const tickers = document.querySelectorAll(".skyrocket-ticker");

  tickers.forEach((ticker) => {
    const inner = ticker.querySelector(".skyrocket-ticker__inner");
    const track = ticker.querySelector(".skyrocket-ticker__track");
    if (!inner || !track || track.children.length === 0) return;

    const originalItems = Array.from(track.children);

    while (track.offsetWidth < ticker.offsetWidth && originalItems.length > 0) {
      originalItems.forEach((item) => {
        const fillClone = item.cloneNode(true);
        fillClone.setAttribute("aria-hidden", "true");
        fillClone.querySelectorAll("a").forEach((a) => a.setAttribute("tabindex", "-1"));
        track.appendChild(fillClone);
      });
    }

    const clone = track.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("a").forEach((a) => a.setAttribute("tabindex", "-1"));
    inner.appendChild(clone);
  });
});
