import {cpSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
cpSync('public','dist',{recursive:true});
cpSync('src/domain.mjs','dist/domain.js');
cpSync('demo.mjs','dist/demo.js');
const server=readFileSync('server.mjs','utf8');
writeFileSync('dist/products.js','export '+server.match(/const phones=\[[\s\S]*?\];/)[0]);
for(const file of readdirSync('public')){
 const path='dist/'+file;
 let s=readFileSync(path,'utf8');
 if(file==='index.html')s=s.replace(/<div id="account">.*?<\/div>/,'<div id="account"><a class="primary" href="/dashboard.html">Փորձել KASA-ն</a></div>').replace(/<dialog>[\s\S]*?<\/dialog>/,'').replace('ԿՈՒՏԱԿՈՒՄՆԵՐԻ ՀԱՐԹԱԿ','ՓՈՐՁՆԱԿԱՆ ՏԱՐԲԵՐԱԿ');
 if(file==='home.js')s=s.slice(0,s.indexOf('function openForm'))+`
 const params=new URLSearchParams(location.search);
 if(params.has('sku'))location.replace('/dashboard.html?'+params);
 $('#start').onclick=()=>location.assign('/dashboard.html');
 calc.onsubmit=e=>{e.preventDefault();location.assign('/dashboard.html?'+new URLSearchParams(new FormData(calc)))};
 `;
 if(file==='dashboard.html')s=s.replace('>Ելք<','>Գլխավոր<').replace('Բոլոր գործարքները վիրտուալ են։','Տվյալները միայն այս բրաուզերում են։');
 if(file==='app.js')s=s.replace('այս համակարգչի SQLite բազայում','միայն այս բրաուզերում').replace('Բանկ միացված չէ','Պահվում է այս բրաուզերում');
 if(s.includes('fetch(')){
   const imp="import {demoRequest} from '/demo.js';\n";
   s=s.replaceAll('fetch(','demoRequest(');
   s=file.endsWith('.html')?s.replace('<script type="module">','<script type="module">'+imp):imp+s;
 }
 writeFileSync(path,s);
}
