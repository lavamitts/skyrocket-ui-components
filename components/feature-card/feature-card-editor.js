(function (wp) {
  const { registerBlockType } = wp.blocks;
  const { createElement: el, Fragment, useEffect, useRef } = wp.element;
  const { useBlockProps, InspectorControls, MediaUpload, MediaUploadCheck, RichText } = wp.blockEditor;
  const { PanelBody, TextControl, SelectControl, Button } = wp.components;

  const INSET_RATIO = 20 / 360;
  const MIN_INSET = 10;
  const MAX_INSET = 48;
  const STYLE_ID = "skyrocket-feature-card-editor-css";

  const currentScriptSrc =
    (document.currentScript && document.currentScript.src) ||
    Array.from(document.querySelectorAll("script[src]"))
      .map((s) => s.src)
      .find((src) => src.includes("feature-card-editor")) ||
    "";

  const cssUrl = currentScriptSrc
    ? currentScriptSrc.replace(/feature-card-editor(?:_2)?(?:\.min)?\.js(\?.*)?$/, "feature-card.css$1")
    : "";

  function ensureStylesheetInDoc(doc) {
    if (!cssUrl || !doc || !doc.head) return;
    if (doc.getElementById(STYLE_ID)) return;

    const link = doc.createElement("link");
    link.id = STYLE_ID;
    link.rel = "stylesheet";
    link.type = "text/css";
    link.href = cssUrl;
    doc.head.appendChild(link);
  }

  function ensureAdminStyles() {
    ensureStylesheetInDoc(document);

    const iframes = document.querySelectorAll('iframe[name="editor-canvas"], .editor-canvas__iframe');
    iframes.forEach((iframe) => {
      try {
        if (iframe.contentDocument) {
          ensureStylesheetInDoc(iframe.contentDocument);
        }
      } catch (e) {
        // Ignore cross-origin frame access errors if any
      }
    });
  }

  ensureAdminStyles();

  if (typeof MutationObserver !== "undefined") {
    const observer = new MutationObserver(() => {
      ensureAdminStyles();
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  }

  function syncEditorKeylines(boxEl) {
    if (!boxEl) return;
    const svg = boxEl.querySelector(".sr-card__keylines");
    const lines = svg ? svg.querySelectorAll(".sr-card__keyline") : [];
    if (!svg || lines.length < 4) return;

    const rect = boxEl.getBoundingClientRect();
    const img = boxEl.querySelector(".sr-card__bg");
    const imgRect = img ? img.getBoundingClientRect() : rect;

    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    if (width <= 0 || height <= 0) return;

    const refWidth = imgRect.width > 0 ? imgRect.width : width;
    const refHeight = imgRect.height > 0 ? imgRect.height : height;
    const shortestSide = Math.min(refWidth, refHeight);

    const rawInset = Math.round(shortestSide * INSET_RATIO);
    const clampedInset = Math.max(MIN_INSET, Math.min(MAX_INSET, rawInset));
    const inset = Math.min(clampedInset, Math.floor(Math.min(width, height) / 4));

    boxEl.style.setProperty("--sr-inset", `${inset}px`);
    const cardEl = boxEl.closest(".sr-card");
    if (cardEl) {
      cardEl.style.setProperty("--sr-inset", `${inset}px`);
    }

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

  registerBlockType("skyrocket/feature-card", {
    title: "Feature Card",
    icon: "format-image",
    category: "widgets",
    attributes: {
      imageId: { type: "number", default: 0 },
      imageUrl: { type: "string", default: "" },
      imageAlt: { type: "string", default: "" },
      title: { type: "string", default: "Aesthetic treatments" },
      description: { type: "string", default: "" },
      linkUrl: { type: "string", default: "" },
      linkTarget: { type: "string", default: "_self" },
      titlePosition: { type: "string", default: "center" },
    },

    edit: function (props) {
      const { attributes, setAttributes } = props;
      const { imageId, imageUrl, imageAlt, title, description, linkUrl, linkTarget, titlePosition } = attributes;

      const boxRef = useRef(null);
      const blockProps = useBlockProps({
        className: "sr-card sr-reveal is-visible",
      });

      useEffect(() => {
        ensureAdminStyles();
        const node = boxRef.current;
        if (!node) return;

        syncEditorKeylines(node);

        if (typeof ResizeObserver !== "undefined") {
          const ro = new ResizeObserver(() => syncEditorKeylines(node));
          ro.observe(node);
          return () => ro.disconnect();
        }
      }, [imageUrl, titlePosition, title]);

      const onSelectMedia = (media) => {
        if (!media || !media.url) return;
        setAttributes({
          imageId: media.id || 0,
          imageUrl: media.url,
          imageAlt: media.alt || "",
        });
      };

      const onRemoveMedia = () => {
        setAttributes({
          imageId: 0,
          imageUrl: "",
          imageAlt: "",
        });
      };

      return el(
        Fragment,
        null,
        el(
          InspectorControls,
          null,
          el(
            PanelBody,
            { title: "Card Image", initialOpen: true },
            el(
              MediaUploadCheck,
              null,
              el(MediaUpload, {
                onSelect: onSelectMedia,
                allowedTypes: ["image"],
                value: imageId,
                render: ({ open }) =>
                  el(
                    "div",
                    { style: { display: "flex", gap: "8px", flexWrap: "wrap" } },
                    el(Button, { variant: "primary", onClick: open }, imageUrl ? "Replace Image" : "Select Image"),
                    imageUrl
                      ? el(
                          Button,
                          {
                            variant: "secondary",
                            isDestructive: true,
                            onClick: onRemoveMedia,
                          },
                          "Remove",
                        )
                      : null,
                  ),
              }),
            ),
          ),
          el(
            PanelBody,
            { title: "Heading & Link", initialOpen: true },
            el(TextControl, {
              label: "Heading (H2) Text",
              value: title,
              placeholder: "Enter card title...",
              onChange: (value) => setAttributes({ title: value }),
            }),
            el(SelectControl, {
              label: "Heading Vertical Position",
              value: titlePosition,
              options: [
                { label: "Top (20% down)", value: "top" },
                { label: "Center (50% down)", value: "center" },
                { label: "Bottom (75% down)", value: "bottom" },
              ],
              onChange: (value) => setAttributes({ titlePosition: value }),
            }),
            el(TextControl, {
              label: "Link URL",
              type: "url",
              value: linkUrl,
              placeholder: "https://example.com",
              onChange: (value) => setAttributes({ linkUrl: value }),
            }),
            el(SelectControl, {
              label: "Link Target",
              value: linkTarget,
              options: [
                { label: "Same tab (_self)", value: "_self" },
                { label: "New tab (_blank)", value: "_blank" },
              ],
              onChange: (value) => setAttributes({ linkTarget: value }),
            }),
          ),
        ),
        el(
          "div",
          blockProps,
          el(
            "div",
            { ref: boxRef, className: "sr-card__box" },
            el(
              "a",
              {
                className: "sr-card__link",
                href: linkUrl || "#card-preview",
                onClick: (e) => e.preventDefault(),
              },
              imageUrl
                ? el("img", {
                    src: imageUrl,
                    alt: imageAlt,
                    className: "sr-card__bg",
                  })
                : null,
              el("div", {
                className: "sr-card__overlay",
                "aria-hidden": "true",
              }),
              el(
                "div",
                {
                  className: `sr-card__copy sr-card__copy--${titlePosition}`,
                },
                el("h2", { className: "sr-card__title" }, title),
              ),
              el(
                "svg",
                {
                  className: "sr-card__keylines",
                  preserveAspectRatio: "none",
                  "aria-hidden": "true",
                },
                el("line", { className: "sr-card__keyline" }),
                el("line", { className: "sr-card__keyline" }),
                el("line", { className: "sr-card__keyline" }),
                el("line", { className: "sr-card__keyline" }),
              ),
            ),
          ),
          el(RichText, {
            tagName: "p",
            className: "sr-card__description",
            allowedFormats: ["core/bold", "core/italic", "core/link"],
            value: description,
            placeholder: "Add explanatory copy (around 30–40 words) with optional links...",
            onChange: (value) => setAttributes({ description: value }),
          }),
        ),
      );
    },

    save: function () {
      return null;
    },
  });
})(window.wp);
