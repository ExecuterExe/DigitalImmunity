/* ═══════════════════════════════════════════════
   БЕЛЫЙ СПИСОК (PRO)
   ═══════════════════════════════════════════════ */

const Whitelist = {

    init() {
        // ── Добавить домен ──
        const addBtn = Utils.$('#extWlAddBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                Whitelist.addDomain();
            });
        }

        // ── Enter в инпуте ──
        const input = Utils.$('#extWlInput');
        if (input) {
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    Whitelist.addDomain();
                }
            });
        }

        // Начальная отрисовка
        Whitelist.render();
    },

    // ── Добавить домен ──
    addDomain() {
        Utils.hide('#extWlError');

        const input = Utils.$('#extWlInput');
        if (!input) return;

        const raw = input.value.trim();
        if (!raw) {
            Whitelist.showError('Введите домен');
            return;
        }

        const domain = Utils.normalizeDomain(raw);

        if (!Utils.isValidDomain(domain)) {
            Whitelist.showError('Некорректный формат домена');
            return;
        }

        // Проверить дубликат
        const exists = AppState.whitelist.some(item => item.domain === domain);
        if (exists) {
            Whitelist.showError('Этот домен уже в списке');
            return;
        }

        // Добавить
        AppState.whitelist.push({
            domain: domain,
            type: 'user'
        });

        input.value = '';
        Whitelist.render();
    },

    // ── Удалить домен ──
    removeDomain(domain) {
        AppState.whitelist = AppState.whitelist.filter(item => item.domain !== domain);
        Whitelist.render();
    },

    // ── Отрисовать список ──
    render() {
        const list = Utils.$('#extWlList');
        if (!list) return;

        if (AppState.whitelist.length === 0) {
            list.innerHTML = `
        <div style="text-align:center;padding:16px;color:var(--text-gray);font-size:12px">
          <span class="material-symbols-rounded" style="font-size:32px;display:block;margin-bottom:8px;color:var(--border)">playlist_add</span>
          Список пуст. Добавьте доверенные домены.
        </div>
      `;
            return;
        }

        list.innerHTML = AppState.whitelist.map(item => {
            const tagClass = item.type === 'auto' ? 'auto' : 'user';
            const tagLabel = item.type === 'auto' ? 'Авто' : 'Ручной';
            const canRemove = item.type === 'user';

            return `
        <div class="wl-item">
          <div class="wl-item-left">
            <span class="material-symbols-rounded" style="font-size:14px;color:var(--green)">verified_user</span>
            <span class="wl-item-domain">${Whitelist.escapeHtml(item.domain)}</span>
            <span class="wl-item-tag ${tagClass}">${tagLabel}</span>
          </div>
          ${canRemove
                    ? `<button class="wl-remove-btn" data-wl-remove="${item.domain}" title="Удалить">✕</button>`
                    : ''
                }
        </div>
      `;
        }).join('');

        // Привязать кнопки удаления
        Utils.$$('[data-wl-remove]').forEach(btn => {
            btn.addEventListener('click', () => {
                const domain = btn.dataset.wlRemove;
                Whitelist.removeDomain(domain);
            });
        });
    },

    // ── Показать ошибку ──
    showError(text) {
        const errorEl = Utils.$('#extWlError');
        if (errorEl) {
            errorEl.textContent = text;
            Utils.show(errorEl);
        }
    },

    // ── Экранирование HTML ──
    escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
};