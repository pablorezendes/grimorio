# Publicar o grimório

O endereço é [grimorio.tarotdajhu.com.br](https://grimorio.tarotdajhu.com.br/). O projeto Compose, a imagem e o contêiner usam o nome `grimorio-tarotdajhu`. Todos os comandos da VPS usam a pasta exclusiva `/srv/stack/grimorio`.

## Publicar pelo GitHub

Na primeira instalação, use o repositório público e um diretório novo na VPS.

```sh
cd /srv/stack &&
docker network inspect proxy >/dev/null &&
git clone https://github.com/pablorezendes/grimorio.git grimorio &&
cd grimorio &&
docker compose config --quiet &&
docker compose up -d --build --wait &&
docker compose ps
```

Para atualizar uma instalação feita com Git, publique a revisão na branch `main` e execute na VPS.

```sh
cd /srv/stack/grimorio &&
git pull --ff-only origin main &&
sh publicar.sh
```

Confira o endereço conforme a seção 4. As etapas de envio de arquivo abaixo atendem instalações sem Git.

## 1. Conferir o domínio

Na zona DNS de `tarotdajhu.com.br`, confira se o registro A de `grimorio` aponta para o IPv4 público da VPS. Se houver um registro AAAA para esse subdomínio, confira também o IPv6. Mantenha os registros do domínio principal e de `www` como estão.

A configuração usa o Traefik existente, a rede externa `proxy`, os pontos de entrada `web` e `websecure` e o resolvedor de certificados `le`. O Nginx escuta na porta 80 da rede Docker. O Compose não publica portas na VPS.

## 2. Enviar pelo PowerShell local

Abra o PowerShell no computador, na pasta do projeto. Quando solicitado, informe o mesmo destino que usa no SSH, no formato `usuario@servidor` ou pelo apelido configurado no SSH.

```powershell
$destino = Read-Host 'Destino SSH da VPS'
node .\scripts\pacote.mjs
if ($LASTEXITCODE -ne 0) { throw 'Falha ao criar o pacote' }
scp .\grimorio-tarotdajhu.tar.gz "${destino}:grimorio-tarotdajhu.tar.gz"
if ($LASTEXITCODE -ne 0) { throw 'Falha ao enviar o pacote' }
```

O arquivo vai para a pasta pessoal do usuário remoto. Se a sessão já estiver aberta, volte a ela. Caso contrário, use `ssh $destino` no mesmo PowerShell. Para uma porta personalizada, use `scp -P PORTA` e `ssh -p PORTA`.

O script usa Node.js e `tar` para incluir e conferir apenas os arquivos definidos em `scripts/pacote.mjs`. Os documentos do Word, o HTML portátil, `node_modules`, arquivos de ambiente, credenciais e dados do navegador ficam fora. Se criar novos arquivos necessários ao build, atualize essa lista e a lista de inclusão em `.dockerignore`.

## 3. Publicar na sessão SSH da VPS

Use a mesma conta do envio, com permissão para usar o Docker e criar a pasta em `/srv/stack`. Cole o bloco inteiro. Se uma etapa falhar, as seguintes serão interrompidas e a sessão continuará aberta.

```sh
(
  set -eu
  pacote="$HOME/grimorio-tarotdajhu.tar.gz"
  test -s "$pacote"
  docker network inspect proxy >/dev/null
  mkdir -p /srv/stack/grimorio
  cd /srv/stack/grimorio
  tar -xzf "$pacote"
  docker compose config --quiet
  docker compose up -d --build grimorio-tarotdajhu
  docker compose ps
  docker compose exec -T grimorio-tarotdajhu nginx -t
)
```

O Nginx serve a interface compilada e encaminha as requisições de dados ao serviço interno `painel`. A API em Node.js 22 não publica portas. O Traefik redireciona HTTP para HTTPS e solicita o certificado do subdomínio. Para atualizar, repita os passos 2 e 3.

## 4. Verificar o resultado

Depois que o DNS e o certificado estiverem disponíveis, execute na VPS.

```sh
curl -I http://grimorio.tarotdajhu.com.br/
curl -fsSI https://grimorio.tarotdajhu.com.br/
curl -fsS https://grimorio.tarotdajhu.com.br/ | grep 'Tarot da Jhu'
```

Confira o redirecionamento para HTTPS na primeira resposta e o código 200 na segunda. Abra o site e teste uma lição. Para trazer o diário e o progresso da edição portátil, use **Perfil e preferências → Exportar** no arquivo local e **Importar** no site. Faça uma cópia dos dados já salvos no site antes de confirmar a substituição.

Para consultar os registros do grimório, use o bloco abaixo.

```sh
cd /srv/stack/grimorio && docker compose logs --tail=80 grimorio-tarotdajhu
```

Se precisar tirar somente o grimório do ar, execute `cd /srv/stack/grimorio && docker compose stop grimorio-tarotdajhu`. Para reativá-lo, substitua `stop` por `start`.

## 5. Painel administrativo

Abra o [painel de resultados](https://grimorio.tarotdajhu.com.br/admin/). Cole a chave da administração e escolha **Entrar no painel**. A sessão vale até 12 horas e expira quando a API reinicia. Use **Sair** ao terminar.

### Primeiro acesso em uma instalação nova

Com a nova versão no ar, execute `npm run acesso` no computador de administração, na pasta do projeto. O comando cria a chave em `privado/acesso-painel.txt`, envia seu verificador via HTTPS e mostra a referência temporária da solicitação. Esse arquivo é privado. Não envie o conteúdo ao GitHub nem por mensagem.

Na VPS, em `/srv/stack/grimorio`, execute o comando `sh ativar.sh` com a referência gerada no seu computador. Confirme apenas uma solicitação que você iniciou. A referência expira em 15 minutos e não serve para entrar no painel. A ativação fecha o cadastro inicial. Se precisar substituir a chave, use `sh ativar.sh renovar` diretamente na VPS em um terminal privado e guarde a nova chave. Isso invalida a chave anterior e as sessões abertas.

### Como acompanhar os resultados

Escolha **Hoje**, **7 dias**, **30 dias**, **90 dias** ou **Tudo**. Os números atualizam a cada minuto enquanto a página estiver visível. Passe o mouse pelo gráfico diário ou use as setas. Para consultar os registros agregados, abra **Dados por dia** ou **Exportar CSV**. O CSV usa ponto e vírgula como separador.

- Visitantes e pessoas que baixaram contam navegadores distintos no período. Um aparelho pode ser compartilhado e uma pessoa pode usar mais de um navegador. Os totais do período não são a soma das contagens diárias.
- Downloads medem envios do PDF e incluem repetições. Não confirmam leitura ou salvamento. Pessoas que desativaram a medição ficam fora das contagens automáticas.
- O interesse é o número de respostas afirmativas dividido por todas as respostas voluntárias. Ele não comprova vendas. Os votos sem data do sistema anterior aparecem apenas em **Tudo**. O histórico diário de visitas e downloads começa na ativação da nova versão.

Teste as rotas sem criar eventos. Os resultados esperados são 401 para o resumo sem sessão, 200 para os cabeçalhos do PDF e 405 para uma tentativa de consultar a rota de votação com GET.

```sh
curl -s -o /dev/null -w '%{http_code}\n' -H 'X-Grimorio: painel' 'https://grimorio.tarotdajhu.com.br/api/admin/resumo?dias=7'
curl -fsSI https://grimorio.tarotdajhu.com.br/api/amostra
curl -s -o /dev/null -w '%{http_code}\n' https://grimorio.tarotdajhu.com.br/interesse/21-dias/1990/sim
```

O volume Docker `metricas` contém os bancos SQLite de acesso e métricas. O volume `pesquisa` é montado somente para leitura dos votos antigos. As atualizações preservam os dois volumes. Não use `docker compose down -v` se quiser conservar os dados. Mantenha cópias protegidas dos volumes com a API parada ou use o mecanismo de backup do SQLite.
