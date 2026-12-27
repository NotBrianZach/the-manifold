// Browsers cache each module under its ?v= number, so changed code needs a new
// one or a returning player can load a mix of old and new files.
//
//   node release.mjs     move every reference to the next version
//
// release.json records what the current version contains; test.mjs compares.
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const file=name=>new URL('./game/'+name,import.meta.url),record=new URL('./release.json',import.meta.url)
const holders=['index.html','start.js']
export const versioned=()=>readdirSync(file('')).filter(f=>/\.(js|css)$/.test(f)).sort()
export function digest(){
 const hash=createHash('sha256')
 // The number itself is left out, so moving it does not change the contents.
 for(const f of versioned())hash.update(f+'\0'+readFileSync(file(f),'utf8').replace(/\?v=\d+/g,'')+'\0')
 return hash.digest('hex')
}
export const references=()=>holders.flatMap(f=>[...readFileSync(file(f),'utf8').matchAll(/([\w-]+\.(?:js|css))\?v=(\d+)/g)].map(m=>({name:m[1],version:+m[2]})))
export const released=()=>JSON.parse(readFileSync(record,'utf8'))
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const version=Math.max(...references().map(r=>r.version))+1
 for(const f of holders)writeFileSync(file(f),readFileSync(file(f),'utf8').replace(/\?v=\d+/g,'?v='+version))
 writeFileSync(record,JSON.stringify({version,digest:digest()})+'\n')
 console.log('Now at v='+version)
}
