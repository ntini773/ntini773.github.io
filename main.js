/* ═══════════════════════════════════════════════════════
   Main Entry Point — Professional Portfolio
   ═══════════════════════════════════════════════════════ */

import './style.css';
import { initNavigation } from './modules/navigation.js';
import { initProjects } from './modules/projects.js';
import { initAbout } from './modules/about.js';
import { initContact } from './modules/contact.js';
import { initAnimations } from './modules/animations.js';
import { initTheme } from './modules/theme.js';
import { initCommandPalette } from './modules/command-palette.js';
import { initExplorer } from './modules/research-explorer.js';
import { initTerminal } from './modules/github-terminal.js';
import { initBlog } from './modules/blog.js';

async function init() {
    // Theme (sync — must be first)
    initTheme();

    // Navigation
    try { initNavigation(); } catch (e) { console.warn('Nav:', e); }

    // Content sections
    try { await initProjects(); } catch (e) { console.warn('Projects:', e); }
    try { await initAbout(); } catch (e) { console.warn('About:', e); }

    // D3.js Research Explorer (needs project + bio data loaded)
    try { initExplorer(); } catch (e) { console.warn('Explorer:', e); }

    // GitHub Terminal
    try { initTerminal(); } catch (e) { console.warn('Terminal:', e); }

    // Blog
    try { await initBlog(); } catch (e) { console.warn('Blog:', e); }

    // Command palette (needs data loaded)
    try { initCommandPalette(); } catch (e) { console.warn('Palette:', e); }

    // Contact form
    try { initContact(); } catch (e) { console.warn('Contact:', e); }

    // Scroll animations (must be last — observes rendered elements)
    try { initAnimations(); } catch (e) { console.warn('Animations:', e); }

    // Remove Vite default #app
    const app = document.getElementById('app');
    if (app) app.remove();
}

init().catch(console.error);
