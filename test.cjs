const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const sourceText = fs.readFileSync(path.join(__dirname, 'household.js'), 'utf8');
vm.runInNewContext(sourceText + '\n' + `const assert=require('node:assert/strict');
for(const opt of [0,1,2,3]){
 const v=family(opt),last=v.balances(11);
 assert.equal(v.payCards.length,[3,4,4,5][opt]);
 assert.equal(v.portfolio.length,[4,6,5,7][opt]);
 assert.equal(range(11,i=>v.spent(i)),range(11,i=>v.spent(i,false)));
 assert.equal(v.spent(11)-v.spent(11,false),rent[11]);
 assert.equal(v.spent(10,false)-v.spent(10),rent[11]);
 assert.ok(v.rows.every(r=>allowed(opt,source(r.id)[3])));
 for(const b of v.portfolio)assert.equal(sum(positions(b).map(p=>p.value)),b.close);
 for(const a of [0,9,11]){
  let total=stats(v.portfolio,a);
  assert.equal(total.gain,sum(v.portfolio.flatMap(b=>b.seq.slice(a).map(s=>s.gain))));
 }
 for(const m of year){
  const bySource=sum(sources.map(([id])=>sum(v.rows.filter(t=>t.id===id&&t.date===m).map(t=>t.net))));
  const byCategory=sum([...categories,'Rent'].map(cat=>sum(v.rows.filter(t=>t.cat===cat&&t.date===m).map(t=>t.net))));
  assert.equal(byCategory,bySource);
  assert.equal(bySource,v.spent(m,false));
  if(opt===3&&m>0){
   let change=v.worth(m)-v.worth(m-1);
   const employer=m===11?225:450;
   assert.equal(change,v.income(m)+employer+gift[m]-v.spent(m,false)+stats(v.portfolio,m,m).gain);
  }
 }
 const initial=v.spent(11);
 changes.set('review',{cat:'Shopping',credit:15});
 assert.equal(family(opt).spent(11),initial-15);
 assert.equal(family(opt).worth(11),v.worth(11));
 changes.delete('review');
 assert.equal(family(opt).spent(11),initial);
 console.log(scopes[opt], 'net worth', v.worth(11),'income',range(11,v.income),'spending',range(11,i=>v.spent(i)),'savings',range(11,v.contributed));
}
console.log('All household checks passed.');`, {require,console});