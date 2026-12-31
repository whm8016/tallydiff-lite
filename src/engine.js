// No implicit floating-point rounding. Comparison, grouping and exports start with cents.
export const LIMIT = 25_000;
export const keyHints = ['orderid','orderno','ordernumber','order','invoiceid','invoiceno','invoicenumber','订单号','订单编号','商户订单号','订单id','交易单号','发票号','id','name'];
export const valueHints = ['amount','ordertotal','orderamount','grossamount','paidamount','total','price','paid','payout','net','金额','应收金额','实付金额','支付金额','订单金额','结算金额','实收金额','收入金额','交易金额','实收','应收'];
export function detect(headers,hints,skip=-1) {
  const norm=headers.map(h=>String(h).trim().toLowerCase().replace(/[\s._#\-:：]/g,''));
  for(const hint of hints) {
    const index=norm.findIndex((x,i)=>i!==skip&&x===hint);
    if(index>=0)return index;
  }
  return -1;
}
const moneySigns = /^(\$|€|£|¥|￥|USD|RMB|CNY|EUR|GBP)\s*/i;
export function amount(input) {
  let v=String(input??'').trim().replace(/\u2212/g,'-');
  let negative=false, signed=false;
  if(v.startsWith('(')&&v.endsWith(')')) {negative=true;signed=true;v=v.slice(1,-1).trim()}
  const sign=()=>{if(/^[-+]/.test(v)){
    if(signed)return false;
    signed=true;negative=v[0]==='-';v=v.slice(1).trim();
  }return true};
  if(!sign())return null;
  const currency=v.match(moneySigns)?.[1].toUpperCase()??'';
  v=v.replace(moneySigns,'');
  if(!sign())return null;
  if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(v))return null;
  const [whole,frac='']=v.replaceAll(',','').split('.');
  const cents=Number(whole)*100+Number(frac.padEnd(2,'0'));
  if(!Number.isSafeInteger(cents)||cents>89_999_999_999)return null;
  return {cents:negative?-cents:cents,currency:({RMB:'CNY','￥':'¥','£':'GBP','€':'EUR'})[currency]??currency};
}
export function decimal(cents){
  if(cents===null||cents===undefined)return '';
  return (cents<0?'-':'')+Math.floor(Math.abs(cents)/100)+'.'+String(Math.abs(cents)%100).padStart(2,'0');
}
export function display(n){
  if(n==null)return '—';
  const [w,f]=decimal(n).split('.');
  return w.replace(/\B(?=(\d{3})+(?!\d))/g,',')+'.'+f;
}
export function checkPair(sides,tolerance=0){
  if(!Number.isSafeInteger(tolerance)||tolerance<0||sides.length!==2)throw Error('config');
  const index=new Map(), currencies=new Set(),rows=[[],[]];
  const totals=[0,0],unknown=[0,0];
  for(const [side,src] of sides.entries()){
    const {id,val,fee=-1,table}=src;
    const cols=[id,val,...(fee===-1?[]:[fee])];
    if(new Set(cols).size!==cols.length||cols.some(k=>!Number.isInteger(k)||k<0||k>=table.headers.length))throw Error('mapping');
    if(!table.rows.length||table.rows.length>LIMIT)throw Error('size');
    for(const row of table.rows){
      const entry=String(row.cells[id]??'').trim();
      let key=entry, problems=[];
      if(!entry||entry.length>160||/[\u0000-\u001f\u007f]/.test(entry))problems.push('noID');
      if(/^[+-]?\d+(?:\.\d*)?[eE][+-]?\d+$/.test(entry))problems.push('scientific');
      const warning=i=>row.problems?.[i];
      if(warning(id))problems.push(warning(id));
      if(problems.length)key=Symbol();
      const get=i=>{
        const numeric=warning(i)==='numberRisk'?row.numericAmounts?.[i]:undefined;
        if(warning(i)&&numeric===undefined){problems.push(warning(i));return null}
        const v=amount(numeric??row.cells[i]);
        if(!v){problems.push(i===fee?'badFee':'badAmount');return null}
        if(v.currency)currencies.add(v.currency);
        return v.cents;
      };
      const raw=get(val),deduct=fee<0?0:get(fee);
      const net=raw===null||deduct===null?null:raw-deduct;
      if(net===null)unknown[side]++;else totals[side]+=net;
      const line={side,no:row.no,id:entry,raw:String(row.cells[val]??''),fee:fee>=0?String(row.cells[fee]??''):'',net,problems:[...new Set(problems)]};
      rows[side].push(line);
      if(!index.has(key))index.set(key,{id:entry,lines:[[],[]]});
      index.get(key).lines[side].push(line);
    }
  }
  if(currencies.size>1)throw Error('currency');
  const items=[],counts={invalid:0,orders:0,payouts:0,gap:0,multi:0,within:0,match:0};
  for(const group of index.values()){
    const [a,b]=group.lines;
    const bad=a.some(r=>r.problems.length)||b.some(r=>r.problems.length);
    const sum=list=>list.length&&list.every(r=>r.net!==null)?list.reduce((v,r)=>v+r.net,0):null;
    const left=sum(a),right=sum(b),gap=bad?null:(right??0)-(left??0);
    const many=a.length>1||b.length>1;
    const status=bad?'invalid':!a.length?'payouts':!b.length?'orders':
      Math.abs(gap)>tolerance?'gap':many?'multi':gap?'within':'match';
    counts[status]++;
    items.push({...group,left,right,gap,many,status});
  }
  const rank=['invalid','orders','payouts','gap','multi','within','match'];
  items.sort((a,b)=>rank.indexOf(a.status)-rank.indexOf(b.status));
  return {items,counts,totals,unknown,rows,tolerance,currency:[...currencies][0]||'',review:items.length-counts.match-counts.within};
}
export function guardedText(input) {
  const value=String(input??'');
  // Protect text cells opened in spreadsheet applications. Numeric amounts come from decimal().
  return /^[\s\uFEFF]*[=+\-@＝＋－＠]/u.test(value)||/^[\t\r\n]/.test(value)?"'"+value:value;
}
export function csv(rows){
  const enc=v=>'"'+String(v).replaceAll('"','""')+'"';
  return '\ufeff'+rows.map(row=>row.map(enc).join(',')).join('\r\n')+'\r\n';
}
export const demo=[
 [['Order ID','Order total'],['OD-001','79.00'],['OD-002','126.50'],['OD-003','48.00'],['OD-004','32.00'],['OD-005','18.50'],['OD-006','120.00'],['OD-007','65.00'],['OD-008','80.00']],
 [['Order ID','Paid amount'],['OD-001','79.00'],['OD-002','100.00'],['OD-002','26.50'],['OD-003','43.00'],['OD-005','18.50'],['OD-006','120.00'],['OD-007','65.00'],['OD-008','80.00'],['OD-009','37.00']]
];



