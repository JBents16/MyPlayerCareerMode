const TOP=[0,7,8,9,10],UP={1:0,2:1,3:2,4:3,5:4,6:4,11:7,12:11,13:8,14:13,15:9,16:15,17:10,18:17},DOWN={0:1,1:2,2:3,3:4,7:11,11:12,8:13,13:14,9:15,15:16,10:17,17:18};
let CLUBS;
const reset=()=>{CLUBS=[];L.forEach((l,i)=>l[4].split(',').forEach((n,k,a)=>CLUBS.push({n,k:KIT[i].split(' ')[k],l:i,s:5-10*k/(a.length-1),south:i==6})))};
const A=['Pace','Shooting','Passing','Dribbling','Defending','Physical'];
const POS={Striker:[[.2,.35,.08,.2,.02,.15],.5,.15],Winger:[[.28,.18,.18,.28,.03,.05],.28,.28],'Attacking midfielder':[[.1,.18,.32,.28,.04,.08],.25,.3],'Central midfielder':[[.08,.1,.32,.18,.17,.15],.11,.17],'Defensive midfielder':[[.08,.04,.22,.08,.36,.22],.05,.08],'Full-back':[[.24,.03,.18,.13,.27,.15],.04,.14],'Centre-back':[[.12,.02,.1,.04,.45,.27],.07,.03]};
const DROP=32; // age at which attributes start to fall
const RISK=.1; // usual chance of an injury each season
const rnd=(a,b)=>a+Math.random()*(b-a),int=(a,b)=>Math.floor(rnd(a,b+1)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=id=>document.getElementById(id);
let P,D=[],pick=[];
const rated=a=>Math.round(POS[P.pos][0].reduce((t,w,i)=>t+w*a[i],0)),ovr=()=>rated(P.a);
const str=c=>L[c.l][1]+c.s;
const money=v=>{const a=Math.abs(v);return(v<0?'-':'')+(a>=1e6?'£'+(a/1e6).toFixed(1)+'m':a>=1e4?'£'+Math.round(a/1e3)+'k':'£'+Math.round(a).toLocaleString())};
const badge=n=>shield(n,CLUBS.find(c=>c.n===n).k);
const CUP='<svg class="cup" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4H1.5Q1.5 9 5.5 9M14 4h2.5Q16.5 9 12.5 9" fill="none" stroke="#b27a00" stroke-width="1.6"/><path d="M4 1.5h10V7Q14 11.5 9 11.5T4 7ZM8 11h2v3h3v2.5H5V14h3Z" fill="#ffc53d" stroke="#b27a00"/></svg>';
const tally=a=>{const m={};a.forEach(t=>m[t]=(m[t]||0)+1);return Object.entries(m).map(([t,n])=>`${CUP}${t} x${n}`).join('<br>')};
function cups(c,li){const a=[],co=nation(li),roll=(n,base)=>{if(Math.random()<clamp((str(c)-base)*.018,.002,.22))a.push(n)};
 if(!co){roll('FA Cup',76);if(li<4)roll('EFL Cup',76);if(li==2||li==3)roll('EFL Trophy',L[li][1]-4);if(li>=4)roll('FA Trophy',L[li][1]-4)}
 else roll(['Copa del Rey','Coppa Italia','DFB-Pokal','Coupe de France'][co-1],74);
 if(P.ucl===c.n)roll('Champions League',79);return a}
function summary(){const m={};P.hist.forEach(s=>{const x=m[s.club]||(m[s.club]={n:0,apps:0,goals:0,ast:0,r:0,won:[]});x.n++;x.apps+=s.apps;x.goals+=s.goals;x.ast+=s.ast;x.r+=s.rating;x.won.push(...s.won)});
 return `<h2>Your clubs</h2><div class="grid">${Object.entries(m).map(([n,x])=>`<div class="card"><h3>${badge(n)}${n}</h3><p>${x.n} season(s), ${x.apps} apps<br>${x.goals} goals, ${x.ast} assists<br>Average rating ${(x.r/x.n).toFixed(1)}</p>${tally(x.won)||'<small>No trophies</small>'}</div>`).join('')}</div><div class="card"><h3>${esc(P.nat)}</h3><p>${P.caps} caps, ${P.ng} goals, ${P.na} assists</p>${tally(P.nt)||'<small>No international trophies</small>'}<h3>Individual awards</h3>${tally(P.awards)||'<small>None</small>'}</div>`}
function value(){const a=P.age,f=a<22?1.5:a<28?1.25:a<DROP?.8:a<35?.4:.15;
 return Math.max(10000,2e5*Math.exp((ovr()-55)/6.2)*f*(P.years<2?.75:1))}
// Biggest fee each league's richest club would pay, in the order of L
const BUDGET=[2e8,3e7,4e6,8e5,2e5,5e4,5e4,1.2e8,9e7,9e7,1e8,8e6,6e5,8e6,6e5,1e7,8e5,8e6,5e5];
const RIVALS=['Arsenal/Tottenham','Liverpool/Manchester United','Liverpool/Everton','Manchester City/Manchester United','Norwich/Ipswich','Aston Villa/Birmingham','Sheffield United/Sheffield Wednesday','Bolton/Wigan','Real Madrid/Barcelona','Real Madrid/Atlético Madrid','Sevilla/Real Betis','Inter/AC Milan','Roma/Lazio','Paris Saint-Germain/Marseille','Lyon/Saint-Étienne'];
const rivals=(a,b)=>RIVALS.includes(a+'/'+b)||RIVALS.includes(b+'/'+a);
const homeland=()=>({spain:1,italy:2,germany:3,france:4}[P.nat.toLowerCase()]||0);
const eligible=c=>c.n!=='Athletic Club'||homeland()===1; // they only sign players from their own region
const surplus=()=>P.age>=21&&role(P.club)==='prospect';
const budget=c=>BUDGET[c.l]*Math.exp((c.s-5)/7);
// Asking price: long contracts and Premier League buyers push it up, unwanted players and small clubs bring it down
const asking=c=>value()*(P.years>3?1.3:P.years>2?1.15:1)*(c.l===0?1.25:1)*(surplus()?.7:1)*(str(P.club)<50?.3:str(P.club)<60?.6:1);
// Pick n clubs at random, favouring the right level and the same country
function draw(list,n,target){const here=nation(P.club.l),weight=c=>{const li=c.l,there=nation(li);
  let w=Math.exp(-(((str(c)-target)/5)**2)/2);
  if(there!==here)w*=(li===0?.25:TOP.includes(li)?.12:li===1||li>10&&li%2?.03:.005)*(there===homeland()?4:P.age>=DROP?.4:1); // veterans rarely move abroad, except to go home
  if(rivals(c.n,P.club.n))w*=.05;
  if(P.left&&P.age-P.left[c.n]<4)w*=.15;
  return w};
 return list.filter(c=>c!==P.club&&eligible(c)).map(c=>[Math.log(Math.random())/weight(c),c]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1])}
// First clubs are English, with a small chance that one of the three is abroad
function firstOffers(){const abroad=Math.random()<.12?int(0,2):-1;
 return[[0,58],[58,75],[75,99]].map(([lo,hi],i)=>{const l=CLUBS.filter(c=>str(c)>=lo&&str(c)<hi&&eligible(c)&&(nation(c.l)>0)===(i===abroad));return l[int(0,l.length-1)]})}
// In League One and below, foreign clubs are only looking in about one window in three
const lowEngland=()=>P.club.l>=2&&P.club.l<=6;
const scouted=()=>{const open=!lowEngland()||Math.random()<.32;return c=>open||nation(c.l)===0};
function offers(n){const seen=scouted();const o=ovr()+(P.form-6.7)*4+(P.age<22?3:0),now=str(P.club),here=nation(P.club.l),free=P.years<1;
 // Clubs move for players about one step at a time, unless a player has clearly outgrown their club
 const ceil=now+(P.age>=DROP?2:clamp(6+(P.form-6.8)*8+(P.age<22?3:0),3,14))+Math.max(0,(ovr()-now-8)*.6);
 // Players yet to reach the drop-off age who start every week don't drop to a weaker club mid-contract
 const floor=!free&&P.age<DROP&&role(P.club)==='starter'?Math.max(o-10,now-3):o-10;
 const l=CLUBS.filter(c=>str(c)<=Math.min(ceil,o+6)&&str(c)>floor&&(nation(c.l)===here||ovr()>=68)&&seen(c)&&(free||budget(c)>=asking(c)*.75));
 const found=draw(l,n,clamp(o,floor,Math.max(floor,ceil-1)));
 if(found.length||!free)return found;
 return draw(CLUBS.filter(c=>c!==P.club&&nation(c.l)===here).sort((a,b)=>Math.abs(str(a)-o)-Math.abs(str(b)-o)).slice(0,8),n,o)}
const role=c=>{const d=ovr()-str(c);return d>2?'starter':d>-5?'rotation':'prospect'};
const offer=(c,y)=>({t:`Join ${c.n}`,d:`${L[c.l][0]}, ${role(c)} role, ${y}-year deal`,f(){if(P.club)(P.left||(P.left={}))[P.club.n]=P.age;P.club=c;P.joined=P.age;P.years=y;newClub();P.log=`Signed for ${c.n}.`}});

// Season-long loans for players 22 or under who aren't starting
function loans(){const o=ovr(),seen=scouted();if(P.age>22||role(P.club)=='starter')return[];
 return draw(CLUBS.filter(c=>str(c)<str(P.club)&&str(c)<o+2&&str(c)>o-10&&(nation(c.l)===nation(P.club.l)||o>=68)&&seen(c)),2,o-3)
 .map(c=>({t:`Loan to ${c.n}`,d:`${L[c.l][0]}, ${role(c)} role, one season, then back to ${P.club.n}`,f(){(P.moves||(P.moves=[])).push(`Age ${P.age}: ${P.club.n} to ${c.n}, loan`);P.parent=P.club;P.club=c;newClub();P.log=`Joined ${c.n} on loan.`}}))}
function setup(){reset();document.documentElement.style.cssText='';fillStand();$('app').innerHTML=`<div class="start"><h1>Start your career</h1><p>You’re 16. Where you finish is up to you.</p></div><div class="card form">
<label>Name<input id="nm" maxlength="30" value="Jack Benton"></label><label>Nationality<input id="nat" maxlength="30" placeholder="England"></label>
<label>Position<select id="ps">${Object.keys(POS).map(p=>`<option>${p}</option>`).join('')}</select></label>
<button class="go" onclick="create()">Find me a club</button></div>`}
function create(){const pos=$('ps').value,w=POS[pos][0];
 P={name:$('nm').value.trim()||'Jack Benton',nat:$('nat').value.trim()||'England',pos,age:16,year:2026,a:w.map(x=>clamp(Math.round(36+x*45+rnd(-4,6)),25,65)),pot:int(68,95),form:6.7,years:0,hist:[],caps:0,trophies:[],inj:0,risk:RISK,club:null,log:'',boost:0,dev:null,bank:0,wage:0,fame:1000,mood:0,life:[],rel:{boss:50,squad:50,family:65,partner:50},kids:[],due:[],seen:{},diary:[],news:[],strain:0,awards:[],ng:0,na:0,nt:[]};
 P.seed=int(1,2**31);deal();render()}
function firstClub(){D=[{h:'Choose your first club',o:firstOffers().map(c=>offer(c,2))}];pick=[]}

// Estimated typical weekly wage for each league, in the order of L
const PAY=[60000,12000,4000,2000,1000,300,300,35000,30000,35000,20000,5000,1800,6000,1800,9000,2500,5000,1500];
const wageFor=c=>{const age=P.age<18?.12:P.age<21?.4:P.age<23?.7:1;
 return Math.round(clamp(PAY[c.l]*Math.exp(c.s/6+(ovr()-str(c))/8)*age,150,500000)/50)*50};
// UK income tax and National Insurance, used for every country
function tax(g){const pa=Math.max(0,12570-Math.max(0,g-1e5)/2),band=(a,b)=>Math.max(0,Math.min(g,b)-a);
 return band(pa,pa+37700)*.2+band(pa+37700,125140)*.4+Math.max(0,g-125140)*.45+band(12570,50270)*.08+Math.max(0,g-50270)*.02}
function finances(bonus){const n=x=>P.life.filter(y=>y===x).length,wages=P.wage*52,sponsors=Math.round(clamp((P.fame-2e4)*.4,0,8e6));
 const agent=(wages+bonus)*.05+sponsors*.2,t=tax(wages+bonus+sponsors-agent),rent=n('rental')*11000+n('business')*15000,net=wages+bonus+sponsors-agent-t+rent;
 const living=Math.max(Math.min(8000,net*.6),net*.2),upkeep=n('house')*6000+n('mansion')*6e4+n('car')*3000+n('supercar')*25000+n('child')*12000;
 P.bank+=net-living-upkeep;P.ledger=[['Wages',wages],['Bonuses',bonus],['Sponsorship',sponsors],...(rent?[['Property and business, after tax',rent]]:[]),['Agent fees',-agent],['Tax and National Insurance',-t],['Living costs',-living],['Homes, cars and children',-upkeep],['Saved this season',net-living-upkeep]]}
// Attributes change by themselves after each season. Form counts most, then playing time and age.
// Growth slows as a player nears their potential, and potential itself moves with form while they're young.
function develop(o,rating,apps,matches){
 const play=apps/matches,w=POS[P.pos][0],form=clamp((rating-6.8)*2,-1,1.5)*Math.min(1,.3+play),boost=P.boost;P.boost=0;
 if(P.age<=24)P.pot=clamp(P.pot+form*.6,60,97);
 const room=Math.max(0,P.pot-o);
 P.a=P.a.map((v,i)=>{let d;const key=w[i]/.25; // the attributes a position relies on move the most
  if(P.age<=24)d=room*.15*(.45+play)*(1+form*.3)+key*(.8+form*.5)+rnd(-1,1.5);
  else if(P.age<DROP)d=Math.min(room,3)*.3*play+key*(.15+form*.8)+rnd(-.8,.8);
  else d=-(P.age-DROP+2.4)*(i==0||i==5?.8:.35)*(1-form*.25)+rnd(-.5,1);
  return clamp(Math.round(v+d+boost*key*.5),20,99)});
 P.dev={rating,apps,matches,play,from:P.was,old:P.age>=DROP}}
