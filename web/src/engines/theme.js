/* Synchronizes the 4 design palettes (Claude, Notion, Pinterest, Starbucks),
   Light/Dark appearance, range-slider progress fills, and chart colors across pages and iframes. */

const STEM_THEME_KEY = 'stem_ui_theme';
const STEM_PALETTE_KEY = 'stem_ui_palette';

const STEM_PALETTES = [
  { id: 'claude', label: 'Claude', swatch: '#cc785c', note: 'Kem ấm & chữ Serif biên tập' },
  { id: 'notion', label: 'Notion', swatch: '#0075de', note: 'Giấy sáng & chữ Inter tối giản' },
  { id: 'pinterest', label: 'Pinterest', swatch: '#e60023', note: ' Bo góc 16px & đỏ điểm nhấn' },
  { id: 'starbucks', label: 'Starbucks', swatch: '#006241', note: 'Xanh rừng, kem ấm & nút viên nang' }
];

const VALID_PALETTE_IDS = new Set(STEM_PALETTES.map((p) => p.id));

const ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
const ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';

function normalizePalette(palette) {
  return VALID_PALETTE_IDS.has(palette) ? palette : 'claude';
}

function getStemTheme() {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') return attr;
  try {
    const saved = localStorage.getItem(STEM_THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch (e) {}
  return 'light';
}

function getStemPalette() {
  const attr = document.documentElement.getAttribute('data-palette');
  if (VALID_PALETTE_IDS.has(attr)) return attr;
  try {
    const saved = localStorage.getItem(STEM_PALETTE_KEY);
    if (VALID_PALETTE_IDS.has(saved)) return saved;
  } catch (e) {}
  return 'claude';
}

function updateStemThemeButtons(theme) {
  const buttons = document.querySelectorAll('[data-theme-toggle]');
  buttons.forEach((btn) => {
    const compact = btn.hasAttribute('data-theme-compact');
    if (theme === 'dark') {
      btn.innerHTML = compact ? `${ICON_SUN}<span>Sáng</span>` : `${ICON_SUN}<span>Giao diện sáng</span>`;
      btn.title = 'Chuyển sang chế độ sáng';
      btn.setAttribute('aria-label', 'Chuyển sang chế độ sáng');
      btn.setAttribute('aria-pressed', 'true');
    } else {
      btn.innerHTML = compact ? `${ICON_MOON}<span>Tối</span>` : `${ICON_MOON}<span>Giao diện tối</span>`;
      btn.title = 'Chuyển sang chế độ tối';
      btn.setAttribute('aria-label', 'Chuyển sang chế độ tối');
      btn.setAttribute('aria-pressed', 'false');
    }
  });
}

function updateStemPaletteButtons(palette) {
  document.querySelectorAll('.ds-palette-btn[data-palette-option]').forEach((btn) => {
    const active = btn.getAttribute('data-palette-option') === palette;
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function mountStemPalettePickers() {
  const toggles = document.querySelectorAll('[data-theme-toggle]');
  const activePalette = getStemPalette();

  toggles.forEach((toggleBtn, index) => {
    if (toggleBtn._stemPaletteMounted) return;
    toggleBtn._stemPaletteMounted = true;

    const picker = document.createElement('div');
    picker.className = 'ds-palette-picker';
    picker.setAttribute('role', 'group');
    picker.setAttribute('aria-label', 'Chọn phong cách thiết kế');

    STEM_PALETTES.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ds-palette-btn';
      btn.setAttribute('data-palette-option', p.id);
      btn.setAttribute('aria-pressed', p.id === activePalette ? 'true' : 'false');
      btn.setAttribute('aria-label', `Giao diện ${p.label}: ${p.note.trim()}`);
      btn.title = `${p.label} (${p.note.trim()})`;
      btn.innerHTML = `<span class="ds-palette-swatch" style="background:${p.swatch}" aria-hidden="true"></span><span class="ds-palette-label">${p.label}</span>`;
      btn.addEventListener('click', () => applyStemPalette(p.id, true));
      picker.appendChild(btn);
    });

    mountStemSettings(toggleBtn, picker, index);
  });
}

// A "Cài đặt" button that opens the appearance options. The native popover handles Esc and outside clicks.
function mountStemSettings(toggleBtn, picker, index) {
  const panel = document.createElement('div');
  panel.id = `stemSettings${index}`;
  panel.className = 'ds-settings-panel';
  panel.setAttribute('popover', 'auto');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Cài đặt giao diện');
  const title = document.createElement('strong');
  title.textContent = 'Phong cách giao diện';
  panel.append(title, picker);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ds-theme-toggle';
  button.textContent = 'Cài đặt';
  button.setAttribute('popovertarget', panel.id);

  // Popovers sit in the top layer, so place the panel under its button by hand.
  panel.addEventListener('toggle', (e) => {
    if (e.newState !== 'open') return;
    const rect = button.getBoundingClientRect();
    const left = Math.min(rect.left, window.innerWidth - panel.offsetWidth - 8);
    panel.style.left = `${Math.max(8, left)}px`;
    panel.style.top = `${rect.bottom + 6}px`;
  });

  toggleBtn.before(button, panel);
}

function broadcastStemAppearance() {
  const theme = getStemTheme();
  const palette = getStemPalette();

  const frame = document.getElementById('simulation-frame');
  if (frame && frame.contentWindow) {
    try {
      frame.contentWindow.postMessage({ type: 'stem-theme-sync', theme, palette }, '*');
    } catch (e) {}
  }

  window.dispatchEvent(
    new CustomEvent('stem-theme-change', {
      detail: { theme, palette }
    })
  );
}

function applyStemTheme(theme, persist = true) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', normalized);
  document.documentElement.classList.toggle('dark', normalized === 'dark');

  if (persist) {
    try {
      localStorage.setItem(STEM_THEME_KEY, normalized);
    } catch (e) {}
  }

  updateStemThemeButtons(normalized);
  broadcastStemAppearance();
}

function applyStemPalette(palette, persist = true) {
  const normalized = normalizePalette(palette);
  document.documentElement.setAttribute('data-palette', normalized);

  if (persist) {
    try {
      localStorage.setItem(STEM_PALETTE_KEY, normalized);
    } catch (e) {}
  }

  updateStemPaletteButtons(normalized);
  broadcastStemAppearance();
}

function toggleStemTheme() {
  const next = getStemTheme() === 'dark' ? 'light' : 'dark';
  applyStemTheme(next, true);
}

function syncStemRangeInput(el) {
  if (!el || el.type !== 'range') return;
  const min = parseFloat(el.min);
  const max = parseFloat(el.max);
  const val = parseFloat(el.value);
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) ? max : 100;
  const safeVal = Number.isFinite(val) ? val : safeMin;
  const pct = safeMax > safeMin ? ((safeVal - safeMin) / (safeMax - safeMin)) * 100 : 0;
  el.style.setProperty('--range-pct', `${Math.max(0, Math.min(100, pct)).toFixed(2)}%`);
}

function syncAllStemRanges() {
  document.querySelectorAll('input[type="range"]').forEach(syncStemRangeInput);
}

function readCssToken(styles, tokenName, fallback) {
  if (!styles) return fallback;
  const value = styles.getPropertyValue(tokenName).trim();
  return value || fallback;
}

function getStemPlotColors() {
  const isDark = getStemTheme() === 'dark';
  let styles = null;
  try {
    styles = getComputedStyle(document.body || document.documentElement);
  } catch (e) {}

  return {
    isDark,
    palette: getStemPalette(),
    text: readCssToken(styles, '--text-primary', isDark ? '#faf9f5' : '#141413'),
    muted: readCssToken(styles, '--text-muted', isDark ? '#a39f96' : '#5d5b55'),
    grid: isDark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(20, 20, 19, 0.09)',
    zero: readCssToken(styles, '--border-strong', isDark ? '#8e8b86' : '#8a847a'),
    sceneBg: readCssToken(styles, '--bg-subtle', isDark ? '#252320' : '#f5f0e8'),
    tooltipBg: readCssToken(styles, '--overlay-bg', isDark ? 'rgba(24, 23, 21, 0.95)' : 'rgba(255, 255, 255, 0.96)'),
    accent: readCssToken(styles, '--accent', isDark ? '#e08b6f' : '#b35b3f'),
    success: readCssToken(styles, '--success', isDark ? '#5db872' : '#246b35'),
    warning: readCssToken(styles, '--warning', isDark ? '#e8a55a' : '#946200'),
    danger: readCssToken(styles, '--danger', isDark ? '#f07575' : '#b32626')
  };
}

(function initStemAppearance() {
  const initialTheme = getStemTheme();
  const initialPalette = getStemPalette();

  document.documentElement.setAttribute('data-theme', initialTheme);
  document.documentElement.setAttribute('data-palette', initialPalette);
  document.documentElement.classList.toggle('dark', initialTheme === 'dark');

  window.addEventListener('DOMContentLoaded', () => {
    mountStemPalettePickers();
    updateStemThemeButtons(getStemTheme());
    updateStemPaletteButtons(getStemPalette());
    syncAllStemRanges();

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      if (!btn._stemBound) {
        btn._stemBound = true;
        btn.addEventListener('click', toggleStemTheme);
      }
    });

    document.addEventListener(
      'input',
      (e) => {
        if (e.target && e.target.type === 'range') syncStemRangeInput(e.target);
      },
      true
    );
    document.addEventListener(
      'change',
      (e) => {
        if (e.target && e.target.type === 'range') syncStemRangeInput(e.target);
      },
      true
    );
    document.addEventListener(
      'click',
      (e) => {
        const btn = e.target && e.target.closest ? e.target.closest('button') : null;
        if (btn) setTimeout(syncAllStemRanges, 30);
      },
      true
    );
  });

  window.addEventListener('storage', (e) => {
    if (e.key === STEM_THEME_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
      applyStemTheme(e.newValue, false);
    } else if (e.key === STEM_PALETTE_KEY && VALID_PALETTE_IDS.has(e.newValue)) {
      applyStemPalette(e.newValue, false);
    }
  });

  window.addEventListener('message', (e) => {
    if (!e.data || e.data.type !== 'stem-theme-sync') return;
    if (e.data.palette && VALID_PALETTE_IDS.has(e.data.palette)) {
      document.documentElement.setAttribute('data-palette', e.data.palette);
      updateStemPaletteButtons(e.data.palette);
    }
    if (e.data.theme === 'light' || e.data.theme === 'dark') {
      applyStemTheme(e.data.theme, false);
    } else {
      broadcastStemAppearance();
    }
  });
})();


Object.assign(window, {
  normalizePalette,
  getStemTheme,
  getStemPalette,
  updateStemThemeButtons,
  updateStemPaletteButtons,
  mountStemPalettePickers,
  mountStemSettings,
  broadcastStemAppearance,
  applyStemTheme,
  applyStemPalette,
  toggleStemTheme,
  syncStemRangeInput,
  syncAllStemRanges,
  readCssToken,
  getStemPlotColors
});

export {};
