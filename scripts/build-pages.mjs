// Gera as páginas estáticas do catálogo. Sem dependências externas.
import fs from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = file => fs.readFile(new URL(file, root), 'utf8');
const write = (file, text) => fs.writeFile(new URL(file, root), text.replace(/[\t ]+$/gm, ''));
const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const source = JSON.parse(await read('data/brawlers-source.json'));
const extra = JSON.parse(await read('data/brawlers-extra.json'));
const brawlers = [...new Map([...source.list, ...extra.list].map(item => [item.id, item])).values()]
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
const rarities = { 1: 'Inicial', 2: 'Raro', 3: 'Super-raro', 4: 'Épico', 5: 'Mítico', 6: 'Lendário', 7: 'Ultra lendário' };
const classes = { 1: 'Destruidor', 2: 'Tanque', 3: 'Tiro preciso', 4: 'Artilharia', 5: 'Controle', 6: 'Algoz', 7: 'Suporte' };
const tips = {
    1: 'Pressione os adversários com dano e ajude sua equipe a conquistar espaço na arena.',
    2: 'Use a resistência para disputar espaço e proteger sua equipe. Escolha bem a hora de avançar.',
    3: 'Procure linhas de tiro abertas, mantenha distância e valorize a precisão dos disparos.',
    4: 'Aproveite obstáculos e controle caminhos com seus ataques. Evite ficar exposto de perto.',
    5: 'Controle as rotas e os objetivos para limitar as opções de movimento dos adversários.',
    6: 'Busque oportunidades contra inimigos vulneráveis e planeje uma rota de saída.',
    7: 'Acompanhe sua equipe e use suas habilidades para ajudar os aliados nos momentos decisivos.'
};
const descriptions = {
    Shelly: 'Dispara rajadas com sua espingarda. Seu Super destrói coberturas e empurra os inimigos para trás.',
    Colt: 'Armado com duas pistolas, dispara rajadas de longo alcance. Mire com cuidado para acertar a sequência completa.',
    Leon: 'Atira lâminas e usa seu Super para ficar invisível por alguns segundos, surpreendendo os adversários.',
    Spike: 'Este cacto arremessa granadas que explodem em espinhos, ajudando a controlar caminhos e rotas no mapa.'
};

function header(current) {
    const link = (file, label, extra = '') => `<a href="${file}"${current === file ? ' aria-current="page"' : ''}${extra}>${label}</a>`;
    return `    <header>
        <div class="logo"><h1>BRAWL STARS <span>GUIDE</span></h1></div>
        <nav aria-label="Navegação principal">
            <ul class="menu">
                <li>${link('index.html', 'Home')}</li>
                <li class="has-submenu">
                    <button class="submenu-toggle" type="button" aria-expanded="false" aria-controls="guides-menu">Guias <span class="arrow" aria-hidden="true">▼</span></button>
                    <ul class="submenu" id="guides-menu">
                        <li>${link('brawlers.html', 'Brawlers')}</li>
                        <li>${link('dicas.html', 'Dicas')}</li>
                        <li>${link('tierlist.html', 'Tier List')}</li>
                    </ul>
                </li>
                <li>${link('modos.html', 'Modos')}</li>
                <li>${link('curiosidades.html', 'Curiosidades')}</li>
                <li>${link('quiz.html', 'Quiz')}</li>
                <li>${link('eventos.html', 'Eventos')}</li>
                <li>${link('contato.html', 'Contato')}</li>
                <li>${link('login.html', 'Entrar', ' data-login-link')}</li>
            </ul>
        </nav>
    </header>`;
}
const footer = `    <footer><p>&copy; 2026 Brawl Stars Guide. Projeto educacional feito por fãs.</p><p>Conteúdo não oficial, sem vínculo com a Supercell. Imagens: <a href="https://github.com/Brawlify/CDN">Brawlify / Supercell</a>.</p></footer>`;
function page(file, title, content, scripts = []) {
    return `<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Guia de fãs de Brawl Stars: personagens, modos, dicas e um quiz para testar seus conhecimentos.">
    <title>${title} - Brawl Stars Guide</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Luckiest+Guy&family=Poppins:wght@300;400;500;700;800&display=swap" rel="stylesheet">
    <script src="js/site.js" defer></script>
${scripts.map(src => `    <script src="${src}" defer></script>`).join('\n')}
</head>
<body>
    <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
${header(file)}
${content}
${footer}
</body>
</html>
`;
}

