import { execFileSync } from 'node:child_process'
import { lstatSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const archive = 'grimorio-tarotdajhu.tar.gz'
const numbered = (prefix, count) => Array.from({ length: count }, (_, i) => prefix + i + '.webp')

// Envie arquivos individuais para manter documentos, chaves e cópias locais fora do pacote.
const files = [
  'Dockerfile', '.dockerignore', 'docker-compose.yml', 'nginx.conf',
  'package.json', 'package-lock.json', 'tsconfig.json', 'vite.config.ts',
  'index.html', 'scripts/offline.mjs', 'vite.admin.ts', 'admin/index.html',
  'src/Metricas.tsx', 'src/admin/main.tsx', 'src/admin/admin.css', 'src/admin/Charts.tsx',
  'src/admin/charts.css', 'src/admin/types.ts', 'server/api.mjs', 'server/metrics.mjs',
  'server/access.mjs', 'server/approve.mjs', 'publicar.sh', 'ativar.sh',
  'src/main.tsx', 'src/store.tsx', 'src/Home.tsx', 'src/Study.tsx',
  'src/Arcana.tsx', 'src/Journal.tsx', 'src/Visuals.tsx',
  'src/Workbook.tsx', 'src/workbook.css', 'public/amostra.pdf', 'public/art/capa.webp',
  'src/style.css', 'src/pages.css', 'src/data/books.ts', 'src/data/cards.ts',
  'public/estrela.svg', 'public/luar.mp3', 'public/robots.txt', 'public/sitemap.xml',
  'public/art/noite.webp', ...numbered('public/art/ceu-', 3), ...numbered('public/art/livro-', 12),
  'public/cards/creditos.txt', ...numbered('public/cards/', 78),
]

for (const file of files) {
  if (!lstatSync(new URL(file, root)).isFile()) throw Error('Arquivo inválido: ' + file)
}
const cwd = fileURLToPath(root)
execFileSync('tar', ['-czf', archive, '--', ...files], { cwd, stdio: 'inherit' })
const contents = execFileSync('tar', ['-tzf', archive], { cwd, encoding: 'utf8' })
if (contents.trim().split(/\r?\n/).join('\n') !== files.join('\n')) {
  throw Error('O conteúdo do pacote diverge da lista de publicação.')
}
console.log(archive + ' criado e conferido com ' + files.length + ' arquivos.')
