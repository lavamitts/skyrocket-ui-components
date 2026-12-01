(function () {
  const { registerBlockType } = wp.blocks;
  const { useBlockProps, RichText } = wp.blockEditor;
  const { createElement: el } = wp.element;
  const { __ } = wp.i18n;

  registerBlockType("skyrocket/ticker-item", {
    edit({ attributes, setAttributes }) {
      const { content } = attributes;
      const blockProps = useBlockProps({ className: "swu-ticker__item-wrapper" });

      return el(
        "div",
        blockProps,
        el(RichText, {
          tagName: "div",
          className: "swu-ticker__item",
          value: content,
          onChange: (val) => setAttributes({ content: val }),
          placeholder: __("Enter ticker text or add a link...", "skyrocket-wordpress-utilities"),
          allowedFormats: ["core/bold", "core/italic", "core/link", "core/strikethrough", "core/text-color"],
        }),
      );
    },
  });
})();
