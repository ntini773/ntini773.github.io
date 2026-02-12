/* ═══════════════════════════════════════════════════════
   Command Palette — Ctrl+K search across the site
   ═══════════════════════════════════════════════════════ */

import { projectsData } from './projects.js';

const SECTIONS = [
    { id: 'hero', label: 'Home', hint: 'Top of page' },
    { id: 'projects', label: 'Projects', hint: 'View all projects' },
    { id: 'about', label: 'About Me', hint: 'Bio, skills, timeline' },
    { id: 'contact', label: 'Contact', hint: 'Get in touch' },
];

const SECTION_ICONS = {
    hero: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>`,
    projects: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    about: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    contact: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 4l-10 8L2 4"/></svg>`,
};

let isOpen = false;
let selectedIndex = 0;
let allItems = [];

export function initCommandPalette() {
    const overlay = document.getElementById('commandPaletteOverlay');
    const input = document.getElementById('commandInput');
    const resultsContainer = document.getElementById('commandResults');
    const searchBtn = document.getElementById('searchBtn');

    // Ctrl+K
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            toggle();
        }
        if (e.key === 'Escape' && isOpen) close();
        if (isOpen && e.key === 'ArrowDown') { e.preventDefault(); navigate(1); }
        if (isOpen && e.key === 'ArrowUp') { e.preventDefault(); navigate(-1); }
        if (isOpen && e.key === 'Enter') { e.preventDefault(); executeSelected(); }
    });

    if (searchBtn) searchBtn.addEventListener('click', () => toggle());
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    input.addEventListener('input', () => filter(input.value));

    function toggle() { isOpen ? close() : open(); }

    function open() {
        isOpen = true;
        overlay.classList.add('open');
        input.value = '';
        input.focus();
        selectedIndex = 0;
        buildItems();
        filter('');
    }

    function close() {
        isOpen = false;
        overlay.classList.remove('open');
        input.blur();
    }

    function buildItems() {
        allItems = [];

        SECTIONS.forEach((s) => {
            allItems.push({
                group: 'sections',
                label: s.label,
                icon: SECTION_ICONS[s.id] || '',
                hint: s.hint,
                action: () => {
                    const el = document.getElementById(s.id);
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                    close();
                },
            });
        });

        if (projectsData && projectsData.length) {
            projectsData.forEach((p) => {
                allItems.push({
                    group: 'projects',
                    label: p.title,
                    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg>`,
                    hint: p.category,
                    searchText: `${p.title} ${p.tagline} ${p.category} ${p.tech.join(' ')}`,
                    action: () => {
                        const section = document.getElementById('projects');
                        if (section) section.scrollIntoView({ behavior: 'smooth' });
                        close();
                    },
                });
            });
        }
    }

    function filter(query) {
        const q = query.toLowerCase().trim();
        const groups = { sections: [], projects: [] };

        allItems.forEach((item) => {
            const searchable = (item.searchText || item.label).toLowerCase();
            if (!q || searchable.includes(q) || item.hint.toLowerCase().includes(q)) {
                groups[item.group].push(item);
            }
        });

        renderResults(groups);
    }

    function renderResults(groups) {
        resultsContainer.innerHTML = '';
        let flatIndex = 0;
        let hasResults = false;

        Object.entries(groups).forEach(([groupName, items]) => {
            if (items.length === 0) return;
            hasResults = true;

            const groupEl = document.createElement('div');
            groupEl.className = 'command-palette__group';
            groupEl.innerHTML = `<div class="command-palette__group-label">${groupName}</div>`;

            items.forEach((item) => {
                const el = document.createElement('div');
                el.className = 'command-item' + (flatIndex === selectedIndex ? ' selected' : '');
                el.dataset.index = flatIndex;
                el.innerHTML = `
          <span class="command-item__icon">${item.icon}</span>
          <span class="command-item__label">${item.label}</span>
          <span class="command-item__hint">${item.hint}</span>
        `;
                el.addEventListener('click', () => item.action());
                el.addEventListener('mouseenter', () => {
                    selectedIndex = parseInt(el.dataset.index);
                    updateSelection();
                });
                groupEl.appendChild(el);
                flatIndex++;
            });

            resultsContainer.appendChild(groupEl);
        });

        if (!hasResults) {
            resultsContainer.innerHTML = `
        <div style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 0.88rem;">
          No results found
        </div>`;
        }
    }

    function navigate(dir) {
        const items = resultsContainer.querySelectorAll('.command-item');
        if (items.length === 0) return;
        selectedIndex = (selectedIndex + dir + items.length) % items.length;
        updateSelection();
    }

    function updateSelection() {
        resultsContainer.querySelectorAll('.command-item').forEach((el, i) => {
            el.classList.toggle('selected', i === selectedIndex);
            if (i === selectedIndex) el.scrollIntoView({ block: 'nearest' });
        });
    }

    function executeSelected() {
        const q = input.value.toLowerCase().trim();
        const groups = { sections: [], projects: [] };
        allItems.forEach((item) => {
            const searchable = (item.searchText || item.label).toLowerCase();
            if (!q || searchable.includes(q) || item.hint.toLowerCase().includes(q)) {
                groups[item.group].push(item);
            }
        });
        const flat = [...groups.sections, ...groups.projects];
        if (flat[selectedIndex]) flat[selectedIndex].action();
    }
}