// Why the player improved or declined last season
function devReport(){const d=P.dev;if(!d)return'Attributes change by themselves after each season. Form, playing time and age decide how much.';
 const then=Math.round(POS[P.pos][0].reduce((t,w,i)=>t+w*d.from[i],0)),c=ovr()-then,r=d.rating;
 return`<b>${c>0?`Overall up ${c}, from ${then} to ${ovr()}`:c<0?`Overall down ${-c}, from ${then} to ${ovr()}`:`Overall unchanged at ${then}`}.</b> ${d.apps<5?`Barely any football (${d.apps} of ${d.matches} league games), which held development back.`:`${r>=7.3?'Excellent':r>=6.9?'Good':r>=6.5?'Average':'Poor'} form (${r.toFixed(1)} rating), with ${d.apps} of ${d.matches} league games played.`}${d.old?' Age is now pulling attributes down, and good form slows it.':''}`}
function season(){
 const c=P.club,li=c.l,l=L[li],o=ovr(),gap=o-str(c),caps=P.caps,ng=P.ng;
 const share=clamp(.55+gap*.05+(P.age<18?-.15:0)+(P.rel.boss-50)*.0015+rnd(-.1,.1),.08,.95);
 const out=P.inj;P.inj=0;
 const hurt=Math.random()<P.risk+P.strain+(P.age>=DROP?.08:0);
 const apps=Math.round(l[2]*share*(1-out)*(hurt?rnd(.75,.95):1));
 const q=clamp(1+(o-l[1])*.04,.4,1.5)*(1+c.s*.02),[w]=POS[P.pos];
 const [g,as]={Striker:[.36,.12],Winger:[.2,.2],'Attacking midfielder':[.17,.22],'Central midfielder':[.09,.13],'Defensive midfielder':[.04,.07],'Full-back':[.03,.1],'Centre-back':[.05,.02]}[P.pos];
 const goals=Math.round(apps*g*q*rnd(.7,1.3)),ast=Math.round(apps*as*q*rnd(.7,1.3));
 const rating=clamp(6.7+(o-l[1])*.035+P.mood+homeForm()+rnd(-.25,.3),5.9,8.3);
 const place=clamp(Math.round(l[3]/2-(c.s+gap*share*.3+rnd(-4,4))*l[3]/13),1,l[3]);
 const note=[],won=apps?cups(c,li):[];if(place==1&&apps)won.unshift(`${l[0]} title`);
 won.forEach(t=>{P.trophies.push(`${t}, ${c.n}`);note.push(`You won the ${t}!`)});
 const aw=(ok,n)=>{if(ok){P.awards.push(n);note.push(`Award: ${n}!`)}};
 aw(goals>=l[2]*.6,`${l[0]} Golden Boot`);aw(ast>=l[2]*.4,`${l[0]} Playmaker Award`);
 aw(P.age<=21&&rating>=7.1&&apps>=l[2]*.5,`${l[0]} Young Player of the Season`);
 aw(rating>=7.6&&apps>=l[2]*.6,`${l[0]} Player of the Season`);
 aw(TOP.includes(li)&&o>=90&&rating>=7.6,'Ballon d’Or');
 const bonus=Math.round(P.wage*(goals*.1+ast*.05+apps*.05+won.length*6));
 finances(bonus);
 P.ucl=TOP.includes(li)&&place<=4?c.n:null;
 if(li in UP&&place<=2){c.l=UP[li];note.push(`${c.n} are promoted.`)}
 else if((li in DOWN||li==4)&&place>l[3]-3){c.l=li==4?(c.south?6:5):DOWN[li];note.push(`${c.n} are relegated.`)}
 const big=['england','france','spain','brazil','argentina','germany','italy','portugal','netherlands','belgium'],nl=P.nat.toLowerCase(),strong=big.includes(nl);
 const adj=-Math.round(Math.max(0,75-l[1])*.75),score=o+adj+(rating-6.8)*5,need=strong?79:70;
 if(apps>12&&Math.random()<clamp(.35+(score-need)*.12,0,.95)){
  let n=int(2,strong?8:10);const y=(P.year+1)%4;
  if(y%2==0){const t=y==2?'World Cup':['brazil','argentina','uruguay','colombia'].includes(nl)?'Copa América':['england','france','spain','germany','italy','portugal','netherlands','belgium','scotland','wales'].includes(nl)?'European Championship':'Continental Cup';
   n+=int(3,7);note.push(`You played at the ${t}.`);if(Math.random()<(strong?(y==2?.15:.22):.03)){P.nt.push(t);note.push(`${P.nat} won the ${t}!`)}}
  P.caps+=n;P.ng+=Math.round(n*g*rnd(.5,1.2));P.na+=Math.round(n*as*rnd(.5,1.2));note.push(`${n} caps for ${P.nat}.`)}
 else if(adj<0&&o>=need-2)note.push(`Playing in the ${l[0]} is hurting your ${P.nat} chances.`);
 P.hist.push({loan:!!P.parent,won,age:P.age,club:c.n,lg:l[0],place,apps,goals,ast,rating,o,v:value(),bonus});
 P.fame=Math.round(P.fame*1.08+(goals*300+won.length*20000)*(str(c)/60)**4);
 P.form=rating;P.years--;P.age++;P.year++;P.mood*=.5;P.strain=0;for(const k in P.rel)P.rel[k]+=((k=='family'?60:50)-P.rel[k])*.12;
 develop(o,rating,apps,l[2]);
 if(P.parent){note.push(`Your loan is over and you’re back at ${P.parent.n}.`);P.club=P.parent;P.parent=null;newClub()}
 P.log=note.join(' ');
 Object.assign(P.hist[P.hist.length-1],{notes:note,year:P.year-1,teams:l[3],saved:P.ledger[P.ledger.length-1][1],from:rated(P.dev.from),to:ovr(),caps:P.caps-caps,ng:P.ng-ng,worth:value()});
 P.hurt=hurt;P.seed=int(1,2**31);deal();render();report()}

function decide(hurt){
 D=[];pick=[];const from=P.club,a=P.age,free=P.years<1,settled=a-P.joined>=2;
 const term=()=>a>=DROP?int(1,2):a<24?int(3,5):int(2,4);
 const move=c=>{const w=wageFor(c),sign=w*(free?int(8,24):int(2,8)),o=offer(c,term()),f=o.f;
  const ask=asking(c),fee=free?0:Math.max(1000,Math.round(Math.min(ask*rnd(.85,1.2),budget(c))/1000)*1000);
  // Clubs sell when the money is right, the contract is running down or the player isn't needed
  const sell=(surplus()?.6:role(from)==='starter'?.15:.4)+(P.years<2?.3:0)+(str(c)>str(from)+5?.15:0)+(fee/ask-1);
  const blocked=!free&&Math.random()>sell;
  o.d+=`, ${money(w)}/week, ${money(sign)} signing bonus, ${free?'free transfer':money(fee)+' fee'}`;
  if(blocked){o.t=`Hand in a transfer request: ${c.n}`;o.d+=`. ${from.n} want to keep you, so this may fail`}
  o.f=()=>{if(blocked&&Math.random()<(P.years>2?.6:.4)){P.mood=clamp(P.mood-.12,-.25,.25);P.rel.boss=clamp(P.rel.boss-10,0,100);P.log=`${from.n} rejected the bid from ${c.n}.`;return}
   f();P.wage=w;P.bank+=sign*.5;if(nation(c.l)!==nation(from.l)){P.rel.family-=5;if(has('partner'))P.rel.partner-=6}
   (P.moves||(P.moves=[])).push(`Age ${a}: ${from.n} to ${c.n}, ${free?'free':money(fee)}`)};return o};
 const wanted=ovr()>str(from)-9,renew=()=>{const y=free?term():Math.min(4,term()),w=Math.max(wageFor(from),Math.round(P.wage*(a>=DROP?.75:1.1)));
  return{t:`${free?'Renew':'Sign a new contract'} with ${from.n}`,d:`${y} more year${y>1?'s':''}, ${money(w)}/week`,f(){P.years+=y;P.wage=w}}};
 if(free)D.push({h:wanted?'Your contract has expired':`${from.n} have released you`,o:[...(wanted?[renew()]:[]),...offers(a>=33?int(1,2):3).map(move)]});
 else{const chance=clamp((surplus()?.45:.2+(P.form-6.8)*.6+(ovr()-str(from))*.03)+(P.years<2?.2:0),.04,.75)*(settled?1:.35);
  const list=Math.random()<chance?offers(1+(P.form>7.1)+(Math.random()<.35)).map(move):[],lo=loans(),talks=P.years<2&&wanted;
  if(list.length||lo.length||talks)D.push({h:list.length?`Transfer window: ${list.length} club${list.length>1?'s':''} bidding for you`:lo.length?'Loan options':'Contract talks',
   o:[{t:`Stay at ${from.n}`,d:`${P.years} year(s) left, ${money(P.wage)}/week`,f(){}},...(talks?[renew()]:[]),...lo,...list]})}
 if(hurt){const [n,len,pace]=[['Hamstring strain',.15,1],['Sprained ankle',.2,1],['Broken metatarsal',.3,1],['Knee ligament damage',.4,2],['ACL rupture',.7,4],['Concussion',.08,0]][int(0,5)],fee=Math.round(Math.max(1000,P.wage*3));
  const treat=(t,m,r,loss,cost)=>({t,d:`Miss about ${Math.round(len*m*100)}% of next season${cost?', costs '+money(cost):''}${loss?', lose pace':''}`,cost,f(){P.inj=len*m;P.risk=r;P.a[0]-=loss;P.bank-=cost}});
  D.push({h:`Injury: ${n}`,o:[treat('Private specialist',.8,.08,0,fee),treat('Club physio programme',1,.12,Math.floor(pace/2),0),treat('Rush back',.5,.3,pace,0)]})}
 else P.risk=RISK; // a clean season clears any old injury
 life()}
// ---------- Life off the pitch ----------
// P.rel holds four 0-100 relationships. The manager affects playing time, the others affect form.
const has=t=>P.life.includes(t),drop=t=>{const i=P.life.indexOf(t);if(i>=0)P.life.splice(i,1)};
const NAMES=['Alex','Sam','Robin','Charlie','Morgan','Jamie','Casey','Taylor','Jordan','Quinn'],KIDS=['Riley','Jude','Ellis','Frankie','Rowan','Ari'];
const JOBS=['a nurse on night shifts','a primary school teacher','a trainee architect','a chef','a physio student','a sound engineer','a junior doctor','a florist'];
const REL={boss:'manager',squad:'team-mates',family:'family',partner:'partner'};
const CAT={home:'Home life',club:'Club life',public:'Public life',money:'Money'};
const newClub=()=>{P.rel.boss=P.rel.squad=50};
const much=(min,frac,max)=>{const v=clamp(P.bank*frac,min,max),r=v>=1e4?1000:v>=1e3?100:10;return Math.round(v/r)*r};
const wk=n=>Math.max(500,P.wage)*n;
const kid=(lo,hi)=>P.kids.find(k=>P.age-k.b>=lo&&P.age-k.b<=hi);
const last=()=>P.hist[P.hist.length-1],isNew=()=>P.joined===P.age-1&&P.hist.length>1;
const years=()=>P.age-P.joined,abroad=()=>nation(P.club.l)>0&&nation(P.club.l)!==homeland();
const LANG=['','Spanish','Italian','German','French'];
const pickOf=a=>a[int(0,a.length-1)];
const go=(t,e,r)=>({t,...e,r}); // an option: label, effects, what happens
// Effects: cost, mood, boss/squad/family/partner, fans (multiplier), dev (extra development next season), up:[attribute, change], strain (injury risk next season),
// tag/untag, then:[event, years later], luck:[chance, good outcome, bad outcome], f (anything else), r (the result text)
function apply(x,out){
 if(x.cost)P.bank-=x.cost;if(x.mood)P.mood=clamp(P.mood+x.mood,-.25,.25);
 for(const k in REL)if(x[k])P.rel[k]=clamp(P.rel[k]+x[k],0,100);
 if(x.fans)P.fame=Math.round(P.fame*x.fans);if(x.dev)P.boost+=x.dev;
 if(x.up)P.a[x.up[0]]=clamp(P.a[x.up[0]]+x.up[1],20,99);if(x.strain)P.strain+=x.strain;
 if(x.untag)drop(x.untag);if(x.tag)P.life.push(x.tag);
 if(x.then)P.due.push({id:x.then[0],age:P.age+x.then[1],club:P.club.n});
 if(x.f)x.f();if(x.r)out.push(x.r);
 if(x.luck)apply(Math.random()<x.luck[0]?x.luck[1]:x.luck[2],out)}
function hint(x){const good=[],bad=[],p=[];
 if(x.cost)p.push(x.cost>0?'Costs '+money(x.cost):'Earns '+money(-x.cost));
 for(const k in REL)if(x[k])(x[k]>0?good:bad).push(REL[k]);
 if(x.mood)(x.mood>0?good:bad).push('form');if(x.fans)(x.fans>1?good:bad).push('following');
 if(x.dev)good.push('development');
 if(good.length)p.push('Good for '+good.join(', '));if(bad.length)p.push('Bad for '+bad.join(', '));
 if(x.up)p.push(`+${x.up[1]} ${A[x.up[0]].toLowerCase()}`);if(x.strain)p.push('Higher injury risk');
 if(x.luck)p.push(x.luck[0]>=.7?'Likely to go well':x.luck[0]>=.45?'Could go either way':'Long shot');
 return p.join('. ')||'No immediate effect'}
const split=()=>{['partner','married','engaged'].forEach(drop);P.rel.partner=50;P.due=P.due.filter(d=>!['moveIn','wedding'].includes(d.id))};
const wed=e=>({untag:'engaged',tag:'married',...e});
const struggled=()=>last().place>L.find(l=>l[0]===last().lg)[3]-4;

