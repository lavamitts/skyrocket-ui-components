(function () {
  const { registerBlockType } = wp.blocks;
  const { useBlockProps, useInnerBlocksProps } = wp.blockEditor;
  const { createElement: el } = wp.element;

  registerBlockType("skyrocket/ticker-tape", {
    save({ attributes }) {
      const { speed, direction, pauseOnHover, gap } = attributes;

      const blockProps = useBlockProps.save({
        className: `swu-ticker ${pauseOnHover ? "is-pausable" : ""}`,
        style: {
          "--swu-ticker-duration": `${speed}s`,
          "--swu-ticker-direction": direction === "right" ? "reverse" : "normal",
          "--swu-ticker-gap": `${gap}px`,
        },
        role: "region",
        "aria-label": "Ticker Tape",
      });

      const innerBlocksProps = useInnerBlocksProps.save({
        className: "swu-ticker__track",
      });

      return el("div", blockProps, el("div", { className: "swu-ticker__inner" }, el("div", innerBlocksProps)));
    },
  });
})();
