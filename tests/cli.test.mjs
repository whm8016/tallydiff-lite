import test from 'node:test';
import {strict as assert} from 'node:assert';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,unlinkSync,rmdirSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import Papa from 'papaparse';

const root=fileURLToPath(new URL('../',import.meta.url));
function run(...args){
 return spawnSync(process.execPath,['compare.mjs',...args],{cwd:root,encoding:'utf8',timeout:12000});
}
function pair(t,left,right){
 const dir=mkdtempSync(join(tmpdir(),'tallydiff-'));
 const paths=['left.csv','right.csv'].map(name=>join(dir,name));
 [left,right].forEach((s,i)=>writeFileSync(paths[i],s,'utf8'));
 t.after(()=>{for(const path of paths)unlinkSync(path);rmdirSync(dir)});
 return paths;
}
test('CLI keeps diagnostics out of the review report',()=>{
 const proc=run('sample/orders.csv','sample/payouts.csv','--review');
 assert.equal(proc.status,0,proc.stderr);
 assert.deepEqual(JSON.parse(proc.stderr.trim().split('\n').at(-1)),{groups:9,review:4,exclusions:[0,0],totals:['569.00','569.00']});
 const parsed=Papa.parse(proc.stdout,{header:true,skipEmptyLines:true});
 assert.deepEqual(parsed.errors,[]);
 assert.deepEqual(parsed.data.map(row=>row['Order ID']),['OD-004','OD-009','OD-003','OD-002']);
 assert.equal(parsed.data.at(-1)['Payout records'],'3;4');
});
test('CLI needs an explicit mapping for competing gross and net amounts',t=>{
 const paths=pair(t,'订单号,金额,实收金额\n0009,125.00,120.00\n','Order ID,Paid\n0009,120.00\n');
 const guess=run(...paths);
 assert.equal(guess.status,1);
 assert.equal(guess.stdout,'');
 assert.match(guess.stderr,/Several columns/);
 const correct=run(...paths,'--left-amount','实收金额');
 assert.equal(correct.status,0,correct.stderr);
 const r=Papa.parse(correct.stdout,{header:true,skipEmptyLines:true}).data[0];
 assert.equal(r['Order ID'],'0009');assert.equal(r.Result,'Matched');
});
test('CLI rejects duplicate headings and never emits a partial over-limit report',t=>{
 const duplicate=pair(t,'ID,Amount,Amount\nx,2,4','ID,Paid\nx,4');
 assert.equal(run(...duplicate,'--left-amount','Amount').status,1);
 const big=pair(t,'ID,Amount\n'+Array.from({length:501},(_,i)=>i+',1').join('\n'),'ID,Paid\n1,1');
 const r=run(...big);assert.equal(r.status,1);assert.equal(r.stdout,'');
 assert.match(r.stderr,/Too many rows/);
});
