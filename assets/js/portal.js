// Cấu hình danh mục 6 mô phỏng STEM (kèm màu nhận diện)
const SIMULATIONS = {
    cooking: {
        id: 'cooking',
        title: 'Đun Nước & Chuyển Động Hạt',
        file: 'Cooking.html',
        badge: 'Vĩ mô & 3D',
        tag: 'Nhiệt học',
        accent: '#d9480f'
    },
    drunk: {
        id: 'drunk',
        title: 'Bước Đi Ngẫu Nhiên',
        file: 'Drunk.html',
        badge: '1D / 2D / 3D',
        tag: 'Xác suất & Đô thị',
        accent: '#4f46e5'
    },
    oil: {
        id: 'oil',
        title: 'Vết Dầu Loang Trên Biển',
        file: 'Oil.html',
        badge: '3D & Bản đồ',
        tag: 'Môi trường biển',
        accent: '#0e7490'
    },
    weather: {
        id: 'weather',
        title: 'Quỹ Đạo Bão 3D',
        file: 'WeatherForecast.html',
        badge: 'Quả địa cầu 3D',
        tag: 'Khí tượng',
        accent: '#0369a1'
    },
    dust: {
        id: 'dust',
        title: 'Bụi Mịn PM2.5 Tại TP.HCM',
        file: 'Dust.html',
        badge: 'Bản đồ TP.HCM',
        tag: 'Không khí đô thị',
        accent: '#15803d'
    },
    fire: {
        id: 'fire',
        title: 'Cháy Rừng 2D & 3D',
        file: 'Fire.html',
        badge: '2D & 3D',
        tag: 'Lâm nghiệp & Môi trường',
        accent: '#c2410c'
    }
};

let currentActiveSimId = null;
let currentBasePath = './simulations/';

function filterCatalog(category) {
    const grid = document.getElementById('sim-grid');
    const cards = document.querySelectorAll('#sim-grid .sim-card');
    const pills = document.querySelectorAll('.filter-pill');
    const countLabel = document.getElementById('catalog-count-label');

    pills.forEach((pill) => {
        pill.classList.toggle('active', pill.getAttribute('data-filter') === category);
    });

    if (grid) {
        grid.classList.toggle('is-filtered', category !== 'all');
    }

    let visibleCount = 0;
    cards.forEach((card) => {
        const cardCat = card.getAttribute('data-category');
        const hasQuiz = card.getAttribute('data-quiz') === 'true';
        const show =
            category === 'all' ||
            (category === 'quiz' && hasQuiz) ||
            cardCat === category;

        card.classList.toggle('hidden', !show);
        if (show) visibleCount++;
    });

    if (countLabel) {
        countLabel.innerText = `Hiển thị ${visibleCount} / ${cards.length} bài`;
    }
}

async function autoDetectBasePath() {
    if (window.location.protocol.startsWith('http')) {
        for (const candidate of ['./simulations/', './', './Split/']) {
            try {
                const res = await fetch(candidate + 'Cooking.html', { method: 'HEAD' });
                if (res.ok) {
                    setBasePath(candidate);
                    return;
                }
            } catch (e) {}
        }
    }

    const pathName = window.location.pathname.toLowerCase().replace(/\\/g, '/');
    if (pathName.includes('/simulations/') || pathName.includes('/split/')) {
        setBasePath('./');
    } else {
        setBasePath('./simulations/');
    }
}

function setBasePath(path) {
    currentBasePath = path;
    const label = document.getElementById('active-path-label');
    const ind = document.getElementById('path-indicator');
    if (label) label.innerText = path;
    if (ind) ind.innerText = 'Thư mục: ' + path;

    Object.keys(SIMULATIONS).forEach((simId) => {
        const link = document.getElementById(`link-direct-${simId}`);
        if (link) {
            link.href = currentBasePath + SIMULATIONS[simId].file;
        }
    });

    if (currentActiveSimId) {
        const ext = document.getElementById('studio-open-external');
        if (ext) ext.href = currentBasePath + SIMULATIONS[currentActiveSimId].file;
    }
}

function forceSwitchBasePath() {
    setBasePath(currentBasePath === './simulations/' ? './' : './simulations/');
    if (currentActiveSimId) {
        launchSimulation(currentActiveSimId);
    }
}

