const $=i=>document.getElementById(i),p2=n=>String(n).padStart(2,'0'),nf=n=>n.toLocaleString('pt-BR'),
rs=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),
MES='jan fev mar abr mai jun jul ago set out nov dez'.split(' '),dt=s=>{const [a,m,d]=s.split('-');return`${d}/${MES[m-1]}/${a}`},
ler=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},
comb=n=>{let r=1;for(let i=0;i<6;i++)r=r*(n-i)/(i+1);return Math.round(r)};
let D=[],S={sel:[],per:'0',num:null,fc:'',fd:'',fm:'',fa:'',n:5,na:5,uf:false,est:null},salvos=[];
// Preço da aposta simples, de 6 dezenas, no site da CAIXA em 26/12/2026. Vale também para a Mega da Virada.
const APOSTA=6;
const RAIZ=document.body.dataset.raiz;
const PER=[['0','Toda a história'],['500','Últimos 500'],['100','Últimos 100'],['50','Últimos 50'],['10','Últimos 10'],['v','Mega da Virada']];
const dz=(a,m=[])=>a.map(x=>m.includes(x)?`<mark>${p2(x)}</mark>`:p2(x)).join(' ');
const tab=(cab,l)=>`<table class="stack"><thead><tr>${cab.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${l.map(r=>`<tr>${r.map((c,i)=>`<td data-l="${cab[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
function jogo(){
 const s=S.sel,ok=s.length>=6;
 $('vol').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',s.includes(+b.dataset.n)));
 $('marc').textContent=`${s.length} ${s.length==1?'dezena marcada':'dezenas marcadas'}`;
 $('custo').textContent=ok?`${nf(comb(s.length))} ${s.length==6?'aposta simples':'combinações'}`:'Marque de 6 a 20';
 const h=D.map(d=>[d,d.z.filter(x=>s.includes(x)).length]).filter(x=>x[1]>=4).sort((a,b)=>b[1]-a[1]||b[0].c-a[0].c);
 const n=Math.max(6,s.length);$('precon').textContent=`Preço com ${n} dezenas:`;$('preco').textContent=rs(comb(n)*APOSTA);$('chancen').textContent=`Chance de sena com ${n} dezenas:`;$('chance').textContent=`1 em ${nf(Math.round(comb(60)/comb(n)))}`;
 $('aviso').textContent=!ok?`Falta marcar ${6-s.length} ${s.length==5?'dezena':'dezenas'}.`:h.length?'':'Este jogo nunca deu sena, quina nem quadra.';
 $('acertos').innerHTML=ok&&h.length?tab(['Concurso','Data','Dezenas','Acertos','Prêmio'],h.slice(0,S.na).map(([d,k])=>[nf(d.c),dt(d.d),`<span class="dz">${dz(d.z,s)}</span>`,{6:'Sena',5:'Quina',4:'Quadra'}[k],d.p[6-k]?rs(d.p[6-k]):'Sem ganhador'])):'';
 $('maisacertos').hidden=!ok||h.length<=S.na;
 $('salvos').innerHTML=salvos.map((g,i)=>`<span class="row" style="gap:0"><button data-g="${i}">${dz(g)}</button><button data-x="${i}" aria-label="Apagar jogo ${dz(g)}">×</button></span>`).join('');
}
function freq(){
 const L=S.per=='0'?D:S.per=='v'?D.filter(d=>d.v):D.slice(-S.per),f=Array(61).fill(0),u=Array(61).fill(0);
 L.forEach(d=>d.z.forEach(x=>f[x]++));D.forEach(d=>d.z.forEach(x=>u[x]=d.c));
 const N=[...Array(60)].map((_,i)=>i+1),a=N.map(n=>f[n]),mi=Math.min(...a),ma=Math.max(...a),ult=D.at(-1).c;
 const top=[...N].sort((x,y)=>f[y]-f[x]||x-y),low=[...N].sort((x,y)=>f[x]-f[y]||x-y),at=[...N].sort((x,y)=>u[x]-u[y]);
 const lid=N.filter(n=>f[n]==ma);S.num??=top[0];
 $('sfreq').textContent=(lid.length==1?`A dezena ${p2(lid[0])} é a que mais saiu: ${nf(ma)} vezes`:`${lid.length>4?lid.length+' dezenas':'As dezenas '+lid.map(p2).join(', ').replace(/, (\d+)$/,' e $1')} lideram, com ${nf(ma)} ${ma==1?'saída':'saídas'} cada`)+'. Toque numa dezena para ver os detalhes.';
 $('per').innerHTML=PER.map(([k,n])=>`<button data-p="${k}" aria-pressed="${S.per==k}">${n}</button>`).join('');
 $('mapa').innerHTML=N.map(n=>{const t=ma>mi?Math.min(4,Math.floor((f[n]-mi)/(ma-mi)*5)):0;return`<button class="n${t}" data-n="${n}" aria-pressed="${S.num==n}" aria-label="Dezena ${n}: ${f[n]} vezes" style="background:var(--n${t})"><b>${p2(n)}</b>${nf(f[n])}</button>`}).join('');
 const pc=x=>(x/L.length*100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'%',vez=x=>`${nf(x)} ${x==1?'vez':'vezes'} <span class="mut">(${pc(x)})</span>`;
 const bars=(l,v,t)=>{const m=Math.max(1,...l.map(v));return l.slice(0,8).map(n=>`<div class="b"><b>${p2(n)}</b><span><i style="width:${v(n)/m*100}%"></i></span><span>${t(v(n))}</span></div>`).join('')};
 $('mais').innerHTML=bars(top,n=>f[n],vez);$('menos').innerHTML=bars(low,n=>f[n],vez);
 $('atraso').innerHTML=bars(at,n=>ult-u[n],x=>nf(x)+(x==1?' conc.':' conc.'));
 const n=S.num,par=Array(61).fill(0);L.filter(d=>d.z.includes(n)).forEach(d=>d.z.forEach(x=>x!=n&&par[x]++));
 const pt=N.filter(x=>par[x]).sort((x,y)=>par[y]-par[x]||x-y).slice(0,3),ud=D.findLast(d=>d.z.includes(n));
 $('ficha').innerHTML=`<h3>Dezena ${p2(n)}</h3><dl><dt>Saídas no período</dt><dd>${nf(f[n])}</dd><dt>Presente em</dt><dd>${pc(f[n])} dos concursos</dd><dt>Posição</dt><dd>${a.filter(x=>x>f[n]).length+1}ª de 60</dd><dt>Última vez</dt><dd>${dt(ud.d)}, concurso ${nf(ud.c)}</dd><dt>Concursos sem sair</dt><dd>${nf(ult-ud.c)}</dd></dl><h3>🤝 Saiu mais vezes junto com</h3>${pt.map(x=>`<div class="b"><b>${p2(x)}</b><span><i style="width:${par[x]/par[pt[0]]*100}%"></i></span><span>${nf(par[x])} ${par[x]==1?'vez':'vezes'}</span></div>`).join('')||'<p class="mut">Não saiu no período.</p>'}`;
}
const CAMPOS=['fc','fd','fm','fa'];
function lista(){
 const nc=S.fc.replace(/\D/g,''),
 R=D.filter(d=>{const [a,m,x]=d.d.split('-').map(Number);return(!nc||d.c==+nc)&&(!S.fd||x==+S.fd)&&(!S.fm||m==+S.fm)&&(!S.fa||a==+S.fa)}).reverse();
 CAMPOS.forEach(k=>{$(k).value=S[k];$(k).classList.toggle('on',!!S[k])});
 $('flimpar').disabled=CAMPOS.every(k=>!S[k]);
 $('qtd').textContent=R.length?`${nf(R.length)} ${R.length==1?'concurso':'concursos'}`:'Nenhum concurso com esses filtros.';
 $('lista').innerHTML=R.length?tab(['Concurso','Data','Dezenas','Ganhadores','Prêmio por ganhador'],R.slice(0,S.n).map(d=>[nf(d.c),dt(d.d)+(d.v?' (Virada)':''),`<span class="dz">${dz(d.z)}</span>`,d.g?nf(d.g):'Acumulou',d.g?rs(d.p[0]):'–'])):'';
 $('mostrar').hidden=R.length<=S.n;
}
function nums(){
 const g=D.filter(d=>d.g),m=g.reduce((a,b)=>b.p[0]>a.p[0]?b:a),u=D.at(-1),tot=D.reduce((a,d)=>a+d.g,0);
 $('nums').innerHTML=[[nf(u.c),`último concurso, em ${dt(u.d)}:<br><span style="white-space:nowrap">${dz(u.z)}</span>`],[nf(Math.round((1-g.length/D.length)*1000)/10)+'%','dos concursos acumularam'],['R$ '+nf(Math.round(m.p[0]/1e5)/10)+' mi',`maior prêmio para um ganhador, no concurso ${nf(m.c)}`],[nf(tot),`apostas já ganharam a sena desde ${D[0].d.slice(0,4)}`]].map(([b,t])=>`<div><b>${b}</b><span class="mut">${t}</span></div>`).join('');
}
const REG={Norte:{AC:'Acre',AM:'Amazonas',AP:'Amapá',PA:'Pará',RO:'Rondônia',RR:'Roraima',TO:'Tocantins'},Nordeste:{AL:'Alagoas',BA:'Bahia',CE:'Ceará',MA:'Maranhão',PB:'Paraíba',PE:'Pernambuco',PI:'Piauí',RN:'Rio Grande do Norte',SE:'Sergipe'},'Centro-Oeste':{DF:'Distrito Federal',GO:'Goiás',MS:'Mato Grosso do Sul',MT:'Mato Grosso'},Sudeste:{ES:'Espírito Santo',MG:'Minas Gerais',RJ:'Rio de Janeiro',SP:'São Paulo'},Sul:{PR:'Paraná',RS:'Rio Grande do Sul',SC:'Santa Catarina'}};
// Faixas do mapa: iguais entre si deixariam quase todos no mesmo tom, porque São Paulo está muito à frente.
const FAIXAS=[[0,'0 a 5'],[6,'6 a 15'],[16,'16 a 30'],[31,'31 a 99'],[100,'100 ou mais']],tom=n=>FAIXAS.findLastIndex(f=>n>=f[0]);
function mapa(U,M,tot,din){
 S.est??=U[0][3];
 $('legenda').innerHTML='Apostas ganhadoras: '+FAIXAS.map((f,i)=>`<span><i style="background:var(--n${i})"></i>${f[1]}</span>`).join('');
 const por=Object.fromEntries(U.map(x=>[x[3],x]));
 $('brasil').querySelectorAll('[data-uf]').forEach(g=>{const [nome,n]=por[g.dataset.uf];g.setAttribute('aria-label',`${nome}: ${nf(n)} ${n==1?'aposta ganhadora':'apostas ganhadoras'}`);g.setAttribute('aria-pressed',g.dataset.uf==S.est);const p=g.querySelector('path');p.style.fill=`var(--n${tom(n)})`;if(g.dataset.uf==S.est)$('contorno').setAttribute('d',p.getAttribute('d'))});
 const [nome,n,v,k]=por[S.est],m=M[k];
 $('fichauf').innerHTML=`<h3>${nome}</h3><dl><dt>Região</dt><dd>${Object.keys(REG).find(r=>REG[r][k])}</dd><dt>Apostas ganhadoras</dt><dd>${nf(n)}</dd><dt>Do total do país</dt><dd>${(n/tot*100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}%</dd><dt>Posição</dt><dd>${U.filter(x=>x[1]>n).length+1}ª de 27</dd><dt>Total em prêmios</dt><dd>${din(v)}</dd>${m?`<dt>Maior prêmio</dt><dd>${din(m.m.p[0])}, em ${m.m.d.slice(0,4)}</dd><dt>Última vez</dt><dd>${dt(m.u.d)}, concurso ${nf(m.u.c)}</dd>`:''}</dl>${m?'':'<p class="mut">Nenhuma aposta deste estado ganhou a sena até hoje.</p>'}`;
}
// Ordem das bandeiras em bandeiras.webp: siglas em ordem alfabética.
const SIGLAS=Object.values(REG).flatMap(r=>Object.keys(r)).sort();
function estados(){
 const T={},M={},add=(k,n,v,d)=>{const t=T[k]??=[0,0];t[0]+=n;t[1]+=v;if(d){const m=M[k]??={u:d,m:d};m.u=d;if(d.p[0]>m.m.p[0])m.m=d}},q=k=>T[k]||[0,0];let tot=0;
 D.forEach(d=>{if(!d.g)return;tot+=d.g;let r=d.g;for(const [k,n] of d.u){add(k,n,n*d.p[0],d);r-=n}if(r>0)add('?',r,r*d.p[0])});
 const ord=l=>l.sort((a,b)=>b[1]-a[1]||b[2]-a[2]||a[0].localeCompare(b[0])),
 din=v=>!v?'–':v>=1e9?`R$ ${(v/1e9).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})} bi`:`R$ ${(v/1e6).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})} mi`,
 lin=(l,m)=>l.map(([k,n,v,uf])=>`<div class="uf"><b>${uf?`<i class="flag" style="--i:${SIGLAS.indexOf(uf)}"></i>`:''}${k}</b><span class="t"><i style="width:${n/m*100}%"></i></span><span>${nf(n)} ${n==1?'aposta':'apostas'} <span class="mut">(${(n/tot*100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}%)</span></span><span class="v">${din(v)}</span></div>`).join('');
 const U=ord(Object.values(REG).flatMap(o=>Object.entries(o).map(([k,t])=>[t,...q(k),k]))),
 R=ord(Object.entries(REG).map(([t,o])=>[t,...Object.keys(o).reduce((a,k)=>[a[0]+q(k)[0],a[1]+q(k)[1]],[0,0])]));
 $('regioes').innerHTML=lin([...R,['Pela internet',...q('NET')],...(q('?')[0]?[['Sem estado',...q('?')]]:[])],R[0][1]);
 $('ufs').innerHTML=lin(S.uf?U:U.slice(0,7),U[0][1]);$('maisufs').textContent=S.uf?'Ver menos':'Ver mais';
 $('sest').textContent=`${U[0][0]} é o estado com mais apostas ganhadoras da sena: ${nf(U[0][1])}, que somam ${din(U[0][2])}. Toque num estado para ver os detalhes.`;
 mapa(U,M,tot,din);
 $('nest').textContent=`Conta só a sena, porque a fonte não informa o estado de quem ganhou a quina e a quadra. "Pela internet" são as apostas do canal eletrônico da CAIXA, que não têm estado.${q('?')[0]?` "Sem estado" são ${nf(q('?')[0])} apostas em que a fonte não traz o local, quase todas antigas ou da Mega da Virada de 2018.`:''} As porcentagens são sobre as ${nf(tot)} apostas ganhadoras, e os valores são os da época.`;
}
const quando=async()=>{try{
 const r=await fetch(RAIZ+'atualizado.txt',{cache:'no-cache'}),m=r.ok&&(await r.text()).match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d:\d\d)/);
 if(m&&!conferido)$('atualizado').textContent=`Painel atualizado em ${dt(m.slice(1,4).join('-'))} às ${m[4]}`;
}catch{}};quando();
if($('vol'))$('vol').innerHTML=[...Array(60)].map((_,i)=>`<button data-n="${i+1}" aria-pressed="false">${p2(i+1)}</button>`).join('');
// Cada página tem só uma destas partes; o elemento principal diz qual ligar.
const op=l=>'<option value="">Todos</option>'+l.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
// O que cada página desenha com os concursos; roda de novo quando chega concurso novo.
const DESENHA={
vol(){$('intro').textContent=`Marque suas dezenas no volante. O jogo é comparado com os ${nf(D.length)} concursos realizados desde ${D[0].d.slice(0,4)}.`;jogo()},
mapa(){freq()},
lista(){const a0=+D[0].d.slice(0,4),a1=+D.at(-1).d.slice(0,4);$('fa').innerHTML=op([...Array(a1-a0+1)].map((_,i)=>[a1-i,a1-i]));$('fa').value=S.fa;nums();lista()},
ufs(){estados()}};
const fonte=()=>{const u=D.at(-1);$('fonte').textContent=`Dados até o concurso ${nf(u.c)}, de ${dt(u.d)}.`};
// Concursos que saíram depois do concursos.csv: busca direto na API a cada visita, porque a rotina diária do
// GitHub pode não rodar. Se a API falhar ou demorar, a página segue com os dados salvos.
const API='https://loteriascaixa-api.herokuapp.com/api/megasena/';
const daApi=async n=>{const r=await fetch(API+n,{signal:AbortSignal.timeout(10000)});if(!r.ok)throw 0;return r.json()};
// Mesmas regras do atualizar.py.
function concurso(x){
 const [,dia,mes,ano]=x.data.match(/^(\d\d)\/(\d\d)\/(\d{4})$/),z=x.dezenas.map(Number).sort((a,b)=>a-b),f=[1,2,3].map(i=>x.premiacoes.find(p=>p.faixa==i)),g=f[0].ganhadores,p=f.map(y=>y.valorPremio),t={};
 if(new Set(z).size!=6||!z.every(n=>Number.isInteger(n)&&n>0&&n<61)||![x.concurso,g].every(Number.isInteger)||!p.every(Number.isFinite))throw 0;
 for(const l of x.localGanhadores||[]){const uf=(l.uf||'').trim().toUpperCase(),k=Object.values(REG).some(r=>Object.hasOwn(r,uf))?uf:/^CANAL ELETR[OÔ]NICO$/i.test((l.municipio||'').trim())?'NET':'';if(k)t[k]=(t[k]||0)+Number(l.ganhadores)}
 const u=Object.entries(t).filter(([,n])=>n>0);
 return{c:x.concurso,d:`${ano}-${mes}-${dia}`,z,g,p,v:+ano>=2009&&['31/12','01/01'].includes(`${dia}/${mes}`),u:u.reduce((s,[,n])=>s+n,0)>g?[]:u};
}
let conferido=false;
async function novos(){
 try{
  const ult=await daApi('latest'),de=D.at(-1).c+1,ate=Math.min(ult.concurso,de+59);
  const l=await Promise.all(Array.from({length:Math.max(0,ate-de+1)},(_,i)=>de+i==ult.concurso?ult:daApi(de+i)));
  const n=l.map(concurso);if(n.some((d,i)=>d.c!=de+i))return;
  if(n.length){D.push(...n);fonte();for(const k in DESENHA)if($(k))DESENHA[k]()}
  conferido=true;
  const [d,h]=new Date().toLocaleString('sv-SE',{timeZone:'America/Sao_Paulo'}).split(' ');
  $('atualizado').textContent=`Painel atualizado em ${dt(d)} às ${h.slice(0,5)}`;
 }catch{}
}
const PARTES={
vol(){
const muda=s=>{S.sel=s.sort((a,b)=>a-b);S.na=5;$('erro').textContent='';jogo()};
$('vol').onclick=e=>{const n=+e.target.dataset?.n;if(!n)return;if(S.sel.includes(n))muda(S.sel.filter(x=>x!=n));else if(S.sel.length<20)muda([...S.sel,n]);else $('erro').textContent='O máximo é 20 dezenas.'};
$('maisacertos').onclick=()=>{S.na+=10;jogo()};
$('limpar').onclick=()=>muda([]);
$('surpresa').onclick=()=>{const s=new Set;while(s.size<6)s.add(1+Math.floor(Math.random()*60));muda([...s])};
$('salvar').onclick=()=>{if(S.sel.length<6){$('erro').textContent='Marque pelo menos 6 dezenas para salvar.';return}if(!salvos.some(g=>g.join()==S.sel.join()))salvos.push([...S.sel]);gravar('ms-salvos',salvos);jogo()};
$('salvos').onclick=e=>{const {g,x}=e.target.dataset;if(g)muda([...salvos[g]]);if(x){salvos.splice(x,1);gravar('ms-salvos',salvos);jogo()}};
 const val=g=>Array.isArray(g)&&g.length<=20&&g.every(n=>Number.isInteger(n)&&n>0&&n<61);
 salvos=(ler('ms-salvos')||[]).filter(g=>val(g)&&g.length>5);
 DESENHA.vol();
},
mapa(){
$('per').onclick=e=>{const p=e.target.dataset.p;if(p){S.per=p;freq()}};
$('mapa').onclick=e=>{const b=e.target.closest('button');if(b){S.num=+b.dataset.n;freq();$('mapa').querySelector(`[data-n="${S.num}"]`).focus({preventScroll:true})}};
 freq();
},
lista(){
$('fd').innerHTML=op([...Array(31)].map((_,i)=>[i+1,p2(i+1)]));
$('fm').innerHTML=op('Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro Outubro Novembro Dezembro'.split(' ').map((m,i)=>[i+1,m]));
CAMPOS.forEach(k=>$(k).oninput=e=>{S[k]=e.target.value;S.n=5;lista()});
$('flimpar').onclick=()=>{CAMPOS.forEach(k=>S[k]='');S.n=5;lista();$('qtd').focus({preventScroll:true})};
$('mostrar').onclick=()=>{S.n+=10;lista()};
 DESENHA.lista();
},
ufs(){
const escolhe=e=>{const g=e.target.closest('[data-uf]');if(!g)return;S.est=g.dataset.uf;estados();if(e.type=='keydown')e.preventDefault()};
$('brasil').onclick=escolhe;$('brasil').onkeydown=e=>{if(e.key=='Enter'||e.key==' ')escolhe(e)};
$('maisufs').onclick=()=>{S.uf=!S.uf;estados()};
 estados();
}};
(async()=>{
 try{
  const r=await fetch(RAIZ+'concursos.csv');if(!r.ok)throw 0;
  D=(await r.text()).trim().split('\n').slice(1).map(l=>{const a=l.trim().split(',');if(!/^\d{4}-\d\d-\d\d$/.test(a[1]))throw 0;return{c:+a[0],d:a[1],z:a[2].split(' ').map(Number),g:+a[3],p:[+a[4],+a[5],+a[6]],v:a[7]=='1',u:(a[8]||'').split(' ').filter(Boolean).map(x=>{const [k,n]=x.split(':');return[k,+n]})}});
 }catch{$('falha').textContent='Não foi possível carregar o histórico. Recarregue a página.';return}
 fonte();
 for(const k in PARTES)if($(k))PARTES[k]();
 novos();
})();
