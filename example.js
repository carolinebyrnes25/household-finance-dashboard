const money=v=>'$'+v.toLocaleString('en-US');
const select=document.querySelector('#scope');
function update(){
 const v=family(+select.value),s=stats(v.portfolio);
 document.querySelector('#stats').innerHTML=[['Net worth',v.worth(11)],['Income YTD',range(11,v.income)],['Spending YTD',range(11,i=>v.spent(i))],['Savings YTD',range(11,v.contributed)]].map(([k,x])=>`<div><small>${k}</small><b>${money(x)}</b></div>`).join('');
 document.querySelector('#included').textContent=profiles[v.scope]+' · '+v.payCards.length+' cards · '+v.portfolio.length+' investment accounts';
 document.querySelector('#math').textContent=`In ${scopes[v.scope]}, investments grew from ${money(s.start)} to ${money(s.end)}. Of that increase, ${money(s.flow)} came from net deposits and ${money(s.gain)} came from investment gains.`;
}
select.onchange=update;update();
