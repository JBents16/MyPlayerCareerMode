fillStand();
// Club list, drawn from the same data the game uses
const COUNTRIES=['England','Spain','Italy','Germany','France'];
document.getElementById('lands').innerHTML=COUNTRIES.map((name,co)=>`<section class="land"><h3>${name}</h3>${L.map((l,i)=>nation(i)!==co?'':
 `<div class="tier"><h4>${l[0]}</h4><ul>${l[4].split(',').map((n,k)=>`<li>${shield(n,KIT[i].split(' ')[k])}${n}</li>`).join('')}</ul></div>`).join('')}</section>`).join('');

// Offer to carry on if a career is already under way in this browser
try{const {p}=JSON.parse(localStorage.getItem('football-career-2'));
 if(p&&!p.done)document.querySelectorAll('.play').forEach(a=>a.textContent=`Continue as ${p.name}, age ${p.age}`)}catch{}
