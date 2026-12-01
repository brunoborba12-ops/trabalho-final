const $=(s,r=document)=>r.querySelector(s);
const TIERS=['luxury','upscale','boutique','midscale','economy'];
const COR={luxury:'#3b82f6',upscale:'#f97316',boutique:'#14b8a6',midscale:'#eab308',economy:'#ec4899'};
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const GL={RevPAR:'Receita por quarto disponível: receita de quartos ÷ quartos disponíveis, vendidos ou não.',ADR:'Diária média: receita de quartos ÷ quartos vendidos.',RGI:'Índice de receita: RevPAR do hotel ÷ RevPAR dos concorrentes × 100. Acima de 100, o hotel fatura mais que o mercado.',ARI:'Índice de preço: diária do hotel ÷ diária dos concorrentes × 100.',MPI:'Índice de ocupação: ocupação do hotel ÷ ocupação dos concorrentes × 100.'};
const T=k=>`<span class="tip" tabindex="0" data-tip="${GL[k]}">${k}</span>`;
const TN={luxury:'Luxo',upscale:'Superior',boutique:'Boutique',midscale:'Intermediário',economy:'Econômico'};
const H=Object.fromEntries(DADOS.hoteis.map(h=>[h.id,h]));
const S={ano:'todos',tier:'todos',hotel:null,ord:'rgi',dir:1};
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0,sum=a=>a.reduce((s,x)=>s+x,0);
const agg=rows=>{const f=k=>sum(rows.map(r=>r[k])),d=f('disp');return{rec:f('receita'),o:f('vend')/d*100,a:f('rq')/f('vend'),v:f('rq')/d,comp:f('cq')/d}};
const nota=ns=>{const c=[0,0,0,0,0];ns.forEach(n=>n.c.forEach((v,i)=>c[i]+=v));const t=sum(c);return t?sum(c.map((v,i)=>v*(i+1)))/t:0};
const loc=(v,d=0)=>v.toLocaleString('pt-BR',{maximumFractionDigits:d,minimumFractionDigits:d});
const usd=v=>'US$ '+loc(v),mi=v=>'US$ '+loc(v/1e6,1)+' mi';
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const tt=$('#tt');
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function tip(e,h){tt.hidden=false;tt.innerHTML=h;const x=Math.min(e.clientX+14,innerWidth-250);tt.style.left=x+'px';tt.style.top=(e.clientY+14)+'px'}
const notip=()=>tt.hidden=true;
const ok=(x)=>(S.ano==='todos'||String(x.ano)===S.ano)&&(S.tier==='todos'||H[x.hotel].tier===S.tier);
const selH=x=>!S.hotel||x.hotel===S.hotel;