// ok: when it can happen. w: weight (1 is normal). gap: seasons before it can repeat (default 5). once: never repeats.
// chain: only happens as a follow-up. here: a follow-up that is dropped if you have left the club.
const EV=[
// Home life
{id:'meet',cat:'home',w:4,gap:2,ok:()=>P.age>=19&&!has('partner'),pre(){P.crush=pickOf(NAMES.filter(n=>n!==P.partner));P.job=pickOf(JOBS)},h:()=>'You’ve met someone',
 s:()=>`${P.crush} is ${P.job} and had no idea you were a footballer until the waiter asked for a photo. You’ve talked every day since.`,
 o:()=>[go('Ask for a proper date',{cost:200,mood:.06,luck:[.75,{tag:'partner',then:['moveIn',1],f(){P.partner=P.crush;P.rel.partner=65},r:`One dinner turned into six. You and ${P.crush} are together.`},{mood:-.04,r:`${P.crush} doesn’t want a life built around fixtures. It ended kindly.`}]}),
  go('Go public straight away',{fans:1.15,tag:'partner',then:['moveIn',1],f(){P.partner=P.crush;P.rel.partner=42}},`The photos were everywhere by Monday. ${P.crush} is with you, but hates the attention.`),
  go('Keep your focus on football',{boss:4},`You let it drift. ${P.crush} stopped texting in October.`)]},
{id:'moveIn',cat:'home',chain:1,ok:()=>has('partner'),h:()=>`${P.partner} asks about living together`,
 s:()=>`A year in, half of ${P.partner}’s clothes are already at yours. “Are we doing this properly or not?”`,
 o:()=>[go('Get a place together',{cost:much(1500,.03,2e4),partner:15,mood:.05},`You moved in together and argued about one sofa for a month. It’s home now.`),
  go('Move in, but keep match weeks quiet',{partner:3,boss:4},`${P.partner} agreed to the house rules, with one eyebrow raised.`),
  go('Ask for more time',{partner:-15},`${P.partner} said it was fine. It wasn’t.`)]},
{id:'neglect',cat:'home',ok:()=>has('partner'),w:()=>P.rel.partner<50?4:1,gap:3,h:()=>`${P.partner} feels second to football`,
 s:()=>`You missed ${P.partner}’s birthday for a recovery session, then fell asleep at the dinner you booked to make up for it.`,
 o:()=>[go('Book a week away, phones off',{cost:much(800,.02,25e3),partner:18,mood:.05},'No phones, no football, one bad sunburn. You both needed it.'),
  go('Promise things will change',{luck:[.5,{partner:12,r:`You kept Sundays free, and ${P.partner} noticed.`},{partner:-12,r:'You broke the promise within three weeks.'}]}),
  go('Say this is what the job takes',{partner:-18,boss:5},`You trained harder than ever. ${P.partner} stopped coming to games.`)]},
{id:'crisis',cat:'home',w:9,gap:1,ok:()=>has('partner')&&P.rel.partner<32&&!P.due.some(d=>d.id==='birth'),h:()=>`${P.partner} has packed a bag`,
 s:()=>`It’s by the front door when you get back from an away game. ${P.partner} says they’ve been lonely in this ${has('married')?'marriage':'relationship'} for a long time.`,
 o:()=>{const cost=has('married')?much(0,.3,2e7):0,end={mood:-.12,f:split};
  return[go('Ask to try counselling',{cost:Math.min(3000,much(0,.3,3000)),luck:[.65,{f(){P.rel.partner=62},r:`It was the hardest talking you’ve ever done. ${P.partner} unpacked the bag.`},{...end,cost,r:`You both tried. ${P.partner} left in the spring${cost?` and the divorce cost ${money(cost)}`:''}.`}]}),
   go('Miss a match to stay and talk',{boss:-12,luck:[.5,{f(){P.rel.partner=58},r:`You were fined for missing the game, and it was worth it. ${P.partner} stayed.`},{...end,cost,r:`One missed match couldn’t fix two years of them${cost?`. The settlement cost ${money(cost)}`:''}.`}]}),
   go('Let them go',{...end,cost},`${P.partner} left before dinner. The house is very quiet.`)]}},
{id:'career',cat:'home',ok:()=>has('partner')&&P.age>=22,once:1,h:()=>`${P.partner} is offered a dream job`,
 s:()=>`It’s four hours from ${P.club.n}. ${P.partner} hasn’t said yes yet, and keeps saying it’s “only an email”.`,
 o:()=>[go('Tell them to take it',{partner:12,mood:-.05,then:['distance',1]},`${P.partner} took the job. You’ve learned the motorway services by heart.`),
  go('Ask them to stay',{partner:-16,mood:.03},`${P.partner} turned it down and hasn’t mentioned it since, which worries you.`),
  go('Fund their own business here instead',{cost:much(2e4,.05,3e5),partner:18},`${P.partner} opened a small studio in town. It’s booked until June.`)]},
{id:'distance',cat:'home',chain:1,ok:()=>has('partner'),h:()=>'A year of living apart',
 s:()=>`${P.partner} is thriving at work. You see each other twice a month and mostly talk about train times.`,
 o:()=>[go('Travel over on every day off',{partner:14,strain:.04},`You’re tired, but you were there. ${P.partner} has started looking for work nearer you.`),
  go('Hire a driver and split the travel',{cost:much(4000,.02,4e4),partner:10,mood:.03},'You sleep in the back seat and arrive as a human being.'),
  go('Wait for the season to end',{partner:-14},'By May you were both used to being on your own.')]},
{id:'proposal',cat:'home',w:7,gap:2,ok:()=>has('partner')&&!has('married')&&!has('engaged')&&P.age>=21&&P.rel.partner>=50,h:()=>'A ring in your kit bag',
 s:()=>`You’ve been carrying it for three weeks. The kit man found it and has told nobody, which is a first.`,
 o:()=>{const yes=e=>[clamp(P.rel.partner/75,.3,.95),{tag:'engaged',then:['wedding',1],partner:10,...e},{partner:-5,mood:-.08,r:`${P.partner} loves you, but isn’t ready. You put the ring in a drawer.`}];
  return[go('Ask at home, just the two of you',{cost:much(1500,.02,5e4),mood:.04,luck:yes({r:`${P.partner} said yes before you got to the end of the sentence.`})}),
   go('Ask on the pitch after the last home game',{cost:much(1500,.02,5e4),fans:1.15,luck:yes({r:`${P.partner} said yes and the whole stadium sang about it.`})}),
   go('Wait for a better moment',{},'The ring stays in the bag. The kit man looks disappointed.')]}},
{id:'wedding',cat:'home',chain:1,ok:()=>has('engaged')&&has('partner'),h:()=>`Planning the wedding with ${P.partner}`,
 s:()=>`There are eleven free days between the last game and pre-season. The guest list is already at 240, and 90 of them are your uncle’s friends.`,
 o:()=>[go('Small ceremony, forty people',{cost:3000,...wed({partner:12,mood:.06})},'It rained, your best man lost his notes, and it was the best day of your life.'),
  go('The full weekend, fireworks included',{cost:much(3e4,.08,8e5),...wed({partner:8,family:10,squad:8,fans:1.1,mood:.08})},'Three days, two bands and one team-mate in the fountain.'),
  ...(P.fame>5e4?[go('Sell the photos to a magazine',{cost:-wk(6),...wed({partner:-12,fans:1.3})},`Eight pages, and ${P.partner} was asked to re-do the first dance for the light.`)]:[]),
  go('Postpone it a year',{partner:-12,then:['wedding',1]},'You blamed the fixture list. The deposit was not refundable.')]},
{id:'baby',cat:'home',w:5,gap:2,ok:()=>P.age>=22&&has('partner')&&P.rel.partner>=45&&P.kids.length<4&&!P.due.some(d=>d.id==='birth'),h:()=>P.kids.length?'Another child?':'Talking about children',
 s:()=>P.kids.length?`${P.kids[P.kids.length-1].n} has asked for a brother, a sister or a hamster. ${P.partner} would like to know your view.`:`${P.partner} brings it up on a long drive, eyes on the road. You’ve both been thinking about it.`,
 o:()=>[go('Yes, let’s do it',{partner:12,mood:.04,then:['birth',1]},'You’re going to be a parent. You told the physio first, by accident.'),
  go('Not until football settles down',{partner:-6},`${P.partner} asked when that would be. You didn’t have an answer.`)]},
{id:'birth',cat:'home',chain:1,ok:()=>true,pre(){P.babe=pickOf(KIDS.filter(n=>!P.kids.some(k=>k.n===n)))},h:()=>'The baby is coming, and so is kick-off',
 s:()=>`The call comes two hours before a match ${P.club.n} have to win. The hospital is forty minutes away.`,
 o:()=>{const born={tag:'child',f(){P.kids.push({n:P.babe,b:P.age})},then:['newborn',1]};
  return[go('Go to the hospital',{...born,partner:18,family:10,boss:-6,mood:.08},`${P.babe} was born at 4.12pm. You found out the score the next morning.`),
   go('Play, then drive like the wind',{...born,boss:12,partner:-20,luck:[.4,{mood:.08,partner:14,r:`You played, won and still arrived with minutes to spare. ${P.babe} was born that night.`},{mood:-.08,r:`${P.babe} was born during stoppage time. You have the match ball and a lot of apologising to do.`}]})]}},
{id:'newborn',cat:'home',chain:1,ok:()=>P.kids.length>0,h:()=>`${P.kids[P.kids.length-1].n} doesn’t sleep`,
 s:()=>'You’ve had nine hours’ sleep since Tuesday. You put your shin pads in the fridge this morning.',
 o:()=>[go('Share the night feeds',{partner:14,mood:-.06},'You fell asleep in a tactics meeting, but you know every word of every lullaby.'),
  go('Hire a night nanny',{cost:much(5000,.02,4e4),mood:.06,partner:4},'Sleep. Glorious, expensive sleep.'),
  go('Move to the spare room before games',{boss:6,mood:.03,partner:-14},'You were fresh on Saturdays. It was noticed at home.')]},
{id:'sports',cat:'home',w:2,gap:3,ok:()=>!!kid(4,10),h:()=>`${kid(4,10).n}’s school sports day`,
 s:()=>`It clashes with a training session. ${kid(4,10).n} has told the whole class you’re entering the parents’ race.`,
 o:()=>[go('Go, and run the race',{family:14,boss:-6,luck:[.7,{fans:1.1,r:'You came second to a dentist. The video has four million views.'},{strain:.08,r:'You won, and felt your hamstring go tight on the line. The physio is furious.'}]}),
  go('Go, but only watch',{family:8,boss:-3},`${kid(4,10).n} came third in the egg and spoon and slept with the ribbon.`),
  go('Send a video message',{family:-8,boss:3},'They played it in assembly. It wasn’t the same.')]},
{id:'scout',cat:'home',w:2,once:1,ok:()=>!!kid(7,12),pre(){P.star=kid(7,12).n},h:()=>`A scout has noticed ${kid(7,12).n}`,
 s:()=>`An academy wants ${kid(7,12).n} three nights a week. You remember exactly what that did to your own childhood.`,
 o:()=>{const n=kid(7,12).n;return[go('Let them join',{family:6,then:['academy',3]},`${n} wore the training top to bed.`),
  go('Say not until they’re older',{family:-3,mood:.02},`${n} was cross for a week, then took up drums. You regret this in a different way.`),
  go('Let them choose, and stay out of it',{family:10},`${n} said they’d rather play with their friends. You were surprised by how relieved you felt.`)]}},
{id:'academy',cat:'home',chain:1,ok:()=>P.kids.length>0,h:()=>'The academy makes its decision',
 s:()=>`${P.star} has given it three years of cold evenings. The letter is on the kitchen table, unopened. They want you to read it first.`,
 o:()=>[go('Open it together',{luck:[.45,{mood:.1,family:12,fans:1.1,r:'“We are delighted to offer…” You both cried. You’ll deny it.'},{family:8,mood:-.05,r:'Released. You talked in the car for two hours about everything except football.'}]}),
  go('Ring the academy director first',{family:-10,luck:[.6,{family:4,fans:.95,r:`${P.star} got a place, but a newspaper asked whether they’d earned it.`},{r:'It was a no, and they found out that you’d called.'}]})]},
{id:'mortgage',cat:'home',once:1,ok:()=>P.bank>=2e4,h:()=>'Your parents still have a mortgage',
 s:()=>'You find the letters while looking for a bottle opener. They remortgaged when you were twelve to pay for travel to training.',
 o:()=>[go('Pay off all of it',{cost:much(2e4,.2,25e4),family:22,mood:.1,tag:'parents'},'Your dad went to “check the car” for twenty minutes. Your mum just held on to you.'),
  go('Pay it monthly, quietly',{cost:much(5000,.04,3e4),family:12},'They worked it out within a month and rang you, both on the same phone.'),
  go('Say nothing for now',{family:-6,mood:-.04},'You put the letters back. You think about them most away days.')]},
{id:'parentIll',cat:'home',once:1,w:.8,ok:()=>P.age>=24,h:()=>'A phone call from home',
 s:()=>'One of your parents has gone into hospital for heart surgery. They’ve told you not to make a fuss and to concentrate on Saturday.',
 o:()=>{const end=[.85,{mood:.06,r:'The surgery went well. They were complaining about the food by Thursday.'},{mood:-.08,r:'There were complications and a long recovery. They’re home now, slower than before.'}];
  return[go('Take compassionate leave',{family:20,boss:-3,luck:end},'You sat by the bed for nine days.'),
   go('Play on, and pay for the best care',{cost:much(8000,.03,8e4),family:6,boss:6,luck:end},'You rang the ward from every team hotel.'),
   go('Do as you’re told and play',{family:-14,boss:8,luck:end},'You played well and don’t remember any of it.')]}},
{id:'grandad',cat:'home',once:1,w:.8,ok:()=>P.age>=20,h:()=>'Losing your grandad',
 s:()=>'He drove you to every session until you could drive yourself, and kept every programme. The funeral is the day before a match.',
 o:()=>[go('Go home for the week',{family:15,boss:-3,mood:-.03},'You carried the coffin with your cousins. The programmes are at your house now.'),
  go('Play, and dedicate it to him',{mood:.05,family:4,fans:1.1,luck:[.5,{mood:.08,r:'You scored, pointed at the sky and couldn’t speak in the interview.'},{mood:-.05,r:'You played badly and it hurt twice. Nobody blamed you.'}]}),
  go('Keep it to yourself',{mood:-.12,family:-6},'It came out three months later, in a supermarket, over a bag of mint imperials.')]},
{id:'livingHome',cat:'home',w:2,once:1,ok:()=>P.age<=20&&!has('house'),h:()=>'Still in your childhood bedroom',
 s:()=>'You’re a professional footballer and your mum still knocks to ask if you’ve got any washing.',
 o:()=>[go('Stay put and save',{family:10,mood:.04},'Home cooking and clean kit. There are worse lives.'),
  go('Share a house with two team-mates',{cost:400,squad:16,mood:-.03},'It’s chaos. One of them has bought an air hockey table and you’ve never been closer.'),
  ...(P.wage>250?[go('Rent your own flat',{cost:much(500,.3,9000),family:-4,dev:1},'You learned to cook four things and got a lot of sleep.')]:[])]},
{id:'driving',cat:'home',ok:()=>P.age>=17&&!has('licence'),w:()=>P.age<22?2:.5,gap:2,h:()=>'You still can’t drive',
 s:()=>'You get dropped at training by your nan, in a car with a nodding dog. The senior players have started waving at her.',
 o:()=>[go('Take proper lessons',{cost:450,luck:[.8,{tag:'licence',mood:.05,r:'Passed with two minors. Nan has asked for petrol money, backdated.'},{mood:-.02,r:'Failed for hesitation. The team group chat has not let it go.'}]}),
  go('Book the test and wing it',{cost:80,luck:[.35,{tag:'licence',mood:.08,squad:4,r:'You somehow passed. The examiner supports a rival club and shook their head.'},{squad:4,mood:-.04,r:'You mounted a kerb in the first minute. The squad bought you a scooter.'}]}),
  go('Keep getting lifts',{squad:6,family:4},'Good conversation, terrible music. You’ve got to know everyone.')]},
{id:'puppy',cat:'home',once:1,ok:()=>P.age>=19,h:()=>'A puppy nobody wants',
 s:()=>'The club cook’s dog had six. Five have homes. The last one has one ear up, one ear down and is asleep in your boot bag.',
 o:()=>[go('Take the dog home',{cost:300,tag:'dog',mood:.07,fans:1.08,then:['chew',1],f(){P.dog=P.age}},'You named the dog Gaffer. The manager is pretending not to know.'),
  go('Find it a good home',{mood:.02,squad:3},'The goalkeeper took it. You visit more than you admit.'),
  go('Say you’re away too much',{mood:-.02},'It was the responsible answer and you felt awful.')]},
{id:'chew',cat:'home',chain:1,ok:()=>has('dog'),h:()=>'Gaffer has eaten your boots',
 s:()=>'Match boots, the only broken-in pair, two days before the season starts. Gaffer looks delighted.',
 o:()=>[go('Pay for a trainer',{cost:400,mood:.04},'Gaffer can now sit, stay and look guilty.'),
  go('Post the evidence online',{fans:1.25},'Gaffer has more followers than the club captain.'),
  go('Play in new boots',{strain:.05,mood:.02},'Blisters by half-time, but you couldn’t stay angry.')]},
{id:'oldDog',cat:'home',once:1,w:4,ok:()=>has('dog')&&P.age-P.dog>=10,h:()=>'Gaffer is slowing down',
 s:()=>'Ten years, four sofas and a lot of boots. The vet says there’s an operation, but at this age it’s a gamble.',
 o:()=>[go('Pay for the operation',{cost:much(3000,.01,9000),luck:[.6,{mood:.08,r:'Gaffer was stealing socks again within a fortnight.'},{mood:-.08,untag:'dog',r:'Gaffer didn’t wake up. The whole street came to say something.'}]}),
  go('Keep Gaffer comfortable at home',{family:6,mood:-.04,untag:'dog'},'One last summer of short walks and sausages. You were there at the end.')]},
{id:'homesick',cat:'home',w:()=>isNew()?3:1,ok:()=>P.age<=23||isNew(),h:()=>'Sunday nights are the worst',
 s:()=>`The flat in the new place is nice, and you know nobody within an hour of ${P.club.n}. You’ve watched the same film three times.`,
 o:()=>[go('Drive home on every day off',{family:12,mood:.05,strain:.03},'Your old bed, your old friends, and a 5am alarm to get back.'),
  go('Say yes to everything your team-mates suggest',{squad:12,mood:.03,family:-3},'Bowling, paintball and one very bad escape room. It’s starting to feel like your place.'),
  go('Bury it in extra training',{dev:1,mood:-.07},'You got better and lonelier at about the same speed.')]},
{id:'language',cat:'home',w:5,gap:3,ok:()=>abroad()&&!has('lang'+nation(P.club.l)),h:()=>`You don’t speak ${LANG[nation(P.club.l)]}`,
 s:()=>'The team talk lasted ten minutes. The translator’s version was “He wants more effort.” Everybody else was laughing at something.',
 o:()=>{const n=nation(P.club.l),t={tag:'lang'+n};return[go('Daily lessons, no excuses',{cost:much(400,.01,6000),boss:10,squad:14,...t},`Your first interview in ${LANG[n]} had eleven mistakes and the fans adored it.`),
  go('Learn it from the dressing room',{squad:10,luck:[.6,{...t,mood:.04,r:'You’re fluent, mostly in swearing.'},{boss:-5,r:'You repeated something to the club president that you will never repeat again.'}]}),
  go('Rely on the translator',{squad:-10,boss:-5},'You know where to stand and not much else.')]}},
{id:'loan',cat:'home',gap:6,ok:()=>P.age>=20&&P.bank>=1e4,h:()=>'Your oldest friend needs money',
 s:()=>'You shared a paper round. He’s behind on rent, he hasn’t told his family, and it took him an hour to get to the point.',
 o:()=>[go('Lend it, with a handshake',{cost:much(3000,.02,2e4),mood:.03,then:['repay',2]},'He said he’d pay back every penny. You said it didn’t matter.'),
  go('Give it, and never mention it again',{cost:much(3000,.02,2e4),mood:.06,family:4},'You called it a birthday present. His birthday is in nine months.'),
  go('Help him find work at the club instead',{luck:[.6,{squad:6,mood:.05,r:'He’s on the ground staff now and prouder of that pitch than you are.'},{mood:-.05,boss:-4,r:'He lasted three weeks and left owing the canteen.'}]}),
  go('Say no',{mood:-.05},'He understood. You haven’t spoken since.')]},
{id:'repay',cat:'home',chain:1,ok:()=>true,h:()=>'Your old friend turns up at training',
 s:()=>'It’s been two years since the loan. He’s waiting at the gate with an envelope in his hand.',
 o:()=>[go('Hear him out',{luck:[.6,{cost:-much(3000,.01,2e4),mood:.08,r:'Every penny, plus a pint. He runs his own van now.'},{mood:-.05,r:'The envelope was a business plan. He needed a bit more.'}]}),
  go('Tell him to keep it',{mood:.05},'He argued, then hugged you. You were best man at his wedding that summer.')]},
{id:'xmas',cat:'home',gap:6,ok:()=>nation(P.club.l)===0&&P.age>=18,h:()=>'Training on Christmas Day',
 s:()=>'There’s a match on Boxing Day and the manager wants everyone in at ten. Your family have moved lunch to half past four and are being very nice about it.',
 o:()=>[go('Train, then race home',{family:5,boss:3},'Cold sprouts, warm welcome. You were asleep by the King’s Speech repeat.'),
  go('Bring the family to the training ground',{family:10,squad:8},'Your nan took a penalty against the first-choice keeper. She scored.'),
  go('Ask for the day off',{family:14,boss:-12,squad:-4},'You got it. You also got the bench on Boxing Day.')]},
{id:'burnout',cat:'home',gap:4,w:()=>P.mood<-.04?5:.8,ok:()=>P.age>=20,h:()=>'You’ve stopped sleeping',
 s:()=>'It starts the night before matches, then it’s every night. You lie there replaying passes from October. You haven’t told anyone.',
 o:()=>[go('See the sports psychologist',{cost:much(300,.01,6000),mood:.12},'It turns out half the squad has the same appointment on different days.'),
  go('Tell a team-mate you trust',{squad:10,mood:.06},'He’d been there himself. You walk round the lake together on Mondays now.'),
  go('Tell nobody and push on',{mood:-.1,then:['breaking',1]},'You’re fine. You’re absolutely fine.')]},
{id:'breaking',cat:'home',chain:1,ok:()=>true,h:()=>'It catches up with you',
 s:()=>'You’re in the tunnel, the music has started, and you can’t get your breath. The physio takes one look and walks you back inside.',
 o:()=>[go('Take a month out and talk about it openly',{mood:.12,boss:4,fans:1.25,strain:-.03},'You gave one honest interview. Strangers still stop you to say thank you.'),
  go('Get help privately',{cost:much(300,.02,1e4),mood:.1},'The club said it was a virus. You got better slowly, then all at once.'),
  go('Go out and play anyway',{mood:-.12,strain:.08},'You got through ninety minutes and remember none of them.')]},
// Club life
{id:'song',cat:'club',w:5,gap:1,ok:()=>isNew(),h:()=>'New signing, stand on the chair',
 s:()=>`It’s your first away trip with ${P.club.n}. Every newcomer sings. The captain is already banging a spoon on the table.`,
 o:()=>[go('Go big: full power ballad',{luck:[.55,{squad:18,mood:.05,r:'Key change and all. They carried you out of the room.'},{squad:8,mood:-.03,r:'You forgot the second verse and were hit by a bread roll. They like you, though.'}]}),
  go('Something short and safe',{squad:7},'Polite applause. You’ll be remembered as the one who picked the national anthem.'),
  go('Refuse',{squad:-14,boss:-3},'The room went quiet. It’s still a bit quiet.')]},
{id:'nightOut',cat:'club',w:2,gap:2,ok:()=>P.age<=23,h:()=>'Thursday night, match on Saturday',
 s:()=>'It’s the left-back’s birthday. “One drink,” he says, in the voice of a man who has never had one drink.',
 o:()=>[go('Stay in',{boss:6,squad:-5,mood:.03},'You were asleep by ten and saw the videos in the morning.'),
  go('Go for an hour, drink water',{squad:7,luck:[.75,{r:'Home by eleven. Nobody could complain, though one coach tried.'},{boss:-7,r:'A photo of you beside somebody else’s champagne reached the manager.'}]}),
  go('Stay until the lights come on',{squad:12,mood:-.05,cost:150,luck:[.45,{mood:.08,r:'You got away with it and scored on Saturday. You’ve learned entirely the wrong lesson.'},{boss:-20,fans:1.1,cost:wk(2),then:['curfew',1],r:`You were filmed at 3am with a traffic cone. ${P.club.n} fined you two weeks’ wages.`}]})]},
{id:'curfew',cat:'club',chain:1,here:1,ok:()=>true,h:()=>'The manager hasn’t forgotten the traffic cone',
 s:()=>'“I had two players for one shirt last season,” the manager says. “One of them was in bed. Give me a reason.”',
 o:()=>[go('Own it and ask for extra sessions',{boss:18,dev:1},'First in, last out, for four months. The cone is now a joke, not a file.'),
  go('Point out that you’ve played well since',{luck:[.45,{boss:10,r:'A long stare, then a nod. You started the next game.'},{boss:-10,r:'You were right, and you were on the bench.'}]}),
  go('Say everyone else was there too',{squad:-18,boss:4},'It was true. Nobody has saved you a seat on the bus since.')]},
{id:'tackle',cat:'club',gap:4,ok:()=>true,h:()=>'A training ground bust-up',
 s:()=>'A senior team-mate goes through the back of you in a five-a-side, then tells you to get up. Everyone has stopped to watch.',
 o:()=>[go('Get up and say nothing',{boss:5,mood:-.03,then:['feud',1]},'You finished the session. It isn’t finished, though.'),
  go('Square up to him',{luck:[.5,{squad:12,r:'It took four people to separate you. By lunch he was buying the coffees.'},{squad:-10,boss:-10,then:['feud',1],r:'It ended with a split lip, two fines and a headline.'}]}),
  go('Talk to him privately afterwards',{squad:9},'His contract is up and he’s frightened. It was never about you.')]},
{id:'feud',cat:'club',chain:1,here:1,ok:()=>true,h:()=>'He still won’t pass to you',
 s:()=>'It’s been a year since the tackle. The analysts have a chart of it now: four passes to you all season, all of them bad.',
 o:()=>[go('Take him for dinner and sort it out',{cost:120,luck:[.7,{squad:16,mood:.05,r:'Three hours and two desserts. He set up your next goal and pointed at you.'},{squad:3,r:'You agreed to disagree, which is still an improvement.'}]}),
  go('Ask the manager to deal with it',{luck:[.5,{boss:4,squad:4,r:'You were made room-mates until it was fixed. It worked, horribly.'},{squad:-12,r:'He called you a grass in front of everyone.'}]}),
  go('Let your football answer',{dev:1,squad:-6},'You played with a point to prove, and nobody to celebrate with.')]},
{id:'captain',cat:'club',w:3,gap:4,ok:()=>P.age>=23&&years()>=2&&role(P.club)==='starter'&&P.rel.boss>=48&&P.captain!==P.club.n,h:()=>'The armband',
 s:()=>`The manager closes the office door. “The captain’s leaving. I want it to be you.” It means speeches, arguments and every bad day being yours.`,
 o:()=>[go('Accept it',{boss:12,squad:6,fans:1.15,f(){P.captain=P.club.n}},`You are captain of ${P.club.n}. Your first speech was eleven words long and it did the job.`),
  go('Accept, but share it with a senior pro',{squad:14,boss:4,f(){P.captain=P.club.n}},'You wear it, he shouts. It works better than anyone expected.'),
  go('Turn it down',{boss:-7,mood:.03},'You lead in other ways. The manager took it well, more or less.')]},
{id:'bonus',cat:'club',w:3,gap:4,ok:()=>P.captain===P.club.n,h:()=>'The squad want you to fight for bonuses',
 s:()=>'The club has quietly cut win bonuses. As captain, you’ve been handed a list of demands and pushed towards the boardroom.',
 o:()=>[go('Argue the case hard',{squad:14,luck:[.5,{cost:-wk(4),r:'You won. Bonuses are back, and the chief executive avoids you in the car park.'},{boss:-12,r:'The board didn’t move, and now it’s in the papers.'}]}),
  go('Ask for the kitchen and kit staff to get a share too',{squad:8,fans:1.2,mood:.05},'The board could hardly refuse once it was public. The cook cried on you.'),
  go('Tell the squad to accept it',{squad:-16,boss:12},'The board were grateful. The dressing room was not.')]},
{id:'bench',cat:'club',w:5,gap:2,ok:()=>P.age>=18&&!last().loan&&last().club===P.club.n&&last().apps<L[P.club.l][2]*.5,h:()=>'You’re not playing enough',
 s:()=>`${last().apps} league games last season. You’ve worn a warm-up bib so often that a fan asked you to sign it.`,
 o:()=>[go('Knock on the manager’s door',{luck:[clamp(P.rel.boss/90,.25,.8),{boss:14,r:'An honest talk, and a clear list of what to fix. You started two of the next three.'},{boss:-10,r:'“When you’re better than him, you’ll play.” That was the whole meeting.'}]}),
  go('Say nothing and outwork everyone',{dev:1,boss:7,mood:-.03},'Nobody mentioned it, but the coaches saw.'),
  go('Give a pointed interview',{fans:1.2,boss:-20,squad:-5},'“I can only play when I’m picked.” The fans agreed. You weren’t picked.')]},
{id:'newBoss',cat:'club',gap:4,ok:()=>years()>=1,h:()=>'The manager has been sacked',
 s:()=>'You found out from a taxi driver. The new one arrives on Monday with a whistle, a laptop and no idea who you are.',
 o:()=>{const reset={f(){P.rel.boss=50}};return[go('Come back from summer in the best shape of your life',{mood:-.02,strain:.03,f(){P.rel.boss=68}},'You won every running test and couldn’t feel your legs until Thursday.'),
  go('Introduce yourself and explain your game',{f(){P.rel.boss=50},luck:[.6,{boss:12,r:'You talked for an hour. You’re “part of the plan”.'},{boss:-8,r:'“I watch videos. I don’t need a tour.”'}]}),
  go('Send the old manager a message first',{mood:.05,...reset},'He rang you back. He said you were the only one who’d been in touch.')]}},
{id:'veteran',cat:'club',once:1,w:3,ok:()=>P.age<=20,h:()=>'An old pro takes an interest',
 s:()=>'He’s 36, he’s played 600 games and his knees click when he laughs. “You’re doing it wrong,” he says. “Stay behind with me on Tuesdays.”',
 o:()=>[go('Stay behind every Tuesday',{dev:2,squad:5,mood:-.02},'Mostly he taught you where to stand. It was worth more than anything in the gym.'),
  go('Ask him about life instead',{mood:.07,squad:8},'Buy a house, ring your mum, never invest in a nightclub. You wrote it all down.'),
  go('Tell him you’ve got your own coach',{squad:-9},'He shrugged and helped somebody else. That lad is flying now.')]},
{id:'mentor',cat:'club',w:2,gap:5,ok:()=>P.age>=28,h:()=>'A 17-year-old who reminds you of you',
 s:()=>'All talent and no sleep. He’s been late twice this week and the manager is about to give up on him.',
 o:()=>[go('Take him under your wing',{squad:9,boss:6,mood:.03,then:['debut',2]},'You drive him in every morning. He controls the music, which is the real sacrifice.'),
  go('Tell him the truth, once, bluntly',{luck:[.5,{squad:6,r:'He was in at seven the next day and every day after.'},{squad:-5,r:'He told everyone you were jealous of him.'}]}),
  go('Stay out of it',{},'He was released in May. You think about it sometimes.')]},
{id:'debut',cat:'club',chain:1,ok:()=>true,h:()=>'Your apprentice makes the big time',
 s:()=>'The lad you used to drive to training has just been picked ahead of a senior international. He wants to know what to do about the nerves.',
 o:()=>[go('Ring him before kick-off',{mood:.1,fans:1.12},'He scored, and named you in the interview. You had something in your eye.'),
  go('Go and watch from the stands',{mood:.08,squad:4,strain:.01},'He found you in the crowd at full time and threw you the shirt.'),
  go('Leave him to have his own moment',{mood:.03},'He played beautifully. Your work there is done.')]},
{id:'penalty',cat:'club',gap:5,ok:()=>P.age>=18&&last().apps>10,h:()=>'You missed the penalty',
 s:()=>'Last minute, a full away end, and it hit the bar. You can still hear the noise it made.',
 o:()=>[go('Face the cameras yourself',{fans:1.15,squad:8,mood:-.03,then:['pen2',1]},'“That one’s on me.” The fans sang your name the next week.'),
  go('Take a hundred a day until it stops hurting',{up:[1,1],mood:-.03,then:['pen2',1]},'The keepers have asked you to stop.'),
  go('Turn your phone off for a week',{mood:.05,fans:.95},'By the time you turned it on, somebody else had done something worse.')]},
{id:'pen2',cat:'club',chain:1,here:1,ok:()=>true,h:()=>'Another penalty, same end',
 s:()=>'Same goal, same goalkeeper, 1-1 with five minutes left. The captain is holding the ball out to anyone who’ll take it.',
 o:()=>[go('Take it',{luck:[.72,{mood:.15,fans:1.2,squad:10,r:'Bottom corner. You ran the full length of the pitch and lost a boot.'},{mood:-.15,squad:-3,r:'Saved. You’ve decided that penalties are for other people.'}]}),
  go('Let somebody else have it',{mood:-.04,squad:2},'He scored. You were happy, and also not.')]},
{id:'redCard',cat:'club',gap:5,ok:()=>true,h:()=>'Sent off after eleven minutes',
 s:()=>'You barely touched him. He rolled over four times. Your team lost 3-0 with ten men and you watched it on a tiny TV by the showers.',
 o:()=>[go('Apologise to the dressing room',{squad:10,boss:4},'You bought breakfast for everyone, staff included. Forgiven by the second sausage.'),
  go('Demand an appeal',{luck:[.4,{mood:.08,fans:1.05,r:'Overturned. You’ve framed the letter.'},{boss:-6,r:'Rejected, with an extra match for wasting everyone’s time.'}]}),
  go('Say what you think of the referee online',{cost:wk(1),fans:1.25,boss:-10},'A hundred thousand likes, one week’s wages and a further ban.')]},
{id:'injection',cat:'club',gap:4,ok:()=>P.age>=20&&last().apps>10,h:()=>'“Can you give me ninety minutes?”',
 s:()=>'It’s the biggest game of the season and your ankle is the size of a grapefruit. The doctor says it’s your decision. The manager is standing right there.',
 o:()=>[go('Take the injection and play',{boss:14,strain:.12,fans:1.1},'You were brilliant for ninety minutes and couldn’t walk for nine days.'),
  go('Offer to come on for the last twenty',{boss:5,strain:.04},'You changed the game from the bench. The doctor didn’t speak to you.'),
  go('Say no',{boss:-9,strain:-.04},'You were right. It was a small fracture. Nobody has said sorry yet.')]},
{id:'physio',cat:'club',gap:5,ok:()=>P.bank>=5000,h:()=>'What the best players eat',
 s:()=>'The club nutritionist has looked at your food diary for a long time. “What,” she asks, “is a ‘cheeky Tuesday’?”',
 o:()=>[go('Hire a private chef',{cost:much(4000,.02,6e4),up:[5,1],mood:.03},'You now know what a lentil is. You feel superb.'),
  go('Follow the club plan',{boss:5,strain:-.02},'Rice, fish, sadness, results.'),
  go('Keep your Tuesdays',{mood:.06,strain:.02},'Some things are sacred.')]},
{id:'oldClub',cat:'club',w:2,gap:4,ok:()=>P.left&&Object.keys(P.left).some(n=>n!==P.club.n),h:()=>{P.ex=Object.keys(P.left).filter(n=>n!==P.club.n).pop();return`Going back to ${P.ex}`},
 s:()=>`Your first match there since you left. ${P.ex} fans have made a banner. From the bus, you can’t tell whether it’s a nice one.`,
 o:()=>[go('Score and refuse to celebrate',{luck:[.5,{fans:1.15,mood:.05,r:`You scored, held your hands up and got a standing ovation from the ${P.ex} end.`},{mood:-.02,r:'You didn’t score, so nobody found out how classy you were going to be.'}]}),
  go('Score and slide in front of them',{luck:[.5,{fans:1.35,squad:10,r:'Knees, badge, both ears cupped. You need a police escort to visit now.'},{fans:1.1,mood:-.07,r:'You blazed one over and they sang about it for an hour.'}]}),
  go('Go and thank the staff who looked after you',{mood:.07},'The tea lady still knew how you take it.')]},
{id:'relegation',cat:'club',w:6,gap:2,ok:()=>last().club===P.club.n&&struggled(),h:()=>'Fans are waiting in the car park',
 s:()=>`It’s been a dreadful season at ${P.club.n}. About forty supporters are standing by your car. One has brought his daughter, who is crying.`,
 o:()=>[go('Walk over and talk to them',{fans:1.15,mood:.02,luck:[.75,{squad:5,r:'You stayed an hour and a half. They clapped you out of the car park.'},{mood:-.06,r:'It was going well until somebody at the back threw a pie.'}]}),
  go('Pay for next season’s away coaches',{cost:much(3000,.02,1e5),fans:1.3},'Forty coaches, no logo, no press release. They found out anyway.'),
  go('Leave by the back gate',{fans:.9,mood:-.05},'You saw the little girl in the mirror.')]},
{id:'parade',cat:'club',w:6,gap:1,ok:()=>last().won.length>0&&last().club===P.club.n,h:()=>'Open-top bus',
 s:()=>`You won the ${last().won[0]}. There are people on lamp posts. Somebody hands you a microphone, which is a mistake.`,
 o:()=>[go('Lead the singing',{squad:12,fans:1.25,luck:[.7,{mood:.06,r:'You lost your voice, one shoe and briefly the trophy.'},{boss:-6,r:'You sang the rude one. The mayor was standing next to you.'}]}),
  go('Bring your family on board',{family:16,partner:has('partner')?10:0,mood:.05},'Your mum waved like royalty for three hours.'),
  go('Slip off to thank the ground staff',{mood:.06,boss:6},'You drank tea in the boot room with the people who’d been there for thirty years.')]},
{id:'country',cat:'club',w:2,gap:4,ok:()=>P.caps>0&&P.age<35,h:()=>'Club against country',
 s:()=>`${esc(P.nat)} want you for a friendly 3,000 miles away. ${P.club.n} would like you to discover a small muscle problem.`,
 o:()=>[go('Report for international duty',{boss:-8,fans:1.12,strain:.05,mood:.05},'You sang the anthem, played an hour and flew home over an ocean.'),
  go('“Discover” the muscle problem',{boss:12,luck:[.7,{r:'Nobody asked. You were very good on Saturday.'},{fans:.88,mood:-.05,r:'You were photographed doing kick-ups in the park.'}]}),
  go('Get both managers on one call',{luck:[.5,{boss:4,mood:.04,r:'Forty-five minutes and no more. Everyone claimed victory.'},{boss:-5,r:'They argued for an hour, mostly about something from 1998.'}]})]},
{id:'testimonial',cat:'club',w:6,once:1,ok:()=>years()>=8,h:()=>`${P.age-P.joined} years at ${P.club.n}`,
 s:()=>'They want to give you a testimonial: old team-mates, a full house and the takings are yours to decide on.',
 o:()=>[go('Give every penny to charity',{fans:1.35,mood:.12},'It paid for a new wing at the children’s ward. Your name is on the door, spelt correctly.'),
  go('Split it with the academy and the staff',{cost:-wk(6),squad:12,boss:6,fans:1.1},'The kit man booked his first holiday in eleven years.'),
  go('Keep it',{cost:-wk(20),fans:.92},'You earned it. A few people said so. A few people didn’t.')]},
// Public life
{id:'letter',cat:'public',once:1,w:2,ok:()=>true,h:()=>'A letter in green crayon',
 s:()=>'Maisie is seven and has just started chemotherapy. She wants to know if you ever get scared before games, and has drawn you with enormous feet.',
 o:()=>[go('Write back properly, and keep writing',{mood:.08,then:['maisie',6]},'You told her yes, every time. She replied within the week.'),
  go('Invite her to a match',{cost:300,mood:.06,fans:1.12,then:['maisie',6]},'She held your hand in the tunnel and told you to stop shaking.'),
  go('Send a signed shirt',{cost:60,fans:1.04},'It arrived the day before her operation.')]},
{id:'maisie',cat:'public',chain:1,ok:()=>true,h:()=>'Another letter, in blue biro',
 s:()=>'Maisie is thirteen now, all clear for four years, and has been picked for her county. She still thinks your feet are enormous.',
 o:()=>[go('Turn up at her match, unannounced',{mood:.14,fans:1.2},'She nutmegged a girl twice her size, then saw you and fell over.'),
  go('Send boots and a very long letter',{cost:200,mood:.1},'She wrote back: “Too small. My feet are enormous too.”')]},
{id:'hospital',cat:'public',gap:6,ok:()=>true,h:()=>'The children’s ward at Christmas',
 s:()=>'The club goes once a year, with cameras. A nurse mentions quietly that the weekends are when nobody comes.',
 o:()=>[go('Go with the club visit',{fans:1.12,mood:.03},'You lost at every video game in the building.'),
  go('Go back on your own, every month',{mood:.09,family:3},'No cameras. One of them calls you “the tall one” and has no idea what you do.'),
  go('Pay for a new playroom',{cost:much(5000,.02,2e5),fans:1.2,mood:.05},'It has a mural of the team. You’re the one with the wonky face.')]},
{id:'critic',cat:'public',gap:4,ok:()=>P.age>=18,h:()=>'A pundit takes you apart on TV',
 s:()=>'“For me? A luxury player.” There are arrows and circles on the screen. Your cousin has already sent it to you, with a laughing face.',
 o:()=>[go('Reply with your statistics',{luck:[.5,{fans:1.35,mood:.05,r:'He apologised on air. The clip follows him everywhere.'},{fans:1.15,mood:-.08,r:'He had more statistics. It went on for days.'}]}),
  go('Ask him what he’d change',{dev:1,boss:4,mood:-.02},'He sent four pages of notes. They were annoyingly good.'),
  go('Pin it inside your locker',{mood:.05},'You read it before every home game.')]},
{id:'abuse',cat:'public',gap:6,ok:()=>P.fame>5000,h:()=>'The messages after a defeat',
 s:()=>'Hundreds of them by midnight. Most are just angry. Some mention where your family lives.',
 o:()=>[go('Report it and speak out',{fans:1.2,mood:.03,luck:[.6,{mood:.04,r:'Two arrests and a lifetime ban. Other players rang to say thank you.'},{mood:-.05,r:'The accounts vanished, and nothing came of it.'}]}),
  go('Hand your accounts to somebody else',{cost:much(400,.01,2e4),mood:.08},'You haven’t read a comment since. The world carried on.'),
  go('Reply to the worst one',{fans:1.3,mood:-.09},'He was fifteen. You both felt terrible.')]},
{id:'social',cat:'public',gap:3,ok:()=>true,h:()=>'The club wants you on camera',
 s:()=>'The media team has an idea. It involves a blindfold, a team-mate and a selection of regional crisps.',
 o:()=>[go('Throw yourself into it',{fans:1.3,squad:4},'Nine million views. Children shout “prawn cocktail” at you in the street.'),
  go('Show the boring side of the job instead',{fans:1.15,mood:.03},'Ice baths, naps and laundry. People loved how dull it was.'),
  go('Say no and rest',{mood:.05,fans:.97},'The right-back did it. He has his own crisp now.')]},
{id:'rumour',cat:'public',gap:4,ok:()=>P.fame>2e4,h:()=>'You’ve been “spotted” at an airport',
 s:()=>`A blurry photo says you’re about to leave ${P.club.n}. It isn’t you. It isn’t even the right airport.`,
 o:()=>[go('Post a photo from your sofa',{fans:1.12,boss:4},'“Unless they’ve moved the airport to my living room.” Matter closed.'),
  go('Say nothing and let it run',{fans:1.25,boss:-10,squad:-4},'Your agent’s phone didn’t stop. Neither did the questions.'),
  go('Send in the lawyers',{cost:much(3000,.01,3e4),mood:.03},'A correction appeared on page 34, next to the crossword.')]},
{id:'brand',cat:'public',gap:3,ok:()=>P.fame>5000,h:()=>'A brand wants your face',
 s:()=>'There are two offers on the table. One is a betting app that pays three times as much. The other is a local bakery.',
 o:()=>[go('Take the betting money',{cost:-wk(12),fans:.93,family:-6,then:['betting',2]},'The advert is on every bus stop. Your uncle has stopped mentioning it.'),
  go('Back the bakery',{cost:-wk(3),fans:1.12},'There’s a sausage roll named after you. It’s your finest achievement.'),
  go('Turn both down',{boss:5,mood:.03},'You trained. It was very peaceful.')]},
{id:'betting',cat:'public',chain:1,ok:()=>true,h:()=>'A man stops you outside the ground',
 s:()=>'He isn’t angry. He lost his house through the app you advertised two years ago, and wanted you to know his name. It’s Peter.',
 o:()=>[go('Give the fee to a support charity',{cost:wk(5),mood:.08,fans:1.25,family:8},'Peter speaks at the club’s schools programme now. You introduce him.'),
  go('Listen, and end the contract',{mood:.03,fans:1.05},'You talked for an hour in the rain. You’ve kept his number.'),
  go('Say you’re sorry and walk on',{mood:-.1},'You think about his face at odd moments.')]},
{id:'boots',cat:'public',gap:6,ok:()=>P.fame>1e5,h:()=>'A boot deal',
 s:()=>'The contract is the size of a phone book. The boots are bright pink and half a size too small.',
 o:()=>[go('Sign for the money',{cost:-wk(15),fans:1.25,strain:.04},'You’re on a billboard. Your toes are not happy.'),
  go('Insist on boots that fit, for less',{cost:-wk(8),fans:1.12,mood:.03},'They made you a pair by hand. You’d play in them for free, but don’t tell them.'),
  go('Stay with the pair you love',{mood:.05},'Black, battered and discontinued. You own nineteen pairs.')]},
{id:'documentary',cat:'public',once:1,ok:()=>P.fame>5e5,h:()=>'A documentary crew wants a year of your life',
 s:()=>'Full access: the car, the kitchen and the treatment room. The director says “authentic” eleven times in one meeting.',
 o:()=>[go('Give them everything',{cost:-wk(20),squad:-8,partner:has('partner')?-8:0,then:['airing',1]},'There’s a man with a microphone in your fridge.'),
  go('Only football, never home',{cost:-wk(8),fans:1.15},'Three calm episodes about pressing. Football people adore it.'),
  go('Turn it down',{mood:.04,boss:5,squad:4},'The striker at your rivals said yes. You’ll enjoy watching that.')]},
{id:'airing',cat:'public',chain:1,ok:()=>true,h:()=>'The documentary comes out tonight',
 s:()=>'You haven’t been allowed to see it. Episode three is called “The Argument” and you can’t think which one they mean.',
 o:()=>[go('Host a screening for the whole squad',{squad:10,luck:[.6,{fans:1.7,mood:.06,r:'It’s warm and funny, and it’s number one in 40 countries.'},{fans:1.4,squad:-14,r:'They used the clip of you doing impressions of everyone. In front of everyone.'}]}),
  go('Watch it alone behind a cushion',{luck:[.6,{fans:1.6,mood:.04,r:'You come across well. You’d quite like to thank whoever edited it.'},{fans:1.4,mood:-.08,r:'They made you the villain. Your nan has written to the broadcaster.'}]})]},
{id:'cause',cat:'public',once:1,ok:()=>P.fame>3e4&&P.age>=20,h:()=>'The food bank by the ground',
 s:()=>'The queue on match day goes past the players’ entrance. A boy in your shirt was in it last week, and looked at the floor when he saw you.',
 o:()=>[go('Start a public campaign',{fans:1.35,mood:.06,boss:-4,luck:[.55,{tag:'campaign',mood:.06,r:'Government ministers were asked about it for a month, then changed the policy.'},{r:'A politician told you to stick to football. You did not stick to football.'}]}),
  go('Fund it quietly for five years',{cost:much(1e4,.04,3e5),mood:.1},'Only the woman who runs it knows. She hugs you like a wrestler.'),
  go('Volunteer on Thursdays',{mood:.07,family:5,fans:1.05},'You’re in charge of tins. You take it very seriously.')]},
{id:'community',cat:'public',gap:5,ok:()=>true,h:()=>'Your old Sunday league side is folding',
 s:()=>'There are no nets, no kit and one volunteer, who is 81. It’s the pitch where you scored your first ever goal, off your face.',
 o:()=>[go('Pay for ten years of pitch fees',{cost:much(400,.03,3e4),mood:.08,fans:1.1},'They’ve named the changing hut after you. It has no roof.'),
  go('Turn up and coach the under-9s',{mood:.06,family:6,strain:.02},'They lost 11-0 and had the best day of their lives.'),
  go('Share their appeal online',{fans:1.04,luck:[.6,{mood:.05,r:'It raised three times the target. The 81-year-old has retired, finally.'},{r:'It raised £40 and a lot of thumbs up.'}]})]},
{id:'game',cat:'public',once:1,ok:()=>P.fame>1e6,h:()=>'You’re on the cover of the video game',
 s:()=>'They scanned your face with 90 cameras. The launch is next week and they’ve rated your weakest attribute lower than your team-mates’ dogs.',
 o:()=>[go('Launch it with a live match against fans',{cost:-wk(10),fans:1.4,mood:.03},'You lost 6-0 to a nine-year-old, playing as yourself.'),
  go('Argue about your rating, loudly',{cost:-wk(8),fans:1.55,squad:4},'They raised it by one. You’ve printed the email.'),
  go('Give the fee to youth clubs',{fans:1.3,mood:.08},'Two hundred clubs got new goals. You’re still slow in the game.')]},
{id:'mural',cat:'public',once:1,w:2,ok:()=>P.fame>2e5&&years()>=3,h:()=>'There’s a mural of you on the chip shop',
 s:()=>'It’s four storeys high. The likeness is excellent, except for the eyes, which appear to be following a bee.',
 o:()=>[go('Go and pose in front of it',{fans:1.25,mood:.05},'You did the eyes. It became the most-shared photo of the season.'),
  go('Buy everyone in the queue their tea',{cost:400,fans:1.2,mood:.07},'Two hundred portions of chips. The owner wept into the vinegar.'),
  go('Admire it from the car',{mood:.04},'You drive that way home now, just to check.')]},
{id:'charity',cat:'public',once:1,ok:()=>P.bank>=1e5,h:()=>'Starting something that lasts',
 s:()=>'Your agent suggests a foundation “for the brand”. You keep thinking about the lads from your old team who never got a second chance.',
 o:()=>[go('Build a proper foundation with full-time staff',{cost:much(8e4,.08,2e6),tag:'charity',fans:1.25,mood:.08,then:['foundation',3]},'It has a small office, four staff and a kettle that trips the lights.'),
  go('Give money to people who already do it well',{cost:much(3e4,.03,5e5),mood:.08,fans:1.08},'No name on the door. More got done.'),
  go('Leave it until you’ve retired',{},'It’s on the list.')]},
{id:'foundation',cat:'public',chain:1,ok:()=>has('charity'),h:()=>'Your foundation is running out of road',
 s:()=>'It’s helped 600 young people in three years. It also has eight weeks of money left, and the director hasn’t slept.',
 o:()=>[go('Fill the gap yourself',{cost:much(5e4,.06,1e6),mood:.08,family:4},'Every job saved. One of the first group is now on the staff.'),
  go('Host a charity match',{cost:much(5000,.01,2e4),squad:8,luck:[.75,{fans:1.35,mood:.1,r:'40,000 people turned up, and a comedian saved your penalty.'},{fans:1.1,mood:-.03,r:'It rained sideways. You raised enough for a year, just.'}]}),
  go('Merge it with a bigger charity',{untag:'charity',mood:.02},'Your name came off the door and the work carried on.')]},
// Money
{id:'home',cat:'money',gap:4,ok:()=>P.bank>=6e4,h:()=>has('house')||has('mansion')?'Thinking about another move':'Buying a place',
 s:()=>has('house')||has('mansion')?'The estate agent has your number and uses it often. “Just have a look,” she says. “No pressure at all.”':'You’ve viewed nine. One had a bath in the kitchen. One had a peacock.',
 o:()=>[go('A sensible family house',{cost:much(6e4,.35,45e4),tag:'house',mood:.06,family:6,partner:has('partner')?8:0},'There’s a garden, a decent kitchen and a neighbour who supports your rivals.'),
  ...(P.bank>=2e6?[go('A mansion with a gym and a cinema',{cost:much(15e5,.3,8e6),tag:'mansion',fans:1.12,mood:.08},'You got lost on the way to the bathroom, twice.')]:[]),
  go('Stay where you are',{},'You unsubscribed from the emails.')]},
{id:'burglary',cat:'money',once:1,ok:()=>(has('house')||has('mansion'))&&P.fame>5e4,h:()=>'Burgled during an away game',
 s:()=>'They knew you’d be playing because everyone knew you’d be playing. They took the medals. They left the telly.',
 o:()=>[go('Install serious security',{cost:much(15e3,.02,2e5),family:8,partner:has('partner')?8:0},'There are more cameras than at the ground. Everyone sleeps again.'),
  go('Appeal publicly for the medals',{fans:1.2,luck:[.45,{mood:.1,r:'They came back in a carrier bag on the doorstep, with a note saying sorry.'},{mood:-.05,r:'Hundreds of calls, no medals. The club offered replicas.'}]}),
  go('Tell everyone it’s only stuff',{mood:-.06,partner:has('partner')?-8:0},'You check the locks four times a night.')]},
{id:'cars',cat:'money',gap:4,ok:()=>P.bank>=8000,h:()=>'The players’ car park',
 s:()=>'You park between a gold 4x4 and something that looks like a spaceship. Yours has a dent and a tape player.',
 o:()=>[go('Something safe and quiet',{cost:much(8000,.06,4e4),tag:'car',mood:.03,boss:3},'Seven airbags. The manager nodded at it.'),
  ...(P.bank>=25e4?[go('A supercar',{cost:much(15e4,.05,4e5),tag:'supercar',fans:1.15,mood:.06,boss:-5,luck:[.75,{squad:4,r:'It’s absurd, and you love it.'},{cost:much(1e4,.01,4e4),r:'You grounded it on a speed bump at the training ground. There’s video.'}]})]:[]),
  go('Keep the old one and own the joke',{squad:8,fans:1.05},'The squad had it cleaned for your birthday. It broke down that evening.')]},
{id:'holiday',cat:'money',gap:3,ok:()=>P.bank>=2500,h:()=>'Three weeks off',
 s:()=>'The season is over. Your body wants a sunbed, the lads want Ibiza and the fitness coach has given you a “light” 14-page programme.',
 o:()=>[go('A quiet cottage by the sea',{cost:much(1000,.01,8000),mood:.08,family:6,partner:has('partner')?6:0},'You read an entire book, and tell people about it.'),
  go('The big trip with the squad',{cost:much(2000,.02,5e4),squad:14,fans:1.08,strain:.03},'What happened on the boat is covered by a verbal agreement.'),
  go('Do all 14 pages',{dev:1,boss:6,mood:-.05},'You came back leaner than everyone and slightly boring.')]},
{id:'restaurant',cat:'money',once:1,ok:()=>P.bank>=6e4,h:()=>'A friend pitches a restaurant',
 s:()=>'“Football, but tapas.” The spreadsheet has a tab called “vibes”. He is, to be fair, a very good cook.',
 o:()=>[go('Put real money in',{cost:much(4e4,.1,5e5),tag:'business',mood:.02,then:[Math.random()<.5?'bizGood':'bizBad',2]},'There’s a dish named after you. It’s mostly potato.'),
  go('Invest, but bring in an experienced manager',{cost:much(5e4,.12,6e5),tag:'business',then:[Math.random()<.75?'bizGood':'bizBad',2]},'She deleted the “vibes” tab on her first morning.'),
  go('Eat there, don’t invest',{cost:80,mood:.03},'He understood. You still get the good table.')]},
{id:'bizGood',cat:'money',chain:1,ok:()=>has('business'),h:()=>'The restaurant is full until spring',
 s:()=>'A critic called it “irritatingly brilliant”. A chain wants to buy it, and your friend wants to open four more.',
 o:()=>[go('Sell up',{cost:-much(9e4,.2,15e5),untag:'business',mood:.05},'You doubled your money. Your friend bought a boat and gets seasick.'),
  go('Open a second one',{cost:much(3e4,.05,4e5),luck:[.6,{tag:'business',mood:.06,r:'Even busier than the first. The income now arrives every season.'},{mood:-.05,r:'It was the wrong street, and it shut by autumn. The first is still packed.'}]}),
  go('Keep it just as it is',{mood:.05,family:3},'It brings in a steady income every season, and Tuesday’s staff meal is the best night of the week.')]},
{id:'bizBad',cat:'money',chain:1,ok:()=>has('business'),h:()=>'The restaurant hasn’t paid its suppliers',
 s:()=>'Your friend has been hiding the letters in the wine fridge. Eleven people work there.',
 o:()=>[go('Pay the debts and close it properly',{cost:much(3e4,.05,3e5),untag:'business',mood:.03},'Everyone was paid. You’re still friends, just about.'),
  go('One last push to save it',{cost:much(4e4,.07,4e5),luck:[.4,{mood:.1,r:'New menu, new sign, and a queue. You can’t believe it either.'},{untag:'business',mood:-.09,r:'It closed in February. You own nine paella pans.'}]}),
  go('Walk away',{untag:'business',fans:.88,mood:-.08},'The staff told a newspaper. You’d have been angry too.')]},
{id:'rental',cat:'money',gap:4,ok:()=>P.bank>=5e5,h:()=>'Making your money work',
 s:()=>'The club brings in a former player who earned millions and drives a taxi. The room is very quiet. “Nobody tells you it stops,” he says.',
 o:()=>[go('Buy a flat and rent it out',{cost:25e4,tag:'rental',mood:.03},'Your first tenants are two students and an undeclared cat. It pays rent every season.'),
  go('Hire an independent adviser',{cost:much(5000,.005,3e4),tag:'adviser',mood:.03},'She’s expensive and boring, and says no a lot. She’s perfect.'),
  go('Plan to worry about it later',{mood:.02},'He shook your hand on the way out, a bit longer than normal.')]},
{id:'scheme',cat:'money',once:1,ok:()=>P.bank>=3e5,h:()=>'A tax plan that sounds too good',
 s:()=>'The man has a very nice watch. Half the squad has already signed. Something to do with film production in Luxembourg.',
 o:()=>[go('Sign up with the rest',{cost:-much(6e4,.1,1e6),squad:5,then:['taxman',3]},'The refund arrived in a week. It’s probably fine.'),
  go('Have somebody independent read it',{cost:2000,mood:.03},'“Do not sign this,” she wrote, in bold, twice.'),
  go('Warn the whole dressing room',{luck:[has('adviser')?.8:.5,{squad:14,r:'Three of them pulled out in time. One named his boat after you.'},{squad:-7,r:'They called you “the accountant” for months.'}]})]},
{id:'taxman',cat:'money',chain:1,ok:()=>true,h:()=>'A brown envelope from the tax office',
 s:()=>'There was no film. There was barely a Luxembourg. They’d like it all back, with interest, and the man with the watch has a new number.',
 o:()=>[go('Pay in full at once',{cost:Math.min(much(4e4,.18,16e5),Math.max(500,Math.floor(P.bank))),mood:-.03},'It hurt, and then it was over.'),
  go('Fight it in court',{luck:[.3,{cost:3e4,mood:.08,r:'The judge agreed that you’d been misled. You only paid the lawyers.'},{cost:much(6e4,.26,24e5),fans:.9,mood:-.1,r:'You lost and paid the bill, the costs and a penalty, all on the front page.'}]})]},
{id:'agent',cat:'money',once:1,ok:()=>P.age>=20&&P.fame>1e4,h:()=>'A super-agent buys you lunch',
 s:()=>'He has three phones and knows your wage to the pound. Your own agent has been with you since you were fifteen and still sends birthday cards.',
 o:()=>[go('Stay loyal',{mood:.05,family:6},'You told your agent about the lunch. She already knew. She sent a card.'),
  go('Switch',{cost:-wk(4),family:-6,luck:[.5,{f(){P.wage=Math.round(P.wage*1.15/50)*50},r:'Within a month he’d got you a 15% pay rise.'},{mood:-.07,r:'You’ve spoken to him twice since. Both times he called you Josh.'}]}),
  go('Use the offer to get better terms from your own',{cost:-wk(2),mood:-.02},'She agreed, and it was slightly awkward at her daughter’s christening.')]},
{id:'broke',cat:'money',w:9,gap:2,ok:()=>P.bank<0,h:()=>'Your card has been declined',
 s:()=>'At a petrol station, with a queue. You’ve spent money you haven’t got, and the bank would like a word.',
 o:()=>[go('Sell what you don’t need',{f(){P.bank=Math.max(P.bank,0)+wk(2)},mood:-.04},'Watches, trainers and a jet ski you’d forgotten about. You’re back above water.'),
  go('Ask your family for help',{f(){P.bank=Math.max(P.bank,0)},family:-10},'They didn’t hesitate. That made it worse.'),
  go('Do a shopping centre opening',{f(){P.bank=Math.max(P.bank,0)+wk(1)},fans:.96,squad:-2},'You cut a ribbon outside a vape shop. The squad has the photo.')]},
// Later years
{id:'body',cat:'club',w:4,gap:4,ok:()=>P.age>=32,h:()=>'Your body is sending messages',
 s:()=>'You used to roll out of bed and sprint. Now you come downstairs sideways. The sports scientist shows you a graph and you both look at it for a while.',
 o:()=>[go('Yoga, ice and nine hours’ sleep',{up:[5,1],strain:-.05,mood:.02},'You’re the bendiest you’ve ever been. The young lads have started copying you.'),
  go('Play cleverer, not faster',{up:[2,1],boss:4},'You run less and see more. A coach called it “jazz”.'),
  go('Train like you’re 21',{up:[0,2],strain:.12},'You won the sprint. You also needed help with your socks.')]},
{id:'badges',cat:'club',w:2,gap:3,ok:()=>P.age>=28&&!has('badges'),h:()=>'Somebody asks what comes next',
 s:()=>'It’s the physio, then a taxi driver, then yourself at 2am. You’ve never written a CV.',
 o:()=>[go('Start your coaching badges',{cost:2500,tag:'badges',boss:6,then:['coach2',2]},'Session one: eleven cones and a flip chart. You came home buzzing.'),
  go('Try television punditry',{cost:-wk(2),tag:'pundit',fans:1.2,squad:-5},'You were honest about a friend’s defending. He’s seen it.'),
  go('Refuse to think about it',{mood:.03},'You’ve got years left. Probably.')]},
{id:'coach2',cat:'club',chain:1,ok:()=>has('badges'),h:()=>'The under-15s need a coach',
 s:()=>'It’s for your next badge: ten weeks with a team that hasn’t won since August and a goalkeeper who’s afraid of the ball.',
 o:()=>[go('Take them, and take it seriously',{tag:'badge2',mood:.07,boss:6,strain:.02},'They won one, 1-0. You celebrated like it was a cup final. You might be good at this.'),
  go('Shadow the first-team manager instead',{tag:'badge2',boss:12,squad:-5},'You’ve seen how selection really works. You’ll never complain about being dropped again.'),
  go('Drop out of the course',{mood:.02},'The flip chart is in the garage.')]},
{id:'goodbye',cat:'home',w:3,gap:3,ok:()=>P.age>=34,h:()=>'How many more?',
 s:()=>`You catch yourself counting: grounds you won’t play at again, team-mates born after your debut. ${has('partner')?`${P.partner} asks if you’ve decided.`:'Your mum asks if you’ve decided.'}`,
 o:()=>[go('Take it one season at a time',{mood:.05,family:3},'You stopped counting and started looking up during warm-ups.'),
  go('Tell everyone this could be the last lap',{fans:1.25,mood:.06,squad:6},'Even away fans clapped you off. You didn’t expect to mind so much.'),
  go('Tell no one and train harder',{dev:1,strain:.05,partner:has('partner')?-6:0},'Not yet. Not quite yet.')]},
{id:'blazer',cat:'club',once:1,w:4,ok:()=>P.age>=33&&years()>=6&&P.fame>1e5,h:()=>`${P.club.n} want you for life`,
 s:()=>'The chairman offers you an ambassador’s job for when you stop playing. There’s a blazer. It’s a lot of blazer.',
 o:()=>[go('Accept the blazer',{tag:'ambassador',family:6,mood:.06,boss:5},'It fits perfectly. You are somehow both honoured and 70 years old.'),
  go('Ask for a role in the academy instead',{tag:'badges',mood:.06,squad:4},'He looked relieved. The academy has needed somebody for years.'),
  go('Keep your options open',{},'He left the blazer on the chair, just in case.')]}
];
function life(){
 const out=[],due=P.due.filter(d=>d.age<=P.age);P.due=P.due.filter(d=>d.age>P.age);
 due.forEach(d=>{const e=EV.find(x=>x.id===d.id);if(e.here&&d.club!==P.club.n||!e.ok())return;
  if(out.length<2)out.push(e);else P.due.push({...d,age:P.age+1})});
 while(out.length<2){
  // The second scenario comes from a different part of life where possible
  const open=EV.filter(e=>!e.chain&&!out.includes(e)&&(P.seen[e.id]===undefined||!e.once&&P.age-P.seen[e.id]>=(e.gap||5))&&e.ok());
  const other=open.filter(e=>!out.some(x=>x.cat===e.cat)),pool=other.length?other:open;if(!pool.length)break;
  const wt=pool.map(e=>typeof e.w==='function'?e.w():e.w||1);let r=Math.random()*wt.reduce((a,b)=>a+b,0),i=0;
  while(i<pool.length-1&&(r-=wt[i])>0)i++;out.push(pool[i])}
 out.forEach(e=>{P.seen[e.id]=P.age;if(e.pre)e.pre();const h=e.h(),s=e.s(),age=P.age;
  D.push({life:1,id:e.id,cat:CAT[e.cat],h,s,o:e.o().map(o=>({t:o.t,d:hint(o),cost:Math.max(0,o.cost||0),f(){const r=[];apply(o,r);
   const x={age,h,c:o.t,r:r.join(' ')};P.news.push(x);P.diary.push(x)}}))})})}
