import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { changeRequest, addDays, addMonths, boxView, validateBox, validateAmount, todayInArmenia, MAX_AMOUNT } from './domain.mjs';

export class DemoBank {
  constructor(path = 'data/kasa.sqlite',seed=true) {
    this.seed=seed;
    if (path !== ':memory:') mkdirSync(dirname(path), {recursive:true});
    this.db = new DatabaseSync(path);
    this.db.exec(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS boxes (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL,
        target INTEGER NOT NULL CHECK(target>0), balance INTEGER NOT NULL DEFAULT 0 CHECK(balance>=0),
        term INTEGER NOT NULL, frequency TEXT NOT NULL,
        start_date TEXT NOT NULL, unlock_date TEXT NOT NULL,
        closed_at TEXT, closed_reason TEXT
      );
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY, box_id INTEGER NOT NULL REFERENCES boxes(id),
        type TEXT NOT NULL CHECK(type IN ('deposit','withdrawal','early_close')),
        amount INTEGER NOT NULL CHECK(amount>0), date TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS store_goals (
        box_id INTEGER PRIMARY KEY REFERENCES boxes(id) ON DELETE CASCADE, sku TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS config (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    `);
    const columns=this.db.prepare('pragma table_info(boxes)').all();
    if(!columns.some(c=>c.name==='mode'))this.db.exec('ALTER TABLE boxes ADD COLUMN mode TEXT');
    if(!columns.some(c=>c.name==='release_at'))this.db.exec('ALTER TABLE boxes ADD COLUMN release_at INTEGER');
    if (!this.db.prepare("SELECT value FROM config WHERE key='initialized'").get()) this.reset();
  }
  today() { return this.db.prepare("SELECT value FROM config WHERE key='demo_date'").get()?.value || todayInArmenia(); }
  setDate(date) {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date) throw new Error('Անվավեր ամսաթիվ։');
    this.db.prepare("INSERT INTO config VALUES ('demo_date',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(date);
  }
  atomic(fn) {
    this.db.exec('BEGIN IMMEDIATE');
    try { const result=fn(); this.db.exec('COMMIT'); return result; }
    catch(e){this.db.exec('ROLLBACK');throw e;}
  }
  insertBox(box,start) {
    const result=this.db.prepare('INSERT INTO boxes(name,category,target,term,frequency,start_date,unlock_date) VALUES (?,?,?,?,?,?,?)')
      .run(box.name,box.category,box.target,box.term,box.frequency,start,addMonths(start,box.term));
    return Number(result.lastInsertRowid);
  }
  addDeposit(id, amount, date) {
    this.db.prepare('UPDATE boxes SET balance=balance+? WHERE id=?').run(amount,id);
    this.db.prepare("INSERT INTO transactions(box_id,type,amount,date) VALUES (?,'deposit',?,?)").run(id,amount,date);
  }
  reset() {
    const today=todayInArmenia();
    this.atomic(()=>{
      this.db.exec('DELETE FROM transactions; DELETE FROM boxes; DELETE FROM config;');
      this.db.prepare("INSERT INTO config VALUES ('initialized','yes')").run();
      if(!this.seed)return;
      const examples=[
        {name:'Նոր հեռախոս',category:'tech',target:450000,term:3,frequency:'weekly',start:addDays(today,-35),deposits:[45000,35000,30000,45000]},
        {name:'Ամառային հանգիստ',category:'travel',target:300000,term:6,frequency:'weekly',start:addDays(today,-42),deposits:[20000,25000,15000,20000]},
        {name:'Նվեր ընտանիքիս',category:'gift',target:60000,term:1,frequency:'daily',start:addMonths(today,-1),deposits:[20000,20000,20000]}
      ];
      for(const item of examples){
        const id=this.insertBox(item,item.start);
        item.deposits.forEach((amount,i)=>this.addDeposit(id,amount,addDays(item.start,2+i*7)));
      }
    });
  }
  getBox(id) {
    const box=this.db.prepare('SELECT *, (SELECT sku FROM store_goals WHERE box_id=boxes.id) AS sku, (SELECT sum(amount) FROM transactions WHERE box_id=boxes.id AND type=\'deposit\') AS deposited FROM boxes WHERE id=?').get(id);
    if(!box) throw new Error('Խնայատուփը չի գտնվել։');
    return boxView(box,this.today());
  }
  list() { return this.db.prepare('SELECT *, (SELECT sku FROM store_goals WHERE box_id=boxes.id) AS sku, (SELECT sum(amount) FROM transactions WHERE box_id=boxes.id AND type=\'deposit\') AS deposited FROM boxes ORDER BY id DESC').all().map(b=>boxView(b,this.today())); }
  create(input) {
    const box=validateBox(input);
    return this.atomic(()=>{
      const id=this.insertBox(box,this.today());
      if(box.mode)this.db.prepare('UPDATE boxes SET mode=? WHERE id=?').run(box.mode,id);
      if(input.sku)this.db.prepare('INSERT INTO store_goals VALUES (?,?)').run(id,input.sku);
      return this.getBox(id);
    });
  }
  request(id,cancel){
    const release=changeRequest(this.getBox(id),cancel);
    this.db.prepare('UPDATE boxes SET release_at=? WHERE id=?').run(release,id);
  }
  deposit(id, amount) {
    validateAmount(amount);
    return this.atomic(()=>{
      const box=this.getBox(id);
      if(box.status!=='active'||box.release_at) throw new Error('Այս խնայատուփն այլևս չի լիցքավորվում։');
      if(amount>box.remaining) throw new Error('Գումարը գերազանցում է նպատակին հասնելու համար անհրաժեշտ չափը։');
      if(box.balance+amount>MAX_AMOUNT) throw new Error('Գերազանցում է ցուցադրական գումարի սահմանաչափը։');
      this.addDeposit(id,amount,this.today());
      return this.getBox(id);
    });
  }
  withdraw(id, early=false, product=null) {
    return this.atomic(()=>{
      const box=this.getBox(id);
      if(box.status==='closed') throw new Error('Խնայատուփն արդեն փակված է։');
      if(!box.available && !early) throw new Error('Ժամկետը դեռ չի լրացել։');
      if(early && (box.available||box.mode&&box.balance)) throw new Error('Օգտագործեք սովորական դուրսբերումը։');
      if(product && (early||box.sku!==product.sku||box.balance!==product.price||box.remaining))throw Error('Գնման պայմանները փոխվել են։');
      const type=early?'early_close':'withdrawal';
      if(box.balance>0) this.db.prepare('INSERT INTO transactions(box_id,type,amount,date) VALUES (?,?,?,?)').run(id,type,box.balance,this.today());
      this.db.prepare('UPDATE boxes SET balance=0,closed_at=?,closed_reason=? WHERE id=?').run(this.today(),product?'purchase':type,id);
      return {amount:box.balance,box:this.getBox(id)};
    });
  }
  state() {
    return {today:this.today(), boxes:this.list(), transactions:this.db.prepare('SELECT t.*, b.name, b.category, b.closed_reason FROM transactions t JOIN boxes b ON b.id=t.box_id ORDER BY date DESC, t.id DESC').all()};
  }
}
