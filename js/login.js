(() => {
    'use strict';
    const accountsKey = 'brawl-guide-accounts-v1';
    const sessionKey = 'brawl-guide-session';
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const forms = document.getElementById('account-forms');
    const profile = document.getElementById('account-profile');
    const message = document.getElementById('account-message');
    const loginTab = document.getElementById('show-login');
    const registerTab = document.getElementById('show-register');
    let busy = false;

    function notify(text, error = false) {
        message.textContent = text;
        message.classList.toggle('form-error', error);
    }

    function showForm(register) {
        loginForm.hidden = register;
        registerForm.hidden = !register;
        loginTab.setAttribute('aria-pressed', String(!register));
        registerTab.setAttribute('aria-pressed', String(register));
        notify('');
    }

    function readAccounts() {
        const stored = JSON.parse(localStorage.getItem(accountsKey) || '[]');
        if (!Array.isArray(stored) || stored.some(account => !account || typeof account.email !== 'string'
            || typeof account.name !== 'string' || !/^[a-f0-9]{32}$/.test(account.salt)
            || !/^[a-f0-9]{64}$/.test(account.hash))) {
            throw new Error('Os dados locais de contas estão inválidos. Limpe os dados deste site no navegador para cadastrar novamente.');
        }
        return stored;
    }

    const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    async function passwordHash(password, salt) {
        if (!globalThis.crypto?.subtle) {
            throw new Error('Abra o site em localhost ou HTTPS para usar o cadastro neste navegador.');
        }
        const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
        const bits = await crypto.subtle.deriveBits({
            name: 'PBKDF2',
            salt: Uint8Array.from(salt.match(/.{2}/g), byte => parseInt(byte, 16)),
            iterations: 150000,
            hash: 'SHA-256'
        }, key, 256);
        return hex(new Uint8Array(bits));
    }

    function renderSession(session) {
        forms.hidden = Boolean(session);
        profile.hidden = !session;
        if (session) {
            document.getElementById('account-name').textContent = session.name;
            document.getElementById('account-email').textContent = session.email;
        }
        const link = document.querySelector('[data-login-link]');
        if (link) link.textContent = session ? 'Minha conta' : 'Entrar';
    }

    function startSession(account) {
        const session = { name: account.name, email: account.email, expires: Date.now() + 86400000 };
        sessionStorage.setItem(sessionKey, JSON.stringify(session));
        renderSession(session);
        loginForm.reset();
        registerForm.reset();
        notify('Você entrou na sua conta local!');
        document.getElementById('account-heading').focus();
    }

    async function submit(form, action) {
        if (busy || !form.reportValidity()) return;
        busy = true;
        const button = form.querySelector('[type="submit"]');
        button.disabled = true;
        notify('Aguarde…');
        try {
            await action();
        } catch (error) {
            const storageError = error.name === 'SecurityError' || error.name === 'QuotaExceededError';
            notify(storageError ? 'Não foi possível salvar os dados. Permita o armazenamento local no navegador e tente novamente.'
                : error instanceof SyntaxError ? 'Os dados locais de contas estão inválidos. Limpe os dados deste site para cadastrar novamente.'
                : error.message || 'Não foi possível concluir. Tente novamente.', true);
        } finally {
            busy = false;
            button.disabled = false;
        }
    }

    loginTab.addEventListener('click', () => { if (!busy) showForm(false); });
    registerTab.addEventListener('click', () => { if (!busy) showForm(true); });

    registerForm.addEventListener('submit', event => {
        event.preventDefault();
        return submit(registerForm, async () => {
            const name = document.getElementById('register-name').value.trim();
            const email = document.getElementById('register-email').value.trim().toLowerCase();
            const password = document.getElementById('register-password').value;
            const confirmation = document.getElementById('register-confirm').value;
            if (name.length < 2) throw new Error('Digite um nome com pelo menos 2 caracteres.');
            if (password !== confirmation) throw new Error('As senhas precisam ser iguais.');
            const accounts = readAccounts();
            if (accounts.some(account => account.email === email)) throw new Error('Este e-mail já tem uma conta local. Use a opção Entrar.');
            if (!globalThis.crypto?.subtle) throw new Error('Abra o site em localhost ou HTTPS para usar o cadastro neste navegador.');
            const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
            const hash = await passwordHash(password, salt);
            const account = { name, email, salt, hash };
            accounts.push(account);
            localStorage.setItem(accountsKey, JSON.stringify(accounts));
            startSession(account);
        });
    });

    loginForm.addEventListener('submit', event => {
        event.preventDefault();
        return submit(loginForm, async () => {
            const email = document.getElementById('login-email').value.trim().toLowerCase();
            const password = document.getElementById('login-password').value;
            const account = readAccounts().find(item => item.email === email);
            if (!account || await passwordHash(password, account.salt) !== account.hash) {
                throw new Error('E-mail ou senha incorretos. Se ainda não tem uma conta neste navegador, use Criar conta.');
            }
            startSession(account);
        });
    });

    document.getElementById('account-logout').addEventListener('click', () => {
        try {
            sessionStorage.removeItem(sessionKey);
            renderSession(null);
            showForm(false);
            notify('Você saiu da conta local.');
            loginTab.focus();
        } catch {
            notify('Não foi possível encerrar a sessão. Verifique as permissões de armazenamento do navegador.', true);
        }
    });

    try {
        const session = JSON.parse(sessionStorage.getItem(sessionKey));
        const valid = session && typeof session.name === 'string' && typeof session.email === 'string'
            && Number.isFinite(session.expires) && session.expires > Date.now();
        renderSession(valid ? session : null);
    } catch {
        renderSession(null);
        notify('Permita o armazenamento local no navegador para usar a conta.', true);
    }
})();