const portrait = (item, size = 200) => `<img src="img/brawlers/${item.id}.png" alt="${escape(item.name)}" width="${size}" height="${size}" loading="lazy" decoding="async">`;
const options = values => Object.entries(values).map(([id, name]) => `<option value="${id}">${name}</option>`).join('');
const activeCount = brawlers.filter(item => item.released).length;
const cards = brawlers.map(item => `                <article id="brawler-${item.id}" class="card brawler-card" data-brawler="${escape(item.name)}" data-rarity="${item.rarity.id}" data-class="${item.class.id}">
                    <div class="brawler-portrait rarity-${item.rarity.id}">${portrait(item)}</div>
                    <div class="card-badge rarity-${item.rarity.id}">${rarities[item.rarity.id]}</div>
                    <h3>${escape(item.name)}</h3>
                    ${!item.released ? '<p class="archive-label">Personagem temporário · arquivo</p>' : ''}
                    <p><strong>Classe:</strong> ${classes[item.class.id]}</p>
                    <p class="brawler-desc">${escape(item.descriptionPt || descriptions[item.name] || tips[item.class.id])}</p>
                    ${item.description && !descriptions[item.name] ? `<details class="brawler-story"><summary>História original (inglês)</summary><p lang="en">${escape(item.description)}</p></details>` : ''}
                    <a class="text-link" href="${escape(item.link)}">Ver ficha no Brawlify</a>
                </article>`).join('\n');

await write('brawlers.html', page('brawlers.html', 'Brawlers', `    <section class="hero page-hero">
        <div class="hero-overlay"></div>
        <img src="img/brawl1.jpg" alt="Universo Brawl Stars" class="hero-bg">
        <div class="hero-text"><h2>Conheça os Brawlers</h2><p>Cada personagem tem seu estilo. Encontre o seu favorito e domine a arena!</p></div>
    </section>
    <main id="conteudo">
        <section class="cards-section" aria-labelledby="gallery-title">
            <h2 id="gallery-title" class="section-title">Galeria de Personagens</h2>
            <p class="section-intro">${activeCount} brawlers do catálogo e um personagem temporário no arquivo. Explore os retratos, raridades e estilos de jogo.</p>
            <p class="source-note">Catálogo conferido em 30/11/2026 com <a href="https://brawlapi.com/">BrawlAPI</a> e <a href="https://brawlify.com/brawlers">Brawlify</a>. As dicas resumem cada classe; a história original está disponível em inglês.</p>
            <div class="filter-panel">
                <div class="field"><label for="brawler-search">Buscar brawler</label><input id="brawler-search" type="search" placeholder="Ex.: Shelly, Spike, Ruby" autocomplete="off"></div>
                <div class="field"><label for="brawler-rarity">Raridade</label><select id="brawler-rarity"><option value="">Todas</option>${options(rarities)}</select></div>
                <div class="field"><label for="brawler-class">Classe</label><select id="brawler-class"><option value="">Todas</option>${options(classes)}</select></div>
                <button id="brawler-clear" class="button-secondary" type="button">Limpar filtros</button>
            </div>
            <noscript><p class="notice">Ative o JavaScript para usar os filtros. A galeria completa continua disponível abaixo.</p></noscript>
            <p id="brawler-count" class="result-count" role="status" aria-live="polite">${brawlers.length} brawlers</p>
            <p id="brawler-empty" class="notice" hidden>Nenhum brawler encontrado. Tente outro nome ou limpe os filtros.</p>
            <div class="cards-container brawlers-grid">
${cards}
            </div>
        </section>
    </main>`, ['js/brawlers.js']));