// Life choices you can't afford, counting what you've already picked this summer
const blocked=(i,j)=>{const d=D[i],c=d.o[j].cost;if(!d.life||!c)return false;
 return c>Math.max(500,P.bank-D.reduce((t,x,k)=>t+(k!==i&&pick[k]!==undefined?x.o[pick[k]].cost||0:0),0))};
// How home, team-mates and manager carry over into the season
const homeForm=()=>((P.rel.squad-50)*.0015+((has('partner')?(P.rel.partner+P.rel.family)/2:P.rel.family)-55)*.0015);
const relBars=()=>[['Manager',P.rel.boss],['Team-mates',P.rel.squad],['Family',P.rel.family],...(has('partner')?[[P.partner,P.rel.partner]]:[])]
 .map(([n,v])=>`<div class="bar"><span>${n}</span><i><b style="width:${Math.round(v)}%;background:${tone(v)}"></b></i>${Math.round(v)}</div>`).join('');
const kidsLine=()=>P.kids.map(k=>`${k.n} (${P.age-k.b||'newborn'})`).join(', ');
function afterwards(){const n=esc(P.name);
 return has('badge2')?`${n} finished the coaching badges and took a first job in the dugout.`:has('badges')?`${n} is working with young players and learning how to coach.`:has('ambassador')?`${n} became a club ambassador, blazer and all.`
 :has('pundit')?`${n} moved to the television studio and is honest about everyone’s defending.`:has('charity')?`${n} now runs the foundation full time.`:has('business')?`${n} can be found most evenings at the restaurant.`
 :P.kids.length?`${n} is on the school run most mornings, and has never been happier.`:`${n} has no plans yet, apart from a very long lie-in.`}
