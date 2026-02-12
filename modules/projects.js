/* ═══════════════════════════════════════════════════════
   Projects — Clean card grid + modal
   ═══════════════════════════════════════════════════════ */

import { generateProjectPDF } from './pdf-generator.js';

let projectsData = [];

export async function initProjects() {
    const res = await fetch('/data/projects.json');
    projectsData = await res.json();
    renderCards();
    observeCards();
    initModal();
}

function renderCards() {
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;

    grid.innerHTML = projectsData
        .map(
            (p, i) => `
    <div class="project-card" data-index="${i}" style="transition-delay: ${i * 0.08}s">
      <div class="project-card__image">
        <img src="${p.image}" alt="${p.title}" loading="lazy"
             onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 400 240%22><rect fill=%22%231e2536%22 width=%22400%22 height=%22240%22/><text x=%2250%%22 y=%2250%%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 fill=%22%238892a6%22 font-size=%2232%22 font-family=%22sans-serif%22>${p.title.charAt(0)}</text></svg>'" />
      </div>
      <div class="project-card__body">
        <div class="project-card__meta">
          <span class="project-card__category">${p.category}</span>
          <span class="project-card__status project-card__status--${p.status}" title="${p.status}"></span>
        </div>
        <h3 class="project-card__title">${p.title}</h3>
        <p class="project-card__tagline">${p.tagline}</p>
        <div class="project-card__tech">
          ${p.tech.map((t) => `<span class="tech-tag">${t}</span>`).join('')}
        </div>
      </div>
    </div>
  `
        )
        .join('');
}

function observeCards() {
    const cards = document.querySelectorAll('.project-card');
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                }
            });
        },
        { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    cards.forEach((card) => observer.observe(card));
}

function initModal() {
    const modal = document.getElementById('projectModal');
    const backdrop = document.getElementById('modalBackdrop');
    const closeBtn = document.getElementById('modalClose');

    // Open modal on card click (anywhere on card)
    document.getElementById('projectsGrid').addEventListener('click', (e) => {
        const card = e.target.closest('.project-card');
        if (card) {
            const idx = parseInt(card.dataset.index);
            openModal(projectsData[idx]);
        }
    });

    // Close
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
}

function openModal(project) {
    const modal = document.getElementById('projectModal');
    document.getElementById('modalImage').src = project.image;
    document.getElementById('modalImage').alt = project.title;
    document.getElementById('modalCategory').textContent = project.category;
    document.getElementById('modalTitle').textContent = project.title;
    document.getElementById('modalTagline').textContent = project.tagline;
    document.getElementById('modalDescription').textContent = project.description;
    document.getElementById('modalLiveLink').href = project.link;
    document.getElementById('modalGithubLink').href = project.github;

    // Status badge
    const statusEl = document.getElementById('modalStatus');
    statusEl.textContent = project.status;
    statusEl.className = `project-modal__status project-modal__status--${project.status}`;

    // Tech tags
    document.getElementById('modalTech').innerHTML = project.tech
        .map((t) => `<span class="tech-tag">${t}</span>`)
        .join('');

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';

    // PDF download button
    const pdfBtn = document.getElementById('modalDownloadPdf');
    if (pdfBtn) {
        // Replace to clear old listeners
        const newBtn = pdfBtn.cloneNode(true);
        pdfBtn.parentNode.replaceChild(newBtn, pdfBtn);
        newBtn.addEventListener('click', () => generateProjectPDF(project));
    }
}

function closeModal() {
    const modal = document.getElementById('projectModal');
    modal.classList.remove('open');
    document.body.style.overflow = '';
}

export { projectsData };
