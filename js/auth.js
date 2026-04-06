/* ═══════════════════════════════════════════════
   АВТОРИЗАЦИЯ / РЕГИСТРАЦИЯ
   ═══════════════════════════════════════════════ */

const Auth = {

    init() {
        const profileBtn = Utils.$('#extProfileBtn');
        const logoutBtn = Utils.$('#extLogoutBtn');
        const authForm = Utils.$('#extAuthForm');
        const goLogin = Utils.$('#extGoLogin');
        const goLoginFeed = Utils.$('#extGoLoginFeed');

        // ── Открытие формы авторизации ──
        if (profileBtn) {
            profileBtn.addEventListener('click', () => {
                Navigation.openOverlay('extAuthOverlay');
            });
        }

        // ── Кнопки "Войти" из настроек и обратной связи ──
        if (goLogin) {
            goLogin.addEventListener('click', () => {
                Navigation.openOverlay('extAuthOverlay');
            });
        }

        if (goLoginFeed) {
            goLoginFeed.addEventListener('click', () => {
                Navigation.openOverlay('extAuthOverlay');
            });
        }

        // ── Переключение Вход / Регистрация ──
        Utils.$$('.toggle-opt').forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.dataset.mode;
                Auth.setAuthMode(mode);
            });
        });

        // ── Отправка формы ──
        if (authForm) {
            authForm.addEventListener('submit', (e) => {
                e.preventDefault();
                Auth.handleSubmit();
            });
        }

        // ── Выход ──
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                Auth.logout();
            });
        }

        // ── Верификация email ──
        const startVerify = Utils.$('#extStartVerify');
        const checkCode = Utils.$('#extCheckCode');

        if (startVerify) {
            startVerify.addEventListener('click', () => {
                Auth.startVerification();
            });
        }

        if (checkCode) {
            checkCode.addEventListener('click', () => {
                Auth.checkVerificationCode();
            });
        }
    },

    // ── Установить режим ──
    setAuthMode(mode) {
        AppState.ui.authMode = mode;

        Utils.$$('.toggle-opt').forEach(t => t.classList.remove('active'));
        const activeToggle = Utils.$(`.toggle-opt[data-mode="${mode}"]`);
        if (activeToggle) activeToggle.classList.add('active');

        const submitBtn = Utils.$('#extAuthSubmit');
        const policyRow = Utils.$('#extPolicyRow');

        if (mode === 'register') {
            Utils.show(policyRow);
            if (submitBtn) submitBtn.textContent = 'Зарегистрироваться';
        } else {
            Utils.hide(policyRow);
            if (submitBtn) submitBtn.textContent = 'Войти';
        }

        // Скрыть ошибку
        Utils.hide('#extAuthError');
    },

    // ── Показать ошибку ──
    showError(text) {
        const errorEl = Utils.$('#extAuthError');
        const errorText = Utils.$('#extAuthErrorText');
        if (errorEl && errorText) {
            errorText.textContent = text;
            Utils.show(errorEl);
        }
    },

    // ── Обработка отправки ──
    handleSubmit() {
        Utils.hide('#extAuthError');

        const email = Utils.$('#extEmailInput').value.trim();
        const password = Utils.$('#extPasswordInput').value.trim();
        const mode = AppState.ui.authMode;

        // Валидация email
        if (!email) {
            Auth.showError('Введите email');
            return;
        }

        if (!Utils.isValidEmail(email)) {
            Auth.showError('Некорректный формат email');
            return;
        }

        // Валидация пароля
        if (!password) {
            Auth.showError('Введите пароль');
            return;
        }

        if (password.length < 6) {
            Auth.showError('Пароль должен быть не менее 6 символов');
            return;
        }

        // Для регистрации — проверка политики
        if (mode === 'register') {
            const policyCheck = Utils.$('#extPolicyCheck');
            if (policyCheck && !policyCheck.checked) {
                Auth.showError('Необходимо согласиться с политикой конфиденциальности');
                return;
            }
        }

        // «Вход» или «Регистрация» — имитация
        Auth.login(email);
    },

    // ── Вход (имитация) ──
    login(email) {
        AppState.user.loggedIn = true;
        AppState.user.email = email;
        AppState.user.verified = false;

        // Закрыть оверлей
        Navigation.closeOverlay('extAuthOverlay');

        // Обновить UI
        Auth.updateUI();

        // Очистить форму
        Utils.$('#extEmailInput').value = '';
        Utils.$('#extPasswordInput').value = '';
        Utils.hide('#extAuthError');

        // Если у юзера уже был PRO
        if (AppState.user.isPro) {
            Pro.updateUI();
        }
    },

    // ── Выход ──
    logout() {
        AppState.user.loggedIn = false;
        AppState.user.email = '';
        AppState.user.verified = false;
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

        Auth.updateUI();
        Pro.updateUI();
        Settings.updateProFeatures();
    },

    // ── Обновить весь UI после входа/выхода ──
    updateUI() {
        const { loggedIn, email, verified } = AppState.user;

        // Кнопка входа / бейдж
        Utils.toggle('#extProfileBtn', !loggedIn);
        Utils.toggle('#extUserBadge', loggedIn);

        if (loggedIn) {
            const emailEl = Utils.$('#extUserEmail');
            if (emailEl) emailEl.textContent = email;
        }

        // PRO-бейдж в шапке
        Utils.toggle('#extHeaderProBadge', AppState.user.isPro);

        // Верификация
        Auth.updateVerifyCard();

        // Обратная связь
        Auth.updateFeedbackAccess();
    },

    // ── Карточка верификации ──
    updateVerifyCard() {
        const { loggedIn, email, verified } = AppState.user;
        const card = Utils.$('#extVerifyCard');

        // Сброс всех состояний
        Utils.hide('#extVerifyGuest');
        Utils.hide('#extVerifyUnconfirmed');
        Utils.hide('#extVerifyInput');
        Utils.hide('#extVerifyConfirmed');

        if (card) {
            card.classList.remove('vwarning', 'vsuccess');
        }

        if (!loggedIn) {
            Utils.show('#extVerifyGuest');
        } else if (verified) {
            Utils.show('#extVerifyConfirmed');
            if (card) card.classList.add('vsuccess');
        } else {
            Utils.show('#extVerifyUnconfirmed');
            if (card) card.classList.add('vwarning');
            const settingEmail = Utils.$('#extSettingEmail');
            if (settingEmail) settingEmail.textContent = email;
        }
    },

    // ── Доступ к обратной связи ──
    updateFeedbackAccess() {
        const { loggedIn } = AppState.user;

        Utils.toggle('#extFeedbackGuest', !loggedIn);
        Utils.toggle('#extFeedbackForm', loggedIn);
        Utils.hide('#extFeedbackSuccess');
    },

    // ── Верификация: начать ──
    startVerification() {
        Utils.hide('#extVerifyUnconfirmed');
        Utils.show('#extVerifyInput');
        Utils.hide('#extCodeError');

        // Фокус на инпут
        const codeInput = Utils.$('#extVerifyCode');
        if (codeInput) {
            codeInput.value = '';
            setTimeout(() => codeInput.focus(), 100);
        }
    },

    // ── Верификация: проверить код ──
    checkVerificationCode() {
        const codeInput = Utils.$('#extVerifyCode');
        const code = codeInput ? codeInput.value.trim() : '';

        if (code === '1234') {
            AppState.user.verified = true;
            Utils.hide('#extCodeError');
            Auth.updateVerifyCard();
        } else {
            Utils.show('#extCodeError');
            const errorEl = Utils.$('#extCodeError');
            if (errorEl) errorEl.textContent = 'Неверный код. Подсказка: 1234';
        }
    }
};