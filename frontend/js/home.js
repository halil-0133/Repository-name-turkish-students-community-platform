function initHeroGallery() {
    const container = document.getElementById('heroGallery');
    const stage = document.getElementById('heroCollageStage');
    const modal = document.getElementById('imageModal');
    const modalImg = document.getElementById('modalImage');
    const closeBtn = document.getElementById('closeModal');
    if (!container || !modal) return;

    const photos = container.querySelectorAll('.hero-collage__photo');

    photos.forEach((photo) => {
        photo.addEventListener('click', () => {
            const img = photo.querySelector('img');
            if (!img) return;
            modalImg.src = img.src;
            modalImg.alt = img.alt;
            modal.classList.add('is-open');
            document.body.style.overflow = 'hidden';
        });
    });

    const closeModal = () => {
        modal.classList.remove('is-open');
        document.body.style.overflow = '';
    };

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    });

    if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    stage.addEventListener('mousemove', (e) => {
        const rect = stage.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        photos.forEach((photo) => {
            const depth = parseFloat(photo.dataset.depth) || 10;
            const moveX = x * depth * 0.35;
            const moveY = y * depth * 0.35;
            photo.style.setProperty('--parallax-x', `${moveX}px`);
            photo.style.setProperty('--parallax-y', `${moveY}px`);
        });
    });

    stage.addEventListener('mouseleave', () => {
        photos.forEach((photo) => {
            photo.style.setProperty('--parallax-x', '0px');
            photo.style.setProperty('--parallax-y', '0px');
        });
    });
}

function initHomeMap() {
    const mapEl = document.getElementById('eventsMap');
    if (!mapEl || typeof Maps === 'undefined') return;

    window.mapsInstance = new Maps();
    window.mapsInstance.initMap('eventsMap', {
        zoom: 6,
        center: [52.2297, 21.0122]
    });

    const mapSection = document.querySelector('.home-map-section');
    if (mapSection) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting && window.mapsInstance) {
                    setTimeout(() => window.mapsInstance.refreshSize(), 200);
                }
            });
        }, { threshold: 0.15 });
        observer.observe(mapSection);
    }

    const locateBtn = document.getElementById('mapLocateBtn');
    if (locateBtn) {
        locateBtn.addEventListener('click', () => {
            if (window.mapsInstance) window.mapsInstance.getUserLocation();
        });
    }
}

function animateHomeStats() {
    document.querySelectorAll('.stat-number[data-target]').forEach((stat) => {
        const target = parseInt(stat.getAttribute('data-target'), 10);
        const duration = 1500;
        const step = target / (duration / 16);
        let current = 0;
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            stat.textContent = Math.floor(current).toLocaleString();
        }, 16);
    });
}

function setupHomeSearch() {
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    if (!searchForm) return;

    const reload = () => {
        if (window.eventsInstance) window.eventsInstance.loadEvents();
    };

    const debouncedSearch = Utils.debounce(reload, 300);
    searchInput.addEventListener('input', debouncedSearch);
    categoryFilter.addEventListener('change', reload);
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        reload();
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    if (!document.getElementById('eventsGrid')) return;

    initHeroGallery();
    initHomeMap();

    window.eventsInstance = new Events();
    try {
        await window.eventsInstance.loadEvents();
        if (window.mapsInstance && window.eventsInstance.events) {
            window.mapsInstance.updateEvents(window.eventsInstance.events);
        }
    } catch (error) {
        console.error('Error loading events:', error);
    }

    setupHomeSearch();

    const statsSection = document.querySelector('.home-stats');
    if (statsSection) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateHomeStats();
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        observer.observe(statsSection);
    }
});