function legacy(){const h=P.hist,sum=k=>h.reduce((t,x)=>t+x[k],0),clubs=[...new Set(h.map(x=>x.club))],apps={};h.forEach(x=>apps[x.club]=(apps[x.club]||0)+x.apps);
 const fav=clubs.sort((a,b)=>apps[b]-apps[a])[0],best=[...h].sort((a,b)=>b.rating-a.rating)[0],peak=Math.max(...h.map(x=>x.v)),score=sum('goals')+sum('ast')+P.caps*3+P.trophies.length*40+P.awards.length*30+P.nt.length*150+sum('apps')/3;
 const n=x=>P.life.filter(y=>y===x).length,kids=n('child');
 return `<div class="card legacy"><h2>${score>900?'An all-time great bows out':score>450?'A fine career comes to an end':'The boots are hung up'}</h2>
 <p>${esc(P.name)} retires at ${P.age} after ${h.length} seasons with ${clubs.length} club(s): ${sum('apps')} league appearances, ${sum('goals')} goals and ${sum('ast')} assists.</p>
 <p>${fav} will remember you most, with ${apps[fav]} appearances. Your finest season came at ${best.age} with ${best.club}: ${best.goals} goals, ${best.ast} assists and a ${best.rating.toFixed(1)} rating. Your value peaked at ${money(peak)}.</p>
 <p>${P.caps?`You won ${P.caps} caps for ${esc(P.nat)}${P.nt.length?' and brought home silverware':''}.`:`An international call-up for ${esc(P.nat)} never came.`} You collected ${P.trophies.length} club trophies and ${P.awards.length} individual awards.</p>
 <p>Away from the pitch: ${n('married')?'married to '+P.partner:n('partner')?'with '+P.partner:'single'}, ${kids} ${kids==1?'child':'children'}, ${n('house')+n('mansion')} home(s), ${n('car')+n('supercar')} car(s), ${money(Math.max(0,P.bank))} in the bank and ${P.fame.toLocaleString()} followers.</p>
 <p>${afterwards()}</p>
 <button class="go" onclick="newCareer()">Start a new career</button></div>`}
