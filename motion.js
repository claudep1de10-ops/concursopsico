/* Movimento e dinâmica (Bloco 4): medidor da projeção, previsão de revisões, flashcard que vira e se arrasta,
   cronômetro circular e progresso do Treino, números que contam, barras que enchem e transição entre abas.
   Também: deslizar para os lados troca de sub-aba/aba, e toque duplo não dá zoom (touch-action: manipulation).
   Camada por cima do app: só lê dados e troca o desenho; não grava nada. Respeita prefers-reduced-motion
   (quem pede menos movimento vê tudo parado, já no valor final). Não mexe no cartão escuro "N dias para a prova".
   Para desligar, tire a linha do motion.js no index.html. */
(function(){
'use strict';
if(typeof Screens==='undefined'||typeof UI==='undefined'||typeof Store==='undefined'||typeof App==='undefined'||typeof Data==='undefined'||typeof D==='undefined') return;
const E=s=>UI.esc(s);
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const RM=()=>{ try{ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
const ease=t=>1-Math.pow(1-t,3);
const raf=window.requestAnimationFrame?f=>window.requestAnimationFrame(f):f=>setTimeout(()=>f(Date.now()),16);
const agora=()=>(window.performance&&performance.now)?performance.now():Date.now();
let epoca=0;                                       /* cada desenho novo da tela cancela as animações da anterior */
function anima(dur,passo,fim){ const ep=epoca, t0=agora();
  (function q(){ if(ep!==epoca) return; const p=Math.min(1,(agora()-t0)/dur); passo(ease(p)); if(p<1) raf(q); else if(fim) fim(); })(); }
function embrulha(obj,nome,fn){ const f=obj&&obj[nome]; if(typeof f!=='function') return;
  obj[nome]=function(){ const r=f.apply(this,arguments); try{ return fn(r)||r; }catch(e){ console.error(e); return r; } }; }
const pad=n=>(n<10?'0':'')+n;

/* =====================================================================
   1. Medidor da projeção (Dados › Resumo): arco com marcas "mín. 25" e "meta 35"
   ===================================================================== */
const G={cx:150,cy:152,R:104,sw:16}; G.L=Math.PI*G.R; G.v=null;
const pt=(f,r)=>{ const th=Math.PI*(1-f); return [G.cx+r*Math.cos(th),G.cy-r*Math.sin(th)]; };
const n1=x=>x.toFixed(1);
function gaugeHTML(v){ const f=Math.max(0,Math.min(1,v/50)), a=pt(0,G.R), b=pt(1,G.R), k=pt(f,G.R);
  const marca=(m,anc,dx,dy,txt)=>{ const ff=m/50, i=pt(ff,G.R-13), o=pt(ff,G.R+13), l=pt(ff,G.R+30);
    return '<line class="mo-gt" x1="'+n1(i[0])+'" y1="'+n1(i[1])+'" x2="'+n1(o[0])+'" y2="'+n1(o[1])+'"/><text class="mo-gm" x="'+n1(l[0]+dx)+'" y="'+n1(l[1]+dy)+'" text-anchor="'+anc+'">'+txt+'</text>'; };
  return '<div class="mo-g" data-v="'+v+'" role="img" aria-label="Projeção de '+v+' em 50 acertos; mínimo 25, meta 35">'+
    '<svg viewBox="0 0 300 190" aria-hidden="true" focusable="false">'+
    '<path class="mo-gk" d="M'+n1(a[0])+' '+n1(a[1])+'A'+G.R+' '+G.R+' 0 0 1 '+n1(b[0])+' '+n1(b[1])+'" stroke-width="'+G.sw+'"/>'+
    '<path class="mo-ga" d="M'+n1(a[0])+' '+n1(a[1])+'A'+G.R+' '+G.R+' 0 0 1 '+n1(b[0])+' '+n1(b[1])+'" stroke-width="'+G.sw+'" stroke-dasharray="'+G.L.toFixed(2)+'" stroke-dashoffset="'+(G.L*(1-f)).toFixed(2)+'"/>'+
    marca(25,'middle',0,-2,'mín. 25')+marca(35,'start',6,4,'meta 35')+
    '<text class="mo-gm" x="'+n1(a[0])+'" y="176" text-anchor="middle">0</text><text class="mo-gm" x="'+n1(b[0])+'" y="176" text-anchor="middle">50</text>'+
    '<circle class="mo-gb" cx="'+n1(k[0])+'" cy="'+n1(k[1])+'" r="9"/>'+
    '<text class="mo-gn" x="150" y="140" text-anchor="middle">'+v+'</text><text class="mo-gs" x="150" y="164" text-anchor="middle">acertos · nota '+(v*2)+'</text></svg></div>'; }
function setG(g,v){ const f=Math.max(0,Math.min(1,v/50)), k=pt(f,G.R), a=$('.mo-ga',g), b=$('.mo-gb',g), n=$('.mo-gn',g), s=$('.mo-gs',g), r=Math.round(v);
  if(a) a.setAttribute('stroke-dashoffset',(G.L*(1-f)).toFixed(2)); if(b){ b.setAttribute('cx',n1(k[0])); b.setAttribute('cy',n1(k[1])); }
  if(n) n.textContent=r; if(s) s.textContent='acertos · nota '+(r*2); }
function gauges(entrou){ $$('.mo-g').forEach(g=>{ const v=+g.dataset.v, de=(entrou||G.v==null)?0:G.v; G.v=v;
  if(RM()||de===v){ setG(g,v); return; } setG(g,de); anima(1100,p=>setG(g,de+(v-de)*p),()=>setG(g,v)); }); }
embrulha(Screens.desempenho,'resumo',r=>{ if(!r||typeof r.body!=='string'||r.body.indexOf('class="hero"')<0) return r;
  r.body=r.body.replace(/<div class="dp-esc"[^>]*aria-label="Projeção de (\d+) em 50[^"]*"[\s\S]*?<\/div>/,(m,v)=>gaugeHTML(+v));
  const c=cardPrev('mo-prev-d'), i=r.body.indexOf('data-card="dp-c"'), j=i<0?-1:r.body.lastIndexOf('<section',i);
  r.body=j>=0?r.body.slice(0,j)+c+r.body.slice(j):r.body+c; return r; });

/* =====================================================================
   2. Previsão de revisões: barras dos próximos 14 dias (atrasadas entram em "Hoje")
   ===================================================================== */
const SEM=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
function contas(){ const t=D.today(), hj=D.iso(t), dias=[];
  for(let k=0;k<14;k++){ const d=new Date(t.getFullYear(),t.getMonth(),t.getDate()+k); dias.push({iso:D.iso(d),d:d,n:0,atr:0}); }
  const fim=dias[13].iso; let depois=0;
  Object.values(Store.data.revisoes||{}).forEach(x=>{ if(!x||x.feita||typeof x.prox!=='string'||!D.parse(x.prox)) return;
    if(x.prox<=hj){ dias[0].n++; if(x.prox<hj) dias[0].atr++; }
    else if(x.prox<=fim){ const k=D.diff(t,D.mk(D.parse(x.prox))); if(dias[k]) dias[k].n++; }
    else depois++; });
  const total=dias.reduce((a,x)=>a+x.n,0), max=Math.max(3,...dias.map(x=>x.n)), pico=dias.reduce((m,x)=>x.n>m.n?x:m,dias[0]);
  return {dias,total,max,pico,depois,atr:dias[0].atr}; }
function cardPrev(id){ const c=contas(), dm=x=>x.iso.slice(8)+'/'+x.iso.slice(5,7);
  const cols=c.dias.map((x,k)=>{ const dw=x.d.getDay(), ha=Math.round((x.n-x.atr)*100/c.max), at=Math.round(x.atr*100/c.max);
    return '<div class="mo-pc'+(k===0?' hj':'')+(dw===0?' dom':'')+'" style="--i:'+k+'"><b class="mo-pn">'+(x.n||'')+'</b><div class="mo-pt">'+(x.atr?'<i class="a" style="height:'+at+'%"></i>':'')+(x.n-x.atr?'<i style="height:'+ha+'%"></i>':'')+'</div>'+
      '<span class="mo-pl"><span class="mo-w">'+(k===0?'Hoje':SEM[dw])+'</span><span class="mo-w1">'+(k===0?'Hj':SEM[dw].charAt(0))+'</span><span class="mo-dd">'+x.iso.slice(8)+'</span></span></div>'; }).join('');
  const lista=c.dias.filter(x=>x.n).map(x=>(x===c.dias[0]?'hoje':dm(x))+': '+x.n).join('; ');
  const sum=c.total?D.plural(c.total,'revisão','revisões')+' nos próximos 14 dias · mais cheio: '+(c.pico===c.dias[0]?'hoje':dm(c.pico))+' ('+c.pico.n+')':'Nenhuma revisão marcada para os próximos 14 dias.';
  return UI.card({id:id,title:'Revisões dos próximos 14 dias',sum:sum,body:
    '<div class="mo-prev" role="img" aria-label="Revisões por dia nos próximos 14 dias. '+E(lista||'Nenhuma.')+'">'+cols+'</div>'+
    '<p class="note">Cada barra é um dia. '+(c.atr?'A parte listrada de Hoje são '+D.plural(c.atr,'revisão atrasada','revisões atrasadas')+'. ':'')+(c.depois?'Há mais '+c.depois+' depois desses 14 dias. ':'')+'Ao marcar um assunto como estudado, as revisões novas aparecem aqui.</p>'}); }
embrulha(Screens.revisar,'fila',r=>{ if(!r||typeof r.body!=='string') return r; const i=r.body.indexOf('data-card="v-resp"'), j=i<0?-1:r.body.lastIndexOf('<section',i), c=cardPrev('mo-prev-r');
  r.body=j>=0?r.body.slice(0,j)+c+r.body.slice(j):r.body+c; return r; });

/* =====================================================================
   3. Flashcard que vira e se arrasta ("acertei" à direita, "errei" à esquerda)
   ===================================================================== */
let girando=false, entraVira=false;
const A0=App.act;
App.act=function(a,arg,el){
  if(!RM()){ let alvo=null;
    if(a==='rev-show') alvo=$('.fz-wrap .fz'); else if(a==='fc'&&/^ver:/.test(String(arg))) alvo=$('[data-card="fc-fila"]');
    if(alvo&&girando) return;
    if(alvo){ girando=true; alvo.classList.add('mo-vira'); const self=this;
      setTimeout(()=>{ girando=false; entraVira=true; try{ A0.call(self,a,arg,el); }catch(e){ console.error(e); } },170); return; } }
  return A0.call(this,a,arg,el); };
function armaArrasto(){ const alvos=[];
  $$('.fz-wrap').forEach(w=>{ if(w.querySelector('.rv-resp')) alvos.push([w,$('.fz',w),'rev']); });
  const fc=$('[data-card="fc-fila"]'); if(fc&&fc.querySelector('.fc-resp')) alvos.push([fc,fc,'fc']);
  alvos.forEach(([host,alvo,tipo])=>{ if(!alvo) return; host.setAttribute('data-mo-drag',tipo); alvo.classList.add('mo-dg');
    alvo.insertAdjacentHTML('beforeend','<span class="mo-stamp ok" aria-hidden="true">Acertei</span><span class="mo-stamp no" aria-hidden="true">Errei</span>');
    host.insertAdjacentHTML('afterend','<p class="note mo-dica">Arraste o cartão para a direita se acertou ou para a esquerda se errou. Os botões continuam valendo.</p>');
    if(entraVira&&!RM()){ alvo.classList.add('mo-desvira'); setTimeout(()=>alvo.classList.remove('mo-desvira'),400); } });
  if(!alvos.length&&entraVira&&!RM()){ const a=$('.fz-wrap .fz')||$('[data-card="fc-fila"]'); if(a){ a.classList.add('mo-desvira'); setTimeout(()=>a.classList.remove('mo-desvira'),400); } }
  entraVira=false; }
let dr=null;
const alvoDe=h=>h.getAttribute('data-mo-drag')==='rev'?$('.fz',h):h;
const larg=h=>Math.min(130,Math.max(70,h.offsetWidth*.28));
document.addEventListener('pointerdown',e=>{ if(e.button>0||!e.target.closest) return; const host=e.target.closest('[data-mo-drag]'); if(!host) return;
  if(e.target.closest('button,a,input,select,textarea,label,summary,[data-act],[contenteditable]')) return;
  dr={host:host,alvo:alvoDe(host),id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,on:false,t:Date.now()}; });
document.addEventListener('pointermove',e=>{ if(!dr||e.pointerId!==dr.id) return; const dx=e.clientX-dr.x, dy=e.clientY-dr.y;
  if(!dr.on){ if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3){ dr.on=true; try{ dr.host.setPointerCapture(e.pointerId); }catch(x){} dr.alvo.classList.add('mo-arrasta'); }
    else if(Math.abs(dy)>14){ dr=null; return; } else return; }
  dr.dx=dx; const p=Math.min(1,Math.abs(dx)/larg(dr.host));
  dr.alvo.style.transform='translateX('+dx+'px) rotate('+(dx/22).toFixed(2)+'deg)';
  const ok=$('.mo-stamp.ok',dr.alvo), no=$('.mo-stamp.no',dr.alvo); if(ok) ok.style.opacity=dx>0?p:0; if(no) no.style.opacity=dx<0?p:0; });
function solta(cancela){ if(!dr) return; const d=dr; dr=null; if(!d.on) return; const a=d.alvo, dx=d.dx, v=Math.abs(dx)/Math.max(1,Date.now()-d.t);
  a.classList.remove('mo-arrasta'); const volta=()=>{ a.style.transition='transform .28s cubic-bezier(.3,1.4,.5,1)'; a.style.transform=''; $$('.mo-stamp',a).forEach(s=>{ s.style.opacity=0; }); setTimeout(()=>{ a.style.transition=''; },320); };
  if(cancela||!(Math.abs(dx)>=larg(d.host)||(v>.6&&Math.abs(dx)>50))) return volta();
  const dir=dx>0?'acertei':'errei', btn=d.host.getAttribute('data-mo-drag')==='rev'?$('[data-act="rev-resp"][data-arg$="~'+dir+'"]',d.host):$('[data-act="fc"][data-arg^="'+dir+':"]',d.host);
  if(!btn) return volta();
  const s=dx>0?1:-1; a.style.transition='transform .24s ease-in,opacity .24s ease-in'; a.style.transform='translateX('+(s*Math.max(window.innerWidth,600))+'px) rotate('+(s*24)+'deg)'; a.style.opacity='0';
  setTimeout(()=>{ btn.click(); },230); }
document.addEventListener('pointerup',e=>{ if(dr&&e.pointerId===dr.id) solta(false); });
document.addEventListener('pointercancel',e=>{ if(dr&&e.pointerId===dr.id) solta(true); });

/* =====================================================================
   4. Treinar: cronômetro circular (3 min 36 s), progresso da sessão e animação de certo/errado
   ===================================================================== */
const TL=216, RC=2*Math.PI*34, CK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', XX='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const fmt=s=>{ s=Math.max(0,Math.ceil(s)); return Math.floor(s/60)+':'+pad(s%60); };
function tEstado(){ const tr=S.tr; if(!tr) return null; let seg;
  if(tr.fase){ const q=(Store.data.questoes||{})[tr.ids[tr.i]], h=q&&q.hist&&q.hist[q.hist.length-1]; seg=h&&typeof h.seg==='number'?h.seg:Math.max(0,Math.round((Date.now()-tr.t0)/1000)); }
  else seg=Math.max(0,(Date.now()-tr.t0)/1000);
  const rest=TL-seg, fr=!!tr.fase; let nv, rot, txt;
  if(fr){ nv=rest>=0?'ok':'x'; txt=fmt(seg); rot=rest>=0?'Você levou '+fmt(seg)+', dentro do ritmo.':'Você levou '+fmt(seg)+': passou '+fmt(-rest)+' do ritmo.'; }
  else if(rest<=0){ nv='x'; txt='+'+fmt(-rest); rot='Passou do ritmo da prova.'; }
  else if(rest<=20){ nv='d'; txt=fmt(rest); rot='Últimos segundos.'; }
  else if(rest<=60){ nv='w'; txt=fmt(rest); rot='Atenção: falta pouco.'; }
  else { nv='ok'; txt=fmt(rest); rot='Dentro do ritmo da prova.'; }
  return {nv:nv,txt:txt,rot:rot,fr:fr,off:nv==='x'?0:RC*(1-Math.max(0,Math.min(1,rest/TL)))}; }
function tHTML(){ const t=tEstado(); if(!t) return '';
  return '<div class="mo-tmr"><div class="mo-tm n-'+t.nv+(t.fr?' fr':'')+'" id="mo-tm" role="timer"><svg viewBox="0 0 80 80" aria-hidden="true" focusable="false"><circle class="mo-tk" cx="40" cy="40" r="34"/><circle class="mo-tf" cx="40" cy="40" r="34" stroke-dasharray="'+RC.toFixed(2)+'" stroke-dashoffset="'+t.off.toFixed(2)+'"/></svg><b id="mo-tn">'+t.txt+'</b></div>'+
    '<div class="mo-tt"><b>'+(t.fr?'Tempo desta questão':'Ritmo da prova: 3 min 36 s')+'</b><span id="mo-ts">'+t.rot+'</span></div></div>'; }
function tTick(){ const m=$('#mo-tm'); if(!m||!S.tr) return; const t=tEstado(); if(!t||t.fr) return;
  m.className='mo-tm n-'+t.nv; const n=$('#mo-tn'), s=$('#mo-ts'), f=$('.mo-tf',m); if(n&&n.textContent!==t.txt) n.textContent=t.txt; if(s&&s.textContent!==t.rot) s.textContent=t.rot; if(f) f.setAttribute('stroke-dashoffset',t.off.toFixed(2)); }
setInterval(tTick,250);
embrulha(Screens.treinar,'treino',r=>{ const tr=S.tr; if(!tr||!r||typeof r.body!=='string') return r; const q=(Store.data.questoes||{})[tr.ids[tr.i]]; if(!q) return r;
  const m=tr.mo=tr.mo||{res:{},an:-1}, N=tr.ids.length;
  if(tr.fase){ const h=q.hist&&q.hist[q.hist.length-1]; m.res[tr.i]=h&&h.ok?1:0; }
  let ok=0, no=0, seg=''; for(let k=0;k<N;k++){ const v=m.res[k]; let c='';
    if(k<tr.i||(k===tr.i&&tr.fase)){ c=v===1?'ok':v===0?'no':'sk'; if(k===tr.i&&tr.fase&&m.an!==tr.i) c+=' n'; } else if(k===tr.i) c='cur';
    if(v===1) ok++; else if(v===0) no++; seg+='<i'+(c?' class="'+c+'"':'')+'></i>'; }
  const resp=tr.fase?(tr.i+1):tr.i, vt='Questão '+(tr.i+1)+' de '+N+(ok||no?', '+D.plural(ok,'certa','certas')+' e '+D.plural(no,'errada','erradas'):'');
  const bloco='<div class="mo-ses"><div class="mo-sh"><b>Questão '+(tr.i+1)+' de '+N+'</b><span>'+(ok||no?D.plural(ok,'certa','certas')+' · '+D.plural(no,'errada','erradas'):'Nenhuma respondida ainda')+'</span></div>'+
    '<div class="mo-seg" role="progressbar" aria-valuemin="0" aria-valuemax="'+N+'" aria-valuenow="'+resp+'" aria-valuetext="'+E(vt)+'">'+seg+'</div></div>'+tHTML();
  r.body=r.body.replace(/<div class="qz-prog"[^>]*>[\s\S]*?<\/i><\/div>/,bloco); return r; });
function treinoPos(){ const tr=S.tr; if(!tr||!tr.mo||!tr.fase||tr.mo.an===tr.i) return; tr.mo.an=tr.i; if(RM()) return;
  const card=$('[data-card="qz-q"]'); if(!card) return; const ok=tr.mo.res[tr.i]===1;
  card.classList.remove('mo-f-ok','mo-f-no'); void card.offsetWidth; card.classList.add(ok?'mo-f-ok':'mo-f-no');
  const b=document.createElement('div'); b.className='mo-res '+(ok?'ok':'no'); b.setAttribute('aria-hidden','true'); b.innerHTML=(ok?CK:XX)+'<span>'+(ok?'Certo!':'Errou')+'</span>'; card.appendChild(b);
  setTimeout(()=>{ b.remove(); card.classList.remove('mo-f-ok','mo-f-no'); },1700); }

/* =====================================================================
   5. Em todo o app: números que contam, barras que enchem, transição entre abas (só ao entrar numa tela)
   ===================================================================== */
const SEL=['.kpi>b','.dp-v>b','.dp-rt>b','.vz-ring>b','.vz-day-t>b','.jx-num>b'].map(s=>'.page '+s).join(',');
function contagens(){ $$(SEL).forEach(el=>{ if(el.closest('.hero,.rhero,.jg,.mo-g')||el.children.length) return;
  const orig=el.textContent, txt=orig.trim(), m=/^(\d{1,6})(,\d+)?(.*)$/.exec(txt); if(!m||txt.length>28) return;
  const rest=m[3]; if(/^[\/:.\-]/.test(rest)||(/\d/.test(rest)&&!/^\s+de\s+\d+\D*$/.test(rest))) return;
  const dec=m[2]?m[2].length-1:0, val=parseFloat(m[1]+(m[2]?'.'+m[2].slice(1):'')); if(!(val>0)) return;
  const f=x=>(dec?x.toFixed(dec).replace('.',','):String(Math.round(x)))+rest; const rg=el.classList.contains('vz-ring')||el.parentNode.classList.contains('vz-ring');
  el.style.fontVariantNumeric='tabular-nums'; el.textContent=f(0);
  anima(rg?900:750,p=>{ el.textContent=f(val*p); },()=>{ el.textContent=orig; el.style.fontVariantNumeric=''; }); }); }
function barras(){ $$('.page .bar>i').forEach((i,k)=>{ if(i.closest('.hero,.rhero,.jg')) return; const w=i.style.width; if(!w) return;
  const d=Math.min(k,8)*45; i.style.transition='none'; i.style.width='0%'; void i.offsetWidth; i.style.transition='width .85s cubic-bezier(.2,.8,.2,1) '+d+'ms'; i.style.width=w;
  setTimeout(()=>{ i.style.transition=''; },1250+d); });
  $$('.mo-prev').forEach(p=>p.classList.add('mo-go')); }
const idxAba=id=>Data.tabs.findIndex(t=>t.id===id), idxSub=(t,s)=>{ const d=Data.tabs.find(x=>x.id===t); return d?d.subs.findIndex(x=>x[0]===s):0; };
let ant=null;
function transicao(page,de){ const a=idxAba(S.tab), b=de?idxAba(de.tab):a; let dir=a!==b?(a>b?1:-1):(idxSub(S.tab,S.sub[S.tab])>=idxSub(de.tab,de.sub)?1:-1);
  page.style.setProperty('--mo-dx',(dir*18)+'px'); page.classList.add('mo-t'); setTimeout(()=>{ page.classList.remove('mo-t'); page.style.removeProperty('--mo-dx'); },420); }
const R0=App.render;
App.render=function(){ const antes=App.key, de=ant; epoca++; const r=R0.apply(this,arguments);
  try{ const entrou=antes!==App.key, page=$('.page'), im=!!document.documentElement.dataset.imersivo;
    ant={tab:S.tab,sub:S.sub[S.tab]};
    if(page){ if(entrou&&antes!==undefined&&de&&!im&&!RM()) transicao(page,de);
      gauges(entrou); if(entrou&&!RM()){ contagens(); barras(); } armaArrasto(); treinoPos(); } }catch(e){ console.error(e); }
  return r; };

/* =====================================================================
   6. Deslizar para os lados: troca de sub-aba; na última sub-aba, troca de aba (e o inverso na primeira)
   ===================================================================== */
const SEM_BARRA={perfil:1};
function deslize(dir){ const ab=Data.tabs.filter(t=>!SEM_BARRA[t.id]), t=ab.find(x=>x.id===S.tab); if(!t) return;
  const subs=t.subs||[], i=subs.findIndex(x=>x[0]===S.sub[t.id]), j=i+dir;
  if(j>=0&&j<subs.length){ App.act('sub',subs[j][0]); return; }
  const k=ab.indexOf(t)+dir; if(k<0||k>=ab.length) return; const n=ab[k];
  App.act('tab',n.id); if(dir<0&&n.subs&&n.subs.length>1) App.act('sub',n.subs[n.subs.length-1][0]); }
let sw=null;
const BLOQ='input,textarea,select,canvas,video,iframe,[contenteditable],.subtabs,[data-mo-drag],.jg,.ds-card,.tmw,.des-cv,.tb,.tbl-wrap,.ov,#layer,#nav,.nav';
function bloqueado(el){ if(!el||!el.closest||el.closest(BLOQ)) return true;
  for(let e=el;e&&e!==document.body&&e!==document.documentElement;e=e.parentElement){ if(e.scrollWidth>e.clientWidth+4){ const o=getComputedStyle(e).overflowX; if(o==='auto'||o==='scroll') return true; } }
  return false; }
document.addEventListener('touchstart',e=>{ sw=null; if(e.touches.length!==1||document.documentElement.dataset.imersivo||document.documentElement.dataset.menu) return; const t=e.touches[0];
  if(t.clientX<24||t.clientX>window.innerWidth-24||bloqueado(e.target)) return; sw={x:t.clientX,y:t.clientY,t:Date.now()}; },{passive:true});
document.addEventListener('touchmove',e=>{ if(!sw) return; if(e.touches.length>1){ sw=null; return; } const t=e.touches[0], ax=Math.abs(t.clientX-sw.x), ay=Math.abs(t.clientY-sw.y); if(ay>45&&ay>ax) sw=null; },{passive:true});
document.addEventListener('touchcancel',()=>{ sw=null; },{passive:true});
document.addEventListener('touchend',e=>{ if(!sw) return; const s=sw; sw=null; const t=e.changedTouches[0]; if(!t) return;
  const dx=t.clientX-s.x, dy=t.clientY-s.y; if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5||Date.now()-s.t>1000) return;
  const L=document.getElementById('layer'); if((L&&L.children.length)||(S.detail&&S.detail[S.tab])||String(window.getSelection?window.getSelection():'')) return;
  try{ deslize(dx<0?1:-1); }catch(x){ console.error(x); } },{passive:true});


/* =====================================================================
   7. Menu lateral recolhível (iPad deitado, a partir de 900px): fica só com ícones; toque em "Meta" abre por cima do conteúdo
   ===================================================================== */
const MQ_MENU=window.matchMedia('(min-width:900px)');
const menuAberto=()=>document.documentElement.dataset.menu==='aberto';
function menuAbrir(a){ const h=document.documentElement; if(a) h.dataset.menu='aberto'; else delete h.dataset.menu; }
document.addEventListener('click',e=>{ if(!MQ_MENU.matches||!e.target.closest) return;
  if(e.target.closest('#nav .brand')){ e.stopImmediatePropagation(); e.preventDefault(); menuAbrir(!menuAberto()); return; }
  if(!menuAberto()) return;
  if(e.target.closest('#nav button')) setTimeout(()=>menuAbrir(false),0); else if(!e.target.closest('#nav')) menuAbrir(false); },true);
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&menuAberto()) menuAbrir(false); });

