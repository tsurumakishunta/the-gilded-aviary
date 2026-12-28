import {build} from 'esbuild'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import subset from 'subset-font'
const {outputFiles:[out]}=await build({entryPoints:['src/main.js'],bundle:true,write:false,format:'iife',target:'es2020',minify:true,legalComments:'none',charset:'utf8'})
const style=await readFile('src/interface.css','utf8')
const template=(await readFile('src/frame.html','utf8')).replace('/*STYLE*/',()=>style)
const glyphs = Array.from(new Set((template+out.text).match(/[ぁ-ヿ一-龥々「」]+/g)?.join('')??'')).join('')
const dir='node_modules/@fontsource/shippori-mincho/'
const font=await subset(await readFile(dir+'files/shippori-mincho-japanese-400-normal.woff2'),glyphs,{targetFormat:'woff2'})
const licenses=await Promise.all([dir+'LICENSE','node_modules/three/LICENSE'].map(f=>readFile(f,'utf8')))
const page=template.replace('/*FONT*/',()=>font.toString('base64')).replace('/*GAME*/',()=>out.text.replace(/<\/script/ig,'<\\/script'))+'\n<!--\n'+licenses.join('\n')+'\n-->'
await mkdir('docs',{recursive:true})
await Promise.all(['index.html','docs/index.html'].map(file=>writeFile(file,page)))
console.log('Aviary · index.html + docs/index.html',Math.round(Buffer.byteLength(page)/1024)+' KiB')
