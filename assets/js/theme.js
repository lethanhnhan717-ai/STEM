/* ============================================================================
 * Quản lý Giao diện Sáng / Tối, Thanh trượt tô tiến độ & Bảng màu biểu đồ V2
 * Mặc định: 'light'. Lưu trong localStorage và đồng bộ qua iframe Studio.
 * ============================================================================ */

const STEM_THEME_KEY = 'stem_ui_theme';

const ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
const ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';

function getStemTheme() {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') return attr;
  try {
    const saved = localStorage.getItem(STEM_THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch (e) {}
  return 'light';
}

function updateStemThemeButtons(theme) {
  const buttons = document.querySelectorAll('[data-theme-toggle]');
  buttons.forEach((btn) => {
    const compact = btn.hasAttribute('data-theme-compact');
    if (theme === 'dark') {
      btn.innerHTML = compact ? `${ICON_SUN}<span>Sáng</span>` : `${ICON_SUN}<span>Giao diện sáng</span>`;
      btn.title = 'Chuyển sang giao diện sáng';
    } else {
      btn.innerHTML = compact ? `${ICON_MOON}<span>Tối</span>` : `${ICON_MOON}<span>Giao diện tối</span>`;
      btn.title = 'Chuyển sang giao diện tối';
    }
  });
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

  // Đồng bộ xuống iframe Studio nếu có trên trang
  const frame = document.getElementById('simulation-frame');
  if (frame && frame.contentWindow) {
    try {
      frame.contentWindow.postMessage({ type: 'stem-theme-sync', theme: normalized }, '*');
    } catch (e) {}
  }

  window.dispatchEvent(new CustomEvent('stem-theme-change', { detail: { theme: normalized } }));
}

function toggleStemTheme() {
  const next = getStemTheme() === 'dark' ? 'light' : 'dark';
  applyStemTheme(next, true);
}

function getStemPlotColors() {
  const isDark = getStemTheme() === 'dark';
  let resolvedAccent = isDark ? '#3b82f6' : '#2563eb';
  try {
    const target = document.body || document.documentElement;
    const cssAccent = getComputedStyle(target).getPropertyValue('--accent').trim();
    if (cssAccent) resolvedAccent = cssAccent;
  } catch (e) {}

  return isDark
    ? {
        isDark: true,
        text: '#f1f5f9',
        muted: '#7f8ea6',
        grid: 'rgba(255, 255, 255, 0.08)',
        zero: '#4b5568',
        sceneBg: '#161b24',
        tooltipBg: 'rgba(22, 27, 36, 0.95)',
        accent: resolvedAccent,
        success: '#22c55e',
        warning: '#f59e0b',
        danger: '#ef4444'
      }
    : {
        isDark: false,
        text: '#111827',
        muted: '#64748b',
        grid: 'rgba(15, 23, 42, 0.09)',
        zero: '#94a3b8',
        sceneBg: '#f3f5fa',
        tooltipBg: 'rgba(255, 255, 255, 0.96)',
        accent: resolvedAccent,
        success: '#15803d',
        warning: '#b45309',
        danger: '#b91c1c'
      };
}

// Khởi tạo ngay khi nạp script để không nháy màu
(function initStemTheme() {
  let initial = 'light';
  try {
    const saved = localStorage.getItem(STEM_THEME_KEY);
    if (saved === 'dark' || saved === 'light') initial = saved;
  } catch (e) {}
  document.documentElement.setAttribute('data-theme', initial);
  document.documentElement.classList.toggle('dark', initial === 'dark');

  window.addEventListener('DOMContentLoaded', () => {
    updateStemThemeButtons(getStemTheme());
    syncAllStemRanges();

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      if (!btn._stemBound) {
        btn._stemBound = true;
        btn.addEventListener('click', toggleStemTheme);
      }
    });

    // Tự động cập nhật thanh tiến độ cho mọi input[type="range"] khi kéo hoặc bấm nút kịch bản
    document.addEventListener('input', (e) => {
      if (e.target && e.target.type === 'range') syncStemRangeInput(e.target);
    }, true);
    document.addEventListener('change', (e) => {
      if (e.target && e.target.type === 'range') syncStemRangeInput(e.target);
    }, true);
    document.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('button') : null;
      if (btn) setTimeout(syncAllStemRanges, 30);
    }, true);
  });

  window.addEventListener('storage', (e) => {
    if (e.key === STEM_THEME_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
      applyStemTheme(e.newValue, false);
    }
  });

  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'stem-theme-sync') {
      applyStemTheme(e.data.theme, false);
    }
  });
})();
