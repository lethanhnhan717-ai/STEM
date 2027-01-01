/* Interactive logic for the STEM Simulation Studio portal:
   4-scale cognitive showcase, de-carded directory filter, Studio iframe runner, and accessible dialogs. */

const SIMULATIONS = {
  cooking: {
    id: 'cooking',
    title: 'Đun Nước & Chuyển Động Hạt',
    file: 'Cooking.html',
    badge: 'Vĩ mô & 3D',
    tag: 'Nhiệt học',
    accent: '#b83b0a'
  },
  drunk: {
    id: 'drunk',
    title: 'Bước Đi Ngẫu Nhiên',
    file: 'Drunk.html',
    badge: '1D / 2D / 3D',
    tag: 'Xác suất & Đô thị',
    accent: '#4338ca'
  },
  oil: {
    id: 'oil',
    title: 'Vết Dầu Loang Trên Biển',
    file: 'Oil.html',
    badge: '3D & Bản đồ',
    tag: 'Môi trường biển',
    accent: '#0d637b'
  },
  weather: {
    id: 'weather',
    title: 'Quỹ Đạo Bão 3D',
    file: 'WeatherForecast.html',
    badge: 'Quả địa cầu 3D',
    tag: 'Khí tượng',
    accent: '#075985'
  },
  dust: {
    id: 'dust',
    title: 'Bụi Mịn PM2.5 Tại TP.HCM',
    file: 'Dust.html',
    badge: 'Bản đồ TP.HCM',
    tag: 'Không khí đô thị',
    accent: '#166534'
  },
  fire: {
    id: 'fire',
    title: 'Cháy Rừng 2D & 3D',
    file: 'Fire.html',
    badge: '2D & 3D',
    tag: 'Lâm nghiệp & Môi trường',
    accent: '#9a3412'
  }
};

