// Verificações sem instalar dependências: node scripts/verify.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
let checks = 0;
const check = (condition, message) => { assert.ok(condition, message); checks += 1; };

for (const file of fs.readdirSync(root).filter(name => name.endsWith('.html'))) {
    const html = read(file);
    check(html.includes('</main>') && html.includes('</body>') && html.includes('</html>'), `${file}: estrutura completa`);
    check(html.includes('href="quiz.html"') && html.includes('href="login.html"'), `${file}: navegação completa`);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    check(new Set(ids).size === ids.length, `${file}: IDs únicos`);
    for (const [, reference] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
        if (/^(https?:|mailto:|tel:)/.test(reference)) continue;
        const [targetFile, fragment] = reference.split('#');
        const target = targetFile || file;
        check(fs.existsSync(path.join(root, target)), `${file}: arquivo ${target} existe`);
        if (fragment && target.endsWith('.html')) check(read(target).includes(`id="${fragment}"`), `${file}: âncora ${fragment} existe`);
    }
}
const source = JSON.parse(read('data/brawlers-source.json'));
const extra = JSON.parse(read('data/brawlers-extra.json'));
const catalog = [...new Map([...source.list, ...extra.list].map(item => [item.id, item])).values()];
const html = read('brawlers.html');
check(catalog.filter(item => item.released).length === 111, '111 brawlers atuais no catálogo conferido');
check((html.match(/data-brawler=/g) || []).length === catalog.length, 'todos os brawlers renderizados');
for (const item of catalog) {
    const bytes = fs.readFileSync(path.join(root, `img/brawlers/${item.id}.png`));
    check(bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), `PNG válido: ${item.name}`);
}
for (const name of fs.readdirSync(path.join(root, 'img/modos'))) {
    const bytes = fs.readFileSync(path.join(root, 'img/modos', name));
    check(bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), `ícone válido: ${name}`);
}
console.log('Arquivos, links, âncoras e imagens: OK');

class Element {
    constructor(id = '') {
        this.id = id; this.textContent = ''; this.value = ''; this.hidden = false; this.disabled = false;
        this.children = []; this.dataset = {}; this.attributes = {}; this.handlers = {};
        this.classList = { values: new Set(), add: value => this.classList.values.add(value),
            toggle: (value, force) => { const on = force ?? !this.classList.values.has(value); if (on) this.classList.values.add(value); else this.classList.values.delete(value); return on; } };
    }
    addEventListener(type, handler) { (this.handlers[type] ||= []).push(handler); }
    async fire(type) { for (const handler of this.handlers[type] || []) await handler({ preventDefault() {}, target: this }); }
    appendChild(child) { this.children.push(child); }
    replaceChildren() { this.children = []; }
    setAttribute(key, value) { this.attributes[key] = value; }
    focus() { this.focused = true; }
    reportValidity() { return true; }
    reset() { this.resets = (this.resets || 0) + 1; }
    querySelector() { return this.submitButton ||= new Element(); }
}
function storage() {
    const data = new Map();
    return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) };
}
function environment(file, supplied = {}) {
    const elements = new Map();
    const get = id => { if (!elements.has(id)) elements.set(id, new Element(id)); return elements.get(id); };
    const document = { getElementById: get, createElement: () => new Element(), querySelector: () => null, querySelectorAll: () => [] };
    const context = { document, console, TextEncoder, Uint8Array, crypto: webcrypto, localStorage: storage(), sessionStorage: storage(), ...supplied };
    vm.runInNewContext(read(file), context, { filename: file });
    return { get, context };
}

const answers = [1, 2, 0, 2, 1, 3];
for (const perfect of [true, false]) {
    const { get } = environment('js/quiz.js');
    await get('quiz-next').fire('click');
    check(get('quiz-counter').textContent === 'Pergunta 1 de 6', 'quiz não avança antes de responder');
    for (let index = 0; index < answers.length; index += 1) {
        const selected = perfect ? answers[index] : (answers[index] + 1) % 4;
        await get('quiz-options').children[selected].fire('click');
        await get('quiz-options').children[selected].fire('click');
        check(get('quiz-score').textContent === `Acertos: ${perfect ? index + 1 : 0}`, 'sem pontuação duplicada');
        check(get('quiz-options').children.every(button => button.disabled), 'opções bloqueadas após responder');
        await get('quiz-next').fire('click');
    }
    check(get('quiz-game').hidden && !get('quiz-result').hidden, 'quiz exibe resultado');
    check(get('quiz-result-score').textContent.includes(perfect ? '(100%)' : '(0%)'), 'resultado correto');
    await get('quiz-next').fire('click');
    check(get('quiz-result').hidden === false, 'clique repetido ao concluir não ultrapassa o quiz');
    await get('quiz-restart').fire('click');
    check(!get('quiz-game').hidden && get('quiz-result').hidden && get('quiz-score').textContent === 'Acertos: 0', 'reinício zera estado');
}
console.log('Quiz: pontuação, erro, acerto, resposta repetida e reinício: OK');

