/* Value engine: turns a card's rules and a monthly spend pattern into rupees a year. */
const ZERO_DEFAULT={fu:1,rent:1,tax:1};
const MS_EXCLUDE={fu:1,rent:1,tax:1};
function grossRate(card,cat){
  if(card.b==null)return null;
  if(cat in card.r)return card.r[cat];
  if(card.z&&card.z.split(',').includes(cat))return 0;
  if(ZERO_DEFAULT[cat])return 0;
  if(cat==='upi')return card.u?card.b:0;
  return card.b;
}
function netRate(card,cat,g){
  if(g==null)g=grossRate(card,cat);
  if(g==null)return null;
  return cat==='intl'?g-card.x*1.18:g;
}
function capGroup(card,cat){
  for(let i=0;i<card.c.length;i++)if(card.c[i][0].split(',').includes(cat))return i;
  return -1;
}
/* Monthly spend at which the cap is reached, for one category used alone. */
function capSpend(card,cat){
  const gi=capGroup(card,cat),g=grossRate(card,cat);
  if(gi<0||!g)return null;
  return card.c[gi][1]/(g/100);
}
function perms(a){if(a.length<2)return [a];const out=[];a.forEach((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).forEach(p=>out.push([x].concat(p))));return out;}
/* One fixed tie-break order. Fast; used while searching many sets. */
function evaluateFast(cards,spend){
  let r=_eval(cards,spend,null);
  /* if a boost needs other spend on the card (BizBlack tax), try moving the cheapest spend there */
  cards.forEach(card=>{if(card.q&&r.cards[card.id].unmet){const r2=_eval(cards,spend,card);if(r2.net-r2.pen>r.net-r.pen)r=r2;}});
  return r;
}
/* Cards with equal rates can share spend in many ways; try each priority order and keep the best. */
function evaluate(cards,spend){
  if(cards.length<2)return evaluateFast(cards,spend);
  let best=null;
  perms(cards.slice()).forEach(p=>{const r=evaluateFast(p,spend);if(!best||r.net-r.pen>best.net-best.pen+0.5)best=r;});
  return best;
}
function _eval(cards,spend,force){
  const res={},capLeft={},opts=[];
  cards.forEach((card,ci)=>{
    res[card.id]={id:card.id,spend:0,reward:0,byCat:{}};
    if(card.b==null)return;
    card.c.forEach((g,gi)=>capLeft[card.id+':'+gi]=g[1]);
    for(const cat in spend){
      if(!(spend[cat]>0))continue;
      const g=grossRate(card,cat),gi=capGroup(card,cat);
      /* UPI needs a RuPay card; tax and rent on a card that pays nothing only cost gateway fees */
      if((cat==='upi'&&!card.u)||((cat==='tax'||cat==='rent')&&!(g>0)))continue;
      if(gi>=0&&g>0){
        opts.push({card,ci,cat,gross:g,net:netRate(card,cat,g),key:card.id+':'+gi});
        const f=card.c[gi][2];
        opts.push({card,ci,cat,gross:f,net:netRate(card,cat,f),key:null});
      }else opts.push({card,ci,cat,gross:g,net:netRate(card,cat,g),key:null});
    }
  });
  opts.sort((a,b)=>b.net-a.net||a.ci-b.ci);
  const rem=Object.assign({},spend),route={};
  if(force&&force.b!=null){
    let need=force.q[1];
    const cand=Object.keys(spend).filter(cat=>cat!==force.q[0]&&spend[cat]>0&&capGroup(force,cat)<0&&netRate(force,cat)>0)
      .map(cat=>({cat,loss:Math.max(...cards.map(c=>c.b==null?-99:netRate(c,cat)))-netRate(force,cat)})).sort((a,b)=>a.loss-b.loss||spend[b.cat]-spend[a.cat]);
    for(const x of cand){
      if(need<=0)break;
      const amt=Math.min(rem[x.cat],need),nr=netRate(force,x.cat),R=res[force.id];
      rem[x.cat]-=amt;need-=amt;R.spend+=amt;R.reward+=amt*nr/100;
      R.byCat[x.cat]={amt,rew:amt*nr/100};
      (route[x.cat]||(route[x.cat]=[])).push({id:force.id,amt,rate:nr});
    }
  }
  for(const o of opts){
    const left=rem[o.cat];
    if(!(left>0.5))continue;
    let amt=left;
    if(o.key){
      const cl=capLeft[o.key];
      if(cl<=0.01)continue;
      amt=Math.min(left,cl/(o.gross/100));
      capLeft[o.key]=cl-amt*o.gross/100;
    }
    rem[o.cat]=left-amt;
    const R=res[o.card.id],rew=amt*o.net/100;
    R.spend+=amt;R.reward+=rew;
    const bc=R.byCat[o.cat]||(R.byCat[o.cat]={amt:0,rew:0});
    bc.amt+=amt;bc.rew+=rew;
    const rr=route[o.cat]||(route[o.cat]=[]),ex=rr.find(x=>x.id===o.card.id&&Math.abs(x.rate-o.net)<1e-9);
    if(ex)ex.amt+=amt;else rr.push({id:o.card.id,amt,rate:o.net});
  }
  /* equal-rate spend can sit on either card: move just enough to clear an unmet fee waiver */
  const eligOf=R=>{let e=0;for(const c in R.byCat)if(!MS_EXCLUDE[c])e+=R.byCat[c].amt;return e;};
  const shift=(K,target,keepMs)=>{
    const RK=res[K.id];let need=target/12-RK.spend;
    if(need<=0.5)return true;
    const moves=[];let avail=0;
    cards.forEach(D=>{
      if(D===K||D.b==null)return;
      const RD=res[D.id];let floorS=0,floorE=0;
      if(D.f>0&&D.w>0&&RD.spend*12>=D.w)floorS=D.w/12;
      if(D.kp&&RD.spend*12>=D.kp)floorS=Math.max(floorS,D.kp/12);
      const eD=eligOf(RD);
      if(keepMs){(D.ms||[]).forEach(m=>{if(eD*12>=m[0])floorE=Math.max(floorE,m[0]/12);});
        if(D.mo&&eD>=D.mo[0])floorE=Math.max(floorE,D.mo[0]);}
      let slack=Math.min(RD.spend-floorS,eD-floorE);
      if(D.q){const other=RD.spend-((RD.byCat[D.q[0]]||{}).amt||0);if(other>=D.q[1])slack=Math.min(slack,other-D.q[1]);}
      for(const cat in RD.byCat){
        if(slack<=0.5)break;
        if(MS_EXCLUDE[cat]||capGroup(K,cat)>=0||capGroup(D,cat)>=0)continue;
        const rk=netRate(K,cat),rd=netRate(D,cat);
        if(rk<rd-1e-9)continue;
        const amt=Math.min(RD.byCat[cat].amt,slack);
        if(amt>0.5){moves.push({D,cat,amt,rk,rd});slack-=amt;avail+=amt;}
      }
    });
    if(avail<need-0.5)return false;
    for(const m of moves){
      if(need<=0.5)break;
      const amt=Math.min(m.amt,need),RD=res[m.D.id];need-=amt;
      RD.spend-=amt;RD.reward-=amt*m.rd/100;RD.byCat[m.cat].amt-=amt;RD.byCat[m.cat].rew-=amt*m.rd/100;
      RK.spend+=amt;RK.reward+=amt*m.rk/100;
      const bc=RK.byCat[m.cat]||(RK.byCat[m.cat]={amt:0,rew:0});bc.amt+=amt;bc.rew+=amt*m.rk/100;
      const rr=route[m.cat],de=rr.find(x=>x.id===m.D.id);if(de)de.amt-=amt;
      const ke=rr.find(x=>x.id===K.id&&Math.abs(x.rate-m.rk)<1e-9);if(ke)ke.amt+=amt;else rr.push({id:K.id,amt,rate:m.rk});
    }
    return true;
  };
  /* first the rule to keep a card (Infinia: ₹18 lakh a year), then fee waivers */
  cards.filter(K=>K.b!=null&&K.kp).forEach(K=>{shift(K,K.kp,false);});
  cards.filter(K=>K.b!=null&&K.f>0&&K.w>0).sort((a,b)=>b.f-a.f).forEach(K=>{shift(K,K.w,true);});
  let total=0,gross=0,fees=0,pen=0;
  cards.forEach(card=>{
    const R=res[card.id];
    /* condition: boosted rate needs other spend on the card (BizBlack tax) */
    if(card.q&&R.byCat[card.q[0]]){
      const bc=R.byCat[card.q[0]];
      if(R.spend-bc.amt<card.q[1]){
        const gi=capGroup(card,card.q[0]),f=gi>=0?card.c[gi][2]:0,nr=bc.amt*f/100;
        R.reward+=nr-bc.rew;bc.rew=nr;R.unmet=true;
        (route[card.q[0]]||[]).forEach(x=>{if(x.id===card.id)x.rate=f;});
      }
    }
    let elig=0,baseSp=0;
    for(const cat in R.byCat){
      if(!MS_EXCLUDE[cat])elig+=R.byCat[cat].amt;
      if(grossRate(card,cat)===card.b&&capGroup(card,cat)<0)baseSp+=R.byCat[cat].amt;
    }
    let step=0;
    if(card.st&&baseSp>card.st[0])step=(baseSp-card.st[0])*(card.st[1]-card.b)/100;
    let ms=0;
    (card.ms||[]).forEach(m=>{if(elig*12>=m[0])ms+=m[1];});
    if(card.mo&&elig>=card.mo[0])ms+=card.mo[1]*12;
    const rewards=(R.reward+step)*12;
    const waived=card.w>0&&R.spend*12>=card.w;
    const fee=(card.f&&!waived)?Math.round(card.f*1.18):0;
    const rb=Math.min(card.rb||0,fee);/* yearly gift counted only up to the fee it offsets */
    R.a={rewards,ms,rb,fee,waived,net:rewards+ms+rb-fee,spend:R.spend*12};
    if(card.kp&&R.spend*12<card.kp-6){R.kpShort=card.kp-R.spend*12;pen+=30000;}
    total+=R.a.net;gross+=rewards+ms+rb;fees+=fee;
  });
  return {cards:res,route,net:total,gross,fees,pen};
}
function monthlyTotal(spend){let t=0;for(const k in spend)t+=spend[k]||0;return t;}
/* Best 1, 2 and 3 card sets from a pool. */
function bestSets(pool,spend,must,held){
  must=must||[];held=held||[];
  /* a card you already hold wins a near-tie: no new application needed */
  const sc=(set,e)=>e.net+1000*set.filter(c=>held.includes(c.id)).length;
  const usable=pool.filter(c=>c.b!=null);
  const single=usable.map(c=>({c,net:evaluate([c],spend).net})).sort((a,b)=>b.net-a.net);
  const cand=new Map();
  single.slice(0,22).forEach(s=>cand.set(s.c.id,s.c));
  for(const cat in spend){
    if(!(spend[cat]>0))continue;
    usable.map(c=>{const cs=capSpend(c,cat),r=netRate(c,cat);
      const eff=cs&&spend[cat]>cs?(cs*r+(spend[cat]-cs)*netRate(c,cat,c.c[capGroup(c,cat)][2]))/spend[cat]:r;
      return {c,eff:eff*spend[cat]/100*12-(c.f||0)*0.3};})
      .sort((a,b)=>b.eff-a.eff).slice(0,4).forEach(x=>cand.set(x.c.id,x.c));
  }
  must.forEach(c=>cand.set(c.id,c));
  const L=[...cand.values()],out=[];
  const has=set=>must.every(m=>set.includes(m));
  const top=[[],[],[]],KEEP=14;
  const push=(k,set)=>{if(!has(set))return;const e=evaluateFast(set,spend),v=sc(set,e),t=top[k];
    if(t.length<KEEP||v>t[t.length-1].v){t.push({set,v});t.sort((x,y)=>y.v-x.v);if(t.length>KEEP)t.pop();}};
  for(let i=0;i<L.length;i++){
    push(0,[L[i]]);
    for(let j=i+1;j<L.length;j++){
      push(1,[L[i],L[j]]);
      for(let k=j+1;k<L.length;k++)push(2,[L[i],L[j],L[k]]);
    }
  }
  top.forEach(t=>{let b=null;
    t.forEach(x=>{const e=evaluate(x.set,spend),v=sc(x.set,e);if(!b||v>b.sc)b={set:x.set,e,sc:v};});
    if(b){b.set=b.set.slice().sort((x,y)=>b.e.cards[y.id].a.net-b.e.cards[x.id].a.net);out.push(b);}});
  return out;
}
if(typeof module!=='undefined')module.exports={grossRate,netRate,capGroup,capSpend,evaluate,evaluateFast,bestSets,monthlyTotal};
