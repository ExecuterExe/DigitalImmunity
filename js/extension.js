/* ═══════════════════════════════════════════════
   ЛОГИКА ДОМАШНЕЙ ВКЛАДКИ РАСШИРЕНИЯ
   ═══════════════════════════════════════════════ */

const Extension = {

    init() {
        Extension.updateDisplay(100, []);
    },

    // ── Обновить отображение ──
    updateDisplay(score, threats) {
        const circle = Utils.$('#extCircle');
        const scoreVal = Utils.$('#extScoreVal');
        const statusBadge = Utils.$('#extStatusBadge');
        const threatsList = Utils.$('#extThreatsList');

        if (!circle || !scoreVal || !statusBadge || !threatsList) return;

        const level = Utils.getLevel(score);
        const label = Utils.getLevelLabel(score);

        circle.className = `status-circle ${level}`;
        scoreVal.textContent = score;
        statusBadge.textContent = label;

        // Анимация
        circle.style.transform = 'scale(0.95)';
        setTimeout(() => { circle.style.transform = 'scale(1)'; }, 150);

        // Список угроз
        if (threats.length === 0) {
            threatsList.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-rounded">check</span>
          <span>Паттернов манипуляции не найдено</span>
        </div>
      `;
        } else {
            threatsList.innerHTML = threats.map(t => `
        <div class="threat-item">
          <div class="threat-left">
            <span class="material-symbols-rounded threat-icon" style="color: var(--red)">${t.icon || 'warning'}</span>
            <div class="threat-info">
              <span class="threat-name">${t.name}</span>
              <span class="threat-category">${t.category} · Фаза ${t.phase}</span>
            </div>
          </div>
          <span class="threat-weight">−${t.weight}</span>
        </div>
      `).join('');
        }

        Extension.updatePhases(threats);
    },

    // ── Обновить фазы ──
    updatePhases(threats) {
        const phase3Line = Utils.$('#extPhase3Line');
        const phase3Dot = Utils.$('#extPhase3Dot');
        if (!phase3Line || !phase3Dot) return;

        const phase3Active = AppState.filters.hidden || AppState.filters.authority;

        if (phase3Active) {
            phase3Line.classList.add('done');
            phase3Dot.classList.remove('waiting');
            phase3Dot.classList.add('done');
        } else {
            phase3Line.classList.remove('done');
            phase3Dot.classList.remove('done');
            phase3Dot.classList.add('waiting');
        }
    },

    // ── Получить активные угрозы с учётом upgrade-логики ──
    getActiveThreats() {
        // 1. Собрать базовые угрозы (без upgrade-вариантов)
        let threats = AppState.ALL_THREATS.filter(t => {
            if (t.upgrades) return false;           // пропускаем upgrade-варианты
            if (!AppState.filters[t.filter]) return false;  // фильтр выключен
            return true;
        });

        // 2. Применить upgrade: если HTTP включён И на странице есть формы с данными
        if (AppState.demo.hasSensitiveForms) {
            const upgrades = AppState.ALL_THREATS.filter(t => t.upgrades);

            upgrades.forEach(upgrade => {
                if (!AppState.filters[upgrade.filter]) return; // фильтр выключен

                // Заменяем базовый паттерн на upgrade-вариант
                const baseIndex = threats.findIndex(t => t.id === upgrade.upgrades);
                if (baseIndex !== -1) {
                    threats[baseIndex] = upgrade;
                }
            });
        }

        return threats;
    },

    // ── Пересчитать и обновить ──
    recalculate() {
        const threats = Extension.getActiveThreats();
        const score = Utils.calculateScore(threats);

        AppState.demo.activeThreats = threats;
        AppState.demo.score = score;

        Extension.updateDisplay(score, threats);
    }
};