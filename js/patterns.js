/* ═══════════════════════════════════════════════
   ЭКРАН ПАТТЕРНОВ — АККОРДЕОН
   ═══════════════════════════════════════════════ */

const Patterns = {

    init() {
        // ── Аккордеон карточек ──
        Utils.$$('.pm-card .pm-header').forEach(header => {
            header.addEventListener('click', () => {
                const card = header.closest('.pm-card');
                if (!card) return;

                const isOpen = card.classList.contains('open');

                // Закрыть все
                Utils.$$('.pm-card').forEach(c => c.classList.remove('open'));

                // Если не было открыто — открыть
                if (!isOpen) {
                    card.classList.add('open');

                    // Плавный скролл к карточке
                    setTimeout(() => {
                        card.scrollIntoView({
                            behavior: 'smooth',
                            block: 'nearest'
                        });
                    }, 100);
                }
            });
        });
    }
};