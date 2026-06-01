class InteractionManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupMobileNav();
        this.setupScrollAnimations();
    }

    setupMobileNav() {
        const toggle = document.getElementById('navToggle');
        const links = document.getElementById('navLinks');
        if (!toggle || !links) return;

        toggle.addEventListener('click', () => {
            const open = links.classList.toggle('is-open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });

        links.querySelectorAll('.nav-link').forEach((link) => {
            link.addEventListener('click', () => {
                links.classList.remove('is-open');
                toggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    setupScrollAnimations() {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate-in');
                    }
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
        );

        document.querySelectorAll('.scroll-animate').forEach((el) => {
            observer.observe(el);
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new InteractionManager();
});
