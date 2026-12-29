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

O site usa um cookie aleatório de até 180 dias para estimar visitantes, aberturas do caderno, inícios da prática e entregas da amostra. A base de métricas guarda o dia de Brasília e um identificador derivado desse cookie para evitar duplicatas. Ela fica separada do diário e não guarda IP, nome, pergunta ou anotações. Em **Privacidade**, no rodapé, é possível desativar ou reativar a medição para o navegador.

Ao abrir o exercício ou baixar o PDF, você pode responder a uma pesquisa opcional sobre o preço do caderno completo. Com a medição ativa, a resposta fica vinculada ao identificador para contar só o primeiro voto. Com a medição desativada, a escolha entra apenas na contagem do dia. Não há cadastro, pedido ou cobrança. A edição portátil inclui a amostra e funciona sem medição nem pesquisa.

## Administração

O [painel privado](https://grimorio.tarotdajhu.com.br/admin/) mostra os indicadores agregados, o histórico e a distribuição das respostas, com filtros e exportação em CSV. Veja a [configuração de acesso](PUBLICAR.md#5-painel-administrativo). Os dados seguem no volume Docker nas atualizações.

## Desenvolvimento

Use Node.js 22.16 ou superior e npm.

```sh
npm ci
npm run dev
```

- `npm run build` verifica o TypeScript, cria o site em `dist/` e gera `Tarot da Jhu.html` na raiz. Esse arquivo reúne imagens, fontes e áudio para uso offline. Links para fontes externas precisam de internet.
- `npm run preview` serve somente os arquivos estáticos. A API e o painel completo funcionam no ambiente Docker. A interface administrativa é compilada separadamente em `dist/admin/`.
- `npm run test:painel` verifica a API, persistência, autenticação e contagens. Após o build, `npm run test:interface` verifica as telas e o CSV no Chrome com API e banco temporários, sem atingir a produção.
- `npm test` verifica o arquivo portátil com Playwright após o build. Use o Chrome instalado, defina `CHROME_PATH` ou rode `npx playwright install chromium`. A variável `TEST_URL` permite testar outro endereço em um perfil temporário.
- `npm run pacote` prepara um arquivo para instalações Docker sem Git. Consulte o [guia de publicação](PUBLICAR.md) para implantar pelo repositório com Docker Compose e Traefik.

## Créditos

Ilustrações históricas de Pamela Colman Smith para a edição Rider-Waite-Smith. Veja [créditos do baralho](public/cards/creditos.txt) e [arte das capas](ILUSTRACOES.md). A ambientação instrumental foi criada com Sound e começa desligada. A interface usa Cormorant Garamond, Manrope e ícones Lucide. As licenças das dependências distribuídas acompanham o build.
