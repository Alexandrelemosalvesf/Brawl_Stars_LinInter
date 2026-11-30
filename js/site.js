(() => {
    'use strict';

    // A sessão é apenas uma demonstração neste navegador, sem servidor.
    const sessionKey = 'brawl-guide-session';
    function readSession() {
        try {
            const session = JSON.parse(sessionStorage.getItem(sessionKey));
            if (session && typeof session.name === 'string' && typeof session.email === 'string'
                && Number.isFinite(session.expires) && session.expires > Date.now()) return session;
        } catch {
            // Armazenamento indisponível ou sessão inválida: exibe o acesso padrão.
        }
        return null;
    }

    const session = readSession();
    const loginLink = document.querySelector('[data-login-link]');
    if (session && loginLink) {
        loginLink.textContent = 'Minha conta';
    }

    const toggle = document.querySelector('.submenu-toggle');
    const parent = toggle?.closest('.has-submenu');
    function closeMenu() {
        parent?.classList.remove('is-open');
        parent?.classList.add('is-closed');
        toggle?.setAttribute('aria-expanded', 'false');
    }
    toggle?.addEventListener('click', () => {
        const open = parent.classList.toggle('is-open');
        parent.classList.toggle('is-closed', !open);
        toggle.setAttribute('aria-expanded', String(open));
    });
    parent?.addEventListener('pointerenter', () => parent.classList.remove('is-closed'));
    document.addEventListener('click', event => {
        if (parent && !parent.contains(event.target)) closeMenu();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && parent?.contains(document.activeElement)) {
            closeMenu();
            toggle.focus();
        }
    });
})();