const modes = [
    [48000006, 'Combate Solo', 'Sobrevivência', 'Entre na arena por conta própria, colete cubos de poder e cuide do gás que reduz a área segura. O último sobrevivente vence.', 'Evite confrontos sem vantagem e mantenha uma rota de fuga.'],
    [48000009, 'Combate Duplo', 'Sobrevivência em dupla', 'Sobreviva com um parceiro e proteja sua dupla até o fim da partida. A equipe que permanecer na arena vence.', 'Fiquem próximos para trocar dano e proteger um ao outro.'],
    [48000000, 'Pique-Gema', 'Objetivo em equipe', 'Colete e mantenha pelo menos 10 gemas com sua equipe até o fim da contagem. Proteja o portador das gemas e controle o centro.', 'Com muitas gemas, priorize sobreviver em vez de perseguir inimigos.'],
    [48000005, 'Fute-Brawl', 'Esporte em equipe', 'Leve a bola até o gol adversário. Marcar dois gols garante a vitória; ao fim do tempo, vence a equipe com mais gols, se não houver empate.', 'Passe a bola e abra espaço com sua equipe antes de tentar o gol.'],
    [48000002, 'Roubo', 'Ataque e defesa', 'Ataque o cofre adversário enquanto protege o seu. Destruir o cofre inimigo é o objetivo principal da partida.', 'Equilibre a pressão no cofre com a defesa das rotas.'],
    [48000003, 'Caça-Estrelas', 'Eliminações em equipe', 'Elimine adversários para acumular estrelas. Quanto maior sua recompensa, mais importante se torna manter uma posição segura.', 'Evite entregar uma vantagem de estrelas em uma troca arriscada.'],
    [48000017, 'Zona Estratégica', 'Controle de área', 'Ocupe as zonas indicadas para acumular progresso. Expulse os adversários e mantenha presença no objetivo com sua equipe.', 'Controle os acessos à zona em vez de lutar longe dela.'],
    [48000020, 'Nocaute', 'Rodadas sem reaparecimento', 'Elimine a equipe adversária para vencer a rodada. Quem é eliminado espera a próxima rodada para voltar à arena.', 'Preserve sua vida e coordene os ataques com os aliados.'],
    [48000024, 'Duelos', 'Confronto individual', 'Monte um trio de brawlers para enfrentar outro jogador em confrontos individuais. Cada derrota leva seu próximo personagem à arena.', 'Escolha brawlers que cubram as fraquezas uns dos outros.']
];
await write('modos.html', page('modos.html', 'Modos de Jogo', `    <main id="conteudo">
        <section class="cards-section">
            <h2 class="section-title">Modos de Jogo</h2>
            <p class="section-intro">Um objetivo diferente em cada arena. Conheça os modos e escolha sua estratégia.</p>
            <p class="source-note">A disponibilidade e as regras específicas podem variar com a rotação de eventos do jogo. Ícones do catálogo Brawlify.</p>
            <div class="cards-container modes-grid">
${modes.map(([id, name, type, description, tip]) => `                <article class="card mode-card">
                    <div class="mode-art"><img src="img/modos/${id}.png" alt="Ícone do modo ${name}" width="120" height="120" loading="lazy"></div>
                    <p class="eyebrow">${type}</p><h3>${name}</h3><p>${description}</p>
                    <p class="mode-tip"><strong>Dica de arena:</strong> ${tip}</p>
                </article>`).join('\n')}
            </div>
        </section>
    </main>`));

