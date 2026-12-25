import { DatabaseSync } from 'node:sqlite';
import { randomBytes,scryptSync,timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { DemoBank } from './database.mjs';

export function accounts(dir){
  mkdirSync(dir,{recursive:true});
  const users=new DatabaseSync(resolve(dir,'accounts.sqlite'));
  users.exec('CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT,phone TEXT UNIQUE,salt TEXT,hash BLOB)');
  const sessions=new Map(), failures=new Map();
  const token=req=>req.headers.cookie?.match(/(?:^|; *)kasa=([a-f0-9]+)/)?.[1];
  function lookup(req){
    const key=token(req),session=sessions.get(key);
    if(session?.expires>Date.now())return session.user;
    sessions.delete(key);
  }
  function logout(req,res){
    sessions.delete(token(req));
    res.setHeader('Set-Cookie','kasa=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
  }
  function enter(req,res,input,register){
    const phone=String(input.phone||'').replace(/[ -]/g,'').replace(/^(?:\+374|0)/,'');
    const name=String(input.name||'').trim(),password=input.password;
    if(!/^[1-9]\d{7}$/.test(phone)||typeof password!=='string'||password.length<8||password.length>128)
      throw Error('Ստուգիր հեռախոսահամարը և գաղտնաբառը։');
    let user=users.prepare('SELECT * FROM users WHERE phone=?').get(phone);
    if(register){
      if(!name||name.length>60)throw Error('Նշիր անունդ։');
      if(user)throw Error('Այս համարն արդեն գրանցված է։ Ընտրիր «Մուտք»։');
      const salt=randomBytes(16).toString('hex');
      const result=users.prepare('INSERT INTO users(name,phone,salt,hash) VALUES(?,?,?,?)').run(name,phone,salt,scryptSync(password,salt,64));
      user={id:Number(result.lastInsertRowid),name};
    }else{
      const recent=(failures.get(phone)||[]).filter(t=>Date.now()-t<60000);
      if(recent.length>=5)throw Error('Փորձիր կրկին մեկ րոպեից։');
      if(!user||!timingSafeEqual(user.hash,scryptSync(password,user.salt,64))){
        failures.set(phone,[...recent,Date.now()]);
        throw Error('Համարը կամ գաղտնաբառը սխալ է։');
      }
      failures.delete(phone);
    }
    sessions.delete(token(req));
    const key=randomBytes(32).toString('hex');
    const profile={id:user.id,name:user.name};
    sessions.set(key,{user:profile,expires:Date.now()+86400000});
    res.setHeader('Set-Cookie','kasa='+key+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400');
    return profile;
  }
  return {lookup,logout,enter,bank:user=>new DemoBank(resolve(dir,'user-'+user.id+'.sqlite'),false)};
}
