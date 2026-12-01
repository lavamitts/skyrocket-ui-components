(function () {
  const { registerBlockType } = wp.blocks;
  const { createElement: el, Fragment } = wp.element;
  const { __ } = wp.i18n;
  const { useBlockProps, useInnerBlocksProps, InspectorControls, RichText } = wp.blockEditor;
  const { PanelBody, RangeControl, SelectControl, ToggleControl } = wp.components;

  const ALLOWED_BLOCKS = ["skyrocket/ticker-item"];
  const TEMPLATE = [
    ["skyrocket/ticker-item", { content: "First ticker item..." }],
    ["skyrocket/ticker-item", { content: "Second ticker item..." }],
  ];

  // 1. Register Child Block: skyrocket/ticker-item
  registerBlockType("skyrocket/ticker-item", {
    apiVersion: 3,
    title: __("Ticker Item", "skyrocket-ui-components"),
    category: "widgets",
    parent: ["skyrocket/ticker-tape"],
    icon: "minus",
    supports: {
      reusable: false,
      html: false,
    },
    attributes: {
      content: {
        type: "string",
        source: "html",
        selector: ".skyrocket-ticker__item",
        default: "",
      },
    },
    edit({ attributes, setAttributes }) {
      const { content } = attributes;
      const blockProps = useBlockProps({ className: "skyrocket-ticker__item-wrapper" });

      return el(
        "div",
        blockProps,
        el(RichText, {
          tagName: "div",
          className: "skyrocket-ticker__item",
          value: content,
          onChange: (val) => setAttributes({ content: val }),
          placeholder: __("Enter text or add a link...", "skyrocket-ui-components"),
          allowedFormats: ["core/bold", "core/italic", "core/link", "core/strikethrough", "core/text-color"],
        }),
      );
    },
    save({ attributes }) {
      const blockProps = useBlockProps.save({
        className: "skyrocket-ticker__item",
      });

      return el(RichText.Content, {
        ...blockProps,
        tagName: "div",
        value: attributes.content,
      });
    },
  });

  // 2. Register Parent Block: skyrocket/ticker-tape
  registerBlockType("skyrocket/ticker-tape", {
    apiVersion: 3,
    edit({ attributes, setAttributes }) {
      const { speed, direction, pauseOnHover, gap } = attributes;

      const blockProps = useBlockProps({
        className: "skyrocket-ticker-editor",
        style: {
          "--skyrocket-ticker-gap": `${gap}px`,
        },
      });

      const innerBlocksProps = useInnerBlocksProps(
        { className: "skyrocket-ticker-editor__list" },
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
              title: __("Ticker Settings", "skyrocket-ui-components"),
              initialOpen: true,
            },
            el(RangeControl, {
              label: __("Cycle Duration (seconds)", "skyrocket-ui-components"),
              help: __("Higher number = slower rotation speed.", "skyrocket-ui-components"),
              value: speed,
              onChange: (val) => setAttributes({ speed: val }),
              min: 5,
              max: 120,
            }),
            el(SelectControl, {
              label: __("Rotation Direction", "skyrocket-ui-components"),
              value: direction,
              options: [
                {
                  label: __("Right to Left (Default)", "skyrocket-ui-components"),
                  value: "left",
                },
                {
                  label: __("Left to Right", "skyrocket-ui-components"),
                  value: "right",
                },
              ],
              onChange: (val) => setAttributes({ direction: val }),
            }),
            el(RangeControl, {
              label: __("Item Spacing (px)", "skyrocket-ui-components"),
              value: gap,
              onChange: (val) => setAttributes({ gap: val }),
              min: 16,
              max: 160,
              step: 4,
            }),
            el(ToggleControl, {
              label: __("Pause on Hover", "skyrocket-ui-components"),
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
            { className: "skyrocket-ticker-editor__badge" },
            `${__("Ticker Tape", "skyrocket-ui-components")} • ${speed}s • ${direction === "left" ? "←" : "→"}`,
          ),
          el("div", innerBlocksProps),
        ),
      );
    },

    save({ attributes }) {
      const { speed, direction, pauseOnHover, gap } = attributes;

      const blockProps = useBlockProps.save({
        className: `skyrocket-ticker ${pauseOnHover ? "is-pausable" : ""}`,
        style: {
          "--skyrocket-ticker-duration": `${speed}s`,
          "--skyrocket-ticker-direction": direction === "right" ? "reverse" : "normal",
          "--skyrocket-ticker-gap": `${gap}px`,
        },
        role: "region",
        "aria-label": "Ticker Tape",
      });

      const innerBlocksProps = useInnerBlocksProps.save({
        className: "skyrocket-ticker__track",
      });

      return el("div", blockProps, el("div", { className: "skyrocket-ticker__inner" }, el("div", innerBlocksProps)));
    },
  });
})();
