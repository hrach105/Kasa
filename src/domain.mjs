export const TERMS = [1, 3, 6, 12];
export const FREQUENCIES = ['daily', 'weekly'];
export const CATEGORIES = ['tech', 'travel', 'home', 'car', 'gift', 'other'];
export const MAX_AMOUNT = 100_000_000;

export function todayInArmenia() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Yerevan', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
export function addDays(date, days) {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export function addMonths(date, months) {
  const d = new Date(date + 'T00:00:00Z');
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const end = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, end));
  return d.toISOString().slice(0,10);
}
export const daysBetween = (a,b) => Math.round((Date.parse(b+'T00:00:00Z') - Date.parse(a+'T00:00:00Z')) / 86400000);
export function validateAmount(value) {
  if (!Number.isSafeInteger(value) || value < 1 || value > MAX_AMOUNT) throw new Error('Գումարը պետք է լինի 1-ից 100,000,000 դրամ ամբողջ թիվ։');
  return value;
}
export function validateBox(input) {
  const name = String(input.name ?? '').trim();
  if (!name || name.length > 80) throw new Error('Նշեք նպատակ՝ առավելագույնը 80 նիշ։');
  const target = validateAmount(input.target);
  const term = input.term;
  if (!TERMS.includes(term)) throw new Error('Ընտրեք վավեր ժամկետ։');
  if (!FREQUENCIES.includes(input.frequency)) throw new Error('Ընտրեք լիցքավորման հաճախականությունը։');
  if (!CATEGORIES.includes(input.category)) throw new Error('Ընտրեք կատեգորիան։');
  if(input.mode!==undefined&&!['free','flex','fixed'].includes(input.mode))throw Error('Ընտրիր կուտակման ռեժիմը։');
  return {mode:input.mode??null,name, target, term, frequency:input.frequency, category:input.category};
}
export function changeRequest(box,cancel,now=Date.now()){
  if(!box||box.closed_at||box.mode!=='flex'||!box.balance||Boolean(box.release_at)!==cancel)throw Error('Հայտի կարգավիճակը փոխվել է։ Թարմացրու էջը։');
  return cancel?null:now+48*3600000;
}
export function boxView(box, today, now=Date.now()) {
  const available=!box.closed_at&&(box.mode==='free'||(box.mode==='flex'?Boolean(box.release_at&&now>=box.release_at):today>=box.unlock_date));
  const pending=!!(box.mode==='flex'&&box.release_at&&!available&&!box.closed_at);

  const daysLeft = Math.max(0, daysBetween(today, box.unlock_date));
  const windowEnd = addDays(box.unlock_date, 7);
  const saved = box.closed_at ? (box.deposited ?? 0) : box.balance;
  const remaining = Math.max(0, box.target - saved);
  const count = Math.max(1, Math.ceil(daysLeft / (box.frequency === 'weekly' ? 7 : 1)));
  const status = box.closed_at ? 'closed' : today < box.unlock_date ? 'active' : today < windowEnd ? 'ready' : 'expired';
  return { ...box, daysLeft, windowEnd, status, saved, remaining, suggested: status==='active' ? Math.ceil(remaining / count) : 0, progress: remaining ? Math.min(99, Math.round(saved / box.target * 100)) : 100, available,pending };
}
