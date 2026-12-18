/* Camada visual: anel de progresso do dia (Hoje), calendário de estudo (Dados › Evolução) e mapa de lacunas em escala de cor (Edital › Lacunas).
   Só lê dados e troca o desenho; não grava nada. Para desligar, tire a linha do visual.js no index.html. */
(function(){
'use strict';
if(typeof Screens==='undefined'||typeof UI==='undefined'||typeof Store==='undefined') return;
const E=s=>UI.esc(s);
const plural=(n,a,b)=>n+' '+(n===1?a:b);
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];

/* ---------- anel de progresso (SVG) ---------- */
let ultimo=null;                                   /* último % mostrado: o anel só anima quando o valor muda */
function anel(pct,tam,esp,de){
  const R=(tam-esp)/2, C=2*Math.PI*R, off=v=>(C*(1-v/100)).toFixed(2);
  return '<svg class="vz-svg" width="'+tam+'" height="'+tam+'" viewBox="0 0 '+tam+' '+tam+'" aria-hidden="true">'+
    '<circle class="vz-tr" cx="'+tam/2+'" cy="'+tam/2+'" r="'+R+'" stroke-width="'+esp+'"/>'+
    '<circle class="vz-bar" cx="'+tam/2+'" cy="'+tam/2+'" r="'+R+'" stroke-width="'+esp+'" stroke-dasharray="'+C.toFixed(2)+'" style="--de:'+off(de)+';--ate:'+off(pct)+'"/></svg>'; }

/* ---------- Hoje: anel no lugar da barra do "Plano de hoje" ---------- */
function anelHoje(body){
  const i=body.indexOf('data-card="h-plano"'); if(i<0) return body;
  const fim=body.indexOf('</section>',i); if(fim<0) return body;
  let sec=body.slice(i,fim);
  const re=/<div class="bar teal"[^>]*aria-valuenow="(\d+)"[^>]*><i[^>]*><\/i><\/div>/, m=re.exec(sec); if(!m) return body;
  const pct=+m[1], c=/(\d+) de (\d+) tópicos/.exec(sec), ok=c?+c[1]:null, tot=c?+c[2]:null;
  const de=ultimo==null?0:ultimo, subiu100=pct>=100&&de<100; ultimo=pct;
  const falta=tot!=null?tot-ok:null;
  const html='<div class="vz-day'+(pct>=100?' done':'')+(subiu100?' pop':'')+'" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso dos tópicos de hoje">'+
    '<div class="vz-ring">'+anel(pct,72,9,de)+'<b>'+(pct>=100?UI.ic('check'):pct+'%')+'</b></div>'+
    '<div class="vz-day-t"><b>'+(tot!=null?ok+' de '+tot+' tópicos':pct+'% dos tópicos')+'</b><span>'+(pct>=100?'Tudo feito por hoje.':falta!=null?plural(falta,'tópico restante','tópicos restantes')+' no plano de hoje.':'Marque os tópicos ao estudar.')+'</span></div></div>';
  sec=sec.replace(re,html);
  return body.slice(0,i)+sec+body.slice(fim); }
if(Screens.hoje&&Screens.hoje.plano) Screens.hoje.plano=(function(old){ return function(){ const r=old.apply(this,arguments); if(r&&typeof r.body==='string') r.body=anelHoje(r.body); return r; }; })(Screens.hoje.plano);

/* ---------- Calendário de estudo ---------- */
const pad=n=>(n<10?'0':'')+n, isoDe=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const mk=i=>new Date(+i.slice(0,4),+i.slice(5,7)-1,+i.slice(8,10));
const soma=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
function atividade(){ const A={}, add=(d,n)=>{ if(typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)) A[d]=(A[d]||0)+(n||1); };
  const D0=Store.data||{};
  Object.values(D0.questoes||{}).forEach(q=>(q&&q.hist||[]).forEach(h=>h&&add(h.d)));
  Object.values(D0.flashcards||{}).forEach(c=>(c&&c.hist||[]).forEach(h=>h&&add(h.d)));
  Object.values(D0.revisoes||{}).forEach(c=>(c&&c.hist||[]).forEach(h=>h&&add(h.d)));
  Object.entries(D0.dias||{}).forEach(([d,v])=>{ if(!v) return; const b=Object.values(v.blocos||{}).filter(Boolean).length+Object.values(v.top||{}).filter(Boolean).length; if(b) add(d,b); });
  try{ Sim.feitos().forEach(x=>add(x.data,10)); }catch(e){}
  return A; }
