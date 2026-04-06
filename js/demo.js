/* ═══════════════════════════════════════════════
   ДЕМО-СТРАНИЦА: СКАНИРОВАНИЕ + АЛЕРТ-БАР
   ═══════════════════════════════════════════════ */

const Demo = {

    init() {
        // ── Пересканировать ──
        const rescanBtn = Utils.$('#btnRescan');
        if (rescanBtn) {
            rescanBtn.addEventListener('click', () => {
                Demo.startScan();
            });
        }

        // ── Алерт-бар: раскрыть детали ──
        const toggleDetails = Utils.$('#daToggleDetails');
        if (toggleDetails) {
            toggleDetails.addEventListener('click', () => {
                Demo.toggleAlertDetails();
            });
        }

        // ── Алерт-бар: закрыть ──
        const closeBar = Utils.$('#daCloseBar');
        if (closeBar) {
            closeBar.addEventListener('click', () => {
                Demo.hideAlertBar();
            });
        }

        // ── Алерт-бар: кнопка «Сообщить» ──
        const daReportBtn = Utils.$('#daReportBtn');
        if (daReportBtn) {
            daReportBtn.addEventListener('click', () => {
                // Переключиться на расширение → обратная связь
                Navigation.showScreen('extensionScreen');
                Navigation.switchTab('ext-tab-feedback');
            });
        }

        // ── Алерт-бар: кнопка «В белый список» ──
        const daWhitelistBtn = Utils.$('#daWhitelistBtn');
        if (daWhitelistBtn) {
            daWhitelistBtn.addEventListener('click', () => {
                if (!AppState.user.isPro) {
                    Navigation.showScreen('extensionScreen');
                    Navigation.switchTab('ext-tab-sub');
                    return;
                }
                Navigation.showScreen('extensionScreen');
                Navigation.switchTab('ext-tab-settings');
                setTimeout(() => {
                    Whitelist.render();
                    Navigation.openOverlay('extWhitelistOverlay');
                }, 300);
            });
        }

        // ── Модалка блокировки: закрыть ──
        const modalClose = Utils.$('#demoModalClose');
        if (modalClose) {
            modalClose.addEventListener('click', () => {
                const overlay = Utils.$('#demoModalOverlay');
                if (overlay) overlay.style.display = 'none';
            });
        }
    },

    // ═══════════════════════════════════
    // СКАНИРОВАНИЕ
    // ═══════════════════════════════════

    async startScan() {
        if (AppState.demo.scanning) return;
        AppState.demo.scanning = true;

        // ── Сброс UI ──
        Demo.resetDemoUI();

        // ── Показать оверлей сканирования ──
        const scanOverlay = Utils.$('#scanOverlay');
        if (scanOverlay) {
            scanOverlay.style.display = 'flex';
            // Пересоздать линию анимации
            scanOverlay.innerHTML = `
        <div class="scan-line"></div>
        <div class="scan-text">🔍 Сканирование...</div>
      `;
        }

        // Обновить светофор: «Анализ...»
        Demo.updateTrafficLight(null, 'Анализ...', 'Сканирование страницы');

        // ── Подождать анимацию ──
        await Utils.sleep(2200);

        // ── Скрыть оверлей ──
        if (scanOverlay) scanOverlay.style.display = 'none';

        // ── Определить активные угрозы ──
        const activeThreats = Extension.getActiveThreats();
        const score = Utils.calculateScore(activeThreats);

        AppState.demo.activeThreats = activeThreats;
        AppState.demo.score = score;
        AppState.demo.scanned = true;
        AppState.demo.scanning = false;

        // ── Обновить расширение ──
        Extension.updateDisplay(score, activeThreats);

        // ── Применить визуализацию ──
        await Demo.applyResults(activeThreats, score);
    },

    // ── Применить результаты на демо-страницу ──
    async applyResults(threats, score) {
        const level = Utils.getLevel(score);

        // 1. Обновить светофор
        Demo.updateTrafficLight(score, `${score}/100 баллов`, Utils.getLevelLabel(score));

        // Задержка между визуальными эффектами
        await Utils.sleep(200);

        // 2. Баннеры
        const hasBlacklist = threats.some(t => t.id === 'blacklist');
        const hasTypo = threats.some(t => t.id === 'typo');
        const hasHttp = threats.some(t => t.id === 'http' || t.id === 'http_forms'); // ← ИЗМЕНИТЬ
        const hasCheckbox = threats.some(t => t.id === 'checkbox');
        const hasPrivacy = threats.some(t => t.id === 'privacy');
        const hasHidden = threats.some(t => t.id === 'hidden');
        const hasAuthority = threats.some(t => t.id === 'authority');

        // Чёрный список
        const blBanner = Utils.$('#blacklistBanner');
        if (blBanner) Utils.toggleClass(blBanner, 'hidden-bl', !hasBlacklist);

        // Тайпсквоттинг
        const typoBanner = Utils.$('#typoBanner');
        if (typoBanner) Utils.toggleClass(typoBanner, 'hidden-bl', !hasTypo);

        await Utils.sleep(150);

        // 3. HTTP подсветка
        const httpEl = Utils.$('#demoUrlHttp');
        if (httpEl) Utils.toggleClass(httpEl, 'hl', hasHttp);


        // 3b. HTTP + Формы: критическое предупреждение
        const hasHttpForms = threats.some(t => t.id === 'http_forms');
        const httpFormsNotice = Utils.$('#httpFormsNotice');
        if (httpFormsNotice) {
            httpFormsNotice.style.display = hasHttpForms ? 'flex' : 'none';
        }
        // Если http_forms — также подсветить URL
        if (hasHttpForms && httpEl) {
            httpEl.classList.add('hl');
        }
        // 4. Предустановленные галочки
        if (hasCheckbox && AppState.settings.highlightEnabled) {
            Demo.highlightElement('manipCb1');
            Demo.highlightElement('manipCb2');
        }

        // 5. Нет политики конфиденциальности
        const privacyNotice = Utils.$('#privacyNotice');
        if (privacyNotice) privacyNotice.style.display = hasPrivacy ? 'flex' : 'none';

        await Utils.sleep(150);

        // 6. Скрытые условия
        if (hasHidden) {
            Demo.showManipLabel('ml_hidden');
            if (AppState.settings.highlightEnabled) {
                Utils.addClass('#hiddenBlock', 'manip-hl');
            }
            // Подсветить звёздочки
            ['star1', 'star2', 'star3'].forEach(id => {
                Utils.addClass(`#${id}`, 'star-hl');
            });
        }

        // 7. Апелляция к авторитету
        if (hasAuthority) {
            Demo.showManipLabel('ml_authority1');
            Demo.showManipLabel('ml_authority2');
            if (AppState.settings.highlightEnabled) {
                Utils.addClass('#authBlock1', 'manip-hl');
                Utils.addClass('#authBlock2', 'manip-hl');
            }
        }

        // 8. Лейбл формы (галочки + политика)
        if (hasCheckbox || hasPrivacy) {
            Demo.showManipLabel('ml_form');
            if (AppState.settings.highlightEnabled) {
                Utils.addClass('#manipForm', 'manip-hl');
            }
        }

        await Utils.sleep(200);

        // 9. Пульсация рамки
        if (score <= 80 && AppState.settings.pulseWidth > 0) {
            Demo.showPulseFrame(score);
        }

        // 10. Алерт-бар
        if (AppState.settings.modalEnabled && score < AppState.settings.sensitivity) {
            Demo.showAlertBar(score, threats);
        }

        // 11. Модалка блокировки (при очень низком скоре и включённых предупреждениях)
        if (AppState.settings.modalEnabled && score <= 20) {
            await Utils.sleep(500);
            Demo.showBlockModal(score, threats);
        }

        // 12. Обновить итоговый список
        Demo.renderSummary(threats);
    },

    // ═══════════════════════════════════
    // ВИЗУАЛЬНЫЕ ЭЛЕМЕНТЫ
    // ═══════════════════════════════════

    // ── Обновить светофор ──
    updateTrafficLight(score, scoreText, label) {
        const tlRed = Utils.$('#tlRed');
        const tlYellow = Utils.$('#tlYellow');
        const tlGreen = Utils.$('#tlGreen');
        const tlScore = Utils.$('#demoTlScore');
        const tlLabel = Utils.$('#demoTlLabel');

        // Сброс
        [tlRed, tlYellow, tlGreen].forEach(dot => {
            if (dot) dot.className = 'tl-dot';
        });

        if (score === null) {
            // Состояние сканирования
            if (tlScore) tlScore.textContent = scoreText;
            if (tlLabel) tlLabel.textContent = label;
            return;
        }

        // Зажечь нужный
        if (score > 80) {
            if (tlGreen) tlGreen.classList.add('active-green');
        } else if (score > 50) {
            if (tlYellow) tlYellow.classList.add('active-yellow');
        } else {
            if (tlRed) tlRed.classList.add('active-red');
        }

        if (tlScore) tlScore.textContent = scoreText;
        if (tlLabel) tlLabel.textContent = label;
    },

    // ── Показать лейбл манипуляции ──
    showManipLabel(id) {
        const el = Utils.$(`#${id}`);
        if (el) el.classList.add('show');
    },

    // ── Подсветить элемент ──
    highlightElement(id) {
        if (!AppState.settings.highlightEnabled) return;
        const el = Utils.$(`#${id}`);
        if (el) {
            el.classList.add('manip-hl');
            el.style.background = 'rgba(239, 68, 68, 0.08)';
        }
    },

    // ── Пульсация рамки ──
    showPulseFrame(score) {
        const frame = Utils.$('#demoPulseFrame');
        const vignette = Utils.$('#demoVignette');

        if (!frame) return;

        const pulseWidth = AppState.settings.pulseWidth;
        const pulseColor = AppState.customColors.pulse;
        const pulseRgb = Utils.hexToRgb(pulseColor);

        // Определить интенсивность
        let alpha = 0.3;
        if (score <= 20) alpha = 0.6;
        else if (score <= 50) alpha = 0.45;

        frame.style.setProperty('--pulse-width', `${pulseWidth}px`);
        frame.style.setProperty('--pulse-rgb', pulseRgb);
        frame.style.setProperty('--pulse-alpha', alpha);
        frame.style.display = 'block';

        if (vignette) {
            vignette.style.setProperty('--pulse-rgb', pulseRgb);
            vignette.style.display = 'block';
        }
    },

    // ═══════════════════════════════════
    // АЛЕРТ-БАР
    // ═══════════════════════════════════

    showAlertBar(score, threats) {
        const system = Utils.$('#demoAlertSystem');
        if (!system) return;

        // Обновить данные
        const scoreNum = Utils.$('#daScoreNum');
        const levelTag = Utils.$('#daLevelTag');
        const desc = Utils.$('#daDesc');
        const scoreCircle = Utils.$('#daScoreCircle');

        if (scoreNum) scoreNum.textContent = score;
        if (levelTag) levelTag.textContent = Utils.getLevelTag(score);
        if (desc) desc.textContent = `Найдено ${threats.length} паттерн${Demo.pluralize(threats.length)} манипуляции`;

        // Цвет кружка скора
        const color = AppState.customColors[score > 50 ? 'warn' : 'danger'];
        if (scoreCircle) {
            scoreCircle.style.borderColor = color;
            scoreCircle.style.background = Utils.hexToRgb(color).split(',').length === 3
                ? `rgba(${Utils.hexToRgb(color)}, 0.08)` : '';
        }
        if (scoreNum) scoreNum.style.color = color;

        // Заполнить детали
        const detailsInner = Utils.$('#daDetailsInner');
        if (detailsInner) {
            detailsInner.innerHTML = threats.map(t => `
        <div class="da-t-row">
          <span class="material-symbols-rounded da-t-icon" style="color:var(--red)">${t.icon}</span>
          <div class="da-t-body">
            <div class="da-t-name">${t.name}</div>
            <div class="da-t-cat">${t.category} · Фаза ${t.phase}</div>
          </div>
          <span class="da-t-w">−${t.weight}</span>
        </div>
      `).join('');
        }

        // Показать
        system.style.display = 'block';
        AppState.demo.alertBarVisible = true;
        AppState.demo.alertDetailsOpen = false;

        // Скрыть детали
        const details = Utils.$('#daDetails');
        if (details) details.classList.remove('da-open');
    },

    toggleAlertDetails() {
        const details = Utils.$('#daDetails');
        const btn = Utils.$('#daToggleDetails');
        if (!details) return;

        AppState.demo.alertDetailsOpen = !AppState.demo.alertDetailsOpen;

        if (AppState.demo.alertDetailsOpen) {
            details.classList.add('da-open');
            if (btn) btn.querySelector('span').textContent = 'expand_less';
        } else {
            details.classList.remove('da-open');
            if (btn) btn.querySelector('span').textContent = 'expand_more';
        }
    },

    hideAlertBar() {
        const system = Utils.$('#demoAlertSystem');
        if (system) system.style.display = 'none';
        AppState.demo.alertBarVisible = false;
    },

    // ═══════════════════════════════════
    // МОДАЛКА БЛОКИРОВКИ
    // ═══════════════════════════════════

    showBlockModal(score, threats) {
        const overlay = Utils.$('#demoModalOverlay');
        const scoreEl = Utils.$('#demoModalScore');
        const list = Utils.$('#demoModalList');

        if (!overlay) return;

        if (scoreEl) scoreEl.textContent = `Балл безопасности: ${score}/100`;

        if (list) {
            list.innerHTML = threats.map(t => `
        <li>
          <span class="material-symbols-rounded" style="color:var(--red);font-size:18px">${t.icon}</span>
          ${t.name}
        </li>
      `).join('');
        }

        overlay.style.display = 'flex';
    },

    // ═══════════════════════════════════
    // ИТОГОВЫЙ СПИСОК
    // ═══════════════════════════════════

    renderSummary(activeThreats) {
        const container = Utils.$('#demoThreatList');
        if (!container) return;

        const activeIds = activeThreats.map(t => t.id);

        // Формируем список для отображения:
        // — Если upgrade-вариант НЕ активен — не показываем его
        // — Если базовый паттерн заменён upgrade-вариантом — не показываем базовый
        const displayThreats = AppState.ALL_THREATS.filter(t => {
            // Upgrade-вариант не активен → скрыть
            if (t.upgrades && !activeIds.includes(t.id)) return false;

            // Базовый паттерн заменён upgrade-вариантом → скрыть базовый
            const upgrader = AppState.ALL_THREATS.find(u => u.upgrades === t.id);
            if (upgrader && activeIds.includes(upgrader.id)) return false;

            return true;
        });

        container.innerHTML = displayThreats.map(t => {
            const isActive = activeIds.includes(t.id);
            const isFilterEnabled = AppState.filters[t.filter];

            if (isActive) {
                return `
          <div class="demo-threat-row active">
            <span class="material-symbols-rounded" style="font-size:16px;color:#fca5a5">${t.icon}</span>
            <span class="demo-threat-name">${t.name}</span>
            <span class="demo-threat-badge">−${t.weight}</span>
          </div>
        `;
            } else {
                const reason = !isFilterEnabled ? '(выкл.)' : '';
                return `
          <div class="demo-threat-row inactive">
            <span class="material-symbols-rounded" style="font-size:16px">${t.icon}</span>
            <span class="demo-threat-name">${t.name}</span>
            <span class="demo-threat-badge">−${t.weight}</span>
            ${reason ? `<span class="demo-threat-off">${reason}</span>` : ''}
          </div>
        `;
            }
        }).join('');
    },

    // ═══════════════════════════════════
    // СБРОС
    // ═══════════════════════════════════

    resetDemoUI() {
        // Баннеры
        Utils.addClass('#blacklistBanner', 'hidden-bl');
        Utils.addClass('#typoBanner', 'hidden-bl');

        // HTTP
        Utils.removeClass('#demoUrlHttp', 'hl');

        // Манипуляции — лейблы
        ['ml_authority1', 'ml_authority2', 'ml_hidden', 'ml_form'].forEach(id => {
            Utils.removeClass(`#${id}`, 'show');
        });

        // Подсветки
        ['#authBlock1', '#authBlock2', '#hiddenBlock', '#manipForm', '#manipCb1', '#manipCb2'].forEach(sel => {
            Utils.removeClass(sel, 'manip-hl');
            const el = Utils.$(sel);
            if (el) el.style.background = '';
        });

        // Звёздочки
        ['#star1', '#star2', '#star3'].forEach(sel => {
            Utils.removeClass(sel, 'star-hl');
        });

        // Политика
        const privacyNotice = Utils.$('#privacyNotice');
        if (privacyNotice) privacyNotice.style.display = 'none';

        // HTTP + формы                                    ← ДОБАВИТЬ
        const httpFormsNotice = Utils.$('#httpFormsNotice');
        if (httpFormsNotice) httpFormsNotice.style.display = 'none';

        // Пульсация
        const pulseFrame = Utils.$('#demoPulseFrame');
        const vignette = Utils.$('#demoVignette');
        if (pulseFrame) pulseFrame.style.display = 'none';
        if (vignette) vignette.style.display = 'none';

        // Алерт-бар
        Demo.hideAlertBar();

        // Модалка
        const modalOverlay = Utils.$('#demoModalOverlay');
        if (modalOverlay) modalOverlay.style.display = 'none';

        // Итоги
        const threatList = Utils.$('#demoThreatList');
        if (threatList) threatList.innerHTML = '';
    },

    // ═══════════════════════════════════
    // УТИЛИТЫ
    // ═══════════════════════════════════

    pluralize(n) {
        if (n % 10 === 1 && n % 100 !== 11) return '';
        if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return 'а';
        return 'ов';
    }
};