function switchViewMode(mode) {
    const shell = document.querySelector('.portal-shell');
    const hubView = document.getElementById('view-hub');
    const studioView = document.getElementById('view-studio');
    const navBtns = document.querySelectorAll('.nav-btn');

    navBtns.forEach((btn) => btn.classList.remove('active'));

    if (mode === 'hub') {
        if (shell) shell.classList.remove('in-studio');
        hubView.classList.remove('hidden');
        studioView.classList.add('hidden');
        const hubBtn = document.getElementById('nav-hub');
        if (hubBtn) hubBtn.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        if (shell) shell.classList.add('in-studio');
        hubView.classList.add('hidden');
        studioView.classList.remove('hidden');
        const activeNav = document.getElementById(`nav-${mode}`);
        if (activeNav) activeNav.classList.add('active');
    }
}

function launchSimulation(simId) {
    const sim = SIMULATIONS[simId];
    if (!sim) return;

    currentActiveSimId = simId;
    switchViewMode(simId);

    const titleEl = document.getElementById('studio-title');
    const tagEl = document.getElementById('studio-tag');
    const badgeEl = document.getElementById('studio-badge');
    const dotEl = document.getElementById('studio-dot');
    const externalLink = document.getElementById('studio-open-external');

    if (titleEl) titleEl.innerText = sim.title;
    if (tagEl) tagEl.innerText = sim.tag;
    if (badgeEl) badgeEl.innerText = sim.badge;
    if (dotEl && sim.accent) dotEl.style.background = sim.accent;
    if (externalLink) externalLink.href = currentBasePath + sim.file;

    const loader = document.getElementById('studio-loading');
    if (loader) {
        loader.style.opacity = '1';
        loader.style.pointerEvents = 'auto';
    }

    const frame = document.getElementById('simulation-frame');
    const targetUrl = currentBasePath + sim.file;

    if (frame.src !== targetUrl && !frame.src.endsWith(targetUrl)) {
        frame.src = targetUrl;
    } else if (loader) {
        setTimeout(() => {
            loader.style.opacity = '0';
            loader.style.pointerEvents = 'none';
        }, 250);
    }
}

function onFrameLoaded() {
    const loader = document.getElementById('studio-loading');
    if (loader) {
        setTimeout(() => {
            loader.style.opacity = '0';
            loader.style.pointerEvents = 'none';
        }, 250);
    }

    const frame = document.getElementById('simulation-frame');
    if (frame && frame.contentWindow) {
        if (typeof getStemTheme === 'function') {
            try {
                frame.contentWindow.postMessage({ type: 'stem-theme-sync', theme: getStemTheme() }, '*');
            } catch (e) {}
        }
        if (window.StemLogger && typeof window.StemLogger.getProfile === 'function') {
            try {
                frame.contentWindow.postMessage(
                    { type: 'stem-research-profile-sync', profile: window.StemLogger.getProfile() },
                    '*'
                );
            } catch (e) {}
        }
    }
}

function reloadActiveSimulation() {
    const frame = document.getElementById('simulation-frame');
    const loader = document.getElementById('studio-loading');
    if (loader) {
        loader.style.opacity = '1';
        loader.style.pointerEvents = 'auto';
    }
    if (frame) {
        frame.src = frame.src;
    }
}

function setStudioDevice(dev) {
    const wrapper = document.getElementById('device-wrapper');
    const btnDesk = document.getElementById('dev-desktop');
    const btnTab = document.getElementById('dev-tablet');
    const btnMob = document.getElementById('dev-mobile');

    [btnDesk, btnTab, btnMob].forEach((b) => {
        if (b) b.classList.remove('active');
    });

    if (dev === 'tablet') {
        wrapper.className = 'device-tablet';
        if (btnTab) btnTab.classList.add('active');
    } else if (dev === 'mobile') {
        wrapper.className = 'device-mobile';
        if (btnMob) btnMob.classList.add('active');
    } else {
        wrapper.className = 'device-desktop';
        if (btnDesk) btnDesk.classList.add('active');
    }
}

function toggleStudioFullscreen() {
    const stage = document.getElementById('studio-stage');
    if (!document.fullscreenElement) {
        if (stage.requestFullscreen) stage.requestFullscreen();
        else if (stage.webkitRequestFullscreen) stage.webkitRequestFullscreen();
    } else if (document.exitFullscreen) {
        document.exitFullscreen();
    }
}

function toggleModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.toggle('hidden');
}

function checkUrlHash() {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    if (SIMULATIONS[hash]) {
        launchSimulation(hash);
    }
}

window.addEventListener('DOMContentLoaded', async () => {
    if (window.StemLogger) {
        window.StemLogger.init({
            simId: 'portal',
            portalOnly: true,
            topbarContainerSelector: '.portal-actions'
        });
    }
    await autoDetectBasePath();
    checkUrlHash();
});

window.addEventListener('hashchange', checkUrlHash);
