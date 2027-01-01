'use strict';
const P=window.Parlay,$=id=>document.getElementById(id);
const currencyInfo={IDR:{symbol:'Rp',digits:0},USD:{symbol:'$',digits:2},KHR:{symbol:'៛',digits:0}};
const storageKey='parlaycalc.v1.history';
let sequence=0,legs=[],history=[],calculated=null;
const defaultExamples=['1.90','1.85','1.75'];
function makeLeg(odd='1.90',format='decimal',result='win'){return {id:++sequence,odd,format,result}}
function options(select,items){for(const [value,label] of Object.entries(items)){const opt=document.createElement('option');opt.value=value;opt.textContent=label;select.append(opt)}}
options($('default-format'),P.formats);
function money(n,currency=$('currency').value){const cfg=currencyInfo[currency];return (n<0?'−':'')+cfg.symbol+' '+Math.abs(n).toLocaleString('id-ID',{minimumFractionDigits:cfg.digits,maximumFractionDigits:cfg.digits})}
function decimal(n,digits=4){if(!Number.isFinite(n))return '—';if(Math.abs(n)>1e8||(n!==0&&Math.abs(n)<.0001))return n.toExponential(3);return n.toLocaleString('id-ID',{maximumFractionDigits:digits})}
function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function field(cls,label,control){const f=element('label','field '+cls);f.append(element('span','',label),control);return f}
function renderLegs(){
 const list=$('legs');list.replaceChildren();
 legs.forEach((leg,i)=>{
  const row=element('div','leg');row.dataset.id=leg.id;
  const format=element('select');options(format,P.formats);format.value=leg.format;format.setAttribute('aria-label','Format odds match '+(i+1));
  const odd=element('input');odd.type='text';odd.inputMode=leg.format==='fraction'||leg.format==='malay'||leg.format==='indo'||leg.format==='american'?'text':'decimal';odd.autocomplete='off';odd.value=leg.odd;odd.placeholder=P.formatOdds(1.90,leg.format);odd.setAttribute('aria-label','Odds match '+(i+1));
  const result=element('select');options(result,P.results);result.value=leg.result;result.setAttribute('aria-label','Settlement match '+(i+1));
  const factor=element('span','factor');const remove=element('button','remove','×');remove.type='button';remove.disabled=legs.length===1;remove.setAttribute('aria-label','Hapus match '+(i+1));remove.onclick=()=>{legs=legs.filter(x=>x.id!==leg.id);renderLegs()};
  format.onchange=()=>{const d=P.parseOdds(leg.odd,leg.format);leg.format=format.value;leg.odd=Number.isFinite(d)?P.formatOdds(d,leg.format):'';odd.value=leg.odd;odd.placeholder=P.formatOdds(1.9,leg.format);odd.inputMode=['fraction','malay','indo','american'].includes(leg.format)?'text':'decimal';update()};
  odd.oninput=()=>{leg.odd=odd.value;update()};result.onchange=()=>{leg.result=result.value;update()};
  row.append(element('span','number',String(i+1).padStart(2,'0')),field('format-field','Format odds',format),field('odd-field','Odds',odd),field('settlement-field','Settlement',result),factor,remove);list.append(row);
 });update();
}
function update(){
 $('count').textContent=legs.length;$('currency-prefix').textContent=currencyInfo[$('currency').value].symbol;
 let invalid=[];legs.forEach((leg,i)=>{const row=$('legs').children[i],d=P.parseOdds(leg.odd,leg.format),f=P.factor(d,leg.result),input=row.querySelector('input'),badge=row.querySelector('.factor');input.classList.toggle('invalid',!Number.isFinite(d));input.setAttribute('aria-invalid',String(!Number.isFinite(d)));if(!Number.isFinite(d))invalid.push(i+1);badge.textContent=Number.isFinite(f)?decimal(f)+'x':'—';badge.className='factor'+(leg.result==='halflose'?' loss':leg.result==='draw'?' push':'');});
 calculated=P.calculate($('stake').value,legs);
 const n=P.numeric($('stake').value);$('stake').setAttribute('aria-invalid',String(!Number.isFinite(n)||n<0));
 const error=invalid.length?'Odds tidak valid pada match '+invalid.join(', ')+'.':!Number.isFinite(n)||n<0?'Nominal harus berupa angka nonnegatif. Gunakan titik atau koma sebagai desimal, tanpa pemisah ribuan.':!calculated?'Hasil di luar rentang perhitungan. Kurangi nilai odds atau jumlah match.':'';
 $('error').hidden=!error;$('error').textContent=error;$('save').disabled=$('copy').disabled=!calculated;
 $('payout').textContent=calculated?money(calculated.payout):'—';
 $('initial').textContent=calculated?decimal(calculated.initial)+'x':'—';
 $('multiplier').textContent=calculated?decimal(calculated.multiplier)+'x':'—';
 $('capital').textContent=calculated?money(calculated.amount):'—';
 $('profit-label').textContent=calculated&&calculated.profit<0?'Kerugian bersih':'Keuntungan bersih';
 $('profit').textContent=calculated?money(calculated.profit):'—';
 $('profit').className=calculated?(calculated.profit<0?'negative':calculated.profit>0?'positive':''):'';
 $('probability').textContent=calculated?decimal(calculated.probability,4)+'%':'—';$('bar').style.width=(calculated?calculated.probability:0)+'%';$('feedback').textContent='';
}
function reset(){legs=defaultExamples.map(x=>makeLeg(x));$('stake').value='100000';$('currency').value='IDR';$('default-format').value='decimal';renderLegs()}
function snapshot(){return {time:Date.now(),stake:$('stake').value,currency:$('currency').value,legs:legs.map(({odd,format,result})=>({odd,format,result}))}}
function isRecord(x){return x&&currencyInfo[x.currency]&&Array.isArray(x.legs)&&x.legs.length&&Number.isFinite(x.time)&&P.calculate(x.stake,x.legs)}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(history));return true}catch(e){return false}}
function renderHistory(){
 const box=$('history-list');box.replaceChildren();$('clear').disabled=!history.length;if(!history.length){box.append(element('div','empty','Belum ada perhitungan tersimpan.'));return}
 history.forEach(item=>{
  const c=P.calculate(item.stake,item.legs),row=element('div','history-row'),desc=element('div'),val=element('div','history-value');
  desc.append(element('strong','',item.legs.length+' match · '+item.currency),element('p','',new Date(item.time).toLocaleString('id-ID')));
  val.append(element('strong','',money(c.payout,item.currency)),element('p','',decimal(c.multiplier)+'x'));
  const load=element('button','button secondary small','Buka');load.type='button';load.onclick=()=>{legs=item.legs.map(x=>makeLeg(x.odd,x.format,x.result));$('stake').value=item.stake;$('currency').value=item.currency;$('default-format').value=legs[0].format;renderLegs();$('feedback').textContent='Riwayat dibuka.';$('main').scrollIntoView({behavior:'smooth'})};row.append(desc,val,load);box.append(row)
 });
}
try{const stored=JSON.parse(localStorage.getItem(storageKey)||'[]');history=Array.isArray(stored)?stored.filter(isRecord).slice(0,50):[]}catch(e){history=[]}
$('stake').oninput=update;$('currency').onchange=update;$('reset').onclick=reset;
$('add').onclick=()=>{const format=$('default-format').value;legs.push(makeLeg(P.formatOdds(1.90,format),format));renderLegs();$('legs').lastElementChild.querySelector('input').focus()};
$('save').onclick=()=>{if(!calculated)return;history.unshift(snapshot());history=history.slice(0,50);const ok=persist();renderHistory();$('feedback').textContent=ok?'Riwayat tersimpan.':'Riwayat hanya tersimpan sementara; penyimpanan browser tidak tersedia.'};
$('clear').onclick=()=>{if(!confirm('Hapus semua riwayat perhitungan pada perangkat ini?'))return;history=[];const ok=persist();renderHistory();$('feedback').textContent=ok?'Riwayat dihapus.':'Tidak dapat memperbarui penyimpanan browser.'};
$('copy').onclick=async()=>{if(!calculated)return;const c=calculated,lines=['PARLAY CALCULATOR',...legs.map((l,i)=>'Match '+(i+1)+': '+l.odd+' ('+P.formats[l.format]+') · '+P.results[l.result]),'Modal: '+money(c.amount),'Odds awal: '+decimal(c.initial)+'x','Total pengali: '+decimal(c.multiplier)+'x','Total pembayaran: '+money(c.payout),'Hasil bersih: '+money(c.profit)];const str=lines.join('\n');try{await navigator.clipboard.writeText(str);$('feedback').textContent='Hasil disalin.'}catch(e){const a=element('textarea');a.value=str;a.setAttribute('aria-label','Hasil untuk disalin');a.style.position='fixed';a.style.left='-9999px';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();$('feedback').textContent=ok?'Hasil disalin.':'Penyalinan gagal. Izinkan akses clipboard.'}};
reset();renderHistory();
