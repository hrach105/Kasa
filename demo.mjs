import {phones} from './products.js';
import {boxView,validateBox,addMonths,todayInArmenia,validateAmount} from './domain.js';
const key='kasa.demo.v1';
function run(path,input){
 if(path==='/api/phones')return phones;
 if(path==='/api/me')return {user:{name:'Հյուր'}};
 if(path==='/api/logout')return {};
 if(path==='/api/demo/reset'){localStorage.removeItem(key);return {}}
 const db=JSON.parse(localStorage.getItem(key)||'null')||{boxes:[],transactions:[]};
 const today=db.date||todayInArmenia();
 const save=(data={})=>{localStorage.setItem(key,JSON.stringify(db));return data};
 if(path==='/api/state')return {today,boxes:db.boxes.map(b=>boxView(b,today)),transactions:db.transactions};
 if(path==='/api/demo/date'){
   if(!/^\d{4}-\d\d-\d\d$/.test(input.date)||!Number.isFinite(Date.parse(input.date)))throw Error('Ստուգիր ամսաթիվը։');
   db.date=input.date;return save();
 }
 if(path==='/api/boxes'){
   const box=validateBox(input);
   db.boxes.unshift({...box,sku:phones.find(p=>p.sku===input.sku)?.sku,id:db.boxes.length+1,balance:0,start_date:today,unlock_date:addMonths(today,box.term)});
   return save();
 }
 if(path==='/api/receipt'&&db.receipt?.token===input.token)return db.receipt;
 const start=path==='/api/bank/start';
 const op=start?input:db.op;
 if(!op||(!start&&op.token!==input.token))throw Error('Հարցումն այլևս ակտիվ չէ։');
 const box=db.boxes.find(b=>b.id===op.id);
 if(!box||box.closed_at)throw Error('Խնայատուփը հասանելի չէ։');
 const view=boxView(box,today);
 const {kind}=op;
 const deposit=kind==='deposit';
 const amount=deposit?validateAmount(op.amount):box.balance;
 if(deposit?(view.available||amount>view.remaining):kind==='early-close'?view.available:!view.available)throw Error('Ստուգիր ժամկետը և գումարը։');
 if(kind==='purchase'&&!phones.some(p=>p.sku===box.sku&&p.price===amount))throw Error('Գնումն անհասանելի է։');
 if(start){
   db.op={id:box.id,kind,amount,name:box.name,token:crypto.randomUUID()};
   return save(db.op);
 }
 if(path==='/api/bank/view')return op;
 delete db.op;
 if(path==='/api/bank/cancel')return save();
 if(path!=='/api/bank/confirm'||amount!==op.amount)throw Error('Գործարքն անհասանելի է։');
 const type=deposit?'deposit':kind==='early-close'?'early_close':'withdrawal';
 if(deposit)box.balance+=amount;
 else Object.assign(box,{closed_at:today,closed_reason:kind==='purchase'?'purchase':type,deposited:amount,balance:0});
 if(amount)db.transactions.unshift({box_id:box.id,type,date:today,amount,name:box.name,closed_reason:box.closed_reason});
 if(kind==='purchase')db.receipt=op;
 return save();
}
export async function demoRequest(path,options={}){
 try{return Response.json(run(path,JSON.parse(options.body||'{}')))}
 catch(e){return Response.json({error:e.message},{status:400})}
}
