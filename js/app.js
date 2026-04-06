/* ═══════════════════════════════════════════════
   ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ
   Цифровой Иммунитет v2.0
   ═══════════════════════════════════════════════ */

const App = {

    init() {
        // ── Инициализация всех модулей ──
        Navigation.init();
        Auth.init();
        Extension.init();
        Settings.init();
        Pro.init();
        Feedback.init();
        Whitelist.init();
        Customization.init();
        Demo.init();
        Patterns.init();

        // ── Частицы на стартовом экране ──
        App.initParticles();

        // ── Стартовый экран активен по умолчанию ──
        Navigation.showScreen('startScreen');

        console.log(
            '%c🛡️ Цифровой Иммунитет v2.0 %c Прототип загружен',
            'background: #3b82f6; color: #fff; padding: 4px 12px; border-radius: 4px 0 0 4px; font-weight: 700;',
            'background: #1e293b; color: #94a3b8; padding: 4px 12px; border-radius: 0 4px 4px 0;'
        );
    },

    // ═══════════════════════════════════
    // ЧАСТИЦЫ (Canvas)
    // ═══════════════════════════════════

    initParticles() {
        const canvas = Utils.$('#particlesCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let particles = [];
        let animationId = null;
        let mouseX = -1000;
        let mouseY = -1000;

        const PARTICLE_COUNT = 60;
        const MAX_DISTANCE = 120;
        const MOUSE_RADIUS = 150;

        // ── Ресайз ──
        function resize() {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        }

        // ── Создание частиц ──
        function createParticles() {
            particles = [];
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: (Math.random() - 0.5) * 0.5,
                    radius: Math.random() * 2 + 1,
                    opacity: Math.random() * 0.5 + 0.2,
                    color: Math.random() > 0.5
                        ? `rgba(59, 130, 246, ${Math.random() * 0.5 + 0.2})`
                        : `rgba(16, 185, 129, ${Math.random() * 0.4 + 0.1})`
                });
            }
        }

        // ── Расстояние ──
        function dist(a, b) {
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            return Math.sqrt(dx * dx + dy * dy);
        }

        // ── Отрисовка ──
        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Линии между близкими частицами
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const d = dist(particles[i], particles[j]);
                    if (d < MAX_DISTANCE) {
                        const alpha = (1 - d / MAX_DISTANCE) * 0.15;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(59, 130, 246, ${alpha})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }

            // Линии к курсору
            particles.forEach(p => {
                const d = dist(p, { x: mouseX, y: mouseY });
                if (d < MOUSE_RADIUS) {
                    const alpha = (1 - d / MOUSE_RADIUS) * 0.3;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(mouseX, mouseY);
                    ctx.strokeStyle = `rgba(16, 185, 129, ${alpha})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            });

            // Частицы
            particles.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.fill();
            });
        }

        // ── Физика ──
        function update() {
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;

                // Отталкивание от мыши
                const d = dist(p, { x: mouseX, y: mouseY });
                if (d < MOUSE_RADIUS && d > 0) {
                    const force = (MOUSE_RADIUS - d) / MOUSE_RADIUS * 0.02;
                    const angle = Math.atan2(p.y - mouseY, p.x - mouseX);
                    p.vx += Math.cos(angle) * force;
                    p.vy += Math.sin(angle) * force;
                }

                // Трение
                p.vx *= 0.99;
                p.vy *= 0.99;

                // Границы (wrap)
                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width) p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;
            });
        }

        // ── Цикл анимации ──
        function animate() {
            update();
            draw();
            animationId = requestAnimationFrame(animate);
        }

        // ── События ──
        window.addEventListener('resize', () => {
            resize();
            createParticles();
        });

        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouseX = e.clientX - rect.left;
            mouseY = e.clientY - rect.top;
        });

        canvas.addEventListener('mouseleave', () => {
            mouseX = -1000;
            mouseY = -1000;
        });

        // Тач
        canvas.addEventListener('touchmove', (e) => {
            const rect = canvas.getBoundingClientRect();
            const touch = e.touches[0];
            mouseX = touch.clientX - rect.left;
            mouseY = touch.clientY - rect.top;
        }, { passive: true });

        canvas.addEventListener('touchend', () => {
            mouseX = -1000;
            mouseY = -1000;
        });

        // ── Наблюдатель: останавливать анимацию когда экран не виден ──
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    if (!animationId) animate();
                } else {
                    if (animationId) {
                        cancelAnimationFrame(animationId);
                        animationId = null;
                    }
                }
            });
        }, { threshold: 0.1 });

        observer.observe(canvas);

        // ── Старт ──
        resize();
        createParticles();
        animate();
    }
};

// ═══════════════════════════════════
// ЗАПУСК
// ═══════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});