document.addEventListener("DOMContentLoaded", () => {
  const tickers = document.querySelectorAll(".swu-ticker");

  tickers.forEach((ticker) => {
    const inner = ticker.querySelector(".swu-ticker__inner");
    const track = ticker.querySelector(".swu-ticker__track");
    if (!inner || !track || track.children.length === 0) return;

    const originalItems = Array.from(track.children);

    // Pad short item lists so a single track exceeds the container width
    while (track.offsetWidth < ticker.offsetWidth && originalItems.length > 0) {
      originalItems.forEach((item) => {
        const fillClone = item.cloneNode(true);
        fillClone.setAttribute("aria-hidden", "true");
        fillClone.querySelectorAll("a").forEach((a) => a.setAttribute("tabindex", "-1"));
        track.appendChild(fillClone);
      });
    }

    // Duplicate the track once so translating by -50% loops seamlessly
    const clone = track.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("a").forEach((a) => a.setAttribute("tabindex", "-1"));
    inner.appendChild(clone);
  });
});
