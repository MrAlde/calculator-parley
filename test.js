const assert=require('node:assert/strict'),P=require('./calculator.js');
let checks=0;const equal=(a,b)=>{checks++;assert.ok(Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(b)),a+' != '+b)};
for(const [f,o] of Object.entries({decimal:'1.85',hk:'0.85',malay:'0.85',indo:'-1.176470588235294',american:'-117.6470588235294',fraction:'17/20'}))equal(P.parseOdds(o,f),1.85);
for(const [f,o] of Object.entries({decimal:'2.5',hk:'1.5',malay:'-0.6666666666666667',indo:'1.5',american:'+150',fraction:'3/2'}))equal(P.parseOdds(o,f),2.5);
for(const d of [1.01,1.10,1.85,1.90,2,2.05,2.5,4,11,25.25])for(const f of Object.keys(P.formats))equal(P.parseOdds(P.formatOdds(d,f),f),d);
for(const [r,f] of Object.entries({win:1.9,halfwin:1.45,halflose:.5,draw:1}))equal(P.factor(1.9,r),f);
const legs=['win','halfwin','halflose','draw'].map(result=>({odd:'1.90',format:'decimal',result}));let c=P.calculate('100000',legs);equal(c.multiplier,1.9*1.45*.5);equal(c.payout,137750);equal(c.profit,37750);equal(c.initial,1.9**4);equal(c.probability,100/(1.9**4));
equal(P.calculate('100',legs.map(l=>({...l,result:'draw'}))).payout,100);
equal(P.calculate('100',[{odd:'1.9',format:'decimal',result:'halflose'}]).profit,-50);
for(const [f,o] of [['decimal','1'],['hk','-1'],['malay','1.5'],['malay','0'],['indo','0.5'],['american','99'],['fraction','1/0'],['fraction','0/2'],['decimal',''],['decimal','Infinity'],['decimal','1.2.3'],['decimal','0x10']]){checks++;assert.ok(Number.isNaN(P.parseOdds(o,f)),f+' '+o)}
for(const stake of ['-1','','abc','Infinity']){checks++;assert.equal(P.calculate(stake,legs),null)}
checks++;assert.equal(P.calculate('100',[]),null);checks++;assert.equal(P.calculate('100',[{odd:'1.9',format:'decimal',result:'lose'}]),null);equal(P.parseOdds('1,90','decimal'),1.9);
console.log(checks+' checks passed');