const tiers = [
    ['S', 'Destaques do guia', ['Leon', 'Spike', 'Surge']],
    ['A', 'Boas opções para explorar', ['Colt', 'Jessie', 'Max']],
    ['B', 'Escolhas situacionais', ['Bull', 'Shelly', 'Nita']]
];
await write('tierlist.html', page('tierlist.html', 'Tier List', `    <main id="conteudo">
        <section class="cards-section tier-section">
            <h2 class="section-title">Tier List da Arena</h2>
            <p class="section-intro">Uma seleção para começar a explorar diferentes estilos de jogo.</p>
            <div class="notice tier-note"><strong>Como ler esta lista:</strong> esta seleção editorial é um ponto de partida para explorar os brawlers. S destaca os favoritos do guia, A reúne boas opções e B traz escolhas situacionais. Mapas, balanceamentos e a composição da equipe mudam a força de cada personagem.</div>
            <div class="tier-board">
${tiers.map(([tier, label, names]) => `                <section class="tier-row tier-${tier.toLowerCase()}" aria-labelledby="tier-${tier}">
                    <div class="tier-label"><h3 id="tier-${tier}">Tier ${tier}</h3><p>${label}</p></div>
                    <ul class="tier-brawlers">${names.map(name => {
                        const item = brawlers.find(brawler => brawler.name === name);
                        return `<li><a href="brawlers.html#brawler-${item.id}">${portrait(item, 100).replace(/alt="[^"]*"/, 'alt=""')}<span>${name}</span></a></li>`;
                    }).join('')}</ul>
                </section>`).join('\n')}
            </div>
            <a class="btn-action" href="brawlers.html">Explorar todos os brawlers</a>
        </section>
    </main>`));

await write('login.html', page('login.html', 'Minha Conta', `    <main id="conteudo" class="account-page">
        <section class="account-section" aria-labelledby="login-title">
            <div class="account-intro"><p class="eyebrow">Seu espaço na arena</p><h2 id="login-title" class="section-title">Entre para o time</h2><p>Crie seu perfil de fã e continue explorando o guia.</p><img src="img/brawlers/16000000.png" alt="Shelly, pronta para a arena" width="200" height="200"></div>
            <div class="account-panel">
                <p class="notice">Conta de demonstração: os dados ficam apenas neste navegador. Não é uma conta do Brawl Stars ou Supercell ID. Use uma senha exclusiva para este projeto.</p>
                <noscript><p class="notice">Ative o JavaScript para criar uma conta e entrar.</p></noscript>
                <div id="account-forms" hidden>
                    <div class="account-tabs" role="group" aria-label="Acesso à conta">
                        <button id="show-login" class="button-secondary" type="button" aria-pressed="true" aria-controls="login-form">Entrar</button>
                        <button id="show-register" class="button-secondary" type="button" aria-pressed="false" aria-controls="register-form">Criar conta</button>
                    </div>
                    <form id="login-form">
                        <h3>Acesse sua conta local</h3>
                        <div class="field"><label for="login-email">E-mail</label><input id="login-email" name="email" type="email" autocomplete="username" maxlength="254" required></div>
                        <div class="field"><label for="login-password">Senha</label><input id="login-password" name="password" type="password" autocomplete="current-password" maxlength="128" required></div>
                        <button class="button-primary" type="submit">Entrar na conta</button>
                    </form>
                    <form id="register-form" hidden>
                        <h3>Crie seu perfil</h3>
                        <div class="field"><label for="register-name">Nome de jogador</label><input id="register-name" name="name" autocomplete="nickname" minlength="2" maxlength="30" required></div>
                        <div class="field"><label for="register-email">E-mail</label><input id="register-email" name="email" type="email" autocomplete="username" maxlength="254" required></div>
                        <div class="field"><label for="register-password">Senha</label><input id="register-password" name="password" type="password" autocomplete="new-password" minlength="8" maxlength="128" aria-describedby="password-help" required><small id="password-help">Use pelo menos 8 caracteres.</small></div>
                        <div class="field"><label for="register-confirm">Confirme a senha</label><input id="register-confirm" name="confirmation" type="password" autocomplete="new-password" minlength="8" maxlength="128" required></div>
                        <button class="button-primary" type="submit">Criar minha conta</button>
                    </form>
                </div>
                <div id="account-profile" hidden>
                    <h3 id="account-heading" tabindex="-1">Bem-vindo à arena, <span id="account-name"></span>!</h3>
                    <p id="account-email"></p><p>Sua sessão local está ativa nesta aba por até 24 horas.</p>
                    <div class="account-actions"><a class="button-primary" href="quiz.html">Jogar o quiz</a><button id="account-logout" class="button-secondary" type="button">Sair da conta</button></div>
                </div>
                <p id="account-message" class="form-message" role="status" aria-live="polite" aria-atomic="true"></p>
                <p class="source-note">O cadastro continua salvo após fechar a aba; a sessão termina ao fechar a aba ou sair. Limpar os dados do navegador remove as contas locais. Não há recuperação por e-mail.</p>
            </div>
        </section>
    </main>`, ['js/login.js']));

