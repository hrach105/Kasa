import {cpSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
cpSync('public','dist',{recursive:true});
cpSync('src/domain.mjs','dist/domain.js');
cpSync('demo.mjs','dist/demo.js');
const server=readFileSync('server.mjs','utf8');
writeFileSync('dist/products.js','export '+server.match(/const phones=\[[\s\S]*?\];/)[0]);
for(const file of readdirSync('public')){
 const path='dist/'+file;
 let s=readFileSync(path,'utf8');
 if(file==='index.html'){
  s=s.replace(/Հեռախոսահամար .*?<\/label>/,'Էլ․ հասցե<input name="email" type="email" required autocomplete="email"></label>')
   .replace('Փորձնական հաշիվ · SMS չի ուղարկվում։ Օգտագործիր փորձնական տվյալներ։','Հաշիվը պահվում է Supabase-ում։ Կուտակումները փորձնական են։')
   .replace('Առցանց ցուցադրական տարբերակում դրանք պահվում են միայն այս բրաուզերում։ Կայքի տվյալները մաքրելու դեպքում խնայատուփերը կջնջվեն։','Նոր խնայատուփերը պահվում են քո ImDram հաշվում։ Նախկին հյուրի տվյալները մնում են բրաուզերում։');
 }
 if(file==='app.js')s=s.replace('այս համակարգչի SQLite բազայում','քո Supabase հաշվում').replace('տեղական սերվերին','սերվերին');
 if(s.includes('fetch(')){
   const imp="import {demoRequest} from '/demo.js';\n";
   s=s.replaceAll('fetch(','demoRequest(');
   s=file.endsWith('.html')?s.replace('<script type="module">','<script type="module">'+imp):imp+s;
 }
 writeFileSync(path,s);
}

import {build} from 'esbuild';
await build({entryPoints:['cloud.mjs'],outfile:'dist/demo.js',bundle:true,platform:'browser',format:'esm',minify:true});
