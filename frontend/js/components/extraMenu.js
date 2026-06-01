class ExtraMenu {
    constructor() {
        this.menuBtn = document.getElementById('extraMenuBtn');
        this.menu = document.getElementById('extraMenu');
        if (!this.menuBtn || !this.menu) return;
        this.isOpen = false;
        this.init();
    }

    init() {
        this.menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleMenu();
        });

        document.addEventListener('click', (e) => {
            if (!this.menuBtn.contains(e.target) && !this.menu.contains(e.target)) {
                this.closeMenu();
            }
        });
    }

    toggleMenu() {
        if (this.isOpen) {
            this.closeMenu();
        } else {
            this.openMenu();
        }
    }

    openMenu() {
        this.isOpen = true;
        this.menu.classList.add('is-open');
        this.menuBtn.setAttribute('aria-expanded', 'true');
    }

    closeMenu() {
        this.isOpen = false;
        this.menu.classList.remove('is-open');
        this.menuBtn.setAttribute('aria-expanded', 'false');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.extraMenu = new ExtraMenu();
});
