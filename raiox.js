/* Raio-X do edital e resumo de 1 página por assunto (Bloco 4, item 6).
   Camada por cima do app: só lê dados e desenha; não grava nada no localStorage.
   1) Edital › Raio-X: cruza seus erros e acertos com o peso estimado de cada assunto e mostra onde atacar primeiro.
   2) Edital › (assunto) › Anotar: botão "Resumo de 1 página" que junta edital, anotações, ficha, erros, cartões e revisões
      do assunto, com impressão em A4 (ou copiar o texto).
   O edital não dá peso por assunto. O peso aqui é uma ESTIMATIVA: as questões do eixo (25, 15 ou 10) divididas pela
   prioridade do guia (Alta conta 3, Média 2, Baixa 1). Para desligar, tire a linha do raiox.js no index.html. */
(function(){
'use strict';
if(typeof Screens==='undefined'||typeof UI==='undefined'||typeof Store==='undefined'||typeof App==='undefined'||typeof Data==='undefined'||typeof D==='undefined'||
   typeof Err==='undefined'||typeof Auto==='undefined'||typeof Cad==='undefined'||typeof Rev==='undefined'||typeof findAssunto!=='function'||!Screens.edital) return;
const E=s=>UI.esc(s);
const PESO={'Alta':3,'Média':2,'Baixa':1};
const fmt=x=>(Math.round(x*10)/10).toFixed(1).replace('.',',');
const pc=x=>Math.round(x*100)+'%';
const lim=(s,n,f)=>{ s=String(s==null?'':s).replace(/\s+/g,' ').trim(); if(s.length>n){ if(f) f.c=true; return s.slice(0,n).replace(/\s+\S*$/,'')+'…'; } return s; };

/* ---------- dados ---------- */
function pesoDe(id){ const f=findAssunto(id); if(!f) return 0; const ex=Data.eixos[f.eixo], soma=ex.assuntos.reduce((s,a)=>s+(PESO[a[2]]||2),0); return ex.q*(PESO[f.a[2]]||2)/soma; }
function tipoComum(es){ const n={}; es.forEach(e=>{ if(Err.cl(e)) n[e.tipo]=(n[e.tipo]||0)+1; });
  let t=null; for(const k in n) if(t===null||n[k]>n[t]) t=k; return t===null?'':'T'+(+t+1)+' · '+Data.erros[t][0]; }
function linhas(){ let C={}; try{ if(!Auto.bancoFalta()) C=Auto.contagem(); }catch(e){ C={}; }
  const er={}; Err.lista().forEach(e=>{ if(e.a&&findAssunto(e.a)) (er[e.a]=er[e.a]||[]).push(e); });
  const L=[];
  for(const k in Data.eixos) Data.eixos[k].assuntos.forEach(a=>{ const id=a[0], c=(C[id]||[])[2]||[0,0], n=c[0], ac=c[1], taxa=n>=Auto.MIN?ac/n:null, peso=pesoDe(id), es=er[id]||[];
    L.push({k,id,nome:a[1],prio:a[2],peso,n,taxa,risco:taxa==null?null:peso*(1-taxa),erros:es.length,rever:es.filter(x=>!x.rev).length,tipo:tipoComum(es)}); });
  return L; }
const faixa=t=>t<0.4?['warn','fraco']:t<0.6?['warn','em construção']:t<0.8?['nt','quase firme']:['ok','firme'];

/* ---------- 1. Raio-X ---------- */
function linhaCom(x,i,mx){ const w=mx>0?Math.max(4,Math.round(x.risco/mx*100)):0, ex=Data.eixos[x.k], fx=faixa(x.taxa);
  return '<li><button type="button" class="rx-row" data-act="open-edital" data-arg="'+x.k+'|'+x.id+'" aria-label="'+E(x.nome+': '+fmt(x.risco)+' questões em risco. Abrir o assunto.')+'">'+
    '<span class="rx-n" aria-hidden="true">'+(i+1)+'</span><span class="rx-main">'+
    '<span class="rx-t"><b>'+E(x.nome)+'</b><span class="rx-r"><b>'+fmt(x.risco)+'</b> q em risco</span></span>'+
    '<span class="bar rx-bar '+x.k+'" aria-hidden="true"><i style="width:'+w+'%"></i></span>'+
    '<span class="rx-s">'+E(ex.curto)+' · Prioridade '+E(x.prio)+' · peso ≈ '+fmt(x.peso)+' q</span>'+
    '<span class="rx-s">'+UI.tag(fx[0],fx[1])+' acerto '+pc(x.taxa)+' em '+Math.round(x.n)+' respostas · '+(x.erros?D.plural(x.erros,'erro','erros')+(x.rever?' ('+x.rever+' a rever)':'')+(x.tipo?' · mais comum: '+E(x.tipo):''):'nenhum erro no caderno')+'</span>'+
    '</span></button></li>'; }
function linhaSem(x){ const ex=Data.eixos[x.k];
  return '<li><button type="button" class="rx-row" data-act="open-edital" data-arg="'+x.k+'|'+x.id+'"><span class="rx-main">'+
    '<span class="rx-t"><b>'+E(x.nome)+'</b><span class="rx-r">peso ≈ <b>'+fmt(x.peso)+'</b> q</span></span>'+
    '<span class="rx-s">'+E(ex.curto)+' · Prioridade '+E(x.prio)+' · '+Math.min(Math.round(x.n),Auto.MIN)+' de '+Auto.MIN+' respostas'+(x.erros?' · '+D.plural(x.erros,'erro','erros'):'')+'</span>'+
    '</span></button></li>'; }
Screens.edital.raiox=function(){ const L=linhas(), com=L.filter(x=>x.risco!=null).sort((a,b)=>b.risco-a.risco), sem=L.filter(x=>x.risco==null).sort((a,b)=>b.peso-a.peso||b.erros-a.erros);
  const tot=com.reduce((s,x)=>s+x.risco,0), mx=com.length?com[0].risco:0, nErr=Err.lista().length, nRev=Err.paraRever().length;
  const kpi=(v,l)=>'<div class="kpi"><b>'+v+'</b><span>'+l+'</span></div>';
  const eixos='<ul class="rx-eix">'+Object.keys(Data.eixos).map(k=>{ const ex=Data.eixos[k], c=com.filter(x=>x.k===k), r=c.reduce((s,x)=>s+x.risco,0), tem=c.length;
    return '<li><div class="rx-t"><b>'+E(ex.curto)+'</b><span class="rx-r">'+(tem?'<b>'+fmt(r)+'</b> de '+ex.q+' q em risco':'sem dados suficientes')+'</span></div>'+
      '<div class="bar '+k+'" aria-hidden="true"><i style="width:'+(tem?Math.max(3,Math.min(100,Math.round(r/ex.q*100))):0)+'%"></i></div>'+
      '<p class="rx-s">'+(tem?D.plural(c.length,'assunto com dados','assuntos com dados')+' de '+ex.assuntos.length+'. Meta de segurança do eixo: '+ex.meta+' acertos.':ex.assuntos.length+' assuntos, nenhum com '+Auto.MIN+' respostas ainda.')+'</p></li>'; }).join('')+'</ul>';
  const resumo=UI.card({id:'rx-res',title:'Raio-X do edital',sum:com.length?'Mais em risco: '+com[0].nome:'Aparece sozinho depois de '+Auto.MIN+' respostas em um assunto.',body:
    '<div class="kpis">'+kpi(com.length?fmt(tot):'—','questões em risco (estimativa)')+kpi(nErr,'erros no caderno ('+nRev+' a rever)')+kpi(com.length+' de '+L.length,'assuntos com dados')+'</div>'+eixos});
  const topo=com.length?UI.card({id:'rx-top',title:'Onde atacar primeiro',sum:'Peso do assunto × sua taxa de erro. Toque para abrir o assunto.',body:'<ol class="rx-l">'+com.map((x,i)=>linhaCom(x,i,mx)).join('')+'</ol>'}):
    UI.card({id:'rx-top',title:'Onde atacar primeiro',body:UI.empty({em:'search',text:'Ainda não há assunto com '+Auto.MIN+' respostas. Faça questões no Treinar ou um simulado: o ranking aparece sozinho, sem estimativa provisória.',label:'Ir para o Treinar',act:'goto',arg:'treinar/treino'})});
  const semC=sem.length?UI.card({id:'rx-sem',title:'Ainda sem dados suficientes',collapsed:com.length>0,sum:D.plural(sem.length,'assunto','assuntos')+' com menos de '+Auto.MIN+' respostas',body:'<p class="note">Ordem pelo peso estimado. O que tem peso alto e nenhuma resposta é o melhor próximo treino.</p><ol class="rx-l">'+sem.map(linhaSem).join('')+'</ol>'}):'';
  const como=UI.card({id:'rx-como',title:'Como ler',collapsed:true,sum:'De onde vêm o peso e o risco.',body:
    '<p>O edital <b>não</b> dá pesos diferentes por assunto. O peso aqui é uma estimativa: as questões do eixo (25, 15 ou 10) divididas pela prioridade do guia, em que Alta conta 3 e Média 2.</p>'+
    '<p style="margin-top:8px"><b>Questões em risco</b> = peso do assunto × sua taxa de erro nas questões do Treino e dos simulados. Só entra no ranking com '+Auto.MIN+' respostas ou mais no assunto. É um guia para decidir o que estudar, não uma previsão da prova.</p>'});
  return {body:resumo+topo+semC+como}; };
(function(){ const t=Data.tabs.find(x=>x.id==='edital'); if(t&&!t.subs.some(s=>s[0]==='raiox')) t.subs.push(['raiox','Raio-X']); })();

/* ---------- 2. Resumo de 1 página ---------- */
const CAP={ed:480,fazer:360,nota:1500,ficha:240,err:130,card:90};
function textoCaderno(id,f){ const l=Store.getp(['cadernos',id])||[], o=[]; let tot=0;
  l.forEach(b=>{ if(!b||tot>=CAP.nota) return; if(b.h==='O que o edital pede'||b.h==='O que devo conseguir fazer') return; let t='';
    if(b.t==='texto') t=lim(b.x,600,f); else if(b.t==='destaque') t=lim(b.x,300,f); else if(b.t==='titulo') t=lim(b.x,100,f);
    else if(b.t==='lista'){ const it=(b.itens||[]).filter(i=>i&&String(i.x||'').trim()); if(!it.length) return; t=lim(it.map(i=>(i.ok?'✓ ':'• ')+i.x).join('  '),300,f); }
    if(!t) return; tot+=t.length; const rot=b.t==='destaque'?(Cad.K[b.k]||'destaque'):b.t==='titulo'?'':(b.h||'');
    o.push('<p>'+(rot?'<b>'+E(rot)+':</b> ':'')+(b.t==='titulo'?'<b>'+E(t)+'</b>':E(t))+'</p>'); });
  return o.join(''); }
function resumoHTML(id){ const f=findAssunto(id); if(!f) return {h:'',t:''}; const ex=Data.eixos[f.eixo], c=Data.conteudo[id]||{}, cut={c:false};
  const sec=(t,b)=>b?'<section><h4>'+E(t)+'</h4>'+b+'</section>':'';
  const ed=(c.edital||[]).join(' ').replace(/[“”]/g,''), comp=c.complemento?'Também: '+c.complemento:'';
  const es=Err.lista().filter(e=>e.a===id), rever=es.filter(e=>!e.rev).length, corr=es.filter(e=>String(e.corrigir||'').trim());
  const V=(Store.data.fichas||{})[id]||{}, P=((window.CONTEUDO_EXTRA||{}).fichas||{})[id]||{};
  const ficha=Data.ficha.map((nm,i)=>{ if(!/conceitos|autores|explico|confundo/i.test(nm)) return ''; const v=V[i]!==undefined?V[i]:P[i]; return String(v||'').trim()?'<p><b>'+E(nm)+':</b> '+E(lim(v,CAP.ficha,cut))+'</p>':''; }).join('');
  const cards=Object.values(Store.data.flashcards||{}).filter(x=>x&&x.a===id&&x.f), rv=Rev.doAssunto(id).filter(x=>!x.feita);
  const nota=textoCaderno(id,cut);
  const meta=E(ex.curto)+' · Prioridade '+E(f.a[2])+' · peso ≈ '+fmt(pesoDe(id))+' q · Domínio: '+E(avgTxt(avgOf(id)));
  const h='<div class="rx-pg" id="rx-pg"><p class="rx-meta">'+meta+'</p>'+
    sec('O que o edital pede',ed?'<p>'+E(lim(ed,CAP.ed,cut))+(comp?' '+E(lim(comp,120,cut)):'')+'</p>':'')+
    sec('O que devo conseguir fazer',c.fazer?'<p>'+E(lim(c.fazer,CAP.fazer,cut))+'</p>':'')+
    sec('Minhas anotações',nota||'<p class="rx-vazio">Nenhuma anotação ainda. Escreva em “Minhas anotações” e o resumo se atualiza.</p>')+
    sec('Da minha ficha',ficha)+
    sec('Meus erros neste assunto',es.length?'<p>'+D.plural(es.length,'erro','erros')+', '+rever+' a rever.'+(tipoComum(es)?' Mais comum: '+E(tipoComum(es))+'.':'')+'</p>'+
      (corr.length?'<ul>'+corr.slice(0,4).map(e=>'<li>'+(Err.cl(e)?'T'+(e.tipo+1)+': ':'')+E(lim(e.corrigir,CAP.err,cut))+'</li>').join('')+'</ul>':''):'')+
    sec('Cartões e revisões',(cards.length?'<p>'+D.plural(cards.length,'flashcard','flashcards')+'.</p><ul>'+cards.slice(0,5).map(x=>'<li><b>'+E(lim(x.f,CAP.card,cut))+'</b> — '+E(lim(x.v,CAP.card,cut))+'</li>').join('')+'</ul>':'')+
      (rv.length?'<p>Próximas revisões: '+rv.map(x=>E(Rev.nome[x.tag]+' '+Rev.dm(x.prox))).join(' · ')+'.</p>':''))+
    '<p class="rx-rod">Gerado em '+E(D.dm(D.today())+'/'+D.today().getFullYear())+' a partir do seu caderno.'+(cut.c?' Trechos longos foram encurtados para caber em 1 página.':'')+' Quadros e desenhos ficam no caderno.</p></div>';
  return {h:h}; }
function abre(id){ const f=findAssunto(id); if(!f) return; const r=resumoHTML(id);
  UI.sheet({title:'Resumo: '+f.a[1],body:r.h+'<div class="row-btns rx-no">'+UI.btn({label:'Fechar',act:'close'})+UI.btn({label:'Copiar texto',act:'rx-copia'})+UI.btn({label:'Imprimir ou salvar PDF',style:'primary',act:'rx-print'})+'</div>'}); }
function copia(){ const pg=document.getElementById('rx-pg'), h2=document.querySelector('#layer .sheet h2'); if(!pg) return;
  const txt=(h2?h2.textContent+'\n\n':'')+Array.from(pg.children).map(e=>e.innerText.trim()).filter(Boolean).join('\n\n');
  const ok=()=>UI.toast('Resumo copiado'), no=()=>UI.toast('Não consegui copiar. Use Imprimir ou salvar PDF.');
  try{ if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok,no); else no(); }catch(e){ no(); } }
const A0=App.act;
App.act=function(a,arg,el){
  if(a==='rx-resumo'){ abre(String(arg)); return; }
  if(a==='rx-print'){ try{ window.print(); }catch(e){ UI.toast('Não consegui abrir a impressão.'); } return; }
  if(a==='rx-copia'){ copia(); return; }
  return A0.call(this,a,arg,el); };
const T0=Cad.tela;
Cad.tela=function(id){ const h=T0.apply(this,arguments);
  try{ return '<div class="row-btns rx-rb">'+UI.btn({label:'Resumo de 1 página',act:'rx-resumo',arg:id,cls:'sm'})+'</div>'+h; }catch(e){ return h; } };

window.RaioX={linhas:linhas,peso:pesoDe,resumo:resumoHTML};

/* ---------- estilos ---------- */
const css=document.createElement('style'); css.textContent=
'.rx-l{list-style:none;margin:0;padding:0;display:grid;gap:8px}'+
'.rx-row{display:flex;gap:12px;align-items:flex-start;width:100%;min-height:44px;padding:12px;border:1px solid var(--line);border-radius:14px;background:var(--card);text-align:left;color:var(--txt)}'+
'.rx-row:hover{border-color:var(--pri)}'+
'.rx-n{flex:none;width:28px;height:28px;border-radius:50%;background:var(--pri-soft);color:var(--txt);font-weight:800;font-size:var(--fs-s);display:grid;place-items:center;font-variant-numeric:tabular-nums}'+
'.rx-main{flex:1;min-width:0;display:grid;gap:6px}'+
'.rx-t{display:flex;justify-content:space-between;align-items:baseline;gap:4px 12px;flex-wrap:wrap}'+
'.rx-t>b{font-weight:700;color:var(--txt);min-width:0;overflow-wrap:anywhere}'+
'.rx-r{flex:none;font-size:var(--fs-s);color:var(--txt2d);white-space:nowrap}.rx-r b{font-size:var(--fs-b);font-weight:800;color:var(--txt);font-variant-numeric:tabular-nums}'+
'.rx-s{font-size:var(--fs-s);color:var(--txt2d);line-height:1.5}'+
'.rx-bar{height:8px}'+
'.rx-eix{list-style:none;margin:16px 0 0;padding:0;display:grid;gap:14px}.rx-eix .bar{height:8px;margin:6px 0}.rx-eix .rx-s{margin:0}'+
'.rx-rb{margin:0 0 4px}'+
'.rx-pg{color:var(--txt)}.rx-pg section{margin-top:16px}.rx-pg h4{margin:0 0 6px;font-size:var(--fs-s);font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:var(--txt2d)}'+
'.rx-pg p{margin:0 0 6px}.rx-pg ul{margin:0;padding-left:18px}.rx-pg li{margin:0 0 4px}'+
'.rx-meta{font-size:var(--fs-s);color:var(--txt2d)}.rx-vazio,.rx-rod{font-size:var(--fs-s);color:var(--txt2d)}.rx-rod{margin-top:16px!important}'+
'@page{size:A4;margin:14mm}@media print{html,html[data-tema=noite]{color-scheme:light!important;background:#fff!important}body{background:#fff!important}body>*:not(#layer){display:none!important}'+
'#layer .ov{position:static!important;display:block!important;background:none!important;padding:0!important;animation:none!important}'+
'#layer .sheet{position:static!important;display:block!important;max-width:none!important;width:auto!important;max-height:none!important;overflow:visible!important;box-shadow:none!important;border-radius:0!important;padding:0!important;background:#fff!important;color:#000!important;animation:none!important}'+
'#layer .grab,#layer .rx-no{display:none!important}#layer .sheet h2{font-size:15pt;margin:0 0 4pt;color:#000}'+
'.rx-pg,.rx-pg *{color:#000!important}.rx-pg{font-size:9.5pt;line-height:1.3}.rx-pg section{margin-top:8pt;break-inside:avoid}.rx-pg h4{font-size:8pt;margin:0 0 3pt;border-bottom:.5pt solid #999;padding-bottom:1pt}'+
'.rx-pg p{margin:0 0 3pt}.rx-meta,.rx-vazio,.rx-rod{font-size:8.5pt}}';
document.head.appendChild(css);
})();
