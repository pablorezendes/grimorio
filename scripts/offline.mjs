import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {extname} from 'node:path'

// Bundle the Vite output, artwork and sound into one HTML file that works over file://.
const read=path=>readFileSync('dist/'+path,'utf8')
const packages=['@fontsource-variable/manrope','@fontsource-variable/cormorant-garamond','lucide-react','react','react-dom','scheduler']
const licenses=packages.map(name=>name+'\n'+readFileSync('node_modules/'+name+'/LICENSE','utf8')).join('\n\n')
writeFileSync('dist/licencas.txt',licenses)
const encode=(path,type)=>'data:'+type+';base64,'+readFileSync('dist/'+path).toString('base64')
const files={'luar.mp3':encode('luar.mp3','audio/mpeg'),'amostra.pdf':encode('amostra.pdf','application/pdf')}
for(const folder of ['art','cards']){
  for(const item of readdirSync('dist/'+folder)){
    if(extname(item)==='.webp')files[folder+'/'+item]=encode(folder+'/'+item,'image/webp')
  }
}
let script=''
const html=read('index.html')
  .replace('./estrela.svg',encode('estrela.svg','image/svg+xml'))
  .replace(/<script [^>]*src="\.\/([^"]+)"[^>]*><\/script>/,(_,path)=>{
    script=read(path).replace(/<\/script/gi,'<\\/script')
    return ''
  })
  .replace(/<link [^>]*href="\.\/([^"]+\.css)"[^>]*>/,(_,path)=>'<style>'+read(path)+'</style>')
  .replace('</body>',()=>'<script>window.offlineAssets='+JSON.stringify(files)+'</script><script type="module">'+script+'</script><!--\n'+licenses.replaceAll('--','- -')+'\n--></body>')
if(!script||html.includes('="./assets/')||!html.includes('<style>'))throw Error('Arquivos não incorporados')
writeFileSync('Tarot da Jhu.html',html)
console.log('Versão portátil criada com '+Object.keys(files).length+' recursos locais.')