const nivel=n=>n<=0?0:n<5?1:n<15?2:n<30?3:4;
/* sequência de dias com atividade (domingo sem estudo não quebra); usada no calendário e no Perfil */
function sequencia(A,hoje){ let c=new Date(hoje); if(!A[isoDe(c)]) c=soma(c,-1); let seq=0;
  for(let k=0;k<800;k++){ if(A[isoDe(c)]) seq++; else if(c.getDay()!==0) break; c=soma(c,-1); }
  return seq; }
/* resumo para o Perfil: só leitura */
window.EstudoResumo=function(){ const A=atividade(), t=D.today(), hoje=new Date(t.getFullYear(),t.getMonth(),t.getDate()), hj=isoDe(hoje);
  return {seq:sequencia(A,hoje),dias:Object.keys(A).filter(i=>A[i]>0&&i<=hj).length}; };
function calendario(){
  const A=atividade(), hoje=(()=>{ const t=D.today(); return new Date(t.getFullYear(),t.getMonth(),t.getDate()); })(), SEM=20;
  const dow=(hoje.getDay()+6)%7, ini=soma(hoje,-dow-(SEM-1)*7);
  let cel='', rot='', ativos=0, ant=-1;
  for(let w=0;w<SEM;w++){ const seg=soma(ini,w*7); rot+='<span>'+(seg.getMonth()!==ant?MES[seg.getMonth()]:'')+'</span>'; ant=seg.getMonth();
    for(let k=0;k<7;k++){ const d=soma(seg,k), i=isoDe(d), fut=d>hoje, n=A[i]||0; if(n&&!fut) ativos++;
      cel+='<i class="l'+(fut?'f':nivel(n))+(i===isoDe(hoje)?' hj':'')+'" title="'+i.slice(8)+'/'+i.slice(5,7)+(fut?'':' · '+(n?plural(n,'atividade','atividades'):'sem atividade'))+'"></i>'; } }
  const seq=sequencia(A,hoje);
  let sem=0; for(let k=0;k<=dow;k++) if(A[isoDe(soma(hoje,-k))]) sem++;
  const kpi=(v,l,s)=>'<div class="kpi"><b>'+v+'</b><span>'+l+'</span>'+(s?'<small>'+s+'</small>':'')+'</div>';
  return UI.card({id:'vz-cal',title:'Calendário de estudo',sum:'Últimas '+SEM+' semanas. Quanto mais escuro o quadrado, mais atividade no dia.',body:
    '<div class="dp-g">'+kpi(seq,'dias seguidos','a sequência pula domingos')+kpi(sem,'dias nesta semana')+kpi(ativos,'dias estudados','nas últimas '+SEM+' semanas')+'</div>'+
    '<div class="vz-cal-w" role="img" aria-label="Calendário de estudo das últimas '+SEM+' semanas: '+ativos+' dias com atividade"><div class="vz-cal-m" style="--w:'+SEM+'">'+rot+'</div><div class="vz-cal" style="--w:'+SEM+'">'+cel+'</div></div>'+
    '<div class="vz-leg"><span>menos</span><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>mais</span></div>'+
    '<p class="note">Conta questões, revisões, flashcards, blocos e tópicos marcados e simulados.</p>'}); }
if(Screens.desempenho&&Screens.desempenho.evolucao) Screens.desempenho.evolucao=(function(old){ return function(){ const r=old.apply(this,arguments);
  if(r&&typeof r.body==='string'){ const i=r.body.indexOf('data-card="dp-k"'), j=i<0?-1:r.body.lastIndexOf('<section',i); if(j>=0) r.body=r.body.slice(0,j)+calendario()+r.body.slice(j); }
  return r; }; })(Screens.desempenho.evolucao);

