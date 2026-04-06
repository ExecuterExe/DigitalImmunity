/* ═══════════════════════════════════════════════
   КАСТОМИЗАЦИЯ ЦВЕТОВ (PRO)
   ═══════════════════════════════════════════════ */

const Customization = {

    // Дефолтные значения
    DEFAULTS: {
        safe: '#10b981',
        warn: '#f59e0b',
        danger: '#ef4444',
        pulse: '#ef4444',
        bar: '#ef4444'
    },

    init() {
        // ── Привязать color-picker'ы ──
        Customization.bindColorInput('extColorSafe', 'safe');
        Customization.bindColorInput('extColorWarn', 'warn');
        Customization.bindColorInput('extColorDanger', 'danger');
        Customization.bindColorInput('extColorPulse', 'pulse');
        Customization.bindColorInput('extColorBar', 'bar');

        // ── Сброс ──
        const resetBtn = Utils.$('#extCustomReset');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                Customization.resetColors();
            });
        }
    },

    // ── Привязать input[type=color] ──
    bindColorInput(inputId, colorKey) {
        const input = Utils.$(`#${inputId}`);
        if (!input) return;

        // Начальное значение
        input.value = AppState.customColors[colorKey];

        input.addEventListener('input', () => {
            AppState.customColors[colorKey] = input.value;
            Customization.applyColors();
        });
    },

    // ── Применить цвета к CSS-переменным ──
    applyColors() {
        const root = document.documentElement;
        const cc = AppState.customColors;

        root.style.setProperty('--green', cc.safe);
        root.style.setProperty('--yellow', cc.warn);
        root.style.setProperty('--red', cc.danger);

        // Обновить производные цвета
        Customization.updateDerivedColors(cc);

        // Пульсация рамки
        const pulseFrame = Utils.$('#demoPulseFrame');
        const vignette = Utils.$('#demoVignette');

        if (pulseFrame) {
            pulseFrame.style.setProperty('--pulse-rgb', Utils.hexToRgb(cc.pulse));
        }
        if (vignette) {
            vignette.style.setProperty('--pulse-rgb', Utils.hexToRgb(cc.pulse));
        }

        // Алерт-бар акцент
        const accentStrip = Utils.$('.da-accent-strip');
        if (accentStrip) {
            accentStrip.style.background = `linear-gradient(90deg, ${cc.bar}, ${cc.bar}88, ${cc.bar})`;
        }

        const daMain = Utils.$('.da-main');
        if (daMain) {
            daMain.style.borderBottomColor = cc.bar;
        }
    },

    // ── Обновить производные от кастомных цветов ──
    updateDerivedColors(cc) {
        const root = document.documentElement;

        // Green variants
        root.style.setProperty('--green-bg', Customization.lighten(cc.safe, 0.9));

        // Red variants
        root.style.setProperty('--red-bg', Customization.lighten(cc.danger, 0.9));

        // Yellow variants
        root.style.setProperty('--yellow-bg', Customization.lighten(cc.warn, 0.9));
    },

    // ── Осветлить цвет ──
    lighten(hex, amount) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);

        const newR = Math.round(r + (255 - r) * amount);
        const newG = Math.round(g + (255 - g) * amount);
        const newB = Math.round(b + (255 - b) * amount);

        return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
    },

    // ── Сбросить к дефолтным ──
    resetColors() {
        const defaults = Customization.DEFAULTS;

        // Обновить state
        Object.keys(defaults).forEach(key => {
            AppState.customColors[key] = defaults[key];
        });

        // Обновить инпуты
        const mapping = {
            safe: 'extColorSafe',
            warn: 'extColorWarn',
            danger: 'extColorDanger',
            pulse: 'extColorPulse',
            bar: 'extColorBar'
        };

        Object.entries(mapping).forEach(([key, inputId]) => {
            const input = Utils.$(`#${inputId}`);
            if (input) input.value = defaults[key];
        });

        // Сбросить CSS-переменные
        const root = document.documentElement;
        root.style.removeProperty('--green');
        root.style.removeProperty('--yellow');
        root.style.removeProperty('--red');
        root.style.removeProperty('--green-bg');
        root.style.removeProperty('--red-bg');
        root.style.removeProperty('--yellow-bg');

        // Сбросить inline-стили на элементах демо
        const pulseFrame = Utils.$('#demoPulseFrame');
        const vignette = Utils.$('#demoVignette');
        const accentStrip = Utils.$('.da-accent-strip');
        const daMain = Utils.$('.da-main');

        if (pulseFrame) pulseFrame.style.removeProperty('--pulse-rgb');
        if (vignette) vignette.style.removeProperty('--pulse-rgb');
        if (accentStrip) accentStrip.style.background = '';
        if (daMain) daMain.style.borderBottomColor = '';
    }
};