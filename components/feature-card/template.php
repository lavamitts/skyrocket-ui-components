<?php
/**
 * Feature Card component template.
 *
 * @var array $attributes Block attributes.
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!function_exists('skyrocket_ensure_feature_card_style')) {
    function skyrocket_ensure_feature_card_style(): void
    {
        $handle = 'skyrocket-feature-card';
        if (wp_style_is($handle, 'enqueued') || wp_style_is($handle, 'done')) {
            return;
        }

        $css_path = __DIR__ . '/feature-card.css';
        if (!file_exists($css_path)) {
            return;
        }

        $content_dir = wp_normalize_path(WP_CONTENT_DIR);
        $norm_path = wp_normalize_path($css_path);
        if (0 !== strpos($norm_path, $content_dir)) {
            return;
        }

        $rel_path = ltrim(substr($norm_path, strlen($content_dir)), '/');
        $css_url = content_url($rel_path);
        $ver = (string) filemtime($css_path);

        if (!wp_style_is($handle, 'registered')) {
            wp_register_style($handle, $css_url, array(), $ver);
        }
        wp_enqueue_style($handle);
    }
}

skyrocket_ensure_feature_card_style();

$image_id = isset($attributes['imageId']) ? absint($attributes['imageId']) : 0;
$image_url = isset($attributes['imageUrl']) ? esc_url($attributes['imageUrl']) : '';
$image_alt = isset($attributes['imageAlt']) ? esc_attr($attributes['imageAlt']) : '';
$title = isset($attributes['title']) ? wp_kses_post($attributes['title']) : '';
$description = isset($attributes['description']) ? wp_kses_post($attributes['description']) : '';
$link_url = isset($attributes['linkUrl']) ? esc_url($attributes['linkUrl']) : '';
$link_target = (isset($attributes['linkTarget']) && '_blank' === $attributes['linkTarget']) ? '_blank' : '_self';
$title_position = isset($attributes['titlePosition']) ? sanitize_key($attributes['titlePosition']) : 'center';

if (!in_array($title_position, array('top', 'center', 'bottom'), true)) {
    $title_position = 'center';
}

if ($image_id > 0) {
    $resolved_url = wp_get_attachment_image_url($image_id, 'large');
    if ($resolved_url) {
        $image_url = esc_url($resolved_url);
    }
    $meta_alt = get_post_meta($image_id, '_wp_attachment_image_alt', true);
    if ('' !== $meta_alt) {
        $image_alt = esc_attr($meta_alt);
    }
}

$wrapper_attributes = get_block_wrapper_attributes(
    array(
        'class' => 'sr-card sr-reveal',
    )
);

$rel_attr = ('_blank' === $link_target) ? ' rel="noopener noreferrer"' : '';
$href_attr = ('' !== $link_url) ? ' href="' . $link_url . '"' : '';
?>
<div <?php echo $wrapper_attributes; ?>>
    <div class="sr-card__box">
        <a class="sr-card__link" <?php echo $href_attr; ?> target="<?php echo esc_attr($link_target); ?>" <?php echo $rel_attr; ?>>
            <?php if ('' !== $image_url): ?>
                <img src="<?php echo $image_url; ?>" alt="<?php echo $image_alt; ?>" class="sr-card__bg" />
            <?php endif; ?>
            <div class="sr-card__overlay" aria-hidden="true"></div>
            <div class="sr-card__copy sr-card__copy--<?php echo esc_attr($title_position); ?>">
                <h2 class="sr-card__title"><?php echo $title; ?></h2>
            </div>
            <svg class="sr-card__keylines" aria-hidden="true">
                <line class="sr-card__keyline" />
                <line class="sr-card__keyline" />
                <line class="sr-card__keyline" />
                <line class="sr-card__keyline" />
            </svg>
        </a>
    </div>
    <?php if ('' !== trim(wp_strip_all_tags($description))): ?>
        <p class="sr-card__description"><?php echo $description; ?></p>
    <?php endif; ?>
</div>