/* ---------- Edital › Lacunas: resumo por disciplina (anéis) + quadrinhos em escala de cor ---------- */
function resumoEixos(){ if(typeof avgOf!=='function'||!Data.eixos) return '';
  return '<div class="vz-eixos">'+Object.keys(Data.eixos).map(k=>{ const e=Data.eixos[k], n=e.assuntos.length, firmes=e.assuntos.filter(a=>{ const v=avgOf(a[0]); return v!=null&&v>=2; }).length, pct=n?Math.round(firmes*100/n):0;
    return '<div class="vz-ex"><div class="vz-ring">'+anel(pct,64,8,0)+'<b>'+pct+'%</b></div><div class="vz-day-t"><b>'+E(e.curto)+'</b><span>'+firmes+' de '+n+' firmes</span></div></div>'; }).join('')+'</div>'; }
if(Screens.edital&&Screens.edital.lacunas) Screens.edital.lacunas=(function(old){ return function(){ const r=old.apply(this,arguments);
  if(r&&typeof r.body==='string'){ const i=r.body.indexOf('<div class="legend">'); if(i>=0) r.body=r.body.slice(0,i)+resumoEixos()+r.body.slice(i);
    r.body=r.body.replace('Vermelho 0–1 (fraco)','0–1 fraco').replace('Amarelo 1–2 (em construção)','1–2 em construção').replace('Verde 2–3 (firme)','2–3 firme'); }
  return r; }; })(Screens.edital.lacunas);