const SHOWCASE_STAGES = {
  cooking: {
    code: 'TẦNG 01 / VI MÔ HẠT ĐƠN LẺ',
    eq: 'dx_i = v_i dt,   <v_i^2> ~ k_B T / m',
    title: 'Đun Nước & Chuyển Động Brown 3D',
    desc: 'Phóng to từ nồi nước trên bếp vào buồng hạt 3D để quan sát va chạm nhiệt hỗn loạn: từng hạt đi gấp khúc ngẫu nhiên ngay cả khi nhiệt độ toàn nồi đã đạt cân bằng.',
    hint: 'Buổi 1 · Phá ngộ nhận hạt tự đi có chủ đích & cân bằng tĩnh',
    svg: `
      <rect x="64" y="20" width="332" height="132" rx="10" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" fill="rgba(255,255,255,0.03)"/>
      <rect x="68" y="106" width="324" height="42" rx="6" fill="rgba(232,165,90,0.14)"/>
      <polyline points="118,126 148,96 134,64 182,74 214,44 256,80 242,114 298,88 336,56" stroke="#e08b6f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="118" cy="126" r="5" fill="#e8a55a"/>
      <circle cx="214" cy="44" r="6" fill="#e08b6f"/>
      <circle cx="336" cy="56" r="5.5" fill="#faf9f5"/>
      <circle cx="164" cy="122" r="4" fill="rgba(255,255,255,0.34)"/>
      <circle cx="276" cy="126" r="4.5" fill="rgba(255,255,255,0.34)"/>
      <circle cx="156" cy="46" r="3.8" fill="rgba(255,255,255,0.28)"/>
      <circle cx="312" cy="112" r="4" fill="rgba(255,255,255,0.28)"/>
      <rect x="134" y="160" width="192" height="6" rx="3" fill="#e08b6f"/>
    `
  },
  drunk: {
    code: 'TẦNG 02 / TẬP HỢP MẪU & XÍCH MARKOV',
    eq: 'd_RMS(t) = sqrt(t),   P_home(t) -> Q^t (M = 60 -> 1.000)',
    title: 'Bước Đi Ngẫu Nhiên & Hội Tụ Phân Bố',
    desc: 'Tăng số người xuất phát từ 1 lên 1.000 mẫu để thấy sự hỗn loạn của từng cá thể kết tinh thành phân bố xác suất ổn định khớp với ma trận chuyển trạng thái Markov.',
    hint: 'Buổi 2 đến Buổi 3 · Quy luật căn bậc hai & bẫy tường chữ U',
    svg: `
      <line x1="56" y1="94" x2="254" y2="94" stroke="rgba(255,255,255,0.18)" stroke-width="1.2"/>
      <line x1="155" y1="20" x2="155" y2="168" stroke="rgba(255,255,255,0.18)" stroke-width="1.2"/>
      <circle cx="155" cy="94" r="34" stroke="rgba(255,255,255,0.22)" stroke-dasharray="4 4"/>
      <circle cx="155" cy="94" r="64" stroke="rgba(255,255,255,0.15)" stroke-dasharray="4 4"/>
      <polyline points="155,94 175,94 175,72 198,72 198,104 222,104 222,58" stroke="#62aef0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="155,94 135,94 135,116 114,116 114,82 96,82" stroke="rgba(255,255,255,0.42)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="155" cy="94" r="4.5" fill="#ffffff"/>
      <circle cx="222" cy="58" r="5.5" fill="#62aef0"/>
      <rect x="292" y="122" width="18" height="32" rx="2" fill="rgba(98,174,240,0.38)"/>
      <rect x="316" y="88" width="18" height="66" rx="2" fill="rgba(98,174,240,0.62)"/>
      <rect x="340" y="54" width="18" height="100" rx="2" fill="#62aef0"/>
      <rect x="364" y="78" width="18" height="76" rx="2" fill="rgba(98,174,240,0.68)"/>
      <rect x="388" y="114" width="18" height="40" rx="2" fill="rgba(98,174,240,0.42)"/>
      <path d="M292 138 C 314 102, 336 48, 352 50 C 370 52, 390 106, 412 138" stroke="#e8a55a" stroke-width="2" fill="none"/>
    `
  },
  dust: {
    code: 'TẦNG 03 / VĨ MÔ ĐÔ THỊ (BỐI CẢNH LÕI)',
    eq: 'dC = [div(K grad C) - div(u C) - lambda C + S] dt + sigma(C) dW',
    title: 'Bụi Mịn PM2.5 Tại TP.HCM',
    desc: 'Kết hợp trường gió Navier-Stokes 2D quanh cao ốc, nguồn xe di động và tường cây xanh hấp thụ để phân tích điểm nóng ô nhiễm cục bộ so với quy chuẩn QCVN 05:2023.',
    hint: 'Buổi 4 đến Buổi 6 · Tích hợp 5 câu dự đoán POE',
    svg: `
      <path d="M-10 154 C 74 140, 140 172, 224 148 C 306 126, 370 154, 470 130" stroke="rgba(93,184,166,0.25)" stroke-width="16" stroke-linecap="round"/>
      <ellipse cx="252" cy="92" rx="146" ry="44" transform="rotate(-7 252 92)" fill="rgba(93,184,114,0.14)"/>
      <ellipse cx="192" cy="98" rx="86" ry="26" transform="rotate(-7 192 98)" fill="rgba(232,165,90,0.24)"/>
      <ellipse cx="134" cy="104" rx="34" ry="14" transform="rotate(-7 134 104)" fill="rgba(224,139,111,0.46)"/>
      <path d="M54 106 C 118 100, 166 94, 214 68 C 258 46, 324 54, 412 46" stroke="rgba(255,255,255,0.58)" stroke-width="1.8" stroke-dasharray="6 5" stroke-linecap="round"/>
      <rect x="210" y="72" width="24" height="58" rx="3" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.44)" stroke-width="1.4"/>
      <rect x="246" y="50" width="28" height="80" rx="3" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.44)" stroke-width="1.4"/>
      <rect x="286" y="82" width="22" height="48" rx="3" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.44)" stroke-width="1.4"/>
      <circle cx="120" cy="106" r="6.5" fill="#e08b6f"/>
      <circle cx="120" cy="106" r="13" stroke="#e08b6f" stroke-opacity="0.5" stroke-width="1.5"/>
      <rect x="336" y="54" width="88" height="26" rx="6" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.32)"/>
      <text x="350" y="71" fill="#faf9f5" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600">AQI 142</text>
    `
  },
  fire: {
    code: 'TẦNG 04 / CHUYỂN GIAO HỆ PHI TUYẾN',
    eq: 'd theta = [div(D_eff(T) grad theta) - v·grad theta + q Psi(T)Y - alpha theta] dt + dJ_spot',
    title: 'Cháy Rừng 2D & 3D',
    desc: 'Khảo sát điểm rẽ nhánh tắt lửa khi độ ẩm vượt 26% và sự thất bại của dự báo tất định khi tàn lửa bay ngẫu nhiên phóng vượt qua băng cản lửa rộng 9 m.',
    hint: 'Hoạt động chuyển giao Buổi 6 & Đề tài KHKT · 5 câu POE',
    svg: `
      <path d="M10 156 C 96 118, 174 42, 266 46 C 348 50, 404 108, 456 132" stroke="rgba(255,255,255,0.22)" stroke-width="1.4"/>
      <path d="M276 22 L 306 164" stroke="rgba(255,255,255,0.75)" stroke-width="8" stroke-linecap="round"/>
      <path d="M76 136 C 92 84, 154 56, 218 68 C 254 75, 262 114, 238 142 C 210 170, 108 172, 76 136 Z" fill="rgba(224,139,111,0.22)"/>
      <path d="M214 66 C 246 72, 264 98, 254 128 C 246 148, 222 158, 198 160" stroke="#e08b6f" stroke-width="4" stroke-linecap="round"/>
      <path d="M250 82 C 288 64, 326 64, 358 78" stroke="#e8a55a" stroke-width="1.8" stroke-dasharray="4 4" stroke-linecap="round"/>
      <circle cx="354" cy="78" r="4.5" fill="#e8a55a"/>
      <circle cx="376" cy="96" r="3.5" fill="#e08b6f"/>
      <polygon points="374,118 364,142 384,142" fill="rgba(93,184,114,0.68)"/>
      <polygon points="402,108 390,136 414,136" fill="rgba(93,184,114,0.68)"/>
    `
  }
};

