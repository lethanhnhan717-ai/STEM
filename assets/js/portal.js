// Cấu hình các mô phỏng
const SIMULATIONS = {
    cooking: {
        id: 'cooking',
        title: 'Nước Sôi & Chuyển Động Brown',
        icon: '🍳',
        file: 'Cooking.html',
        badge: 'Three.js 3D & Dẫn nhiệt',
        badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
        tag: 'Nhiệt học & Thuyết Động học Phân tử'
    },
    drunk: {
        id: 'drunk',
        title: 'Gã Say Rượu (Random Walk)',
        icon: '🍻',
        file: 'Drunk.html',
        badge: 'Plotly & 1D/2D/3D',
        badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
        tag: 'Toán học & Xác suất thống kê'
    },
    oil: {
        id: 'oil',
        title: 'Sự Cố Tràn Dầu Trên Mặt Biển',
        icon: '🛢️',
        file: 'Oil.html',
        badge: 'Three.js SPDE Fluid',
        badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
        tag: 'Môi trường & Động lực chất lưu SPDE'
    },
    weather: {
        id: 'weather',
        title: 'Dự Báo Siêu Bão SPDE 3D',
        icon: '🌪️',
        file: 'WeatherForecast.html',
        badge: 'Globe.gl Sphere 3D',
        badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
        tag: 'Khí quyển & Xoáy bão Trái Đất 3D'
    },
    dust: {
        id: 'dust',
        title: 'Phát Tán Bụi Mịn PM2.5 Tại TP.HCM (SPDE)',
        icon: '🌫️',
        file: 'Dust.html',
        badge: 'Bản đồ TP.HCM 2D/3D',
        badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        tag: 'Khí quyển Đô thị TP.HCM & 5 Câu Dự Đoán'
    }
};

let currentActiveSimId = null;
let currentBasePath = './simulations/'; // Mặc định thư mục simulations/

// Tự động nhận diện đường dẫn (Smart Path Detection)
async function autoDetectBasePath() {
    // 1. Kiểm tra nếu đang chạy qua HTTP/HTTPS (GitHub Pages hoặc Web Server)
    if (window.location.protocol.startsWith('http')) {
        for (const candidate of ['./simulations/', './', './Split/']) {
            try {
                const res = await fetch(candidate + 'Cooking.html', { method: 'HEAD' });
                if (res.ok) {
                    setBasePath(candidate);
                    return;
                }
            } catch(e) {}
        }
    }

    // 2. Dự phòng qua pathname (cho file:/// hoặc URL tĩnh)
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
    if (ind) ind.innerText = 'Đường dẫn tệp: ' + path;

    // Cập nhật các thẻ liên kết mở trực tiếp (direct links)
    Object.keys(SIMULATIONS).forEach(simId => {
        const link = document.getElementById(`link-direct-${simId}`);
        if (link) {
            link.href = currentBasePath + SIMULATIONS[simId].file;
        }
    });

    // Nếu đang trong Studio, cập nhật lại link mở tab riêng
    if (currentActiveSimId) {
        const ext = document.getElementById('studio-open-external');
        if (ext) ext.href = currentBasePath + SIMULATIONS[currentActiveSimId].file;
    }
}

function forceSwitchBasePath() {
    if (currentBasePath === './simulations/') {
        setBasePath('./');
    } else {
        setBasePath('./simulations/');
    }
    if (currentActiveSimId) {
        launchSimulation(currentActiveSimId);
    }
}

// Chuyển đổi giữa chế độ Cổng Tổng Quan (Hub) và Studio Mô Phỏng
function switchViewMode(mode) {
    const hubView = document.getElementById('view-hub');
    const studioView = document.getElementById('view-studio');
    const navBtns = document.querySelectorAll('.nav-btn');

    navBtns.forEach(btn => {
        btn.className = 'nav-btn px-3 py-1.5 rounded-xl font-medium text-slate-400 hover:text-slate-200 transition-all flex items-center gap-1.5';
    });

    if (mode === 'hub') {
        hubView.classList.remove('hidden');
        studioView.classList.add('hidden');
        document.getElementById('nav-hub').className = 'nav-btn px-3 py-1.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 text-white bg-indigo-600 shadow-md';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        hubView.classList.add('hidden');
        studioView.classList.remove('hidden');
        const activeNav = document.getElementById(`nav-${mode}`);
        if (activeNav) {
            activeNav.className = 'nav-btn px-3 py-1.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 text-white bg-indigo-600 shadow-md';
        }
    }
}

