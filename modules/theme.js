/* ═══════════════════════════════════════════════════════
   Theme — Toggle between midnight/light
   ═══════════════════════════════════════════════════════ */

export function initTheme() {
    const toggle = document.getElementById('themeToggle');
    if (!toggle) return;

    // Load saved theme
    let theme = localStorage.getItem('portfolio-theme') || 'midnight';
    document.documentElement.dataset.theme = theme;

    toggle.addEventListener('click', () => {
        theme = theme === 'midnight' ? 'light' : 'midnight';
        document.documentElement.dataset.theme = theme;
        localStorage.setItem('portfolio-theme', theme);
    });
}