function controles(){
 const anos=['todos',...[...new Set(DADOS.mensal.map(r=>r.ano))].sort()];
 $('#f-ano').innerHTML=anos.map(a=>`<button data-a="${a}">${a==='todos'?'2027 e 2028':a}</button>`).join('');
 $('#f-tier').innerHTML=['todos',...TIERS].map(t=>`<button class="chip" data-t="${t}">${t==='todos'?'Todas':`<i class="pt" style="background:${COR[t]}"></i>${TN[t]}`}</button>`).join('');
 $('#f-ano').onclick=e=>{const b=e.target.closest('button');if(b){S.ano=b.dataset.a;render()}};
 $('#f-tier').onclick=e=>{const b=e.target.closest('button');if(b){S.tier=b.dataset.t;if(S.hotel&&S.tier!=='todos'&&H[S.hotel].tier!==S.tier)S.hotel=null;render()}};
 $('#f-hotel-sel').innerHTML='<option value="">Todos os hotéis</option>'+DADOS.hoteis.map(h=>`<option value="${h.id}">${h.nome} · ${TN[h.tier]}</option>`).join('');
 $('#f-hotel-sel').onchange=e=>{const v=e.target.value;S.hotel=v||null;if(v&&S.tier!=='todos'&&H[v].tier!==S.tier)S.tier='todos';render()};
 $('#f-hotel').onclick=()=>{S.hotel=null;render()};
 $('#limpar').onclick=()=>{S.ano='todos';S.tier='todos';S.hotel=null;render()};
 document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('g[data-h]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(b){S.hotel=S.hotel===b.dataset.h?null:b.dataset.h;render()}});
}
function marca(){
 document.querySelectorAll('#f-ano button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===S.ano));
 document.querySelectorAll('#f-tier button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===S.tier));
 $('#f-hotel-sel').value=S.hotel||'';$('#f-hotel-box').hidden=!S.hotel;if(S.hotel)$('#f-hotel').textContent=H[S.hotel].nome+' ✕';
}
function gauge(v){const c=Math.max(60,Math.min(140,v)),th=Math.PI*(1-(c-60)/80),x=80+52*Math.cos(th),y=80-52*Math.sin(th);
 return `<svg viewBox="0 0 160 92" role="img" aria-label="Medidor de RGI: ${loc(v,0)}"><path d="M16 80A64 64 0 0 1 80 16" stroke="var(--co)" stroke-width="12" fill="none" opacity=".85"/><path d="M80 16A64 64 0 0 1 144 80" stroke="var(--ac)" stroke-width="12" fill="none" opacity=".85"/><line x1="80" y1="80" x2="${x}" y2="${y}" stroke="var(--tx)" stroke-width="3" stroke-linecap="round"/><circle cx="80" cy="80" r="5" fill="var(--tx)"/></svg>`}
function linha(rows){
 const ch=[...new Set(rows.map(r=>r.ano*100+r.mes))].sort(),A=[],B=[];
 ch.forEach(c=>{const p=rows.filter(r=>r.ano*100+r.mes===c);const q=agg(p);A.push(q.v);B.push(q.comp)});
 const W=640,Hh=280,l=48,rr=12,t=14,b=30,lo=Math.min(...A,...B)*.85,hi=Math.max(...A,...B)*1.08;
 const X=i=>l+i/(ch.length-1||1)*(W-l-rr),Y=v=>t+(1-(v-lo)/(hi-lo))*(Hh-t-b);
 const P=a=>a.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('');
 let g='';for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4;g+=`<line x1="${l}" x2="${W-rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--bd)"/><text x="${l-6}" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="var(--mut)">${loc(v)}</text>`}
 ch.forEach((c,i)=>{if(i%3===0)g+=`<text x="${X(i)}" y="${Hh-8}" text-anchor="middle" font-size="11" fill="var(--mut)">${MES[c%100-1]}/${String(Math.floor(c/100)).slice(2)}</text>`});
 $('#linha').innerHTML=`<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="RevPAR mensal do recorte contra concorrentes">${g}<path d="${P(B)}" fill="none" stroke="var(--sl)" stroke-width="2.5" stroke-dasharray="6 4"/><path d="${P(A)}" fill="none" stroke="var(--ac)" stroke-width="3.5"/><line id="cur" y1="${t}" y2="${Hh-b}" stroke="var(--tx)" opacity="0" /><rect width="${W}" height="${Hh}" fill="transparent" id="ov"/></svg><div class="leg"><span><i style="background:var(--ac)"></i>${S.hotel?H[S.hotel].nome:'Hotéis do filtro'}</span><span><i style="background:var(--sl)"></i>Concorrentes diretos</span><span>Valores em US$ por quarto</span></div>`;
 const svg=$('#linha svg'),cur=$('#cur');
 svg.onmousemove=e=>{const bb=svg.getBoundingClientRect(),px=(e.clientX-bb.left)/bb.width*W,i=Math.max(0,Math.min(ch.length-1,Math.round((px-l)/(W-l-rr)*(ch.length-1))));
  cur.setAttribute('x1',X(i));cur.setAttribute('x2',X(i));cur.setAttribute('opacity',.4);
  tip(e,`<b>${MES[ch[i]%100-1]}/${Math.floor(ch[i]/100)}</b><br>Hotéis: ${usd(A[i])}<br>Concorrentes: ${usd(B[i])}`)};
 svg.onmouseleave=()=>{cur.setAttribute('opacity',0);notip()};
 const ag=agg(rows),d=ag.v/ag.comp*100;
 $('#sub-linha').textContent=S.hotel?H[S.hotel].nome+' contra os hotéis da mesma categoria.':'Média dos hotéis do filtro contra a média dos concorrentes de cada um.';
 $('#l-linha').innerHTML=`Em média, o recorte faturou por quarto <b>${loc(Math.abs(d-100),1)}% ${d>=100?'acima':'abaixo'}</b> dos concorrentes (${T('RGI')} ${loc(d,0)}).`;
 return d;
}
function mapa(b){
 const hs=[...new Set(b.map(r=>r.hotel))].map(id=>{const rr=b.filter(r=>r.hotel===id);return{id,x:mean(rr.map(r=>r.ip)),y:mean(rr.map(r=>r.io)),rec:sum(rr.map(r=>r.receita))}});
 const W=560,Hh=400,l=52,rr=14,t=14,bt=46,xs=hs.map(h=>h.x),ys=hs.map(h=>h.y);
 const x0=Math.min(...xs,95)-4,x1=Math.max(...xs,105)+4,y0=Math.min(...ys,95)-4,y1=Math.max(...ys,105)+4;
 const X=v=>l+(v-x0)/(x1-x0)*(W-l-rr),Y=v=>t+(1-(v-y0)/(y1-y0))*(Hh-t-bt),cx=X(100),cy=Y(100),mx=Math.max(...hs.map(h=>h.rec))||1;
 let g=`<rect x="${cx}" y="${t}" width="${W-rr-cx}" height="${cy-t}" fill="var(--ac)" opacity=".1"/><rect x="${cx}" y="${cy}" width="${W-rr-cx}" height="${Hh-bt-cy}" fill="var(--co)" opacity=".1"/><rect x="${l}" y="${cy}" width="${cx-l}" height="${Hh-bt-cy}" fill="var(--sl)" opacity=".12"/>`;
 g+=`<line x1="${cx}" x2="${cx}" y1="${t}" y2="${Hh-bt}" stroke="var(--mut)" stroke-dasharray="5 4"/><line x1="${l}" x2="${W-rr}" y1="${cy}" y2="${cy}" stroke="var(--mut)" stroke-dasharray="5 4"/>`;
 g+=`<g font-size="12" fill="var(--mut)" font-weight="600"><text x="${W-rr-6}" y="${t+16}" text-anchor="end">Caro e cheio</text><text x="${l+6}" y="${t+16}">Barato e cheio</text><text x="${W-rr-6}" y="${Hh-bt-8}" text-anchor="end">Caro e vazio</text><text x="${l+6}" y="${Hh-bt-8}">Barato e vazio</text></g>`;
 g+=`<text x="${(l+W-rr)/2}" y="${Hh-8}" text-anchor="middle" font-size="12" fill="var(--mut)">Preço contra concorrentes (ARI, 100 = igual) →</text><text transform="translate(14 ${(t+Hh-bt)/2}) rotate(-90)" text-anchor="middle" font-size="12" fill="var(--mut)">Ocupação contra concorrentes (MPI) →</text>`;
 hs.forEach(h=>{const s=S.hotel===h.id,rd=7+13*Math.sqrt(h.rec/mx);g+=`<circle data-h="${h.id}" cx="${X(h.x)}" cy="${Y(h.y)}" r="${rd}" fill="${COR[H[h.id].tier]}" fill-opacity="${!S.hotel||s?.85:.25}" stroke="${s?'var(--tx)':'var(--card)'}" stroke-width="${s?3:1.5}" style="cursor:pointer"/>`;if(s)g+=`<text x="${X(h.x)}" y="${Y(h.y)-rd-6}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tx)">${H[h.id].nome}</text>`});
 $('#mapa').innerHTML=`<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Mapa de posicionamento preço contra ocupação">${g}</svg>`;
 $('#mapa svg').onmouseover=e=>{const c=e.target.closest('[data-h]');if(c){const h=hs.find(k=>k.id===c.dataset.h);tip(e,`<b>${H[h.id].nome}</b> · ${TN[H[h.id].tier]}<br>Preço (ARI): ${loc(h.x,1)}<br>Ocupação (MPI): ${loc(h.y,1)}<br>Receita: ${mi(h.rec)}`)}};
 $('#mapa svg').onmousemove=e=>{if(!tt.hidden)tip(e,tt.innerHTML)};$('#mapa svg').onmouseout=notip;
 const q=(f)=>hs.filter(f).length;
 $('#l-mapa').innerHTML=`<b>${q(h=>h.x>100&&h.y>100)}</b> hotéis cobram mais caro e estão mais cheios (${T('ARI')} e ${T('MPI')} acima de 100). <b>${q(h=>h.x>100&&h.y<=100)}</b> cobram caro e ficam vazios: sinal de preço acima do que o mercado aceita.`;
 return hs;
}
function decisoes(){
 const D=DADOS.decisoes.filter(d=>ok(d)&&selH(d)),A=[['aumentar','Aumentar o preço'],['manter','Manter o preço'],['reduzir','Reduzir o preço']],C={melhor:'var(--ac)',igual:'var(--sl)',pior:'var(--co)'};
 let o='',pa=0;
 A.forEach(a=>{const dd=D.filter(d=>d.acao===a[0]),n=sum(dd.map(d=>d.n)),p=k=>n?sum(dd.filter(d=>d.res===k).map(d=>d.n))/n*100:0;if(a[0]==='aumentar')pa=p('melhor');
  o+=`<div class="dec"><div class="t">${a[1]}<small>${n} semanas</small></div><div class="pilha">${['melhor','igual','pior'].map(k=>`<span style="flex:${p(k)||.001};background:${C[k]}">${p(k)>8?loc(p(k),0)+'%':''}</span>`).join('')}</div></div>`});
 $('#decisoes').innerHTML=o+`<div class="leg"><span><i style="background:var(--ac)"></i>Semana seguinte melhor</span><span><i style="background:var(--sl)"></i>Igual (±1,5%)</span><span><i style="background:var(--co)"></i>Pior</span></div>`;
 $('#l-dec').innerHTML=`Depois de aumentos de preço, <b>${loc(pa,0)}%</b> das semanas seguintes tiveram ${T('RevPAR')} melhor. Compare com as barras de “manter” para ver se o aumento realmente se destaca.`;
}
function motivos(){
 const C=DADOS.cenarios.filter(x=>ok(x)&&selH(x)),M=DADOS.motivos.map((m,i)=>({...m,n:sum(C.map(x=>x.c[i]))})).sort((a,b)=>b.n-a.n),mx=M[0].n||1,cor={pos:'var(--ac)',mix:'var(--sl)',neg:'var(--co)'},tot=sum(M.map(m=>m.n))||1;
 $('#motivos').innerHTML=M.map(m=>`<div class="mot"><span>${m.nome}</span><div><div class="b" style="width:${m.n/mx*100}%;background:${cor[m.sent]}"></div></div><span class="v">${loc(m.n)}</span></div>`).join('')+`<div class="leg"><span><i style="background:var(--ac)"></i>Positivo</span><span><i style="background:var(--sl)"></i>Misto</span><span><i style="background:var(--co)"></i>Negativo</span></div>`;
 const neg=sum(M.filter(m=>m.sent==='neg').map(m=>m.n))/tot*100;
 $('#l-mot').innerHTML=`O motivo mais citado é “<b>${M[0].nome}</b>”. Avaliações de cenários negativos somam <b>${loc(neg,0)}%</b> do total.`;
 const N=DADOS.notas.filter(x=>ok(x)&&selH(x)),c=[0,0,0,0,0];N.forEach(n=>n.c.forEach((v,i)=>c[i]+=v));const t=sum(c)||1,m=Math.max(...c)||1;
 $('#notas').innerHTML=`<div class="col">${c.map((v,i)=>`<div><b>${loc(v/t*100,0)}%</b><span style="height:${v/m*75}%;background:${i<2?'var(--co)':i===2?'var(--sl)':'var(--ac)'}"></span><small>${i+1}★</small></div>`).join('')}</div>`;
 $('#l-nota').innerHTML=`<b>${loc((c[0]+c[1]+c[2])/t*100,0)}%</b> das avaliações têm 3 estrelas ou menos e <b>${loc((c[0]+c[1])/t*100,0)}%</b> têm só 1 ou 2.`;
}
function tabela(b){
 const L=[...new Set(b.map(r=>r.hotel))].map(id=>{const rr=b.filter(r=>r.hotel===id),nn=DADOS.notas.filter(n=>n.hotel===id&&ok(n)),c=[0,0,0,0,0];nn.forEach(n=>n.c.forEach((v,i)=>c[i]+=v));
  const q=agg(rr);return{id,nome:H[id].nome,tier:H[id].tier,rec:q.rec,o:q.o,a:q.a,v:q.v,rgi:q.v/q.comp*100,n:nota(nn),b:(c[0]+c[1])/(sum(c)||1)*100}});
 L.sort((x,y)=>(x[S.ord]>y[S.ord]?1:-1)*S.dir);
 const K=[['nome','Hotel'],['tier','Categoria'],['rec','Receita'],['o','Ocupação'],['a','Diária'],['v','RevPAR'],['rgi','RGI'],['n','Nota'],['b','1–2★']];
 $('#thead').innerHTML='<tr>'+K.map(k=>`<th class="${k[0]==='nome'||k[0]==='tier'?'':'n'}"><button data-o="${k[0]}">${k[1]}${S.ord===k[0]?(S.dir>0?' ▲':' ▼'):''}</button></th>`).join('')+'</tr>';
 $('#thead').onclick=e=>{const b=e.target.closest('[data-o]');if(b){S.dir=S.ord===b.dataset.o?-S.dir:1;S.ord=b.dataset.o;tabela(b2())}};
 $('#corpo').innerHTML=L.map(l=>`<tr class="${S.hotel===l.id?'sel':''}"><td><button class="nm" data-h="${l.id}">${l.nome}</button></td><td><i class="pt" style="background:${COR[l.tier]}"></i> ${TN[l.tier]}</td><td class="n">${mi(l.rec)}</td><td class="n">${loc(l.o,1)}%</td><td class="n">${usd(l.a)}</td><td class="n">${usd(l.v)}</td><td class="n"><div class="rg">${l.rgi<100?'⚠':''}<i style="width:${Math.min(l.rgi,140)/2}px;background:${l.rgi<100?'var(--co)':'var(--ac)'}"></i><b>${loc(l.rgi,0)}</b></div></td><td class="n">${loc(l.n,2)}</td><td class="n">${loc(l.b,0)}%</td></tr>`).join('');
}
const b2=()=>DADOS.mensal.filter(ok);

function cidade(b){
 const hs=[...new Set(b.map(r=>r.hotel))].map(id=>{const q=agg(b.filter(r=>r.hotel===id));return{id,...q,rgi:q.v/q.comp*100}}).sort((x,y)=>TIERS.indexOf(H[x.id].tier)-TIERS.indexOf(H[y.id].tier)||y.v-x.v);
 if(!hs.length){$('#cidade').innerHTML='';return}
 const Hh=520,solo=390,mx=Math.max(...hs.map(h=>h.v)),gap=12,lg=hs.map(h=>30+H[h.id].quartos*.2),tot=sum(lg)+gap*(hs.length-1),W=Math.max(1000,tot+100);
 let x=(W-tot)/2,g=`<circle cx="${W-110}" cy="80" r="30" fill="var(--lua)" opacity=".9"/>`;
 for(let i=0;i<26;i++)g+=`<circle cx="${(i*197)%(W-50)+25}" cy="${(i*83)%190+20}" r="1.4" fill="var(--htx)" opacity=".35"/>`;
 hs.forEach((h,i)=>{const w=lg[i],ht=80+h.v/mx*(solo-170),y=solo-ht,s=S.hotel===h.id,cor=COR[H[h.id].tier],cl=Math.max(2,Math.floor(w/14)),lw=(w-14)/cl,rw=Math.floor((ht-26)/18),bd=h.rgi>=100?'var(--ac)':'var(--co)',cx=x+w/2,fade=S.hotel&&!s?.35:1;
  let j='';for(let r=0;r<rw;r++)for(let c=0;c<cl;c++){const k=(((i*131+r*31+c*17)*2654435761)>>>0)%1000/10;j+=`<rect x="${(x+7+c*lw).toFixed(1)}" y="${y+16+r*18}" width="${(lw-4).toFixed(1)}" height="10" rx="1.5" fill="${k<h.o?'var(--luz)':'var(--apag)'}"/>`}
  g+=`<g data-h="${h.id}" tabindex="0" role="button" aria-label="${H[h.id].nome}, ${TN[H[h.id].tier]}, RGI ${loc(h.rgi,0)}" style="cursor:pointer" opacity="${fade}"><rect x="${x}" y="${y}" width="${w}" height="${ht}" rx="4" fill="${cor}" fill-opacity=".3" stroke="${s?'var(--tx)':cor}" stroke-width="${s?4:2}"/>${j}<line x1="${cx}" x2="${cx}" y1="${y}" y2="${y-24}" stroke="var(--htx)" stroke-width="2"/><path d="M${cx} ${y-24}l20 6-20 6z" fill="${bd}"/><text x="${cx}" y="${y-30}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--htx)">${loc(h.rgi,0)}</text><text transform="translate(${cx+4} ${solo+10}) rotate(90)" font-size="12" fill="var(--htx)">${esc(H[h.id].nome.length>21?H[h.id].nome.slice(0,20)+'…':H[h.id].nome)}</text></g>`;
  x+=w+gap});
 g=`<rect x="0" y="${solo}" width="${W}" height="${Hh-solo}" fill="var(--agua)"/><line x1="0" x2="${W}" y1="${solo}" y2="${solo}" stroke="var(--htx)" opacity=".4"/>`+[0,1,2,3].map(k=>`<path d="M0 ${solo+34+k*11}q30-6 60 0${'t60 0'.repeat(Math.ceil(W/60))}" stroke="var(--htx)" opacity=".18" fill="none"/>`).join('')+g;
 $('#cidade').innerHTML=`<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Skyline de Port Alder: cada prédio é um hotel">${g}</svg>`;
 const sv=$('#cidade svg');
 $('#dica-rolar').hidden=false;
 sv.onmouseover=e=>{const c=e.target.closest('[data-h]');if(c){const h=hs.find(k=>k.id===c.dataset.h);tip(e,`<b>${H[h.id].nome}</b> · ${TN[H[h.id].tier]}<br>RevPAR: ${usd(h.v)}<br>Ocupação: ${loc(h.o,1)}%<br>RGI: ${loc(h.rgi,0)}`)}};
 sv.onmousemove=e=>{if(!tt.hidden)tip(e,tt.innerHTML)};sv.onmouseout=notip;
 const v=hs.filter(h=>h.rgi>=100).length,top=hs.reduce((a,c)=>c.v>a.v?c:a);
 $('#l-cidade').innerHTML=`<b>${v} de ${hs.length}</b> hotéis estão com bandeira verde (RGI de 100 ou mais). O prédio mais alto é o <b>${H[top.id].nome}</b>, com RevPAR de ${usd(top.v)}. Clique num prédio para ver só aquele hotel.`;
}
function render(){
 marca();const b=b2(),rows=b.filter(selH);
 $('#vazio').hidden=rows.length>0;$('#conteudo').hidden=!rows.length;
 $('#resumo').textContent='Mostrando '+(S.hotel?H[S.hotel].nome:[...new Set(b.map(r=>r.hotel))].length+' hotéis')+' · '+(S.ano==='todos'?'2027 e 2028':S.ano)+' · '+(S.tier==='todos'?'todas as categorias':'categoria '+TN[S.tier]);
 if(!rows.length)return;
 const ag=agg(rows),rgi=ag.v/ag.comp*100;
 $('#kpis').innerHTML=[['Receita total',mi(ag.rec),'quartos, em dólares'],['Ocupação',loc(ag.o,1)+'%','quartos vendidos ÷ disponíveis'],[T('ADR'),usd(ag.a),'receita ÷ quartos vendidos'],[T('RevPAR'),usd(ag.v),'receita por quarto disponível'],['Nota dos hóspedes',loc(nota(DADOS.notas.filter(x=>ok(x)&&selH(x))),2)+' ★','média das avaliações']].map(k=>`<div class="kpi"><span class="n">${k[0]}</span><strong>${k[1]}</strong><small>${k[2]}</small></div>`).join('')+`<div class="kpi rgi"><span class="n">${T('RGI')} contra concorrentes</span>${gauge(rgi)}<strong style="text-align:center">${loc(rgi,0)}</strong><small style="text-align:center">100 = igual aos concorrentes</small></div>`;
 cidade(b);linha(rows);mapa(b);decisoes();motivos();tabela(b);
}
$('#demo').hidden=!DADOS.meta.demo;
controles();render();

/* ===== Tour animado ===== */
const TOUR=[
{id:'intro',alvo:'.hero',t:'Bem-vindo ao painel',x:'Este painel mostra, em três perguntas, como estão os 14 hotéis de Port Alder. Vou apresentar cada parte da página, uma de cada vez. Você pode pausar, voltar e clicar nos pontinhos para pular de passo.'},
{id:'predios',alvo:'#cidade',t:'A cidade de prédios',x:'Cada prédio é um hotel. A altura mostra o RevPAR, a receita por quarto disponível. A largura mostra quantos quartos o hotel tem. As janelas acesas mostram a ocupação: sete janelas acesas em cada dez significam cerca de 70% dos quartos vendidos. A bandeira no topo traz o RGI, que compara o hotel com os concorrentes: verde é 100 ou mais, vermelha é abaixo de 100. A cor do prédio é a categoria.'},
{id:'filtros',alvo:'.barra',t:'A barra de filtros',x:'Aqui você escolhe o ano e a categoria dos hotéis. Para demonstrar, escolhi 2028 e a categoria Luxo: veja os prédios e os números mudarem. O botão Limpar filtros volta tudo ao começo.',est:{ano:'2028',tier:'luxury'}},
{id:'isolar',alvo:'#cidade',t:'Isolando um hotel',x:'Clicar num prédio isola aquele hotel. Os outros prédios ficam apagados e todos os números da página passam a ser só dele. Clicar de novo no mesmo prédio desfaz. Também funciona clicando numa bolha do mapa ou no nome na tabela.',est:{ano:'2028',tier:'luxury',hotel:1}},
{id:'kpis',alvo:'#kpis',t:'Os seis indicadores',x:'Aqui estão a receita total, a ocupação, a diária média, o RevPAR, a nota dos hóspedes e o RGI. Todos são calculados a partir dos dados. O RGI aparece num medidor: com o ponteiro para a direita do meio, o hotel fatura mais que a concorrência.'},
{id:'linha',alvo:'#linha',up:'.card',t:'Receita por quarto, mês a mês',x:'A linha verde mostra os hotéis do filtro e a linha tracejada mostra os concorrentes diretos. Quando a verde está acima da tracejada, o hotel fatura mais por quarto que a concorrência. Passe o mouse sobre o gráfico para ver os valores de cada mês.'},
{id:'mapa',alvo:'#mapa',up:'.card',t:'Quem cobra caro e quem enche',x:'Cada bolha é um hotel. Para a direita, o hotel cobra mais caro que os concorrentes. Para cima, ele está mais cheio. As linhas tracejadas marcam 100, que significa igual ao mercado. O canto de cima à direita é o melhor. O canto de baixo à direita, caro e vazio, indica preço alto demais.'},
{id:'decisoes',alvo:'#decisoes',up:'.card',t:'Mexer no preço funciona?',x:'Toda semana o hotel decide aumentar, manter ou reduzir o preço. Cada barra mostra o que aconteceu na semana seguinte: verde é melhor, cinza é igual e vermelho é pior. Cuidado: isso mostra o que aconteceu, mas não prova que o preço causou o resultado.'},
{id:'motivos',alvo:'#motivos',up:'.duo',t:'O que dizem os hóspedes',x:'À esquerda estão os onze motivos que originam as avaliações: verde para os positivos, cinza para os mistos e vermelho para os negativos. À direita, quantas avaliações receberam cada nota, de uma a cinco estrelas.'},
{id:'tabela',alvo:'#thead',up:'.card',t:'Hotéis em detalhe',x:'A tabela ordena os hotéis pelo RGI, dos que mais perdem para os que mais ganham da concorrência. O símbolo de alerta marca RGI abaixo de 100. Clique num cabeçalho para reordenar e no nome de um hotel para isolá-lo.'},
{id:'fim',alvo:'.rodape',t:'Fonte dos dados e aviso',x:'A fonte é o conjunto Nice Rooms, que é sintético: os hotéis, a cidade e os números são fictícios, então as conclusões valem só para Port Alder. Pronto! Para rever qualquer parte, use os botões Ver explicação.'}
];
const tp={i:0,on:false,tm:0,sv:null};
const voz=()=>$('#tour-voz').checked&&window.speechSynthesis;
function tPara(){clearTimeout(tp.tm);if(window.speechSynthesis)speechSynthesis.cancel()}
function tAvanca(){if(tp.i<TOUR.length-1)tIr(tp.i+1);else tPlay(false)}
function tAgenda(p){const pg=$('#tour-prog'),dur=Math.max(6500,p.x.length*65);
 if(voz()){const u=new SpeechSynthesisUtterance(p.t+'. '+p.x);u.lang='pt-BR';u.onend=()=>{if(tp.on)tAvanca()};speechSynthesis.speak(u)}
 else tp.tm=setTimeout(tAvanca,dur);
 pg.style.transition='width '+(voz()?dur*1.5:dur)+'ms linear';pg.style.width='100%'}
function tIr(i){
 tPara();tp.i=Math.max(0,Math.min(TOUR.length-1,i));const p=TOUR[tp.i],e=p.est||{};
 S.ano=e.ano||'todos';S.tier=e.tier||'todos';S.hotel=e.hotel?DADOS.hoteis.find(h=>h.tier===S.tier).id:null;render();
 document.querySelectorAll('.foco').forEach(n=>n.classList.remove('foco'));
 let el=document.querySelector(p.alvo);if(p.up)el=el.closest(p.up)||el;el.classList.add('foco');
 el.scrollIntoView({behavior:'smooth',block:el.offsetHeight>innerHeight*.6?'start':'center'});
 $('#tour-n').textContent='Passo '+(tp.i+1)+' de '+TOUR.length;$('#tour-t').textContent=p.t;$('#tour-p').textContent=p.x;
 $('#tour-pts').innerHTML=TOUR.map((_,k)=>`<button data-k="${k}" class="${k===tp.i?'on':''}" aria-label="Ir ao passo ${k+1}"></button>`).join('');
 const pg=$('#tour-prog');pg.style.transition='none';pg.style.width='0';void pg.offsetWidth;
 if(tp.on)tAgenda(p);
}
function tPlay(on){tp.on=on;$('#tour-play').textContent=on?'⏸ Pausar':'▶ Continuar';if(on)tIr(tp.i);else tPara()}
function tAbre(id){const k=TOUR.findIndex(p=>p.id===id);tp.sv={ano:S.ano,tier:S.tier,hotel:S.hotel};$('#tour').hidden=false;tp.on=true;$('#tour-play').textContent='⏸ Pausar';tIr(Math.max(0,k))}
function tFecha(){tPara();tp.on=false;$('#tour').hidden=true;document.querySelectorAll('.foco').forEach(n=>n.classList.remove('foco'));if(tp.sv){Object.assign(S,tp.sv);tp.sv=null;render()}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tour]');if(b)tAbre(b.dataset.tour)});
$('#tour-x').onclick=tFecha;$('#tour-ant').onclick=()=>tIr(tp.i-1);$('#tour-prox').onclick=()=>tIr(tp.i+1);
$('#tour-play').onclick=()=>tPlay(!tp.on);$('#tour-voz').onchange=()=>{if(tp.on)tIr(tp.i)};
$('#tour-pts').onclick=e=>{const b=e.target.closest('button');if(b)tIr(+b.dataset.k)};
document.addEventListener('keydown',e=>{if($('#tour').hidden)return;if(e.key==='Escape')tFecha();if(e.key==='ArrowRight')tIr(tp.i+1);if(e.key==='ArrowLeft')tIr(tp.i-1)});