// Khởi chạy một mô phỏng trong Studio
function launchSimulation(simId) {
    const sim = SIMULATIONS[simId];
    if (!sim) return;

    currentActiveSimId = simId;
    switchViewMode(simId);

    // Cập nhật thông tin trên thanh công cụ Studio
    document.getElementById('studio-icon').innerText = sim.icon;
    document.getElementById('studio-title').innerText = sim.title;
    document.getElementById('studio-tag').innerText = sim.tag;

    const badge = document.getElementById('studio-badge');
    badge.innerText = sim.badge;
    badge.className = `border text-[10px] px-2 py-0.5 rounded-full font-semibold ${sim.badgeClass}`;

    const externalLink = document.getElementById('studio-open-external');
    externalLink.href = currentBasePath + sim.file;

    // Hiện loader và nạp iframe
    const loader = document.getElementById('studio-loading');
    loader.style.opacity = '1';
    loader.style.pointerEvents = 'auto';

    const frame = document.getElementById('simulation-frame');
    const targetUrl = currentBasePath + sim.file;

    // Chỉ cập nhật nếu URL thay đổi để tránh tải lại không cần thiết
    if (frame.src !== targetUrl && !frame.src.endsWith(targetUrl)) {
        frame.src = targetUrl;
    } else {
        // Đã tải sẵn thì ẩn loader
        setTimeout(() => {
            loader.style.opacity = '0';
            loader.style.pointerEvents = 'none';
        }, 300);
    }
}

function onFrameLoaded() {
    const loader = document.getElementById('studio-loading');
    if (loader) {
        setTimeout(() => {
            loader.style.opacity = '0';
            loader.style.pointerEvents = 'none';
        }, 400);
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

// Đổi chế độ thiết bị giả lập (Device Switcher)
function setStudioDevice(dev) {
    const wrapper = document.getElementById('device-wrapper');
    const btnDesk = document.getElementById('dev-desktop');
    const btnTab = document.getElementById('dev-tablet');
    const btnMob = document.getElementById('dev-mobile');

    [btnDesk, btnTab, btnMob].forEach(b => {
        b.className = 'px-2.5 py-1 rounded-lg text-slate-400 hover:text-white transition';
    });

    wrapper.className = '';
    if (dev === 'desktop') {
        wrapper.className = 'device-desktop relative transition-all duration-300';
        btnDesk.className = 'px-2.5 py-1 rounded-lg text-white bg-indigo-600 font-medium transition';
    } else if (dev === 'tablet') {
        wrapper.className = 'device-tablet relative transition-all duration-300';
        btnTab.className = 'px-2.5 py-1 rounded-lg text-white bg-indigo-600 font-medium transition';
    } else if (dev === 'mobile') {
        wrapper.className = 'device-mobile relative transition-all duration-300';
        btnMob.className = 'px-2.5 py-1 rounded-lg text-white bg-indigo-600 font-medium transition';
    }
}

// Toàn màn hình (Fullscreen API)
function toggleStudioFullscreen() {
    const stage = document.getElementById('studio-stage');
    if (!document.fullscreenElement) {
        if (stage.requestFullscreen) {
            stage.requestFullscreen();
        } else if (stage.webkitRequestFullscreen) {
            stage.webkitRequestFullscreen();
        }
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

// Đóng/Mở Modal
function toggleModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    if (modal.classList.contains('hidden')) {
        modal.classList.remove('hidden');
    } else {
        modal.classList.add('hidden');
    }
}

// Tự động kiểm tra URL hash để nhảy vào mô phỏng tương ứng
// Ví dụ: #cooking hoặc #drunk hoặc #oil
function checkUrlHash() {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    if (SIMULATIONS[hash]) {
        launchSimulation(hash);
    }
}

// Khởi động khi tải xong trang
window.addEventListener('DOMContentLoaded', async () => {
    await autoDetectBasePath();
    checkUrlHash();
});

window.addEventListener('hashchange', checkUrlHash);
