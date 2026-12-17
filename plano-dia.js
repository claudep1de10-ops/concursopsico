/* Plano detalhado do dia: tópicos do tema de hoje distribuídos conforme o tempo disponível.
   Guarda só dias[hoje].tempo (minutos) e dias[hoje].top (tópicos marcados). Não altera blocos, horas nem sequência. */
(function(){
'use strict';
/* tema do roteiro (texto exato) -> grupos [título, [tópicos]] */
const SUB={
 'Psicologia geral, experimental e pesquisa (metodologia, ética, estatística).':[
  ['1. Psicologia Geral',['História e surgimento da Psicologia','Escolas psicológicas','Behaviorismo: conceitos fundamentais','Condicionamento clássico e operante','Habituação e sensibilização','Memória, aprendizagem, percepção, atenção e emoção']],
  ['2. Psicologia Experimental',['O que é Psicologia Experimental','Método científico','Experimentos psicológicos','Variáveis independentes e dependentes','Grupo experimental e grupo controle','Hipóteses e controle de variáveis']],
  ['3. Pesquisa em Psicologia',['Metodologia científica','Pesquisa qualitativa e quantitativa','Tipos de pesquisa','Ética em pesquisa com seres humanos','Estatística descritiva e inferencial','Média, mediana, moda, variância e desvio-padrão','Correlação e causalidade']]
 ]
};
const TEMPOS=[[60,'1 h'],[120,'2 h'],[180,'3 h'],[240,'4 h']];
const iso=()=>D.iso(D.today());
const tempo=()=>{ const v=+Store.getp(['dias',iso(),'tempo']); return TEMPOS.some(x=>x[0]===v)?v:240; };
/* minutos de cada bloco para o tempo T (blocos em múltiplos de 5; o estudo de fonte fica com o que sobra) */
function escala(T){ const B=Data.blocos, base=B.reduce((a,b)=>a+b[1],0), m=B.map((b,i)=>i?Math.max(5,Math.round(b[1]*T/base/5)*5):0);
  m[0]=Math.max(5,T-m.reduce((a,x)=>a+x,0)); return m; }
/* reparte o total em passos de 5 min, proporcional aos pesos (maior resto) */
function reparte(total,pesos){ const u=Math.round(total/5), s=pesos.reduce((a,x)=>a+x,0), q=pesos.map(p=>u*p/s), r=q.map(Math.floor); let falta=u-r.reduce((a,x)=>a+x,0);
  q.map((x,i)=>[x-r[i],i]).sort((a,b)=>b[0]-a[0]).forEach(p=>{ if(falta>0){ r[p[1]]++; falta--; } }); return r.map(x=>x*5); }
const hh=T=>T%60?T+' min':(T/60)+' h';

function card(){
  const tm=D.tema(D.today()); let tema=null; for(const x of tm.itens){ if(SUB[x[1]]){ tema=x[1]; break; } }
  if(!tema) return '';
  const G=SUB[tema], T=tempo(), m=escala(T), mg=reparte(m[0],G.map(g=>g[1].length)), ck=Store.getp(['dias',iso(),'top'])||{};
  let tot=0, ok=0; G.forEach((g,gi)=>g[1].forEach((t,ti)=>{ tot++; if(ck[gi+'-'+ti]) ok++; }));
  const chips='<div class="chips" role="group" aria-label="Tempo disponível hoje">'+TEMPOS.map(x=>'<button type="button" class="chip" data-act="pd-tempo" data-arg="'+x[0]+'" aria-pressed="'+(x[0]===T)+'">'+x[1]+'</button>').join('')+'</div>';
  const fonte=G.map((g,gi)=>'<div class="pd-g"><div class="pd-gh"><b>'+UI.esc(g[0])+'</b><span>'+mg[gi]+' min</span></div><ul class="list">'+g[1].map((t,ti)=>{ const on=!!ck[gi+'-'+ti];
      return '<li><button type="button" class="li pd-li'+(on?' ok':'')+'" data-act="pd-top" data-arg="'+gi+'-'+ti+'" aria-pressed="'+on+'"><span class="pd-ck" aria-hidden="true">'+(on?UI.ic('check'):'')+'</span><div class="grow t">'+UI.esc(t)+'</div></button></li>'; }).join('')+'</ul></div>').join('');
  const resto=Data.blocos.slice(1).map((b,i)=>'<li><div class="li"><div class="grow"><div class="t">'+UI.esc(b[0])+' · '+m[i+1]+' min</div><div class="s">'+UI.esc(b[2])+'</div></div></div></li>').join('');
  const body='<p class="sub">Quanto tempo você tem hoje?</p>'+chips+UI.bar(Math.round(ok*100/tot),'teal')+
    '<div class="pd-h"><b>Estudo de fonte · '+m[0]+' min</b></div>'+fonte+
    '<div class="pd-h"><b>Depois da leitura</b></div><ul class="list">'+resto+'</ul>'+
    (T<240?'<p class="sub">Com menos tempo, cada bloco encolhe. O que não couber hoje continua amanhã.</p>':'');
  return UI.card({id:'h-ver',title:'O que ver hoje',sum:ok+' de '+tot+' tópicos · '+hh(T),body});
}

/* ação dos botões (encaixa antes do despachante original) */
const A=App.act; App.act=function(a,arg,el){
  if(a==='pd-tempo'){ Store.setp(['dias',iso(),'tempo'],+arg); App.render(true); return; }
  if(a==='pd-top'){ const p=['dias',iso(),'top',arg]; Store.setp(p,!Store.getp(p)); App.render(true); return; }
  return A.apply(this,arguments); };

/* o card entra logo antes de "Plano de hoje" */
Screens.hoje.plano=(function(old){ return function(){ const r=old.apply(this,arguments);
  if(typeof r.body==='string'){ const c=card(); if(c){ const i=r.body.indexOf('data-card="h-plano"'), j=i<0?-1:r.body.lastIndexOf('<section',i); r.body=j<0?c+r.body:r.body.slice(0,j)+c+r.body.slice(j); } }
  return r; }; })(Screens.hoje.plano);

const css=document.createElement('style'); css.textContent=
'.pd-h{margin:16px 0 6px;font-size:14px;color:var(--txt2d)}'+
'.pd-g{margin:8px 0 4px}.pd-gh{display:flex;justify-content:space-between;gap:8px;align-items:baseline;padding:6px 2px;border-bottom:1px solid var(--line)}'+
'.pd-gh span{font-size:13px;color:var(--txt2d);font-variant-numeric:tabular-nums;white-space:nowrap}'+
'.pd-li{width:100%;text-align:left;background:none;border:0;font:inherit;color:inherit;cursor:pointer;align-items:center;gap:12px;min-height:48px}'+
'.pd-ck{flex:none;width:24px;height:24px;border-radius:8px;border:2px solid var(--line);display:flex;align-items:center;justify-content:center;background:var(--card);transition:background var(--t),border-color var(--t)}'+
'.pd-ck svg{width:16px;height:16px;stroke:#fff}'+
'.pd-li.ok .pd-ck{background:var(--pri);border-color:var(--pri)}.pd-li.ok .t{text-decoration:line-through;opacity:.6}';
document.head.appendChild(css);
})();
