<?php
/**
 * Plugin Name: Skyrocket UI Components
 * Description: Namespaced custom UI components with WYSIWYG block editing for WordPress.
 * Version: 1.0.0
 * Author: Skyrocket
 * Text Domain: skyrocket-ui-components
 */

if (!defined('ABSPATH')) {
    exit;
}

define('SKYROCKET_UI_VERSION', '1.0.0');
define('SKYROCKET_UI_PATH', plugin_dir_path(__FILE__));
define('SKYROCKET_UI_URL', plugin_dir_url(__FILE__));

/**
 * Register Skyrocket UI blocks and assets.
 */
function skyrocket_ui_register_blocks()
{
    skyrocket_ui_register_feature_card();
    skyrocket_ui_register_ticker_tape();

    if (is_admin()) {
        add_action('admin_enqueue_scripts', 'skyrocket_ui_enqueue_media');
    }
}
add_action('init', 'skyrocket_ui_register_blocks');

/**
 * Register the Feature Card component block and assets.
 */
function skyrocket_ui_register_feature_card()
{
    $base_url = SKYROCKET_UI_URL . 'components/feature-card/';

    wp_register_style(
        'skyrocket-feature-card-style',
        $base_url . 'feature-card.css',
        array(),
        SKYROCKET_UI_VERSION
    );

    wp_register_script(
        'skyrocket-feature-card-view',
        $base_url . 'feature-card.js',
        array(),
        SKYROCKET_UI_VERSION,
        true
    );

    wp_register_script(
        'skyrocket-feature-card-editor',
        $base_url . 'feature-card-editor.js',
        array(
            'wp-blocks',
            'wp-element',
            'wp-block-editor',
            'wp-components',
        ),
        SKYROCKET_UI_VERSION,
        true
    );

    register_block_type(
        'skyrocket/feature-card',
        array(
            'api_version' => 3,
            'style' => 'skyrocket-feature-card-style',
            'editor_style' => 'skyrocket-feature-card-style',
            'script' => 'skyrocket-feature-card-view',
            'editor_script' => 'skyrocket-feature-card-editor',
            'attributes' => array(
                'imageId' => array(
                    'type' => 'number',
                    'default' => 0,
                ),
                'imageUrl' => array(
                    'type' => 'string',
                    'default' => '',
                ),
                'imageAlt' => array(
                    'type' => 'string',
                    'default' => '',
                ),
                'title' => array(
                    'type' => 'string',
                    'default' => 'Aesthetic treatments',
                ),
                'linkUrl' => array(
                    'type' => 'string',
                    'default' => '',
                ),
                'linkTarget' => array(
                    'type' => 'string',
                    'default' => '_self',
                ),
                'titlePosition' => array(
                    'type' => 'string',
                    'default' => 'center',
                ),
            ),
            'render_callback' => 'skyrocket_ui_render_feature_card',
        )
    );
}

/**
 * Register the Ticker Tape parent and item blocks and assets.
 */
function skyrocket_ui_register_ticker_tape()
{
    $base_url = SKYROCKET_UI_URL . 'components/ticker-tape/';
    $editor_deps = array(
        'wp-blocks',
        'wp-element',
        'wp-i18n',
        'wp-block-editor',
        'wp-components',
    );

    wp_register_style(
        'skyrocket-ticker-tape-style',
        $base_url . 'ticker-tape.css',
        array(),
        SKYROCKET_UI_VERSION
    );

    wp_register_style(
        'skyrocket-ticker-tape-editor-style',
        $base_url . 'ticker-tape-editor.css',
        array('skyrocket-ticker-tape-style'),
        SKYROCKET_UI_VERSION
    );

    wp_register_script(
        'skyrocket-ticker-tape-view',
        $base_url . 'ticker-tape.js',
        array(),
        SKYROCKET_UI_VERSION,
        true
    );

    wp_register_script(
        'skyrocket-ticker-tape-editor',
        $base_url . 'ticker-tape-editor.js',
        $editor_deps,
        SKYROCKET_UI_VERSION,
        true
    );

    register_block_type(
        'skyrocket/ticker-tape',
        array(
            'api_version' => 3,
            'title' => __('Ticker Tape', 'skyrocket-ui-components'),
            'category' => 'widgets',
            'icon' => 'megaphone',
            'description' => __('Rotating ticker tape for text items and optional links.', 'skyrocket-ui-components'),
            'textdomain' => 'skyrocket-ui-components',
            'supports' => array(
                'align' => array('wide', 'full'),
                'color' => array(
                    'background' => true,
                    'text' => true,
                    'link' => true,
                ),
                'spacing' => array(
                    'padding' => true,
                    'margin' => true,
                ),
            ),
            'attributes' => array(
                'speed' => array(
                    'type' => 'number',
                    'default' => 30,
                ),
                'direction' => array(
                    'type' => 'string',
                    'default' => 'left',
                ),
                'pauseOnHover' => array(
                    'type' => 'boolean',
                    'default' => true,
                ),
                'gap' => array(
                    'type' => 'number',
                    'default' => 48,
                ),
            ),
            'style' => 'skyrocket-ticker-tape-style',
            'editor_style' => 'skyrocket-ticker-tape-editor-style',
            'script' => 'skyrocket-ticker-tape-view',
            'editor_script' => 'skyrocket-ticker-tape-editor',
        )
    );

    register_block_type(
        'skyrocket/ticker-item',
        array(
            'api_version' => 3,
            'title' => __('Ticker Item', 'skyrocket-ui-components'),
            'category' => 'widgets',
            'parent' => array('skyrocket/ticker-tape'),
            'icon' => 'minus',
            'description' => __('A single text or linked item inside Ticker Tape.', 'skyrocket-ui-components'),
            'textdomain' => 'skyrocket-ui-components',
            'supports' => array(
                'reusable' => false,
                'html' => false,
            ),
            'attributes' => array(
                'content' => array(
                    'type' => 'string',
                    'source' => 'html',
                    'selector' => '.skyrocket-ticker__item',
                    'default' => '',
                ),
            ),
            'editor_script' => 'skyrocket-ticker-tape-editor',
        )
    );
}

/**
 * Ensure the WordPress media modal is available in the block editor.
 */
function skyrocket_ui_enqueue_media($hook)
{
    if (in_array($hook, array('post.php', 'post-new.php', 'site-editor.php'), true)) {
        wp_enqueue_media();
    }
}

/**
 * Render the feature card from its component template.
 *
 * @param array $attributes Block attributes.
 * @return string
 */
function skyrocket_ui_render_feature_card($attributes)
{
    $template_path = SKYROCKET_UI_PATH . 'components/feature-card/template.php';

    if (!file_exists($template_path)) {
        return '';
    }

    ob_start();
    include $template_path;
    return ob_get_clean();
}