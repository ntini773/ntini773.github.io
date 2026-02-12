/* ═══════════════════════════════════════════════════════
   About — Profile, skills, timeline, achievements
   ═══════════════════════════════════════════════════════ */

let bioData = null;

export async function initAbout() {
    const res = await fetch('/data/bio.json');
    bioData = await res.json();
    renderAvatar();
    renderBio();
    renderCredentials();
    renderInterests();
    renderAchievements();
    renderSkills();
    renderTimeline();
    observeElements();
}

function renderAvatar() {
    const avatarImg = document.getElementById('avatarImage');
    if (!avatarImg || !bioData) return;
    avatarImg.src = bioData.avatar;
    avatarImg.onerror = () => {
        avatarImg.src = `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect fill="%231e2536" width="200" height="200"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%238892a6" font-size="56" font-family="sans-serif">NG</text></svg>`;
    };
}

function renderBio() {
    const el = document.getElementById('bioText');
    if (!el || !bioData) return;
    el.textContent = bioData.bio;
}

function renderCredentials() {
    const container = document.getElementById('credentials');
    if (!container || !bioData || !bioData.credentials) return;
    container.innerHTML = bioData.credentials
        .map((c) => `<div class="about__credential">${c}</div>`)
        .join('');
}

function renderInterests() {
    const container = document.getElementById('aboutInterests');
    if (!container || !bioData || !bioData.researchInterests) return;
    container.innerHTML = `
    <div class="about__interests-title">Research Interests</div>
    ${bioData.researchInterests
            .map((interest) => `<div class="about__interest-item">${interest}</div>`)
            .join('')}
  `;
}

function renderAchievements() {
    const container = document.getElementById('achievements');
    if (!container || !bioData) return;
    container.innerHTML = bioData.achievements
        .map(
            (a) => `
    <div class="achievement-card">
      <div class="achievement-card__value">${a.value}</div>
      <div class="achievement-card__label">${a.label}</div>
      <div class="achievement-card__desc">${a.description}</div>
    </div>
  `
        )
        .join('');
}

function renderSkills() {
    const grid = document.getElementById('skillsGrid');
    if (!grid || !bioData || !bioData.skillCategories) return;

    grid.innerHTML = bioData.skillCategories
        .map((cat) => {
            let content = '';

            if (cat.production) {
                content += `
          <div class="skill-category__group">
            <div class="skill-category__label">Production</div>
            <div class="skill-category__items">
              ${cat.production.map((s) => `<span class="skill-tag">${s}</span>`).join('')}
            </div>
          </div>
        `;
            }
            if (cat.research) {
                content += `
          <div class="skill-category__group">
            <div class="skill-category__label">Research</div>
            <div class="skill-category__items">
              ${cat.research.map((s) => `<span class="skill-tag skill-tag--alt">${s}</span>`).join('')}
            </div>
          </div>
        `;
            }
            if (cat.items) {
                content += `
          <ul class="skill-category__domain-list">
            ${cat.items.map((item) => `<li class="skill-category__domain-item">${item}</li>`).join('')}
          </ul>
        `;
            }

            return `
        <div class="skill-category">
          <div class="skill-category__title">${cat.category}</div>
          ${content}
        </div>
      `;
        })
        .join('');
}

function renderTimeline() {
    const container = document.getElementById('timeline');
    if (!container || !bioData) return;
    container.innerHTML = bioData.timeline
        .map(
            (t) => `
    <div class="timeline-item">
      <div class="timeline-item__dot"></div>
      <div class="timeline-item__year">${t.year}</div>
      <h4 class="timeline-item__title">${t.title}</h4>
      <p class="timeline-item__desc">${t.description}</p>
    </div>
  `
        )
        .join('');
}

function observeElements() {
    const observe = (selector, opts = {}) => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) entry.target.classList.add('in-view');
                });
            },
            { threshold: opts.threshold || 0.2, rootMargin: opts.rootMargin || '0px 0px -40px 0px' }
        );
        document.querySelectorAll(selector).forEach((el) => observer.observe(el));
    };

    observe('.achievement-card');
    observe('.skill-category');
    observe('.timeline-item');
}

export { bioData };
