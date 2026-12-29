import { openAccess } from './access.mjs'
process.umask(0o077)
const access = openAccess('/dados')
const ref = process.argv[2]
try {
  if (ref === 'renovar') {
    console.log('Nova chave do painel. Guarde-a em um local seguro.\n' + access.rotate())
  } else if (ref && access.approve(ref)) {
    console.log('Painel ativado para a chave deste computador.')
  } else {
    console.error('Solicitação inválida, vencida ou painel já ativado.')
    process.exitCode = 1
  }
} finally { access.close() }
