import {test} from 'node:test';
import assert from 'node:assert/strict';
import {amount,decimal,detect,display,demo,csv,checkPair,guardedText,keyHints,valueHints} from '../src/engine.js';
import {readCSV,tableOf,decode} from '../src/input.js';
const source=(rows,val=1,fee=-1)=>({id:0,val,fee,table:tableOf([['Order ID','Amount','Fee'],...rows].map((cells,i)=>({no:i+1,cells})),25000)});
const check=(a,b,t=0)=>checkPair([source(a),source(b)],t);
test('Equal totals can mask missing, extra and repeated IDs and a wrong amount',()=>{
 const r=check(...demo.map(data=>data.slice(1)));
 assert.deepEqual(r.totals,[56900,56900]);assert.equal(r.review,4);
 assert.deepEqual(r.counts,{invalid:0,orders:1,payouts:1,gap:1,multi:1,within:0,match:5});
 assert.deepEqual(r.items.slice(0,4).map(x=>x.gap),[-3200,3700,-500,0]);
});
test('Parsing cents and common sign formats is exact',()=>{
 for(const [text,cents] of [['-$ 4.18',-418],['(￥1,234.56)',-123456],['USD -2',-200],['0.1',10],['0001.09',109],['-0.01',-1],['12,000',1200000],[' +35 ',3500],['899999999.99',89999999999]])assert.equal(amount(text).cents,cents,text);
 for(const s of ['',' ','1e7','10.102','0.0000','12,34','£','NaN','-+2','-(-2)','(1.00','1.000,00','10%','99999999999999','900000000'])assert.equal(amount(s),null,s);
 assert.equal(decimal(-4),'-0.04');assert.equal(display(7890123),'78,901.23');
});
test('Fee per source row, tolerance, distinct repeats and signed refunds',()=>{
 const r=checkPair([source([['00123',125,5],['00456',60,2],['00888',20,0],['00999',14,0]],1,2),source([['00123',80],['00123',40],['00456','57.99'],['00888',35],['00888',-15],['00912',14]])],1);
 assert.deepEqual(r.totals,[21200,21199]);assert.equal(r.counts.within,1);assert.equal(r.review,4);
 assert.equal(r.counts.multi,2);assert.equal(r.items.find(x=>x.id==='00888').right,2000);
});
test('Keep exact trimmed keys including zeroes and case. No dictionary collisions.',()=>{
 const keys=['00123','123','abc','ABC','__proto__','toString','constructor','中文编号','019018900000000091'];
 const r=check(keys.map((s,i)=>[' '+s+' ',i]),keys.map((s,i)=>[s,i]).reverse());
 assert.equal(r.counts.match,keys.length);assert.equal(r.review,0);
});
test('Bad IDs are isolated, bad amounts prevent group passing, valid zero is a value',()=>{
 const r=check([['',1],['B',2],['C',0],['D',1],['1e+20',5]],[['',1],['B',2],['B','!'],['D',1],['C',0],['1e+20',5]]);
 assert.equal(r.counts.invalid,5);assert.equal(r.counts.match,2);assert.deepEqual(r.unknown,[0,1]);
 assert.equal(r.items.find(x=>x.id==='B').gap,null);
});
test('Formula or unusable fee cannot result in a clean match',()=>{
 const a=source([['42','50','']],1,2),b=source([['42',50]]);
 assert.equal(checkPair([a,b]).counts.invalid,1);
 b.table.rows[0].problems={1:'formula'};
 assert.equal(checkPair([a,b]).unknown[1],1);
});
test('Reject invalid mapping, cross-currency comparison and bad tolerance',()=>{
 assert.throws(()=>check([['a','USD 23']],[['a','EUR 23']]),/currency/);
 assert.throws(()=>checkPair([source([['a',1]],0),source([['a',1]])]),/mapping/);
 assert.throws(()=>check([['a',1]],[['a',1]],-1),/config/);
});
test('CSV quoting, delimiters, header detection and bounds',()=>{
 for(const sep of [',',';','\t','|']){
  const data=readCSV(['订单号'+sep+'订单金额','"00""3"'+sep+'"1,200.01"','','0002'+sep+'-1.09'].join('\r\n'),20);
  assert.equal(detect(data.headers,keyHints),0);assert.equal(detect(data.headers,valueHints),1);
  assert.equal(data.rows[0].cells[0],'00"3');assert.equal(data.rows[1].no,4);
 }
 const c=readCSV(csv([['Order ID','Order total'],['multi\nline','3,400.00']]),100);
 assert.equal(c.rows[0].cells[0],'multi\nline');assert.equal(detect(c.headers,valueHints),1);
 assert.throws(()=>readCSV('id,amount\nA,1\nB,2',1),/size/);
 assert.throws(()=>readCSV('id,amount\nA,"1',8),/csv/);
 assert.throws(()=>readCSV('id,amount\nA,1\nB,2\nC,3,extra',8,','),/shape/);
});
test('Guard spreadsheet formulas in text only, handle encoding errors',()=>{
 for(const txt of ['+SUM(1)',' -1','@xyz','=test','\t123','＝A1'])assert.equal(guardedText(txt),"'"+txt);
 assert.equal(guardedText('000456'),'000456');
 assert.throws(()=>decode(new Uint8Array([0xff,0x42]),'auto'),/encoding/);
 assert.equal(decode(new Uint8Array([255,254,65,0]),'auto'),'A');
});
test('Conservation and independent aggregation across 180 random paired files',()=>{
 let state=27;
 const next=n=>((state=(1664525*state+1013904223)>>>0)%n);
 for(let i=0;i<180;i++){
  const sets=[0,1].map(()=>Array.from({length:1+next(100)},()=>['ID'+next(48),next(200001)-100000]));
  const r=check(...sets.map(data=>data.map(([id,n])=>[id,decimal(n)])));
  const sum=rows=>rows.reduce((a,b)=>a+b[1],0);
  assert.deepEqual(r.totals,sets.map(sum));
  assert.equal(r.items.length,new Set(sets.flat().map(x=>x[0])).size);
  for(const it of r.items){
   const [a,b]=sets.map(rows=>rows.filter(([id])=>id===it.id));
   assert.equal(it.gap,sum(b)-sum(a));
   assert.equal(it.status==='match',a.length===1&&b.length===1&&sum(a)===sum(b));
  }
  assert.equal(r.items.reduce((v,it)=>v+it.gap,0),sum(sets[1])-sum(sets[0]));
 }
});
test('Limits: 25,000 per side and disjoint IDs keep integer precision',()=>{
 const a=Array.from({length:25000},(_,i)=>['A'+i,'899999999.99','-899999999.99']);
 const b=Array.from({length:25000},(_,i)=>['B'+i,'-899999999.99','899999999.99']);
 const r=checkPair([source(a,1,2),source(b,1,2)]);
 assert.equal(r.review,50000);
 assert.equal(BigInt(r.totals[1]-r.totals[0]),-8999999999900000n);
});
