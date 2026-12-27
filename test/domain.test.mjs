import test from 'node:test';
import assert from 'node:assert/strict';
import {addMonths,addDays,boxView,validateAmount} from '../src/domain.mjs';
import {DemoBank} from '../src/database.mjs';

test('calendar months clamp to final day',()=>{
  assert.equal(addMonths('2026-01-31',1),'2026-02-28');
  assert.equal(addMonths('2028-01-31',1),'2028-02-29');
  assert.equal(addMonths('2026-12-25',3),'2027-03-25');
});
test('amount validation',()=>{
  for(const n of [0,-1,3.5,NaN,'100',100000001])assert.throws(()=>validateAmount(n));
  assert.equal(validateAmount(100),100);
});
test('create, deposit, maturity, 7-day window and withdraw',()=>{
  const bank=new DemoBank(':memory:');bank.setDate('2026-12-25');
  const box=bank.create({name:'Test',category:'other',target:10000,term:1,frequency:'weekly'});
  assert.equal(box.balance,0);
  assert.equal(box.unlock_date,'2027-01-25');
  assert.equal(box.suggested,2000);
  assert.equal(bank.deposit(box.id,3000).balance,3000);
  assert.throws(()=>bank.withdraw(box.id));
  assert.throws(()=>bank.deposit(box.id,-10));
  bank.setDate('2027-01-25');assert.equal(bank.getBox(box.id).status,'ready');
  assert.throws(()=>bank.deposit(box.id,1000));
  bank.setDate('2027-02-01');assert.equal(bank.getBox(box.id).status,'expired');
  assert.equal(bank.withdraw(box.id).amount,3000);
  assert.equal(bank.getBox(box.id).status,'closed');
  assert.throws(()=>bank.withdraw(box.id));
  assert.equal(bank.state().transactions.filter(t=>t.box_id===box.id).length,2);
});
test('early closure preserves virtual balance and closes once',()=>{
  const bank=new DemoBank(':memory:');
  const box=bank.create({name:'Test',category:'tech',target:1000,term:3,frequency:'daily'});
  bank.deposit(box.id,500);
  assert.equal(bank.withdraw(box.id,true).amount,500);
  assert.equal(bank.getBox(box.id).balance,0);
  assert.equal(bank.getBox(box.id).closed_reason,'early_close');
  assert.throws(()=>bank.withdraw(box.id,true));
});
test('invalid create, date and amount rejected',()=>{
  const bank=new DemoBank(':memory:');
  assert.throws(()=>bank.create({name:'',category:'other',target:1000,term:1,frequency:'weekly'}));
  assert.throws(()=>bank.setDate('2026-02-30'));
  assert.throws(()=>bank.create({name:'x',category:'other',target:1000,term:2,frequency:'weekly'}));
});

test('target limit and saved progress after closure',()=>{
  const bank=new DemoBank(':memory:');
  const b=bank.create({name:'Phone',category:'tech',target:1000,term:3,frequency:'weekly'});
  assert.equal(bank.deposit(b.id,999).progress,99);
  assert.throws(()=>bank.deposit(b.id,2));
  assert.equal(bank.deposit(b.id,1).suggested,0);
  assert.throws(()=>bank.deposit(b.id,1));
  const closed=bank.withdraw(b.id,true).box;
  assert.equal(closed.balance,0);
  assert.equal(closed.saved,1000);
  assert.equal(closed.progress,100);
});
test('free, flexible and fixed access and legacy compatibility',()=>{
 const bank=new DemoBank(':memory:');
 for(const mode of ['free','flex','fixed']){
  const {id}=bank.create({mode,name:'Goal',category:'tech',target:1000,term:3,frequency:'daily'});
  const box=bank.deposit(id,500);
  assert.equal(box.available,mode==='free');
  if(mode==='free'){assert.equal(bank.withdraw(id).amount,500);continue;}
  assert.throws(()=>bank.withdraw(id,true));
  assert.throws(()=>bank.withdraw(id));
  if(mode==='flex'){
   const before=Date.now();
   bank.request(id,false);
   const req=bank.getBox(id);
   assert.ok(req.release_at>=before+48*3600000);
   assert.equal(boxView(req,bank.today(),req.release_at-1).available,false);
   assert.equal(boxView(req,bank.today(),req.release_at).available,true);
   assert.throws(()=>bank.deposit(id,10));
   bank.request(id,true);
   assert.equal(bank.deposit(id,10).balance,510);
  }else{
   bank.setDate(box.unlock_date);
   assert.equal(bank.withdraw(id).amount,500);
  }
 }
});
