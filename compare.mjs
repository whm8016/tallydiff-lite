#!/usr/bin/env node
// Local files only. CSV/TSV headers must include an ID column and an amount column.
import {readFileSync} from 'node:fs';
import {readCSV,decode} from './src/input.js';
import {detect,keyHints,valueHints,checkPair,decimal,csv,guardedText} from './src/engine.js';
import {strings,reason} from './src/text.js';
import {parseArgs} from 'node:util';

const english=strings(en=>en);
const help='node compare.mjs orders.csv payouts.csv [--left-id "Order ID" --left-amount Total --right-id Ref --right-amount Paid] [--review]';
function data(path,idName,amtName){
 const bytes=readFileSync(path);
 if(bytes.length>2_000_000)throw Error('Over 2 MB');
 const table=readCSV(decode(bytes,'auto'),500,path.toLowerCase().endsWith('.tsv')?'\t':'');
 const {headers}=table;
 function col(name,hints,skip=-1){
   if(!name){
     const possible=headers.map((h,i)=>i!==skip&&detect([h],hints)===0?i:-1).filter(i=>i>=0);
     if(possible.length>1)throw Error('Several columns match. Specify the exact header name or rename duplicate headers.');
     return possible[0]??-1;
   }
   if(headers.filter(h=>h===name).length!==1)throw Error('Use a unique, exact column name.');
   return headers.indexOf(name);
 }
 const id=col(idName,keyHints);
 const val=col(amtName,valueHints,id);
 if(id<0||val<0||id===val)throw Error('Could not identify the columns. Specify the exact header names.');
 console.error('Using '+JSON.stringify([headers[id],headers[val]]));
 return {table,id,val};
}
try{
 const spec={type:'string'};
 const {positionals,values}=parseArgs({allowPositionals:true,options:{'left-id':spec,'left-amount':spec,'right-id':spec,'right-amount':spec,review:{type:'boolean'},help:{type:'boolean'}}});
 if(values.help){console.log(help);process.exit(0)}
 if(positionals.length!==2)throw Error(help);
 const result=checkPair([data(positionals[0],values['left-id'],values['left-amount']),data(positionals[1],values['right-id'],values['right-amount'])]);
 const list=values.review?result.items.slice(0,result.review):result.items;
 const reports=list.map(r=>[guardedText(r.id),english[r.status],decimal(r.left),decimal(r.right),decimal(r.gap),r.lines[0].length,r.lines[1].length,reason(r,english),...r.lines.map(arr=>arr.map(l=>l.no).join(';'))]);
 console.error(JSON.stringify({groups:result.items.length,review:result.review,exclusions:result.unknown,totals:result.totals.map(decimal)}));
 process.stdout.write(csv([['Order ID','Result','Orders','Payouts','Difference','Order rows','Payout rows','Reason','Order records','Payout records'],...reports]));
}catch(err){
 console.error(english[err.message]||err.message);process.exitCode=1;
}

