(function () {
  const { registerBlockType } = wp.blocks;
  const { useBlockProps, RichText } = wp.blockEditor;
  const { createElement: el } = wp.element;

  registerBlockType("skyrocket/ticker-item", {
    save({ attributes }) {
      const blockProps = useBlockProps.save({
        className: "swu-ticker__item",
      });

      return el(RichText.Content, {
        ...blockProps,
        tagName: "div",
        value: attributes.content,
      });
    },
  });
})();
