import Papa from 'papaparse';
export function tableOf(records,max) {
  const present=records.filter(r=>r.cells.some(v=>String(v??'').trim())||Object.keys(r.problems??{}).length);
  if(present.length<2)throw Error('empty');
  if(present.length>max+1)throw Error('size');
  const first=present.shift();
  const headers=Array.from(first.cells,v=>String(v??'').trim());
  if(Object.keys(first.problems??{}).length||headers.length<2||headers.length>120||headers.some(v=>v.length>160))throw Error('head');
  if(present.some(r=>r.cells.length>headers.length&&r.cells.slice(headers.length).some(v=>String(v??'').trim())))throw Error('shape');
  return {headers,rows:present};
}
export function readCSV(text,max,delimiter=''){
  if(text.includes('\0')||text.includes('\ufffd'))throw Error('encoding');
  text=text.replace(/^\uFEFF/,'');
  if(!delimiter){
    const sniff=Papa.parse(text,{delimitersToGuess:[',','\t',';','|'],skipEmptyLines:'greedy',preview:5});
    if(sniff.errors.some(e=>e.code==='UndetectableDelimiter'))throw Error('csv');
    delimiter=sniff.meta.delimiter;
  }
  const raw=Papa.parse(text,{delimiter,skipEmptyLines:false,preview:max+32});
  if(raw.errors.length)throw Error('csv');
  if(raw.meta.truncated)throw Error('size');
  return tableOf(raw.data.map((cells,i)=>({no:i+1,cells})),max);
}
export function decode(bytes,charset){
  if(charset==='auto'){
    if(bytes[0]===255&&bytes[1]===254)charset='utf-16le';
    else if(bytes[0]===254&&bytes[1]===255)charset='utf-16be';
    else charset='utf-8';
  }
  try{return new TextDecoder(charset,{fatal:true}).decode(bytes)}
  catch{throw Error('encoding')}
}

