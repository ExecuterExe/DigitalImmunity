/* ═══════════════════════════════════════════════
   НАВИГАЦИЯ: Экраны и вкладки
   ═══════════════════════════════════════════════ */

const Navigation = {

    init() {
        // ── Переключение экранов (data-screen) ──
        Utils.$$('[data-screen]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = btn.dataset.screen;
                Navigation.showScreen(targetId);
            });
        });

        // ── Вкладки расширения (data-tab) ──
        Utils.$$('.nav-item[data-tab]').forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.dataset.tab;
                Navigation.switchTab(tabId);
            });
        });

        // ── Кнопки закрытия оверлеев (data-close) ──
        Utils.$$('[data-close]').forEach(btn => {
            btn.addEventListener('click', () => {
                const overlayId = btn.dataset.close;
                Navigation.closeOverlay(overlayId);
            });
        });

        // ── Закрытие оверлеев при клике на фон ──
        ['extAuthOverlay', 'extReportOverlay', 'extWhitelistOverlay', 'extCustomOverlay'].forEach(id => {
            const overlay = Utils.$(`#${id}`);
            if (overlay) {
                overlay.addEventListener('click', (e) => {
                    if (e.target === overlay) {
                        Navigation.closeOverlay(id);
                    }
                });
            }
        });
    },

    // ── Переключение основных экранов ──
    showScreen(screenId) {
        Utils.$$('.screen').forEach(s => {
            s.classList.remove('active');
        });

        const target = Utils.$(`#${screenId}`);
        if (target) {
            target.classList.add('active');
        }

        // Если переходим на демо — запускаем сканирование
        if (screenId === 'demoScreen' && !AppState.demo.scanned) {
            setTimeout(() => Demo.startScan(), 300);
        }

        // Скролл наверх
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    // ── Переключение вкладок внутри расширения ──
    switchTab(tabId) {
        // Обновляем активный таб в state
        AppState.ui.currentTab = tabId;

        // Кнопки навигации
        Utils.$$('.nav-item').forEach(n => n.classList.remove('active'));
        const activeBtn = Utils.$(`.nav-item[data-tab="${tabId}"]`);
        if (activeBtn) activeBtn.classList.add('active');

        // Страницы
        Utils.$$('.ext-body .page').forEach(p => p.classList.remove('active'));
        const activePage = Utils.$(`#${tabId}`);
        if (activePage) activePage.classList.add('active');
    },

    // ── Открытие оверлея ──
    openOverlay(overlayId) {
        const overlay = Utils.$(`#${overlayId}`);
        if (overlay) {
            overlay.classList.add('open');
        }
    },

    // ── Закрытие оверлея ──
    closeOverlay(overlayId) {
        const overlay = Utils.$(`#${overlayId}`);
        if (overlay) {
            overlay.classList.remove('open');
        }
    }
};