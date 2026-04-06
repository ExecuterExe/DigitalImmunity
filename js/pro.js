/* ═══════════════════════════════════════════════
   PRO-ПОДПИСКА
   ═══════════════════════════════════════════════ */

const Pro = {

    init() {
        // ── Кнопка покупки ──
        const buyBtn = Utils.$('#extBuyBtn');
        if (buyBtn) {
            buyBtn.addEventListener('click', () => {
                Pro.handlePurchase();
            });
        }

        // ── Кнопка «Перейти» из тоста ──
        const goToPro = Utils.$('#extGoToPro');
        if (goToPro) {
            goToPro.addEventListener('click', () => {
                Utils.hideProToast();
                Navigation.switchTab('ext-tab-sub');
            });
        }

        // ── Управление подпиской ──
        const manageBtn = Utils.$('#extManageSubBtn');
        if (manageBtn) {
            manageBtn.addEventListener('click', () => {
                Pro.cancelSubscription();
            });
        }
    },

    // ── Обработка покупки ──
    handlePurchase() {
        Utils.hide('#extBuyError');

        // Проверка: авторизован?
        if (!AppState.user.loggedIn) {
            Pro.showError('Необходимо войти в аккаунт');
            return;
        }

        // Проверка: верифицирован?
        if (!AppState.user.verified) {
            Pro.showError('Подтвердите email перед покупкой');
            return;
        }

        // Получить выбранный план
        const planInput = Utils.$('input[name="extPlan"]:checked');
        if (!planInput) {
            Pro.showError('Выберите тарифный план');
            return;
        }

        const plan = planInput.value; // 'month' | 'year'

        // Имитация покупки
        Pro.activatePro(plan);
    },

    // ── Показать ошибку покупки ──
    showError(text) {
        const errorEl = Utils.$('#extBuyError');
        const errorText = Utils.$('#extBuyErrorText');
        if (errorEl && errorText) {
            errorText.textContent = text;
            Utils.show(errorEl);
        }
    },

    // ── Активировать PRO ──
    activatePro(plan) {
        AppState.user.isPro = true;
        AppState.user.proPlan = plan;

        const now = new Date();
        if (plan === 'month') {
            AppState.user.proExpiry = Utils.addMonths(now, 1);
        } else {
            AppState.user.proExpiry = Utils.addMonths(now, 12);
        }

        // Включить PRO-фильтры
        AppState.filters.hidden = true;
        AppState.filters.authority = true;

        Pro.updateUI();
        Settings.updateProFeatures();
        Auth.updateUI();

        // Если демо было отсканировано — пересканировать
        if (AppState.demo.scanned) {
            Demo.startScan();
        }
    },

    // ── Обновить UI подписки ──
    updateUI() {
        const { isPro, proExpiry } = AppState.user;

        // Показать/скрыть экраны
        Utils.toggle('#extSubBuy', !isPro);
        Utils.toggle('#extSubActive', isPro);

        // Дата истечения
        if (isPro && proExpiry) {
            const expiryEl = Utils.$('#extProExpiry');
            if (expiryEl) expiryEl.textContent = Utils.formatDate(proExpiry);
        }

        // PRO-бейдж в шапке
        Utils.toggle('#extHeaderProBadge', isPro);
    },

    // ── Отмена подписки ──
    cancelSubscription() {
        AppState.user.isPro = false;
        AppState.user.proExpiry = null;
        AppState.user.proPlan = null;

        // Отключить PRO-фильтры
        AppState.filters.hidden = false;
        AppState.filters.authority = false;

        const hiddenCb = Utils.$('#extF_hidden');
        const authCb = Utils.$('#extF_authority');
        if (hiddenCb) { hiddenCb.checked = false; hiddenCb.disabled = true; }
        if (authCb) { authCb.checked = false; authCb.disabled = true; }

        Pro.updateUI();
        Settings.updateProFeatures();
        Auth.updateUI();

        // Пересканировать демо
        if (AppState.demo.scanned) {
            Demo.startScan();
        }
    }
};