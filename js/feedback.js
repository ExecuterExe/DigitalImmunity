/* ═══════════════════════════════════════════════
   ОБРАТНАЯ СВЯЗЬ + РЕПОРТ О МОШЕННИЧЕСТВЕ
   ═══════════════════════════════════════════════ */

const Feedback = {

    init() {
        // ── Отправка отзыва ──
        const sendBtn = Utils.$('#extSendFeedback');
        if (sendBtn) {
            sendBtn.addEventListener('click', () => {
                Feedback.handleSendFeedback();
            });
        }

        // ── «Написать ещё» ──
        const writeMore = Utils.$('#extWriteMore');
        if (writeMore) {
            writeMore.addEventListener('click', () => {
                Feedback.resetForm();
            });
        }

        // ── Кнопка «Сообщить о мошенничестве» ──
        const reportFraudBtn = Utils.$('#extReportFraudBtn');
        if (reportFraudBtn) {
            reportFraudBtn.addEventListener('click', () => {
                Feedback.openReportOverlay();
            });
        }

        // ── Отправка репорта ──
        const sendReport = Utils.$('#extSendReport');
        if (sendReport) {
            sendReport.addEventListener('click', () => {
                Feedback.handleSendReport();
            });
        }
    },

    // ═══════ ОБРАТНАЯ СВЯЗЬ ═══════

    handleSendFeedback() {
        Utils.hide('#extFeedbackError');

        const textarea = Utils.$('#extFeedbackText');
        if (!textarea) return;

        const text = textarea.value.trim();

        // Валидация
        if (!text) {
            Feedback.showFeedbackError('Введите сообщение');
            return;
        }

        if (text.length < 10) {
            Feedback.showFeedbackError(`Минимум 10 символов (сейчас ${text.length})`);
            return;
        }

        // Имитация отправки
        const btn = Utils.$('#extSendFeedback');
        if (btn) {
            btn.textContent = 'Отправка...';
            btn.disabled = true;
        }

        setTimeout(() => {
            // Успех
            Utils.hide('#extFeedbackForm');
            Utils.show('#extFeedbackSuccess');

            if (btn) {
                btn.textContent = 'Отправить';
                btn.disabled = false;
            }
        }, 1200);
    },

    showFeedbackError(text) {
        const errorEl = Utils.$('#extFeedbackError');
        const errorText = Utils.$('#extFeedbackErrorText');
        if (errorEl && errorText) {
            errorText.textContent = text;
            Utils.show(errorEl);
        }
    },

    resetForm() {
        Utils.show('#extFeedbackForm');
        Utils.hide('#extFeedbackSuccess');
        Utils.hide('#extFeedbackError');

        const textarea = Utils.$('#extFeedbackText');
        if (textarea) textarea.value = '';
    },

    // ═══════ РЕПОРТ МОШЕННИЧЕСТВА ═══════

    openReportOverlay() {
        // Установить URL
        const urlText = Utils.$('#extReportUrlText');
        if (urlText) {
            urlText.textContent = 'http://sberbenk.ru/promo-akciya';
        }

        // Очистить
        const desc = Utils.$('#extReportDesc');
        if (desc) desc.value = '';
        Utils.hide('#extReportError');

        Navigation.openOverlay('extReportOverlay');
    },

    handleSendReport() {
        Utils.hide('#extReportError');

        const btn = Utils.$('#extSendReport');
        if (!btn) return;

        // Имитация отправки
        const originalHTML = btn.innerHTML;
        btn.innerHTML = '<span class="material-symbols-rounded" style="animation: spin 1s linear infinite">progress_activity</span> Отправка...';
        btn.disabled = true;

        setTimeout(() => {
            // Закрыть оверлей
            Navigation.closeOverlay('extReportOverlay');

            btn.innerHTML = originalHTML;
            btn.disabled = false;

            // Показать успех в виде временной замены кнопки
            Feedback.showReportSuccess();
        }, 1500);
    },

    showReportSuccess() {
        const reportBtn = Utils.$('#extReportFraudBtn');
        if (!reportBtn) return;

        const originalHTML = reportBtn.innerHTML;
        reportBtn.innerHTML = '<span class="material-symbols-rounded">check_circle</span> Репорт отправлен!';
        reportBtn.style.background = '#10b981';
        reportBtn.disabled = true;

        setTimeout(() => {
            reportBtn.innerHTML = originalHTML;
            reportBtn.style.background = '';
            reportBtn.disabled = false;
        }, 3000);
    },

    showReportError(text) {
        const errorEl = Utils.$('#extReportError');
        const errorText = Utils.$('#extReportErrorText');
        if (errorEl && errorText) {
            errorText.textContent = text;
            Utils.show(errorEl);
        }
    }
};