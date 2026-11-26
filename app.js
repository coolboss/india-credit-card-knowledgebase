(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const inr=n=>(n<0?'−':'')+'₹'+Math.abs(Math.round(n)).toLocaleString('en-IN');
const t1=x=>(Math.round(x*10)/10).toString();
const short=n=>{n=Math.round(n);const a=Math.abs(n),s=n<0?'−':'';if(a>=1e7)return s+'₹'+t1(a/1e7)+' cr';if(a>=1e5)return s+'₹'+t1(a/1e5)+'L';if(a>=1e3)return s+'₹'+t1(a/1e3)+'k';return s+'₹'+a;};
const pc=x=>x==null?'n/c':(x<0?'−':'')+(Math.round(Math.abs(x)*100)/100)+'%';
const BY={};CARDS.forEach(c=>BY[c.id]=c);
const SHORT={gr:'Groceries',di:'Dining',fu:'Fuel',upi:'UPI',on:'Online',az:'Amazon',fk:'Flipkart',of:'Card swipes',ut:'Bills',in:'Insurance',edu:'Education',rent:'Rent',tr:'Travel',intl:'Abroad',tax:'Tax & GST'};
const GROUPS=['Everyday','Shopping','Bills','Travel & business'];
const LET='ABCDE';
const low=k=>({upi:'UPI',tax:'tax & GST',az:'Amazon',fk:'Flipkart'}[k]||SHORT[k].toLowerCase());
const VER={V:['<i class="vd v"></i>','Checked against 2026 sources','good'],P:['<i class="vd p"></i>','Partly checked for 2026',''],U:['<i class="vd u"></i>','Older terms: confirm with the bank','warn']};
const STA={o:['Open to apply',''],i:['Invite or banking relationship',''],p:['New applications paused','bad'],x:['Closed to new customers','bad'],'?':['Availability unclear','warn']};
const TIER=['','Entry','Mid','Premium','Super-premium'];
const KIND={rw:'Rewards',cb:'Cashback',tv:'Travel',fu:'Fuel',sh:'Shopping tie-up',bz:'Business',up:'UPI'};
const P=(gr,di,fu,upi,on,az,fk,of,ut,ins,edu,rent,tr,intl,tax)=>({gr,di,fu,upi,on,az,fk,of,ut,in:ins,edu,rent,tr,intl,tax});
const PROFILES=[
['pro','Self-employed professional',P(25000,15000,10000,15000,25000,15000,5000,80000,25000,25000,0,0,50000,15000,150000)],
['starter','Under ₹25,000',P(6000,3000,2000,3000,3000,2000,1000,2000,2000,0,0,0,0,0,0)],
['online','Mostly online',P(8000,6000,3000,4000,15000,10000,6000,4000,4000,0,0,0,0,0,0)],
['family','Family and bills',P(25000,8000,8000,8000,6000,6000,2000,8000,10000,6000,6000,0,0,0,0)],
['commute','Fuel and commute',P(10000,5000,15000,6000,4000,3000,0,5000,5000,0,0,0,0,0,0)],
['dining','Dining and lifestyle',P(12000,25000,5000,5000,12000,8000,6000,20000,5000,0,0,0,10000,0,0)],
['travel','Frequent flyer',P(15000,20000,8000,5000,15000,10000,5000,30000,8000,10000,0,0,60000,20000,0)],
['abroad','Often abroad',P(15000,15000,5000,5000,10000,8000,0,25000,8000,8000,0,0,50000,80000,0)],
['biz','Business owner',P(15000,15000,15000,10000,30000,15000,0,150000,40000,20000,0,0,60000,10000,200000)]];
const SLMAX={tax:500000,of:300000,tr:200000,intl:200000};
const st={wallet:['sbicashback','amazonpay','scapia'],cmp:['regaliagold','travelone','sbicashback'],spend:Object.assign({},PROFILES[0][2]),prof:'pro',
  invite:false,checked:true,feeMax:1e9,q:'',flt:'all',bank:'',sort:'rate',open:null,bestCat:'on',cv:{pts:5,per:150,val:1,spend:10000},route:0,leak:0,prog:'hdfc'};
try{const s=JSON.parse(localStorage.getItem('ccdesk-public1')||'null');if(s){
  if(Array.isArray(s.wallet))st.wallet=s.wallet.filter(i=>BY[i]).slice(0,5);
  if(Array.isArray(s.cmp)&&s.cmp.length===3&&s.cmp.every(i=>BY[i]))st.cmp=s.cmp;
  if(s.spend)CATS.forEach(c=>{if(typeof s.spend[c[0]]==='number')st.spend[c[0]]=Math.max(0,s.spend[c[0]]);});
  if(typeof s.prof==='string')st.prof=s.prof;}}catch(e){}
const save=()=>{try{localStorage.setItem('ccdesk-public1',JSON.stringify({wallet:st.wallet,cmp:st.cmp,spend:st.spend,prof:st.prof}));}catch(e){}};
const spendOn=()=>{const o={};CATS.forEach(c=>{if(st.spend[c[0]]>0)o[c[0]]=st.spend[c[0]];});return o;};
const profName=()=>{const p=PROFILES.find(p=>p[0]===st.prof);return p?p[1]:'Your own numbers';};
const feeTxt=c=>c.f==null?'Fee n/c':c.f?short(c.f)+' a year':(c.jf?'No annual fee':c.s==='i'?'Free with relationship':'Lifetime free');
const lounge=n=>n===99?'Unlimited':n?n+' a year':'None';
const bar=(v,max,cls)=>`<div class="trk"><i class="${cls||''}${v>0?'':' zero'}" style="width:${Math.max(0,Math.min(100,v/max*100)).toFixed(1)}%"></i></div>`;
const badge=i=>`<span class="badge k${i+1}">${LET[i]}</span>`;
const opts=(sel,list)=>{const by={};list.forEach(c=>(by[c.bank]||(by[c.bank]=[])).push(c));
  return Object.keys(by).map(b=>`<optgroup label="${esc(b)}">${by[b].map(c=>`<option value="${c.id}"${c.id===sel?' selected':''}>${esc(c.n)}</option>`).join('')}</optgroup>`).join('');};
function topRate(c){let m=null,mc=null;if(c.b==null)return [null,null];CATS.forEach(k=>{const g=grossRate(c,k[0]);if(k[0]!=='intl'&&(m==null||g>m||(g===m&&k[0]==='tr'))){m=g;mc=k[0];}});return [m,mc];}
function capNote(c,cat){const cs=capSpend(c,cat);if(cs==null)return '';const gi=capGroup(c,cat),f=c.c[gi][2];const sh=c.c[gi][0].split(',').length>1;
  return `to ${inr(Math.round(cs/100)*100)} a month${sh?' (shared cap)':''}, then ${pc(f)}`;}
function pool(){return CARDS.filter(c=>c.b!=null&&(st.wallet.includes(c.id)||((c.s==='o'||(st.invite&&c.s==='i'))&&(!st.checked||c.v!=='U')&&((c.f||0)<=st.feeMax))));}

/* ───────── Points to % ───────── */
const LEAKS=[
{t:'Monthly cap',card:'CASHBACK SBI: ₹60,000 online in one cycle',head:5,real:3.33,why:'5% stops after ₹2,000 of cashback. The last ₹20,000 earns nothing.'},
{t:'Block rounding',card:'HDFC Regalia Gold: one ₹399 payment',head:1.25,real:0.63,why:'Points come per full ₹200. ₹399 counts as one block: 5 points, worth ₹2.50.'},
{t:'Cheap redemption',card:'ICICI Emeralde Private: points taken as statement credit',head:3,real:1.2,why:'A point is ₹1 on iShop travel but ₹0.40 as statement credit.'},
{t:'Forex markup',card:'HDFC Infinia: paying abroad',head:3.33,real:0.97,why:'2% markup plus 18% GST on it costs 2.36%. A card with 3.5% markup loses about 4.1%. Always pay in the local currency.'},
{t:'Excluded spend',card:'Axis ACE: electricity bill paid outside Google Pay',head:5,real:0,why:'The 5% applies only to bills paid through Google Pay. Elsewhere, utilities earn nothing.'}];
const TYPES=[
['Cashback to your statement','SBI Cashback, Axis ACE, HSBC Live+, Swiggy HDFC. ₹1 is ₹1. Nothing to manage.'],
['Cashback locked to one app','Amazon Pay ICICI (Amazon Pay balance), Flipkart Axis. Worth ₹1, but only there.'],
['Brand coins','Tata NeuCoins: ₹1 on Tata brands, and from 25 Nov 2026 you must claim them by hand within 12 months. Scapia coins: 5 coins = ₹1 on Scapia travel.'],
['Bank points used on the bank’s portal','HDFC SmartBuy, ICICI iShop, SBI Rewardz. The same point is worth ₹0.20 to ₹1 depending on what you redeem it for.'],
['Transferable bank points','HDFC Infinia and Diners Black, Axis EDGE Miles, Amex, HSBC, Kotak Solitaire. Moved to an airline, a point can beat ₹1 in business class, or be worth far less.'],
['Airline and hotel points','Maharaja Points, KrisFlyer, BluChip, Bonvoy, Accor ALL. The value depends entirely on the award you book.']];
function renderLearn(){
  $('#v-learn').innerHTML=`
<section><h2>Turn points into a percentage</h2><p class="lead">Points per ₹100, times what one point is worth.</p>
<div class="gap">
 <div class="eq"><div class="fld"><label for="cv-pts">Points earned</label><input id="cv-pts" type="number" inputmode="decimal" min="0" step="any" value="${st.cv.pts}"></div><div class="mid">for every</div>
 <div class="fld"><label for="cv-per">₹ spent</label><input id="cv-per" type="number" inputmode="decimal" min="1" step="any" value="${st.cv.per}"></div></div>
 <div><div class="fld"><label for="cv-val">One point is worth (₹)</label></div>
 <div class="chips" id="cv-chips">${[1,0.5,0.4,0.3,0.25,0.2].map(v=>`<button class="chip" data-val="${v}">₹${v.toFixed(2)}</button>`).join('')}<input id="cv-val" class="chip" style="width:92px;font-weight:600" type="number" inputmode="decimal" min="0" step="any" value="${st.cv.val}" aria-label="Value of one point in rupees"></div></div>
 <div id="cv-out"></div>
 <div class="fld"><label for="cv-spend">Try one payment of (₹)</label><input id="cv-spend" type="number" inputmode="decimal" min="0" step="any" value="${st.cv.spend}"></div>
 <p id="cv-pay" style="font-size:14px"></p>
</div>
<div style="margin-top:14px">
<details><summary>Why small payments earn less</summary><div class="in"><p>Most banks count full blocks only. On a card that gives 5 points per ₹200, a ₹399 payment is one block, not two. Many small UPI-sized payments earn well below the card's stated rate.</p></div></details>
<details><summary>The six formulas</summary><div class="in"><p><b>Points per ₹100</b> = points × 100 ÷ rupees spent</p><p><b>% back</b> = points per ₹100 × rupee value of a point</p><p><b>Milestone %</b> = rupee value of the milestone ÷ spend needed</p><p><b>Abroad, net</b> = % back − forex markup × 1.18</p><p><b>Net %</b> = % back − redemption fee − any surcharge on that spend</p><p><b>Spend to justify a fee</b> = fee × 1.18 ÷ (this card's % − your free card's %)</p></div></details>
</div></section>
<section><h2>Same points, different value</h2><p class="lead">How you redeem can change the answer three or four times over.</p>
<div class="chips" id="rt-chips" style="margin-top:12px">${ROUTES.map((r,i)=>`<button class="chip" data-i="${i}">${esc(r.n)}</button>`).join('')}</div><div id="rt-out" class="gap"></div></section>
<section><h2>Where the headline rate leaks</h2><p class="lead">Five ways a card pays less than it says.</p>
<div class="chips" id="lk-chips" style="margin-top:12px">${LEAKS.map((r,i)=>`<button class="chip" data-i="${i}">${esc(r.t)}</button>`).join('')}</div><div id="lk-out" class="gap"></div></section>
<section><h2>Six kinds of reward money</h2><p class="lead">Tap a kind to see which cards pay in it.</p>
<div class="ends"><span>Fixed value ↑</span></div>
<div class="ladder">${TYPES.map(t=>`<details><summary>${esc(t[0])}</summary><div class="in"><p>${esc(t[1])}</p></div></details>`).join('')}</div>
<div class="ends"><span>Value depends on how you redeem ↓</span></div></section>
<section><h2>Where points can fly</h2><p class="lead">Partner miles you get for each bank point.</p>
<div class="chips" id="pg-chips" style="margin-top:12px">${PROGRAMS.map(r=>`<button class="chip" data-id="${r.id}">${esc(r.n)}</button>`).join('')}</div><div id="pg-out" class="gap"></div></section>`;
  drawCv();drawRoutes();drawLeak();drawProg();
}
function drawCv(){
  const c=st.cv,p100=c.per>0?c.pts*100/c.per:0,rate=p100*c.val;
  $$('#cv-chips .chip[data-val]').forEach(b=>b.classList.toggle('on',+b.dataset.val===c.val));
  let cells='';const full=Math.floor(Math.min(rate,100)+1e-9),part=Math.min(rate,100)-full;
  for(let i=0;i<100;i++){const x=(i%10)*13,y=Math.floor(i/10)*13;
    cells+=`<rect class="cell" x="${x}" y="${y}" width="11" height="11" rx="2"/>`;
    if(i<full)cells+=`<rect class="cell f" x="${x}" y="${y}" width="11" height="11" rx="2"/>`;
    else if(i===full&&part>0.005)cells+=`<rect class="cell f" x="${x}" y="${y}" width="${(11*part).toFixed(2)}" height="11" rx="1"/>`;}
  $('#cv-out').innerHTML=`<div class="flow"><div><b>${t2(p100)}</b><span>points per ₹100</span></div><i>×</i><div><b>₹${t2(c.val)}</b><span>value of a point</span></div><i>=</i><div class="res"><b>${pc(rate)}</b><span>back</span></div></div>
  <div class="note100" style="margin-top:14px"><svg viewBox="0 0 128 128" role="img" aria-label="${pc(rate)} of a hundred squares filled">${cells}</svg><p>Of every ₹100 you spend,<br><strong>₹${t2(rate)}</strong> comes back.<br><span style="color:var(--muted);font-size:12.5px">Each square is ₹1.</span></p></div>`;
  const blocks=c.per>0?Math.floor(c.spend/c.per):0,pts=blocks*c.pts,worth=pts*c.val,eff=c.spend>0?worth/c.spend*100:0;
  $('#cv-pay').innerHTML=c.spend>0?`${blocks.toLocaleString('en-IN')} full blocks of ₹${t2(c.per)} → <b>${t2(pts)} points</b> → <b>${inr(worth)}</b>, which is ${pc(eff)} of this payment.`:'';
}
const t2=x=>(Math.round(x*100)/100).toLocaleString('en-IN');
function drawRoutes(){
  const R=ROUTES[st.route];$$('#rt-chips .chip').forEach((b,i)=>b.classList.toggle('on',i===st.route));
  const p100=R.pts*100/R.per,rows=R.r.map(x=>({n:x[0],rate:p100*x[1],v:x[1],note:x[2]})),max=Math.max(...rows.map(r=>r.rate));
  $('#rt-out').innerHTML=`<p style="font-size:13.5px;color:var(--muted)">${R.pts} points per ₹${R.per} = ${t2(p100)} points per ₹100</p><div class="rows">${rows.map(r=>`<div class="row"><div class="lab">${esc(r.n)}<small>₹${r.v.toFixed(2)} a point${r.note?' · '+esc(r.note):''}</small></div>${bar(r.rate,max)}<div class="val">${pc(r.rate)}</div></div>`).join('')}</div>`;
}
function drawLeak(){
  const L=LEAKS[st.leak];$$('#lk-chips .chip').forEach((b,i)=>b.classList.toggle('on',i===st.leak));
  const w=L.real/L.head*100;
  $('#lk-out').innerHTML=`<p style="font-weight:500">${esc(L.card)}</p><div class="rows">
  <div class="row"><div class="lab">Headline</div>${bar(L.head,L.head)}<div class="val">${pc(L.head)}</div></div>
  <div class="row"><div class="lab">What you get</div><div class="trk"><i style="width:${w.toFixed(1)}%" class="${L.real>0?'':'zero'}"></i><i class="lost" style="left:${w.toFixed(1)}%;width:${(100-w).toFixed(1)}%"></i></div><div class="val">${pc(L.real)}</div></div></div>
  <p style="font-size:14px;color:var(--muted)">${esc(L.why)}</p>`;
}
function drawProg(){
  const G=PROGRAMS.find(p=>p.id===st.prog);$$('#pg-chips .chip').forEach(b=>b.classList.toggle('on',b.dataset.id===st.prog));
  $('#pg-out').innerHTML=`<div class="rows">${G.p.map(x=>`<div class="row"><div class="lab">${esc(x[0])}</div>${bar(x[2]/x[1],2)}<div class="val">${x[1]} → ${x[2]}</div></div>`).join('')}</div>
  <p style="font-size:12.5px;color:var(--muted)">Bar length is partner miles per bank point; the scale runs to 2.</p>${G.cap?`<details><summary>Caps and rules</summary><div class="in"><p>${esc(G.cap)}</p></div></details>`:''}`;
}

/* ───────── All cards ───────── */
const FLT=[['all','All'],['ltf','Lifetime free'],['upi','Works on UPI'],['cb','Cashback'],['tv','Travel'],['fu','Fuel'],['bz','Business'],['fx','Forex 1% or less'],['lg','Unlimited lounge'],['ok','Checked for 2026']];
const fltFn={all:c=>true,ltf:c=>c.f===0&&!c.jf,upi:c=>!!c.u,cb:c=>c.k==='cb',tv:c=>c.k==='tv',fu:c=>c.k==='fu',bz:c=>c.k==='bz',fx:c=>c.x<=1,lg:c=>c.l[0]===99,ok:c=>c.v!=='U'};
function renderCards(){
  const banks=[...new Set(CARDS.map(c=>c.bank))];
  $('#v-cards').innerHTML=`<section><h2>All cards</h2><p class="lead">${CARDS.length} cards from ${banks.length} issuers. Tap a card for its rates, caps and 2026 changes.</p>
  <div class="tools"><input class="sel wide" id="c-q" type="search" placeholder="Search a card or bank" value="${esc(st.q)}" aria-label="Search cards">
  <select class="sel" id="c-bank" aria-label="Issuer"><option value="">All issuers</option>${banks.map(b=>`<option${b===st.bank?' selected':''}>${esc(b)}</option>`).join('')}</select>
  <select class="sel" id="c-sort" aria-label="Sort"><option value="rate">Highest base rate</option><option value="top">Highest best rate</option><option value="fee">Lowest fee</option><option value="az">Bank A to Z</option></select></div>
  <div class="chips" id="c-flt" style="margin-top:10px">${FLT.map(f=>`<button class="chip${f[0]===st.flt?' on':''}" data-f="${f[0]}">${f[1]}</button>`).join('')}</div>
  <p class="count" id="c-count"></p><div class="clist" id="c-list"></div></section>`;
  $('#c-sort').value=st.sort;drawList();
}
function drawList(){
  const q=st.q.trim().toLowerCase();
  let L=CARDS.filter(c=>fltFn[st.flt](c)&&(!st.bank||c.bank===st.bank)&&(!q||(c.n+' '+c.bank).toLowerCase().includes(q)));
  const S={rate:(a,b)=>(b.b||0)-(a.b||0),top:(a,b)=>(topRate(b)[0]||0)-(topRate(a)[0]||0),fee:(a,b)=>(a.f||0)+(a.jf||0)/10-(b.f||0)-(b.jf||0)/10||(b.b||0)-(a.b||0),az:(a,b)=>a.bank.localeCompare(b.bank)||a.n.localeCompare(b.n)};
  L=L.slice().sort(S[st.sort]);
  $('#c-count').textContent=L.length+(L.length===1?' card':' cards')+' · bar shows the base rate on a 0 to 5% scale';
  $('#c-list').innerHTML=L.length?L.map(c=>{const [m,mc]=topRate(c);
    return `<div class="crow" id="card-${c.id}"><button aria-expanded="${st.open===c.id}" data-open="${c.id}"><div><div class="nm">${esc(c.n)} <span title="${VER[c.v][1]}" style="color:var(--muted);font-weight:400">${VER[c.v][0]}</span></div><div class="sub">${esc(c.bank)}${m!=null&&m>c.b?` · up to ${pc(m)} on ${low(mc)}`:''}</div></div>
    <div class="rt">${pc(c.b)}<small>${feeTxt(c)}</small></div><div class="mini">${bar(c.b||0,5)}</div></button>${st.open===c.id?detail(c):''}</div>`;}).join(''):'<p class="empty">No card matches. Clear the search or pick another filter.</p>';
}
function detail(c){
  const v=VER[c.v],s=STA[c.s];let max=5;CATS.forEach(k=>{const g=grossRate(c,k[0]);if(g>max)max=g;});
  const rows=g=>CATS.filter(k=>k[2]===g).map(k=>{const cat=k[0],gr=grossRate(c,cat),nr=netRate(c,cat);
    const sm=cat==='intl'?`after ${c.x}% forex + GST`:(cat==='upi'&&!c.u?'not usable on UPI':capNote(c,cat));
    return `<div class="row"><div class="lab">${esc(k[1])}${sm?`<small>${sm}</small>`:''}</div>${bar(nr==null?0:nr,max)}<div class="val">${pc(nr)}</div></div>`;}).join('');
  const inW=st.wallet.includes(c.id);
  return `<div class="det"><div class="pills"><span class="pill ${v[2]}">${v[0]} ${v[1]}</span><span class="pill ${s[1]}">${s[0]}</span><span class="pill">${TIER[c.t]} · ${KIND[c.k]}</span>${c.u?'<span class="pill">Has a RuPay UPI version</span>':''}</div>
  <p class="earn">${esc(c.e)}</p>
  <div class="facts"><div><span>Annual fee</span><b>${c.f==null?'n/c':c.f?inr(c.f):'₹0'}</b>${c.f?'+ GST':''}${c.jf?`joining ${inr(c.jf)}`:''}</div><div><span>Fee waived at</span><b>${c.w?short(c.w):'—'}</b>${c.w?'a year':''}</div><div><span>Forex markup</span><b>${c.x}%</b>+ GST</div>
  <div><span>Lounge, India</span><b>${lounge(c.l[0])}</b></div><div><span>Lounge, abroad</span><b>${lounge(c.l[1])}</b></div><div><span>Network</span><b>${c.net.replace(/V/,'Visa').replace(/M/,'MC').replace(/R/,'RuPay').replace(/A/,'Amex').replace(/D/,'Diners').replace(/\//g,' · ')}</b></div></div>
  ${c.b==null?'<p class="empty">Earn rate not confirmed, so this card is left out of rankings.</p>':GROUPS.map(g=>`<div class="grp"><h3>${g}</h3><div class="rows">${rows(g)}</div></div>`).join('')}
  <div style="margin-top:12px">${c.g?`<details open><summary>What changed in 2025–26</summary><div class="in"><p>${esc(c.g)}</p></div></details>`:''}
  <details${c.g?'':' open'}><summary>Good to know</summary><div class="in"><p>${esc(c.note)}</p>${c.lc?`<p>Lounge: ${esc(c.lc)}.</p>`:''}${(c.ms||c.mo)?`<p>Milestones: ${(c.ms||[]).map(m=>inr(m[1])+' at '+short(m[0])+' a year').concat(c.mo?[inr(c.mo[1])+' in any month with '+short(c.mo[0])+' spend']:[]).join('; ')}.</p>`:''}</div></details></div>
  <div class="acts"><button class="btn" data-cmp="${c.id}">Compare this card</button><button class="btn ghost" data-wal="${c.id}">${inW?'Remove from my wallet':'Add to my wallet'}</button></div></div>`;
}

/* ───────── Compare 3 ───────── */
function renderCompare(){
  const cs=st.cmp.map(i=>BY[i]),sp=spendOn(),solo=cs.map(c=>c.b==null?null:evaluate([c],sp).cards[c.id].a);
  const maxNet=Math.max(1,...solo.map(a=>a?a.net:0));
  const tri=(lab,vals,max,fmt,best)=>{const nums=vals.filter(v=>v!=null);const w=nums.length?(best==='lo'?Math.min(...nums):Math.max(...nums)):null;
    return `<div class="tri"><div class="lab">${lab}</div><div class="b3">${vals.map((v,i)=>`<div><div class="trk"><i class="k${i+1}${v>0?'':' zero'}" style="width:${v==null?0:Math.max(0,Math.min(100,v/max*100)).toFixed(1)}%"></i></div><span class="v${v!=null&&v===w&&nums.some(x=>x!==w)?' win':''}">${fmt(v)}</span></div>`).join('')}</div></div>`;};
  const lg=n=>n===99?'Unlim.':String(n);
  $('#v-compare').innerHTML=`<section><h2>Compare three cards</h2><p class="lead">Pick any three. Colours and letters stay with the slot.</p>
  <div class="gap">${cs.map((c,i)=>`<div style="display:flex;gap:8px;align-items:center">${badge(i)}<select class="sel" data-slot="${i}" aria-label="Card ${LET[i]}">${opts(c.id,CARDS)}</select></div>`).join('')}</div></section>
  <section><h2>On your spends</h2><p class="lead">Each card used alone for a year, after its fee. Pattern: ${esc(profName())}, ${short(monthlyTotal(st.spend))} a month. <a href="#choose" style="color:var(--accent)">Change</a></p>
  <div class="rows" style="margin-top:14px">${cs.map((c,i)=>`<div class="row"><div class="lab" style="display:flex;gap:6px;align-items:center">${badge(i)}<span>${esc(c.n)}</span></div>${bar(solo[i]?solo[i].net:0,maxNet,'k'+(i+1))}<div class="val">${solo[i]?inr(solo[i].net):'n/c'}</div></div>`).join('')}</div></section>
  <section><h2>Costs and comforts</h2><div class="gap">
  ${tri('Annual fee',cs.map(c=>c.f),Math.max(1,...cs.map(c=>c.f||0)),v=>v==null?'n/c':v?short(v):'₹0','lo')}
  ${tri('Fee waived at',cs.map(c=>c.f?c.w||null:0),Math.max(1,...cs.map(c=>c.w||0)),v=>v==null?'never':v?short(v):'—','lo')}
  ${tri('Forex markup',cs.map(c=>c.x),3.5,v=>v+'%','lo')}
  ${tri('Lounge, India',cs.map(c=>c.l[0]),24,lg,'hi')}
  ${tri('Lounge, abroad',cs.map(c=>c.l[1]),24,lg,'hi')}</div>
  <div class="pills" style="margin-top:12px">${cs.map((c,i)=>`<span class="pill ${VER[c.v][2]}">${LET[i]} ${VER[c.v][0]} ${VER[c.v][1]}</span>`).join('')}</div></section>
  <section><h2>Rate by kind of spend</h2><p class="lead">% back in each category. Bars stop at 12%; the number is exact. Abroad is after forex cost.</p>
  ${GROUPS.map(g=>`<div class="grp"><h3>${g}</h3><div class="gap" style="margin-top:0;gap:10px">${CATS.filter(k=>k[2]===g).map(k=>tri(SHORT[k[0]],cs.map(c=>netRate(c,k[0])),12,pc,'hi')).join('')}</div></div>`).join('')}
  <div style="margin-top:14px">${cs.map((c,i)=>{const caps=c.c.map(g=>g[0].split(',').map(x=>SHORT[x]).join(', ')+': '+capNote(c,g[0].split(',')[0])).join('. ');
    return `<details><summary><span style="display:flex;gap:8px;align-items:center">${badge(i)} ${esc(c.n)}: caps and changes</span></summary><div class="in">${caps?`<p>${esc(caps)}.</p>`:'<p>No monthly caps recorded.</p>'}${c.g?`<p>${esc(c.g)}</p>`:''}<p>${esc(c.note)}</p></div></details>`;}).join('')}</div></section>`;
}

/* ───────── Choose ───────── */
let chooseTimer=null;
function renderChoose(){
  $('#v-choose').innerHTML=`<section><h2>Choose by how you spend</h2><p class="lead">Set a month of spending. The desk tests card sets and keeps the best one, two and three.</p>
  <div class="chips" id="pf-chips" style="margin-top:12px">${PROFILES.map(p=>`<button class="chip${p[0]===st.prof?' on':''}" data-p="${p[0]}">${esc(p[1])}</button>`).join('')}</div>
  <div style="margin-top:10px">${GROUPS.map((g,gi)=>`<details${gi===0?' open':''}><summary><span>${g}</span><span id="gt-${gi}" style="color:var(--muted);font-weight:400;margin-left:auto;margin-right:8px"></span></summary><div class="in" style="color:var(--ink)">${CATS.filter(k=>k[2]===g).map(k=>{const mx=SLMAX[k[0]]||100000;
    return `<div class="sl"><label for="n-${k[0]}">${esc(k[1])}</label><input type="range" id="r-${k[0]}" data-cat="${k[0]}" min="0" max="${mx}" step="1000" value="${Math.min(mx,st.spend[k[0]]||0)}" aria-label="${esc(k[1])} slider"><input type="number" id="n-${k[0]}" data-cat="${k[0]}" min="0" step="500" inputmode="numeric" value="${st.spend[k[0]]||0}"></div>`;}).join('')}</div></details>`).join('')}</div>
  <div class="total"><span>Spend in a month</span><b id="sp-total"></b></div>
  <div class="chips wrap" style="margin-top:12px"><button class="chip" id="o-checked" aria-pressed="${st.checked}">Only cards checked for 2026</button><button class="chip" id="o-invite" aria-pressed="${st.invite}">Include invite-only cards</button>
  <select class="sel" id="o-fee" style="width:auto;border-radius:999px;padding:6px 12px;font-size:13.5px" aria-label="Highest annual fee"><option value="1000000000">Any fee</option><option value="5000">Fee up to ₹5,000</option><option value="1500">Fee up to ₹1,500</option><option value="0">Free cards only</option></select></div></section>
  <section><h2>Best sets for this pattern</h2><p class="lead">Rupees back in a year, after annual fees with GST. Cards you already hold are always in the running.</p><div id="sets"></div></section>
  <section><h2>Best card for one kind of spend</h2><p class="lead">Ranked at your monthly amount in that category, caps included.</p>
  <div class="chips" id="bc-chips" style="margin-top:12px">${CATS.map(k=>`<button class="chip" data-c="${k[0]}">${SHORT[k[0]]}</button>`).join('')}</div><div id="bc-out" class="gap"></div></section>`;
  $('#o-fee').value=String(st.feeMax);drawChoose();
}
function drawTotals(){
  $('#sp-total').textContent=inr(monthlyTotal(st.spend));
  GROUPS.forEach((g,gi)=>{$('#gt-'+gi).textContent=short(CATS.filter(k=>k[2]===g).reduce((a,k)=>a+(st.spend[k[0]]||0),0));});
  $$('#pf-chips .chip').forEach(b=>b.classList.toggle('on',b.dataset.p===st.prof));
  $('#o-checked').classList.toggle('on',st.checked);$('#o-invite').classList.toggle('on',st.invite);
}
let lastSets=[];
function drawChoose(){drawTotals();drawSets();drawBestCat();}
function drawSets(){
  const sp=spendOn(),el=$('#sets');
  if(!monthlyTotal(sp)){el.innerHTML='<p class="empty">Add some spending above to see card sets.</p>';return;}
  lastSets=bestSets(pool(),sp,null,st.wallet);
  const titles=['Best single card','Best pair','Best three'];
  el.innerHTML=lastSets.map((b,si)=>{const prev=si?lastSets[si-1].e.net:null,gain=prev==null?null:b.e.net-prev;
    const parts=b.set.map((c,i)=>({c,i,a:b.e.cards[c.id].a,R:b.e.cards[c.id]}));const tot=parts.reduce((s,p)=>s+Math.max(0,p.a.rewards+p.a.ms+p.a.rb),0)||1;
    const tbl=CATS.filter(k=>sp[k[0]]).map(k=>{const r=(b.e.route[k[0]]||[]).filter(x=>x.amt>=1).sort((x,y)=>y.amt-x.amt)[0];if(!r)return `<tr><td>${SHORT[k[0]]}</td><td>Pay from your bank: no card here earns on it</td><td>0%</td></tr>`;const idx=b.set.findIndex(c=>c.id===r.id);
      return `<tr><td>${SHORT[k[0]]}</td><td>${LET[idx]} ${esc(BY[r.id].n)}</td><td>${pc(r.rate)}</td></tr>`;}).join('');
    return `<div class="set"><div class="hd"><div><div style="font-weight:600">${titles[si]}</div><span>${gain==null?'a year, after fees':(gain>1?'adds '+inr(gain)+' a year':'adds nothing more')}</span></div><b>${inr(b.e.net)}</b></div>
    <div class="stack" role="img" aria-label="Share of rewards by card">${parts.map(p=>`<i class="k${p.i+1}" style="flex:${Math.max(0.01,(p.a.rewards+p.a.ms+p.a.rb)/tot)}"></i>`).join('')}</div>
    <div class="names">${parts.map(p=>{const tc=Object.entries(p.R.byCat).sort((x,y)=>y[1].rew-x[1].rew).slice(0,3).map(x=>low(x[0])).join(', ');
      return `<div>${badge(p.i)}<div><div style="font-weight:500">${esc(p.c.n)} <span style="color:var(--muted);font-weight:400">${esc(p.c.bank)} ${VER[p.c.v][0]}</span></div><div style="color:var(--muted);font-size:12.5px">${tc?'for '+tc:'little use here'}${p.a.fee?' · fee '+inr(p.a.fee):(p.c.f?' · fee waived':'')}</div></div><span>${inr(p.a.net)}</span></div>`;}).join('')}</div>
    <details style="margin-top:8px"><summary>Which card for which spend</summary><div class="in"><table class="t"><tr><th>Spend</th><th>Use</th><th>Back</th></tr>${tbl}</table></div></details>
    <div class="acts"><button class="btn ghost" data-setcmp="${si}">Compare these</button><button class="btn ghost" data-setwal="${si}">Make this my wallet</button></div></div>`;}).join('');
}
function drawBestCat(){
  const cat=st.bestCat,amt=st.spend[cat]||0;$$('#bc-chips .chip').forEach(b=>b.classList.toggle('on',b.dataset.c===cat));
  const L=pool().map(c=>{const g=grossRate(c,cat),cs=capSpend(c,cat);let eff=netRate(c,cat);
    if(cs!=null&&amt>cs)eff=(cs*netRate(c,cat)+(amt-cs)*netRate(c,cat,c.c[capGroup(c,cat)][2]))/amt;return {c,g,eff};})
    .filter(x=>x.eff>0).sort((a,b)=>b.eff-a.eff||(a.c.f||0)-(b.c.f||0)).slice(0,8);
  const max=Math.max(1,...L.map(x=>x.eff));
  $('#bc-out').innerHTML=`<p style="font-size:13.5px;color:var(--muted)">${esc(CATS.find(k=>k[0]===cat)[1])}${amt?': at '+inr(amt)+' a month':': headline rates (no amount set)'}</p>`+
  (L.length?`<div class="rows">${L.map(x=>`<div class="row"><div class="lab">${esc(x.c.n)}<small>${esc(x.c.bank)} · ${feeTxt(x.c)}${capNote(x.c,cat)?' · '+capNote(x.c,cat):''}</small></div>${bar(x.eff,max)}<div class="val">${pc(x.eff)}</div></div>`).join('')}</div>`:'<p class="empty">No card in this selection earns on this kind of spend. Most cards pay nothing on fuel, rent and tax.</p>');
}

/* ───────── My wallet ───────── */
function renderWallet(){
  const cs=st.wallet.map(i=>BY[i]),sp=spendOn(),el=$('#v-wallet');
  const head=`<section><h2>My wallet</h2><p class="lead">Which card to pay with for each kind of spend, and what each card earns its keep with.</p>
  <div class="chips wrap" style="margin-top:12px">${cs.map((c,i)=>`<span class="chip" style="display:inline-flex;gap:6px;align-items:center;padding:5px 6px 5px 6px">${badge(i)}${esc(c.n)}<button data-rm="${c.id}" aria-label="Remove ${esc(c.n)}" style="border:0;background:none;font-size:18px;line-height:1;padding:0 4px;color:var(--muted)">×</button></span>`).join('')}</div>
  ${cs.length<5?`<select class="sel" id="w-add" style="margin-top:10px" aria-label="Add a card"><option value="">Add a card…</option>${opts('',CARDS.filter(c=>!st.wallet.includes(c.id)))}</select>`:'<p class="lead">Five cards is the limit here.</p>'}`;
  if(!cs.length||!monthlyTotal(sp)){el.innerHTML=head+`<p class="empty">${cs.length?'Set your monthly spending in Choose first.':'Add the cards you hold to see where each one should be used.'}</p></section>`;return;}
  const E=evaluate(cs,sp);
  /* routing diagram */
  const cats=CATS.filter(k=>sp[k[0]]),rh=30,H=Math.max(cats.length*rh+10,cs.length*52+10),maxA=Math.max(...cats.map(k=>sp[k[0]]));
  const yL=i=>20+i*rh+(H-10-cats.length*rh)/2,yR=i=>(H/(cs.length))*(i+0.5);
  let paths='',left='',right='';
  cats.forEach((k,i)=>{const rs=(E.route[k[0]]||[]).filter(r=>r.amt>=1),y=yL(i),best=rs.length?Math.max(...rs.map(r=>r.rate)):0;
    rs.forEach(r=>{const ci=st.wallet.indexOf(r.id),y2=yR(ci);paths+=`<path d="M142 ${y} C190 ${y},190 ${y2},238 ${y2}" fill="none" stroke="var(--s${ci+1})" stroke-width="${(1.5+8*r.amt/maxA).toFixed(1)}" stroke-linecap="round" opacity="${r.rate>0?0.75:0.25}"/>`;});
    left+=`<text x="88" y="${y-1}" text-anchor="end">${SHORT[k[0]]}</text><text class="m" x="88" y="${y+11}" text-anchor="end">${short(sp[k[0]])}</text><text class="m" x="94" y="${y+4}" style="font-size:11.5px">${rs.length?pc(best):'no card'}</text><circle class="n" cx="140" cy="${y}" r="3"/>`;});
  cs.forEach((c,i)=>{const y=yR(i),a=E.cards[c.id].a,nm=c.n.length>15?c.n.slice(0,14)+'…':c.n;
    right+=`<rect x="240" y="${y-10}" width="20" height="20" rx="6" fill="var(--s${i+1})"/><text x="250" y="${y+4}" text-anchor="middle" style="fill:#fff;font-weight:700">${LET[i]}</text><text x="266" y="${y-1}" style="font-weight:600">${esc(nm)}</text><text class="m" x="266" y="${y+12}">${short(a.net)} a year</text>`;});
  const tbl=cats.map(k=>{const rs=(E.route[k[0]]||[]).filter(r=>r.amt>=1);return rs.length?rs.map(r=>`<tr><td>${SHORT[k[0]]} ${short(r.amt)}</td><td>${LET[st.wallet.indexOf(r.id)]} ${esc(BY[r.id].n)}</td><td>${pc(r.rate)}</td></tr>`).join(''):`<tr><td>${SHORT[k[0]]} ${short(sp[k[0]])}</td><td>Pay from your bank: no card here earns on it</td><td>0%</td></tr>`;}).join('');
  /* per-card verdicts */
  const maxG=Math.max(1,...cs.map(c=>E.cards[c.id].a.rewards+E.cards[c.id].a.ms));
  const verdicts=cs.map((c,i)=>{const R=E.cards[c.id],a=R.a,without=cs.length>1?evaluate(cs.filter(x=>x!==c),sp).net:0,marg=E.net-without;
    const v=marg>5000?['Earns its place','good']:marg>0?['Small gain','warn']:['Adds nothing here','bad'];
    const uses=Object.entries(R.byCat).filter(x=>x[1].amt>=1).sort((x,y)=>y[1].rew-x[1].rew).map(x=>low(x[0])).slice(0,4).join(', ');
    return `<div class="set"><div class="hd"><div style="display:flex;gap:8px;align-items:center">${badge(i)}<div style="font-weight:600">${esc(c.n)}</div></div><b style="font-size:19px">${inr(a.net)}</b></div>
    <div style="margin:8px 0 6px">${bar(a.rewards+a.ms,maxG,'k'+(i+1))}</div>
    <div class="pills"><span class="pill ${v[1]}">${v[0]}</span><span class="pill">${cs.length>1?(marg>0?'Without it you lose '+inr(marg)+' a year':'Without it you lose nothing'):'Your only card'}</span>${a.fee?`<span class="pill">Fee ${inr(a.fee)} with GST</span>`:(c.f?'<span class="pill good">Fee waived at this spend</span>':'')}${R.byCat.upi&&R.byCat.upi.amt>=1&&c.net.includes('/')?'<span class="pill">UPI needs the RuPay version of this card</span>':''}${c.kp?(R.kpShort?`<span class="pill warn">Keep rule: ${short(R.kpShort)} short of ${short(c.kp)} a year</span>`:`<span class="pill good">Keep rule met: ${short(c.kp)} a year</span>`):''}${R.unmet?'<span class="pill warn">Boost not unlocked: needs ₹50,000 of other spend on this card</span>':''}</div>
    <p style="font-size:13.5px;color:var(--muted)">${uses?'Used for '+uses+'. ':'Not the best card for any of your spending. '}${short(a.spend)} a year goes through it.</p>
    ${c.g?`<details style="margin-top:8px"><summary>What changed in 2025–26</summary><div class="in"><p>${esc(c.g)}</p></div></details>`:''}<details${c.g?'':' style="margin-top:8px"'}><summary>Good to know</summary><div class="in"><p>${esc(c.note)}</p></div></details></div>`;}).join('');
  /* best additions */
  let adds='';
  if(cs.length<5){const fastBase=evaluateFast(cs,sp).net;
    const A=pool().filter(c=>!st.wallet.includes(c.id)).map(c=>({c,g0:evaluateFast(cs.concat([c]),sp).net-fastBase})).sort((a,b)=>b.g0-a.g0).slice(0,7)
      .map(x=>({c:x.c,gain:evaluate(cs.concat([x.c]),sp).net-E.net})).filter(x=>x.gain>1).sort((a,b)=>b.gain-a.gain).slice(0,4);
    const mg=Math.max(1,...A.map(x=>x.gain));
    adds=`<section><h2>One more card</h2><p class="lead">What adding a single card would bring in a year, after its fee. Filters come from Choose${st.checked?' (checked cards only)':''}.</p>${A.length?`<div class="rows" style="margin-top:14px">${A.map(x=>`<div class="row"><div class="lab">${esc(x.c.n)}<small>${esc(x.c.bank)} · ${feeTxt(x.c)}</small></div>${bar(x.gain,mg)}<div class="val">+${short(x.gain)}</div></div>`).join('')}</div>`:'<p class="empty">No card in the current selection would add to this wallet.</p>'}</section>`;}
  el.innerHTML=head+`<div class="total"><span>Back in a year, after fees<br><span style="color:var(--muted);font-size:12.5px">${esc(profName())} · ${short(monthlyTotal(sp))} a month · <a href="#choose" style="color:var(--accent)">change</a></span></span><b>${inr(E.net)}</b></div></section>
  <section><h2>Pay with this card</h2><p class="lead">Thicker lines carry more money. The % is the best rate you get in this wallet.</p>
  <svg class="route" viewBox="0 0 360 ${H}" role="img" aria-label="Which card to use for each kind of spend">${paths}${left}${right}</svg>
  <details style="margin-top:10px"><summary>The same thing as a table</summary><div class="in"><table class="t"><tr><th>Spend a month</th><th>Card</th><th>Back</th></tr>${tbl}</table><p style="margin-top:8px">UPI lines assume the RuPay version of that card. A faint line means the spend earns nothing on any card you hold. “No card” means it is better paid from your bank account: UPI needs a RuPay card, and tax or rent on a card that pays nothing only adds gateway fees.</p></div></details></section>
  <section><h2>What each card is doing</h2><p class="lead">Net of fee, with the best routing above.</p>${verdicts}</section>${adds}`;
}

/* ───────── events and routing ───────── */
const VIEWS={learn:renderLearn,cards:renderCards,compare:renderCompare,choose:renderChoose,wallet:renderWallet};
function show(){
  let v=(location.hash||'').slice(1);if(!VIEWS[v])v='learn';
  $$('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));
  $$('nav.tabs a').forEach(a=>{a.classList.toggle('on',a.dataset.v===v);if(a.dataset.v===v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  VIEWS[v]();
}
function go(v){if(location.hash==='#'+v)show();else location.hash=v;window.scrollTo(0,0);}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.val){st.cv.val=+d.val;$('#cv-val').value=d.val;drawCv();}
  else if(b.parentElement.id==='rt-chips'){st.route=+d.i;drawRoutes();}
  else if(b.parentElement.id==='lk-chips'){st.leak=+d.i;drawLeak();}
  else if(b.parentElement.id==='pg-chips'){st.prog=d.id;drawProg();}
  else if(d.f){st.flt=d.f;$$('#c-flt .chip').forEach(x=>x.classList.toggle('on',x===b));drawList();}
  else if(d.open){st.open=st.open===d.open?null:d.open;drawList();const r=$('#card-'+d.open);if(r&&st.open)r.scrollIntoView({block:'nearest'});}
  else if(d.cmp){if(!st.cmp.includes(d.cmp)){st.cmp=[st.cmp[0],st.cmp[1],d.cmp];save();}go('compare');}
  else if(d.wal){const i=st.wallet.indexOf(d.wal);if(i>=0)st.wallet.splice(i,1);else if(st.wallet.length<5)st.wallet.push(d.wal);else{b.textContent='Wallet is full (5 cards)';return;}save();drawList();}
  else if(d.rm){st.wallet=st.wallet.filter(x=>x!==d.rm);save();renderWallet();}
  else if(d.p){const p=PROFILES.find(x=>x[0]===d.p);st.prof=d.p;st.spend=Object.assign({},p[2]);save();renderChoose();}
  else if(b.id==='o-checked'){st.checked=!st.checked;b.setAttribute('aria-pressed',st.checked);drawChoose();}
  else if(b.id==='o-invite'){st.invite=!st.invite;b.setAttribute('aria-pressed',st.invite);drawChoose();}
  else if(d.c){st.bestCat=d.c;drawBestCat();}
  else if(d.setcmp){const s=lastSets[+d.setcmp].set.map(c=>c.id);st.cmp.forEach(x=>{if(s.length<3&&!s.includes(x))s.push(x);});CARDS.forEach(c=>{if(s.length<3&&!s.includes(c.id))s.push(c.id);});st.cmp=s.slice(0,3);save();go('compare');}
  else if(d.setwal){st.wallet=lastSets[+d.setwal].set.map(c=>c.id);save();go('wallet');}
});
document.addEventListener('input',e=>{
  const t=e.target,id=t.id;
  if(id==='cv-pts'||id==='cv-per'||id==='cv-val'||id==='cv-spend'){const k=id.slice(3),v=parseFloat(t.value);st.cv[k]=isFinite(v)&&v>=0?v:0;drawCv();}
  else if(id==='c-q'){st.q=t.value;drawList();}
  else if(t.dataset.cat&&(t.type==='range'||t.type==='number')){const c=t.dataset.cat;let v=parseFloat(t.value);v=isFinite(v)&&v>0?Math.round(v):0;st.spend[c]=v;st.prof='own';
    const o=$((t.type==='range'?'#n-':'#r-')+c);if(o)o.value=t.type==='range'?v:Math.min(+o.max,v);
    drawTotals();clearTimeout(chooseTimer);chooseTimer=setTimeout(()=>{save();drawSets();drawBestCat();},250);}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='c-bank'){st.bank=t.value;drawList();}
  else if(t.id==='c-sort'){st.sort=t.value;drawList();}
  else if(t.dataset.slot){const i=+t.dataset.slot,o=st.cmp.indexOf(t.value);if(o>=0&&o!==i)st.cmp[o]=st.cmp[i];st.cmp[i]=t.value;save();renderCompare();}
  else if(t.id==='o-fee'){st.feeMax=+t.value;drawChoose();}
  else if(t.id==='w-add'&&t.value){st.wallet.push(t.value);save();renderWallet();}
});
window.addEventListener('hashchange',show);
$('#asof').textContent=CARDS.length+' cards · checked 26 Nov 2026';
show();
})();
