(function () {
  const { registerBlockType } = wp.blocks;
  const { createElement: el, Fragment } = wp.element;
  const { __ } = wp.i18n;
  const { useBlockProps, useInnerBlocksProps, InspectorControls } = wp.blockEditor;
  const { PanelBody, RangeControl, SelectControl, ToggleControl } = wp.components;

  const ALLOWED_BLOCKS = ["skyrocket/ticker-item"];
  const TEMPLATE = [
    ["skyrocket/ticker-item", { content: "First ticker item..." }],
    ["skyrocket/ticker-item", { content: "Second ticker item..." }],
  ];

  registerBlockType("skyrocket/ticker-tape", {
    edit({ attributes, setAttributes }) {
      const { speed, direction, pauseOnHover, gap } = attributes;

      const blockProps = useBlockProps({
        className: "swu-ticker-editor",
        style: {
          "--swu-ticker-gap": `${gap}px`,
        },
      });

      const innerBlocksProps = useInnerBlocksProps(
        { className: "swu-ticker-editor__list" },
        {
          allowedBlocks: ALLOWED_BLOCKS,
          template: TEMPLATE,
          orientation: "horizontal",
        },
      );

      return el(
        Fragment,
        null,
        el(
          InspectorControls,
          null,
          el(
            PanelBody,
            {
              title: __("Ticker Settings", "skyrocket-wordpress-utilities"),
              initialOpen: true,
            },
            el(RangeControl, {
              label: __("Cycle Duration (seconds)", "skyrocket-wordpress-utilities"),
              help: __("Higher number = slower scroll speed.", "skyrocket-wordpress-utilities"),
              value: speed,
              onChange: (val) => setAttributes({ speed: val }),
              min: 5,
              max: 120,
            }),
            el(SelectControl, {
              label: __("Scroll Direction", "skyrocket-wordpress-utilities"),
              value: direction,
              options: [
                {
                  label: __("Right to Left (Default)", "skyrocket-wordpress-utilities"),
                  value: "left",
                },
                {
                  label: __("Left to Right", "skyrocket-wordpress-utilities"),
                  value: "right",
                },
              ],
              onChange: (val) => setAttributes({ direction: val }),
            }),
            el(RangeControl, {
              label: __("Gap Between Items (px)", "skyrocket-wordpress-utilities"),
              value: gap,
              onChange: (val) => setAttributes({ gap: val }),
              min: 16,
              max: 160,
              step: 4,
            }),
            el(ToggleControl, {
              label: __("Pause on Hover", "skyrocket-wordpress-utilities"),
              checked: pauseOnHover,
              onChange: (val) => setAttributes({ pauseOnHover: val }),
            }),
          ),
        ),
        el(
          "div",
          blockProps,
          el(
            "div",
            { className: "swu-ticker-editor__badge" },
            `${__("Ticker Tape", "skyrocket-wordpress-utilities")} • ${speed}s • ${direction === "left" ? "←" : "→"}`,
          ),
          el("div", innerBlocksProps),
        ),
      );
    },
  });
})();
