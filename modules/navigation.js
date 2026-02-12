/* ═══════════════════════════════════════════════════════
   Navigation — Floating nav, section tracking
   ═══════════════════════════════════════════════════════ */

export function initNavigation() {
    const floatingNav = document.getElementById('floatingNav');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = ['hero', 'explorer', 'about', 'projects', 'blog', 'contact'];

    // Show floating nav after scrolling past hero
    const heroSection = document.getElementById('hero');
    const navObserver = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting) {
                floatingNav.classList.remove('visible');
            } else {
                floatingNav.classList.add('visible');
            }
        },
        { threshold: 0.3 }
    );
    navObserver.observe(heroSection);

    // Active section tracking
    const sectionObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const id = entry.target.id;
                    navLinks.forEach((link) => {
                        link.classList.toggle('active', link.dataset.section === id);
                    });
                }
            });
        },
        { threshold: 0.3 }
    );

    sections.forEach((id) => {
        const el = document.getElementById(id);
        if (el) sectionObserver.observe(el);
    });

    // Nav link clicks — smooth scroll
    navLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.getElementById(link.dataset.section);
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
    });
}
