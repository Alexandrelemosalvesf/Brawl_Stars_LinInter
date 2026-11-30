# Brawl Stars Guide

Projeto educacional em HTML, CSS e JavaScript puro, sem banco de dados e sem etapa de build para navegar.

## Como abrir

Abra `index.html` no navegador ou use a extensão Live Server do VS Code. Para testar o login com armazenamento e criptografia no mesmo endereço em todas as páginas, prefira um servidor local.

Com Node.js instalado:

```sh
node scripts/serve.mjs
```

Acesse http://127.0.0.1:4173. Encerre o servidor com Ctrl+C.

## Funcionalidades

- Galeria estática de 111 brawlers do catálogo consultado em 30/11/2026 e Buzz Lightyear como personagem temporário de arquivo; 112 retratos locais, busca por nome e filtros por raridade e classe.
- Nove modos de jogo, com ícones locais, objetivos e dicas.
- Tier list com retratos e os nove personagens da seleção original, identificada como referência editorial, sem promessa de meta atual.
- Quiz de seis perguntas com correção, explicações, pontuação e reinício.
- Cadastro, login, sessão e saída demonstrativos no navegador.
- Navegação compartilhada, estilos responsivos e página inicial recomposta.

As contas ficam em `localStorage`; a sessão fica em `sessionStorage`, nesta aba, por até 24 horas. A senha é derivada com PBKDF2/SHA-256 e salt aleatório; a senha original não é salva. Não há servidor de autenticação, proteção de conteúdo, envio de e-mail ou recuperação de senha. Os dados podem ser alterados nas ferramentas do navegador. Use credenciais exclusivas de teste. Limpar os dados do site remove as contas.

## Organização

- `css/style.css`: tema e componentes compartilhados.
- `css/quiz.css`: estilos do quiz.
- `js/site.js`: menu e identificação da sessão.
- `js/brawlers.js`: filtros da galeria.
- `js/quiz.js`: perguntas e fluxo do quiz.
- `js/login.js`: contas e sessão locais.
- `img/brawlers/` e `img/modos/`: imagens locais.
- `data/`: snapshot da API e complemento dos três personagens mais recentes.

Os nomes canônicos do catálogo são mantidos. As classes, raridades e dicas estão em português; as histórias originais da API aparecem em inglês, em detalhes expansíveis. As fontes do Google têm alternativas do sistema quando não há internet.

## Verificação

Sem dependências adicionais:

```sh
node scripts/verify.mjs
```

Verifica estrutura, links, âncoras, imagens PNG, catálogo, quiz, filtros, cadastro, senha incorreta, duplicação de conta, persistência, expiração e falhas de armazenamento. Os testes usam dados de demonstração isolados e não alteram contas do navegador.

O teste opcional `scripts/browser-check.cjs` usa Playwright e Chrome para validar as dez páginas, os fluxos no navegador e as larguras de 1440, 390 e 320 pixels. Ele inicia e encerra seu próprio servidor e salva capturas em `artifacts/`. Requer Playwright instalado no ambiente de desenvolvimento; não é uma dependência do site.

## Atualização do catálogo

O site não faz chamadas à API durante a navegação. Para atualizar, substitua os snapshots em `data/`, revise o complemento e execute:

```sh
node scripts/build-pages.mjs
```

Esse script regenera `index.html`, `brawlers.html`, `modos.html`, `tierlist.html` e `login.html`; também sincroniza cabeçalhos e rodapés das demais páginas. Ajustes futuros nessas cinco páginas devem ser refletidos no gerador.

Para baixar novamente as imagens no PowerShell 7, com acesso à internet:

```powershell
./scripts/download-assets.ps1
```

## Fontes e créditos

- [BrawlAPI](https://brawlapi.com/) — catálogo-base em `https://api.brawlapi.com/v1/brawlers` e modos em `https://api.brawlapi.com/v1/gamemodes`.
- [Catálogo Brawlify](https://brawlify.com/brawlers) — conferência dos 111 personagens atuais.
- [Thunder Frogs](https://brawlify.com/brawlers/16000111), [Rey](https://brawlify.com/brawlers/16000112) e [Ruby](https://brawlify.com/brawlers/16000113) — complemento ao snapshot da API.
- [Brawlify CDN](https://github.com/Brawlify/CDN) — retratos e ícones distribuídos publicamente a partir de recursos do jogo e do Fan Kit da Supercell.

Projeto de fãs, sem vínculo, patrocínio ou aprovação da Supercell. Brawl Stars e seus personagens pertencem à Supercell.