let currentActiveSimId = null;
let currentBasePath = './simulations/';
let lastModalTrigger = null;
let frameLoadWatchdog = null;

function selectShowcaseStage(stageId) {
  const stage = SHOWCASE_STAGES[stageId];
  if (!stage) return;

  document.querySelectorAll('.showcase-tab').forEach((tab) => {
    const active = tab.getAttribute('data-stage') === stageId;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
    tab.setAttribute('tabindex', active ? '0' : '-1');
  });

  const panel = document.getElementById('showcasePanel');
  if (panel) panel.setAttribute('aria-labelledby', `stage-tab-${stageId}`);

  const codeEl = document.getElementById('showcaseScaleCode');
  const eqEl = document.getElementById('showcaseEquation');
  const titleEl = document.getElementById('showcaseTitle');
  const descEl = document.getElementById('showcaseDesc');
  const hintEl = document.getElementById('showcaseHint');
  const svgEl = document.getElementById('showcaseSvg');
  const btnEl = document.getElementById('showcaseLaunchBtn');

  if (codeEl) codeEl.textContent = stage.code;
  if (eqEl) eqEl.textContent = stage.eq;
  if (titleEl) titleEl.textContent = stage.title;
  if (descEl) descEl.textContent = stage.desc;
  if (hintEl) hintEl.textContent = stage.hint;
  if (svgEl) svgEl.innerHTML = stage.svg;
  if (btnEl) {
    btnEl.onclick = () => launchSimulation(stageId);
  }
}

function bindShowcaseTabKeyboard() {
  const tabList = document.querySelector('.showcase-tabs');
  if (!tabList) return;
  const order = ['cooking', 'drunk', 'dust', 'fire'];

  tabList.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const activeTab = tabList.querySelector('.showcase-tab.active');
    const currentId = activeTab ? activeTab.getAttribute('data-stage') : 'dust';
    const idx = Math.max(0, order.indexOf(currentId));
    const nextIdx = e.key === 'ArrowRight' ? (idx + 1) % order.length : (idx - 1 + order.length) % order.length;
    const nextId = order[nextIdx];
    selectShowcaseStage(nextId);
    const nextBtn = document.getElementById(`stage-tab-${nextId}`);
    if (nextBtn) nextBtn.focus();
    e.preventDefault();
  });
}

