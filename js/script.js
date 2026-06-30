document.addEventListener('DOMContentLoaded', () => {
    const mobileMenu = document.getElementById('mobile-menu');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const header = document.querySelector('.header');
    const sections = document.querySelectorAll('section');
    const statsSection = document.querySelector('.about-section');
    const stats = document.querySelectorAll('.stat-number');
    const form = document.getElementById('appointment-form');
    const formMessage = document.getElementById('form-message');
    const dateInput = document.getElementById('date');
    const yearSpan = document.getElementById('current-year');
    const themeToggle = document.getElementById('theme-toggle');

    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    const applyTheme = (theme) => {
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);

        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
            }
            themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
        }
    };

    const savedTheme = localStorage.getItem('theme');
    const preferredTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    applyTheme(savedTheme || preferredTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(currentTheme);
        });
    }

    if (mobileMenu && navMenu) {
        mobileMenu.addEventListener('click', () => {
            const isOpen = mobileMenu.classList.toggle('active');
            navMenu.classList.toggle('active', isOpen);
            mobileMenu.setAttribute('aria-expanded', isOpen);
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('active');
                navMenu.classList.remove('active');
                mobileMenu.setAttribute('aria-expanded', 'false');
            });
        });
    }

    window.addEventListener('scroll', () => {
        if (header) {
            if (window.scrollY > 50) {
                header.style.padding = '0.8rem 0';
                header.style.backgroundColor = 'rgba(18, 18, 20, 0.98)';
            } else {
                header.style.padding = '1.2rem 0';
                header.style.backgroundColor = 'rgba(18, 18, 20, 0.95)';
            }
        }

        let currentSection = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (window.scrollY >= sectionTop - 150) {
                currentSection = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    });

    let animated = false;
    const animateStats = () => {
        stats.forEach(stat => {
            const target = Number(stat.getAttribute('data-target')) || 0;
            const duration = 1200;
            const startTime = performance.now();

            const updateCount = (timestamp) => {
                const progress = Math.min((timestamp - startTime) / duration, 1);
                const value = Math.floor(progress * target);
                stat.textContent = value;

                if (progress < 1) {
                    requestAnimationFrame(updateCount);
                } else {
                    stat.textContent = target;
                }
            };

            requestAnimationFrame(updateCount);
        });
    };

    if (statsSection && stats.length) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !animated) {
                    animateStats();
                    animated = true;
                }
            });
        }, { threshold: 0.3 });

        observer.observe(statsSection);
    }

    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }

    if (form) {
        form.addEventListener('submit', (event) => {
            event.preventDefault();

            const name = document.getElementById('name')?.value.trim() || '';
            const phone = document.getElementById('phone')?.value.trim() || '';
            const service = document.getElementById('service-type')?.value || '';
            const date = dateInput?.value || '';
            const serviceLabel = {
                mantenimiento: 'Mantenimiento General',
                diagnosis: 'Diagnosis Electrónica',
                mecanica: 'Mecánica General',
                otros: 'Otros / Presupuesto'
            }[service] || service;

            if (!name || !phone || !service || !date) {
                formMessage.className = 'form-message success';
                formMessage.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Completa todos los campos para confirmar tu solicitud.';
                formMessage.style.display = 'block';
                return;
            }

            formMessage.className = 'form-message success';
            formMessage.innerHTML = `<i class="fa-solid fa-circle-check"></i> ¡Gracias, <strong>${name}</strong>! Hemos registrado tu solicitud para <strong>${serviceLabel}</strong> el día <strong>${date}</strong>. Nos pondremos en contacto contigo al <strong>${phone}</strong> en breve.`;
            formMessage.style.display = 'block';
            form.reset();

            if (dateInput) {
                dateInput.setAttribute('min', new Date().toISOString().split('T')[0]);
            }

            clearTimeout(window.formMessageTimeout);
            window.formMessageTimeout = setTimeout(() => {
                formMessage.style.display = 'none';
            }, 8000);
        });
    }
});