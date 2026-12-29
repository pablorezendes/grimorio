# Tarot da Jhu

[Grimório interativo](https://grimorio.tarotdajhu.com.br/) para estudar Tarot Rider-Waite-Smith em português. A jornada reúne 12 livros e 48 lições, da história dos baralhos à interpretação das cartas. Cada lição traz uma proposta para o diário, uma questão de revisão comentada e referências.

## Como estudar

1. Em **Início**, escolha **Iniciar jornada** ou abra um livro. Observe as cartas citadas, responda ao exercício e marque a lição como concluída. O botão da capa retoma o estudo.
2. Em **Arcanos**, filtre as 78 cartas por grupo ou naipe, busque palavras-chave e marque favoritas. Cada ficha mostra a ilustração, leituras possíveis, correspondências e uma pergunta para reflexão.
3. Em **Tiragens**, escolha uma carta, três cartas ou dois caminhos. Vire as cartas e guarde sua hipótese com as posições. A **Carta do dia** permanece disponível até o fim do dia local.
4. Em **Diário**, volte aos registros para escrever uma revisão. Lições, fichas e registros têm opção de impressão ou salvamento em PDF pelo navegador.
5. Em **[Caderno](https://grimorio.tarotdajhu.com.br/#/caderno)**, experimente o primeiro dia de **21 dias de Tarot**. Compare duas interpretações de O Louco, anote a sua no diário ou baixe a amostra gratuita em PDF preenchível. Se veio de uma tiragem, pode voltar às mesmas cartas enquanto mantiver a página aberta.

As leituras são exercícios de interpretação simbólica. As correspondências herméticas são apresentadas como parte de uma tradição. O aplicativo separa essas leituras das fontes históricas e das anotações do estudante.

## Dados pessoais

O diário, as favoritas, o nome e o progresso ficam no armazenamento local do navegador, sem cadastro ou sincronização remota. No perfil, exporte uma cópia JSON antes de mudar de dispositivo, apagar dados do navegador ou alternar entre o site e a versão portátil. A restauração substitui os dados atuais após confirmação. O arquivo contém as anotações em texto aberto.

No site, ao abrir o exercício ou baixar o PDF, você pode responder a uma pesquisa opcional sobre o preço do caderno completo. A pesquisa registra somente a alternativa escolhida. Não há cadastro, pedido ou cobrança. O navegador guarda que você respondeu. A versão portátil inclui a amostra e funciona sem a pesquisa.

## Desenvolvimento

Use Node.js 22 e npm.

```sh
npm ci
npm run dev
```

- `npm run build` verifica o TypeScript, cria o site em `dist/` e gera `Tarot da Jhu.html` na raiz. Esse arquivo reúne imagens, fontes e áudio para uso offline. Links para fontes externas precisam de internet.
- `npm run preview` serve o site compilado localmente.
- `npm test` verifica o arquivo portátil com Playwright após o build. Use o Chrome instalado, defina `CHROME_PATH` ou rode `npx playwright install chromium`. A variável `TEST_URL` permite testar outro endereço em um perfil temporário.
- `npm run pacote` prepara um arquivo para instalações Docker sem Git. Consulte o [guia de publicação](PUBLICAR.md) para implantar pelo repositório com Docker Compose e Traefik.

## Créditos

Ilustrações históricas de Pamela Colman Smith para a edição Rider-Waite-Smith. Veja [créditos do baralho](public/cards/creditos.txt) e [arte das capas](ILUSTRACOES.md). A ambientação instrumental foi criada com Sound e começa desligada. A interface usa Cormorant Garamond, Manrope e ícones Lucide. As licenças das dependências distribuídas acompanham o build.