/* ---------- estilos ---------- */
const css=document.createElement('style'); css.textContent=
/* anel */
'.vz-svg{display:block;transform:rotate(-90deg)}.vz-tr{fill:none;stroke:var(--seg-bg,#F0EFEA)}.vz-bar{fill:none;stroke:var(--pri);stroke-linecap:round;stroke-dashoffset:var(--ate);animation:vz-ring .9s cubic-bezier(.2,.8,.2,1) both}'+
'@keyframes vz-ring{from{stroke-dashoffset:var(--de)}to{stroke-dashoffset:var(--ate)}}'+
'.vz-ring{position:relative;flex:none;display:grid;place-items:center}.vz-ring b{position:absolute;font-size:var(--fs-b);font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums;display:grid;place-items:center}'+
'.vz-ring b svg{width:26px;height:26px;stroke:var(--pri)}'+
'.vz-day{display:flex;align-items:center;gap:16px;margin:4px 0 16px}.vz-day-t{display:grid;gap:2px;min-width:0}.vz-day-t b{font-size:var(--fs-t);letter-spacing:-.02em}.vz-day-t span{font-size:var(--fs-b);color:var(--txt2d)}'+
'.vz-day.pop .vz-ring{animation:vz-pop .5s ease-out}@keyframes vz-pop{0%{transform:scale(1)}40%{transform:scale(1.14)}100%{transform:scale(1)}}'+
/* calendário */
'.vz-cal-w{margin:6px 0 10px}.vz-cal-m,.vz-cal{display:grid;grid-template-columns:repeat(var(--w),minmax(0,1fr));gap:4px}.vz-cal{grid-template-rows:repeat(7,auto);grid-auto-flow:column}'+
'.vz-cal-m{margin-bottom:4px}.vz-cal-m span{font-size:var(--fs-s);color:var(--txt2d);white-space:nowrap;overflow:visible;line-height:1.2}'+
'.vz-cal i,.vz-leg i{display:block;aspect-ratio:1/1;border-radius:4px;background:var(--seg-bg,#F0EFEA)}'+
'.vz-cal i.l1,.vz-leg i.l1{background:rgba(95,70,231,.25)}.vz-cal i.l2,.vz-leg i.l2{background:rgba(95,70,231,.5)}.vz-cal i.l3,.vz-leg i.l3{background:rgba(95,70,231,.75)}.vz-cal i.l4,.vz-leg i.l4{background:#5F46E7}'+
'html[data-tema=noite] .vz-cal i.l1,html[data-tema=noite] .vz-leg i.l1{background:rgba(139,120,245,.28)}html[data-tema=noite] .vz-cal i.l2,html[data-tema=noite] .vz-leg i.l2{background:rgba(139,120,245,.5)}html[data-tema=noite] .vz-cal i.l3,html[data-tema=noite] .vz-leg i.l3{background:rgba(139,120,245,.75)}html[data-tema=noite] .vz-cal i.l4,html[data-tema=noite] .vz-leg i.l4{background:#8B78F5}'+
'.vz-cal i.lf{background:none}.vz-cal i.hj{box-shadow:0 0 0 2px var(--card),0 0 0 3.5px var(--txt2d)}'+
'.vz-leg{display:flex;align-items:center;gap:4px;justify-content:flex-end;font-size:var(--fs-s);color:var(--txt2d);margin:0 0 6px}.vz-leg i{width:14px;aspect-ratio:auto;height:14px}.vz-leg span{margin:0 4px}'+
/* lacunas */
'.vz-eixos{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:0 0 18px}.vz-ex{display:flex;align-items:center;gap:12px;padding:12px;border:1px solid var(--line);border-radius:18px}.vz-ex .vz-day-t b{font-size:var(--fs-b)}.vz-ex .vz-day-t span{font-size:var(--fs-s)}'+
'html .page.t-edital .tile{transition:transform var(--t);animation:vz-in .35s ease-out both}html .page.t-edital .tile:active{transform:scale(.97)}'+
'html .page.t-edital .tile.n{background:transparent;border:1px dashed var(--line);color:var(--txt2d)}'+
'html .page.t-edital .tile.r{background:#F3F1FF;border-color:#E2DDFB}html .page.t-edital .tile.y{background:#C9C0FA;border-color:#B7ABFA;color:#1D1550}html .page.t-edital .tile.y .sub{color:#1D1550}'+
'html .page.t-edital .tile.g{background:#5F46E7;border-color:#5F46E7;color:#fff}html .page.t-edital .tile.g .sub{color:#E6E2FB}'+
'html[data-tema=noite] .page.t-edital .tile.r{background:#22222E;border-color:#33334A}html[data-tema=noite] .page.t-edital .tile.y{background:#3B3380;border-color:#4A3FA0;color:#ECECF3}html[data-tema=noite] .page.t-edital .tile.y .sub{color:#D2C9FF}'+
'html[data-tema=noite] .page.t-edital .tile.g{background:#6C56EA;border-color:#6C56EA;color:#fff}'+
'html .sw.n{background:transparent;border:1px dashed var(--line)}html .sw.r{background:#F3F1FF;border-color:#E2DDFB}html .sw.y{background:#C9C0FA;border-color:#B7ABFA}html .sw.g{background:#5F46E7;border-color:#5F46E7}'+
'html[data-tema=noite] .sw.r{background:#22222E;border-color:#33334A}html[data-tema=noite] .sw.y{background:#3B3380;border-color:#4A3FA0}html[data-tema=noite] .sw.g{background:#6C56EA;border-color:#6C56EA}'+
'@keyframes vz-in{from{opacity:0;transform:translateY(8px) scale(.97)}to{opacity:1;transform:none}}'+
'.page.t-edital .grid-gaps .tile:nth-child(2){animation-delay:.03s}.page.t-edital .grid-gaps .tile:nth-child(3){animation-delay:.06s}.page.t-edital .grid-gaps .tile:nth-child(4){animation-delay:.09s}.page.t-edital .grid-gaps .tile:nth-child(5){animation-delay:.12s}.page.t-edital .grid-gaps .tile:nth-child(n+6){animation-delay:.15s}'+
'@media (prefers-reduced-motion:reduce){.vz-bar,.page.t-edital .tile,.vz-day.pop .vz-ring{animation:none!important}}';
document.head.appendChild(css);
})();
