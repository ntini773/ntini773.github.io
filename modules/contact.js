/* ═══════════════════════════════════════════════════════
   Contact — Clean form submission
   ═══════════════════════════════════════════════════════ */

export function initContact() {
    initForm();
}

function initForm() {
    const form = document.getElementById('contactForm');
    const success = document.getElementById('contactSuccess');
    if (!form || !success) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Show success toast
        success.classList.add('show');

        // Reset
        setTimeout(() => {
            form.reset();
            success.classList.remove('show');
        }, 3000);
    });
}