function choose(i,j){pick[i]=j;save();render()}
function next(){P.news=[];P.was=[...P.a];
 // Life choices come first, because they happened at the club you were at before any transfer
 const run=x=>D.forEach((d,i)=>{if(!!d.life===x)d.o[pick[i]].f()});run(true);run(false);if(!P.wage)P.wage=wageFor(P.club);D=[];
 if(P.hist.length&&(P.age>=40||(P.age>=34&&ovr()<50)))return retire();
 season();scrollTo(0,0)}
function retire(){P.done=true;D=[];pick=[];keep();render()}

// ---------- Screen ----------
// Bars and ratings share one colour scale; the number is always shown next to it
const tone=v=>v<50?'#e4572e':v<65?'#f2a413':v<80?'#2f9e4f':'#1d6fe0';
const TINT={'Home life':'home','Club life':'club','Public life':'public','Money':'money'};
const tint=d=>d.life?TINT[d.cat]:d.h.startsWith('Injury')?'injury':'move';
const kit=n=>{const k=CLUBS.find(c=>c.n===n).k;return`--kit:${HEX[k[0]]};--trim:${HEX[k[1]]};--on:${'wyso'.includes(k[0])?'#10241b':'#fff'}`};
const nth=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const stat=(n,v,c='')=>`<div class="stat ${c}"><div class="big">${v}</div><small>${n}</small></div>`;
const span=y=>`${y}/${String((y+1)%100).padStart(2,'0')}`;

