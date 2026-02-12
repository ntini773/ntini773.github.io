/* ═══════════════════════════════════════════════════════
   Animations — Purposeful scroll reveals only
   ═══════════════════════════════════════════════════════ */

export function initAnimations() {
    // Respect user preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    initScrollReveal();
}

function initScrollReveal() {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        },
        { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    // Apply reveal to section headers, form groups, contact links
    const targets = document.querySelectorAll(
        '.section__header, .form-group, .contact__link-item'
    );

    targets.forEach((el, i) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = `opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.05}s, transform 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.05}s`;
        observer.observe(el);
    });
}
