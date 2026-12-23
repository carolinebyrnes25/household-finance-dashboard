'use strict';
// The entire demo household is fictional. No credentials, requests or persistent storage.
// Whole dollars keep the sample records exact. Quotes are presentation-only.
const months='January February March April May June July August September October November December'.split(' ');
const short=i=>months[i].slice(0,3),year=months.map((_,i)=>i);
const sum=xs=>xs.reduce((a,b)=>a+b,0), range=(i,f)=>sum(year.slice(0,i+1).map(f));
const scopes=['Household','With Alex','With Sam','Everything'];
const allowed=(scope,owner)=>!owner||(scope&owner)!==0;
const profiles={
 0:'Shared accounts and family savings',
 1:'Shared accounts plus Alex’s personal accounts',
 2:'Shared accounts plus Sam’s personal accounts',
 3:'Shared accounts, both adults’ personal accounts and family savings'
};
const idx=(a,i)=>a[i%a.length];
const pay1=[3730,3730,3880,3730,5610,3890,3890,3890,4050,5835,3890,1945],
 pay2=[3000,3100,3000,4150,3200,3250,3320,3300,3380,3350,3350,1700],
 joint=[930,1150,1950,1200,2400,850,1400,1180,2300,2600,900,640],
 rent=[2280,2280,2280,2280,2280,2280,2280,2280,2280,2280,2280,2380],
 gift=[0,0,0,600,0,0,0,0,0,0,0,400],
 returns=[78,-124,175,-47,220,115,-68,153,89,-92,169,41];
// id, label, institution, view, kind, opening balance, monthly outside flows, relative gain
const books=[
 ['invest','Joint brokerage','Cedar Investments',0,'Investments',38500,i=>joint[i]-100-(i===6?850:0),3.4],
 ['sam','Sam · Workplace 401(k)','Cedar Investments',0,'Retirement',31750,i=>i===11?300:600,2.6],
 ['alex','Alex · Workplace 401(k)','Oak Retirement',0,'Retirement',44620,i=>i===11?380:760,3.2],
 ['minor','Riley · Custodial','Cedar Investments',0,'Child',1700,i=>100,0.16],
 ['college','Riley · Education','Manual balances',0,'Child',3500,i=>i===11?0:175,0],
 ['junior','Riley · Savings','Manual balances',0,'Child',680,i=>gift[i],0],
 ['equity','Alex · Stock plan','Summit Brokerage',1,'Equity',6200,i=>vest(i)-sale(i),0.8],
 ['roth','Sam · Roth IRA','Cedar Investments',2,'Retirement',12200,i=>i===6?850:0,1.1],
 ['alexinv','Alex · Brokerage','Summit Brokerage',1,'Investments',11300,i=>i===11?0:225,1.2]
];
const vest=i=>[0,0,2150,0,0,1800,0,0,2240,0,0,0][i],sale=i=>i?Math.round(vest(i-1)*.6):0;
const cards=[
 ['every','Everyday Visa','Harbor Bank',0],['travel','Travel Rewards','Orbit Card',0],
 ['rent','Rent Rewards','Vista Card',0],['blue','Alex · Blue Card','Harbor Bank',1],
 ['week','Sam · Weekend Card','Orbit Card',2]];
