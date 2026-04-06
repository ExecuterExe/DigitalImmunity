/* ═══════════════════════════════════════════════
   НАСТРОЙКИ РАСШИРЕНИЯ
   ═══════════════════════════════════════════════ */

const Settings = {

    init() {
        // ── Предупреждения на сайте (toggle) ──
        const modalToggle = Utils.$('#extModalToggle');
        if (modalToggle) {
            modalToggle.checked = AppState.settings.modalEnabled;
            modalToggle.addEventListener('change', () => {
                AppState.settings.modalEnabled = modalToggle.checked;
            });
        }

        // ── Чувствительность (range) ──
        const sensitivity = Utils.$('#extSensitivity');
        const rangeValue = Utils.$('#extRangeValue');
        if (sensitivity) {
            sensitivity.value = AppState.settings.sensitivity;
            Settings.updateRangeLabel(sensitivity.value);

            sensitivity.addEventListener('input', () => {
                AppState.settings.sensitivity = parseInt(sensitivity.value);
                Settings.updateRangeLabel(sensitivity.value);
            });
        }

        // ── Подсветка угроз ──
        const highlight = Utils.$('#extHighlight');
        if (highlight) {
            highlight.checked = AppState.settings.highlightEnabled;
            highlight.addEventListener('change', () => {
                AppState.settings.highlightEnabled = highlight.checked;
            });
        }

        // ── Пульсация рамки ──
        const pulseWidth = Utils.$('#extPulseWidth');
        const pulseValue = Utils.$('#extPulseValue');
        if (pulseWidth) {
            pulseWidth.value = AppState.settings.pulseWidth;
            Settings.updatePulseLabel(pulseWidth.value);

            pulseWidth.addEventListener('input', () => {
                AppState.settings.pulseWidth = parseInt(pulseWidth.value);
                Settings.updatePulseLabel(pulseWidth.value);
            });
        }

        // ── Фильтры фаз 1–2 ──
        Settings.bindFilter('extF_blacklist', 'blacklist');  // ← ДОБАВИТЬ
        Settings.bindFilter('extF_typo', 'typo');
        Settings.bindFilter('extF_https', 'https');
        Settings.bindFilter('extF_checkbox', 'checkbox');
        Settings.bindFilter('extF_privacy', 'privacy');

        // ── Фильтры фазы 3 (PRO-locked) ──
        Settings.bindProFilter('extF_hidden', 'hidden');
        Settings.bindProFilter('extF_authority', 'authority');

        // ── Сброс настроек ──
        const resetBtn = Utils.$('#extResetSettings');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                Settings.resetAll();
            });
        }

        // ── Белый список — кнопка открытия ──
        const openWlBtn = Utils.$('#extOpenWhitelistBtn');
        if (openWlBtn) {
            openWlBtn.addEventListener('click', () => {
                if (!AppState.user.isPro) {
                    Utils.showProToast();
                    return;
                }
                Whitelist.render();
                Navigation.openOverlay('extWhitelistOverlay');
            });
        }

        // ── Кастомизация — кнопка открытия ──
        const openCustomBtn = Utils.$('#extOpenCustomBtn');
        if (openCustomBtn) {
            openCustomBtn.addEventListener('click', () => {
                if (!AppState.user.isPro) {
                    Utils.showProToast();
                    return;
                }
                Navigation.openOverlay('extCustomOverlay');
            });
        }
    },

    // ── Привязать обычный фильтр ──
    bindFilter(checkboxId, filterKey) {
        const cb = Utils.$(`#${checkboxId}`);
        if (!cb) return;

        cb.checked = AppState.filters[filterKey];

        cb.addEventListener('change', () => {
            AppState.filters[filterKey] = cb.checked;
            // Если демо уже было отсканировано — пересканировать
            if (AppState.demo.scanned) {
                Demo.startScan();
            }
        });
    },

    // ── Привязать PRO-фильтр ──
    bindProFilter(checkboxId, filterKey) {
        const cb = Utils.$(`#${checkboxId}`);
        if (!cb) return;

        cb.addEventListener('change', () => {
            if (!AppState.user.isPro) {
                cb.checked = false;
                Utils.showProToast();
                return;
            }
            AppState.filters[filterKey] = cb.checked;

            // Пересканировать демо если было
            if (AppState.demo.scanned) {
                Demo.startScan();
            }

            // Обновить фазы
            Extension.recalculate();
        });
    },

    // ── Обновить лейбл чувствительности ──
    updateRangeLabel(value) {
        const label = Utils.$('#extRangeValue');
        if (label) {
            label.textContent = `при < ${value}%`;
        }
    },

    // ── Обновить лейбл пульсации ──
    updatePulseLabel(value) {
        const label = Utils.$('#extPulseValue');
        if (label) {
            label.textContent = value == 0 ? 'Выкл.' : `${value}px`;
        }
    },

    // ── Обновить доступность PRO-функций ──
    updateProFeatures() {
        const isPro = AppState.user.isPro;

        // Фильтры фазы 3
        const hiddenCb = Utils.$('#extF_hidden');
        const authorityCb = Utils.$('#extF_authority');

        if (hiddenCb) {
            hiddenCb.disabled = !isPro;
            if (isPro) {
                hiddenCb.checked = true;
                AppState.filters.hidden = true;
            }
        }

        if (authorityCb) {
            authorityCb.disabled = !isPro;
            if (isPro) {
                authorityCb.checked = true;
                AppState.filters.authority = true;
            }
        }

        // PRO-теги
        const proTags = ['#extWlProTag', '#extCustomProTag', '#extHiddenProTag', '#extAuthorityProTag'];
        proTags.forEach(selector => {
            const el = Utils.$(selector);
            if (el) {
                if (isPro) {
                    el.textContent = '✓';
                    el.style.background = 'linear-gradient(135deg, #10b981, #059669)';
                    el.style.color = '#fff';
                } else {
                    el.textContent = 'PRO';
                    el.style.background = '';
                    el.style.color = '';
                }
            }
        });

        // Обновить фазы в расширении
        Extension.recalculate();
    },

    // ── Полный сброс ──
    resetAll() {
        // Фильтры
        AppState.filters.typo = true;
        AppState.filters.https = true;
        AppState.filters.checkbox = true;
        AppState.filters.privacy = true;

        if (!AppState.user.isPro) {
            AppState.filters.hidden = false;
            AppState.filters.authority = false;
        }

        // Настройки
        AppState.settings.modalEnabled = false;
        AppState.settings.sensitivity = 50;
        AppState.settings.highlightEnabled = true;
        AppState.settings.pulseWidth = 4;

        // Синхронизация UI
        const els = {
            '#extModalToggle': { prop: 'checked', val: false },
            '#extSensitivity': { prop: 'value', val: 50 },
            '#extHighlight': { prop: 'checked', val: true },
            '#extPulseWidth': { prop: 'value', val: 4 },
            '#extF_typo': { prop: 'checked', val: true },
            '#extF_https': { prop: 'checked', val: true },
            '#extF_checkbox': { prop: 'checked', val: true },
            '#extF_privacy': { prop: 'checked', val: true }
        };

        Object.entries(els).forEach(([sel, { prop, val }]) => {
            const el = Utils.$(sel);
            if (el) el[prop] = val;
        });

        Settings.updateRangeLabel(50);
        Settings.updatePulseLabel(4);

        // Кастомизация
        Customization.resetColors();

        // Обновить отображение
        Extension.recalculate();
    }
};