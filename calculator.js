(function(root){
'use strict';
const formats={decimal:'Decimal',hk:'Hong Kong',malay:'Malay',indo:'Indo',american:'American',fraction:'Fractional'};
const results={win:'Menang Full',halfwin:'Menang Setengah',halflose:'Kalah Setengah',draw:'Draw / Push'};
const numeric=s=>{let t=String(s).trim().replace(',','.');return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(t)?Number(t):NaN};
function parseOdds(input,format){
 let n=numeric(input),d=NaN;
 switch(format){
 case 'decimal': if(n>1)d=n;break;
 case 'hk':if(n>0)d=1+n;break;
 case 'malay':if(n!==0&&Math.abs(n)<=1)d=n>0?1+n:1+1/Math.abs(n);break;
 case 'indo':if(Math.abs(n)>=1)d=n>0?1+n:1+1/Math.abs(n);break;
 case 'american':if(Math.abs(n)>=100)d=n>0?1+n/100:1+100/Math.abs(n);break;
 case 'fraction':{const s=String(input).trim().match(/^(\d+)\s*\/\s*(\d+)$/);if(s&&Number(s[1])>0&&Number(s[2])>0&&Number.isSafeInteger(Number(s[1]))&&Number.isSafeInteger(Number(s[2])))d=1+Number(s[1])/Number(s[2]);break;}
 }
 return Number.isFinite(d)&&d>1?d:NaN;
}
function fraction(x){
 // Continued fractions: use the closest convergent within the safe integer range.
 let a=0,b=1,c=1,e=0,y=x;
 for(let i=0;i<50;i++){
  const q=Math.floor(y),n=q*c+a,m=q*e+b;
  if(!Number.isSafeInteger(n)||!Number.isSafeInteger(m)||m>1e12)break;
  a=c;b=e;c=n;e=m;
  if(c>0&&Math.abs(c/e-x)<=Math.max(Number.EPSILON*Math.abs(x)*4,1e-15))break;
  if(y===q)break;y=1/(y-q);
 }
 return c>0&&e>0?c+'/'+e:null;
}
function formatOdds(d,format){
 if(!Number.isFinite(d)||d<=1)return '';
 const p=d-1;let n;
 switch(format){
 case 'decimal': n=d;break;case 'hk':n=p;break;
 case 'malay':n=p<=1?p:-1/p;break;
 case 'indo':n=p>=1?p:-1/p;break;
 case 'american':n=p>=1?p*100:-100/p;break;
 case 'fraction':return fraction(p)||'';
 default:return '';
 }
 if(!Number.isFinite(n))return '';
 // Expand scientific notation so numeric input stays readable and parseable.
 return n.toLocaleString('en-US',{useGrouping:false,maximumSignificantDigits:16});
}
function factor(d,result){if(!Number.isFinite(d)||d<=1)return NaN;switch(result){case 'win':return d;case 'halfwin':return (d+1)/2;case 'halflose':return .5;case 'draw':return 1;default:return NaN}}
function calculate(stake,legs){
 const amount=numeric(stake);if(!Number.isFinite(amount)||amount<0||!legs.length)return null;
 let initial=1,multiplier=1;
 for(const l of legs){const d=parseOdds(l.odd,l.format);const f=factor(d,l.result);if(!Number.isFinite(f))return null;initial*=d;multiplier*=f;}
 const payout=amount*multiplier,profit=payout-amount;
 if(![initial,multiplier,payout,profit].every(Number.isFinite)||multiplier===0)return null;
 return {amount,initial,multiplier,payout,profit,probability:100/initial};
}
const api={formats,results,numeric,parseOdds,formatOdds,factor,calculate};if(typeof module!=='undefined')module.exports=api;else root.Parlay=api;
})(typeof globalThis!=='undefined'?globalThis:this);