const debit=[['joint','Joint checking','Harbor Bank',0],['pay','Peer payments','Harbor Bank',0]];
const sources=[...cards,...debit],source=id=>sources.find(x=>x[0]===id);
const palette=['#287ac3','#449881','#b08a42','#8c75bf','#d57f68','#6c9fa8','#9aa548'];
const changes=new Map();
const categories=['Groceries','Dining & drinks out','Delivery','Transport','Shopping','Childcare','Travel','Utilities','Entertainment','Health','Home','Other','Transfers'];
const calendar=[];
for(let i of year){
 function post(day,merch,cat,id,amt,bill=i,key=''){
  if(!amt||i===11&&day>20)return;
  calendar.push({date:i,day,merch,cat,id,amt,bill,key:key||i+'-'+id+'-'+merch+'-'+day});
 }
 // One early payment stays on its actual date in the transaction list.
 if(i!==11)post(1,'Cove Properties','Rent','rent',rent[i]);
 if(i===10)post(26,'Cove Properties','Rent','rent',rent[11],11);
 for(let d of [3,10,17,24])post(d,'Greenway Market','Groceries',d===17?'every':'rent',95+(d*7+i*19)%85);
 post(5,'Orchard Co-op','Groceries','every',64+i*4);
 post(8,'Corner Café','Dining & drinks out','rent',36+i);
 post(18,'North Pier','Dining & drinks out','travel',112+i*3);
 post(21,'Corner Café','Dining & drinks out','every',46+i);
 post(16,'Quick Plate','Delivery','rent',43+i);
 post(11,'Quick Plate','Delivery','every',67+i);
 post(4,'Sunrise Day School','Childcare','joint',i<5?0:745);
 post(15,'Little Steps','Shopping','every',idx([183,78,220,91,126],i));
 post(6,'City Rail','Transport','every',87);
 post(8,'Bright Power','Utilities','joint',111+i*4);
 post(12,'Woven Home','Home','rent',idx([102,71,22,181],i));
 post(19,'Stream Club','Entertainment','every',18);
 post(9,'Rideshare','Transport','travel',31+i);
 post(12,'River Air','Travel','travel',idx([0,440,750,0,0,210,0,815,0,512,0,0],i));
 post(13,'Dental office','Health','every',i===3?640:0);
 post(3,'Studio membership','Health','blue',119);
 post(11,'Town Books','Shopping','week',50+i*2);
 post(14,'Shared dinner','Dining & drinks out','pay',78+i);
 post(14,'Peer payment funding','Transfers','joint',78+i);
 post(19,'Card payment','Transfers','joint',620+i*12);
 if(i===11){
  post(18,'Little Steps · return','Shopping','every',-30,i,'refund');
  post(6,'Park Supply','Other','rent',86,i,'review');
 }
}
function records(scope){
 return calendar.filter(r=>allowed(scope,source(r.id)[3])).map(r=>{
  const decision=changes.get(r.key)||{},type=r.key==='refund'?(changes.get('11-every-Little Steps-15')?.cat||r.cat):decision.cat||r.cat;
  return {...r,cat:type,net:type==='Transfers'?0:r.amt-(decision.credit||0),credit:decision.credit||0};
 });
}
function bookFor(b){
 const [id,name,bank,scope,kind,start,flow,factor]=b;
 let close=start;
 const seq=year.map(i=>{
  let open=close,added=flow(i),gain=Math.round(returns[i]*factor);
  close=open+added+gain;return {open,added,gain,close};
 });
 return {id,name,bank,scope,kind,start,seq,close,manual:bank==='Manual balances'};
}
const inventory=books.map(bookFor);
function stats(list,a=0,b=11){
 let start=sum(list.map(q=>q.seq[a].open)),end=sum(list.map(q=>q.seq[b].close));
 let flow=sum(list.flatMap(q=>q.seq.slice(a,b+1).map(x=>x.added)));
 return {start,end,flow,gain:end-start-flow};
}
const baseSpend=year.map(i=>sum(calendar.filter(r=>r.date===i&&r.cat!=='Transfers'&&!source(r.id)[3]).map(r=>r.amt)));
function family(scope){
 const list=inventory.filter(b=>allowed(scope,b.scope)),rows=records(scope),payCards=cards.filter(x=>allowed(scope,x[3]));
 const portfolio=list.filter(b=>!b.manual);
 const deposit=(i,kind)=>sum(list.filter(b=>b.kind===kind).map(b=>b.seq[i].added));
 const income=i=>pay1[i]+pay2[i]+(i===11?455:910)+(scope&1?vest(i):0);
 const contributed=i=>deposit(i,'Retirement')+deposit(i,'Investments')+deposit(i,'Child');
 const spent=(i,billed=true)=>sum(rows.filter(x=>(billed?x.bill:x.date)===i).map(x=>x.net));
 const byCard=(id,i)=>sum(calendar.filter(r=>r.id===id&&r.date===i&&r.cat!=='Transfers').map(r=>r.amt));
 const cardDue=(id,i)=>Math.round(byCard(id,i)*.48);
 const cash=(i)=>12450+range(i,j=>pay1[j]+pay2[j]-baseSpend[j]-joint[j]-(j===11?0:175));
 // Balances are snapshots. Reclassifying a purchase cannot change a bank balance.
 const balances=i=>{
  const debt=sum(payCards.map(c=>cardDue(c[0],i)));
  const checking=8300+i*170+sum(cards.filter(c=>!c[3]).map(c=>cardDue(c[0],i)));
  const data=list.map(b=>[b.name,b.seq[i].close,b.bank,b.id]);
  data.push(['Joint checking',checking,'Harbor Bank','joint'],['High-yield savings',cash(i)-8300-i*170,'Harbor Bank','cash']);
  if(scope&1)data.push(['Alex · Brokerage cash',1190+range(i,j=>sale(j)-byCard('blue',j)-(j===11?0:225))+cardDue('blue',i),'Summit Brokerage','extra']);
  if(scope&2)data.push(['Sam · Checking',4700-range(i,j=>byCard('week',j))+cardDue('week',i),'Harbor Bank','samcash']);
  data.push(['Credit cards',-debt,'','debt']);
  return data.sort((a,b)=>b[1]-a[1]);
 };
 const worth=i=>sum(balances(i).map(x=>x[1]));
 return {scope,list,rows,payCards,portfolio,income,spent,contributed,deposit,balances,worth,cardDue};
}
const instruments={
 CORE:['US equity funds',112.70,92.34,2.4,4.7,12.9],
 WIDE:['International funds',61.42,59.35,-1.4,2.8,6.7],
 BOND:['Fixed income',53.03,54.18,.4,.8,2.1],
 HILL:['Company stock',104.28,78.19,3.1,-2.7,18.1],
 TECH:['Technology',91.81,85.64,-1.2,7.9,10.3],
 CASH:['Cash & equivalents',1,1,0,0,0]
};
function positions(b){
 const mix=({equity:{HILL:100},minor:{CORE:75,WIDE:25},alexinv:{TECH:55,CORE:40},invest:{CORE:48,WIDE:21,BOND:17,TECH:10},sam:{CORE:55,WIDE:25,BOND:20},alex:{CORE:60,WIDE:22,BOND:18},roth:{CORE:62,WIDE:25,BOND:13}})[b.id];
 const rows=Object.entries(mix).map(([symbol,pct])=>({symbol,value:Math.floor(b.close*pct/100)}));
 const left=b.close-sum(rows.map(x=>x.value));
 if(left)rows.push({symbol:'CASH',value:left});
 return rows;
}
