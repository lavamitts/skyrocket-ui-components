(function (blocks, element, blockEditor, components, i18n) {
    'use strict';

    const el = element.createElement;
    const __ = i18n.__;
    const { RichText, InspectorControls, useBlockProps } = blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = components;

    blocks.registerBlockType('skyrocket/header-promotion', {
        apiVersion: 3,
        title: __('Header Promotion', 'skyrocket-ui-components'),
        category: 'widgets',
        icon: 'tag',
        description: __('Slim top-bar promotional strip for weekly offers and announcements.', 'skyrocket-ui-components'),
        attributes: {
            eyebrow: {
                type: 'string',
                default: 'This week only',
            },
            message: {
                type: 'string',
                default: '30% off all massages',
            },
            promoCode: {
                type: 'string',
                default: 'RELAX30',
            },
            ctaLabel: {
                type: 'string',
                default: 'Book now',
            },
            ctaUrl: {
                type: 'string',
                default: '',
            },
            ctaTarget: {
                type: 'string',
                default: '_self',
            },
            dismissible: {
                type: 'boolean',
                default: false,
            },
        },
        supports: {
            align: ['full'],
            color: {
                background: true,
                text: true,
            },
            spacing: {
                margin: true,
            },
        },

        edit: function (props) {
            const { attributes, setAttributes } = props;
            const blockProps = useBlockProps({
                className: 'skyrocket-header-promo',
            });

            return el(
                element.Fragment,
                null,
                el(
                    InspectorControls,
                    null,
                    el(
                        PanelBody,
                        { title: __('Promotion details', 'skyrocket-ui-components'), initialOpen: true },
                        el(TextControl, {
                            label: __('Promo code', 'skyrocket-ui-components'),
                            value: attributes.promoCode,
                            onChange: function (val) {
                                setAttributes({ promoCode: val });
                            },
                            help: __('Leave blank to hide the code badge.', 'skyrocket-ui-components'),
                        }),
                        el(TextControl, {
                            label: __('Link label', 'skyrocket-ui-components'),
                            value: attributes.ctaLabel,
                            onChange: function (val) {
                                setAttributes({ ctaLabel: val });
                            },
                        }),
                        el(TextControl, {
                            label: __('Link URL', 'skyrocket-ui-components'),
                            type: 'url',
                            value: attributes.ctaUrl,
                            onChange: function (val) {
                                setAttributes({ ctaUrl: val });
                            },
                        }),
                        el(SelectControl, {
                            label: __('Open link in', 'skyrocket-ui-components'),
                            value: attributes.ctaTarget,
                            options: [
                                { label: __('Same tab', 'skyrocket-ui-components'), value: '_self' },
                                { label: __('New tab', 'skyrocket-ui-components'), value: '_blank' },
                            ],
                            onChange: function (val) {
                                setAttributes({ ctaTarget: val });
                            },
                        }),
                        el(ToggleControl, {
                            label: __('Allow visitors to dismiss', 'skyrocket-ui-components'),
                            checked: !!attributes.dismissible,
                            onChange: function (val) {
                                setAttributes({ dismissible: val });
                            },
                        })
                    )
                ),
                el(
                    'div',
                    blockProps,
                    el(
                        'div',
                        { className: 'skyrocket-header-promo__inner' },
                        el('span', { className: 'skyrocket-header-promo__diamond', 'aria-hidden': 'true' }, '✦'),
                        el(RichText, {
                            tagName: 'span',
                            className: 'skyrocket-header-promo__eyebrow',
                            value: attributes.eyebrow,
                            onChange: function (val) {
                                setAttributes({ eyebrow: val });
                            },
                            placeholder: __('Label (optional)', 'skyrocket-ui-components'),
                            allowedFormats: [],
                        }),
                        el('span', { className: 'skyrocket-header-promo__diamond', 'aria-hidden': 'true' }, '✦'),
                        el(RichText, {
                            tagName: 'span',
                            className: 'skyrocket-header-promo__message',
                            value: attributes.message,
                            onChange: function (val) {
                                setAttributes({ message: val });
                            },
                            placeholder: __('Enter promotion message...', 'skyrocket-ui-components'),
                            allowedFormats: ['core/bold', 'core/italic'],
                        }),
                        attributes.promoCode
                            ? el(
                                'span',
                                { className: 'skyrocket-header-promo__code' },
                                __('Code:', 'skyrocket-ui-components') + ' ',
                                el('strong', null, attributes.promoCode)
                            )
                            : null,
                        attributes.ctaLabel
                            ? el(
                                'span',
                                { className: 'skyrocket-header-promo__link' },
                                attributes.ctaLabel + ' →'
                            )
                            : null,
                        el('span', { className: 'skyrocket-header-promo__diamond', 'aria-hidden': 'true' }, '✦')
                    )
                )
            );
        },

        save: function () {
            // Rendered server-side via template.php.
            return null;
        },
    });
})(
    window.wp.blocks,
    window.wp.element,
    window.wp.blockEditor,
    window.wp.components,
    window.wp.i18n
);