function render(){
 const h=P.hist,last=h[h.length-1];
 let act='';
 document.documentElement.style.cssText=P.club?kit(P.club.n):'';fillStand(P.club?P.club.k:'');
 if(P.done)act=legacy();
 else act=D.map((d,i)=>`<div class="card pick ${tint(d)}">${d.life?`<small class="cat">${d.cat}</small>`:''}<h3>${d.h}</h3>${d.s?`<p>${d.s}</p>`:''}${d.o.map((o,j)=>`<button class="${pick[i]===j?'on':''}" aria-pressed="${pick[i]===j}" ${blocked(i,j)?'disabled':''} onclick="choose(${i},${j})">${o.t}<br><small>${o.d}${blocked(i,j)?'. You can’t afford this':''}</small></button>`).join('')}</div>`).join('');
 const ready=D.every((_,i)=>pick[i]!==undefined);
 $('app').innerHTML=`<div class="banner" style="${P.club?kit(P.club.n):''}">${P.club?badge(P.club.n):''}<div><h1>${esc(P.name)}</h1><p>${esc(P.nat)}, ${P.pos}, age ${P.age}<br>${P.club?P.club.n+', '+L[P.club.l][0]+(P.captain===P.club.n?', captain':''):'No club yet'}</p></div><div class="ovr"><b>${ovr()}</b><small>Overall</small></div></div>
 <div class="tiles">${stat('Market value',money(value()),'blue')}${stat('Followers',P.fame.toLocaleString(),'pink')}${stat('Wage per week',money(P.wage),'orange')}${stat('Bank',money(P.bank),'gold')}${stat('Caps',P.caps,'purple')}</div>
 ${last?`<div class="card recap"><h3>${badge(last.club)}Last season: ${nth(last.place)} with ${last.club}</h3><p>${last.apps} apps, ${last.goals} goals, ${last.ast} assists, ${last.rating.toFixed(1)} rating, ${money(last.bonus)} bonuses</p>${P.log?`<p>${esc(P.log)}</p>`:''}<button onclick="report()">Open season report</button></div>`:''}
 ${P.news.length&&!P.done?`<div class="card news"><h3>Off the pitch</h3>${P.news.map(x=>`<p><b>${x.h}</b><br><small>${x.c}</small><br>${x.r}</p>`).join('')}</div>`:''}<div class="grid"><div>${act}${!P.done?`<button class="go" ${ready?'':'disabled'} onclick="next()">Confirm and play season ${span(P.year)}</button>`:''}${!P.done&&P.age>=30?'<button class="quit" onclick="retire()">Retire now</button>':''}</div>
 <div><div class="card dev"><h3>Player development</h3><p><small>${devReport()}</small></p>${A.map((n,i)=>{const c=P.dev?P.a[i]-P.dev.from[i]:0;return`<div class="bar"><span>${n}</span><i><b style="width:${P.a[i]}%;background:${tone(P.a[i])}"></b></i>${P.a[i]}<span class="${c>0?'up':'down'}">${c?(c>0?'+':'−')+Math.abs(c):''}</span></div>`}).join('')}</div>
 ${h.length?`<div class="card rel"><h3>Relationships</h3>${relBars()}<small>Your manager’s trust affects how often you play. The rest affect your form, and form drives your development.</small>${P.kids.length?`<p>Children: ${kidsLine()}</p>`:''}</div>`:''}
 ${P.ledger&&h.length?`<div class="card cash"><h3>Last season’s finances</h3><dl>${P.ledger.map(([k,v])=>`<div><dt>${k}</dt><dd class="${v>0?'up':v<0?'down':''}">${money(v)}</dd></div>`).join('')}</dl></div>`:''}</div></div>
 ${P.done?summary():P.trophies.length?`<div class="card cups"><h3>Trophy cabinet</h3>${tally(P.trophies)}</div>`:''}
 ${P.done&&P.diary.length?`<div class="card news"><h3>Life story</h3>${P.diary.map(x=>`<p><b>Age ${x.age}: ${x.h}</b><br><small>${x.c}</small><br>${x.r}</p>`).join('')}</div>`:''}
 ${P.moves?`<div class="card moves"><h3>Transfer history</h3>${P.moves.join('<br>')}</div>`:''}
 ${h.length?`<div class="card hist"><h3>Career history</h3><div class="scroll"><table><tr><th>Age<th>Club<th>League<th>Pos<th>Apps<th>G<th>A<th>OVR<th>Value</tr>${[...h].reverse().map(s=>`<tr><td>${s.age}<td>${badge(s.club)}${s.club}${s.loan?' (loan)':''}<td>${s.lg}<td>${s.place}<td>${s.apps}<td>${s.goals}<td>${s.ast}<td><span class="dot" style="background:${tone(s.o)}"></span>${s.o}<td>${money(s.v)}</tr>`).join('')}</table></div></div>`:''}`}

