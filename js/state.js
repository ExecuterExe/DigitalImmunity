/* ═══════════════════════════════════════════════
   ГЛОБАЛЬНОЕ СОСТОЯНИЕ ПРИЛОЖЕНИЯ
   Цифровой Иммунитет v2.0
   ═══════════════════════════════════════════════ */

const AppState = {
    // ── Пользователь ──
    user: {
        loggedIn: false,
        email: '',
        verified: false,
        isPro: false,
        proExpiry: null,
        proPlan: null
    },

    // ── Все паттерны угроз (7 базовых + 1 upgrade-вариант) ──
    ALL_THREATS: [
        {
            id: 'blacklist',
            name: '⛔ Реестр ЦБ РФ (мошенничество)',
            weight: 100,
            filter: 'blacklist',
            phase: 1,
            category: 'Техническая угроза',
            icon: 'gpp_bad'
        },
        {
            id: 'typo',
            name: '🎭 Тайпсквоттинг: «sberbenk» → «sberbank»',
            weight: 30,
            filter: 'typo',
            phase: 1,
            category: 'Техническая угроза',
            icon: 'spellcheck'
        },
        {
            id: 'http',
            name: '🔓 Незащищённое соединение (HTTP)',
            weight: 20,
            filter: 'https',
            phase: 1,
            category: 'Техническая угроза',
            icon: 'lock_open'
        },
        {
            // Upgrade-вариант: заменяет 'http' когда на странице есть формы с данными
            id: 'http_forms',
            name: '🔓⚠️ Передача данных форм без шифрования',
            weight: 100,
            filter: 'https',
            phase: 2,
            category: 'Критическая угроза',
            icon: 'no_encryption',
            upgrades: 'http' // указывает, что это апгрейд паттерна 'http'
        },
        {
            id: 'checkbox',
            name: '☑️ Навязанное согласие (2 галочки)',
            weight: 20,
            filter: 'checkbox',
            phase: 2,
            category: 'Структурная угроза',
            icon: 'check_box'
        },
        {
            id: 'privacy',
            name: '📋 Нет Политики конфиденциальности',
            weight: 15,
            filter: 'privacy',
            phase: 2,
            category: 'Структурная угроза',
            icon: 'policy'
        },
        {
            id: 'hidden',
            name: '🔍 Скрытые условия (3 маркера + мелкий текст)',
            weight: 60,
            filter: 'hidden',
            phase: 3,
            category: 'Структурная угроза',
            icon: 'visibility_off'
        },
        {
            id: 'authority',
            name: '🗣️ Апелляция к авторитету (2 шт.)',
            weight: 30,
            filter: 'authority',
            phase: 3,
            category: 'Структурная угроза',
            icon: 'record_voice_over'
        }
    ],

    // ── Фильтры (вкл/выкл) ──
    filters: {
        blacklist: true,   // теперь можно отключить!
        typo: true,
        https: true,
        checkbox: true,
        privacy: true,
        hidden: false,     // PRO
        authority: false   // PRO
    },

    // ── Настройки ──
    settings: {
        modalEnabled: false,
        sensitivity: 50,
        highlightEnabled: true,
        pulseWidth: 4
    },

    // ── Кастомизация (PRO) ──
    customColors: {
        safe: '#10b981',
        warn: '#f59e0b',
        danger: '#ef4444',
        pulse: '#ef4444',
        bar: '#ef4444'
    },

    // ── Белый список (PRO) ──
    whitelist: [
        { domain: 'sberbank.ru', type: 'auto' },
        { domain: 'gosuslugi.ru', type: 'auto' },
        { domain: 'vtb.ru', type: 'auto' },
        { domain: 'tinkoff.ru', type: 'auto' },
        { domain: 'nalog.gov.ru', type: 'auto' }
    ],

    // ── Демо ──
    demo: {
        scanning: false,
        scanned: false,
        score: 100,
        activeThreats: [],
        alertBarVisible: false,
        alertDetailsOpen: false,
        hasSensitiveForms: true  // демо-страница ВСЕГДА имеет формы с email/password/phone
    },

    // ── Базы данных для паттернов ──
    databases: {

        // Реестр ЦБ РФ (чёрный список)
        blacklist: [
            'sberbenk.ru',
            'gazprom-invest.top',
            'vtb-bonus.click',
            'tinkof-promo.ru',
            'sber-cashback.online',
            'gosuslugi-bonus.ru',
            'alfa-invest.top',
            'vkladvsber.ru',
            'money-gazprom.xyz',
            'vtb24-online.info'
        ],

        // Эталонные домены для тайпсквоттинга
        trustedDomains: [
            { domain: 'sberbank.ru', org: 'Сбербанк', cat: 'Банк' },
            { domain: 'vtb.ru', org: 'ВТБ', cat: 'Банк' },
            { domain: 'tinkoff.ru', org: 'Тинькофф', cat: 'Банк' },
            { domain: 'gazprombank.ru', org: 'Газпромбанк', cat: 'Банк' },
            { domain: 'alfabank.ru', org: 'Альфа-Банк', cat: 'Банк' },
            { domain: 'raiffeisen.ru', org: 'Райффайзен', cat: 'Банк' },
            { domain: 'sovcombank.ru', org: 'Совкомбанк', cat: 'Банк' },
            { domain: 'gosuslugi.ru', org: 'Госуслуги', cat: 'Гос.' },
            { domain: 'nalog.gov.ru', org: 'ФНС России', cat: 'Гос.' },
            { domain: 'mos.ru', org: 'Мос.ру', cat: 'Гос.' },
            { domain: 'pfr.gov.ru', org: 'СФР', cat: 'Гос.' },
            { domain: 'cbr.ru', org: 'Банк России', cat: 'Гос.' },
            { domain: 'vk.com', org: 'ВКонтакте', cat: 'Соцсеть' },
            { domain: 'ok.ru', org: 'Одноклассники', cat: 'Соцсеть' },
            { domain: 'mail.ru', org: 'Mail.ru', cat: 'Почта' },
            { domain: 'yandex.ru', org: 'Яндекс', cat: 'Поиск' },
            { domain: 'ozon.ru', org: 'Ozon', cat: 'Маркет' },
            { domain: 'wildberries.ru', org: 'Wildberries', cat: 'Маркет' }
        ],

        // Фразы-маркеры апелляции к авторитету
        authorityPhrases: [
            { phrase: 'эксперты доказали', weight: 'Высокий' },
            { phrase: 'учёные выяснили', weight: 'Высокий' },
            { phrase: 'исследования показали', weight: 'Высокий' },
            { phrase: 'специалисты подтвердили', weight: 'Высокий' },
            { phrase: 'по данным экспертов', weight: 'Средний' },
            { phrase: 'ведущие аналитики', weight: 'Средний' },
            { phrase: 'британские учёные', weight: 'Высокий' },
            { phrase: 'клинически доказано', weight: 'Высокий' },
            { phrase: 'научно подтверждено', weight: 'Высокий' },
            { phrase: 'авторитетные источники', weight: 'Средний' },
            { phrase: 'по мнению экспертов', weight: 'Средний' },
            { phrase: 'одобрено специалистами', weight: 'Средний' },
            { phrase: 'рекомендовано врачами', weight: 'Высокий' },
            { phrase: 'статистика подтверждает', weight: 'Средний' }
        ],

        // Маркеры скрытых условий
        hiddenMarkers: ['*', '†', '‡', '¹', '²', '³', '⁴', '⁵', '~'],

        // Чувствительные поля форм
        sensitiveInputTypes: ['password', 'email', 'tel', 'credit-card'],
        sensitiveInputNames: ['password', 'passwd', 'pass', 'email', 'mail', 'phone', 'tel', 'card', 'cvv', 'ssn']
    },

    // ── UI ──
    ui: {
        authMode: 'login',
        currentTab: 'ext-tab-home',
        toastTimer: null
    }
};