function filterCatalog(category) {
  const cards = document.querySelectorAll('#sim-grid .sim-card');
  const pills = document.querySelectorAll('.filter-pills .filter-pill');
  const countLabel = document.getElementById('catalog-count-label');
  const flagshipWrap = document.getElementById('flagshipPair');
  const ledgerWrap = document.getElementById('ledgerWrap');
  const emptyState = document.getElementById('catalog-empty-state');

  pills.forEach((pill) => {
    const active = pill.getAttribute('data-filter') === category;
    pill.classList.toggle('active', active);
    pill.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  let visibleCount = 0;
  let flagshipVisible = 0;
  let ledgerVisible = 0;

  cards.forEach((card) => {
    const cardCat = card.getAttribute('data-category');
    const hasQuiz = card.getAttribute('data-quiz') === 'true';
    const show = category === 'all' || (category === 'quiz' && hasQuiz) || cardCat === category;

    card.classList.toggle('hidden', !show);
    if (show) {
      visibleCount++;
      if (card.classList.contains('flagship-item')) flagshipVisible++;
      else ledgerVisible++;
    }
  });

  if (flagshipWrap) flagshipWrap.classList.toggle('hidden', flagshipVisible === 0);
  if (ledgerWrap) ledgerWrap.classList.toggle('hidden', ledgerVisible === 0);
  if (emptyState) emptyState.classList.toggle('hidden', visibleCount > 0);

  if (countLabel) {
    countLabel.textContent = `Hiển thị ${visibleCount} / ${cards.length} bài`;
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
  if (label) label.textContent = path;
  if (ind) ind.textContent = 'Thư mục nguồn: ' + path;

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

function jumpToPortalSection(sectionId, event) {
  if (event) event.preventDefault();
  switchViewMode('hub');
  const target = document.getElementById(sectionId);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function switchViewMode(mode) {
  const shell = document.querySelector('.portal-shell');
  const hubView = document.getElementById('view-hub');
  const studioView = document.getElementById('view-studio');
  const hubBtn = document.getElementById('nav-hub');

  if (mode === 'hub') {
    if (shell) shell.classList.remove('in-studio');
    if (hubView) hubView.classList.remove('hidden');
    if (studioView) studioView.classList.add('hidden');
    if (hubBtn) hubBtn.classList.add('active');
    if (window.location.hash && SIMULATIONS[window.location.hash.replace('#', '').toLowerCase()]) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  } else {
    if (shell) shell.classList.add('in-studio');
    if (hubView) hubView.classList.add('hidden');
    if (studioView) studioView.classList.remove('hidden');
    if (hubBtn) hubBtn.classList.remove('active');
  }
}

function launchSimulation(simId) {
  const sim = SIMULATIONS[simId];
  if (!sim) return;

  currentActiveSimId = simId;
  closeMobileDrawer();
  switchViewMode(simId);

  const titleEl = document.getElementById('studio-title');
  const tagEl = document.getElementById('studio-tag');
  const badgeEl = document.getElementById('studio-badge');
  const dotEl = document.getElementById('studio-dot');
  const externalLink = document.getElementById('studio-open-external');
  const selectEl = document.getElementById('studio-sim-select');
  const errEl = document.getElementById('studio-error');

  if (titleEl) titleEl.textContent = sim.title;
  if (tagEl) tagEl.textContent = sim.tag;
  if (badgeEl) badgeEl.textContent = sim.badge;
  if (dotEl && sim.accent) dotEl.style.background = sim.accent;
  if (externalLink) externalLink.href = currentBasePath + sim.file;
  if (selectEl && selectEl.value !== simId) selectEl.value = simId;
  if (errEl) errEl.classList.add('hidden');

  const loader = document.getElementById('studio-loading');
  if (loader) {
    loader.style.opacity = '1';
    loader.style.pointerEvents = 'auto';
  }

  const frame = document.getElementById('simulation-frame');
  const targetUrl = currentBasePath + sim.file;

  if (frameLoadWatchdog) clearTimeout(frameLoadWatchdog);
  frameLoadWatchdog = setTimeout(() => {
    if (loader && loader.style.opacity !== '0' && errEl) {
      errEl.classList.remove('hidden');
    }
  }, 10000);

  if (frame && frame.src !== targetUrl && !frame.src.endsWith(targetUrl)) {
    frame.src = targetUrl;
  } else {
    onFrameLoaded();
  }
}

function onFrameLoaded() {
  if (frameLoadWatchdog) {
    clearTimeout(frameLoadWatchdog);
    frameLoadWatchdog = null;
  }

  const loader = document.getElementById('studio-loading');
  const errEl = document.getElementById('studio-error');
  if (errEl) errEl.classList.add('hidden');
  if (loader) {
    setTimeout(() => {
      loader.style.opacity = '0';
      loader.style.pointerEvents = 'none';
    }, 180);
  }

  const frame = document.getElementById('simulation-frame');
  if (frame && frame.contentWindow) {
    if (typeof getStemTheme === 'function') {
      try {
        frame.contentWindow.postMessage(
          {
            type: 'stem-theme-sync',
            theme: getStemTheme(),
            palette: typeof getStemPalette === 'function' ? getStemPalette() : 'claude'
          },
          '*'
        );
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
  const errEl = document.getElementById('studio-error');
  if (errEl) errEl.classList.add('hidden');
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

  if (!wrapper) return;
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
  if (!stage) return;
  if (!document.fullscreenElement) {
    if (stage.requestFullscreen) stage.requestFullscreen();
    else if (stage.webkitRequestFullscreen) stage.webkitRequestFullscreen();
  } else if (document.exitFullscreen) {
    document.exitFullscreen();
  }
}

function toggleMobileDrawer() {
  const drawer = document.getElementById('mobileNavDrawer');
  const btn = document.getElementById('mobileMenuBtn');
  if (!drawer || !btn) return;
  const willOpen = drawer.classList.contains('hidden');
  drawer.classList.toggle('hidden', !willOpen);
  btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  if (willOpen) {
    const firstItem = drawer.querySelector('.mobile-nav-item');
    if (firstItem) firstItem.focus();
  }
}

function closeMobileDrawer() {
  const drawer = document.getElementById('mobileNavDrawer');
  const btn = document.getElementById('mobileMenuBtn');
  if (drawer && !drawer.classList.contains('hidden')) {
    drawer.classList.add('hidden');
  }
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

function toggleModal(id, triggerEl) {
  const modal = document.getElementById(id);
  if (!modal) return;
  const willOpen = modal.classList.contains('hidden');

  if (willOpen) {
    lastModalTrigger = triggerEl || document.activeElement;
    modal.classList.remove('hidden');
    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  } else {
    modal.classList.add('hidden');
    if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
      lastModalTrigger.focus();
      lastModalTrigger = null;
    }
  }
}

function onModalBackdropClick(event, id) {
  if (event.target && event.target.id === id) {
    toggleModal(id);
  }
}

function trapModalTabKey(e) {
  const openModal = document.querySelector('.modal-backdrop:not(.hidden)');
  if (!openModal) return;

  if (e.key === 'Escape') {
    toggleModal(openModal.id);
    e.preventDefault();
    return;
  }

  if (e.key !== 'Tab') return;
  const focusables = Array.from(
    openModal.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')
  );
  if (focusables.length === 0) return;

  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    last.focus();
    e.preventDefault();
  } else if (!e.shiftKey && document.activeElement === last) {
    first.focus();
    e.preventDefault();
  }
}

function checkUrlHash() {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (SIMULATIONS[hash]) {
    launchSimulation(hash);
  }
}

window.addEventListener('DOMContentLoaded', async () => {
  selectShowcaseStage('dust');
  bindShowcaseTabKeyboard();

  document.addEventListener('keydown', (e) => {
    trapModalTabKey(e);
    if (e.key === 'Escape') {
      const drawer = document.getElementById('mobileNavDrawer');
      const btn = document.getElementById('mobileMenuBtn');
      if (drawer && !drawer.classList.contains('hidden')) {
        closeMobileDrawer();
        if (btn) btn.focus();
      }
    }
  });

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
