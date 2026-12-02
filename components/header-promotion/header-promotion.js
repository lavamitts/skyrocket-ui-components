(function () {
    'use strict';

    const STORAGE_PREFIX = 'skyrocket_promo_dismissed_';

    function initHeaderPromotions() {
        const bars = document.querySelectorAll('.skyrocket-header-promo[id]');

        bars.forEach((bar) => {
            const id = bar.id;
            if (!id) {
                return;
            }

            try {
                if (window.sessionStorage && window.sessionStorage.getItem(STORAGE_PREFIX + id) === '1') {
                    bar.classList.add('is-dismissed');
                    return;
                }
            } catch (e) {
                // Ignore storage restrictions in private browsing modes.
            }

            const closeBtn = bar.querySelector('[data-promo-dismiss]');
            if (!closeBtn) {
                return;
            }

            closeBtn.addEventListener('click', () => {
                bar.classList.add('is-dismissed');
                try {
                    if (window.sessionStorage) {
                        window.sessionStorage.setItem(STORAGE_PREFIX + id, '1');
                    }
                } catch (e) {
                    // Ignore storage errors.
                }
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initHeaderPromotions);
    } else {
        initHeaderPromotions();
    }
})();
