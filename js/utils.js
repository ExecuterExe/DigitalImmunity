/* ═══════════════════════════════════════════════
   УТИЛИТЫ
   ═══════════════════════════════════════════════ */

const Utils = {

    // ── DOM-хелперы ──
    $(selector) {
        return document.querySelector(selector);
    },

    $$(selector) {
        return document.querySelectorAll(selector);
    },

    show(el) {
        if (typeof el === 'string') el = this.$(el);
        if (el) el.classList.remove('ehidden');
    },

    hide(el) {
        if (typeof el === 'string') el = this.$(el);
        if (el) el.classList.add('ehidden');
    },

    toggle(el, show) {
        if (typeof el === 'string') el = this.$(el);
        if (!el) return;
        if (show) el.classList.remove('ehidden');
        else el.classList.add('ehidden');
    },

    // ── Классы ──
    addClass(el, cls) {
        if (typeof el === 'string') el = this.$(el);
        if (el) el.classList.add(cls);
    },

    removeClass(el, cls) {
        if (typeof el === 'string') el = this.$(el);
        if (el) el.classList.remove(cls);
    },

    toggleClass(el, cls, force) {
        if (typeof el === 'string') el = this.$(el);
        if (el) el.classList.toggle(cls, force);
    },

    hasClass(el, cls) {
        if (typeof el === 'string') el = this.$(el);
        return el ? el.classList.contains(cls) : false;
    },

    // ── Валидация ──
    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    isValidDomain(domain) {
        return /^[a-zA-Z0-9][a-zA-Z0-9-]*\.[a-zA-Z]{2,}$/.test(domain.replace(/^www\./, ''));
    },

    normalizeDomain(domain) {
        return domain.toLowerCase().trim().replace(/^(https?:\/\/)?(www\.)?/, '').replace(/\/.*$/, '');
    },

    // ── PRO-тост ──
    showProToast() {
        const toast = Utils.$('#extToast');
        if (!toast) return;

        toast.classList.add('visible');

        // Убрать предыдущий таймер
        if (AppState.ui.toastTimer) {
            clearTimeout(AppState.ui.toastTimer);
        }

        AppState.ui.toastTimer = setTimeout(() => {
            toast.classList.remove('visible');
        }, 4000);
    },

    hideProToast() {
        const toast = Utils.$('#extToast');
        if (toast) toast.classList.remove('visible');
        if (AppState.ui.toastTimer) {
            clearTimeout(AppState.ui.toastTimer);
            AppState.ui.toastTimer = null;
        }
    },

    // ── Дата ──
    formatDate(date) {
        if (!date) return '—';
        const d = new Date(date);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}.${month}.${year}`;
    },

    addMonths(date, months) {
        const d = new Date(date);
        d.setMonth(d.getMonth() + months);
        return d;
    },

    // ── Задержка (для анимаций) ──
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    // ── Подсчёт баллов ──
    calculateScore(activeThreats) {
        const totalWeight = activeThreats.reduce((sum, t) => sum + t.weight, 0);
        return Math.max(0, 100 - totalWeight);
    },

    // ── Уровень по баллу ──
    getLevel(score) {
        if (score > 80) return 'safe';
        if (score > 50) return 'warning';
        return 'danger';
    },

    getLevelLabel(score) {
        if (score > 80) return 'Безопасно';
        if (score > 50) return 'Внимание';
        return 'Опасно';
    },

    getLevelTag(score) {
        if (score > 80) return 'Норма';
        if (score > 50) return 'Внимание';
        if (score > 20) return 'Опасно';
        return 'Критично';
    },

    // ── Случайное число ──
    rand(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    // ── Hex to RGB для CSS var ──
    hexToRgb(hex) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `${r}, ${g}, ${b}`;
    }
};