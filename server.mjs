import { randomUUID } from 'node:crypto';
const pending=new WeakMap(), receipts=new WeakMap();
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { accounts } from './src/accounts.mjs';

const phones=[
  {sku:'iris',name:'Iris Pro 256 GB',price:549000,color:'#ff9b58'},
  {sku:'nova',name:'Nova 128 GB',price:289000,color:'#90b7fa'},
  {sku:'luna',name:'Luna Plus 256 GB',price:399000,color:'#b6a1e9'}
];
const root=dirname(fileURLToPath(import.meta.url));
const publicDir=resolve(root,'public');
const auth=accounts(process.env.KASA_ACCOUNTS || resolve(root,'data/accounts'));
const port=Number(process.env.PORT || 3000);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.ico':'image/x-icon'};
function json(res,status,data) {res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
async function body(req) {
  let data='';
  for await(const chunk of req) { data+=chunk; if(data.length>16000) throw new Error('Հարցումը չափազանց մեծ է։'); }
  try{return JSON.parse(data||'{}');}catch{throw new Error('Անվավեր հարցում։');}
}
const server=http.createServer(async(req,res)=>{
  try {
    const url=new URL(req.url,'http://localhost');
    const path=url.pathname;
    if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host))return json(res,403,{error:'Invalid host'});
    if(req.method==='GET'&&path==='/api/phones')return json(res,200,phones);
    const user=auth.lookup(req);
    if(path==='/dashboard.html'&&!user){res.writeHead(302,{Location:'/?login=1'});return res.end();}
    if(path.startsWith('/api/')){
      if(req.method==='POST'){
        if(req.headers.origin && req.headers.origin!=='http://'+req.headers.host)return json(res,403,{error:'Forbidden'});
        if(path==='/api/logout'){auth.logout(req,res);return json(res,200,{});}
        if(path==='/api/register'||path==='/api/login')return json(res,200,auth.enter(req,res,await body(req),path.endsWith('register')));
      }
      if(path==='/api/me')return json(res,200,{user});
      if(!user)return json(res,401,{error:'Նախ մուտք գործիր։'});
      const bank=auth.bank(user);
      try {
      if(req.method==='GET' && path==='/api/state') return json(res,200,bank.state());
      if(req.method==='POST'){
        const input=await body(req);
        if(path==='/api/boxes'){
          if(input.sku!=null){
            const phone=phones.find(p=>p.sku===input.sku);
            if(!phone) return json(res,400,{error:'Ապրանքը չի գտնվել։'});
            if(input.target!==phone.price)return json(res,409,{error:'Գինը փոխվել է։ Կրկին ընտրիր ապրանքը։'});
            input.name=phone.name;
            input.category='tech';
          }
          return json(res,201,bank.create(input));
        }
        if(path==='/api/request'){
          bank.request(input.id,input.cancel);pending.delete(user);return json(res,200,{});
        }
        if(path==='/api/bank/start'){
          const box=bank.getBox(input.id);
          const kind=input.kind;
          const product=phones.find(p=>p.sku===box.sku);
          const amount=kind==='deposit'?input.amount:box.balance;
          if(!['deposit','withdraw','early-close','purchase'].includes(kind)||box.status==='closed')throw Error('Գործարքն անհասանելի է։');
          if(kind==='deposit'&&(!Number.isSafeInteger(amount)||amount<1||amount>box.remaining||box.release_at||box.status!=='active'))throw Error('Ստուգիր լիցքավորման գումարը։');
          if(kind==='purchase'&&(!product||!box.available||box.remaining||amount!==product.price))throw Error('Գնումը դեռ հասանելի չէ։');
          if(kind==='withdraw'&&!box.available||kind==='early-close'&&(box.available||box.mode&&box.balance))throw Error('Թարմացրու էջը։');
          const token=randomUUID();
          pending.set(user,{token,kind,id:box.id,name:box.name,amount,balance:box.balance,product,expires:Date.now()+300000});
          return json(res,200,{token});
        }
        if(['/api/bank/view','/api/bank/confirm','/api/bank/cancel'].includes(path)){
          const op=pending.get(user);
          if(!op||op.token!==input.token||op.expires<Date.now())return json(res,409,{error:'Հարցումն այլևս ակտիվ չէ։ Նորից սկսիր գործողությունը։'});
          if(path.endsWith('/view'))return json(res,200,{name:op.name,amount:op.amount,kind:op.kind});
          pending.delete(user);
          if(path.endsWith('/cancel'))return json(res,200,{});
          if(bank.getBox(op.id).balance!==op.balance)throw Error('Մնացորդը փոխվել է։ Նորից փորձիր։');
          if(op.kind==='deposit')bank.deposit(op.id,op.amount);
          else bank.withdraw(op.id,op.kind==='early-close',op.kind==='purchase'?op.product:null);
          if(op.kind==='purchase')receipts.set(user,{token:op.token,name:op.name,amount:op.amount});
          return json(res,200,{ok:true});
        }
        if(path==='/api/receipt'){
          const receipt=receipts.get(user);
          if(!receipt||receipt.token!==input.token)return json(res,404,{error:'Գնման հաստատումը հասանելի չէ։'});
          return json(res,200,receipt);
        }
        if(path==='/api/demo/reset'){pending.delete(user);receipts.delete(user);}
        if(path==='/api/demo/date'){bank.setDate(input.date);return json(res,200,bank.state());}
        if(path==='/api/demo/reset'){bank.reset();return json(res,200,bank.state());}
      }
      return json(res,404,{error:'Հարցումը չի գտնվել։'});
      }finally{bank.db.close();}
    }
    if(req.method!=='GET') return json(res,405,{error:'Method not allowed'});
    const file=resolve(publicDir,'.'+(path==='/'?'/index.html':path));
    if(!file.startsWith(publicDir+'/') && !file.startsWith(publicDir+'\\')) return json(res,403,{error:'Forbidden'});
    try{
      const bytes=await readFile(file);
      res.writeHead(200,{'Cache-Control':'no-store','Content-Type':mime[extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});
      res.end(bytes);
    }catch{return json(res,404,{error:'Not found'});}
  }catch(err){json(res,400,{error:err.message||'Գործողությունը չկատարվեց։'});}
});
server.listen(port,'127.0.0.1',()=>console.log('KASA Demo → http://localhost:'+port+'  |  Simulated money only'));
