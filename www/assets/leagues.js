// League, club and kit data shared by the home page and the game.
const L=[ // name, level, matches, teams, clubs (strongest first)
['Premier League',82,38,20,'Arsenal,Manchester City,Liverpool,Chelsea,Manchester United,Aston Villa,Newcastle,Tottenham,Everton,Ipswich,Coventry,Hull City'],
['Championship',71,46,24,'West Ham,Wolves,Southampton,Burnley,Middlesbrough,Sheffield United,Norwich,Birmingham,Cardiff,Bolton'],
['League One',64,46,24,'Leicester,Sheffield Wednesday,Huddersfield,Reading,Wigan,Barnsley,Blackpool,MK Dons,Notts County,Bromley'],
['League Two',58,46,24,'Rotherham,Exeter,Port Vale,Chesterfield,York City,Northampton,Walsall,Gillingham,Tranmere,Rochdale'],
['National League',52,46,24,'Carlisle,Southend,Forest Green,Harrogate,Barrow,Halifax,Hartlepool,Yeovil,Woking,Aldershot'],
['National League North',45,46,24,'Chester,Hereford,Darlington,Southport,Chorley,Spennymoor,Marine,Curzon Ashton'],
['National League South',45,46,24,'Torquay,Maidstone,Truro City,Chelmsford,Farnborough,Chesham,Hemel Hempstead,Slough'],
['La Liga',80,38,20,'Real Madrid,Barcelona,Atlético Madrid,Athletic Club,Villarreal,Real Betis,Real Sociedad,Sevilla,Valencia'],
['Serie A',79,38,20,'Inter,Napoli,Juventus,AC Milan,Roma,Atalanta,Lazio,Fiorentina,Bologna'],
['Bundesliga',79,34,18,'Bayern Munich,Borussia Dortmund,Bayer Leverkusen,RB Leipzig,Eintracht Frankfurt,Stuttgart,Freiburg,Werder Bremen'],
['Ligue 1',76,34,18,'Paris Saint-Germain,Marseille,Monaco,Lille,Lyon,Nice,Lens,Rennes,Strasbourg']];
[['Segunda División',70,42,22,'Oviedo,Mallorca,Girona,Almería,Las Palmas,Sporting Gijón'],
['Primera Federación',56,38,20,'Real Zaragoza,Huesca,Mirandés,Cultural Leonesa,Real Murcia,Hércules'],
['Serie B',69,38,20,'Cremonese,Verona,Pisa,Palermo,Sampdoria,Catanzaro'],
['Serie C',55,38,20,'Spezia,Salernitana,Pescara,Reggiana,Catania,Perugia'],
['2. Bundesliga',70,34,18,'Wolfsburg,Heidenheim,St. Pauli,Hertha Berlin,Hannover,Kaiserslautern'],
['3. Liga',56,38,20,'Fortuna Düsseldorf,Preußen Münster,Hansa Rostock,Saarbrücken,Duisburg,Ingolstadt'],
['Ligue 2',68,34,18,'Nantes,Metz,Saint-Étienne,Reims,Montpellier,Guingamp'],
['Ligue 3',54,34,18,'Caen,Amiens,Bastia,Rouen,Orléans,Versailles']].forEach(x=>L.push(x));
// kit colours per club, in the same order as the lists
const KIT=['rw sw rw bw rk ms kw wn bw bw sw ok','ms ok rw ms rw rw yg bw bw wn','bw bw bw bw bw rw ow wr kw wk','rw rw wk bw rw mw rw bw wb bk','bw nw gk yk bw bw bw gw rw rb','bw wk wk yk kw kw wk br','yb yk wr mw yb mb rw yb','wp mb rw rw yb gw bw wr wk','bk sw kw rk my bk sw pw rb','rw yk rk wr kr wr rk gw','nr ws rw rn wb rk yr rk bw','bw rk rw rw yb rw','bw bw ry wr mw bw','rg yb bk pk bw rw','wk mw sb mw rb rw','gw rb bw bw yr bk','rw gw bw bk bw rk','yg mw gw rw bo rk','br wk bw rw ry br'];
const HEX={r:'#d3122e',b:'#1551b5',s:'#6cabdd',y:'#fbd116',g:'#00843d',k:'#111111',w:'#ffffff',m:'#7a263a',o:'#f57c00',p:'#5b2a86',n:'#0b1f4d'};
const nation=li=>li<7?0:li<11?li-6:Math.floor((li-11)/2)+1;
// Original shield in the club's colours, not the official badge
function shield(n,k){const w=n.split(' '),t=(w.length>1?w[0][0]+w[1][0]:n.slice(0,2)).toUpperCase();
 return `<svg class="shield" width="28" height="32" viewBox="0 0 28 32" aria-hidden="true"><path d="M2 2H26V18Q25 27 14 31Q3 27 2 18Z" fill="${HEX[k[0]]}" stroke="${HEX[k[1]]}" stroke-width="2.5"/><text x="14" y="19" text-anchor="middle" font-size="11" font-weight="700" fill="${'wys'.includes(k[0])?'#111':'#fff'}">${t}</text></svg>`}
// The crowd: a repeating strip of supporters in the colours given (a kit such as 'rw'), or in every kit colour
const CROWDS={};
function crowd(k=''){if(CROWDS[k])return CROWDS[k];
 const party=['#ffc53d','#e0307a','#1d6fe0','#ff8a1f','#00a86b','#8a4fd8'],skin=['#f6d3b3','#e3ac7f','#b97a4e','#8a5533','#5d3720'];
 const own=k?[HEX[k[0]],HEX[k[0]],HEX[k[0]],HEX[k[1]],HEX[k[1]]]:party;
 let n=7,s='';const r=m=>(n=(n*1103515245+12345)%2147483648,Math.floor(n/65536)%m);
 for(let y=0;y<6;y++)for(let x=0;x<20;x++){
  const cx=x*28+(y%2?14:0),cy=18+y*26-r(6),shirt=k&&r(6)===0?party[r(6)]:own[r(own.length)],arms=r(4)===0,face=skin[r(5)];
  // Draw anyone on the left edge again on the right, so the strip joins up
  (cx<14?[cx,cx+560]:[cx]).forEach(c=>s+=`<g transform="translate(${c} ${cy})">${arms?`<path d="M-9 12L-11-7M9 12L11-7" stroke="${shirt}" stroke-width="5" stroke-linecap="round"/>`:''}<path d="M-12 34V17Q-12 8 0 8T12 17V34Z" fill="${shirt}" stroke="#10241b" stroke-opacity=".28"/><circle r="7.5" fill="${face}"/></g>`)}
 return CROWDS[k]=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="170" viewBox="0 0 560 170"><rect width="560" height="170" fill="#10241b"/>${s}</svg>`)}")`}
const fillStand=k=>document.querySelectorAll('.stand').forEach(e=>e.style.backgroundImage=crowd(k));