const cards = ['Shelly', 'Leon', 'Émile'].map((name, index) => {
    const card = new Element(); card.dataset = { brawler: name, rarity: String(index + 1), class: '1' }; return card;
});
const filterElements = new Map();
const filterGet = id => { if (!filterElements.has(id)) filterElements.set(id, new Element(id)); return filterElements.get(id); };
environment('js/brawlers.js', { document: { getElementById: filterGet, querySelectorAll: () => cards } });
filterGet('brawler-search').value = '  emile ';
await filterGet('brawler-search').fire('input');
check(cards.filter(card => !card.hidden).length === 1 && !cards[2].hidden, 'busca normaliza acentos e espaços');
filterGet('brawler-rarity').value = '1';
await filterGet('brawler-rarity').fire('change');
check(!filterGet('brawler-empty').hidden, 'filtros combinados e estado vazio');
await filterGet('brawler-clear').fire('click');
check(cards.every(card => !card.hidden), 'limpar filtros restaura catálogo');
console.log('Galeria: busca, filtros combinados e limpar: OK');

const local = storage();
const session = storage();
const account = environment('js/login.js', { localStorage: local, sessionStorage: session });
const get = account.get;
get('register-name').value = 'Jogador Teste';
get('register-email').value = 'TESTE@example.com';
get('register-password').value = 'SenhaExclusiva123';
get('register-confirm').value = 'OutraSenha';
await get('register-form').fire('submit');
check(get('account-message').textContent.includes('iguais'), 'cadastro rejeita confirmação diferente');
get('register-confirm').value = 'SenhaExclusiva123';
await get('register-form').fire('submit');
check(!get('account-profile').hidden && get('account-name').textContent === 'Jogador Teste', 'cadastro cria sessão');
const saved = local.getItem('brawl-guide-accounts-v1');
check(!saved.includes('SenhaExclusiva123') && JSON.parse(saved)[0].hash.length === 64, 'senha não armazenada em texto aberto');
await get('account-logout').fire('click');
check(get('account-profile').hidden && !session.getItem('brawl-guide-session'), 'saída encerra sessão');
await get('register-form').fire('submit');
check(get('account-message').textContent.includes('já tem'), 'cadastro rejeita e-mail duplicado');
get('login-email').value = 'teste@example.com'; get('login-password').value = 'SenhaErrada';
await get('login-form').fire('submit');
check(get('account-profile').hidden && get('account-message').textContent.includes('incorretos'), 'login rejeita senha errada');
get('login-password').value = 'SenhaExclusiva123';
await get('login-form').fire('submit');
check(!get('account-profile').hidden, 'login aceita senha correta');
check(!environment('js/login.js', { localStorage: local, sessionStorage: session }).get('account-profile').hidden, 'sessão mantida ao recarregar');
session.setItem('brawl-guide-session', JSON.stringify({ name: 'Teste', email: 'teste@example.com', expires: 0 }));
check(environment('js/login.js', { localStorage: local, sessionStorage: session }).get('account-profile').hidden, 'sessão expirada não autentica');
local.setItem('brawl-guide-accounts-v1', '{inválido');
await get('account-logout').fire('click');
await get('login-form').fire('submit');
check(get('account-message').textContent.includes('inválidos'), 'dados corrompidos mostram erro legível');
const blocked = environment('js/login.js', { sessionStorage: { getItem() { throw new DOMException('blocked', 'SecurityError'); } } });
check(blocked.get('account-message').textContent.includes('armazenamento'), 'armazenamento bloqueado tratado');
console.log('Conta: cadastro, confirmação, duplicação, hash, login, saída, persistência, expiração e falhas: OK');
console.log(`${checks} verificações aprovadas.`);