// Season report: opens by itself after every season, and again from the "Last season" card
function report(){
 const h=P.hist,s=h[h.length-1],was=h[h.length-2],box=$('report');
 const vs=(k,dp=0)=>{if(!was)return'';const d=+(s[k]-was[k]).toFixed(dp);return`<em>${d?(d>0?'+':'−')+Math.abs(d).toFixed(dp)+' on last year':'Same as last year'}</em>`};
 let t=0;const tile=(n,v,c,k,dp)=>`<div class="stat ${c}" style="--i:${t++}"><div class="big">${v}</div><small>${n}</small>${vs(k,dp)}</div>`;
 const up=s.to-s.from,big=s.won.length||s.notes.some(n=>/^Award|promoted|won the/.test(n));
 const kind=n=>/^You won|won the/.test(n)?'won':/^Award/.test(n)?'award':/promoted/.test(n)?'good':/relegated|hurting/.test(n)?'bad':'';
 const li=L.findIndex(l=>l[0]===s.lg),games=L[li][2],sum=k=>h.reduce((t,x)=>t+x[k],0),inv=s.goals+s.ast;
 // What each league place earns, matching the rules in season()
 const zone=p=>TOP.includes(li)&&p<=4?'eu':li in UP&&p<=2?'pro':(li in DOWN||li==4)&&p>s.teams-3?'rel':'';
 const zones=[['eu','Champions League'],['pro','Promotion'],['rel','Relegation']].filter(([z])=>zone(1)===z||zone(s.teams)===z);
 const row=(k,v,c='')=>`<div><dt>${k}</dt><dd class="${c}">${v}</dd></div>`,way=d=>d>0?'up':d<0?'down':'';
 box.style.cssText=kit(s.club);
 box.innerHTML=`<header>${badge(s.club)}<div><small>Season ${span(s.year)}, age ${s.age}${s.loan?', on loan':''}</small><h2 id="rt">${s.club} finished ${nth(s.place)}</h2><small>${s.lg}, ${s.teams} teams</small></div></header>
 <div class="tiles">${tile('Apps',s.apps,'blue','apps')}${tile(s.goals==1?'Goal':'Goals',s.goals,'pink','goals')}${tile(s.ast==1?'Assist':'Assists',s.ast,'orange','ast')}${tile('Average rating',s.rating.toFixed(1),'purple','rating',1)}</div>
 ${s.notes.length?`<ul>${s.notes.map(n=>`<li class="${kind(n)}">${esc(n)}</li>`).join('')}</ul>`:''}
 <section><h3>League finish</h3><div class="ladder" role="img" aria-label="${nth(s.place)} of ${s.teams}">${Array.from({length:s.teams},(_,i)=>i+1===s.place?`<i class="me">${s.place}</i>`:`<i class="${zone(i+1)}"></i>`).join('')}</div>
 ${zones.length?`<p class="key">${zones.map(([z,n])=>`<span><i class="${z}"></i>${n}</span>`).join('')}</p>`:''}</section>
 <section><h3>Overall ${up?`${up>0?'up':'down'} ${Math.abs(up)}, from ${s.from} to ${s.to}`:`unchanged at ${s.to}`}</h3><div class="attrs">${A.map((n,i)=>{const d=P.a[i]-P.dev.from[i];return`<div class="${d>0?'inc':d<0?'dec':''}">${n}<b>${P.a[i]}</b><span>${d?(d>0?'+':'−')+Math.abs(d):'No change'}</span></div>`}).join('')}</div></section>
 <dl>${row('League games played',`${s.apps} of ${games}`)}${row('Goal or assist',inv?`Every ${(s.apps/inv).toFixed(1)} games`:'None')}${s.caps?row('For '+esc(P.nat),`${s.caps} cap${s.caps>1?'s':''}, ${s.ng} goal${s.ng==1?'':'s'}`):''}${s.worth?row('Market value',`${money(s.v)} to ${money(s.worth)}`,way(s.worth-s.v)):''}${row('Bonuses',money(s.bonus))}${row(s.saved<0?'Overspent':'Saved',money(Math.abs(s.saved)),way(s.saved))}${row('Career so far',`${sum('apps')} apps, ${sum('goals')} goals, ${sum('ast')} assists`)}</dl>
 <form method="dialog"><button class="go" autofocus>Continue to the summer</button></form>${big?`<div class="confetti" aria-hidden="true">${Array.from({length:36},(_,i)=>`<i style="left:${(i*37)%100}%;--d:${(i*7%12)/10}s;--r:${i*47%360}deg;background:${['var(--kit)','var(--trim)','#ffc53d','#e0307a','#1d6fe0'][i%5]}"></i>`).join('')}</div>`:''}`;
 if(!box.open)box.showModal();box.scrollTop=0}
$('report').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.close()});

// ---------- Saving ----------
// The career is saved in this browser. What gets saved is the state just before a summer's choices are
// dealt, plus a seed, because choices hold functions and dealing them uses up storylines. Dealing again
// from the same state and seed brings back the same choices.
// Clubs are saved by their index in CLUBS, with league levels, because promotion and relegation move them.
const SAVE='football-career-2';
let KEPT='';
function keep(){KEPT=JSON.stringify({...P,club:CLUBS.indexOf(P.club),parent:P.parent?CLUBS.indexOf(P.parent):-1,levels:CLUBS.map(c=>c.l)});save()}
function save(){try{localStorage.setItem(SAVE,`{"p":${KEPT},"pick":${JSON.stringify(pick)}}`)}catch{}}
function seeded(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function deal(){pick=[];keep();const real=Math.random;Math.random=seeded(P.seed);
 try{P.hist.length?decide(P.hurt):firstClub()}finally{Math.random=real}}
function load(){try{
 const s=JSON.parse(localStorage.getItem(SAVE)),{levels,...p}=s.p;if(levels.length!==CLUBS.length)return false;
 CLUBS.forEach((c,i)=>c.l=levels[i]);P={...p,club:CLUBS[p.club]||null,parent:CLUBS[p.parent]||null};
 if(P.done){D=[];pick=[];keep()}else{deal();pick=s.pick.map(x=>x===null?undefined:x);save()}
 render();return true}catch{return false}}
function newCareer(){if(P&&!P.done&&P.hist.length&&!confirm(`Start again? ${P.name}’s career will be deleted.`))return;
 try{localStorage.removeItem(SAVE)}catch{}P=null;setup();scrollTo(0,0)}
reset();if(!load())setup();
