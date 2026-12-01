/**
 * Feature Card frontend behavior:
 * 1. Calculates responsive anticlockwise SVG keylines relative to the card box size.
 * 2. Reveals cards smoothly as they enter the viewport via IntersectionObserver.
 */
document.addEventListener("DOMContentLoaded", () => {
  const INSET_RATIO = 20 / 360;
  const MIN_INSET = 10;
  const MAX_INSET = 48;

  function syncCardKeylines(card) {
    const box = card.querySelector(".sr-card__box") || card;
    const svg = box.querySelector(".sr-card__keylines");
    const lines = svg ? svg.querySelectorAll(".sr-card__keyline") : [];
    if (!svg || lines.length < 4) return;

    const boxRect = box.getBoundingClientRect();
    const img = box.querySelector(".sr-card__bg");
    const imgRect = img ? img.getBoundingClientRect() : boxRect;

    const width = Math.round(boxRect.width);
    const height = Math.round(boxRect.height);
    if (width <= 0 || height <= 0) return;

    const refWidth = imgRect.width > 0 ? imgRect.width : width;
    const refHeight = imgRect.height > 0 ? imgRect.height : height;
    const shortestSide = Math.min(refWidth, refHeight);

    const rawInset = Math.round(shortestSide * INSET_RATIO);
    const clampedInset = Math.max(MIN_INSET, Math.min(MAX_INSET, rawInset));
    const inset = Math.min(clampedInset, Math.floor(Math.min(width, height) / 4));

    card.style.setProperty("--sr-inset", `${inset}px`);
    box.style.setProperty("--sr-inset", `${inset}px`);

    const left = inset;
    const right = Math.max(left, width - inset);
    const top = inset;
    const bottom = Math.max(top, height - inset);

    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

    const segments = [
      { x1: left, y1: top, x2: left, y2: bottom },
      { x1: left, y1: bottom, x2: right, y2: bottom },
      { x1: right, y1: bottom, x2: right, y2: top },
      { x1: right, y1: top, x2: left, y2: top },
    ];

    lines.forEach((line, index) => {
      const seg = segments[index];
      const length = Math.round(Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1));

      line.setAttribute("x1", seg.x1);
      line.setAttribute("y1", seg.y1);
      line.setAttribute("x2", seg.x2);
      line.setAttribute("y2", seg.y2);
      line.style.setProperty("--sr-line-length", `${length}`);
    });
  }

  document.querySelectorAll(".sr-card .sr-card__bg").forEach((img) => {
    img.addEventListener("load", () => {
      const card = img.closest(".sr-card");
      if (card) syncCardKeylines(card);
    });
  });

  if ("ResizeObserver" in window) {
    const resizeObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        const card = entry.target.closest(".sr-card") || entry.target;
        syncCardKeylines(card);
      });
    });

    document.querySelectorAll(".sr-card").forEach((card) => {
      syncCardKeylines(card);
      resizeObserver.observe(card.querySelector(".sr-card__box") || card);
    });
  } else {
    document.querySelectorAll(".sr-card").forEach(syncCardKeylines);
    window.addEventListener("resize", () => {
      document.querySelectorAll(".sr-card").forEach(syncCardKeylines);
    });
  }

  const revealEls = document.querySelectorAll(".sr-reveal");
  if ("IntersectionObserver" in window && revealEls.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      },
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
});
