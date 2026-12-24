import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const root=new URL('../dist/',import.meta.url);
const assets=(await readdir(root,{recursive:true})).filter(path=>
 !/\s|^tour\/|^share-card/.test(path)&&/\.(js|css|woff2|webp|png|ico|svg|webmanifest|html)$/.test(path)&&path!=='sw.js'
).sort();
const version=createHash('sha256');
let bytes=0;
for(const path of assets){
 const data=await readFile(new URL(path,root));
 version.update(path).update(data);
 bytes+=data.length;
}
const worker=await readFile(new URL('offline-worker.js',import.meta.url),'utf8');
version.update(worker);
await writeFile(new URL('sw.js',root),'const version="'+version.digest('hex').slice(0,16)+'";\nconst assets='+JSON.stringify(assets)+';\n'+worker);
console.log('Offline collection:',assets.length,'files,',Math.ceil(bytes/1e6),'MB');