window.Movimento={previsao:contas,medidor:gaugeHTML};

/* =====================================================================
   Estilos
   ===================================================================== */
const css=document.createElement('style'); css.textContent=
/* medidor (dentro do cartão escuro de Dados: sempre sobre fundo escuro, nos dois temas) */
'.mo-g{max-width:340px;margin:12px auto 18px}.mo-g svg{display:block;width:100%;height:auto;overflow:visible}'+
'.mo-gk,.mo-ga{fill:none}.mo-gk{stroke:rgba(255,255,255,.2)}.mo-ga{stroke:var(--acc);stroke-linecap:round}'+
'.mo-gt{stroke:#fff;stroke-width:3;stroke-linecap:round}.mo-gb{fill:#fff;stroke:rgba(14,14,14,.55);stroke-width:2}'+
'.mo-g text{fill:#fff;font-family:inherit}.mo-gm{font-size:var(--fs-s);font-weight:650;fill:rgba(255,255,255,.94)}'+
'.mo-gn{font-size:56px;font-weight:800;letter-spacing:-.04em;font-variant-numeric:tabular-nums}.mo-gs{font-size:var(--fs-s);font-weight:600;fill:rgba(255,255,255,.94)}'+
/* previsão */
'.mo-prev{display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:6px;align-items:end;margin:8px 0 10px}'+
'.mo-pc{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0}.mo-pn{font-size:var(--fs-s);font-weight:700;color:var(--txt);font-variant-numeric:tabular-nums;min-height:1.35em;line-height:1.35}'+
'.mo-pt{width:100%;max-width:38px;height:104px;display:flex;flex-direction:column-reverse;border-radius:9px;background:var(--pri-soft);overflow:hidden}'+
'.mo-pt>i{display:block;width:100%;background:var(--pri);transform-origin:50% 100%}.mo-pt>i.a{background:repeating-linear-gradient(135deg,var(--err) 0 3px,var(--card) 3px 6px)}'+
'.mo-pl{display:grid;justify-items:center;font-size:var(--fs-s);line-height:1.25;color:var(--txt2d);text-align:center}.mo-pl .mo-w1{display:none}.mo-pl .mo-dd{font-weight:700;color:var(--txt);font-variant-numeric:tabular-nums}'+
'.mo-pc.dom .mo-pl,.mo-pc.dom .mo-dd{color:var(--txt2)}.mo-pc.hj .mo-pl .mo-w{font-weight:800;color:var(--pri)}.mo-pc.hj .mo-pt{box-shadow:0 0 0 2px var(--pri)}'+
'@media(max-width:600px){.mo-prev{gap:3px}.mo-pl .mo-w{display:none}.mo-pl .mo-w1{display:block}.mo-pc.hj .mo-pl .mo-w1{font-weight:800;color:var(--pri)}}'+
/* flashcard: vira e arrasta */
'[data-mo-drag]{touch-action:pan-y}.mo-dg{position:relative}.mo-dg.mo-arrasta{cursor:grabbing;user-select:none;-webkit-user-select:none;z-index:5}'+
'.mo-stamp{position:absolute;top:-14px;z-index:2;padding:6px 14px;border-radius:999px;font-size:var(--fs-b);font-weight:800;letter-spacing:.02em;opacity:0;pointer-events:none}'+
'.mo-stamp.ok{left:18px;background:var(--acc);color:#0E0E0E;transform:rotate(-8deg)}.mo-stamp.no{right:18px;background:#3F3D4D;color:#fff;border:2px solid rgba(255,255,255,.85);transform:rotate(8deg)}'+
'.mo-dica{margin:10px 2px 14px;color:var(--txt2d)}'+
'.fz.fz-v .fz-in{animation:none}'+
/* treino: progresso, cronômetro e resultado */
'.mo-ses{margin:0 0 14px}.mo-sh{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:0 0 8px;flex-wrap:wrap}.mo-sh b{font-size:var(--fs-b)}.mo-sh span{font-size:var(--fs-s);color:var(--txt2d)}'+
'.mo-seg{display:flex;gap:4px}.mo-seg i{flex:1;min-width:0;height:10px;border-radius:5px;background:var(--pri-soft)}'+
'.mo-seg i.ok,.mo-seg i.sk{background:var(--pri)}.mo-seg i.no{background:repeating-linear-gradient(135deg,var(--err) 0 3px,var(--pri-soft) 3px 6px)}.mo-seg i.cur{box-shadow:inset 0 0 0 2px var(--pri)}'+
'.mo-tmr{display:flex;align-items:center;gap:16px;margin:0 0 16px}.mo-tt{display:grid;gap:2px;min-width:0}.mo-tt b{font-size:var(--fs-b)}.mo-tt span{font-size:var(--fs-b);color:var(--txt2d)}'+
'.mo-tm{--mo-c:var(--pri);position:relative;flex:none;width:84px;height:84px;display:grid;place-items:center}.mo-tm svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}'+
'.mo-tk,.mo-tf{fill:none;stroke-width:8}.mo-tk{stroke:var(--pri-soft)}.mo-tf{stroke:var(--mo-c);stroke-linecap:round}'+
'.mo-tm b{position:relative;font-size:var(--fs-b);font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--txt)}'+
'.mo-tm.n-w{--mo-c:#B45309}.mo-tm.n-d,.mo-tm.n-x{--mo-c:#BE185D}'+
'html[data-tema=noite] .mo-tm.n-w{--mo-c:#F5A524}html[data-tema=noite] .mo-tm.n-d,html[data-tema=noite] .mo-tm.n-x{--mo-c:#FF7A9C}'+
'.mo-tm.fr.n-ok .mo-tf{stroke:var(--pri)}'+
'[data-card="qz-q"]{position:relative}'+
'.mo-res{position:absolute;top:14px;right:14px;z-index:4;display:flex;align-items:center;gap:8px;padding:8px 16px 8px 12px;border-radius:999px;font-size:var(--fs-b);font-weight:800;pointer-events:none}'+
'.mo-res svg{width:22px;height:22px}.mo-res.ok{background:#5F46E7;color:#fff}.mo-res.no{background:#3F3D4D;color:#fff}'+
'html[data-tema=noite] .mo-res.ok{background:#8B78F5;color:#0F0F14}html[data-tema=noite] .mo-res.no{background:#9D9AB6;color:#0F0F14}'+
/* movimento (só para quem não pediu para reduzir) */
'@media(prefers-reduced-motion:no-preference){'+
'.mo-t{animation:mo-troca .32s cubic-bezier(.2,.7,.2,1) both}@keyframes mo-troca{from{opacity:0;transform:translateX(var(--mo-dx,16px))}to{opacity:1;transform:none}}'+
'.mo-go .mo-pt>i{animation:mo-cresce .65s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0)*35ms)}'+
'@keyframes mo-cresce{from{transform:scaleY(0)}to{transform:scaleY(1)}}'+
'.mo-vira{transform:perspective(900px) rotateY(90deg)!important;transition:transform .17s ease-in}'+
'.mo-desvira{animation:mo-desvira .24s ease-out both}@keyframes mo-desvira{from{transform:perspective(900px) rotateY(-90deg)}to{transform:perspective(900px) rotateY(0)}}'+
'.mo-tf{transition:stroke-dashoffset .3s linear,stroke .3s}.mo-tm.n-d:not(.fr) b{animation:mo-pulso .8s ease-in-out infinite alternate}.mo-tm.n-x:not(.fr) b{animation:mo-pulso 1.1s ease-in-out infinite alternate}'+
'@keyframes mo-pulso{from{transform:scale(1)}to{transform:scale(1.12)}}'+
'.mo-seg i.n{animation:mo-seg .5s cubic-bezier(.3,1.5,.5,1)}@keyframes mo-seg{0%{transform:scaleY(.3);opacity:.3}100%{transform:none;opacity:1}}'+
'.mo-res{animation:mo-res 1.6s cubic-bezier(.3,1.4,.5,1) both}@keyframes mo-res{0%{opacity:0;transform:scale(.4)}18%{opacity:1;transform:scale(1.12)}30%{transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:scale(.96)}}'+
'.mo-f-ok{animation:mo-glow .9s ease-out}@keyframes mo-glow{0%{box-shadow:0 0 0 0 rgba(95,70,231,.55)}100%{box-shadow:0 0 0 22px rgba(95,70,231,0)}}'+
':where(html,body,button,a,input,select,textarea,label,summary,[data-act]){touch-action:manipulation}'+
'.mo-f-no{animation:mo-treme .45s ease-in-out}@keyframes mo-treme{0%,100%{transform:none}20%{transform:translateX(-9px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(3px)}}'+
'}';
document.head.appendChild(css);
})();
