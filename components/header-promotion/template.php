<?php
/**
 * Header Promotion block template.
 *
 * @var array $attributes Block attributes.
 */

if (!defined('ABSPATH')) {
    exit;
}

$eyebrow = isset($attributes['eyebrow']) ? trim((string) $attributes['eyebrow']) : '';
$message = isset($attributes['message']) ? trim((string) $attributes['message']) : '';
$promo_code = isset($attributes['promoCode']) ? trim((string) $attributes['promoCode']) : '';
$cta_label = isset($attributes['ctaLabel']) ? trim((string) $attributes['ctaLabel']) : '';
$cta_url = isset($attributes['ctaUrl']) ? esc_url((string) $attributes['ctaUrl']) : '';
$cta_target = (isset($attributes['ctaTarget']) && $attributes['ctaTarget'] === '_blank') ? '_blank' : '_self';
$dismissible = !empty($attributes['dismissible']);
$bar_id = 'skyrocket-promo-' . substr(md5($eyebrow . $message . $promo_code . $cta_url), 0, 8);

if ($message === '') {
    return;
}

$wrapper_attributes = get_block_wrapper_attributes(
    array(
        'class' => 'skyrocket-header-promo',
        'id' => $bar_id,
    )
);
?>
<div <?php echo $wrapper_attributes; ?> role="region" aria-label="<?php esc_attr_e('Special offer', 'skyrocket-ui-components'); ?>">
    <div class="skyrocket-header-promo__inner">
        <?php if ($eyebrow !== ''): ?>
            <span class="skyrocket-header-promo__diamond" aria-hidden="true">&#10022;</span>
            <span class="skyrocket-header-promo__eyebrow"><?php echo esc_html($eyebrow); ?></span>
        <?php endif; ?>

        <span class="skyrocket-header-promo__diamond" aria-hidden="true">&#10022;</span>
        <span class="skyrocket-header-promo__message"><?php echo wp_kses_post($message); ?></span>

        <?php if ($promo_code !== ''): ?>
            <span class="skyrocket-header-promo__code">
                <?php esc_html_e('Code:', 'skyrocket-ui-components'); ?>
                <strong><?php echo esc_html($promo_code); ?></strong>
            </span>
        <?php endif; ?>

        <?php if ($cta_label !== '' && $cta_url !== ''): ?>
            <a
                class="skyrocket-header-promo__link"
                href="<?php echo $cta_url; ?>"
                <?php if ($cta_target === '_blank'): ?>
                    target="_blank"
                    rel="noopener noreferrer"
                <?php endif; ?>>
                <?php echo esc_html($cta_label); ?> <span aria-hidden="true">&rarr;</span>
            </a>
        <?php endif; ?>

        <span class="skyrocket-header-promo__diamond" aria-hidden="true">&#10022;</span>

        <?php if ($dismissible): ?>
            <button
                type="button"
                class="skyrocket-header-promo__close"
                aria-label="<?php esc_attr_e('Dismiss promotion', 'skyrocket-ui-components'); ?>"
                data-promo-dismiss="<?php echo esc_attr($bar_id); ?>">
                &times;
            </button>
        <?php endif; ?>
    </div>
</div>