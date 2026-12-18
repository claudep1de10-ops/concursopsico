/* Plano de hoje, unificado: tema, tópicos, entrega e UM só controle de tempo.
   O tempo escolhido (dias[data].tempo, padrão 240 min) escala os blocos do dia em todas as telas:
   cartão de blocos, mesa do dia, cronômetro e horas contabilizadas. Tópicos marcados: dias[data].top. */
(function(){
'use strict';
/* conteúdo detalhado por tema: vem de plano-conteudo.js (window.PLANO_TEMAS = {"texto exato do tema": [["1. Grupo",["tópico",...]],...]}).
   Entradas mal formadas são ignoradas; temas sem entrada seguem como antes (uma linha). */
const NORM=s=>String(s||'').replace(/\s+/g,' ').trim().toLowerCase(), MAP={};
(function(){ const P=window.PLANO_TEMAS||{}; Object.keys(P).forEach(k=>{ const g=P[k]; if(!Array.isArray(g)) return;
  const ok=g.filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&Array.isArray(x[1])).map(x=>[x[0],x[1].filter(t=>typeof t==='string'&&t.trim())]).filter(x=>x[1].length);
  if(ok.length) MAP[NORM(k)]=ok; }); })();
const sub=x=>MAP[NORM(x)];
const TEMPOS=[[60,'1 h'],[120,'2 h'],[180,'3 h'],[240,'4 h']];
const BASE=Data.blocos.map(b=>b[1]);                       /* minutos originais do guia (240 no total) */
const iso=()=>D.iso(D.today());
const tempoDe=i=>{ const v=+Store.getp(['dias',i,'tempo']); return TEMPOS.some(x=>x[0]===v)?v:240; };
const tempo=()=>tempoDe(iso());
/* minutos de cada bloco para o tempo T (múltiplos de 5; o estudo de fonte fica com o que sobra) */
function escala(T){ const base=BASE.reduce((a,x)=>a+x,0), m=BASE.map((b,i)=>i?Math.max(5,Math.round(b*T/base/5)*5):0);
  m[0]=Math.max(5,T-m.reduce((a,x)=>a+x,0)); return m; }
/* reparte o total em passos de 5 min, proporcional aos pesos (maior resto) */
function reparte(total,pesos){ const u=Math.round(total/5), s=pesos.reduce((a,x)=>a+x,0), q=pesos.map(p=>u*p/s), r=q.map(Math.floor); let falta=u-r.reduce((a,x)=>a+x,0);
  q.map((x,i)=>[x-r[i],i]).sort((a,b)=>b[0]-a[0]).forEach(p=>{ if(falta>0){ r[p[1]]++; falta--; } }); return r.map(x=>x*5); }
const hh=T=>(T/60)+' h';
/* os minutos de Data.blocos passam a valer para o dia de hoje; cada dia guardado usa o seu próprio tempo nas horas */
function aplica(){ const m=escala(tempo()); Data.blocos.forEach((b,i)=>{ b[1]=m[i]; }); }
D.horasDia=function(i){ const b=((Store.data.dias||{})[i]||{}).blocos||{}, m=escala(tempoDe(i)); let s=0; m.forEach((x,k)=>{ if(b[k]) s+=x; });
  /* tempo digitado no Registro do dia vale no lugar da soma dos blocos */
  const v=parseInt((((Store.data.dias||{})[i]||{}).diario||{}).min,10); return v>0?v:s; };
const R=App.render; App.render=function(){ aplica(); return R.apply(this,arguments); };
aplica();

function planoCard(dia){
  const past=!!dia, t=dia||D.today(), d=D.iso(t), n=D.semanaN(t), tm=D.tema(t), T=tempoDe(d), m=escala(T), ck=Store.getp(['dias',d,'top'])||{};
  const soRot=(tm.rot==='Mini-simulado'||tm.rot.indexOf('Revisão leve')===0);
  let tot=0, ok=0, corpo='';
  if(!soRot) corpo+='<p class="sub">'+(past?'Quanto tempo o plano tinha nesse dia?':'Quanto tempo você tem hoje?')+'</p><div class="chips" role="group" aria-label="Tempo disponível hoje">'+TEMPOS.map(x=>'<button type="button" class="chip" data-act="pd-tempo" data-arg="'+d+'|'+x[0]+'" aria-pressed="'+(x[0]===T)+'">'+x[1]+'</button>').join('')+'</div>';
  if(!past) corpo+='<p><b>'+(past?'Nesse dia:':'Hoje:')+'</b> '+(soRot?UI.esc(tm.rot):D.disciplina(t))+'</p>';
  if(!past&&tm.rot&&!soRot) corpo+='<p><span class="tag">'+UI.esc(tm.rot)+'</span></p>';
  const lis=[];
  tm.itens.forEach(x=>{ const G=sub(x[1]);
    if(!G){ if(!past) lis.push('<li><div class="li" style="align-items:flex-start">'+UI.eixoTag(x[0])+'<div class="grow">'+UI.esc(x[1])+'</div></div></li>'); return; }
    const mg=reparte(m[0],G.map(g=>g[1].length));
    G.forEach((g,gi)=>g[1].forEach((q,ti)=>{ tot++; if(ck[gi+'-'+ti]) ok++; }));
    lis.push('<li class="pd-blk"><div class="pd-h"><b>Estudo de fonte · '+m[0]+' min</b></div>'+G.map((g,gi)=>'<div class="pd-g"><div class="pd-gh"><b>'+UI.esc(g[0])+'</b><span>'+mg[gi]+' min</span></div><ul class="list">'+g[1].map((q,ti)=>{ const on=!!ck[gi+'-'+ti];
      return '<li><button type="button" class="li pd-li'+(on?' ok':'')+'" data-act="pd-top" data-arg="'+d+'|'+gi+'-'+ti+'" aria-pressed="'+on+'"><span class="pd-ck" aria-hidden="true">'+(on?UI.ic('check'):'')+'</span><div class="grow t">'+UI.esc(q)+'</div></button></li>'; }).join('')+'</ul></div>').join('')+'</li>'); });
  if(tot) corpo+=UI.bar(Math.round(ok*100/tot),'teal');
  if(lis.length) corpo+='<ul class="list">'+lis.join('')+'</ul>';
  else if(n>=1&&n<=10&&!tm.rot&&t.getDay()!==0) corpo+='<p class="sub">Sem tema de conteúdo neste dia. Use o tempo para pendências e pontos fracos.</p>';
  if(n>=1&&n<=10) corpo+='<p class="sub">Entrega da semana '+n+': '+UI.esc((Data.roteiro.semanas[n-1].entrega||[]).join(' '))+'</p>';
  if(!soRot&&T<240) corpo+='<p class="sub">Com menos tempo, todos os blocos do dia encolhem. O que não couber hoje continua amanhã.</p>';
  corpo+=UI.btn({label:'Ver semana',act:'goto',arg:'roteiro/semanas',cls:'sm'});
  return UI.card({id:past?'pd-'+d:'h-plano',title:past?'Plano do dia':'Plano de hoje',sum:soRot?'Tema e entrega do dia':(tot?ok+' de '+tot+' tópicos · ':'')+hh(T)+' disponíveis',body:corpo});
}

const A=App.act; App.act=function(a,arg,el){
  if(a==='pd-tempo'){ const [d,v]=arg.split('|'); Store.setp(['dias',d,'tempo'],+v); App.render(true); return; }
  if(a==='pd-bloco'){ const [d,k]=arg.split('|'), p=['dias',d,'blocos',k]; Store.setp(p,!Store.getp(p)); App.render(true); return; }
  if(a==='pd-top'){ const [d,k]=arg.split('|'), p=['dias',d,'top',k]; Store.setp(p,!Store.getp(p)); App.render(true); return; }
  return A.apply(this,arguments); };

/* troca o cartão "Plano de hoje" original pelo unificado e acerta o título dos blocos */
Screens.hoje.plano=(function(old){ return function(){ const r=old.apply(this,arguments);
  if(typeof r.body==='string'){ const i=r.body.indexOf('data-card="h-plano"'), j=i<0?-1:r.body.lastIndexOf('<section',i), k=j<0?-1:r.body.indexOf('</section>',i);
    if(j>=0&&k>j) r.body=planoCard()+r.body.slice(0,j)+r.body.slice(k+10); /* plano do dia no topo */
    r.body=r.body.replace('Blocos do dia · 240 min','Blocos do dia · '+tempo()+' min'); }
  return r; }; })(Screens.hoje.plano);

/* dias anteriores: plano e blocos dentro do dia, no Roteiro (aba Registro) */
function blocosCard(d){
  const m=escala(tempoDe(d)), b=Store.getp(['dias',d,'blocos'])||{}, q=m.filter((x,k)=>b[k]).length;
  return UI.card({id:'pd-bl-'+d,title:'Blocos do dia',sum:q+' de '+m.length+' blocos feitos',body:'<p class="sub">Toque para marcar ou desmarcar. Se o campo Tempo estudado estiver preenchido, ele vale no lugar da soma.</p><ul class="list">'+Data.blocos.map((x,k)=>{ const on=!!b[k];
    return '<li><button type="button" class="li pd-li'+(on?' ok':'')+'" data-act="pd-bloco" data-arg="'+d+'|'+k+'" aria-pressed="'+on+'"><span class="pd-ck" aria-hidden="true">'+(on?UI.ic('check'):'')+'</span><div class="grow t">'+x[0]+' · '+m[k]+' min</div></button></li>'; }).join('')+'</ul>'});
}
Screens.roteiro.semanas=(function(old){ return function(){ const r=old.apply(this,arguments), p=DiaD.parse(S.detail.roteiro);
  if(p&&r.md&&p.iso<D.iso(D.today())&&(S.dsub.roteiro||'visao')==='visao') { const h=r.md.detail, c=h.indexOf('<section'), k=c<0?h.length:c; r.md.detail=h.slice(0,k)+planoCard(p.t)+blocosCard(p.iso)+h.slice(k); }
  return r; }; })(Screens.roteiro.semanas);

/* caixas de texto crescem junto com o que se escreve */
function cresce(t){ if(!t||t.tagName!=='TEXTAREA'||!t.offsetParent) return; const y=window.scrollY; t.style.height='auto'; t.style.height=Math.max(180,t.scrollHeight+4)+'px'; window.scrollTo(0,y); }
const todas=()=>document.querySelectorAll('textarea').forEach(cresce);
document.addEventListener('input',e=>cresce(e.target));
document.addEventListener('focusin',e=>cresce(e.target));
document.addEventListener('click',()=>setTimeout(todas,60));
const R2=App.render; App.render=function(){ const r=R2.apply(this,arguments); setTimeout(todas,0); return r; };
setTimeout(todas,300);

const css=document.createElement('style'); css.textContent=
'textarea{min-height:180px;resize:vertical}'+
'.pd-h{margin:16px 0 6px;font-size:var(--fs-s);color:var(--txt2d)}.pd-blk{display:block;list-style:none}'+
'.pd-g{margin:8px 0 4px}.pd-gh{display:flex;justify-content:space-between;gap:8px;align-items:baseline;padding:6px 2px;border-bottom:1px solid var(--line)}'+
'.pd-gh span{font-size:var(--fs-s);color:var(--txt2d);font-variant-numeric:tabular-nums;white-space:nowrap}'+
'.pd-li{width:100%;text-align:left;background:none;border:0;font:inherit;color:inherit;cursor:pointer;align-items:center;gap:12px;min-height:48px}'+
'.pd-ck{flex:none;width:24px;height:24px;border-radius:8px;border:2px solid var(--line);display:flex;align-items:center;justify-content:center;background:var(--card);transition:background var(--t),border-color var(--t)}'+
'.pd-ck svg{width:16px;height:16px;stroke:#fff}'+
'.pd-li.ok .pd-ck{background:var(--pri);border-color:var(--pri)}.pd-li.ok .t{text-decoration:line-through;opacity:.6}';
document.head.appendChild(css);
})();
