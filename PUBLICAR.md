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

A imagem compila o projeto com Node.js 22 e serve apenas `dist` pelo Nginx. O Traefik redireciona HTTP para HTTPS e solicita o certificado do subdomínio. Para atualizar, repita os passos 2 e 3.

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

## 5. Conferir a amostra e consultar a pesquisa

Abra [Caderno](https://grimorio.tarotdajhu.com.br/#/caderno), pratique o primeiro dia e confira se o PDF gratuito tem três páginas. Para testar a rota da pesquisa sem votar, use o comando abaixo. O código esperado é 405 porque a rota aceita apenas POST.

```sh
curl -s -o /dev/null -w '%{http_code}\n' https://grimorio.tarotdajhu.com.br/interesse/21-dias/1990/sim
```

Para consultar as contagens na VPS, execute

```sh
cd /srv/stack/grimorio &&
docker compose exec -T grimorio-tarotdajhu sh -c 'sort /var/lib/grimorio/votos.log | uniq -c'
```

Cada linha mostra o total seguido da rota. O final `sim` indica interesse em pagar R$ 19,90 uma só vez, `menos` indica preferência por um valor menor e `gratis` indica preferência pelo conteúdo gratuito. Uma opção ausente recebeu zero respostas. As contagens medem interesse declarado. O navegador evita perguntar de novo após uma resposta, mas uma pessoa pode responder em outros dispositivos.

O Nginx grava apenas o caminho da opção aceita no volume Docker `pesquisa`. O volume persiste nas atualizações normais com Compose. Não use `docker compose down -v` se quiser manter os dados. No ambiente de testes, o Playwright simula a resposta à pesquisa para evitar votos artificiais.
