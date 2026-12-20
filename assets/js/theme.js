/* ============================================================================
 * Quản lý Giao diện Sáng / Tối đồng bộ toàn nền tảng (Phương án C)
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
  return isDark
    ? {
        isDark: true,
        text: '#eceff4',
        muted: '#80899b',
        grid: '#282d39',
        zero: '#4b5568',
        sceneBg: '#171a21',
        tooltipBg: 'rgba(23, 26, 33, 0.94)',
        accent: '#3b82f6',
        success: '#22c55e',
        warning: '#f59e0b',
        danger: '#ef4444'
      }
    : {
        isDark: false,
        text: '#14171f',
        muted: '#6c7587',
        grid: '#e3e7ef',
        zero: '#9aa3b5',
        sceneBg: '#f3f5f8',
        tooltipBg: 'rgba(255, 255, 255, 0.95)',
        accent: '#1d4ed8',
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
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      if (!btn._stemBound) {
        btn._stemBound = true;
        btn.addEventListener('click', toggleStemTheme);
      }
    });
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