// Recompõe a home que estava truncada e mantém a proposta original do guia.
await write('index.html', page('index.html', 'Home', `    <section class="hero">
        <div class="hero-overlay"></div>
        <img src="img/brawl1.jpg" alt="Banner principal do Brawl Stars" class="hero-bg" fetchpriority="high">
        <div class="hero-text"><h2>Domine o Brawl Stars</h2><p>Dicas, curiosidades e estratégias para você subir de rank e detonar na arena!</p><a href="#experiencia" class="btn-action">Iniciar Jornada</a></div>
    </section>
    <main id="conteudo">
        <section id="experiencia" class="game-experience"><div class="experience-content"><h2>Como é a Experiência de Jogo?</h2><p>Brawl Stars é um jogo de ação multiplayer de ritmo acelerado desenvolvido pela Supercell. Cada partida combina reflexos, estratégia e trabalho em equipe em arenas cheias de desafios.</p><p>Experimente diferentes brawlers, aprenda os objetivos de cada modo e encontre o estilo que combina com você. Este guia reúne personagens, dicas e curiosidades para acompanhar sua jornada.</p><a class="text-link" href="modos.html">Conheça os modos de jogo</a></div></section>
        <section class="cards-section"><h2 class="section-title">Prepare-se para a arena</h2><div class="cards-container">
            <article class="card home-card"><img src="img/brawlers/16000023.png" alt="Leon" width="140" height="140" loading="lazy"><h3>Encontre seu brawler</h3><p>Explore ${activeCount} personagens, suas raridades e classes. Busque seu favorito na galeria.</p><a class="text-link" href="brawlers.html">Explorar brawlers</a></article>
            <article class="card home-card"><img src="img/modos/48000005.png" alt="Ícone do Fute-Brawl" width="140" height="140" loading="lazy"><h3>Jogue com estratégia</h3><p>Entenda os objetivos da arena e veja dicas para ajudar sua equipe a vencer.</p><a class="text-link" href="dicas.html">Ver dicas de jogo</a></article>
            <article class="card home-card"><img src="img/brawlers/16000005.png" alt="Spike" width="140" height="140" loading="lazy"><h3>Aceite o desafio</h3><p>Teste seus conhecimentos no quiz de Brawl Stars e descubra sua pontuação.</p><a class="text-link" href="quiz.html">Jogar o quiz</a></article>
        </div></section>
    </main>`));

// Unifica o acesso às funcionalidades sem substituir o conteúdo das outras páginas.
for (const file of ['dicas.html', 'curiosidades.html', 'eventos.html', 'contato.html', 'quiz.html']) {
    let html = await read(file);
    html = html.replace(/<header>[\s\S]*?<\/header>/, header(file).trimStart());
    html = html.replace(/<footer(?:\s[^>]*)?>[\s\S]*?<\/footer>/, footer.trimStart());
    if (!html.includes('src="js/site.js"')) html = html.replace('</head>', '    <script src="js/site.js" defer></script>\n</head>');
    if (!html.includes('class="skip-link"')) html = html.replace('<body>', '<body>\n    <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>');
    html = html.replace(/<main(?: class="([^"]*)")?>/, (_, className) => `<main id="conteudo"${className ? ` class="${className}"` : ''}>`);
    await write(file, html);
}
console.log(`Páginas geradas: ${activeCount} brawlers + ${brawlers.length - activeCount} temporário; ${modes.length} modos; tier list; login; home e navegação.`);
