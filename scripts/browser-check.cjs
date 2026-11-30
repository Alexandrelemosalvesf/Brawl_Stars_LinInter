// QA opcional: requer Playwright disponível no ambiente de desenvolvimento.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const project = path.resolve(__dirname, '..');
const artifacts = path.join(project, 'artifacts');
fs.mkdirSync(artifacts, { recursive: true });
const server = spawn(process.execPath, ['scripts/serve.mjs'], { cwd: project, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
let browser;
const errors = [];

async function main() {
    await new Promise((resolve, reject) => {
        server.stdout.once('data', resolve);
        server.once('error', reject);
        server.once('exit', code => reject(new Error(`Servidor encerrou: ${code}`)));
    });
    browser = await chromium.launch({ headless: true, channel: process.env.BRAWL_TEST_BROWSER || 'chrome' });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    const goto = file => page.goto(`http://127.0.0.1:4173/${file}`, { waitUntil: 'networkidle' });

    for (const file of ['index.html', 'brawlers.html', 'modos.html', 'tierlist.html', 'quiz.html', 'login.html', 'dicas.html', 'curiosidades.html', 'eventos.html', 'contato.html']) {
        const response = await goto(file);
        assert.equal(response.status(), 200, `${file}: resposta HTTP`);
        await page.evaluate(async () => {
            await Promise.all(Array.from(document.images, image => {
                image.loading = 'eager';
                return image.decode().catch(() => {});
            }));
        });
        const broken = await page.locator('img').evaluateAll(images => images.filter(image => !image.complete || !image.naturalWidth).map(image => image.src));
        assert.deepEqual(broken, [], `${file}: imagens locais carregadas`);
        assert.equal(await page.locator('.menu [aria-current="page"]').count(), 1, `${file}: página atual identificada`);
        for (const width of [1440, 390, 320]) {
            await page.setViewportSize({ width, height: 900 });
            const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
            assert.equal(overflow, false, `${file}: sem overflow em ${width}px`);
        }
        await page.setViewportSize({ width: 1440, height: 1000 });
    }
    console.log('10 páginas: HTTP, imagens e layout em 1440, 390 e 320px: OK');

    await goto('brawlers.html');
    assert.equal(await page.locator('[data-brawler]').count(), 112);
    await page.getByLabel('Buscar brawler').fill('ruby');
    assert.equal(await page.locator('[data-brawler]:visible').count(), 1);
    await page.getByLabel('Raridade', { exact: true }).selectOption('2');
    assert.equal(await page.locator('#brawler-empty').isVisible(), true);
    await page.getByRole('button', { name: 'Limpar filtros' }).click();
    assert.equal(await page.locator('[data-brawler]:visible').count(), 112);
    await page.getByLabel('Classe', { exact: true }).selectOption('7');
    assert.ok(await page.locator('[data-brawler]:visible').count() > 0);
    await page.getByRole('button', { name: 'Limpar filtros' }).click();
    await page.screenshot({ path: path.join(artifacts, 'brawlers-desktop.png'), fullPage: false });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(artifacts, 'brawlers-mobile.png'), fullPage: false });
    await page.setViewportSize({ width: 1440, height: 1000 });

    await goto('quiz.html');
    assert.equal(await page.getByRole('button', { name: 'Próxima pergunta' }).isDisabled(), true);
    for (const answer of ['Shelly', 'Leon', 'Spike', 'Pique-Gema', 'Combate', 'Fute-Brawl']) {
        await page.locator('#quiz-options').getByRole('button', { name: answer, exact: true }).click();
        await page.locator('#quiz-next').click();
    }
    assert.match(await page.locator('#quiz-result-score').textContent(), /6 de 6.*100%/);
    await page.getByRole('button', { name: 'Jogar novamente' }).click();
    assert.equal(await page.locator('#quiz-score').textContent(), 'Acertos: 0');
    await page.locator('#quiz-options').getByRole('button', { name: 'Colt', exact: true }).click();
    assert.match(await page.locator('#quiz-feedback').textContent(), /Resposta incorreta/);
    await page.screenshot({ path: path.join(artifacts, 'quiz-desktop.png'), fullPage: true });
    console.log('Galeria e quiz: filtros, correção, pontuação e reinício: OK');

    await goto('login.html');
    await page.getByRole('button', { name: 'Criar conta', exact: true }).click();
    await page.getByLabel('Nome de jogador').fill('Teste da Arena');
    await page.locator('#register-email').fill('teste.local@example.com');
    await page.locator('#register-password').fill('SenhaSomenteTeste2026');
    await page.getByLabel('Confirme a senha').fill('SenhaDiferente');
    await page.getByRole('button', { name: 'Criar minha conta' }).click();
    await page.waitForFunction(() => document.getElementById('account-message').textContent.includes('iguais'));
    await page.getByLabel('Confirme a senha').fill('SenhaSomenteTeste2026');
    await page.getByRole('button', { name: 'Criar minha conta' }).click();
    await page.locator('#account-profile').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#account-name').textContent(), 'Teste da Arena');
    const rawAccounts = await page.evaluate(() => localStorage.getItem('brawl-guide-accounts-v1'));
    assert.ok(!rawAccounts.includes('SenhaSomenteTeste2026'));
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('#account-profile').isVisible(), true);
    await page.getByRole('button', { name: 'Sair da conta' }).click();
    await page.locator('#login-email').fill('teste.local@example.com');
    await page.locator('#login-password').fill('SenhaErrada');
    await page.getByRole('button', { name: 'Entrar na conta' }).click();
    await page.waitForFunction(() => document.getElementById('account-message').textContent.includes('incorretos'));
    await page.locator('#login-password').fill('SenhaSomenteTeste2026');
    await page.getByRole('button', { name: 'Entrar na conta' }).click();
    await page.locator('#account-profile').waitFor({ state: 'visible' });
    await goto('quiz.html');
    assert.equal(await page.locator('[data-login-link]').textContent(), 'Minha conta');
    await goto('login.html');
    await page.getByRole('button', { name: 'Sair da conta' }).click();
    await page.getByRole('button', { name: 'Criar conta', exact: true }).click();
    await page.getByLabel('Nome de jogador').fill('Duplicado');
    await page.locator('#register-email').fill('TESTE.LOCAL@example.com');
    await page.locator('#register-password').fill('OutraSenhaExclusiva');
    await page.getByLabel('Confirme a senha').fill('OutraSenhaExclusiva');
    await page.getByRole('button', { name: 'Criar minha conta' }).click();
    await page.waitForFunction(() => document.getElementById('account-message').textContent.includes('já tem'));
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await page.screenshot({ path: path.join(artifacts, 'login-desktop.png'), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(artifacts, 'login-mobile.png'), fullPage: true });
    console.log('Conta: cadastro, confirmação, hash, persistência, senha incorreta, entrada, saída e duplicação: OK');

    await page.setViewportSize({ width: 1440, height: 1000 });
    await goto('tierlist.html');
    await page.screenshot({ path: path.join(artifacts, 'tierlist-desktop.png'), fullPage: true });
    await page.getByRole('link', { name: 'Leon', exact: true }).click();
    assert.ok(page.url().endsWith('brawlers.html#brawler-16000023'));
    await page.getByRole('button', { name: 'Guias' }).click();
    await page.locator('#guides-menu').getByRole('link', { name: 'Tier List' }).click();
    assert.ok(page.url().endsWith('tierlist.html'));
    await page.getByRole('button', { name: 'Guias' }).click();
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => getComputedStyle(document.getElementById('guides-menu')).visibility === 'hidden');
    assert.deepEqual(errors, [], 'Nenhuma exceção JavaScript no navegador');
    await context.close();
    console.log('Navegação, âncoras e ausência de exceções JavaScript: OK');
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => {
    if (browser) await browser.close();
    server.kill();
});
