'use strict';
const $=q=>document.querySelector(q),main=$('#content'),modal=$('#detail');
let scope=3,view=family(scope),month=11,period=11,gap=false,delay=false,billed=false,goal=2200,q=0,stack=[];
const usd=(v,dec=0)=>v==null?'—':(v<0?'−':'')+'$'+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec});
const sign=v=>(v>0?'+':'')+usd(v),pct=v=>v==null?'—':(100*v).toFixed(1)+'%',color=v=>v<0?'neg':v>0?'pos':'';
const arrow=v=>`<span class="${color(v)}">${sign(v)}</span>`;
const total=f=>range(11,f),money=x=>usd(x,2),link=(action,label)=>`<button class="link" data-do="${action}">${label}</button>`;
const head=(title,k)=>`<div class="head"><h2>${title}</h2>${k?link('info:'+k,'Details'):''}</div>`;
const group=(id,t,k)=>`<div class="heading" id="${id}"><h2>${t}</h2>${k?link('info:'+k,'Details'):''}</div>`;
const row=(label,value,cl='')=>`<div class="row ${cl}"><span>${label}</span><b>${value}</b></div>`,last=(t,v)=>`<div class="total">${row(t,v)}</div>`;
const bar=(x,c='var(--green)')=>`<div class="progress"><i style="width:${Math.min(100,100*x)}%;background:${c}"></i></div>`;
const tile=(title,value,note,rate='',c='blue',action='')=>`<article${action?' class="tap"':''}><b>${title}</b><div class="amount"><strong>${action?`<button data-do="${action}">${value}</button>`:value}</strong><span style="color:var(--${c})">${rate}</span></div><small>${note}</small></article>`;
const monthSelect=()=>`<select aria-label="Breakdown month" id="month">${year.slice().reverse().map(i=>`<option ${i===month?'selected':''} value="${i}">${months[i]} 2026</option>`).join('')}</select>`;
const info={
 metrics:['What’s included',`Each account has a designated view. Household includes joint finances, both workplace plans and Riley’s savings. With Alex or With Sam adds that person’s individual accounts. Everything includes both. The two percentages use net income plus distinct gifts received. Savings can include cash accumulated earlier.`],
 monthly:['How to read this chart','Pink includes cash pay, employee deferrals and any stock received after withholding. Blue uses the rent billing month. Green shows gross joint investment deposits. The savings tile also includes retirement and child contributions, net of transfers between savings accounts. Dashed averages exclude December, the open month.'],
 net:['Account balances','Balances include linked cash, securities, retirement and child accounts. Card amounts are liabilities. Expand the cards row to see the balances. Investment and balance dates can differ. The two manually entered balances keep their own dates.'],
 growth:['Net worth over time','Each point is a snapshot of assets less debts in this view. Monthly percentages compare consecutive snapshots. The badge compares the latest snapshot to January. Deposits and withdrawals affect net worth, so growth here is different from investment return.'],
 income:['Income sources','Pay deposits are separate from retirement deferrals and the value of shares received after withholding. A later sale or cash transfer adds no new compensation. Employer contributions go to savings. Gifts are listed separately.'],
 saving:['Saved & invested','Retirement contributions, net taxable investment flows and child savings are counted once. A dollar moved from brokerage to a custodial or retirement account is subtracted from taxable savings. Investment gains do not count as new contributions.'],
 ret:['Retirement','Each plan total already includes its employee deferrals. The bars compare contributions with fictional annual goals. The sample uses no real plan or tax limits.'],
 stocks:['Investment performance','The portfolio combines investment accounts in this view, excluding manually tracked balances. Gain equals ending value less opening value and net external deposits. Account gains are dollars. Ticker returns are price changes in percent. Quotes and history are invented. Try removing the January opening price.'],
 spend:['Spending and corrections','Open a category, then a merchant, to review purchases. A refund follows the purchase’s category. Merchant search does not change report totals. By default, charges appear when they post. Try November and December to see how one early rent payment affects those totals.'],
 source:['Payment sources','The same transactions appear here grouped by payment method. A bank withdrawal that funds a peer payment and a payment on an existing card balance are visible but excluded from spending.'],
 cycle:['Card statement cycle','Eligible purchases from the 16th through the following 15th count toward this example target. Rent, transfers and card payments are excluded. Credits reduce eligible spending.'],
 ai:['Ask AI','The private dashboard sends a limited set of authorized figures for an answer. These sample prompts run locally from the selected view. No text, financial records or images are sent to a model.'],
 freshness:['Data coverage','A successful refresh request does not prove that new transactions have arrived. Balances and spending have separate dates. A delayed feed can leave the last verified report in place. This demo simulates that condition.']
};
function plot(isWorth=false){
 const mobile=innerWidth<=640,W=mobile?395:720,H=isWorth?(mobile?180:212):(mobile?210:272),l=39,r=19,base=H-26;
 const series=isWorth?[[view.worth,'pink','Net worth']]:[[view.income,'pink','Net income'],[i=>view.spent(i),'blue','Spending'],[i=>joint[i],'green','Savings']];
 const values=series.flatMap(([f])=>year.map(f));
 const step=isWorth?10000:2000,min=isWorth?Math.floor((Math.min(...values)-1200)/step)*step:0,max=Math.ceil((Math.max(...values)+300)/step)*step;
 const x=i=>l+i*(W-l-r)/11,y=v=>base-(base-18)*(v-min)/(max-min),size=mobile?9:10;
 let svg=`<svg class="chart" viewBox="0 0 ${W} ${H}" aria-label="${isWorth?'Monthly net worth':'Income, spending and investment deposits'}" role="img" font-size="${size}" fill="var(--muted)">`;
 for(let v=min;v<=max;v+=step)svg+=`<path d="M${l} ${y(v)}H${W-r}" stroke="var(--grid)" stroke-width=".7"/><text x="${l-5}" y="${y(v)+3}" text-anchor="end">$${v/1000}k</text>`;
 for(let [f,c] of series){
 const col=`var(--${c})`,pts=year.map(i=>[x(i),y(f(i))].join(','));
 if(!isWorth){
 const avg=range(10,f)/11;
 svg+=`<path stroke="${col}" opacity=".6" d="M${l} ${y(avg)}H${W-r}" stroke-dasharray="2 4"/><text x="${W-r-3}" y="${y(avg)-4}" stroke="var(--paper)" stroke-width="3" paint-order="stroke" text-anchor="end" fill="${col}">avg $${(avg/1000).toFixed(1)}k</text>`;
 }
 svg+=`<polyline points="${pts.slice(0,11).join(' ')}" stroke="${col}" stroke-width="2.4" stroke-linejoin="round" fill="none"/><polyline points="${pts.slice(-2).join(' ')}" stroke="${col}" stroke-width="2.2" stroke-dasharray="5 4" opacity=".75" fill="none"/>`;
 year.forEach(i=>{
 svg+=`<circle cx="${x(i)}" cy="${y(f(i))}" r="${mobile?2.4:3}" stroke="${col}" stroke-width="1.5" fill="${i===11?'var(--paper)':col}"/>`;
 if(isWorth&&i)svg+=`<text x="${(x(i)+x(i-1))/2}" y="${(y(f(i))+y(f(i-1)))/2-10}" text-anchor="middle" font-size="${mobile?7.4:9}" fill="var(--sub)">${f(i)>f(i-1)?'+':''}${pct(f(i)/f(i-1)-1)}</text>`;
 });
 }
 svg+=year.map(i=>`<text x="${x(i)}" y="${H-7}" text-anchor="middle">${short(i)}</text>`).join('')+'</svg>';
 const buttons=year.map(i=>`<button aria-label="${months[i]} report" data-do="report:${i}" class="plotbtn" style="left:${100*(x(i)-(W-l-r)/22)/W}%;width:${100*(W-l-r)/11/W}%"><span class="tooltip" style="${i<6?'left':'right'}:0"><b>${months[i]}${i===11?' · partial':''}</b>${series.map(([fn,,t])=>`<span>${t} ${usd(fn(i))}</span>`).join('')}</span></button>`).join('');
 return `<div class="graph">${svg}${buttons}</div>`;
}
function monthPanel(i){
 return `<div class="dense">${row('<b class="pink">Net income</b>',money(view.income(i)))}${row('Alex · net pay',money(pay1[i]),'subline')}${row('Sam · net pay',money(pay2[i]),'subline')}${row('401(k) contributions',money(i===11?455:910),'subline')}${scope&1?row('Vested stock after withholding',money(vest(i)),'subline'):''}
 ${row('<b class="blue">Spending</b>',money(view.spent(i)))}${row('Billed rent',money(rent[i]),'subline')}${row('Other spending',money(view.spent(i)-rent[i]),'subline')}
 ${row('<b class="green">Joint investment deposits</b>',money(joint[i]))}</div>
 <small>${i===11?'Through December 20 · Partial month':'Complete month'} · ${scopes[scope]}</small>`;
}
function overview(){
 const inc=total(view.income),out=total(i=>view.spent(i)),sav=total(view.contributed),gifts=sum(gift),base=inc+gifts;
 return `${group('overview','📊 Top-line metrics · 2026 YTD','metrics')}<div class="metrics">
 ${tile('Net worth',usd(view.worth(11)),sign(view.worth(11)-view.worth(10))+' since Nov','','blue','go:net')}
 ${tile('Income YTD',usd(inc),'Alex + Sam · '+usd(gifts)+' gifts separately','','blue','go:income')}
 ${tile('Spending YTD',usd(out),usd(sum(rent))+' rent · '+usd(out-sum(rent))+' other',pct(out/base),'blue','go:spend')}
 ${tile('Savings YTD',usd(sav),'Retirement, taxable & child savings',pct(sav/base),'green','go:save')}</div>
 <section>${head('Income, spending & savings — monthly','monthly')}<div class="legend">${['Net income','Spending','Savings'].map((t,i)=>`<span><i style="background:var(--${['pink','blue','green'][i]})"></i>${t}</span>`).join('')}</div>
 <div id="topPlot">${plot()}</div>
 <div class="tabline charthead"><b>Where did our money go?</b>${monthSelect()}</div><div id="break">${monthPanel(month)}</div>
 <details><summary class="soft">How to read this</summary><p class="small">${info.monthly[1]}</p></details></section>`;
}
function balance(){
 return group('net','🏦 Net worth · 2026 YTD')+`<section>${head('Accounts','net')}
 ${view.balances(11).map(([name,v,bank,id])=>id==='debt'?`<details class="panel"><summary><div class="tabline"><span>Credit cards · ${view.payCards.length} cards</span><b class="neg">${usd(v)}</b></div></summary><div class="indent">${view.payCards.map(c=>row(c[1],usd(-view.cardDue(c[0],11)))).join('')}</div></details>`:row(name+(bank==='Manual balances'?' <span class="tag">MANUAL</span>':'')+` <span class="clock"> · ${bank}</span>`,usd(v))).join('')}
 ${last('Total net worth',usd(view.worth(11)))}<div class="right tail"><span class="badge">S&amp;P 500 YTD +8.7% · sample</span></div></section>
 <section>${head('Net worth over time','growth')}<div id="nwPlot">${plot(true)}</div><div class="right"><span class="badge">Net worth YTD ${pct(view.worth(11)/view.worth(0)-1)}</span></div></section>`;
}
function income(){
 const employee=i=>i===11?210:420,alex=i=>i===11?245:490;
 const pay=(name,values,def,stock)=>`<section><b>${name}</b>${row(link('pay:'+name,'Net paychecks (cash) ›'),usd(sum(values)))}${row('401(k) contributions',usd(total(def)))}${stock?row(link('equity','RSUs (after tax) ›'),usd(total(vest))):''}${last('Net income',usd(sum(values)+total(def)+(stock?total(vest):0)))}</section>`;
 return group('income','💵 Income · 2026 YTD','income')+`<div class="pair">${pay('Alex',pay1,alex,scope&1)}${pay('Sam',pay2,employee,false)}</div><section><b>Household combined</b>${row('Net paychecks (cash)',usd(sum(pay1)+sum(pay2)))}${row('Retirement deferrals'+(scope&1?' + vested stock':''),usd(total(view.income)-sum(pay1)-sum(pay2)))}${last('Net income YTD',usd(total(view.income)))}${row('Gifts received · tracked separately',usd(sum(gift)))}</section>`;
}
function bars(values,c){
 const m=Math.max(1,...values),W=404;
 return `<svg role="img" aria-label="${values.map((v,i)=>short(i)+' '+usd(v)).join(', ')}" class="chart" viewBox="0 0 ${W} 144" font-size="9" text-anchor="middle" fill="var(--sub)">${values.map((v,i)=>{let x=20+i*33,h=98*v/m;return `<text x="${x}" y="${115-h}">${v>=1000?(v/1000).toFixed(1)+'k':v}</text><rect x="${x-11}" y="${121-h}" height="${h}" width="22" rx="3" fill="var(--${c})" opacity="${i===11?.55:1}"/><text x="${x}" y="137">${short(i)}</text>`}).join('')}</svg>`;
}
function savings(){
 const val=k=>total(i=>view.deposit(i,k)),ret=val('Retirement'),tax=val('Investments'),kids=val('Child'),saved=ret+tax+kids;
 const plan=(name,emp,match,limit)=>`<h3>${name} · 401(k)</h3>${row('Employee deferral',usd(emp))}${bar(emp/limit)}${row('Plan total (includes deferral)',usd(emp+match))}<div class="stackbar"><span style="width:${100*emp/(limit+4000)}%;background:var(--green)"></span><span style="width:${100*match/(limit+4000)}%;background:var(--pale)"></span></div><small>${usd(emp)} employee · ${usd(match)} employer</small>`;
 return group('save','💰 Savings · 2026 YTD')+`<section class="saved">${head('Saved & invested','saving')}<strong>${usd(saved)}</strong>
 <div class="stackbar">${[ret,tax,kids].map((v,i)=>`<span style="width:${100*v/saved}%;background:var(--${['green','pale','pine'][i]})"></span>`).join('')}</div>
 <div class="legend">${['Retirement','Taxable investing','Riley’s accounts'].map((t,i)=>`<span><i style="background:var(--${['green','pale','pine'][i]})"></i>${t} <b>${usd([ret,tax,kids][i])}</b></span>`).join('')}</div></section>
 <div class="pair savings tiny"><section>${head('Retirement breakdown','ret')}${plan('Alex',5635,3105,7000)}${plan('Sam',4830,2070,6000)}${scope&2?row('Sam · Roth IRA',usd(850)):''}${last('Total into retirement',usd(ret))}<small>Bars show progress against sample annual goals.</small></section>
 <section>${head('Taxable breakdown','saving')}${bars(joint,'green')}${row('Joint brokerage deposits',usd(sum(joint)))}${scope&1?row('Individual deposits',usd(2475)):''}${row('To retirement',usd(-850))}${row('To Riley’s custodial account',usd(-1200))}${last('Net taxable invested',usd(tax))}</section></div>
 <section>${head('Riley’s savings','saving')}${row('Education contributions',usd(1925))}${row('Child savings · gifts',usd(sum(gift)))}${row('Custodial investing',usd(1200))}${last('Total saved for Riley',usd(kids))}${goals()}</section>`;
}
function goals(){
 const education=1925,bal=sum(view.list.filter(x=>x.kind==='Child').map(b=>b.close));
 return `<div class="tail">${row('Education · annual goal',usd(education)+' / '+usd(goal))}${bar(education/goal)}
 <form class="formrow" id="goalForm"><label for="goal">Goal ($)</label><input type="number" min="1" max="999999" id="goal" required value="${goal}"><button>Update</button><span class="tag">${goal<=education?'Goal reached':usd(goal-education)+' to go'}</span></form>
 ${row('Across all three accounts · current balance',usd(bal))}${bar(bal/15000)}<small>${usd(15000-bal)} to the next family milestone of $15,000</small></div>`;
}
function investing(){
 const books=view.portfolio,tot=stats(books),groups=Object.entries(instruments).map(([symbol,d])=>{
  let entries=books.flatMap(b=>positions(b).filter(p=>p.symbol===symbol).map(p=>[b.name,p.value]));
  return {symbol,label:d[0],entries,value:sum(entries.map(x=>x[1]))};
 }).filter(x=>x.value).sort((a,b)=>b.value-a.value);
 let end=0,conic=groups.map((g,i)=>{let first=end;end+=100*g.value/tot.end;return palette[i]+' '+first+'% '+end+'%'}).join(',');
 const performance=bs=>`<div class="pills">${[[11,'MTD'],[9,'QTD'],[0,'YTD']].map(([n,title])=>`<span>${title} <b>${gap&&!n?'—':arrow(stats(bs,n).gain)}</b></span>`).join('')}</div>`;
 const ticker=({symbol,value})=>{const [,price,basis,...p]=instruments[symbol];return `<tr><td>${link('ticker:'+symbol,symbol)}<small>${usd(value)}</small></td><td>${money(price)}<small>${money(basis)}</small></td>${p.map(v=>`<td class="${color(v)}">${v>0?'+':''}${v.toFixed(1)}%</td>`).join('')}</tr>`};
 return group('invest','📈 Investing','stocks')+`<section class="hold">${head('Across selected accounts')}<div class="tabline"><strong>${usd(tot.end)}</strong><small>${books.length} accounts · Dec 19</small></div>${performance(books)}
 <div class="breakdown"><div class="pie" role="img" aria-label="Asset allocation by market value" style="background:conic-gradient(${conic})"></div>
 <div>${groups.map(({symbol,label,value,entries},i)=>`<details><summary><div class="tabline"><div><i style="background:${palette[i]}"></i>${label}</div><span>${pct(value/tot.end)}</span><b>${usd(value)}</b></div></summary><div class="indent">${entries.map(([n,v])=>row(symbol+' · '+n,usd(v))).join('')}</div></details>`).join('')}</div></div>
 <div class="tail">${books.map(b=>`<details class="panel" id="book-${b.id}"><summary><div class="tabline"><div>${b.name}</div><b>${usd(b.close)}</b></div></summary><div class="indent">${performance([b])}
 <table><thead><tr><th>Position</th><th>Price<br>Avg cost</th><th>MTD</th><th>QTD</th><th>YTD</th></tr></thead>
 <tbody>${positions(b).map(ticker).join('')}</tbody></table>
 <small>Quoted price changes are separate from the account’s gain. All symbols are invented.</small></div></details>`).join('')}</div>
 <details class="panel" id="returns"><summary>How much did the portfolio earn?</summary>${row('Year opening value',gap?'—':usd(tot.start))}${row('Net contributions',usd(tot.flow))}${row('Current value',usd(tot.end))}${last('Year-to-date gain',gap?'—':sign(tot.gain))}
 <p class="note">${gap?'January’s opening price is missing. The quarter and month still have verified starting values.':'Deposits increase the balance even if prices stay flat. Remove the opening price to test what happens when data is missing.'}</p><button data-do="gap">${gap?'Restore':'Remove'} opening price</button></details></section>`;
}
const inPeriod=(m,p=period)=>p===16||(p<12?p===m:Math.floor(m/3)===p-12);
const during=(p=period)=>view.rows.filter(r=>inPeriod(billed?r.bill:r.date,p));
const periodName=()=>period<12?months[period]:period===16?'Full year':'Q'+(period-11);
const amount=rs=>sum(rs.map(r=>r.net));
function groupBy(rows,k){
 const unique=[...new Set(rows.map(r=>r[k]))];
 return unique.map(label=>({label,list:rows.filter(r=>r[k]===label)})).sort((a,b)=>amount(b.list)-amount(a.list));
}
function txRows(rows){
 return rows.slice().sort((a,b)=>b.date-a.date||b.day-a.day).map(r=>{
 const editable=!['Rent','Transfers'].includes(r.cat)&&r.key!=='refund'||changes.has(r.key);
 return row((editable?link('edit:'+r.key,r.merch):r.merch)+`<small>${short(r.date)} ${r.day} · ${source(r.id)[1]}${r.bill!==r.date?' · billed '+short(r.bill):''}</small>`,r.cat==='Transfers'?`${usd(r.amt)}<small>Transfer · excluded</small>`:usd(r.net)+(r.credit?`<small>${usd(r.credit)} repaid</small>`:''));
 }).join('');
}
function summaryBar(label,v,scale,col){
 return `<summary><div class="bargrid"><div>${label}</div>${bar(Math.abs(v)/scale,col)}<span>${usd(v)}</span></div></summary>`;
}
function spend(){
 const data=during(),out=amount(data),housing=amount(data.filter(r=>r.cat==='Rent')),disc=out-housing;
 const cats=groupBy(data.filter(r=>!['Rent','Transfers'].includes(r.cat)),'cat');
 const bySource=groupBy(data,'id');
 const tabs=(items,cl)=>`<div class="seg ${cl}">${items.map(k=>`<button data-do="period:${k}" class="${k===period?'on':''}" aria-pressed="${k===period}">${k<12?short(k):k===16?'Full yr':'Q'+(k-11)}</button>`).join('')}</div>`;
 const metric=(label,cat)=>{let list=data.filter(r=>r.cat===cat);return tile(label,usd(amount(list)),list.length+' transactions','','blue','metric:'+cat)};
 const eligible=view.rows.filter(r=>r.id==='rent'&&r.date===11&&r.day>=16&&!['Rent','Transfers'].includes(r.cat));
 return `${group('spend','💳 Spending · '+periodName()+' 2026')}
 <section id="category">${head('Spending breakdown','spend')}${tabs(year,'m')}${tabs([12,13,14,15,16],'q')}
 <div class="tabline"><small>${billed?'Rent by billing month':'By posting date'} · ${scopes[scope]}</small><select id="rent" aria-label="Rent timing"><option value="post">Rent paid</option><option value="bill" ${billed?'selected':''}>Billed rent</option></select></div>
 <input id="find" type="search" placeholder="Search transactions by merchant…" aria-label="Search transactions by merchant"><div id="matches"></div>
 ${cats.map(({label,list},i)=>`<details class="panel"><summary><div class="bargrid"><div>${label}</div>${bar(Math.abs(amount(list))/Math.max(1,amount(cats[0].list)),'var(--blue)')}<span>${usd(amount(list))}</span></div></summary>
 <div class="indent">${groupBy(list,'merch').map(({label,list})=>`<details><summary><div class="tabline"><div>${label}</div><b>${usd(amount(list))}</b></div></summary>${txRows(list)}</details>`).join('')}</div></details>`).join('')}
 ${row('Discretionary',usd(disc))}<details><summary><div class="tabline"><div>Rent</div><b>${usd(housing)}</b></div></summary>${txRows(data.filter(r=>r.cat==='Rent'))}</details>
 ${last('Total spending',usd(out))}</section>
 <section>${head('Discretionary spending by month','spend')}${bars(year.map(j=>view.spent(j)-rent[j]),'blue')}</section>
 <section>${head('📊 Spending metrics','spend')}<div class="three">${metric('Groceries','Groceries')}${metric('Delivery','Delivery')}${metric('Transport','Transport')}</div></section>
 <section id="sources">${head('💳 Spending by source — '+periodName(),'source')}
 ${bySource.map(({label,list})=>`<details id="src-${label}" class="panel">${summaryBar(source(label)[1],amount(list),Math.max(1,amount(bySource[0].list)),'var(--blue)')}<div class="indent">${txRows(list)}</div></details>`).join('')}
 ${last('Total spending',usd(out))}
 </section><section>${head('Rent Rewards · Dec 16 – Jan 15','cycle')}${row('Eligible purchases through Dec 20',usd(amount(eligible))+' / $800')}${bar(amount(eligible)/800,'var(--blue)')}<small>Rent excluded · ${usd(800-amount(eligible))} left in the sample cycle</small></section>`;
}
function extra(){
 const compare=j=>amount(view.rows.filter(r=>r.date===j&&r.day<=20&&r.cat!=='Rent'));
 const delta=compare(11)-compare(10);
 const questions=['Where did our money go in December?','How much have we put away for Riley?','How much of our portfolio growth came from deposits?'];
 const s=stats(view.portfolio);
 const answers=[`Through Dec 20 we spent ${usd(view.spent(11))} by billing month, including ${usd(rent[11])} in rent. The rent payment posted in November, so the December bank activity shows ${usd(view.spent(11,false))} in spending.`,`This year we put ${usd(total(i=>view.deposit(i,'Child')))} into three accounts, including ${usd(1925)} toward the education goal of ${usd(goal)}.`,`Net deposits added ${usd(s.flow)}. ${gap?'I can’t estimate the annual gain without the opening price.':'The remaining '+usd(s.gain)+' came from investment performance.'}`];
 return group('insights','💡 Insights & recommendations')+`<section>
 ${row('Spending excluding rent · first 20 days of December',usd(compare(11)))}${row('Same days in November',usd(compare(10)))}<p class="note">You spent ${usd(delta?Math.abs(delta):0)} ${delta>0?'more':'less'} through the same day this month. ${delta>0?'Check the largest categories and individual cards.':'The December comparison excludes the early rent payment.'}</p>${link('go:sources','Explore payment sources ›')}</section>
 ${group('qa','💬 Ask about your money','ai')}<section>${head('Ask AI')}<small>Demo questions use local calculations. No AI service is connected.</small><div class="ask"><select aria-label="Question" id="question">${questions.map((v,i)=>`<option value="${i}" ${i===q?'selected':''}>${v}</option>`).join('')}</select><button class="solid" data-do="ask">Ask</button></div>
 <div id="reply" hidden><p class="note">${answers[q]}</p><small>Context · ${scopes[scope]} · ${['December income and spending','Child contributions and goal','Investment accounts and flows'][q]}</small></div></section>`;
}
function connections(){
 const entries=view.balances(11).filter(x=>x[3]!=='debt').concat(view.payCards.map(c=>[c[1],-view.cardDue(c[0],11),c[2],c[0]]));
 return `<p>${profiles[scope]}. ${entries.length} balances across ${new Set(entries.map(x=>x[2])).size-1} institutions and manual entries.</p>`+
 [...new Set(entries.map(x=>x[2]))].map(bank=>{
 const list=entries.filter(x=>x[2]===bank);
 return `<details class="panel"><summary>${bank} · ${list.length}</summary>${list.map(([n,v,b,id])=>row(n+`<small>${({blue:'Alex only',week:'Sam only',alexinv:'Alex only',extra:'Alex only',equity:'Alex only',samcash:'Sam only',roth:'Sam only'})[id]||'Household'}</small>`,usd(v))).join('')}</details>`}).join('')+
 `<h3>Data coverage</h3>${row('Checking and cards','Dec 20')}${row('Investment positions','Dec 19')}${row('Manual balances','Dec 15')}
 <p class="note">${delay?'Waiting for the next card feed. The current report remains in place.':'Last complete report · Dec 20. All required sources reconciled.'}</p><button data-do="delay">${delay?'Receive missing records':'Simulate a delayed feed'}</button><p><a href="engineering.html#publication">How reports are checked</a></p>`;
}
function dialog(title,html){
 $('#dlgTitle').textContent=title;$('#detail .body').innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function review(){
 const r=view.rows.find(t=>t.key==='review');
 dialog('Transaction review',`<small>Owner preview · ${changes.has('review')?'Decision saved':'1 item to review'}</small><p>The bank supplied a generic category. Pick the best match or record a reimbursement. You can also edit purchases in the spending breakdown.</p>${txRows([r])}${row('Posted amount',money(r.amt))}<button data-do="edit:review">Review purchase</button>
 <h3>Decisions this session</h3>${[...changes.keys()].filter(key=>view.rows.some(t=>t.key===key)).map(key=>{let t=view.rows.find(x=>x.key===key);return row(t.merch,t.cat+' · '+money(t.net))}).join('')||'<small>None yet</small>'}${stack.length?'<button data-do="undo" class="tail">Undo last decision</button>':''}`);
}
function edit(key){
 const r=view.rows.find(x=>x.key===key);if(!r)return;
 dialog(r.merch,`<small>${source(r.id)[1]} · ${short(r.date)} ${r.day}</small>${row('Original purchase',money(r.amt))}
 <form id="editor" data-key="${key}"><p><label>Category <select id="type">${categories.map(c=>`<option ${c===r.cat?'selected':''}>${c}</option>`).join('')}</select></label></p><p><label>Reimbursed ($) <input id="credit" type="number" value="${r.credit}" min="0" max="${r.amt}" required></label></p><p id="result"></p><button class="solid">Save decision</button></form>`);
 $('#editor').oninput=()=>{const v=$('#type').value==='Transfers'?0:r.amt-Number($('#credit').value);$('#result').textContent='Counted toward spending · '+money(v)+' ('+sign(v-r.net)+')'};
 $('#editor').oninput();
 $('#editor').onsubmit=e=>{e.preventDefault();stack.push([key,changes.get(key)]);changes.set(key,{cat:$('#type').value,credit:$('#type').value==='Transfers'?0:Number($('#credit').value)});view=family(scope);render();review()};
}
function render(){
 const keep=[...main.querySelectorAll('details[open][id]')].map(e=>e.id);
 $('#scope').value=scope;$('#notice').hidden=false;
 $('#notice').innerHTML=`<div><b>${profiles[scope]}</b> · ${link('connections',view.payCards.length+' cards & all accounts')}</div><a href="engineering.html">How I built it ↗</a>`;
 $('#hamb i').hidden=changes.has('review');
 $('#menu').innerHTML=[['go:overview','📊 Dashboard'],['milestones','🏆 Milestones'],['review','💳 Transaction review'+(changes.has('review')?'':' · 1')],['connections','🏦 Connections'],['go:net','Net worth'],['go:income','Income'],['go:save','Savings'],['go:invest','Investing'],['go:spend','Spending'],['go:sources','Spending by source'],['go:qa','Ask AI'],['reset','Reset demo']].map(([k,v])=>`<button data-do="${k}">${v}</button>`).join('');
 main.innerHTML=overview()+balance()+income()+savings()+investing()+spend()+extra();
 keep.forEach(id=>{const el=document.getElementById(id);if(el)el.open=true});
 $('#announce').textContent=profiles[scope];
}
function jump(id){document.getElementById(id)?.scrollIntoView()}
function menu(open){$('#menu').hidden=!open;$('#hamb').setAttribute('aria-expanded',open)}
$('#scope').onchange=e=>{scope=Number(e.target.value);view=family(scope);stack=[];q=0;main.replaceChildren();render()};
$('#close').onclick=()=>modal.close();
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
document.addEventListener('click',e=>{
 const b=e.target.closest('button')||e.target.closest('article')?.querySelector('button');if(b?.id!=='hamb')menu(false);
 if(!b)return;
 if(b.id==='theme'){document.documentElement.classList.toggle('dark');return}
 if(b.id==='mask'){main.inert=document.body.classList.toggle('hidden');b.textContent=main.inert?'👁 Show':'👁 Hide';$('#notice').inert=main.inert;return}
 if(b.id==='reset'||b.dataset.do==='reset'){location.reload();return}
 if(main.inert)return;
 if(b.id==='hamb'){menu($('#menu').hidden);return}
 if(b.id==='back'){window.scrollTo(0,0);return}
 if(!b.dataset.do)return;
 let [act,id]=b.dataset.do.split(':');
 if(act==='go')jump(id);
 if(act==='info')dialog(info[id][0],'<p>'+info[id][1]+'</p><a href="engineering.html">Read the engineering case study</a>');
 if(act==='report')dialog(months[id]+' 2026',monthPanel(+id)+`<button class="tail" data-do="period:${id}">View spending</button>`);
 if(act==='period'){modal.close();period=+id;render();jump('spend')}
 if(act==='connections')dialog('Accounts & connections',connections());
 if(act==='pay')dialog(id+' · take-home pay',year.map(i=>row(months[i],money((id==='Alex'?pay1:pay2)[i]))).join(''));
 if(act==='equity')dialog('Stock compensation',`<p>Count the value received once. Selling shares later changes the mix of stock and cash.</p>`+year.filter(vest).map(i=>row(short(i)+' vest · after withholding',usd(vest(i)))+row(short(i+1)+' sale · excluded from income',usd(sale(i+1)))).join(''));
 if(act==='metric')dialog(id,txRows(during().filter(r=>r.cat===id)));
 if(act==='ticker'){const [kind,price,avg,m,q,y]=instruments[id];dialog(id+' · '+kind,row('Latest quote',money(price))+row('Sample average cost per share',money(avg))+row('Month / quarter / year',[m,q,y].map(n=>n+'%').join(' / '))+'<h3>Held in</h3>'+view.portfolio.flatMap(b=>positions(b).filter(p=>p.symbol===id).map(p=>row(b.name,usd(p.value)))).join(''))}
 if(act==='gap'){gap=!gap;render();jump('returns')}
 if(act==='delay'){delay=!delay;dialog('Accounts & connections',connections());modal.scrollTop=modal.scrollHeight}
 if(act==='milestones')dialog('🏆 Milestones',`<h3>Riley’s savings</h3>${goals()}`);
 if(act==='review')review();if(act==='edit')edit(id);
 if(act==='undo'&&stack.length){const [key,old]=stack.pop();if(old)changes.set(key,old);else changes.delete(key);view=family(scope);render();review()}
 if(act==='ask')$('#reply').hidden=false;
});
main.addEventListener('change',e=>{
 if(e.target.id==='month'){month=Number(e.target.value);$('#break').innerHTML=monthPanel(month)}
 if(e.target.id==='question'){q=Number(e.target.value);render();jump('qa')}
 if(e.target.id==='rent'){billed=e.target.value==='bill';render();jump('spend')}
});
main.addEventListener('input',e=>{if(e.target.id==='find'){const word=e.target.value.trim().toLowerCase();$('#matches').innerHTML=word?txRows(during().filter(t=>t.merch.toLowerCase().includes(word)))||'<small>No matching transactions.</small>':''}});
document.addEventListener('submit',e=>{if(e.target.id==='goalForm'){e.preventDefault();goal=Number(e.target.querySelector('input').value);render();if(modal.open)dialog('🏆 Milestones',goals())}});
window.addEventListener('scroll',()=>$('#back').hidden=scrollY<600);
let narrow=innerWidth<=640;window.addEventListener('resize',()=>{if(narrow!==(innerWidth<=640)){narrow=!narrow;$('#topPlot').innerHTML=plot();$('#nwPlot').innerHTML=plot(true)}});
render();

if(location.hash==='#invest')jump('invest');
