/* Jogos organizados por disciplina → assunto do edital → tema, com os modos de cada tema lado a lado.
   Só reorganiza a tela: regras, perguntas, recordes, favoritos e históricos continuam os do app.js.
   No fim do arquivo: visual e animações dos jogos (personagens, fundo animado, efeitos, pausa completa). */
(function(){
'use strict';
if(typeof Jg==='undefined') return;
const E=s=>UI.esc(s), N=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const TIPOS=['ter','mem','tri','ord','for','cac','des','qso','qua','nav','chu','cor'];
const ROT={ter:'Escolha certa',mem:'Memória',tri:'Triagem',ord:'Ordem certa',for:'Forca',cac:'Caça-palavras',des:'Deslize',qso:'Quem sou eu',qua:'Quadro',nav:'Nave do edital',chu:'Chuva de termos',cor:'Corredor de leis',duelo:'Duelo'};
/* conjuntos que o app.js não liga a um assunto */
const FIXO={'m-abord':'esp-abordagens','m-psico':'esp-psicopatologia','m-etica':'esp-etica','m-norma':'pol-marcos','m-pol8':'pol-digital','m-pol9':'pol-bioetica',
  't-raps':'esp-saude-mental','t-interna':'esp-saude-mental','t-eca':'esp-eca','t-testes':'esp-psicodiagnostico','t-metodos':'esp-geral','t-sentido':'por-semantica',
  'qs-aut':'esp-psicopatologia','qs-nor':'pol-marcos'};

/* junta os modos do mesmo conteúdo num tema só */
function temas(){ const M=new Map();
  TIPOS.forEach(t=>{ let L=[]; try{ L=Jg.lista(t)||[]; }catch(e){ console.error(e); }
    L.forEach(s=>{ const id=s.id; let key=t+':'+id, nome=s.nome, a='', eixo='', m;
      if((t==='des'||t==='nav')&&(m=/^[dn]-e-(\w+)$/.exec(id))){ eixo=m[1]; key='mix:'+eixo; nome='Assuntos misturados'; }
      else if(id==='d-mix'||id==='n-mix'){ nome='Mistura de todos os assuntos'; }
      else if(((t==='des'||t==='nav'||t==='ter')&&s.banco)){ a=id.replace(/^(q-b-|d-|n-)/,''); key='b:'+a; nome='Questões de provas anteriores'; }
      else if(/^[qfc]-fc$/.test(id)){ key='fc'; nome='Meus flashcards'; }
      else { const base=id.replace(/^[qfc]-(?=m-)/,''); if(/^m-/.test(base)) key='m:'+base; a=FIXO[base]||Jg.TERA[base]||s.a||''; }
      let f=a&&findAssunto(a); if(f) eixo=f.eixo; else a='';
      let T=M.get(key); if(!T){ T={key,nome,eixo,a,modos:[]}; M.set(key,T); }
      T.modos.push({t,id}); }); });
  return [...M.values()]; }

/* peso por assunto: revisão vencida vale 2, cada erro dos últimos 14 dias vale 1 */
function pesos(){ const hoje=D.iso(D.today()), lim=D.iso(new Date(D.today().getTime()-14*864e5)), P={};
  Object.values(Store.data.revisoes||{}).forEach(r=>{ if(r&&!r.feita&&r.prox&&r.prox<=hoje) P[r.a]=(P[r.a]||0)+2; });
  Object.values(Store.data.erros||{}).forEach(e=>{ if(e&&e.a&&e.data>=lim) P[e.a]=(P[e.a]||0)+1; });
  return P; }
/* aviso "Revisar": só os 3 assuntos com mais pendências */
function fracos(){ const P=pesos(), R={}; Object.keys(P).filter(a=>findAssunto(a)).sort((a,b)=>P[b]-P[a]).slice(0,3).forEach(a=>{ R[a]='prioridade de revisão'; }); return R; }

function estado(T,j,fr){ const est=j.est||{}, fav=j.fav||{};
  T.jog=T.modos.filter(m=>j.rec[m.id]||est[m.id]).length;
  T.fav=T.modos.some(m=>fav[m.t+':'+m.id]);
  T.fraco=T.modos.some(m=>est[m.id]===1)?'partida com uma estrela':'';
  T.prio=!!fr[T.a];
  T.top=T.modos.length>0&&T.modos.every(m=>est[m.id]>=3);
  T.rec=(j.rc||[]).findIndex(x=>T.modos.some(m=>m.t===x.t&&m.id===x.id)); }

function recorde(m,j){ const r=j.rec[m.id]; if(!r) return j.est&&j.est[m.id]?'jogado':'novo';
  return D.plural(r.v,r.menor?'erro':'acerto',r.menor?'erros':'acertos'); }
function botao(m,j,rot){ const e=(j.est||{})[m.id]||0, duelo=m.t==='duelo', sub=duelo?'vencer recorde':recorde(m,j);
  return '<button type="button" class="jx-m'+(e||j.rec[m.id]?' ok':'')+'" data-jg="abrir:'+m.t+':'+m.id+'" aria-label="Jogar '+E(rot||ROT[m.t])+', '+E(sub)+(e?', '+e+' de 3 estrelas':'')+'">'+
    Jg.gi(m.t,'sm')+'<span><b>'+E(rot||ROT[m.t])+'</b><small>'+(e?'<i aria-hidden="true">'+'★'.repeat(e)+'</i> ':'')+E(sub)+'</small></span></button>'; }

function cartao(T,j,rotulo){ const modos=T.duelo?T.modos:T.modos.slice().sort((a,b)=>TIPOS.indexOf(a.t)-TIPOS.indexOf(b.t));
  return '<article class="jx-t '+(T.eixo||'mix')+'"><div class="jx-th"><h4>'+(rotulo?'<small>'+E(rotulo)+'</small>':'')+E(T.nome)+'</h4>'+
    (T.duelo?'':'<button type="button" class="jp-fav'+(T.fav?' on':'')+'" data-hf="'+E(T.key)+'" aria-pressed="'+T.fav+'" aria-label="'+(T.fav?'Tirar dos favoritos':'Favoritar')+': '+E(T.nome)+'">'+Jg.svg(T.fav?'star':'starO')+'</button>')+
    '</div>'+(T.fraco?'<span class="tag warn">Revisar</span>':'')+'<div class="jx-ms">'+modos.map(m=>botao(m,j)).join('')+'</div></article>'; }

/* matéria: prefixo "Matéria · Tema" do nome */
const partir=T=>{ const m=/^(.+?) · (.+)$/.exec(T.nome); return m&&!T.duelo?[m[1]==='Política de Saúde'?'':m[1],m[2]]:['',T.nome]; };
function grade(L,j,rot){ return '<div class="jx-g">'+L.map(T=>cartao(Object.assign({},T,{nome:partir(T)[1]}),j,rot?rot(T):'')).join('')+'</div>'; }
const chaveDe=T=>T.a||(T.eixo?'mix-'+T.eixo:'pessoais');
const tituloDe=k=>k==='pessoais'?'Mistos e pessoais':k.indexOf('mix-')===0?'Revisão misturada':findAssunto(k).a[1];

function capa(k,L,j,fr){ const jog=L.filter(T=>T.jog).length, p=L.length?Math.round(jog*100/L.length):0, eixo=k==='pessoais'?'mix':L[0].eixo;
  const tipos=TIPOS.filter(t=>L.some(T=>T.modos.some(m=>m.t===t)));
  return '<button type="button" class="jx-c '+eixo+'" data-ha="'+k+'"><span class="jx-ct"><span class="jx-ring" style="--p:'+p+'"><b>'+jog+'/'+L.length+'</b></span>'+(fr[k]?'<span class="tag warn">Revisar</span>':'')+'</span>'+
    '<b class="jx-cn">'+E(tituloDe(k))+'</b><span class="jx-ic">'+tipos.slice(0,6).map(t=>Jg.gi(t,'sm')).join('')+(tipos.length>6?'<em>+'+(tipos.length-6)+'</em>':'')+'</span></button>'; }

/* escolhe o que aparece conforme busca, filtros e o assunto aberto */
function dados(){ const j=Jg.est(), fr=fracos(), all=temas(); all.forEach(T=>estado(T,j,fr)); return {j,fr,all}; }
function corpo(){ const {j,fr,all}=dados(), disc=S.sel.jd||'', tipo=S.sel.jtp||'', st=S.sel.jst||'todos', q=N(S.sel.jq||'').split(/\s+/).filter(Boolean);
  let L=all;
  if(tipo==='duelo') L=Jg.dueSets().map(s=>{ const b=all.find(T=>T.modos.some(m=>m.t===s.t&&m.id===s.base.id))||{};
      const T={key:'du:'+s.id,nome:s.nome+' · '+ROT[s.t],eixo:b.eixo||'',a:b.a||'',modos:[{t:'duelo',id:s.id}],duelo:true}; estado(T,j,fr); T.jog=((j.duelo||{}).por||{})[s.id]?1:0; return T; });
  else if(tipo) L=L.map(T=>Object.assign({},T,{modos:T.modos.filter(m=>m.t===tipo)})).filter(T=>T.modos.length).map(T=>{ estado(T,j,fr); return T; });
  if(disc) L=L.filter(T=>T.eixo===disc);
  if(st==='novo') L=L.filter(T=>!T.jog); else if(st==='rev') L=L.filter(T=>T.fraco||T.prio); else if(st==='fav') L=L.filter(T=>T.fav); else if(st==='rec') L=L.filter(T=>T.rec>=0).sort((a,b)=>a.rec-b.rec);
  if(q.length) L=L.filter(T=>{ const x=N([T.a?tituloDe(T.a):'',T.eixo?Data.eixos[T.eixo].nome+' '+Data.eixos[T.eixo].curto:'mistos pessoais',T.nome,T.modos.map(m=>ROT[m.t]).join(' ')].join(' ')); return q.every(t=>x.indexOf(t)>=0); });
  const aberto=S.sel.ja||'', filtrado=!!(tipo||st!=='todos'||q.length);
  let h='';
  if(tipo==='duelo'&&Jg.dueComRec().length) h+='<button type="button" class="btn btn-primary jx-sort" data-jg="dsort">Sortear um duelo</button>';
  if(filtrado){
    if(!L.length) return h+UI.card({id:'jx-v',title:'Nada por aqui',body:'<p class="sub">Nenhum jogo com essa busca ou filtro.</p><button type="button" class="btn btn-secondary" data-hl="1">Limpar filtros</button>'});
    return h+'<p class="jx-n">'+D.plural(L.length,'resultado','resultados')+' <button type="button" class="btn btn-secondary sm" data-hl="1">Limpar</button></p>'+grade(L,j,T=>tituloDe(chaveDe(T))); }
  const doAssunto=L.filter(T=>chaveDe(T)===aberto);
  if(doAssunto.length){ const P=new Map(); doAssunto.forEach(T=>{ const m=partir(T)[0]; if(!P.has(m)) P.set(m,[]); P.get(m).push(T); });
    const ch=[...P.keys()].sort((a,b)=>(a===''?1:0)-(b===''?1:0));
    h+='<div class="jx-top"><button type="button" class="btn btn-secondary sm" data-ha="">← Assuntos</button><h3>'+E(tituloDe(aberto))+'</h3></div>'+
      ch.map(m=>(ch.length>1?'<h4 class="jx-mat">'+E(m||'Outros temas')+'</h4>':'')+grade(P.get(m),j)).join('');
    if(aberto==='pessoais'&&!(Jg.quaSets()||[]).length) h+='<p class="note">O Quebra-cabeça usa os seus quadros. <button type="button" class="btn btn-secondary sm" data-jg="irq">Preencher um quadro</button></p>';
    return h; }
  ['esp','pol','por'].forEach(k=>{ const Lk=L.filter(T=>T.eixo===k); if(!Lk.length) return;
    const chaves=Data.eixos[k].assuntos.map(a=>a[0]).concat('mix-'+k);
    h+='<section><h3 class="jx-dh"><i class="dot '+k+'"></i>'+E(Data.eixos[k].nome)+'</h3><div class="jx-cg">'+chaves.map(c=>{ const La=Lk.filter(T=>chaveDe(T)===c); return La.length?capa(c,La,j,fr):''; }).join('')+'</div></section>'; });
  const soltos=L.filter(T=>!T.eixo); if(soltos.length) h+='<section><h3 class="jx-dh">Seu conteúdo</h3><div class="jx-cg">'+capa('pessoais',soltos,j,fr)+'</div></section>';
  return h; }

/* destaque do dia e retomada */
function hoje(){ const j=Jg.est(), d=Jg.dia(), u=j.ult&&Jg.achar(j.ult.t,j.ult.id); let h='';
  if(d) h+='<div class="jx-hero">'+(Jg.jxHero?Jg.jxHero(d.t):Jg.gi(d.t))+'<div class="jx-ht"><span>Jogo do dia</span><h3>'+E(d.s.nome)+'</h3><p>'+E(ROT[d.t])+' · '+E(d.s.desc)+'</p></div><div class="jx-hb"><button type="button" class="jx-go" data-jg="abrir:'+d.t+':'+d.s.id+'">'+Jg.svg('play')+'Jogar</button><button type="button" class="jx-tr" data-ht="1">Trocar</button></div></div>';
  if(u&&!(d&&d.t===j.ult.t&&d.s.id===j.ult.id)) h+='<div class="jx-cont">'+Jg.gi(j.ult.t)+'<div class="jx-ht"><span>Jogado por último</span><h3>'+E(u.nome)+'</h3><p>'+E(ROT[j.ult.t])+' · '+E(Jg.recTxt(j.ult.t,u.id))+'</p></div><div class="jx-hb"><button type="button" class="btn btn-secondary" data-jg="abrir:'+j.ult.t+':'+u.id+'">Jogar de novo</button></div></div>';
  return h?'<div class="jx-hoje">'+h+'</div>':''; }

function inicio(){ const {j,all}=dados(), fr=fracos(), tipo=S.sel.jtp||'', st=S.sel.jst||'todos';
  const jog=all.filter(T=>T.jog).length, top=all.filter(T=>T.top).length;
  try{ Jg.conq(); }catch(e){}
  const num=(v,l,s)=>'<button type="button" class="jx-num" data-hs="'+s+'" aria-pressed="'+(st===s)+'"><b>'+v+'</b><span>'+l+'</span></button>';
  let h=hoje()+'<div class="jx-nums">'+num(jog,'de '+all.length+' temas jogados','rec')+num(all.length-jog,'ainda não jogados','novo')+num(Object.keys(fr).length,'assuntos para revisar','rev')+
    '<div class="jx-num"><b>'+top+'</b><span>temas com 3 estrelas</span></div></div>';
  const tipos=TIPOS.filter(t=>all.some(T=>T.modos.some(m=>m.t===t))).concat('duelo');
  h+='<div class="jx-f"><input type="search" id="jx-q" placeholder="Buscar assunto, tema ou jogo" aria-label="Buscar jogos" autocomplete="off" value="'+E(S.sel.jq||'')+'">'+
    '<select data-sel="jtp" aria-label="Tipo de jogo"><option value="">Todos os jogos</option>'+tipos.map(t=>'<option value="'+t+'"'+(t===tipo?' selected':'')+'>'+ROT[t]+'</option>').join('')+'</select>'+
    '<select data-sel="jst" aria-label="Status">'+[['todos','Todos os status'],['novo','Não jogados'],['rev','Para revisar'],['fav','Favoritos'],['rec','Jogados recentemente']].map(o=>'<option value="'+o[0]+'"'+(o[0]===st?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></div>'+
    UI.chips('jd',[['','Todas']].concat(['esp','pol','por'].map(k=>[k,Data.eixos[k].curto])),'');
  h+='<div id="jx-body">'+corpo()+'</div>';
  return {body:h}; }

/* jogo do dia: não repete o assunto dos últimos dias nem o mesmo tipo seguido; os pontos fracos têm preferência */
function escolheFoco(pula){ const j=Jg.est(), hj=D.iso(D.today()), n=Math.floor(D.today().getTime()/864e5), P=pesos();
  const C={}; temas().forEach(T=>{ if(T.a) T.modos.forEach(m=>{ if(m.t!=='qso') (C[T.a]=C[T.a]||[]).push(m); }); });
  const A=Object.keys(C); if(!A.length) return null;
  const H=(j.focoH||[]).slice(-Math.min(6,A.length-1)), ult=H.map(x=>x.a), livres=A.filter(a=>ult.indexOf(a)<0);
  const fr=livres.filter(a=>P[a]).sort((a,b)=>P[b]-P[a]), usarFraco=fr.length&&(n+(pula||0))%3!==0;
  const base=livres.length?livres:A, a=usarFraco?fr[0]:base[(n*7+(pula||0))%base.length];
  const antes=H.length?H[H.length-1].t:'', tipos=[...new Set(C[a].map(m=>m.t))].filter(t=>t!==antes), t=(tipos.length?tipos:[C[a][0].t])[(n+(pula||0))%(tipos.length||1)];
  const ms=C[a].filter(m=>m.t===t), m=ms[n%ms.length];
  j.focoH=(j.focoH||[]).concat({a:a,t:m.t,d:hj}).slice(-8);
  j.foco={d:hj,t:m.t,id:m.id,a:a,fraco:!!P[a],ok:false,v:2,pula:pula||0}; Store.save(); return j.foco; }
Jg.foco=function(){ const f=Jg.est().foco; if(f&&f.d===D.iso(D.today())&&(f.v===2||f.ok)&&Jg.achar(f.t,f.id)) return f; return escolheFoco(0); };
Jg.dia=function(){ const f=Jg.foco(), s=f&&Jg.achar(f.t,f.id); if(!s) return Jg._dia0(); const as=findAssunto(f.a);
  return {t:f.t,s:Object.assign({},s,{desc:f.fraco?'Reforço de um assunto com pendências.':'Rodízio: '+(as?as.a[1]:'outro assunto')+'.'})}; };

function progresso(){ const j=Jg.est(), fr=fracos(), L=temas(); L.forEach(T=>estado(T,j,fr));
  const linhas=[]; L.forEach(T=>T.modos.forEach(m=>{ if(j.rec[m.id]) linhas.push('<li class="jx-r">'+Jg.gi(m.t,'sm')+'<div><div class="t">'+E(T.nome)+'</div><div class="s">'+ROT[m.t]+(T.a?' · '+E(findAssunto(T.a).a[1]):'')+'</div></div><b class="jx-pts">'+recorde(m,j)+'</b></li>'); }));
  return {body:Jg.hero()+Jg.pMetas()+
    UI.card({id:'jx-rec',title:'Recordes',sum:D.plural(j.n,'partida jogada','partidas jogadas'),collapsed:true,body:linhas.length?'<ul class="jx-rg">'+linhas.join('')+'</ul>':'<p class="sub">Jogue uma rodada para registrar o primeiro recorde.</p>'})+
    Jg.pConq()+Jg.duePlacar()+Jg.dominio()}; }

/* busca ao digitar: redesenha só os resultados (o teclado não fecha) */
document.addEventListener('input',e=>{ if(e.target.id!=='jx-q') return; S.sel.jq=e.target.value; const b=document.getElementById('jx-body'); if(b) b.innerHTML=corpo(); });
document.addEventListener('click',e=>{ const x=s=>e.target.closest('['+s+']'), f=x('data-hf'), l=x('data-hl'), a=x('data-ha'), st=x('data-hs'), tr=x('data-ht');
  if(f){ const T=temas().find(t=>t.key===f.dataset.hf); if(!T) return; const j=Jg.est(), fav=j.fav=j.fav||{}, ks=T.modos.map(m=>m.t+':'+m.id);
    if(ks.some(k=>fav[k])) ks.forEach(k=>delete fav[k]); else fav[ks[0]]=1; Store.save(); App.render(true); }
  if(l){ ['jq','jd','jtp','jst'].forEach(k=>delete S.sel[k]); App.render(true); }
  if(a){ S.sel.ja=a.dataset.ha; App.render(true); const b=document.getElementById('jx-body'); if(b) b.scrollIntoView({block:'start'}); }
  if(st){ S.sel.jst=S.sel.jst===st.dataset.hs?'todos':st.dataset.hs; App.render(true); }
  if(tr){ const f0=Jg.est().foco; escolheFoco(((f0&&f0.pula)||0)+1); App.render(true); } });

Screens.jogos.inicio=inicio; Screens.jogos.placar=progresso;
/* Chefão da semana no topo de Jogar */
{ const I0=Screens.jogos.inicio; Screens.jogos.inicio=function(){ const r=I0.apply(this,arguments); try{ const h=Jg.bosCard(); if(h&&r&&typeof r.body==='string') r.body=h+r.body; }catch(e){ console.error(e); } return r; }; }
const tab=Data.tabs.find(t=>t.id==='jogos');
if(tab){ const p=tab.subs.find(s=>s[0]==='placar'); if(p) p[1]='Progresso';
  tab.help=['Jogos curtos, organizados por disciplina, assunto e tema.','Abra um assunto e toque no tipo de jogo para começar. Busca e filtros ajudam a achar; a estrela guarda um tema nos favoritos.','Metas, recordes e conquistas ficam em Progresso. A Trilha sugere uma sequência.']; }

const css=document.createElement('style'); css.textContent=
'.jx-hoje{display:grid;gap:14px;margin:0 0 14px}@media(min-width:760px){.jx-hoje{grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}}'+
'.jx-hero,.jx-cont{display:flex;flex-wrap:wrap;align-items:center;align-content:center;gap:14px;padding:20px;border-radius:24px}'+
'.jx-hero{color:#fff;background:radial-gradient(120% 140% at 100% 0%,#7455EE,rgba(116,85,238,0) 60%),linear-gradient(135deg,#140D3F,#3A24B8)}.jx-cont{background:var(--card);border:1px solid var(--line)}'+
'.jx-ht{flex:1 1 160px;min-width:0}.jx-ht span{font-size:var(--fs-s);font-weight:800;text-transform:uppercase;letter-spacing:.06em;opacity:.75}.jx-ht h3{margin:2px 0;font-size:var(--fs-t);font-weight:800;line-height:1.2}.jx-ht p{margin:0;font-size:var(--fs-s);opacity:.82}.jx-hero h3{color:#fff}'+
'.jx-hb{display:flex;gap:8px;width:100%}.jx-hb>*{flex:1}.jx-go,.jx-tr{min-height:46px;border-radius:99px;border:0;font:inherit;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}.jx-go{background:#D4F25A;color:#140D3F}.jx-go svg{width:16px;height:16px}.jx-tr{flex:0 0 96px;background:rgba(255,255,255,.14);color:#fff}'+
'.jx-nums{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 16px}@media(min-width:700px){.jx-nums{grid-template-columns:repeat(4,1fr)}}'+
'.jx-num{display:block;text-align:left;padding:12px 14px;border-radius:18px;border:1.5px solid transparent;background:var(--pri-soft);color:var(--txt);font:inherit}button.jx-num{cursor:pointer}.jx-num[aria-pressed=true]{border-color:var(--pri)}.jx-num b{display:block;font-size:var(--fs-m);font-weight:800;line-height:1.1}.jx-num span{font-size:var(--fs-s);color:var(--txt2d)}'+
'.jx-f{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 10px}.jx-f input,.jx-f select{width:100%;min-width:0;min-height:48px}.jx-f input{grid-column:1/-1}@media(min-width:760px){.jx-f{grid-template-columns:2fr 1fr 1fr}.jx-f input{grid-column:auto}}'+
'.jx-sort{width:100%;margin:12px 0 0}.jx-dh{display:flex;align-items:center;gap:8px;margin:22px 4px 10px;font-size:var(--fs-t);font-weight:800;letter-spacing:-.025em}'+
'.jx-cg{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(158px,1fr))}@media(min-width:760px){.jx-cg{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}}'+
'.jx-c,.jx-t{--k:#5F46E7;min-width:0;background:var(--card);border:1px solid var(--line);border-top:4px solid var(--k);border-radius:20px;color:var(--txt)}.jx-c.pol,.jx-t.pol{--k:#9B7BFF}.jx-c.por,.jx-t.por{--k:#A9C92E}.jx-c.mix,.jx-t.mix{--k:#9C9CB0}'+
'.jx-c{display:flex;flex-direction:column;gap:10px;padding:14px;font:inherit;text-align:left;cursor:pointer;transition:transform .15s}.jx-c:hover{transform:translateY(-2px)}.jx-c:active{transform:scale(.97)}'+
'.jx-ct{display:flex;justify-content:space-between;align-items:flex-start}.jx-ring{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(closest-side,var(--card) 74%,transparent 76%),conic-gradient(var(--k) calc(var(--p)*1%),var(--line) 0)}.jx-ring b{font-size:var(--fs-s);font-weight:800}'+
'.jx-cn{flex:1;font-size:var(--fs-b);font-weight:750;line-height:1.25}.jx-ic{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.jx-ic .gi.sm{width:24px;height:24px;border-radius:8px;box-shadow:none}.jx-ic em{font-style:normal;font-size:var(--fs-s);color:var(--txt2d)}'+
'.jx-top{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:18px 0 12px}.jx-top h3{margin:0;font-size:var(--fs-t);font-weight:800;flex:1 1 200px}.jx-mat{margin:18px 4px 8px;font-size:var(--fs-s);font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--pri)}.jx-n{display:flex;justify-content:space-between;align-items:center;margin:14px 4px 10px;font-weight:700}'+
'.jx-g{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}'+
'.jx-t{display:flex;flex-direction:column;gap:8px;padding:12px}.jx-t>.tag{align-self:flex-start}.jx-th{display:flex;align-items:flex-start;gap:6px}.jx-th h4{flex:1;margin:4px 0 0;font-size:var(--fs-b);font-weight:750;line-height:1.3}.jx-th h4 small{display:block;font-size:var(--fs-s);font-weight:700;color:var(--txt2d)}'+
'.jx-ms{display:grid;grid-template-columns:repeat(auto-fit,minmax(68px,1fr));gap:6px;margin-top:auto}'+
'.jx-m{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;padding:8px 2px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--txt);font:inherit;text-align:center;cursor:pointer}'+
'.jx-m:hover,.jx-m.ok{background:var(--pri-soft)}.jx-m:active{transform:scale(.96)}.jx-m .gi.sm{width:36px;height:36px;border-radius:12px}.jx-m>span:last-child{display:grid;min-width:0}'+
'.jx-m b{font-size:var(--fs-s);font-weight:750;line-height:1.2}.jx-m small{font-size:var(--fs-s);color:var(--txt2d)}.jx-m i{display:block;font-style:normal;color:#C98200}'+
'.jx-rg{list-style:none;margin:0;padding:0;display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}.jx-r{display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--line);border-radius:16px}.jx-r>div{flex:1;min-width:0}.jx-r .t{font-size:var(--fs-b);font-weight:700}.jx-r .s{font-size:var(--fs-s);color:var(--txt2d)}.jx-pts{font-size:var(--fs-b);white-space:nowrap}'+
'@media(min-width:700px){ol.jtr{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}ol.jtr>.jtc{grid-column:1/-1;margin-left:0}ol.jtr>.jtf{min-width:0;margin:0}ol.jtr::before{display:none}}';
document.head.appendChild(css);
})();

/* =====================================================================
   VISUAL E ANIMAÇÃO DOS JOGOS
   Personagens que reagem, fundo animado, efeitos em todos os jogos e pausa completa.
   Não muda regras, perguntas, recordes nem XP: só desenha por cima do que o app.js já faz.
   ===================================================================== */
(function(){
'use strict';
if(typeof Jg==='undefined') return;
const $=(s,r)=>(r||document).querySelector(s);
const RM=()=>{ try{ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
const pick=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- elenco: cinco personagens, um por "família" de jogo ---------- */
const CH={
  mente:{c:['#8C7BFF','#5F46E7'],fy:0,hx:9,hy:66,
    body:'<path d="M50 11C76 11 91 31 91 55c0 24-17 36-41 36S9 79 9 55C9 31 24 11 50 11z"/>',
    front:'<path d="M35 25q-9-1-9 8M50 18q8-1 10 6M65 27q8 1 8 9" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3.5" stroke-linecap="round"/>'},
  bolt:{c:['#FFD166','#F08A00'],fy:5,hx:10,hy:68,
    back:'<ellipse class="c2" cx="34" cy="91" rx="11" ry="5.5"/><ellipse class="c2" cx="66" cy="91" rx="11" ry="5.5"/>',
    body:'<rect x="13" y="22" width="74" height="68" rx="30"/>',
    front:'<path class="st" d="M56 1L38 25h11l-5 15 20-25H51z" fill="#FFF3B0"/>'},
  aqua:{c:['#5BE3F0','#2A9DB0'],fy:11,hx:14,hy:73,
    body:'<path d="M50 6C60 26 86 42 86 66c0 17-16 27-36 27S14 83 14 66C14 42 40 26 50 6z"/>',
    front:'<path d="M29 67q0-12 9-19" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>'},
  pipo:{c:['#D4F25A','#8FB515'],fy:5,hx:9,hy:68,
    back:'<path class="s2" d="M50 26V11"/><circle class="an" cx="50" cy="8" r="6.5" fill="#FF6B6B"/>',
    body:'<rect x="11" y="24" width="78" height="66" rx="26"/>',
    front:'<circle class="c2" cx="19" cy="40" r="2.4"/><circle class="c2" cx="81" cy="40" r="2.4"/>'},
  lila:{c:['#FF9BD2','#E0457B'],fy:7,hx:10,hy:68,
    back:'<path class="c1 st" d="M18 38L15 8l25 14zM82 38L85 8 60 22z"/><path d="M22 30l-1-14 11 7zM78 30l1-14-11 7z" fill="#FFD0E8"/>',
    body:'<path d="M50 20C74 20 90 36 90 58c0 21-17 33-40 33S10 79 10 58C10 36 26 20 50 20z"/>',
    front:'<path d="M15 64l-11-3M15 70l-11 3M85 64l11-3M85 70l11 3" stroke="#E0457B" stroke-width="2.2" stroke-linecap="round"/>'}
};
const TIPO={nav:'bolt',chu:'pipo',cor:'aqua',mem:'mente',for:'mente',tri:'bolt',bos:'bolt',duelo:'bolt',ord:'aqua',qua:'aqua',sus:'aqua',ter:'pipo',cac:'pipo',imp:'pipo',des:'lila',qso:'lila',tb:'lila'};

function rosto(fy){ return '<g class="fc" transform="translate(0 '+fy+')">'+
  '<ellipse class="ck" cx="27" cy="62" rx="6" ry="3.6"/><ellipse class="ck" cx="73" cy="62" rx="6" ry="3.6"/>'+
  '<g class="e-n"><ellipse class="ey" cx="37" cy="50" rx="5.2" ry="6.6"/><ellipse class="ey" cx="63" cy="50" rx="5.2" ry="6.6"/><circle class="sn" cx="38.8" cy="47.6" r="1.9"/><circle class="sn" cx="64.8" cy="47.6" r="1.9"/></g>'+
  '<g class="e-h"><path d="M31 53q6-10 12 0M57 53q6-10 12 0"/></g>'+
  '<g class="e-z"><path d="M31 51q6 5 12 0M57 51q6 5 12 0"/></g>'+
  '<g class="e-s"><path d="M29 45l14-5M71 45l-14-5"/></g>'+
  '<path class="m m-n" d="M43 63q7 6 14 0"/><path class="m m-h" d="M39 61q11 17 22 0z"/><path class="m m-s" d="M43 71q7-7 14 0"/><ellipse class="m m-o" cx="50" cy="67" rx="3.8" ry="4.8"/>'+
  '<path class="tr" d="M32 60q-4 6 0 9q4-3 0-9z"/><path class="sw" d="M82 34q-4 6 0 9q4-3 0-9z"/></g>'; }
function svg(c){ const hx=c.hx, hy=c.hy;
  return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g class="all"><g class="bo">'+(c.back||'')+'<g class="bd">'+c.body+'</g>'+(c.front||'')+rosto(c.fy)+
    '<ellipse class="hd c2 l" cx="'+hx+'" cy="'+hy+'" rx="7.5" ry="8.5"/><ellipse class="hd c2 r" cx="'+(100-hx)+'" cy="'+hy+'" rx="7.5" ry="8.5"/></g>'+
    '<g transform="translate(89 16)"><path class="sp" d="M0-7L2-2L7 0L2 2L0 7L-2 2L-7 0L-2-2z"/></g><g transform="translate(11 24)"><path class="sp b" d="M0-6L1.6-1.6L6 0L1.6 1.6L0 6L-1.6 1.6L-6 0L-1.6-1.6z"/></g>'+
    '<text class="zz" x="72" y="22">z</text><text class="zz b" x="83" y="11">z</text></g></svg>'; }
/* k = personagem, m = humor (idle, joy, happy, cheer, sad, worry, think, sleep) */
Jg.jxChar=function(k,m,cls){ const c=CH[k]||CH.mente;
  return '<span class="jx-ch'+(cls?' '+cls:'')+'" data-m="'+(m||'idle')+'" style="--c1:'+c.c[0]+';--c2:'+c.c[1]+'">'+svg(c)+'</span>'; };
Jg.jxHero=function(t){ return '<span class="jx-hm">'+Jg.jxChar(TIPO[t]||'mente','joy')+'</span>'; };

/* ---------- falas ---------- */
const FR={ok:['Isso aí!','Mandou bem!','Certeira!','Boa!','É isso!','Show!','Na mosca!'],
  no:['Quase! Respira.','Acontece. Anota!','Sem pânico.','Errar ensina também.','Na próxima vai.'],
  hi:['Bora!','Vamos nessa!','Foco total.','Pronto para o desafio?'],
  worry:['Rápido!','O tempo está acabando!','Corre!'],
  volta:['Voltei! Vamos.','De volta ao jogo!']};
const J={k:'mente',st:0,mx:0,mt:0,iv:0,ult:''};
const el=id=>document.getElementById(id);

function humor(m,ms){ const e=el('jx-ch'); if(!e||(Jg.pz&&m!=='sleep')||(J.preso&&m!=='sleep')) return;
  e.dataset.m=''; void e.offsetWidth; e.dataset.m=m; clearTimeout(J.mt);
  if(m!=='idle'&&m!=='sleep') J.mt=setTimeout(()=>{ const x=el('jx-ch'); if(x&&!Jg.pz&&x.dataset.m!=='worry') x.dataset.m='idle'; },ms||1500); }
function fala(t,m,ms){ const b=el('jx-bub'); if(b&&!Jg.pz){ b.firstChild.textContent=t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } if(m) humor(m,ms); }
function sc(){ const c=el('jx-sc'); if(!c) return; if(J.st<2){ c.hidden=true; return; } c.hidden=false; c.innerHTML=Jg.svg('flame')+'x'+J.st; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
function reage(t){ if(!el('jx-ch')) return;
  if(t==='ok'){ solta(); J.st++; J.mx=Math.max(J.mx,J.st); sc(); if(J.st>=3) fala(J.st>=5?'Imparável! x'+J.st:'Sequência x'+J.st+'!','cheer',1900); else fala(pick(FR.ok),'happy'); }
  else if(t==='no'){ J.st=0; sc(); solta(); fala(pick(FR.no),'sad',2000); clearTimeout(J.mt); J.preso=true; J.bt=false; }
  else if(t==='vai') fala('Vai!','cheer',900);
  else if(t==='tick'){ const e=el('jx-ch'); if(e&&!Jg.pz){ e.classList.remove('tap'); void e.offsetWidth; e.classList.add('tap'); } } }

/* depois de um erro o rosto preocupado fica até a pessoa seguir em frente */
const SEGUE='#jg-mc,#jg-ok,#ds-ct,[data-jg="tcont"],[data-jg="bsn"],[data-jg="tbn"],[data-jg="imn"],[data-jg="sun"],[data-jg="qsc"]';
function solta(){ if(!J.preso) return; J.preso=false; const e=el('jx-ch'); if(e&&!Jg.pz) e.dataset.m='idle'; }
document.addEventListener('click',ev=>{ const b=J.preso&&!Jg.pz&&ev.target.closest&&ev.target.closest('#jg-b button'); if(!b) return;
  if(b.matches(SEGUE)||!$('#jg-b '+SEGUE.split(',').join(',#jg-b '))) solta(); },true);

/* palco: fundo animado + faixa com o personagem, logo abaixo do cabeçalho do jogo */
function palco(k){ const o=el('jogo'); if(!o) return; const c=CH[k]||CH.mente; J.k=k; J.st=0; J.mx=0; J.preso=false;
  const bg=document.createElement('div'); bg.className='jx-bg'; bg.setAttribute('aria-hidden','true'); bg.innerHTML=Array.from({length:8},()=>'<i></i>').join(''); o.insertBefore(bg,o.firstChild);
  const st=document.createElement('div'); st.id='jx-st'; st.className='jx-st'; st.setAttribute('aria-hidden','true');
  st.innerHTML=Jg.jxChar(k,'idle').replace('class="jx-ch"','class="jx-ch" id="jx-ch"')+'<div class="jx-bub" id="jx-bub"><span></span></div><div class="jx-sc" id="jx-sc" hidden></div>';
  const h=$('.jg-h',o); if(h) h.insertAdjacentElement('afterend',st); else o.appendChild(st);
  fala(pick(FR.hi),'happy',1400); vigia(); }
/* quando o tempo aperta (item caindo na Triagem, barra baixa na Escolha certa), o personagem se preocupa */
function vigia(){ clearInterval(J.iv); J.iv=setInterval(()=>{ const e=el('jx-ch'); if(!e){ clearInterval(J.iv); return; } if(Jg.pz) return; if(J.preso){ if($('#jg-b '+SEGUE.split(',').join(',#jg-b '))) J.bt=true; else if(J.bt) solta(); } const m=e.dataset.m; if(m!=='idle'&&m!=='worry') return;
  const b=el('jg-tb'), w=b?parseFloat(b.style.width):NaN, u=!!$('.jg-item.urg')||(w>0&&w<28);
  if(u&&m!=='worry') fala(pick(FR.worry),'worry'); else if(!u&&m==='worry') e.dataset.m='idle'; },600); }

const INI0=Jg.INI; Jg.INI=function(t,s){ try{ if(!el('jx-st')) palco(TIPO[t]||'mente'); }catch(e){ console.error(e); } return INI0.apply(this,arguments); };
const SOM0=Jg.som; Jg.som=function(t){ try{ reage(t); }catch(e){} return SOM0.apply(this,arguments); };
/* o Chefão usa sons próprios */
const BOS0=Jg.bosSom; if(BOS0) Jg.bosSom=function(t){ try{ if(t==='hurt') reage('no'); else if(t==='hit') reage('ok'); }catch(e){} return BOS0.apply(this,arguments); };
const FECHA0=Jg.fecha; Jg.fecha=function(){ clearInterval(J.iv); clearTimeout(J.mt); return FECHA0.apply(this,arguments); };

/* cada tela nova do jogo ganha uma entrada animada (só nos primeiros instantes, para não repetir a cada toque) */
const TELA0=Jg.tela; Jg.tela=function(){ const r=TELA0.apply(this,arguments); const b=el('jg-b'); if(b){ clearTimeout(b._jx); b.classList.add('jx-new'); b._jx=setTimeout(()=>b.classList.remove('jx-new'),1300); } return r; };

/* ---------- efeitos: explosão de confete e chuva no fim ---------- */
Jg.burst=function(e,n){ const o=el('jogo'); if(!o||!e||!e.getBoundingClientRect||!o.animate) return; const r=e.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2, cs=[Jg.LIME,'#8C7BFF','#5BE3F0','#FFC857','#FF9BD2','#FFFFFF'], N=Math.round((n||14)*(RM()?.5:1.5));
  for(let i=0;i<N;i++){ const p=document.createElement('i'), a=Math.random()*6.283, d=50+Math.random()*115, s=5+Math.random()*7, rot=Math.round(Math.random()*540-270), f=i%3;
    p.className='jx-pf'; p.style.cssText='left:'+cx+'px;top:'+cy+'px;width:'+s+'px;height:'+(f===1?s*1.7:s)+'px;background:'+cs[i%cs.length]+';border-radius:'+(f===0?'50%':'2px')+(f===2?';clip-path:polygon(50% 0,62% 36%,100% 38%,70% 60%,80% 100%,50% 76%,20% 100%,30% 60%,0 38%,38% 36%)':'');
    o.appendChild(p); const dx=Math.cos(a)*d, dy=Math.sin(a)*d;
    const an=p.animate([{transform:'translate(-50%,-50%) scale(.2) rotate(0deg)',opacity:1},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale(1) rotate('+rot+'deg)',opacity:1,offset:.5},{transform:'translate(calc(-50% + '+dx*1.15+'px),calc(-50% + '+(dy+70)+'px)) scale(.5) rotate('+rot*1.5+'deg)',opacity:0}],{duration:800+Math.random()*400,easing:'cubic-bezier(.2,.7,.3,1)',delay:Math.random()*60});
    an.onfinish=()=>p.remove(); } };
function confete(n){ const o=el('jogo'); if(!o||RM()) return; const w=document.createElement('div'), cs=[Jg.LIME,'#8C7BFF','#5BE3F0','#FFC857','#FF9BD2','#FFFFFF']; w.className='jx-cfw'; w.setAttribute('aria-hidden','true');
  for(let i=0;i<n;i++){ const p=document.createElement('i'); p.style.cssText='left:'+(Math.random()*100).toFixed(1)+'%;background:'+cs[i%cs.length]+';width:'+(6+Math.floor(Math.random()*6))+'px;height:'+(8+Math.floor(Math.random()*8))+'px;animation-duration:'+(2.4+Math.random()*2).toFixed(2)+'s;animation-delay:'+(Math.random()*1.1).toFixed(2)+'s;--r:'+Math.round(Math.random()*720-360)+'deg;--x:'+Math.round(Math.random()*140-70)+'px'; w.appendChild(p); }
  o.appendChild(w); setTimeout(()=>{ if(w.parentNode) w.remove(); },6500); }

/* ---------- tela final: o personagem comemora (ou consola) ---------- */
const FIM0=Jg.fimTela; Jg.fimTela=function(o){ const r=FIM0.apply(this,arguments); try{ fim(o); }catch(e){ console.error(e); } return r; };
function fim(o){ J.preso=false; const st=el('jx-st'); if(st) st.classList.add('jx-off'); clearInterval(J.iv); clearTimeout(J.mt);
  const f=$('#jg-b .jg-fim'); if(!f) return; const n=(o&&o.est)||1, m=n>=3?'cheer':n===2?'happy':'think', t=n>=3?'Perfeito!':n===2?'Muito bom!':'Na próxima vai!';
  f.insertAdjacentHTML('afterbegin','<div class="jx-fc">'+Jg.jxChar(J.k,m,'big')+'<div class="jx-bub">'+t+'</div></div>');
  if(n>=2) confete(n>=3?50:26); }

/* ---------- pausa: tempo, animações e personagem congelam; atalho P ou Esc ---------- */
const PA0=Jg.pausa; Jg.pausa=function(){ const r=PA0.apply(this,arguments); if(Jg.pz){ const o=el('jogo'); if(o){ o.classList.add('jx-pz'); const e=el('jx-ch'); if(e){ clearTimeout(J.mt); e.dataset.m='sleep'; }
    const p=$('.jg-pzi',o); if(p&&!$('.jx-ch',p)){ p.insertAdjacentHTML('afterbegin',Jg.jxChar(J.k,'sleep','big'));
      const b=p.querySelector('[data-jg="x"]'), s=document.createElement('button'); s.type='button'; s.className='jg-btn g'; s.id='jx-snd'; s.setAttribute('data-jx','snd'); s.textContent=somTxt(); if(b) p.insertBefore(s,b); else p.appendChild(s); } } } return r; };
const RE0=Jg.retoma; Jg.retoma=function(){ const was=Jg.pz, r=RE0.apply(this,arguments); if(was){ const o=el('jogo'); if(o) o.classList.remove('jx-pz'); fala(pick(FR.volta),'happy',1400); if(J.preso){ const e=el('jx-ch'); if(e) e.dataset.m='sad'; } } return r; };
const somTxt=()=>'Som: '+((Store.data.config||{}).sons===false?'desligado':'ligado');
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-jx="snd"]'); if(!b) return; const c=Store.data.config=Store.data.config||{}; c.sons=c.sons===false; Store.save(); b.textContent=somTxt(); });
document.addEventListener('keydown',e=>{ const o=el('jogo'); if(!o) return; const k=e.key; if(k!=='Escape'&&k!=='p'&&k!=='P') return;
  if(e.metaKey||e.ctrlKey||e.altKey||$('.jg-fim',o)||(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) return; if(!Jg.pz&&!Jg.g) return;
  e.preventDefault(); e.stopImmediatePropagation(); if(Jg.pz) Jg.retoma(); else Jg.pausa(); },true);

/* ---------- estilo ---------- */
const P=(ms,s)=>ms.map(m=>'.jx-ch[data-m='+m+'] '+s).join(',');
let base='.jg{isolation:isolate}'+
'.jx-ch{display:block;width:56px;height:56px;flex:none;position:relative;--c1:#8C7BFF;--c2:#5F46E7}.jx-ch.big{width:112px;height:112px}'+
'.jx-ch svg{display:block;width:100%;height:100%;overflow:visible}.jx-ch svg *{transform-box:fill-box;transform-origin:50% 50%}.jx-ch .all,.jx-ch .bo{transform-origin:50% 100%}'+
'.jx-ch .c1{fill:var(--c1)}.jx-ch .c2{fill:var(--c2)}.jx-ch .st{stroke:var(--c2);stroke-width:2.5;stroke-linejoin:round}.jx-ch .s2{stroke:var(--c2);stroke-width:4;stroke-linecap:round;fill:none}'+
'.jx-ch .bd *{fill:var(--c1);stroke:var(--c2);stroke-width:2.5;stroke-linejoin:round}'+
'.jx-ch .ey{fill:#140D3F}.jx-ch .sn{fill:#fff}.jx-ch .ck{fill:#FF5E8A;opacity:.38}.jx-ch .tr,.jx-ch .sw{fill:#6FD6FF}'+
'.jx-ch .e-h path,.jx-ch .e-z path,.jx-ch .e-s path,.jx-ch .m-n,.jx-ch .m-s{fill:none;stroke:#140D3F;stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}.jx-ch .m-h,.jx-ch .m-o{fill:#140D3F}'+
'.jx-ch .e-h,.jx-ch .e-z,.jx-ch .e-s,.jx-ch .m-h,.jx-ch .m-s,.jx-ch .m-o,.jx-ch .tr,.jx-ch .sw,.jx-ch .sp,.jx-ch .zz{display:none}'+
'.jx-ch .sp{fill:#FFC857}.jx-ch .zz{font:800 15px Inter,system-ui,sans-serif;fill:var(--c2)}'+
P(['joy','happy','cheer'],'.e-n')+','+P(['joy','happy','cheer'],'.m-n')+','+P(['sad','worry','think'],'.m-n')+','+P(['sleep'],'.e-n')+'{display:none}'+
P(['joy','happy','cheer'],'.e-h')+','+P(['joy','happy','cheer'],'.m-h')+','+P(['joy','happy','cheer'],'.sp')+','+P(['sad'],'.m-s')+','+P(['sad','worry'],'.e-s')+','+P(['sad'],'.tr')+','+P(['worry'],'.m-o')+','+P(['worry'],'.sw')+','+P(['think'],'.m-o')+','+P(['sleep'],'.e-z')+','+P(['sleep'],'.zz')+'{display:inline}'+
'.jx-bg{position:absolute;inset:0;overflow:hidden;z-index:-1;pointer-events:none}.jx-bg i{position:absolute;bottom:-120px;border-radius:50%;background:var(--pri,#7C66FF);opacity:.1}.jx-bg i:nth-child(3n+2){background:#D4F25A;opacity:.17}.jx-bg i:nth-child(3n){background:#5BE3F0;opacity:.14}'+
'.jx-st{display:flex;align-items:center;gap:10px;padding:2px 16px 0;flex:none;min-height:58px}.jx-st.jx-off{display:none}'+
'.jx-bub{position:relative;flex:0 1 auto;max-width:min(62%,320px);padding:8px 13px;border-radius:16px;background:var(--card,#fff);border:1px solid var(--line,rgba(20,13,63,.14));color:var(--txt,#140D3F);font-size:var(--fs-b);font-weight:750;line-height:1.25}'+
'.jx-bub::before{content:"";position:absolute;left:-6px;top:50%;width:11px;height:11px;margin-top:-6px;background:inherit;border-left:1px solid var(--line,rgba(20,13,63,.14));border-bottom:1px solid var(--line,rgba(20,13,63,.14));transform:rotate(45deg)}'+
'.jx-sc{margin-left:auto;display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border-radius:99px;background:#FFC857;color:#140D3F;font-weight:800;font-size:var(--fs-b)}.jx-sc svg{width:15px;height:15px}.jx-sc[hidden]{display:none}'+
'@media(max-height:560px){.jx-st{display:none}}'+
'.jx-fc{display:flex;align-items:center;justify-content:center;gap:12px;margin:0 0 6px}.jx-fc .jx-bub{max-width:55%}'+
'.jg-pzi .jx-ch.big{margin:0 auto 6px}.jg-pzi>.jg-i{display:none}#jx-snd{margin-top:8px}'+
'.jx-hm{flex:none;display:block;width:76px;height:76px}.jx-hm .jx-ch{width:76px;height:76px}'+
'.jx-pf{position:fixed;z-index:60;pointer-events:none;will-change:transform,opacity}'+
'.jx-cfw{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:3}.jx-cfw i{position:absolute;top:-24px;border-radius:2px}';
/* posições do fundo */
for(let i=1;i<=8;i++) base+='.jx-bg i:nth-child('+i+'){left:'+((i*37)%92)+'%;width:'+(26+(i*19)%46)+'px;height:'+(26+(i*19)%46)+'px}';

/* tudo o que se mexe fica aqui: quem pede "reduzir movimento" no iPad vê o mesmo visual, só que parado */
let anim='@keyframes jxBreath{50%{transform:scale(1.03,.97)}}@keyframes jxBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}'+
'@keyframes jxSway{50%{transform:rotate(12deg)}}@keyframes jxBob{50%{translate:0 -4px}}@keyframes jxBobT{50%{transform:translateY(-6%)}}'+
'@keyframes jxJump{0%{transform:none}18%{transform:translateY(0) scale(1.12,.86)}48%{transform:translateY(-22%) scale(.94,1.1)}74%{transform:translateY(0) scale(1.08,.92)}100%{transform:none}}'+
'@keyframes jxDance{0%,100%{transform:translateY(0) rotate(-8deg)}25%{transform:translateY(-16%) rotate(0)}50%{transform:translateY(0) rotate(8deg)}75%{transform:translateY(-16%) rotate(0)}}'+
'@keyframes jxDroop{to{transform:translateY(6%) rotate(-5deg) scale(1.03,.94)}}@keyframes jxShiv{0%,100%{transform:translateX(-2%)}50%{transform:translateX(2%)}}'+
'@keyframes jxSleep{50%{transform:translateY(2%) scale(1.04,.96)}}@keyframes jxTilt{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}'+
'@keyframes jxArms{from{transform:translateY(0)}to{transform:translateY(-55%)}}@keyframes jxTear{0%{transform:translateY(-10%);opacity:0}30%{opacity:1}100%{transform:translateY(120%);opacity:0}}'+
'@keyframes jxZ{0%{transform:translate(0,6px) scale(.6);opacity:0}30%{opacity:1}100%{transform:translate(9px,-18px) scale(1.15);opacity:0}}@keyframes jxSp{0%,100%{transform:scale(0) rotate(0);opacity:0}45%{transform:scale(1) rotate(70deg);opacity:1}}'+
'@keyframes jxTap{40%{transform:scale(.9,1.08)}}@keyframes jxAn{50%{transform:translateY(-8%) scale(1.15)}}@keyframes jxBub{0%{scale:.6;opacity:0}60%{scale:1.06;opacity:1}100%{scale:1}}'+
'@keyframes jxDrift{from{transform:translateY(0) scale(.8)}to{transform:translateY(-120vh) scale(1.25)}}@keyframes jxSpin{to{transform:rotate(1turn)}}@keyframes jxRing{0%{transform:scale(1);opacity:.9}100%{transform:scale(1.22,1.45);opacity:0}}'+
'@keyframes jxUp{from{opacity:0;translate:0 18px}to{opacity:1;translate:0 0}}@keyframes jxRow{from{opacity:0;translate:-26px 0}to{opacity:1;translate:0 0}}@keyframes jxCardIn{from{opacity:0;scale:.4;rotate:-10deg;translate:0 20px}to{opacity:1;scale:1;rotate:0deg;translate:0 0}}'+
'@keyframes jxPopIn{0%{opacity:0;scale:.5}65%{scale:1.08;opacity:1}100%{scale:1}}@keyframes jxFade{from{opacity:0}to{opacity:1}}@keyframes jxOver{from{opacity:0;scale:.97}to{opacity:1;scale:1}}'+
'@keyframes jxOk{0%{scale:1}35%{scale:1.07;filter:brightness(1.12)}100%{scale:1}}@keyframes jxNo{0%,100%{translate:0 0}20%{translate:-9px 0}40%{translate:8px 0}60%{translate:-5px 0}80%{translate:3px 0}}'+
'@keyframes jxSel{0%{scale:1}50%{scale:1.04}100%{scale:1.02}}@keyframes jxPulse{50%{scale:1.1}}@keyframes jxMatch{0%{scale:1}30%{scale:1.14;filter:brightness(1.2) drop-shadow(0 0 10px #D4F25A)}60%{scale:.96}100%{scale:1}}'+
'@keyframes jxBeat{0%,100%{scale:1}15%{scale:1.22}30%{scale:1}45%{scale:1.14}}@keyframes jxFlame{from{scale:1;rotate:-4deg}to{scale:1.18;rotate:4deg}}@keyframes jxShine{to{transform:translateX(100%)}}'+
'@keyframes jxTwinkle{0%,100%{scale:1;rotate:0deg}50%{scale:1.14;rotate:7deg;filter:drop-shadow(0 0 7px #FFC857)}}@keyframes jxGlow{50%{text-shadow:0 0 14px rgba(212,242,90,.9);scale:1.06}}@keyframes jxWob{0%,100%{rotate:-3deg;scale:1}50%{rotate:3deg;scale:1.07}}'+
'@keyframes jxFall{from{transform:translate(0,0) rotate(0)}to{transform:translate(var(--x),112vh) rotate(var(--r))}}@keyframes jxNudge{50%{translate:6px 0}}@keyframes jxBlinkG{50%{box-shadow:0 0 0 4px rgba(255,200,87,.55)}}@keyframes jxUrg{from{scale:1;filter:none}to{scale:1.05;filter:drop-shadow(0 0 10px #FF6B6B)}}'+
/* personagem */
'.jx-ch .bo{animation:jxBreath 3.4s ease-in-out infinite}.jx-ch .ey{animation:jxBlink 4.4s infinite}.jx-ch .hd.l{transform-origin:50% 0;animation:jxSway 3.6s ease-in-out infinite}.jx-ch .hd.r{transform-origin:50% 0;animation:jxSway 3.6s -1.8s ease-in-out infinite reverse}.jx-ch .an{animation:jxAn 1.6s ease-in-out infinite}'+
'.jx-ch[data-m=joy] .all{animation:jxBobT 2.2s ease-in-out infinite}'+
'.jx-ch[data-m=happy] .all{animation:jxJump .75s cubic-bezier(.3,1.4,.5,1)}.jx-ch[data-m=cheer] .all{animation:jxDance .8s ease-in-out infinite}.jx-ch[data-m=sad] .all{animation:jxDroop .7s ease-out forwards}.jx-ch[data-m=worry] .all{animation:jxShiv .22s linear infinite}.jx-ch[data-m=sleep] .all{animation:jxSleep 3.6s ease-in-out infinite}.jx-ch[data-m=think] .all{animation:jxTilt 1.3s ease-in-out infinite alternate}'+
'.jx-ch[data-m=cheer] .hd,.jx-ch[data-m=happy] .hd{animation:jxArms .35s ease-in-out infinite alternate}.jx-ch[data-m=sad] .tr{animation:jxTear 1.3s ease-in infinite}.jx-ch[data-m=sleep] .zz{animation:jxZ 2.6s ease-out infinite}.jx-ch[data-m=sleep] .zz.b{animation-delay:1.1s}'+
'.jx-ch[data-m=happy] .sp,.jx-ch[data-m=cheer] .sp,.jx-ch[data-m=joy] .sp{animation:jxSp 1.2s ease-in-out infinite}.jx-ch .sp.b{animation-delay:.5s!important}.jx-ch.tap{animation:jxTap .2s}'+
'.jx-bub.pop{animation:jxBub .4s cubic-bezier(.3,1.5,.5,1)}.jx-sc.pop{animation:jxPopIn .4s cubic-bezier(.3,1.5,.5,1)}.jx-sc svg{animation:jxFlame .5s ease-in-out infinite alternate}'+
/* fundo, entrada e pausa */
'.jx-bg i{animation:jxDrift 20s linear infinite}:where(.jg){animation:jxOver .35s cubic-bezier(.2,.9,.3,1)}.jg-pz{animation:jxFade .3s}.jg-pzi{animation:jxPopIn .5s cubic-bezier(.3,1.5,.5,1)}'+
'.jx-pz>:not(#jg-pz),.jx-pz>:not(#jg-pz) *,.jx-pz>:not(#jg-pz) *::before,.jx-pz>:not(#jg-pz) *::after{animation-play-state:paused!important}'+
':where(.jg-b.jx-new)>*{animation:jxUp .45s cubic-bezier(.2,.9,.3,1) backwards}:where(.jg-b.jx-new) .jg-grid>.jg-c{animation:jxCardIn .55s cubic-bezier(.2,.9,.3,1.2) backwards}'+
':where(.jg-b.jx-new) .jg-ord:not(#jg-ord)>li{animation:jxRow .42s cubic-bezier(.2,.9,.3,1) backwards}:where(.jg-b.jx-new) .jg-bins>.jg-bin{animation:jxUp .45s cubic-bezier(.2,.9,.3,1.2) backwards}:where(.jg-b.jx-new) .ds-card{animation:jxCardIn .5s cubic-bezier(.2,.9,.3,1.2) backwards}:where(.jg-b.jx-new) .qs-p.n{animation:jxPopIn .5s backwards}'+
':where(.jg-b.jx-new) .jg-fim>*{animation:jxUp .5s cubic-bezier(.2,.9,.3,1) backwards}:where(.jg-b.jx-new) .jg-ft{animation:jxPopIn .6s cubic-bezier(.3,1.6,.5,1) .35s backwards}'+
/* jogos */
'.jg-c.ok{animation:jxMatch .7s}ul:not(#jg-ord) .jg-oi.ok,.jg-k.ok{animation:jxOk .55s cubic-bezier(.3,1.5,.5,1)}ul:not(#jg-ord) .jg-oi.no,.jg-k.no,.jg-ce.no{animation:jxNo .45s}#jg-ord .jg-oi.sel{animation:jxSel .25s ease-out forwards}#jg-ord .jg-oi.no{animation:jxNo .45s}'+
'.jg-ce.sel{animation:jxPulse .9s ease-in-out infinite}.jg-ce.dc{animation:jxBlinkG 1s ease-in-out infinite}.jg-oi:active,.jg-bin:active,.jg-btn:active,.jg-k:active,.jg-ce:active,.jg-c:active{scale:.96}'+
'.jg-vd svg:not(.x){animation:jxBeat 1.3s ease-in-out infinite}.jg-cb svg{animation:jxFlame .5s ease-in-out infinite alternate}.jg-pp i.f{animation:jxPopIn .45s cubic-bezier(.3,1.6,.5,1)}.jg-bin.certo{animation:jxPulse .5s ease-in-out 3}.jg-item.urg{animation:jxUrg .45s ease-in-out infinite alternate}'+
'.jg-tb i{position:relative;overflow:hidden}.jg-tb i::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:translateX(-100%);animation:jxShine 1.5s linear infinite}'+
'.ds-ar span:first-child{animation:jxNudge 1.6s ease-in-out infinite reverse}.ds-ar span:last-child{animation:jxNudge 1.6s ease-in-out infinite}'+
'.jg-fim .jg-est span.on svg{animation:jxTwinkle 2.4s ease-in-out infinite;animation-delay:var(--d,0ms)}.jg-xpn b{display:inline-block;animation:jxGlow 1.7s ease-in-out infinite}.jg-rec{display:inline-block;animation:jxWob 1.3s ease-in-out infinite}'+
'.jg-barra i{position:relative;overflow:hidden}.jg-barra i::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.6),transparent);transform:translateX(-100%);animation:jxShine 1.8s linear infinite}'+
'.jx-cfw i{animation:jxFall linear both}';
const ST=(sel,n,passo,ini,nome,dur,ease)=>{ let s=''; for(let i=1;i<=n;i++) s+=sel+':nth-child('+i+'){animation-delay:'+Math.round(ini+i*passo)+'ms}'; return s; };
anim+=ST(':where(.jg-b.jx-new)>*',8,55,0)+ST(':where(.jg-b.jx-new) .jg-grid>.jg-c',16,38,120)+ST(':where(.jg-b.jx-new) .jg-ord:not(#jg-ord)>li',6,75,160)+ST(':where(.jg-b.jx-new) .jg-bins>.jg-bin',6,70,220)+ST(':where(.jg-b.jx-new) .jg-fim>*:not(.jg-ft)',10,90,120);
for(let i=1;i<=8;i++) anim+='.jx-bg i:nth-child('+i+'){animation-duration:'+(15+i*3)+'s;animation-delay:-'+(i*2.7).toFixed(1)+'s}';
/* tela "Jogar": mascote do jogo do dia, brilho girando e botão que pulsa */
anim+='.jx-hero{position:relative;overflow:hidden}.jx-hero::before{content:"";position:absolute;inset:-60%;background:conic-gradient(from 0deg,transparent 0,rgba(212,242,90,.2) 12%,transparent 30%);animation:jxSpin 10s linear infinite;pointer-events:none}.jx-hero>*{position:relative}'+
  '.jx-go{position:relative}.jx-go::after{content:"";position:absolute;inset:0;border-radius:99px;border:2px solid #D4F25A;animation:jxRing 2.2s ease-out infinite;pointer-events:none}'+
  '.jx-ic .gi{animation:jxBob 3.2s ease-in-out infinite}.jx-ic .gi:nth-child(2n){animation-delay:-.9s}.jx-ic .gi:nth-child(3n){animation-delay:-1.8s}.jx-m:active,.jx-c:active{scale:.96}';

const css=document.createElement('style'); css.textContent=base+'@media(prefers-reduced-motion:no-preference){'+anim+'}'; document.head.appendChild(css);
})();

/* =====================================================================
   NAVE DO EDITAL (fliperama 1 de 4)
   A pergunta fica no topo e as alternativas descem. Toque na arena: a nave vai para aquela coluna. Dois botões de tiro: CERTO (verde) carimba o BOM; ERRADO (vermelho) destrói o RUIM.
   Bom = alternativa certa, nota 10, chocolate, estrela. Ruim = alternativa errada, bomba, zero. A pergunta só termina quando TUDO o que apareceu teve uma ação (certa pega + erradas e itens ruins destruídos).
   Perde vida: tiro ERRADO na certa/item bom, tiro CERTO em errada/item ruim, deixar a certa passar, deixar errada ou item ruim passar. Item bom que passa só zera o combo.
   Nível 1: duas alternativas; 2: três + itens; 3 e 4: quatro em TRÊS colunas (4 mais rápido).
   Conteúdo: só BANCO_QUESTOES (gabarito em "g", assunto em "a"). Recorde, XP, metas e conquistas usam o Jg.grava.
   Erros voltam para Revisar › Erros pelo mesmo Jg.revisaErros dos outros jogos (origem "jogo").
   ===================================================================== */
(function(){
'use strict';
if(typeof Jg==='undefined') return;
const E=s=>UI.esc(s);
const RM=()=>{ try{ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const NOTA='Vem do banco de questões e de perguntas escritas para a plataforma. O gabarito do banco é o do banco: em caso de dúvida, confira na prova original ou na fonte.';
const LE=140, LA=50, RODADA=20;   /* 20 perguntas = 4 níveis de 5 */   /* enunciado e alternativas curtos o bastante para ler em voo (ajuste aqui se faltar/sobrar pergunta) */
const NVI={vida:{g:1,v:'<path d="M24 41C10 32 6 25 6 18a9.5 9.5 0 0118-4 9.5 9.5 0 0118 4c0 7-4 14-18 23z" fill="#FF4D6D" stroke="#B3123A" stroke-width="2.5" stroke-linejoin="round"/>'},nota:{g:1,v:'<rect x="6" y="9" width="36" height="30" rx="4" fill="#E9F8D0" stroke="#2E9B4A" stroke-width="2.5"/><text x="24" y="31" text-anchor="middle" font-size="19" font-weight="800" font-family="system-ui,sans-serif" fill="#1E7A38">10</text>'},
  choc:{g:1,v:'<rect x="9" y="7" width="30" height="34" rx="4" fill="#7B4A2D"/><path d="M9 18.5h30M9 30h30M19 7v34M29 7v34" stroke="#A8693F" stroke-width="2"/>'},
  star:{g:1,v:'<path d="M24 5l5.4 11.4 12.4 1.6-9.1 8.6 2.3 12.4L24 32.9 13 39l2.3-12.4-9.1-8.6 12.4-1.6z" fill="#FFC857" stroke="#E39A1C" stroke-width="2" stroke-linejoin="round"/>'},
  bomba:{g:0,v:'<circle cx="22" cy="28" r="13" fill="#2B2B38"/><path d="M30 17l5-5" stroke="#8A6A3A" stroke-width="3" stroke-linecap="round"/><circle cx="37" cy="10" r="3.5" fill="#FF9F1C"/><circle cx="17" cy="23" r="3" fill="#fff" opacity=".35"/>'},
  zero:{g:0,v:'<rect x="6" y="9" width="36" height="30" rx="4" fill="#FFE3E3" stroke="#D63B3B" stroke-width="2.5"/><text x="24" y="32" text-anchor="middle" font-size="22" font-weight="800" font-family="system-ui,sans-serif" fill="#B42323">0</text>'}};
const DEP=/\b(texto|trecho|par[aá]grafo|figura|tira|charge|tirinha|cartum|gr[aá]fico|tabela|imagem|abaixo|acima|destacad[oa]s?|sublinhad[oa]s?|colchetes)\b/i,
  REF=/(anteriores|nenhuma das|todas as alternativas|alternativas? [a-e]\b)|^(?:[IVX]+(?:,| e)?\s*)+(?:apenas)?\.?$/i;

/* ---------- registro no sistema de jogos ---------- */
Jg.NOME.nav='Nave do edital';
Jg.IC.g_nav='<path d="M12 1.8c2.8 3 4.2 6.6 4.2 10.6l2.5 3.4v3.3l-3.4-1.3H8.7l-3.4 1.3v-3.3l2.5-3.4c0-4 1.4-7.6 4.2-10.6z"/><circle cx="12" cy="10.2" r="1.9" style="fill:var(--c2,#4A35D0)"/><path d="M9.8 20.6h4.4L12 23.2z" opacity=".6"/>';
Jg.GI.nav='g_nav'; Jg.GC.nav=['#7C66FF','#E0457B'];
{ const L0=Jg.lista; Jg.lista=function(t){ return t==='nav'?Jg.navSets():L0.apply(this,arguments); }; }
/* entra no início da cadeia de INI (por baixo dos ganchos de registro, personagem e duelo, que continuam rodando) */
{ const I0=Jg._INI0; Jg._INI0=function(t,s){ return t==='nav'?Jg.navIni(s):I0.call(Jg,t,s); }; }
{ const R0=Jg.recTxt; Jg.recTxt=function(t,id){ if(t==='nav'){ const r=Jg.est().rec[id]; return r?'Melhor: '+D.plural(r.v,'acerto','acertos'):'Ainda sem partidas'; } return R0.apply(this,arguments); }; }

/* ---------- conteúdo: perguntas do banco com 1 certa e pelo menos 3 erradas ---------- */
Jg.navBase=function(){ const B=window.BANCO_QUESTOES; if(!B||!Array.isArray(B.questoes)||typeof Data==='undefined'||!Data.eixos) return [];
  if(Jg._navB&&Jg._navB.src===B) return Jg._navB.L;
  const L=[]; B.questoes.forEach(x=>{ if(!x||x.tb||!x.a||!x.id||!Array.isArray(x.alt)||x.alt.length<4||typeof x.e!=='string'||x.e.length>LE||DEP.test(x.e)||Jg.DES_NEG.test(x.e)) return;
    const gi='ABCDE'.indexOf(x.g), c=x.alt[gi]; if(gi<0||typeof c!=='string'||!c||c.length>LA||REF.test(c)||!findAssunto(x.a)) return;
    const vis={}; vis[c]=1; const pool=x.alt.filter((a,i)=>{ if(i===gi||typeof a!=='string'||!a||a.length>LA||REF.test(a)||vis[a]) return false; vis[a]=1; return true; });
    if(pool.length<1) return; L.push({k:x.id,a:x.a,q:x.e,c:c,pool:pool}); });
  Jg._navB={src:B,L:L}; return L; };
Jg.navSets=function(){ const B=Jg.navBase(); if(B.length<6) return [];
  const L=[{id:'n-mix',nome:'Mistura de assuntos',desc:'Um assunto diferente a cada pergunta, de todos os eixos.',nota:NOTA,itens:()=>Jg.navBase()}], por={};
  B.forEach(x=>{ (por[x.a]=por[x.a]||[]).push(x); });
  ['esp','pol','por'].forEach(e=>{ if(!Data.eixos[e]) return;
    const f=()=>Jg.navBase().filter(x=>{ const a=findAssunto(x.a); return a&&a.eixo===e; });
    if(f().length>=6) L.push({id:'n-e-'+e,nome:Data.eixos[e].curto,desc:'Assuntos misturados deste eixo.',nota:NOTA,itens:f});
    Data.eixos[e].assuntos.forEach(a=>{ const it=por[a[0]]; if(it&&it.length>=6) L.push({id:'n-'+a[0],nome:a[1],desc:D.plural(it.length,'pergunta','perguntas')+' de provas anteriores e da plataforma.',nota:NOTA,a:a[0],banco:true,eixo:e,itens:()=>it}); }); });
  return L; };
/* rodízio entre assuntos, dando preferência às perguntas vistas há mais tempo */
Jg.navRod=function(pool,n){ const V=Jg.est().nv||{}, G={}; pool.forEach(x=>{ (G[x.a]=G[x.a]||[]).push(x); });
  const F=Jg.shuffle(Object.keys(G).map(a=>Jg.shuffle(G[a].slice()).sort((p,q)=>(V[p.k]||0)-(V[q.k]||0)))), out=[];
  for(let r=0;out.length<n;r++){ let any=false; F.forEach(f=>{ if(out.length<n&&f[r]){ out.push(f[r]); any=true; } }); if(!any) break; } return out; };

/* ---------- partida ---------- */
Jg.navIni=function(s){ const base=Jg.navRod(s.itens(),RODADA);
  if(base.length<6){ Jg.tela('<p class="jg-dica">Ainda não há questões suficientes neste tema.</p>'); return; }
  try{ if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); }catch(e){}
  const fila=base.map(it=>Object.assign({},it));
  const g=Jg.g={tipo:'nav',s:s,fila:fila,i:0,vidas:3,ac:0,seq:0,mseq:0,err:[],bn:0,pend:0,lone:false,gotC:false,lv:1,antes:Jg.nivel(),fase:'cd',cards:[],bul:[],spawn:[],lastC:null,lastCol:[null,null],nextCol:0,cols:2,
    espera:0,vel:60,cool:0,last:null,raf:0,W:0,H:0,sx:0,tx:0,mn:0,mx:0,sy:0,hy:0,ty:0,ymin:50,follow:null,fmode:'',lineY:0,cw:200,drag:null,key:0};
  Jg.tela('<div class="jg-hud arc"><span class="jg-vd" id="jg-v" role="img"></span><span class="jg-chip" id="jg-n"></span><span class="arc-d"><span class="jg-cb" id="jg-cb" hidden></span><button type="button" class="nv-mu" id="nv-mu" aria-label="Música">♪</button></span></div>'+
    '<div class="nv-q" id="nv-q"><p id="nv-e"></p></div>'+
    '<div class="jg-campo nv-arena" id="nv-ar" data-mo-drag>'+
      '<div class="nv-col" id="nv-col" aria-hidden="true"></div>'+
      '<div class="nv-ship" id="nv-ship" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M32 4c8 9 11 20 11 30l8 11v8l-10-4H23l-10 4v-8l8-11C21 24 24 13 32 4z" fill="#8C7BFF" stroke="#fff" stroke-opacity=".85" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="27" r="6" fill="#D4F25A"/><path d="M26 53h12l-6 9z" fill="#FFC857"/></svg></div>'+
      '<div class="jg-cd" id="jg-cd" aria-hidden="true"></div></div>'+
    '<div class="nv-bts"><button type="button" class="nv-btn pg" id="nv-bp" aria-label="Certo: tiro verde no bom"><b>CERTO</b></button><button type="button" class="nv-btn at" id="nv-bt" aria-label="Errado: tiro vermelho no ruim"><b>ERRADO</b></button></div>',true);
  g.ar=document.getElementById('nv-ar'); g.shipEl=document.getElementById('nv-ship');
  Jg.navMede(g); g.sx=g.tx=Jg.navCx(g,0); Jg.navNave(g); Jg.navLiga(g); Jg.navQ(g);
  Jg.navCont(['3','2','1','Vai'],0); };
Jg.navMede=function(g){ const ar=g.ar; if(!ar) return; g.W=ar.clientWidth; g.H=ar.clientHeight; const prim=!g.hy; g.hy=Math.max(120,g.H-62); g.lineY=g.hy-6; g.ymin=50; g.sy=g.ty=g.hy;
  g.cols=g.W>=320?(g.lv>=3?3:2):1; g.cw=g.cols===3?Math.round(clamp((g.W-32)/3,96,340)):g.cols===2?Math.round(clamp((g.W-24)/2,140,340)):Math.max(120,g.W-16); g.ar.classList.toggle('peq',g.cw<150); g.mn=30; g.mx=Math.max(30,g.W-30); g.tx=Jg.navCx(g,g.tx); g.sx=clamp(g.sx,g.mn,g.mx);
  const co=document.getElementById('nv-col'); if(co){ co.style.top=Math.round(g.hy*.35)+'px'; co.style.height=Math.round(g.hy*.65)+'px'; } };
/* a nave anda por colunas: x do centro da coluna mais próxima do toque */
/* colunas: 1 (tela estreita), 2 (níveis 1 e 2) ou 3 (níveis 3 e 4); cada uma tem o x da sua borda esquerda e o x do seu centro */
Jg.navColX=function(g,col){ return g.cols<2?8:Math.round(8+col*(g.W-16-g.cw)/(g.cols-1)); };
Jg.navIdx=function(g,x){ let b=0,d=1e9; for(let k=0;k<g.cols;k++){ const m=Math.abs(Jg.navColX(g,k)+g.cw/2-x); if(m<d){ d=m; b=k; } } return b; };
Jg.navCx=function(g,x){ return Math.round(Jg.navColX(g,Jg.navIdx(g,x))+g.cw/2); };
Jg.navNave=function(g){ const co=document.getElementById('nv-col'); if(co) co.style.transform='translate3d('+Math.round(g.sx-32)+'px,0,0)';
  if(g.shipEl) g.shipEl.style.transform='translate3d('+Math.round(g.sx-28)+'px,'+Math.round(g.sy)+'px,0)'; };
Jg.navHud=function(){ const g=Jg.g; if(!g||g.tipo!=='nav') return; const v=document.getElementById('jg-v'), n=document.getElementById('jg-n'), cb=document.getElementById('jg-cb'); if(!v||!n||!cb) return;
  v.innerHTML=[0,1,2].map(k=>Jg.svg('heart',k<g.vidas?'':'x')).join(''); v.setAttribute('aria-label',D.plural(Math.max(0,g.vidas),'vida','vidas')); n.textContent=Jg.posTxt(g,'Pergunta');
  if(g.seq>=2){ cb.hidden=false; cb.innerHTML=Jg.svg('flame')+'Combo x'+g.seq; cb.classList.remove('pop'); void cb.offsetWidth; cb.classList.add('pop'); } else cb.hidden=true; };
/* pergunta no topo (ainda sem alternativas) */
Jg.navQ=function(g){ const it=g.fila[g.i]; g.cards.forEach(c=>c.el.remove()); g.cards=[]; g.spawn=[]; g.lastC=null; g.lastCol=[null,null]; g.fase='cd';
  const e=document.getElementById('nv-e'), q=document.getElementById('nv-q'); if(e) e.textContent=it.q; if(q) q.scrollTop=0;
  const j=Jg.est(); (j.nv=j.nv||{})[it.k]=Date.now(); Jg.navHud(); Jg.navMede(g); Jg.navNave(g); /* a pergunta muda a altura da arena: a nave é reposicionada já na contagem */ };
Jg.navCont=function(a,i){ const g=Jg.g, e=document.getElementById('jg-cd'); if(!g||g.tipo!=='nav'||!e) return;
  if(i>=a.length){ e.textContent=''; g.last=null; Jg.navMus(true); Jg.navLanca(g,.25); g.raf=requestAnimationFrame(Jg.navLoop); return; }
  e.textContent=a[i]; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); Jg.som(i<3?'tick':'vai'); Jg._to=Jg.to(()=>Jg.navCont(a,i+1),i<3?700:450); };
/* começa a descida das alternativas; a cada pergunta a fila fica mais rápida (um pouco menos com "reduzir movimento") */
/* começa a descida; o nível (1 a 4) sobe a cada 5 perguntas: 1, 2, 3 ou 4 alternativas; a partir do nível 2 caem também itens bons e ruins */
/* o nível acompanha o andamento da rodada: 4 faixas iguais (rodada de 20 = blocos de 5; rodada menor, blocos menores) */
Jg.navLv=function(g,i){ return Math.min(4,Math.floor(i*4/Math.max(1,g.fila.length))+1); };
Jg.navLanca=function(g,esp){ const it=g.fila[g.i], lv=Jg.navLv(g,g.i), n=Math.min(lv+1,4,it.pool.length+1), T=Math.max(10,15-.35*g.i)*(RM()?1.25:1);
  const bad=Jg.shuffle(it.pool.slice()).map(t=>({t:t,ok:0}));
  const al=Jg.shuffle([{t:it.c,ok:1}].concat(bad.slice(0,n-1)));
  it.alts=al; g.lone=false; g.gotC=false; g.lv=lv; Jg.navMede(g); g.lv=lv;
  const sp=al.slice(), K=Object.keys(NVI);
  for(let q=0;q<lv-1;q++){ const s=K.filter(x=>x!=='vida'), k=s[Math.floor(Math.random()*s.length)]; sp.splice(1+Math.floor(Math.random()*sp.length),0,{item:1,k:k,good:NVI[k].g,col:Math.floor(Math.random()*g.cols)}); }
  g.hOk=false; g.fase='jogo'; g.spawn=sp; g.lastC=null; g.lastCol=[null,null]; g.nextCol=Math.floor(Math.random()*g.cols); g.espera=esp; g.vel=(g.lineY+70)/T; };
Jg.navItem=function(g,a){ const el=document.createElement('div'); el.className='nv-it'+(a.good?'':' bad'); el.setAttribute('aria-hidden','true'); el.innerHTML='<svg viewBox="0 0 48 48">'+NVI[a.k].v+'</svg>';
  g.ar.insertBefore(el,g.shipEl); const col=Math.min(a.col,g.cols-1), cx=Jg.navColX(g,col)+g.cw/2;
  const c={el:el,a:null,col:col,x:Math.round(cx-28),y:-58,w:56,h:56,ok:false,out:false,it:true,good:!!a.good,kind:a.k}; g.cards.push(c); g.lastCol[col]=c; Jg.navPos(c); return c; };
Jg.navCarta=function(g,a,y,col){ if(a.item) return Jg.navItem(g,a);
  const el=document.createElement('div'), it=g.fila[g.i], k=Math.max(0,(it.alts||[]).indexOf(a)); el.className='nv-card'; el.style.width=g.cw+'px'; el.style.setProperty('--c',Jg.COR[k%4]); el.textContent=a.t;
  g.ar.insertBefore(el,g.shipEl); const h=el.offsetHeight; if(col==null){ col=g.nextCol; g.nextCol=g.cols>1?(col+1+Math.floor(Math.random()*(g.cols-1)))%g.cols:0; }
  const folga=Math.max(0,g.W-16-g.cols*g.cw), of=Math.random()*Math.min(14,folga/(2*g.cols)), bx=Jg.navColX(g,col), x=g.cols<2?8:col===0?bx+of:col===g.cols-1?bx-of:bx+(Math.random()-.5)*2*of;
  const c={el:el,a:a,col:col,x:Math.round(x),y:y==null?-h-2:y,w:g.cw,h:h,ok:!!a.ok,out:false}; g.cards.push(c); g.lastCol[col]=c; Jg.navPos(c); return c; };
Jg.navPos=function(c){ c.el.style.transform='translate3d('+c.x+'px,'+Math.round(c.y)+'px,0)'; };
/* k='t' ERRADO (tiro vermelho, destrói o ruim); k='p' CERTO (tiro verde, carimba o bom). Ambos saem da nave, na coluna dela, e agem no alvo mais baixo acima. */
Jg.navTiro=function(k){ const g=Jg.g; if(!g||g.tipo!=='nav'||Jg.pz||g.fase!=='jogo'||g.cool>0||g.bul.length>=4) return; g.cool=.12; k=k==='p'?'p':'t'; Jg.navPew(k);
  const el=document.createElement('i'); el.className='nv-b'+(k==='p'?' p':''); g.ar.insertBefore(el,g.shipEl); const b={el:el,k:k,x:g.tx,y:g.sy,py:g.sy}; g.bul.push(b); el.style.transform='translate3d('+Math.round(b.x)+'px,'+Math.round(b.y)+'px,0)'; };
Jg.navLimpaTiros=function(g){ g.bul.forEach(b=>b.el.remove()); g.bul=[]; g.pend=0; g.follow=null; };
/* toque na arena: a nave vai para a coluna tocada (os botões CERTO e ERRADO agem nessa coluna) */
Jg.navToque=function(g,cx){ if(Jg.g!==g||Jg.pz) return; const r=g.ar.getBoundingClientRect(); g.tx=Jg.navCx(g,cx-r.left); };
Jg.navSai=function(c){ c.out=true; c.el.classList.add('sai'); const e=c.el; setTimeout(()=>{ if(e.parentNode) e.remove(); },230); };

/* ---------- som: tiro de nave e música de fundo (sintetizados na hora; seguem o interruptor de sons do app; a música tem botão próprio) ---------- */
const AC_=()=>{ try{ if(Store.data.config.sons===false) return null; if(!Jg.ac){ const A=window.AudioContext||window.webkitAudioContext; if(!A) return null; Jg.ac=new A(); } if(Jg.ac.resume) Jg.ac.resume(); return Jg.ac; }catch(e){ return null; } };
const MU=()=>{ if(Jg._nm!=null) return Jg._nm; try{ return localStorage.getItem('estudo:navmus')!=='0'; }catch(e){ return true; } };
/* CERTO ('p'): "pew" subindo, brilhante; ERRADO ('t'): laser descendo, grave */
Jg.navPew=function(k){ const a=AC_(); if(!a) return; try{ const t=a.currentTime, o=a.createOscillator(), g=a.createGain(), v=k==='p';
  o.type=v?'triangle':'sawtooth'; o.frequency.setValueAtTime(v?520:1300,t); o.frequency.exponentialRampToValueAtTime(v?1500:140,t+(v?.14:.2));
  g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v?.07:.06,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+(v?.16:.22));
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t+.25); }catch(e){} };
/* música: arpejo em lá menor com baixo, bem baixa; o andamento sobe com o nível; para na pausa, na aba oculta e ao sair */
Jg.navMus=function(on){ const g=Jg.g; if(!g||g.tipo!=='nav') return; if(g.mu){ clearInterval(g.mu.iv); g.mu=null; } if(!on||!MU()) return; const a=AC_(); if(!a) return;
  const P=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]], F=n=>440*Math.pow(2,(n-69)/12), m={t:a.currentTime+.15,s:0}, AR=[0,1,2,1,0,1,2,1];
  const nota=(f,t,d,ty,v)=>{ const o=a.createOscillator(), gg=a.createGain(); o.type=ty; o.frequency.value=f; gg.gain.setValueAtTime(.0001,t); gg.gain.exponentialRampToValueAtTime(v,t+.015); gg.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(gg); gg.connect(a.destination); o.start(t); o.stop(t+d+.03); };
  m.iv=setInterval(()=>{ if(Jg.g!==g||g.mu!==m){ clearInterval(m.iv); return; } if(Jg.pz||document.hidden){ m.t=a.currentTime+.15; return; }
    const dur=[.3,.3,.2,.12,.1][Math.min(4,g.lv||1)];
    while(m.t<a.currentTime+.3){ const c=P[Math.floor(m.s/8)%4], k=m.s%8; try{ nota(F(c[AR[k]]+12),m.t,dur*1.6,'square',.012); if(k===0||k===4) nota(F(c[0]-24),m.t,dur*3.2,'triangle',.05); }catch(e){} m.t+=dur; m.s++; } },90);
  g.mu=m; };

/* ---------- laço: requestAnimationFrame, passo limitado, pausa congela tudo ---------- */
Jg.navLoop=function(ts){ const g=Jg.g; if(!g||g.tipo!=='nav') return;
  if(Jg.pz||document.hidden){ g.last=null; g.drag=null; g.key=0; g.raf=requestAnimationFrame(Jg.navLoop); return; }
  if(g.last==null) g.last=ts; const dt=Math.min(.05,Math.max(0,(ts-g.last)/1000)); g.last=ts;
  try{ Jg.navStep(g,dt); }catch(e){ console.error(e); }
  if(Jg.g===g) g.raf=requestAnimationFrame(Jg.navLoop); };
Jg.navBom=function(c){ return c.it?c.good:c.ok; };
/* o que a bala acertaria se saísse da nave em x: o cartão mais baixo acima dela */
Jg.navAlvo=function(g,x){ let a=null; g.cards.forEach(c=>{ if(!c.out&&c.y<g.sy&&x>=c.x-3&&x<=c.x+c.w+3&&(!a||c.y>a.y)) a=c; }); return a; };
Jg.navStep=function(g,dt){
  g.cool=Math.max(0,g.cool-dt);
  const kk=Math.min(1,dt*28); g.sx+=(g.tx-g.sx)*kk; g.sy=g.ty=g.hy; Jg.navNave(g);
  if(g.fase!=='jogo'){ Jg.navMira(g); return; }
  if(g.vidas===1&&!g.hOk){ g.hOk=true; g.spawn.push({item:1,k:'vida',good:1,col:Math.floor(Math.random()*g.cols)}); }
  if(g.espera>0) g.espera-=dt; else if(g.spawn.length){ const sp=g.spawn[0], col=sp.item?Math.min(sp.col,g.cols-1):g.nextCol, pc=g.lastCol[col]; const gap=Math.max(90,Math.round(g.sy*.3)); /* mesma coluna: só entra outra depois que a anterior desceu o bastante para a nave passar/atirar */
    if((!g.lastC||g.lastC.out||g.lastC.y>=10)&&(!pc||pc.out||pc.y>=gap)){ g.spawn.shift(); g.lastC=Jg.navCarta(g,sp); } }
  const v=g.vel*dt; g.cards.forEach(c=>{ c.y+=v; Jg.navPos(c); });
  for(let k=g.bul.length-1;k>=0;k--){ const b=g.bul[k]; b.py=b.y; b.y-=1500*dt; let hit=null;
    g.cards.forEach(c=>{ if(!c.out&&c.y+c.h>4&&b.x>=c.x-3&&b.x<=c.x+c.w+3&&c.y<=b.py&&c.y+c.h>=b.y&&(!hit||c.y>hit.y)) hit=c; });
    if(hit){ b.el.remove(); g.bul.splice(k,1); Jg.navTiroEm(g,hit,b.k); if(g.fase!=='jogo') return; continue; }
    if(b.y<-30){ b.el.remove(); g.bul.splice(k,1); } else b.el.style.transform='translate3d('+Math.round(b.x)+'px,'+Math.round(b.y)+'px,0)'; }
  /* o que chega à linha da nave sem ter recebido a ação certa "passou" */
  for(const c of g.cards.slice()){ if(c.out) continue; if(c.y+c.h>g.lineY) Jg.navPassou(g,c); if(g.fase!=='jogo') return; }
  g.cards=g.cards.filter(c=>!c.out); Jg.navMira(g); Jg.navFecha(g); };
/* marca (sem revelar se é bom ou ruim) o alvo que CERTO e ERRADO atingiriam agora: o mais baixo da coluna da nave */
Jg.navMira=function(g){ let t=null; if(g.fase==='jogo'){ t=Jg.navAlvo(g,g.tx); if(t&&t.y+t.h<=4) t=null; } if(g.mira!==t){ if(g.mira&&g.mira.el) g.mira.el.classList.remove('tg'); if(t) t.el.classList.add('tg'); g.mira=t; } };
/* a pergunta só termina quando tudo o que apareceu teve sua ação: certa pega, erradas e itens ruins destruídos */
Jg.navFecha=function(g){ if(g.fase==='jogo'&&g.gotC&&!g.spawn.length&&!g.cards.some(c=>!c.out)) Jg.navVence(g,null); };

/* ---------- resultados ---------- */
Jg.navAba=function(g){ g.ar.classList.add('ruim'); setTimeout(()=>g.ar.classList.remove('ruim'),700); if(!RM()){ g.ar.classList.remove('sk'); void g.ar.offsetWidth; g.ar.classList.add('sk'); } };
/* perde vida sem encerrar a pergunta (itens ruins); sem vidas, o jogo acaba */
Jg.navPerde=function(g,c){ if(g.fase!=='jogo') return; g.vidas--; g.seq=0; if(c){ Jg.navSai(c); Jg.burst(c.el,10); } Jg.som('no'); Jg.navHud(); Jg.navAba(g);
  if(g.vidas<=0){ g.fase='fb'; Jg.navLimpaTiros(g); g.spawn=[]; clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g===g) Jg.navFim(); },1400); } };
Jg.navTiroEm=function(g,c,k){ if(g.fase!=='jogo') return;
  if(k==='p'){ /* CERTO */
    if(c.it){ if(!c.good) return Jg.navPerde(g,c);
      Jg.navSai(c); Jg.burst(c.el,12); Jg.som('ok'); g.bn++; if((c.kind==='star'||c.kind==='vida')&&g.vidas<3) g.vidas++; Jg.navHud(); return; }
    if(c.ok){ c.el.classList.add('ok'); Jg.navSai(c); Jg.burst(c.el,14); Jg.som('ok'); g.gotC=true; return; }
    if(g.gotC) return Jg.navPerde(g,c);
    return Jg.navErra(g,'pegou',c); }
  /* ERRADO */
  if(c.it){ if(c.good) return Jg.navPerde(g,c); Jg.navSai(c); Jg.burst(c.el,8); Jg.som('ok'); g.bn++; return; }
  if(c.ok) return Jg.navErra(g,'tiro',null);
  Jg.navSai(c); Jg.burst(c.el,10); Jg.som('ok'); };
Jg.navPassou=function(g,c){ if(g.fase!=='jogo') return;
  if(c.it){ Jg.navSai(c); if(c.good){ g.seq=0; Jg.navHud(); } else Jg.navPerde(g,null); return; }
  if(g.gotC) return Jg.navPerde(g,c);
  Jg.navErra(g,c.ok?'passou':'chegou',null); };
Jg.navVence=function(g,c){ if(g.fase!=='jogo') return; g.fase='fb'; g.ac++; g.seq++; g.mseq=Math.max(g.mseq,g.seq); Jg.navLimpaTiros(g); g.spawn=[];
  g.cards.forEach(x=>{ if(x!==c) Jg.navSai(x); }); g.cards=c?[c]:[]; if(c){ c.el.classList.add('ok'); Jg.burst(c.el,14); }
  Jg.som('ok'); Jg.navHud();
  clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; Jg.navProx(g); },950); };
Jg.navErra=function(g,motivo,hit){ /* o erro aparece pela cor, pelo som e pela certa em verde */ if(g.fase!=='jogo') return; g.fase='fb'; const it=g.fila[g.i]; g.vidas--; g.seq=0; if(g.err.indexOf(it)<0) g.err.push(it);
  Jg.navLimpaTiros(g); g.spawn=[]; let cert=g.cards.find(c=>!c.it&&c.ok&&!c.out);
  if(!cert) cert=Jg.navCarta(g,{t:it.c,ok:1},Math.round(g.lineY*.4));
  cert.y=clamp(cert.y,8,Math.max(8,g.lineY-cert.h-8)); Jg.navPos(cert); cert.el.classList.add('cert');
  g.cards.forEach(x=>{ if(x!==cert&&x!==hit) Jg.navSai(x); }); g.cards=[cert].concat(hit?[hit]:[]); if(hit) hit.el.classList.add('mal');
  Jg.som('no'); Jg.navHud(); Jg.navAba(g);
  clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; if(g.vidas<=0) return Jg.navFim(); Jg.navProx(g); },Math.min(5200,2600+it.c.length*22)); };
Jg.navProx=function(g){ if(g.i+1>=g.fila.length) return Jg.navFim(); g.i++; Jg.navQ(g); const lv=Jg.navLv(g,g.i), novo=lv>Jg.navLv(g,g.i-1); if(novo){ Jg.navNivel(g,lv); } else Jg.navLanca(g,.9); };
Jg.navNivel=function(g,lv){ const e=document.getElementById('jg-cd'); if(!e) return Jg.navLanca(g,.9); e.textContent='Nível '+lv; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); Jg.som('vai'); Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; e.textContent=''; Jg.navLanca(g,.25); },1200); };
Jg.navFim=function(){ const g=Jg.g; if(!g||g.tipo!=='nav') return; cancelAnimationFrame(g.raf); if(g.mu){ clearInterval(g.mu.iv); g.mu=null; } if(g.off) g.off(); if(g.ro) try{ g.ro.disconnect(); }catch(e){}
  const n=g.fila.length, xp=g.ac*3+Math.min(10,g.mseq)+Math.min(10,g.bn)+(g.vidas>0?10:0), pct=g.ac/n, est=g.vidas>0&&pct>=.85?3:pct>=.6?2:1, rec=Jg.grava(g.s.id,g.ac,false,xp); Jg.g=null;
  Jg.fimTela({titulo:g.vidas>0?(est===3?'Mira certeira':'Rodada completa'):'Fim das vidas',est:est,xp:xp,rec:rec,antes:g.antes,de:'nav:'+g.s.id,nota:g.s.nota,reverT:g.err.length?'Para rever':'',
    stats:[['acertos',g.ac],['erros',g.err.length],['maior combo','x'+g.mseq],['bônus',g.bn]],
    rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+E(x.q)+'</b><span>'+E(x.c)+'</span></li>').join('')}); };
/* erros voltam para Revisar › Erros (origem "jogo"), no mesmo caminho dos outros jogos */
{ const F=Jg.navFim; Jg.navFim=function(){ const g=Jg.g; F.apply(Jg,arguments); if(g&&!Jg.g&&g.err&&g.err.length){ try{ Jg.revisaErros(g); }catch(e){ console.error(e); } } }; }

/* ---------- controles: toque/arrastar na arena leva a nave à coluna tocada; botões CERTO (verde) e ERRADO (vermelho) fora da arena ---------- */
/* Os eventos da arena são tratados na janela (fase de captura) e não seguem adiante: assim o deslize lateral de trocar de aba nunca os recebe. */
Jg.navLiga=function(g){ const ar=g.ar, W=window, O={capture:true,passive:false};
  const dentro=e=>!!(e.target&&e.target.closest&&e.target.closest('#nv-ar'));
  const vivo=()=>{ if(Jg.g===g&&document.body.contains(ar)) return true; off(); return false; };
  const dn=e=>{ if(!dentro(e)||!vivo()) return; e.stopPropagation(); e.preventDefault(); if(Jg.pz) return; g.drag=e.pointerId; Jg.navToque(g,e.clientX); try{ ar.setPointerCapture(e.pointerId); }catch(_){} };
  const mv=e=>{ if(g.drag!==e.pointerId||!vivo()) return; e.stopPropagation(); if(!Jg.pz) Jg.navToque(g,e.clientX); };
  const up=e=>{ if(g.drag!==e.pointerId||!vivo()) return; e.stopPropagation(); g.drag=null; };
  const tc=e=>{ if(!e.target||!e.target.closest||!e.target.closest('.jg')||!vivo()) return; e.stopPropagation(); if(e.cancelable&&(dentro(e)||e.target.closest('.nv-btn'))) e.preventDefault(); };
  const L=[['pointerdown',dn],['pointermove',mv],['pointerup',up],['pointercancel',up],['touchstart',tc],['touchmove',tc],['touchend',tc],['touchcancel',tc]];
  function off(){ L.forEach(p=>W.removeEventListener(p[0],p[1],O)); }
  L.forEach(p=>W.addEventListener(p[0],p[1],O)); g.off=off;
  [['nv-bp','p'],['nv-bt','t']].forEach(p=>{ const b=document.getElementById(p[0]); if(!b) return;
    b.addEventListener('pointerdown',e=>{ e.preventDefault(); b.classList.add('on'); Jg.navTiro(p[1]); });
    ['pointerup','pointercancel','pointerleave'].forEach(t=>b.addEventListener(t,()=>b.classList.remove('on')));
    b.addEventListener('click',e=>{ if(e.detail===0) Jg.navTiro(p[1]); });
    b.addEventListener('contextmenu',e=>e.preventDefault()); });
  const mu=document.getElementById('nv-mu'); if(mu){ const pinta=()=>{ mu.classList.toggle('off',!MU()); mu.setAttribute('aria-pressed',MU()?'true':'false'); }; pinta();
    mu.addEventListener('click',()=>{ Jg._nm=!MU(); try{ localStorage.setItem('estudo:navmus',Jg._nm?'1':'0'); }catch(e){} pinta(); if(g.fase==='jogo'||g.fase==='fb') Jg.navMus(true); }); }
  ar.addEventListener('contextmenu',e=>e.preventDefault());
  if(window.ResizeObserver){ g.ro=new ResizeObserver(()=>{ if(Jg.g===g) Jg.navMede(g); }); g.ro.observe(ar); } };
document.addEventListener('keydown',e=>{ const g=Jg.g; if(!g||g.tipo!=='nav'||Jg.pz||e.metaKey||e.ctrlKey||e.altKey) return; const k=e.key;
  if(k==='ArrowLeft'||k==='ArrowRight'){ const i=clamp(Jg.navIdx(g,g.tx)+(k==='ArrowLeft'?-1:1),0,g.cols-1); g.tx=Jg.navColX(g,i)+Math.round(g.cw/2); e.preventDefault(); }
  else if(k==='z'||k==='Z'){ if(!e.repeat) Jg.navTiro('p'); } else if(k===' '||k==='ArrowUp'||k==='x'||k==='X'){ e.preventDefault(); if(!e.repeat) Jg.navTiro('t'); } });
/* além da aba oculta (que o app já pausa), pausa também se a janela perder o foco */
window.addEventListener('blur',()=>{ const g=Jg.g; if(g&&g.tipo==='nav'&&g.fase!=='fim') Jg.pausa(); });
})();

/* =====================================================================
   CHUVA DE TERMOS (jogo 2): termos caem e o jogador arrasta cada um para a caixa certa antes do chão.
   Conteúdo: só os grupos e termos aprovados, tirados de conteudo-extra.js (quadro das escolas e fichas) e do leis.js (linhas "m" dos blocos).
   Recorde, XP, metas e conquistas usam o Jg.grava. Erros viram flashcards em Revisar pelo mesmo Jg.cartaoErro da Triagem (via Jg.revisaErros).
   ===================================================================== */
(function(){
'use strict';
if(typeof Jg==='undefined') return;
const E=s=>UI.esc(s);
const RM=()=>{ try{ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const RODADA=20;
const CHC=[['#8C7BFF','rgba(140,123,255,.24)'],['#FFC857','rgba(255,200,87,.22)'],['#5BE3F0','rgba(91,227,240,.22)']];
const NQ='Quadro das escolas e abordagens da plataforma (conteudo-extra.js). Não vem das questões: em caso de dúvida, confira na fonte.';
const NF='Fichas de estudo da plataforma (conteudo-extra.js). Não vem das questões: em caso de dúvida, confira na fonte.';
const NL='Linhas de resumo dos blocos do Treino de Lei (leis.js). Confira no texto da lei.';
const CHD=[
 {id:'ch-abord',nome:'Abordagens: autores e conceitos',a:'esp-abordagens',nota:NQ,cx:[
  {n:'Psicanálise',t:['Freud','Klein','Winnicott','Lacan','recalque','pulsão','transferência']},
  {n:'Centrada na pessoa',t:['Rogers','congruência','empatia','aceitação incondicional','tendência atualizante']},
  {n:'Cognitivo-comportamental',t:['Beck','Ellis','pensamentos automáticos','crenças','distorções','modelo ABC']},
  {n:'Analítica',t:['Jung','inconsciente coletivo','arquétipos','sombra']},
  {n:'Psicodramática',t:['Moreno','espontaneidade','tele','catarse','inversão de papéis']},
  {n:'Gestáltica',t:['Perls','awareness','autorregulação']},
  {n:'Existencialista',t:['Frankl','May','angústia','ser-no-mundo']}]},
 {id:'ch-escolas',nome:'Escolas da Psicologia',a:'esp-abordagens',nota:NQ,cx:[
  {n:'Estruturalismo',t:['Wundt','Titchener','análise dos elementos']},
  {n:'Funcionalismo',t:['James','Dewey','Angell','fluxo de consciência']},
  {n:'Associacionismo',t:['Thorndike','lei do efeito','ensaio e erro']},
  {n:'Behaviorismo',t:['Watson','Skinner','estímulo','resposta','reforço']},
  {n:'Gestalt',t:['Wertheimer','Köhler','Koffka','insight','leis da percepção']}]},
 {id:'ch-desenv',nome:'Desenvolvimento: autores e conceitos',a:'esp-desenvolvimento',nota:NF,cx:[
  {n:'Piaget',t:['sensório-motor','pré-operatório','operações concretas','operações formais','assimilação','acomodação']},
  {n:'Vygotsky',t:['mediação','zona de desenvolvimento proximal']},
  {n:'Wallon',t:['afetividade','movimento','pessoa']},
  {n:'Spitz',t:['sorriso social','angústia do 8º mês','hospitalismo','depressão anaclítica']},
  {n:'Gesell',t:['maturação','área motora','área adaptativa','área pessoal-social']}]},
 {id:'ch-testes',nome:'Testes psicológicos',a:'esp-psicodiagnostico',nota:NF,cx:[
  {n:'Projetivos',t:['Rorschach','TAT','HTP','Pfister']},
  {n:'Inteligência',t:['WISC','WAIS','Raven']}]},
 {id:'ch-leis',nome:'Leis 10.216, 8.142 e 8.080',a:'pol-marcos',nota:NL,cx:[
  {n:'Lei 10.216',t:['Comunicar ao MP Estadual em 72 horas','Sempre com laudo médico circunstanciado','Proibida instituição asilar','Compulsória: juiz competente','Voluntária exige declaração assinada','Pesquisa exige consentimento expresso']},
  {n:'Lei 8.142',t:['Conferência: a cada 4 anos','Permanente e deliberativo','Pelo menos 70% aos Municípios','Fundo, Conselho e plano de saúde','Usuários são paritários']},
  {n:'Lei 8.080',t:['Direção única em cada esfera','CIB e CIT: negociação e pactuação','Planejamento ascendente','Distritos Sanitários Especiais Indígenas','Mulher: acompanhante maior de idade','Participação complementar']}]},
 {id:'ch-caps',nome:'CAPS I, II e III',a:'esp-saude-mental',nota:NL,cx:[
  {n:'CAPS I',t:['20.000 a 70.000 habitantes','Das 8 às 18 horas']},
  {n:'CAPS II',t:['70.000 a 200.000 habitantes','Terceiro turno até às 21 horas']},
  {n:'CAPS III',t:['Acima de 200.000 habitantes','Atenção contínua 24 horas','Acolhimento noturno: até 5 leitos']}]},
 {id:'ch-eca',nome:'ECA e Estatuto da Pessoa Idosa',a:'esp-eca',nota:NL,cx:[
  {n:'ECA',t:['Criança: até 12 anos incompletos','Internação: máximo de três anos','Acolhimento: até 18 meses','Sem castigo físico nem tratamento cruel']},
  {n:'Estatuto da Pessoa Idosa',t:['Idade igual ou superior a 60 anos','Prioridade especial aos maiores de 80 anos','BPC: a partir de 65 anos','Conselhos da Pessoa Idosa','Entidade de longa permanência']}]}];
/* ---------- temas extras (19/12/2026): todo o conteúdo programático de Psicólogo, em grupos para a Chuva e, pelos mesmos grupos, perguntas para a Nave ---------- */
const NP='Conceitos padrão do conteúdo programático, escritos para a plataforma. Não vem das questões: em caso de dúvida, confira na fonte.';
const X=(id,nome,a,cx)=>CHD.push({id:'ch-'+id,nome:nome,a:a,nota:NP,cx:cx.map(b=>({n:b[0],t:b[1]}))});
/* Específicos: psicologia geral, experimental e pesquisa */
X('aprend','Tipos de aprendizagem','esp-geral',[['Condicionamento clássico',['Pavlov','estímulo incondicionado','resposta condicionada','salivação diante do sino','Pequeno Albert (Watson)']],['Condicionamento operante',['Skinner','reforço positivo','caixa de Skinner','modelagem por aproximações sucessivas']],['Aprendizagem social',['Bandura','modelação','boneco João-bobo','autoeficácia']],['Aprendizagem por insight',['Köhler','chimpanzé Sultão','reorganização súbita do campo perceptual']]]);
X('reforco','Reforço e punição','esp-geral',[['Reforço positivo',['elogio que aumenta a participação','bônus que aumenta as vendas','figurinha por tarefa feita']],['Reforço negativo',['afivelar o cinto faz o alarme parar','analgésico alivia a dor e o hábito se repete','levar guarda-chuva para não se molhar']],['Punição positiva',['bronca após a interrupção','tarefa extra após o atraso','repreensão após a mentira']],['Punição negativa',['multa por infração','perder o recreio por brigar','ficar sem celular após a nota baixa']]]);
X('pesquisa','Métodos de pesquisa','esp-geral',[['Experimental',['manipulação da variável independente','grupo controle','distribuição aleatória dos participantes']],['Correlacional',['mede a associação entre variáveis','não permite concluir causa e efeito','coeficiente de correlação (r)']],['Estudo de caso',['análise aprofundada de um único caso','riqueza de detalhes, pouca generalização']],['Levantamento (survey)',['questionário aplicado a uma amostra','estima opiniões da população']]]);
X('estat','Estatística descritiva','esp-geral',[['Média',['soma dos valores dividida pelo número deles','sensível a valores extremos']],['Mediana',['valor central dos dados ordenados','divide a distribuição ao meio']],['Moda',['valor mais frequente','pode haver mais de uma']],['Medida de dispersão',['desvio padrão','variância','amplitude']]]);
X('processos','Processos psicológicos básicos','esp-geral',[['Sensação',['limiar absoluto','receptores sensoriais','captação do estímulo pelos órgãos dos sentidos']],['Percepção',['organização e interpretação dos estímulos','constância perceptiva','ilusões de ótica']],['Atenção',['atenção seletiva','atenção sustentada','atenção dividida']],['Memória',['codificação, armazenamento e recuperação','memória operacional','memória de longo prazo']]]);
X('memoria','Tipos de memória','esp-geral',[['Episódica',['lembrar o que fez ontem','eventos vividos, com tempo e lugar']],['Semântica',['saber que Brasília é a capital do Brasil','significados e fatos gerais']],['Procedural',['andar de bicicleta','habilidades motoras automáticas']],['Operacional (de trabalho)',['reter um telefone enquanto disca','manipular informação por poucos segundos']]]);
X('maslow','Pirâmide de Maslow','esp-geral',[['Fisiológicas',['fome','sono','sede']],['Segurança',['emprego estável','moradia segura']],['Sociais',['amizade','amor e pertencimento']],['Estima',['reconhecimento','respeito dos outros']],['Autorrealização',['desenvolver o próprio potencial','criatividade']]]);
X('emocao','Teorias da emoção','esp-geral',[['James-Lange',['o corpo reage primeiro, a emoção vem depois','“tenho medo porque tremo”']],['Cannon-Bard',['reação corporal e emoção ocorrem ao mesmo tempo','o tálamo envia sinais ao córtex e ao corpo']],['Schachter-Singer',['ativação fisiológica mais interpretação cognitiva','teoria dos dois fatores']]]);
/* Específicos: abordagens e teorias */
X('psicanalise','Psicanálise: instâncias psíquicas','esp-abordagens',[['Id',['princípio do prazer','pulsões e desejos inconscientes','processo primário']],['Ego',['princípio da realidade','mediador entre o id, o superego e a realidade','mecanismos de defesa']],['Superego',['moral internalizada','herdeiro do complexo de Édipo','consciência moral e culpa']]]);
X('topica','Primeira tópica de Freud','esp-abordagens',[['Inconsciente',['conteúdos recalcados','regido pelo processo primário','sonhos e atos falhos como vias de acesso']],['Pré-consciente',['conteúdo acessível com esforço de atenção','lembrança que pode ser evocada']],['Consciente',['percepção do momento presente','conteúdos de que o sujeito tem noção']]]);
X('defesas','Mecanismos de defesa','esp-abordagens',[['Recalque',['esquecer o que causa angústia','conteúdo expulso da consciência']],['Projeção',['atribuir ao outro o próprio impulso','ver no outro o defeito que é seu']],['Formação reativa',['agir de modo oposto ao desejo','ser gentil em excesso com quem detesta']],['Racionalização',['justificativa lógica para um motivo inconfessável','“as uvas estão verdes”']],['Sublimação',['desviar a pulsão para fim socialmente valorizado','transformar agressividade em esporte']],['Regressão',['voltar a comportamentos de fases anteriores','adulto que chora como bebê']]]);
X('fases','Fases do desenvolvimento psicossexual','esp-abordagens',[['Oral',['a boca é a zona de prazer','sucção e mordida']],['Anal',['controle dos esfíncteres','retenção e expulsão']],['Fálica',['complexo de Édipo','angústia de castração']],['Latência',['sexualidade adormecida','energia voltada à escola e aos amigos']],['Genital',['maturidade sexual na puberdade','relações objetais maduras']]]);
X('pos-freud','Psicanalistas pós-freudianos','esp-abordagens',[['Klein',['posição esquizoparanoide','posição depressiva','seio bom e seio mau']],['Winnicott',['mãe suficientemente boa','objeto transicional','falso self']],['Lacan',['estádio do espelho','real, simbólico e imaginário','Nome-do-Pai']]]);
X('rogers','Abordagem centrada na pessoa: atitudes do terapeuta','esp-abordagens',[['Congruência',['coerência entre o que sente e o que expressa','ser genuíno na relação']],['Empatia',['compreender o mundo interno do cliente','perceber o quadro de referência do outro']],['Aceitação incondicional',['valorizar o cliente sem condições','acolher sem julgar']]]);
X('tcc','Terapia cognitivo-comportamental','esp-abordagens',[['Distorção cognitiva',['catastrofização','leitura mental','abstração seletiva','pensamento tudo ou nada']],['Técnica da TCC',['registro de pensamentos disfuncionais','reestruturação cognitiva','exposição gradual','experimento comportamental']],['Nível de cognição',['pensamentos automáticos','crenças intermediárias','crenças centrais']]]);
X('gestalt-t','Gestalt-terapia','esp-abordagens',[['Conceito',['figura e fundo','gestalt inacabada','fronteira de contato']],['Técnica',['cadeira vazia','exagero','trabalho com sonhos']],['Princípio',['aqui e agora','responsabilidade pelas próprias escolhas']]]);
X('psicodrama','Psicodrama','esp-abordagens',[['Instrumento',['palco','protagonista','ego-auxiliar','diretor','plateia']],['Etapa da sessão',['aquecimento','dramatização','compartilhamento']],['Técnica',['duplo','espelho','inversão de papéis','solilóquio']]]);
X('jung','Psicologia analítica (Jung)','esp-abordagens',[['Arquétipo',['persona','sombra','anima','animus','self (si-mesmo)']],['Atitude',['introversão','extroversão']],['Função psicológica',['pensamento','sentimento','sensação','intuição']]]);
X('existencial','Abordagem existencialista','esp-abordagens',[['Frankl',['logoterapia','vontade de sentido','vazio existencial']],['Sartre',['a existência precede a essência','má-fé','condenado a ser livre']],['Heidegger',['Dasein (ser-aí)','ser-para-a-morte']],['Yalom',['quatro preocupações últimas','psicoterapia existencial']]]);
X('corporal','Abordagem corporal','esp-abordagens',[['Reich',['couraça muscular do caráter','energia orgone','vegetoterapia','análise do caráter']],['Lowen',['bioenergética','grounding (enraizamento)','tipos de caráter corporal']]]);
X('psicossomatica','Abordagem psicossomática','esp-abordagens',[['Selye',['síndrome geral de adaptação','alarme, resistência e exaustão','estresse como resposta do organismo']],['Marty',['Escola Psicossomática de Paris','pensamento operatório','mentalização']],['Alexander',['especificidade do conflito emocional','as “sete doenças” psicossomáticas clássicas']]]);
/* Específicos: desenvolvimento humano */
X('piaget','Estágios de Piaget','esp-desenvolvimento',[['Sensório-motor',['permanência do objeto','reação circular','inteligência prática, anterior à linguagem']],['Pré-operatório',['egocentrismo','animismo','jogo simbólico']],['Operatório concreto',['conservação','reversibilidade','classificação e seriação']],['Operatório formal',['raciocínio hipotético-dedutivo','pensar sobre possibilidades abstratas']]]);
X('piaget-c','Conceitos de Piaget','esp-desenvolvimento',[['Assimilação',['incorporar o novo a esquemas já existentes','chamar o cavalo de “au-au”']],['Acomodação',['modificar o esquema diante do novo','criar a categoria “cavalo” separada de “cachorro”']],['Equilibração',['busca de equilíbrio entre assimilar e acomodar','o desequilíbrio impulsiona a aprendizagem']],['Esquema',['estrutura organizada de ação ou pensamento','ex.: sugar, agarrar, olhar']]]);
X('vygotsky','Conceitos de Vygotsky','esp-desenvolvimento',[['Zona de desenvolvimento proximal',['distância entre o que a criança faz sozinha e com ajuda','o que faz com ajuda hoje, fará sozinha amanhã']],['Mediação',['instrumentos e signos','a linguagem como instrumento psicológico']],['Internalização',['do social para o individual','do interpsicológico ao intrapsicológico']],['Nível de desenvolvimento real',['o que a criança já faz sozinha','funções já amadurecidas']]]);
X('wallon','Estágios de Wallon','esp-desenvolvimento',[['Impulsivo-emocional',['predomínio da emoção','comunicação pelo choro e pelos gestos']],['Sensório-motor e projetivo',['exploração do espaço físico','marcha e preensão']],['Personalismo',['crise de oposição (“não!”)','construção da personalidade']],['Categorial',['pensamento categorial','classificação e agrupamento']]]);
X('spitz','Spitz: organizadores e carências','esp-desenvolvimento',[['1º organizador (3º mês)',['sorriso social','resposta ao rosto humano']],['2º organizador (8º mês)',['angústia do 8º mês','medo do estranho']],['3º organizador (15º mês)',['gesto e palavra “não”','comunicação semântica']],['Carência afetiva',['hospitalismo','depressão anaclítica']]]);
X('gesell','Escala de Gesell: áreas do comportamento','esp-desenvolvimento',[['Motora',['sentar sem apoio','engatinhar','andar sozinho']],['Adaptativa',['empilhar cubos','encaixar formas','resolver problemas simples com objetos']],['Linguagem',['balbucio','primeiras palavras','compreensão de ordens simples']],['Pessoal-social',['sorriso social','brincar de esconde-achou','alimentar-se sozinho']]]);
/* Específicos: psicoterapia, grupo, ludoterapia e família */
X('grupos','Tipos de grupo terapêutico','esp-psicoterapia',[['Grupo aberto',['admite novos membros durante o processo','maior rotatividade']],['Grupo fechado',['mesmos membros do início ao fim','duração e composição definidas de início']],['Grupo homogêneo',['membros com queixa semelhante','ex.: grupo de cuidadores']],['Grupo heterogêneo',['queixas e perfis variados','ex.: grupo de psicoterapia geral de adultos']]]);
X('yalom','Fatores terapêuticos de grupo (Yalom)','esp-psicoterapia',[['Universalidade',['“não sou o único com esse problema”','perceber que os outros sofrem de modo parecido']],['Instilação de esperança',['ver membros que melhoraram','confiança no tratamento']],['Coesão grupal',['sentimento de pertencimento','vínculo entre os membros']],['Altruísmo',['ajudar os outros ajuda a si mesmo','oferecer apoio e sugestões']]]);
X('ludo','Ludoterapia','esp-psicoterapia',[['Klein',['o brincar como equivalente da associação livre','interpretação do conteúdo simbólico do brincar']],['Axline',['ludoterapia não diretiva','a criança conduz a sessão','oito princípios básicos']],['Winnicott',['jogo do rabisco (squiggle)','o brincar no espaço potencial']]]);
X('familia','Terapia de família','esp-psicoterapia',[['Minuchin (estrutural)',['subsistemas e fronteiras','famílias aglutinadas e desligadas','reestruturar a hierarquia familiar']],['Bowen',['diferenciação do self','triangulação','genograma']],['Satir',['posturas de comunicação (apaziguador, acusador)','congruência na comunicação familiar']]]);
/* Específicos: psicodiagnóstico */
X('baterias','Bateria psicométrica: tipos de teste','esp-psicodiagnostico',[['Projetivo',['Rorschach','TAT','HTP','Pfister (pirâmides coloridas)','Zulliger']],['Nível intelectual',['WISC','WAIS','Raven (matrizes progressivas)','Stanford-Binet','Columbia (maturidade mental)']],['Psicomotor ou visomotor',['PMK (miocinético)','Bender (visomotor)']]]);
X('diag','Etapas do psicodiagnóstico','esp-psicodiagnostico',[['Entrevista',['anamnese','queixa principal','história do desenvolvimento']],['Observação lúdica',['hora de jogo diagnóstica','brincar livre com brinquedos selecionados']],['Testagem',['aplicação da bateria de testes','instrumentos padronizados']],['Devolutiva e encaminhamento',['comunicar os resultados ao paciente e à família','orientar condutas e encaminhamentos']]]);
/* Específicos: psicopatologia e nosologia */
X('funcoes','Alterações das funções psíquicas','esp-psicopatologia',[['Sensopercepção',['alucinação','ilusão','pseudoalucinação']],['Pensamento',['delírio','fuga de ideias','bloqueio do pensamento','ideias sobrevaloradas']],['Afeto e humor',['anedonia','afeto embotado','labilidade afetiva','euforia']],['Memória',['amnésia anterógrada','confabulação','hipermnésia']]]);
X('sintomas','Sintomas da esquizofrenia','esp-psicopatologia',[['Sintomas positivos',['alucinações','delírios','discurso desorganizado']],['Sintomas negativos',['embotamento afetivo','alogia (pobreza da fala)','avolição','isolamento social']]]);
X('transtornos','Grandes grupos de transtornos mentais','esp-psicopatologia',[['Transtornos do humor',['depressão maior','transtorno bipolar','distimia']],['Transtornos de ansiedade',['transtorno de pânico','fobia específica','ansiedade generalizada','fobia social']],['Transtornos psicóticos',['esquizofrenia','transtorno delirante','transtorno esquizoafetivo']],['Neurodesenvolvimento',['transtorno do espectro autista','TDAH','deficiência intelectual']],['Transtornos de personalidade',['borderline','esquizoide','narcisista','antissocial']]]);
X('tratamentos','Tratamentos biológicos','esp-psicopatologia',[['Antidepressivos',['ISRS (fluoxetina, sertralina)','tricíclicos (amitriptilina)','IMAO']],['Benzodiazepínicos',['diazepam','risco de dependência e tolerância']],['Antipsicóticos',['haloperidol','risperidona','clozapina']],['Estabilizadores do humor',['lítio','valproato','carbamazepina']],['Outras terapias biológicas',['eletroconvulsoterapia (ECT)','estimulação magnética transcraniana']]]);
/* Específicos: saúde mental, reforma e rede */
X('reforma-autores','Reforma psiquiátrica: autores e ideias','esp-saude-mental',[['Pinel',['alienismo e tratamento moral','retirou os alienados das correntes']],['Goffman',['instituições totais','mortificação do eu']],['Foucault',['História da Loucura','o grande internamento']],['Basaglia',['Lei 180 (Itália, 1978)','desinstitucionalização','psiquiatria democrática']]]);
X('reforma-brasil','Reforma psiquiátrica no Brasil','esp-saude-mental',[['Anos 1980',['MTSM (trabalhadores em saúde mental)','Congresso de Bauru (1987)','primeiro CAPS, em São Paulo (1987)','Casa de Saúde Anchieta, em Santos (1989)']],['Leis e portarias',['Lei 10.216/2001','Portaria 336/2002 (modalidades de CAPS)','Portaria 3.088/2011 (RAPS)']],['Mobilização',['18 de maio: Dia da Luta Antimanicomial','“Por uma sociedade sem manicômios”']]]);
X('raps','Componentes da RAPS (Portaria 3.088/2011)','esp-saude-mental',[['Atenção Básica',['UBS','Consultório na Rua','Centro de Convivência e Cultura']],['Atenção Psicossocial Especializada',['CAPS I','CAPS AD','CAPSi']],['Urgência e emergência',['SAMU 192','UPA 24 horas','sala de estabilização']],['Residencial transitória',['Unidade de Acolhimento','Comunidade Terapêutica']],['Atenção hospitalar',['leitos em hospital geral','enfermaria especializada']],['Desinstitucionalização',['Serviço Residencial Terapêutico','Programa De Volta para Casa']],['Reabilitação psicossocial',['geração de trabalho e renda','cooperativas sociais']]]);
X('caps-pub','CAPS: público e funcionamento','esp-saude-mental',[['CAPS i',['crianças e adolescentes','transtornos graves na infância e adolescência']],['CAPS AD',['álcool e outras drogas','uso prejudicial de substâncias']],['CAPS III',['funcionamento 24 horas','acolhimento noturno e leitos de hospitalidade','finais de semana e feriados']]]);
/* Específicos: equipe multiprofissional e família */
X('equipe','Papéis na equipe multiprofissional','esp-equipe',[['Psicólogo',['psicoterapia individual e de grupo','psicodiagnóstico e aplicação de testes','escuta clínica']],['Psiquiatra',['prescrição de psicofármacos','avaliação médica e diagnóstico psiquiátrico']],['Assistente social',['benefícios e direitos sociais','articulação com a rede socioassistencial']],['Enfermeiro',['cuidados de enfermagem','administração e monitoramento da medicação']],['Terapeuta ocupacional',['reabilitação funcional e autonomia','atividades terapêuticas do cotidiano']]]);
X('dispositivos','Modalidades de atendimento','esp-equipe',[['Oficina abrigada',['trabalho protegido','geração de renda para usuários']],['Centro de convivência',['espaço de sociabilidade e cultura','sem caráter clínico']],['Assistência domiciliar',['atendimento na casa do paciente','cuidado a quem tem dificuldade de se deslocar']],['Programa comunitário',['ações no território','mobilização de recursos da comunidade']]]);
/* Específicos: ética profissional (Res. CFP 010/2005) */
X('etica-art','Código de Ética do Psicólogo','esp-etica',[['Princípio fundamental',['respeito à dignidade, liberdade, igualdade e integridade','promover a saúde e a qualidade de vida','atuar com responsabilidade social','considerar as relações de poder nos contextos em que atua']],['Dever (art. 1º)',['assumir só atividades para as quais está capacitado','prestar serviços em calamidade pública ou emergência','informar o objetivo do trabalho a quem de direito','sugerir outro psicólogo se não puder continuar o serviço']],['Vedação (art. 2º)',['emitir documentos sem fundamentação técnico-científica','receber comissão por encaminhamento','induzir a convicções religiosas ou políticas','prolongar desnecessariamente o serviço','expor pessoas ao divulgar diagnósticos na mídia']]]);
X('sigilo','Sigilo profissional','esp-etica',[['Dever de sigilo (art. 9º)',['proteger a intimidade pela confidencialidade','vale para pessoas, grupos e organizações']],['Quebra do sigilo (art. 10)',['conflito entre o sigilo e os princípios fundamentais','decidir pelo menor prejuízo','casos previstos em lei']],['Depoimento em juízo (art. 11)',['requisição para depor','pode prestar informações, considerando o Código']],['Equipe (art. 12)',['registrar apenas o necessário aos objetivos do trabalho','documentos que embasam o trabalho em equipe']],['Criança ou interdito (art. 13)',['comunicar aos responsáveis só o estritamente essencial','medidas em benefício do atendido']]]);
/* Específicos: ECA e Estatuto da Pessoa Idosa */
X('eca-medidas','Medidas do ECA','esp-eca',[['Proteção (art. 101)',['acolhimento institucional','acolhimento familiar','orientação, apoio e acompanhamento temporários','matrícula e frequência obrigatórias em escola']],['Socioeducativa (art. 112)',['obrigação de reparar o dano','prestação de serviços à comunidade','liberdade assistida','semiliberdade','internação']],['Aos pais (art. 129)',['encaminhamento a cursos ou programas de orientação','perda da guarda','destituição da tutela','suspensão ou destituição do poder familiar']]]);
X('eca-principios','ECA: princípios e órgãos','esp-eca',[['Prioridade absoluta',['primazia no recebimento de proteção e socorro','precedência no atendimento nos serviços públicos','destinação privilegiada de recursos públicos']],['Proteção integral',['criança e adolescente como sujeitos de direitos','direitos fundamentais inerentes à pessoa humana']],['Conselho Tutelar',['órgão permanente e autônomo','não jurisdicional','cinco membros','mandato de quatro anos']]]);
X('idoso','Estatuto da Pessoa Idosa','esp-eca',[['Prioridade',['atendimento preferencial imediato e individualizado','prioridade especial aos maiores de 80 anos','prioridade na tramitação de processos']],['Saúde',['atenção integral pelo SUS','notificação compulsória de suspeita de violência','vedada a discriminação por idade nos planos de saúde']],['Assistência e gratuidade',['BPC a partir de 65 anos','transporte coletivo urbano gratuito aos maiores de 65 anos','instituição de longa permanência']]]);
/* Política de Saúde */
X('reforma-san','Reforma Sanitária: do INAMPS ao SUS','pol-reforma',[['Antes do SUS',['INAMPS','assistência restrita a quem contribuía para a previdência']],['8ª CNS (1986)',['relatório que inspirou a Constituição','participação de usuários, trabalhadores e gestores','conceito ampliado de saúde']],['Constituição de 1988',['saúde é direito de todos e dever do Estado','criação do Sistema Único de Saúde','seguridade social']],['Leis orgânicas (1990)',['Lei 8.080: Lei Orgânica da Saúde','Lei 8.142: participação da comunidade e transferências financeiras']]]);
X('principios','Princípios do SUS','pol-reforma',[['Universalidade',['saúde é direito de todos, sem discriminação','acesso a qualquer pessoa']],['Equidade',['tratar desigualmente os desiguais','priorizar quem tem mais necessidade']],['Integralidade',['promoção, prevenção, tratamento e reabilitação','atenção em todos os níveis de complexidade']],['Descentralização',['direção única em cada esfera de governo','municipalização das ações']]]);
X('decreto','Decreto 7.508/2011','pol-marcos',[['Região de Saúde',['espaço geográfico contínuo','municípios limítrofes agrupados']],['COAP',['acordo de colaboração entre os entes federativos','define responsabilidades, indicadores e metas']],['Renases',['relação nacional de ações e serviços de saúde','define o conjunto de serviços que o SUS oferece']],['Rename',['relação nacional de medicamentos','lista de medicamentos essenciais do SUS']],['Portas de entrada',['atenção primária','urgência e emergência','atenção psicossocial','serviços especiais de acesso aberto']],['Comissões Intergestores',['CIT (tripartite)','CIB (bipartite)','CIR (regional)']]]);
X('aps','Atributos da Atenção Primária','pol-aps',[['Primeiro contato (acesso)',['porta de entrada preferencial','acesso a cada novo problema de saúde']],['Longitudinalidade',['vínculo ao longo do tempo','acompanhamento contínuo da pessoa']],['Integralidade',['responder à gama de necessidades de saúde','promoção, prevenção, cura e reabilitação']],['Coordenação do cuidado',['articular os diferentes pontos da rede','organizar o fluxo do usuário na rede']]]);
X('aps-eq','Equipes da Atenção Primária','pol-aps',[['Saúde da Família (eSF)',['enfermeiro','técnico de enfermagem','agente comunitário de saúde','médico']],['Saúde Bucal (eSB)',['cirurgião-dentista','técnico em saúde bucal']],['Multiprofissional (eMulti)',['psicólogo','fisioterapeuta','nutricionista','apoio matricial às equipes']]]);
X('niveis','Níveis de atenção à saúde','pol-redes',[['Atenção primária',['UBS','porta de entrada e coordenadora do cuidado','ações de promoção e prevenção']],['Média complexidade',['consultas especializadas','exames de apoio diagnóstico']],['Alta complexidade',['transplantes','terapia renal substitutiva','oncologia']]]);
X('referencia','Regulação, referência e contrarreferência','pol-redes',[['Referência',['encaminhar o usuário a serviço de maior complexidade','envio ao especialista']],['Contrarreferência',['devolver o usuário ao serviço de origem','retorno à atenção primária com informações do atendimento']],['Regulação de acesso',['central de regulação de consultas e exames','fila organizada por critérios de risco']],['Regulação de urgência',['SAMU 192','regulação médica das urgências']]]);
X('vigilancias','Tipos de vigilância em saúde','pol-vigilancia',[['Vigilância epidemiológica',['doenças de notificação compulsória','investigação de surtos','análise de morbimortalidade']],['Vigilância sanitária',['inspeção de estabelecimentos e produtos','alimentos, medicamentos e serviços de saúde']],['Vigilância ambiental',['fatores do meio ambiente que afetam a saúde','qualidade da água para consumo']],['Saúde do trabalhador',['acidentes e doenças relacionados ao trabalho','condições dos ambientes de trabalho']]]);
X('indicadores','Indicadores de saúde','pol-vigilancia',[['Incidência',['casos novos em um período','mede o risco de adoecer']],['Prevalência',['casos existentes (novos e antigos) em um momento','mede a carga da doença na população']],['Mortalidade',['óbitos em relação à população total','coeficiente geral de mortalidade']],['Letalidade',['óbitos entre os doentes de uma doença','mede a gravidade da doença']]]);
X('estudos-epi','Estudos epidemiológicos','pol-vigilancia',[['Transversal',['corte no tempo','mede prevalência']],['Caso-controle',['parte do desfecho (doentes e não doentes)','compara a exposição entre os grupos']],['Coorte',['acompanha expostos e não expostos no tempo','calcula incidência']],['Ensaio clínico',['intervenção alocada pelo pesquisador','randomização']]]);
X('ocorrencia','Endemia, epidemia, surto e pandemia','pol-vigilancia',[['Endemia',['ocorrência habitual e esperada em uma região','malária na Amazônia']],['Epidemia',['aumento de casos acima do esperado em uma região','dengue em vários municípios de um estado']],['Surto',['aumento de casos em área restrita','intoxicação alimentar em um evento']],['Pandemia',['epidemia em escala mundial','vários continentes ao mesmo tempo']]]);
X('prevencao','Níveis de prevenção','pol-promocao',[['Primária',['evitar o surgimento da doença','vacinação']],['Secundária',['diagnóstico e tratamento precoces','rastreamento (screening)']],['Terciária',['reabilitação','evitar sequelas e complicações']],['Quaternária',['evitar intervenções desnecessárias','prevenir o excesso de medicalização']]]);
X('promocao','Marcos da promoção da saúde','pol-promocao',[['Informe Lalonde (1974)',['biologia, ambiente, estilo de vida e organização da atenção','quatro campos da saúde']],['Alma-Ata (1978)',['saúde para todos no ano 2000','cuidados primários de saúde','OMS e UNICEF']],['Carta de Ottawa (1986)',['políticas públicas saudáveis','reorientação dos serviços de saúde','reforço da ação comunitária','ambientes favoráveis à saúde']]]);
X('equidade','Políticas de equidade','pol-promocao',[['População negra',['racismo institucional','doença falciforme']],['População LGBTQIA+',['processo transexualizador','nome social no cartão do SUS']],['Povos indígenas',['DSEI (distrito sanitário especial indígena)','Subsistema de Atenção à Saúde Indígena']],['Situação de rua',['Consultório na Rua','atenção itinerante no território']],['Pessoa com deficiência',['CER (centro especializado em reabilitação)','Rede de Cuidados à Pessoa com Deficiência']]]);
X('digital','Saúde digital','pol-digital',[['Telessaúde',['teleconsulta','teleinterconsulta','telediagnóstico','teleconsultoria']],['Proteção de dados (LGPD)',['dados pessoais sensíveis','consentimento do titular','Lei 13.709/2018']],['Interoperabilidade',['RNDS (Rede Nacional de Dados em Saúde)','prontuário eletrônico integrado']]]);
X('seguranca','Segurança do paciente','pol-digital',[['Evento adverso',['incidente que resultou em dano ao paciente','queda com fratura']],['Quase falha (near miss)',['incidente que não chegou a atingir o paciente','erro de medicação interceptado antes de ser administrado']],['Incidente sem dano',['atingiu o paciente, sem dano perceptível','dose errada sem consequência clínica']]]);
X('pnh','Política Nacional de Humanização','pol-digital',[['Acolhimento',['escuta qualificada e responsabilização','classificação de risco']],['Clínica ampliada',['projeto terapêutico singular','equipe de referência e apoio matricial']],['Cogestão',['participação de trabalhadores e usuários na gestão','colegiados gestores']],['Ambiência',['espaço físico acolhedor','privacidade e conforto no ambiente']]]);
X('publico-privado','Relação público-privada no SUS','pol-digital',[['Participação complementar',['contrato ou convênio com serviços privados','preferência às entidades filantrópicas e sem fins lucrativos']],['Saúde suplementar',['planos de saúde regulados pela ANS','Lei 9.656/1998']],['Ressarcimento ao SUS',['operadoras pagam o atendimento de beneficiários feito no SUS','art. 32 da Lei 9.656']],['Limites do art. 199 da CF',['vedado auxílio ou subvenção a instituições com fins lucrativos','capital estrangeiro só nos casos previstos em lei']]]);
X('bioetica','Princípios da bioética','pol-bioetica',[['Autonomia',['consentimento livre e esclarecido','respeitar a decisão do paciente capaz','direito de recusar tratamento']],['Beneficência',['agir em favor do bem do paciente','maximizar benefícios']],['Não maleficência',['primeiro, não causar dano','evitar riscos desnecessários']],['Justiça',['distribuir recursos de forma equitativa','critério justo de alocação']]]);
X('justica','Justiça distributiva','pol-bioetica',[['Utilitarismo',['o maior bem para o maior número','Bentham e Mill']],['Libertarismo',['Nozick','Estado mínimo e livre escolha']],['Justiça como equidade (Rawls)',['véu da ignorância','princípio da diferença']]]);
/* Língua Portuguesa */
X('figuras','Figuras de linguagem','por-semantica',[['Metáfora',['O tempo é um ladrão','Ela é um furacão']],['Comparação',['Forte como um touro','Rápido feito um raio']],['Metonímia',['Li Machado de Assis','Bebi um copo inteiro']],['Hipérbole',['Morri de rir','Já falei mil vezes']],['Eufemismo',['Ele partiu desta para melhor','Ele faltou com a verdade']],['Personificação',['O vento sussurrava segredos','A cidade acordou cedo']],['Ironia',['Parabéns, chegou só duas horas atrasado!','Que ótimo, choveu no dia do passeio!']]]);
X('sinonimos','Sinônimos, antônimos, parônimos e homônimos','por-semantica',[['Sinônimos',['ágil – veloz','tenaz – persistente','pernicioso – nocivo']],['Antônimos',['pródigo – avarento','conciso – prolixo','benévolo – malévolo']],['Parônimos',['emigrar – imigrar','infringir – infligir','descrição – discrição','cumprimento – comprimento']],['Homônimos',['manga (fruta) e manga (da camisa)','vela (de barco) e vela (de cera)','banco (assento) e banco (instituição)']]]);
X('classes','Classes de palavras','por-pontuacao',[['Preposição',['perante','sob','contra','mediante','após']],['Conjunção',['porém','conquanto','portanto','todavia']],['Advérbio',['talvez','jamais','ontem','aqui','sempre']],['Pronome',['eu','nosso','aquele','cujo','quem']],['Numeral',['dezenove','quinto','vigésimo','centésimo']]]);
X('modos','Modos verbais','por-pontuacao',[['Indicativo',['eu falo','eu falei','eu falarei']],['Subjuntivo',['que eu fale','se eu falasse','quando eu falar']],['Imperativo',['fala (tu)','come (tu)','falai (vós)']]]);
X('conjuncoes','Valor das conjunções','por-pontuacao',[['Adversativa',['mas','porém','todavia','contudo']],['Concessiva',['embora','conquanto','ainda que','apesar de que']],['Conclusiva',['portanto','por conseguinte','por isso']],['Causal',['visto que','já que','uma vez que','dado que']],['Condicional',['se','caso','desde que','contanto que']],['Final',['para que','a fim de que']]]);
X('pontuacao','Pontuação','por-pontuacao',[['Vírgula obrigatória',['separar o aposto explicativo','isolar o vocativo','separar elementos de uma série simples','isolar oração adjetiva explicativa']],['Vírgula proibida',['entre o sujeito e o verbo','entre o verbo e o objeto direto','entre o termo regente e o regido']],['Ponto e vírgula',['separar itens longos de uma enumeração','separar orações já pontuadas internamente']],['Dois-pontos',['anunciar enumeração ou explicação','introduzir fala ou citação']]]);
X('crase','Crase','por-concordancia',[['Crase obrigatória',['Fui à feira','Refiro-me à professora','Chegou às duas horas','Vou à Bahia']],['Crase facultativa',['Entreguei o livro à Maria','Fui até à escola','Obedeço à minha mãe']],['Crase proibida',['Vou a Roma','Cheguei a Brasília','Caminhou de segunda a sexta','Falei a ela']]]);
X('concordancia','Concordância verbal','por-concordancia',[['Verbo impessoal (singular)',['Há muitos candidatos','Faz dois anos que me formei','Havia pessoas na fila']],['Sujeito composto (plural)',['Ana e Beto chegaram','O diretor e o gerente saíram']],['Se apassivador',['Vendem-se casas','Alugam-se salas']],['Se indeterminador',['Precisa-se de motoristas','Trata-se de problemas graves']]]);
X('regencia','Regência verbal','por-concordancia',[['Pede “a”',['assistir (ver)','obedecer','aspirar (almejar)','visar (ter por objetivo)']],['Pede “de”',['gostar','precisar','duvidar','lembrar-se']],['Pede “em”',['acreditar','confiar','insistir','pensar (refletir)']],['Pede “com”',['casar-se','simpatizar','sonhar','antipatizar']]]);
X('colocacao','Colocação pronominal','por-concordancia',[['Próclise',['Não me disse nada','Quem te avisou?','Disse que me ajudaria','Tudo o que me contaram']],['Ênclise',['Diga-me a verdade','Faça-o agora','Contou-me um segredo']],['Mesóclise',['Dar-lhe-ei o livro','Entregar-te-ia o prêmio','Far-se-á justiça']]]);
X('funcoes-ling','Funções da linguagem','por-interpretacao',[['Emotiva',['expressa sentimentos do emissor','primeira pessoa e exclamações']],['Referencial',['informar sobre fatos','linguagem objetiva e denotativa']],['Conativa',['persuadir o receptor','imperativo e vocativo']],['Poética',['atenção à forma da mensagem','rimas e jogos de sons']],['Fática',['testar o canal de comunicação','“alô, está me ouvindo?”']],['Metalinguística',['o código explica o código','dicionário e gramática']]]);
X('tipos-textuais','Tipos textuais','por-interpretacao',[['Narrativo',['sequência de ações no tempo','personagens, tempo e espaço']],['Descritivo',['caracterização de seres e ambientes','predominam adjetivos e verbos de ligação']],['Dissertativo-argumentativo',['tese e argumentos','defesa de um ponto de vista']],['Injuntivo',['instruções e ordens','verbos no imperativo']]]);


/* ---------- registro no sistema de jogos ---------- */
Jg.NOME.chu='Chuva de termos';
Jg.IC.g_chu='<path d="M7.5 14.5a4.2 4.2 0 01-.3-8.4 5.3 5.3 0 0110 1.2 3.7 3.7 0 01-.6 7.2z"/><rect x="7.2" y="16.6" width="2" height="4.4" rx="1" opacity=".7"/><rect x="11" y="17.6" width="2" height="4.4" rx="1" opacity=".7"/><rect x="14.8" y="16.6" width="2" height="4.4" rx="1" opacity=".7"/>';
Jg.GI.chu='g_chu'; Jg.GC.chu=['#5BE3F0','#2A9DB0'];
Jg.chSets=function(){ return CHD.filter(s=>{ const cx=s.cx.filter(b=>b.t.length>=2); return cx.length>=2&&cx.reduce((n,b)=>n+b.t.length,0)>=6; })
  .map(s=>({id:s.id,nome:s.nome,desc:'Arraste cada termo para o grupo certo antes de tocar o chão.',nota:s.nota,a:s.a,cx:s.cx,itens:()=>[]})); };
{ const L0=Jg.lista; Jg.lista=function(t){ return t==='chu'?Jg.chSets():L0.apply(this,arguments); }; }
{ const I0=Jg._INI0; Jg._INI0=function(t,s){ return t==='chu'?Jg.chIni(s):I0.call(Jg,t,s); }; }
{ const R0=Jg.recTxt; Jg.recTxt=function(t,id){ if(t==='chu'){ const r=Jg.est().rec[id]; return r?'Melhor: '+D.plural(r.v,'acerto','acertos'):'Ainda sem partidas'; } return R0.apply(this,arguments); }; }
/* erros viram flashcards "Em qual grupo entra", como na Triagem */
{ const V0=Jg.revisaErros; Jg.revisaErros=function(g){ if(!g||g.tipo!=='chu') return V0.apply(this,arguments);
  let nc=0; g.err.forEach(x=>{ Jg.cartaoErro('jg_'+g.s.id+'_'+x.t,'Em qual grupo entra: '+x.t+'?',x.b,''); nc++; }); Store.save();
  const el=document.querySelector('.jg-fim'); if(el&&nc) el.insertAdjacentHTML('afterbegin','<p class="jg-nota">Salvo na sua revisão: '+D.plural(nc,'flashcard para revisar','flashcards para revisar')+'.</p>'); }; }

/* ---------- Nave do edital: perguntas escritas para a plataforma, no mesmo modelo das do banco (enunciado curto, 1 certa e 3 erradas curtas). Entram junto com as do banco, por assunto ---------- */
const NVQ={
'esp-abordagens':[['Quem criou a psicologia analítica?','Carl Jung','Freud','Rogers','Perls'],['Congruência, empatia e aceitação são atitudes de qual abordagem?','Centrada na pessoa','Psicanálise','Gestalt','Psicodrama'],['Quem fundou o psicodrama?','Jacob Levy Moreno','Fritz Perls','Aaron Beck','Viktor Frankl'],['A logoterapia é de qual autor?','Viktor Frankl','Rollo May','Sartre','Carl Rogers'],['Pensamentos automáticos são conceito de qual abordagem?','Cognitivo-comportamental','Psicanalítica','Existencialista','Corporal'],['Wilhelm Reich é associado a qual abordagem?','Corporal','Gestáltica','Analítica','Psicodramática'],['Fritz Perls é o criador de qual abordagem?','Gestalt-terapia','Psicodrama','Logoterapia','Bioenergética'],['Qual mecanismo de defesa atribui ao outro o próprio impulso?','Projeção','Recalque','Sublimação','Regressão'],['Para Freud, o ego obedece a qual princípio?','Princípio da realidade','Princípio do prazer','Princípio do nirvana','Princípio da constância'],['O inconsciente coletivo é conceito de quem?','Jung','Freud','Lacan','Klein'],['Quem formulou o estádio do espelho?','Jacques Lacan','Melanie Klein','Winnicott','Bion'],['O objeto transicional é conceito de quem?','Winnicott','Klein','Freud','Lacan']],
'esp-psicopatologia':[['Percepção sem objeto real é chamada de:','Alucinação','Ilusão','Delírio','Confabulação'],['Falso juízo de realidade, inabalável, é o:','Delírio','Alucinação','Obsessão','Fobia'],['A perda do prazer pelas atividades é a:','Anedonia','Abulia','Alogia','Euforia'],['Qual destes é um antipsicótico típico?','Haloperidol','Fluoxetina','Diazepam','Lítio'],['O lítio é usado principalmente no transtorno:','Bipolar','De pânico','Obsessivo-compulsivo','Alimentar'],['A fluoxetina pertence a qual classe?','Antidepressivos ISRS','Benzodiazepínicos','Antipsicóticos','Estabilizadores do humor'],['Qual destes é sintoma negativo da esquizofrenia?','Avolição','Alucinação','Delírio','Discurso desorganizado'],['Crises súbitas de medo intenso caracterizam o transtorno de:','Pânico','Distimia','Bipolaridade','Esquizofrenia'],['A fuga de ideias é típica de qual episódio?','Maníaco','Depressivo','Obsessivo','Dissociativo'],['Lavagens repetidas para aliviar a angústia lembram qual transtorno?','TOC','Pânico','TEPT','Anorexia'],['Preencher lacunas de memória com relatos inventados é:','Confabulação','Amnésia','Ecolalia','Hipermnésia'],['Qual tratamento biológico usa corrente elétrica sob anestesia?','Eletroconvulsoterapia','Psicocirurgia','Fototerapia','Neurofeedback']],
'esp-psicodiagnostico':[['Quem criou o teste das manchas de tinta?','Hermann Rorschach','Henry Murray','Raven','Wechsler'],['O TAT usa qual material?','Pranchas com cenas','Manchas de tinta','Desenho de casa e árvore','Blocos de cubos'],['O HTP pede que a pessoa desenhe:','Casa, árvore e pessoa','A família','Um animal','Um relógio'],['A escala WISC avalia a inteligência de:','Crianças e adolescentes','Adultos','Idosos','Bebês'],['O teste de Raven mede principalmente:','Raciocínio não verbal','Atenção concentrada','Personalidade','Memória'],['A hora de jogo diagnóstica se aplica sobretudo a:','Crianças','Idosos','Casais','Equipes'],['A devolutiva consiste em:','Comunicar os resultados','Aplicar os testes','Coletar a anamnese','Fazer o contrato'],['O Pfister utiliza:','Pirâmides coloridas','Manchas de tinta','Pranchas com cenas','Frases incompletas'],['A anamnese é o levantamento:','Da história do paciente','Dos resultados dos testes','Do custo do tratamento','Da medicação em uso'],['O PMK avalia a partir de:','Traçados de linhas','Manchas de tinta','Histórias contadas','Respostas verbais']],
'esp-saude-mental':[['A Lei da Reforma Psiquiátrica brasileira é a:','10.216/2001','8.080/1990','8.069/1990','10.741/2003'],['A Portaria 3.088/2011 instituiu a:','Rede de Atenção Psicossocial','Política de Atenção Básica','Rede de Urgência e Emergência','Política de Humanização'],['Quem liderou a reforma psiquiátrica na Itália?','Franco Basaglia','Philippe Pinel','Erving Goffman','Michel Foucault'],['O Dia Nacional da Luta Antimanicomial é em:','18 de maio','10 de setembro','2 de abril','7 de abril'],['O programa De Volta para Casa oferece:','Auxílio-reabilitação psicossocial','Internação de longa duração','Vagas em CAPS','Medicamentos gratuitos'],['Qual CAPS funciona 24 horas?','CAPS III','CAPS I','CAPS II','CAPS i'],['Os Serviços Residenciais Terapêuticos se destinam a:','Egressos de longas internações','Crianças em escola','Pacientes em crise aguda','Usuários de UBS'],['Quem escreveu “Manicômios, prisões e conventos”?','Erving Goffman','Foucault','Basaglia','Pinel'],['Quem, segundo a tradição, retirou os alienados das correntes?','Philippe Pinel','Basaglia','Goffman','Freud'],['O Congresso de Bauru ocorreu em:','1987','1978','2001','2011']],
'esp-desenvolvimento':[['Em qual estágio de Piaget surge a permanência do objeto?','Sensório-motor','Pré-operatório','Operatório concreto','Operatório formal'],['O egocentrismo é típico do estágio:','Pré-operatório','Sensório-motor','Operatório concreto','Operatório formal'],['A conservação de quantidade surge no estágio:','Operatório concreto','Pré-operatório','Sensório-motor','Operatório formal'],['Para Vygotsky, a ZDP é a distância entre:','Nível real e nível potencial','Infância e adolescência','Escola e família','Teoria e prática'],['O sorriso social marca o organizador de Spitz de qual mês?','3º mês','8º mês','15º mês','6º mês'],['A angústia do 8º mês é qual organizador de Spitz?','Segundo','Primeiro','Terceiro','Quarto'],['Quem descreveu o hospitalismo?','René Spitz','Jean Piaget','Henri Wallon','Arnold Gesell'],['Qual estágio de Wallon traz a crise de oposição?','Personalismo','Categorial','Impulsivo-emocional','Sensório-motor e projetivo'],['A Escala de Gesell avalia o desenvolvimento em:','Quatro áreas do comportamento','Três fases psicossexuais','Cinco inteligências','Seis estágios cognitivos'],['Para Piaget, assimilar é:','Incorporar o novo a esquemas existentes','Modificar esquemas diante do novo','Repetir reflexos','Imitar um modelo'],['Quem propôs a mediação por instrumentos e signos?','Vygotsky','Piaget','Wallon','Spitz']],
'esp-psicoterapia':[['Em um grupo aberto, novos membros:','Podem entrar durante o processo','Nunca entram','Só entram no início','Pagam mais'],['Quem desenvolveu a ludoterapia não diretiva?','Virginia Axline','Melanie Klein','Anna Freud','Arminda Aberastury'],['Para Klein, o brincar equivale a:','Associação livre','Catarse','Sublimação','Transferência negativa'],['Quem sistematizou os fatores terapêuticos de grupo?','Irvin Yalom','Jacob Moreno','Carl Rogers','B. F. Skinner'],['Universalidade, em grupo, é perceber que:','Outros sofrem de modo parecido','Todos têm o mesmo diagnóstico','O terapeuta é neutro','O grupo é fechado'],['O genograma é muito usado na terapia:','De família','Cognitiva individual','Corporal','Ludoterapia'],['Minuchin é associado à terapia familiar:','Estrutural','Psicanalítica','Humanista','Comportamental'],['O paciente identificado é conceito da terapia:','Familiar sistêmica','Gestalt','Corporal','Psicodramática'],['O jogo do rabisco (squiggle) é de:','Winnicott','Klein','Axline','Lacan'],['Grupo com membros de queixa semelhante é:','Homogêneo','Heterogêneo','Aberto','Fechado'],['A reestruturação cognitiva é técnica da:','TCC','Psicanálise','Gestalt','Psicodrama']],
'esp-geral':[['Quem realizou os experimentos com cães e salivação?','Pavlov','Skinner','Watson','Bandura'],['A caixa de Skinner estuda o condicionamento:','Operante','Clássico','Social','Por insight'],['Elogio que aumenta um comportamento é:','Reforço positivo','Reforço negativo','Punição positiva','Punição negativa'],['Quem estudou a aprendizagem por observação (João-bobo)?','Bandura','Skinner','Pavlov','Köhler'],['O valor mais frequente de um conjunto de dados é a:','Moda','Média','Mediana','Amplitude'],['O valor central dos dados ordenados é a:','Mediana','Moda','Média','Variância'],['Correlação alta indica necessariamente:','Associação, não causa','Causa e efeito','Ausência de relação','Erro de amostra'],['A variável manipulada pelo pesquisador é a:','Independente','Dependente','Interveniente','Estranha'],['Na pirâmide de Maslow, a base são as necessidades:','Fisiológicas','De estima','De segurança','Sociais'],['A memória que guarda habilidades como andar de bicicleta é a:','Procedural','Episódica','Semântica','Operacional'],['Quem fundou o primeiro laboratório de psicologia, em 1879?','Wilhelm Wundt','William James','John Watson','Edward Titchener'],['A teoria dos dois fatores da emoção é de:','Schachter e Singer','James e Lange','Cannon e Bard','Maslow e Rogers']],
'esp-equipe':[['Quem prescreve psicofármacos na equipe?','Psiquiatra','Psicólogo','Terapeuta ocupacional','Assistente social'],['Quem faz o psicodiagnóstico com testes na equipe?','Psicólogo','Enfermeiro','Assistente social','Fisioterapeuta'],['O apoio matricial oferece:','Retaguarda técnica às equipes','Internação','Perícia','Plantão de emergência'],['O projeto terapêutico singular é construído:','Com o usuário e a equipe','Só pelo médico','Só pelo gestor','Só pela família'],['O Centro de Convivência é um espaço de:','Sociabilidade e cultura','Internação','Pronto-atendimento','Perícia'],['A oficina abrigada oferece:','Trabalho protegido','Internação','Plantão 24 horas','Perícia'],['A assistência domiciliar atende quem:','Tem dificuldade de deslocamento','Está só em emergência','É criança','É servidor'],['Quem articula benefícios e direitos sociais na equipe?','Assistente social','Psiquiatra','Psicólogo','Enfermeiro'],['Em documentos de equipe, o psicólogo registra:','Apenas o necessário','Todo o conteúdo das sessões','Nada','Só o diagnóstico']],
'esp-etica':[['A Res. CFP 010/2005 é o:','Código de Ética do Psicólogo','Código de Processo','Estatuto do CFP','Regimento dos CRPs'],['O sigilo pode ser quebrado buscando:','O menor prejuízo','O maior lucro','A opinião da família','A decisão do gestor'],['Qual destas condutas é vedada ao psicólogo?','Receber comissão por encaminhamento','Sugerir outro psicólogo','Informar o objetivo do trabalho','Prestar serviço em calamidade'],['Com criança ou adolescente, aos responsáveis comunica-se:','O estritamente essencial','Todo o conteúdo da sessão','Nada','Só o diagnóstico'],['Prolongar desnecessariamente o serviço é:','Vedado','Permitido','Um dever','Facultativo'],['O primeiro princípio fundamental trata do respeito a:','Dignidade, liberdade, igualdade e integridade','Sigilo e documentos','Honorários','Publicidade'],['Induzir a convicções religiosas no atendimento é:','Vedado','Permitido com consentimento','Um dever','Recomendado'],['O sigilo protege a:','Intimidade das pessoas','Imagem do psicólogo','Só a instituição','A gestão do serviço']],
'esp-eca':[['Para o ECA, a criança tem até:','12 anos incompletos','10 anos','14 anos','18 anos'],['Para o ECA, o adolescente tem:','12 a 18 anos','10 a 16 anos','14 a 21 anos','0 a 12 anos'],['A internação socioeducativa dura no máximo:','Três anos','Seis meses','Um ano','Cinco anos'],['O acolhimento institucional não deve passar de:','18 meses','6 meses','3 anos','5 anos'],['O Conselho Tutelar tem quantos membros?','Cinco','Três','Sete','Nove'],['O mandato do conselheiro tutelar é de:','Quatro anos','Dois anos','Três anos','Seis anos'],['O Estatuto da Pessoa Idosa vale a partir de:','60 anos','55 anos','65 anos','70 anos'],['A prioridade especial do Estatuto vale para maiores de:','80 anos','70 anos','75 anos','90 anos'],['O BPC da pessoa idosa é a partir de:','65 anos','60 anos','70 anos','75 anos'],['O Estatuto da Pessoa Idosa é a Lei:','10.741/2003','8.069/1990','10.216/2001','8.080/1990'],['O ECA é a Lei:','8.069/1990','10.741/2003','8.142/1990','10.216/2001'],['A suspeita de violência contra idosos deve ser:','Notificada compulsoriamente','Ignorada','Resolvida em família','Registrada só no prontuário']],
'pol-reforma':[['A 8ª Conferência Nacional de Saúde ocorreu em:','1986','1978','1990','1988'],['O INAMPS atendia, em regra, quem:','Contribuía para a previdência','Era indigente','Morava na zona rural','Era servidor municipal'],['O SUS foi criado pela:','Constituição de 1988','Lei Eloy Chaves','Constituição de 1967','Declaração de Alma-Ata'],['O art. 196 da CF define saúde como:','Direito de todos e dever do Estado','Mercadoria','Dever só da família','Benefício previdenciário'],['A integralidade significa atender:','Em todos os níveis de complexidade','Só urgências','Só a atenção básica','Só quem contribui'],['A equidade busca:','Tratar desigualmente os desiguais','Tratar todos de forma idêntica','Priorizar quem paga','Focar só os pobres'],['A universalidade garante acesso:','A todas as pessoas','Só a trabalhadores formais','Só a idosos','Só a quem não tem plano'],['A Lei Orgânica da Saúde é a:','8.080/1990','8.142/1990','10.216/2001','8.069/1990'],['A Lei 8.142/1990 trata da:','Participação da comunidade','Vigilância sanitária','Regionalização','Compra de medicamentos']],
'pol-marcos':[['O Decreto 7.508/2011 regulamenta a Lei:','8.080/1990','8.142/1990','10.216/2001','8.069/1990'],['O COAP é um:','Contrato organizativo da ação pública','Conselho de gestores','Código de ética','Comitê de vigilância'],['A Renases é a relação de:','Ações e serviços de saúde','Medicamentos essenciais','Hospitais públicos','Profissionais do SUS'],['A Rename é a relação de:','Medicamentos essenciais','Ações e serviços','Hospitais públicos','Vacinas obrigatórias'],['A CIT reúne gestores em nível:','Tripartite','Bipartite','Regional','Municipal'],['Qual destes é porta de entrada do SUS?','Atenção primária','Cirurgia eletiva','Alta complexidade','Plano de saúde'],['Os Conselhos de Saúde têm caráter:','Permanente e deliberativo','Provisório e consultivo','Apenas consultivo','Eleitoral'],['As Conferências de Saúde ocorrem a cada:','Quatro anos','Dois anos','Três anos','Cinco anos'],['A Lei 8.080 prevê direção do SUS:','Única em cada esfera','Apenas federal','Apenas municipal','Privada']],
'pol-aps':[['A APS é a porta de entrada:','Preferencial do SUS','Exclusiva da alta complexidade','Do setor privado','Da vigilância'],['A PNAB em vigor tem base na Portaria:','2.436/2017','3.088/2011','336/2002','3.390/2013'],['Longitudinalidade é o:','Vínculo ao longo do tempo','Acesso a especialistas','Uso de tecnologia','Registro de óbitos'],['Coordenação do cuidado é:','Articular os pontos da rede','Realizar cirurgias','Vender serviços','Fiscalizar alimentos'],['Quem integra a equipe de Saúde da Família?','Agente comunitário de saúde','Neurocirurgião','Fonoaudiólogo','Perito'],['As eMulti atuam na APS por meio de:','Apoio às equipes','Internação','Perícia','Regulação de leitos'],['O território adscrito é a área:','De responsabilidade da equipe','De fiscalização sanitária','Dos hospitais','Só rural'],['O agente comunitário de saúde faz:','Visitas domiciliares','Cirurgias','Perícias','Regulação']],
'pol-redes':[['A Portaria de Consolidação nº 3/2017 trata das:','Redes de atenção à saúde','Normas de ética','Doenças raras','Vigilância ambiental'],['Contrarreferência é:','Retorno do usuário ao serviço de origem','Envio ao especialista','Alta sem registro','Fila de espera'],['Referência é:','Encaminhar a serviço de maior complexidade','Voltar à UBS','Receber alta','Recusar atendimento'],['O SAMU é um serviço de:','Urgência e emergência','Vigilância','Reabilitação','Saúde bucal'],['A regulação assistencial ordena:','O acesso aos serviços','A produção de medicamentos','Os preços de planos','A vigilância'],['A linha de cuidado é o:','Percurso do usuário pela rede','Tipo de plano','Sistema de informação','Conselho'],['Qual nível concentra transplantes?','Alta complexidade','Atenção primária','Média complexidade','Vigilância'],['Nas redes, a APS exerce o papel de:','Coordenadora do cuidado','Apenas triagem','Alta complexidade','Fiscalização']],
'pol-vigilancia':[['Casos novos em um período formam a:','Incidência','Prevalência','Letalidade','Mortalidade'],['Casos existentes em um momento formam a:','Prevalência','Incidência','Letalidade','Natalidade'],['Óbitos entre os doentes de uma doença medem a:','Letalidade','Mortalidade geral','Incidência','Prevalência'],['Aumento de casos acima do esperado em uma região é:','Epidemia','Endemia','Surto','Pandemia'],['Epidemia em escala mundial é:','Pandemia','Endemia','Surto','Epizootia'],['O estudo que acompanha expostos e não expostos é de:','Coorte','Caso-controle','Transversal','Ecológico'],['O estudo que parte de doentes e não doentes é:','Caso-controle','Coorte','Ensaio clínico','Transversal'],['A vigilância que inspeciona estabelecimentos e produtos é a:','Sanitária','Epidemiológica','Ambiental','Do trabalhador'],['A notificação compulsória faz parte da vigilância:','Epidemiológica','Sanitária','Ambiental','Do trabalhador']],
'pol-promocao':[['A Carta de Ottawa é de:','1986','1978','1974','1990'],['Alma-Ata propôs saúde para todos no ano:','2000','1990','2010','1978'],['O Informe Lalonde é de qual país?','Canadá','Estados Unidos','Reino Unido','Brasil'],['O rastreamento é prevenção:','Secundária','Primária','Terciária','Quaternária'],['A reabilitação é prevenção:','Terciária','Primária','Secundária','Quaternária'],['Evitar intervenções desnecessárias é prevenção:','Quaternária','Primária','Secundária','Terciária'],['O Consultório na Rua atende:','Pessoas em situação de rua','Idosos acamados','Gestantes de risco','Servidores públicos'],['O DSEI atende:','Povos indígenas','Quilombolas','Ribeirinhos','Ciganos'],['O PSE é ação intersetorial entre saúde e:','Educação','Justiça','Trabalho','Turismo'],['A vacinação é prevenção:','Primária','Secundária','Terciária','Quaternária']],
'pol-digital':[['A LGPD é a Lei:','13.709/2018','9.656/1998','12.527/2011','8.080/1990'],['Teleconsulta é um tipo de:','Telessaúde','Vigilância','Regulação','Perícia'],['A RNDS é a Rede Nacional de:','Dados em Saúde','Doenças Raras','Diretrizes de Saúde','Distritos Sanitários'],['Evento adverso é o incidente que:','Causa dano ao paciente','Não chega ao paciente','Não causa dano','Ocorre fora do hospital'],['Near miss é o incidente que:','Não atinge o paciente','Causa óbito','Causa dano grave','Ocorre só em UTI'],['O acolhimento é diretriz da:','Política Nacional de Humanização','Lei Orgânica da Saúde','Política de Vigilância','Lei de Planos de Saúde'],['A cogestão envolve:','Trabalhadores e usuários na gestão','Só o gestor','Só o conselho','Só o médico'],['A Lei 9.656/1998 regula:','Planos de saúde','Vigilância sanitária','Atenção básica','Transplantes'],['O ressarcimento ao SUS é pago por:','Operadoras de planos','Usuários do SUS','Municípios','Hospitais públicos'],['O SUS pode contratar serviços privados de forma:','Complementar','Exclusiva','Gratuita','Obrigatória']],
'pol-bioetica':[['O consentimento livre e esclarecido expressa a:','Autonomia','Beneficência','Justiça','Não maleficência'],['“Primeiro, não causar dano” expressa a:','Não maleficência','Autonomia','Justiça','Beneficência'],['Distribuir recursos de forma equitativa é:','Justiça','Autonomia','Beneficência','Não maleficência'],['O véu da ignorância é ideia de:','Rawls','Nozick','Bentham','Mill'],['O utilitarismo busca:','O maior bem para o maior número','A liberdade absoluta','A igualdade estrita','A vontade do Estado'],['Nozick defende:','Estado mínimo','Estado máximo','Coletivização','Planejamento central'],['A bioética principialista é associada a:','Beauchamp e Childress','Rawls e Nozick','Freud e Jung','Piaget e Wallon'],['Agir em favor do bem do paciente é:','Beneficência','Autonomia','Justiça','Não maleficência'],['A alocação de leitos escassos envolve o princípio da:','Justiça','Autonomia','Veracidade','Fidelidade']],
'por-interpretacao':[['A função da linguagem centrada no receptor é a:','Conativa','Emotiva','Referencial','Poética'],['A função poética destaca:','A forma da mensagem','O emissor','O canal','O contexto'],['A função fática testa:','O canal de comunicação','O código','O receptor','O referente'],['A função metalinguística fala sobre:','O próprio código','O emissor','O receptor','O canal'],['O texto que instrui, com verbos no imperativo, é:','Injuntivo','Narrativo','Descritivo','Dissertativo'],['O texto que defende um ponto de vista com tese é:','Dissertativo-argumentativo','Narrativo','Descritivo','Injuntivo'],['Denotação é o sentido:','Literal','Figurado','Oculto','Poético'],['Conotação é o sentido:','Figurado','Literal','Dicionarizado','Técnico'],['A função referencial predomina em:','Notícias','Poemas','Propagandas','Cartas de amor']],
'por-concordancia':[['Assinale a forma correta:','Faz dois anos que moro aqui','Fazem dois anos que moro aqui','Fazia dois anos que moro aqui','Fazem-se dois anos que moro aqui'],['Assinale a forma correta:','Vendem-se casas','Vende-se casas','Vendia-se casas','Venderam-se casa'],['Assinale a forma correta:','Precisa-se de motoristas','Precisam-se de motoristas','Precisam-se motoristas','Precisa-se motoristas'],['Assinale a forma correta:','Havia muitos candidatos','Haviam muitos candidatos','Haviam-se muitos candidatos','Houveram muitos candidatos'],['Assinale a forma correta:','Vou à Bahia','Vou a Bahia','Vou à Roma','Vou à pé'],['Em “Não ___ disse nada”, o pronome fica:','Antes do verbo','Depois do verbo','No meio do verbo','Longe do verbo'],['“Dar-lhe-ei o livro” é exemplo de:','Mesóclise','Próclise','Ênclise','Apócope'],['O verbo “obedecer” pede a preposição:','A','De','Em','Com'],['O verbo “gostar” pede a preposição:','De','A','Em','Por'],['O verbo “visar” (ter por objetivo) pede:','A','De','Em','Com']],
'por-pontuacao':[['O vocativo deve ser:','Isolado por vírgulas','Ligado sem vírgula','Seguido de dois-pontos','Entre aspas'],['Entre sujeito e verbo, em ordem direta, a vírgula é:','Proibida','Obrigatória','Facultativa','Exigida'],['O aposto explicativo é:','Isolado por vírgulas','Ligado sem pausa','Marcado só com ponto','Entre colchetes'],['Os dois-pontos servem para:','Anunciar enumeração ou citação','Fechar o parágrafo','Separar sujeito e verbo','Indicar dúvida'],['O ponto e vírgula separa:','Itens longos de enumeração','Sujeito e verbo','Verbo e objeto','Vocativo e frase'],['“Porém” é conjunção:','Adversativa','Concessiva','Causal','Final'],['“Embora” é conjunção:','Concessiva','Adversativa','Conclusiva','Condicional'],['“Portanto” é conjunção:','Conclusiva','Adversativa','Causal','Final'],['“Perante” é:','Preposição','Conjunção','Advérbio','Pronome'],['“Cujo” é pronome:','Relativo','Pessoal','Demonstrativo','Possessivo'],['“Jamais” é:','Advérbio','Conjunção','Preposição','Pronome']],
'por-semantica':[['“O tempo é um ladrão” é uma:','Metáfora','Comparação','Metonímia','Hipérbole'],['“Forte como um touro” é uma:','Comparação','Metáfora','Ironia','Eufemismo'],['“Li Machado de Assis” é um caso de:','Metonímia','Metáfora','Hipérbole','Ironia'],['“Morri de rir” é uma:','Hipérbole','Metáfora','Ironia','Antítese'],['“Partiu desta para melhor” é um:','Eufemismo','Pleonasmo','Paradoxo','Gradação'],['Palavras de sentido oposto são:','Antônimos','Sinônimos','Parônimos','Homônimos'],['“Emigrar” e “imigrar” são:','Parônimos','Sinônimos','Antônimos','Homônimos'],['“Pródigo” é antônimo de:','Avarento','Generoso','Gastador','Perdulário'],['“Manga” de fruta e “manga” de camisa são:','Homônimas','Sinônimas','Antônimas','Parônimas'],['“Ágil” é sinônimo de:','Veloz','Lento','Pesado','Frágil']]
};
Jg.navCur=function(){ if(Jg._nqL) return Jg._nqL; const L=[]; Object.keys(NVQ).forEach(a=>{ NVQ[a].forEach((r,i)=>{ L.push({k:'nq-'+a+'-'+i,a:a,q:r[0],c:r[1],pool:r.slice(2),cur:1}); }); }); Jg._nqL=L; return L; };
/* as perguntas escritas entram junto com as do banco: os mesmos temas (um por assunto), as misturas e o rodízio já usam navBase */
{ const B0=Jg.navBase; Jg.navBase=function(){ const L=B0.apply(this,arguments); if(!L.length) return L; if(Jg._nqS!==L){ Jg._nqS=L; Jg._nqM=L.concat(Jg.navCur().filter(x=>findAssunto(x.a))); } return Jg._nqM; }; }
/* erros dessas perguntas viram flashcards em Revisar (os do banco seguem o caminho de sempre) */
{ const V1=Jg.revisaErros; Jg.revisaErros=function(g){ if(!g||g.tipo!=='nav'||!g.err.some(x=>x.cur)) return V1.apply(this,arguments);
  let nc=0; g.err.filter(x=>x.cur).forEach(x=>{ Jg.cartaoErro('jg_'+x.k,x.q,x.c,''); nc++; });
  const rest=g.err.filter(x=>!x.cur); if(rest.length) V1.call(this,Object.assign({},g,{err:rest})); Store.save();
  const el=document.querySelector('.jg-fim'); if(el&&nc) el.insertAdjacentHTML('afterbegin','<p class="jg-nota">Salvo na sua revisão: '+D.plural(nc,'flashcard para revisar','flashcards para revisar')+'.</p>'); }; }

/* ---------- rodada: até 3 caixas e até 20 termos, intercalados entre as caixas ---------- */
Jg.chRod=function(s){ const cx=s.cx.filter(b=>b.t.length>=2); if(cx.length<2) return null; let best=null;
  for(let k=0;k<8;k++){ const bx=Jg.shuffle(cx.slice()).slice(0,3), P=bx.map(b=>Jg.shuffle(b.t.slice())), fila=[];
    for(let r=0;fila.length<RODADA;r++){ let any=false; P.forEach((p,j)=>{ if(fila.length<RODADA&&p[r]){ fila.push({t:p[r],b:j}); any=true; } }); if(!any) break; }
    if(!best||fila.length>best.fila.length) best={bx:bx,fila:fila}; if(fila.length>=RODADA) break; }
  if(!best||best.fila.length<6) return null; best.fila=Jg.shuffle(best.fila); return best; };

/* ---------- partida ---------- */
Jg.chIni=function(s){ const R=Jg.chRod(s);
  if(!R){ Jg.tela('<p class="jg-dica">Ainda não há termos suficientes neste tema.</p>'); return; }
  try{ if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); }catch(e){}
  const g=Jg.g={tipo:'chu',s:s,fila:R.fila,bx:R.bx,i:0,res:0,vidas:3,ac:0,seq:0,mseq:0,err:[],lv:1,antes:Jg.nivel(),fase:'cd',cards:[],espera:0,last:null,raf:0,W:0,H:0,floor:0,cw:160,lanes:2,drag:null,msgT:0};
  Jg.tela('<div class="jg-hud arc"><span class="jg-vd" id="jg-v" role="img"></span><span class="jg-chip" id="jg-n"></span><span class="arc-d"><span class="jg-cb" id="jg-cb" hidden></span></span></div>'+
    '<div class="jg-campo nv-arena ch-arena" id="ch-ar" data-mo-drag>'+
      '<div class="nv-q ch-q" id="nv-q" role="status" aria-live="polite" hidden><p id="nv-e"></p></div>'+
      '<div class="ch-boxes" id="ch-bx">'+g.bx.map((b,j)=>'<div class="ch-box" data-b="'+j+'" style="--c:'+CHC[j][0]+';--cb:'+CHC[j][1]+'"><b>'+E(b.n)+'</b></div>').join('')+'</div>'+
      '<div class="jg-cd" id="jg-cd" aria-hidden="true"></div></div>',true);
  g.ar=document.getElementById('ch-ar'); g.bxEls=[].slice.call(g.ar.querySelectorAll('.ch-box'));
  Jg.chMede(g); Jg.chHud(); Jg.chLiga(g); Jg.chCont(['3','2','1','Vai'],0); };
Jg.chMede=function(g){ const ar=g.ar; if(!ar) return; g.W=ar.clientWidth; g.H=ar.clientHeight; const bx=document.getElementById('ch-bx');
  g.floor=Math.max(120,(bx?bx.offsetTop:g.H-80)-4); g.lanes=g.W>=600?3:2; g.cw=Math.round(clamp((g.W-8*(g.lanes+1))/g.lanes,120,210)); ar.classList.toggle('peq',g.W<360); };
Jg.chHud=function(){ const g=Jg.g; if(!g||g.tipo!=='chu') return; const v=document.getElementById('jg-v'), n=document.getElementById('jg-n'), cb=document.getElementById('jg-cb'); if(!v||!n||!cb) return;
  v.innerHTML=[0,1,2].map(k=>Jg.svg('heart',k<g.vidas?'':'x')).join(''); v.setAttribute('aria-label',D.plural(Math.max(0,g.vidas),'vida','vidas')); n.textContent='Termos '+g.res+' de '+g.fila.length;
  if(g.seq>=2){ cb.hidden=false; cb.innerHTML=Jg.svg('flame')+'Combo x'+g.seq; cb.classList.remove('pop'); void cb.offsetWidth; cb.classList.add('pop'); } else cb.hidden=true; };
/* só a correção de um erro aparece, por poucos segundos, sobre o topo da arena */
Jg.chMsg=function(t,cls,seg){ const q=document.getElementById('nv-q'), e=document.getElementById('nv-e'); if(!q||!e) return; const g=Jg.g; e.textContent=t||''; q.hidden=!t; q.className='nv-q ch-q'+(cls?' '+cls:''); if(g) g.msgT=seg||0; };
Jg.chCont=function(a,i){ const g=Jg.g, e=document.getElementById('jg-cd'); if(!g||g.tipo!=='chu'||!e) return;
  if(i>=a.length){ e.textContent=''; g.last=null; g.fase='jogo'; g.espera=.3; g.raf=requestAnimationFrame(Jg.chLoop); return; }
  e.textContent=a[i]; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); Jg.som(i<3?'tick':'vai'); Jg._to=Jg.to(()=>Jg.chCont(a,i+1),i<3?700:450); };
Jg.chPos=function(c){ c.el.style.transform='translate3d('+Math.round(c.x)+'px,'+Math.round(c.y)+'px,0)'+(c.held?' scale(1.05)':''); };
Jg.chLaneX=function(g,k){ return g.lanes<2?8:Math.round(8+k*(g.W-16-g.cw)/(g.lanes-1)); };
/* nasce um termo numa pista livre; a velocidade sobe a cada termo e a cada nível (um pouco menos com "reduzir movimento") */
Jg.chNasce=function(g){ const it=g.fila[g.i], livres=[];
  for(let k=0;k<g.lanes;k++){ const x=Jg.chLaneX(g,k); if(!g.cards.some(o=>!o.out&&Math.abs(o.x-x)<g.cw*.6&&o.y<o.h+14)) livres.push(x); }
  if(!livres.length) return false;
  const el=document.createElement('div'); el.className='ch-t'; el.setAttribute('aria-hidden','true'); el.textContent=it.t; el.style.width=g.cw+'px'; g.ar.appendChild(el);
  const T=Math.max(5.5,11-.28*g.i)*(RM()?1.25:1), c={el:el,it:it,x:livres[Math.floor(Math.random()*livres.length)],y:0,w:g.cw,h:el.offsetHeight,out:false,held:false,v:(g.floor+40)/T};
  c.y=-c.h; g.cards.push(c); Jg.chPos(c);
  if(g.i>0&&g.i%5===0) g.lv=Math.min(4,Math.floor(g.i/5)+1);
  g.i++; g.espera=.7; return true; };
Jg.chLoop=function(ts){ const g=Jg.g; if(!g||g.tipo!=='chu') return;
  if(Jg.pz||document.hidden){ g.last=null; g.raf=requestAnimationFrame(Jg.chLoop); return; }
  if(g.last==null) g.last=ts; const dt=Math.min(.05,Math.max(0,(ts-g.last)/1000)); g.last=ts;
  try{ Jg.chStep(g,dt); }catch(e){ console.error(e); }
  if(Jg.g===g) g.raf=requestAnimationFrame(Jg.chLoop); };
Jg.chStep=function(g,dt){ if(g.fase!=='jogo') return;
  if(g.msgT>0){ g.msgT-=dt; if(g.msgT<=0) Jg.chMsg(''); }
  const lv=Math.min(4,Math.floor(g.i/5)+1), max=[1,2,2,3][lv-1], vivos=g.cards.filter(c=>!c.out);
  g.espera-=dt; if(g.i<g.fila.length&&g.espera<=0&&vivos.length<max) Jg.chNasce(g);
  g.cards.slice().forEach(c=>{ if(c.out||c.held) return; c.y+=c.v*dt; Jg.chPos(c); if(c.y+c.h>=g.floor) Jg.chChao(g,c); }); };
/* ---------- arrastar e soltar ---------- */
Jg.chCaixa=function(g,px,py){ let b=-1,d=1e9; g.bxEls.forEach((e,j)=>{ const r=e.getBoundingClientRect(); if(px>=r.left-6&&px<=r.right+6&&py>=r.top-34&&py<=r.bottom+6){ const m=Math.abs(px-(r.left+r.right)/2); if(m<d){ d=m; b=j; } } }); return b; };
Jg.chOver=function(g,b){ g.bxEls.forEach((e,j)=>e.classList.toggle('sobre',j===b)); };
Jg.chPega=function(g,px,py){ let a=null; g.cards.forEach(c=>{ if(!c.out&&px>=c.x-8&&px<=c.x+c.w+8&&py>=c.y-8&&py<=c.y+c.h+8&&(!a||c.y>a.y)) a=c; }); return a; };
Jg.chLibera=function(g){ const d=g.drag; if(!d) return; g.drag=null; if(d.c){ d.c.held=false; d.c.el.classList.remove('arrasta'); Jg.chPos(d.c); } Jg.chOver(g,-1); };
Jg.chSolta=function(g,e){ const d=g.drag; if(!d) return; const c=d.c, b=Jg.pz?-1:Jg.chCaixa(g,e.clientX,e.clientY); Jg.chLibera(g); if(b<0||c.out||g.fase!=='jogo') return;
  if(b===c.it.b) return Jg.chAcerta(g,c,b); Jg.chErra(g,c,b,'solto'); };
Jg.chAcerta=function(g,c,b){ c.out=true; g.res++; g.ac++; g.seq++; g.mseq=Math.max(g.mseq,g.seq); const be=g.bxEls[b];
  be.classList.add('ok'); setTimeout(()=>be.classList.remove('ok'),450); c.el.classList.add('sai'); setTimeout(()=>c.el.remove(),230); Jg.burst(be,12); Jg.som('ok'); Jg.chHud();
  Jg.chFecha(g); };
/* errou a caixa ou o termo chegou ao chão: perde vida, vira item de revisão e a caixa certa acende */
Jg.chErra=function(g,c,b,motivo){ if(g.fase!=='jogo') return; c.out=true; g.res++; g.vidas--; g.seq=0; const certo=c.it.b, nome=g.bx[certo].n;
  if(!g.err.some(x=>x.t===c.it.t)) g.err.push({t:c.it.t,b:nome});
  const ce=g.bxEls[certo], me=b>=0?g.bxEls[b]:null; ce.classList.add('ok'); if(me&&me!==ce) me.classList.add('mal'); setTimeout(()=>{ ce.classList.remove('ok'); if(me) me.classList.remove('mal'); },1800);
  c.el.classList.add('sai'); setTimeout(()=>c.el.remove(),230); Jg.som('no'); Jg.chHud(); Jg.navAba(g);
  Jg.chMsg(c.it.t+' é de '+nome+'.','no',3.2);
  if(g.vidas<=0){ g.fase='fb'; g.drag=null; clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g===g) Jg.chFim(); },1500); return; }
  Jg.chFecha(g); };
Jg.chChao=function(g,c){ if(c.out) return; Jg.chErra(g,c,-1,'chao'); };
Jg.chFecha=function(g){ if(g.fase==='jogo'&&g.i>=g.fila.length&&!g.cards.some(c=>!c.out)){ g.fase='fb'; clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g===g) Jg.chFim(); },900); } };
Jg.chFim=function(){ const g=Jg.g; if(!g||g.tipo!=='chu') return; cancelAnimationFrame(g.raf); if(g.off) g.off(); if(g.ro) try{ g.ro.disconnect(); }catch(e){}
  const n=g.fila.length, xp=g.ac*3+Math.min(10,g.mseq)+(g.vidas>0?10:0), pct=g.ac/n, est=g.vidas>0&&pct>=.85?3:pct>=.6?2:1, rec=Jg.grava(g.s.id,g.ac,false,xp); Jg.g=null;
  Jg.fimTela({titulo:g.vidas>0?(est===3?'Chuva sob controle':'Rodada completa'):'Fim das vidas',est:est,xp:xp,rec:rec,antes:g.antes,de:'chu:'+g.s.id,nota:g.s.nota,reverT:g.err.length?'Para rever':'',
    stats:[['acertos',g.ac],['erros',g.err.length],['maior combo','x'+g.mseq]],
    rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+E(x.t)+'</b><span>'+E(x.b)+'</span></li>').join('')}); };
{ const F=Jg.chFim; Jg.chFim=function(){ const g=Jg.g; F.apply(Jg,arguments); if(g&&!Jg.g&&g.err&&g.err.length){ try{ Jg.revisaErros(g); }catch(e){ console.error(e); } } }; }

/* ---------- controles: arrastar o termo até a caixa; eventos tratados na janela (captura) para o deslize lateral das abas nunca recebê-los ---------- */
Jg.chLiga=function(g){ const ar=g.ar, W=window, O={capture:true,passive:false};
  const dentro=e=>!!(e.target&&e.target.closest&&e.target.closest('#ch-ar'));
  const vivo=()=>{ if(Jg.g===g&&document.body.contains(ar)) return true; off(); return false; };
  const xy=e=>{ const r=ar.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; };
  const dn=e=>{ if(!dentro(e)||!vivo()) return; e.stopPropagation(); e.preventDefault(); if(Jg.pz||g.fase!=='jogo'||g.drag) return;
    const p=xy(e), c=Jg.chPega(g,p[0],p[1]); if(!c) return; g.drag={id:e.pointerId,c:c,dx:p[0]-c.x,dy:p[1]-c.y}; c.held=true; c.el.classList.add('arrasta'); Jg.chPos(c); try{ ar.setPointerCapture(e.pointerId); }catch(_){} };
  const mv=e=>{ const d=g.drag; if(!d||d.id!==e.pointerId||!vivo()) return; e.stopPropagation(); e.preventDefault(); if(Jg.pz||d.c.out) return;
    const p=xy(e), c=d.c; c.x=clamp(p[0]-d.dx,0,Math.max(0,g.W-c.w)); c.y=clamp(p[1]-d.dy,-c.h*.4,g.H-c.h-2); Jg.chPos(c); Jg.chOver(g,Jg.chCaixa(g,e.clientX,e.clientY)); };
  const up=e=>{ const d=g.drag; if(!d||d.id!==e.pointerId||!vivo()) return; e.stopPropagation(); if(e.type==='pointercancel') Jg.chLibera(g); else Jg.chSolta(g,e); };
  const tc=e=>{ if(!e.target||!e.target.closest||!e.target.closest('.jg')||!vivo()) return; e.stopPropagation(); if(e.cancelable&&dentro(e)) e.preventDefault(); };
  const L=[['pointerdown',dn],['pointermove',mv],['pointerup',up],['pointercancel',up],['touchstart',tc],['touchmove',tc],['touchend',tc],['touchcancel',tc]];
  function off(){ L.forEach(p=>W.removeEventListener(p[0],p[1],O)); }
  L.forEach(p=>W.addEventListener(p[0],p[1],O)); g.off=off;
  ar.addEventListener('contextmenu',e=>e.preventDefault());
  if(window.ResizeObserver){ g.ro=new ResizeObserver(()=>{ if(Jg.g===g) Jg.chMede(g); }); g.ro.observe(ar); } };
/* além da aba oculta (que o app já pausa), pausa também se a janela perder o foco */
window.addEventListener('blur',()=>{ const g=Jg.g; if(g&&g.tipo==='chu'&&g.fase!=='fim') Jg.pausa(); });
})();

/* ===== CORREDOR DE LEIS (jogo 3): uma frase por vez; pegue a verdadeira, desvie da falsa. Verdadeira = texto da lei (l); falsa = frase "tem erro" (e); correção = er. ===== */
(function(){
'use strict';
if(typeof Jg==='undefined') return;
const E=s=>UI.esc(s), $=id=>document.getElementById(id), MAX=140;
const SETS=[['co-todas','Todas as leis',null],['co-10216','Lei 10.216','10.216'],['co-8142','Lei 8.142','8.142'],['co-8080','Lei 8.080','8.080']];
let carga=null;
const carrega=()=>window.LEIS_DADOS?Promise.resolve():carga||(carga=new Promise((ok,no)=>{ const s=document.createElement('script'); s.src='leis.js?v=20261222b'; s.onload=ok; s.onerror=()=>{ carga=null; no(); }; document.head.appendChild(s); }));
const limpa=t=>String(t).replace(/\[\[|\]\]/g,'').trim();
const CH=[['10.216','Lei 10.216','direitos em saúde mental'],['8.142','Lei 8.142','povo e dinheiro'],['8.080','Lei 8.080','funcionamento do SUS'],['Constituição','CF, arts. 196 a 200','saúde na Constituição'],['14.831','Lei 14.831','certificado para empresa'],['7.508','Decreto 7.508','organiza a 8.080'],['Consolidação GM/MS nº 3, de','PRC 3/2017','redes do SUS'],['2.436','Portaria 2.436','Atenção Básica'],['588','Resolução CNS 588','Vigilância em Saúde'],['nº 336','Portaria 336','CAPS'],['3.088','Portaria 3.088','RAPS, a rede'],['10.741','Lei 10.741','pessoa idosa'],['8.069','Lei 8.069','criança e adolescente (ECA)'],['CFP','Resolução CFP 010/2005','ética do psicólogo']];
const rotulo=n=>{ const c=CH.find(x=>n.indexOf(x[0])>=0); return c?c[1]+': '+c[2]:n.split(',')[0]; };
function frases(f){ const T=[],F=[]; (window.LEIS_DADOS||[]).forEach(l=>{ if(f&&l.n.indexOf(f)<0) return; const nome=rotulo(l.n);
  l.b.forEach(b=>{ if(b.e&&b.e.length<=MAX) F.push({t:b.e,v:0,er:b.er,lei:nome});
    [].concat(b.l||[]).forEach(x=>{ const s=limpa(x), a=/^(Art\. ?\d+[ºo°]?(-[A-Z])?\.?|§ ?\d+[ºo°]?) /.exec(s); if(!a) return; const t=s.slice(a[0].length);
      if(t.length>=40&&t.length<=MAX&&/^[A-ZÀ-Ú].*\.$/.test(t)&&!/vetad|revogad|esta lei|este artigo|disposiç|caput|inciso|anterior/i.test(t)) T.push({t:t,v:1,lei:nome}); }); }); });
  return Jg.shuffle(Jg.shuffle(T).slice(0,10).concat(Jg.shuffle(F).slice(0,10))); }
Jg.NOME.cor='Corredor de leis'; Jg.GI.cor=Jg.GI.nav; Jg.IC['g_cor']=Jg.IC.g_chu; Jg.GC.cor=['#FFC857','#C98A14'];
{ const L=Jg.lista; Jg.lista=function(t){ return t==='cor'?SETS.map(s=>({id:s[0],nome:s[1],f:s[2],a:'esp-saude-mental',desc:'Pegue as frases verdadeiras e desvie das falsas.',nota:'Verdadeiras: texto da lei. Falsas: frases "tem erro" do Treino de Lei.',itens:()=>[]})):L.apply(this,arguments); }; }
{ const R=Jg.recTxt; Jg.recTxt=function(t,id){ if(t!=='cor') return R.apply(this,arguments); const r=Jg.est().rec[id]; return r?'Melhor: '+D.plural(r.v,'acerto','acertos'):'Ainda sem partidas'; }; }
{ const I=Jg._INI0; Jg._INI0=function(t,s){ if(t!=='cor') return I.apply(this,arguments); carrega().then(()=>ini(s)).catch(()=>UI.toast('Não consegui carregar as leis. Confira a conexão.')); }; }
function ini(s){ if(!$('jg-b')) return; const fila=frases(s.f); if(fila.length<6){ Jg.tela('<p class="jg-dica">Poucas frases neste tema.</p>'); return; }
  const g=Jg.g={tipo:'cor',s:s,fila:fila,i:0,vidas:3,ac:0,seq:0,mseq:0,err:[],antes:Jg.nivel(),fase:'cd',pista:1,y:0,alvo:0,espera:0,last:null,raf:0};
  Jg.tela('<div class="jg-hud arc"><span class="jg-vd" id="jg-v" role="img"></span><span class="jg-chip" id="jg-n"></span><span class="arc-d"><span class="jg-cb" id="jg-cb" hidden></span></span></div><div class="co-q"><small id="co-l"></small><p id="co-t"></p></div><div class="jg-campo co-ar" id="co-ar" data-mo-drag><div class="co-g" id="co-g" hidden>§</div><div class="co-p" id="co-p"><img id="co-pi" src="m-aqua.webp" alt=""></div><p class="co-m" id="jg-m" role="status" hidden></p><div class="jg-cd" id="jg-cd"></div></div>',true);
  liga(g); hud(g); vai(g); conta(g,['3','2','1','Vai'],0); }
function conta(g,a,i){ const e=$('jg-cd'); if(Jg.g!==g||!e) return; if(i>=a.length){ e.textContent=''; prox(g); g.raf=requestAnimationFrame(loop); return; } e.textContent=a[i]; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); Jg.som(i<3?'tick':'vai'); Jg.to(()=>conta(g,a,i+1),600); }
function hud(g){ $('jg-v').innerHTML=[0,1,2].map(k=>Jg.svg('heart',k<g.vidas?'':'x')).join(''); $('jg-v').setAttribute('aria-label',g.vidas+' vidas'); $('jg-n').textContent=(g.i+1)+' de '+g.fila.length; const c=$('jg-cb'); c.hidden=g.seq<2; c.textContent='Combo x'+g.seq; }
function vai(g){ $('co-p').style.left=(g.pista*100/3)+'%'; }
function prox(g){ const it=g.fila[g.i], calmo=matchMedia('(prefers-reduced-motion: reduce)').matches; $('co-l').textContent=it.lei; $('co-t').textContent=it.t; $('jg-m').hidden=true; $('co-pi').src='m-aqua.webp'; g.alvo=Math.floor(Math.random()*3); g.y=0; g.dur=Math.max(3.5,2.5+it.t.length/18-g.i*.12)*(calmo?1.3:1); const e=$('co-g'); e.hidden=false; e.style.left=(g.alvo*100/3)+'%'; e.style.top='0px'; g.fase='jogo'; hud(g); }
function loop(ts){ const g=Jg.g; if(!g||g.tipo!=='cor'||!$('co-ar')) return; g.raf=requestAnimationFrame(loop); if(Jg.pz||document.hidden){ g.last=null; return; }
  const dt=g.last==null?0:Math.min(.05,(ts-g.last)/1000); g.last=ts; if(g.fase!=='jogo') return;
  const e=$('co-g'), fim=$('co-ar').clientHeight-100; g.y+=dt/g.dur; e.style.top=Math.round(g.y*fim)+'px'; if(g.y>=1) julga(g); }
function julga(g){ const it=g.fila[g.i], pegou=g.pista===g.alvo, ok=pegou===!!it.v, ar=$('co-ar'), m=$('jg-m'); g.fase='fb'; $('co-g').hidden=true;
  if(ok){ g.ac++; g.seq++; g.mseq=Math.max(g.mseq,g.seq); Jg.som('ok'); } else { g.vidas--; g.seq=0; g.err.push(it); Jg.som('no'); ar.classList.add('ruim'); setTimeout(()=>ar.classList.remove('ruim'),600); }
  $('co-pi').src='m-aqua-'+(ok?'feliz':'triste')+'.webp';
  m.textContent=it.v?'Era verdadeira.':'Era falsa. '+it.er; m.className='co-m '+(ok?'ok':'no'); m.hidden=ok&&!!it.v; if(ok){ ar.classList.add('bom'); setTimeout(()=>ar.classList.remove('bom'),600); } hud(g);
  Jg.to(()=>{ if(Jg.g!==g) return; if(g.vidas<=0||g.i+1>=g.fila.length) return fimJogo(g); g.i++; prox(g); },ok&&it.v?1100:3200); }
function fimJogo(g){ cancelAnimationFrame(g.raf); g.off(); const p=g.ac/g.fila.length, xp=g.ac*3+Math.min(10,g.mseq)+(g.vidas>0?10:0), est=g.vidas>0&&p>=.85?3:p>=.6?2:1, rec=Jg.grava(g.s.id,g.ac,false,xp); Jg.g=null;
  Jg.fimTela({titulo:g.vidas>0?'Fim do corredor':'Fim das vidas',est:est,xp:xp,rec:rec,antes:g.antes,de:'cor:'+g.s.id,nota:g.s.nota,reverT:g.err.length?'Para rever':'',stats:[['acertos',g.ac],['erros',g.err.length],['maior combo','x'+g.mseq]],
    rever:g.err.map(x=>'<li><b>'+E(x.t)+'</b><span>'+E(x.v?'Verdadeira ('+x.lei+')':'Falsa. '+x.er)+'</span></li>').join('')});
  if(g.err.length){ try{ g.err.forEach(x=>Jg.cartaoErro('jg_cor_'+x.t.slice(0,60),x.lei+': verdadeiro ou falso? '+x.t,x.v?'Verdadeiro.':'Falso. '+x.er,'')); Store.save(); }catch(e){ console.error(e); } } }
/* toque ou arraste: vai para a pista sob o dedo; capturado na janela para não disparar o deslize lateral */
function liga(g){ const O={capture:true,passive:false}; let d=null;
  const h=e=>{ if(Jg.g!==g){ g.off(); return; } if(!e.target.closest||!e.target.closest('#co-ar')) return; e.stopPropagation(); if(e.cancelable) e.preventDefault(); if(!e.type.startsWith('pointer')||Jg.pz) return;
    if(e.type==='pointerdown') d=e.pointerId; if(e.type==='pointerup'){ d=null; return; } if(d!==e.pointerId) return; const r=$('co-ar').getBoundingClientRect(); g.pista=Math.max(0,Math.min(2,Math.floor((e.clientX-r.left)*3/r.width))); vai(g); };
  const L=['pointerdown','pointermove','pointerup','touchstart','touchmove','touchend']; g.off=()=>L.forEach(t=>window.removeEventListener(t,h,O)); L.forEach(t=>window.addEventListener(t,h,O)); }
window.addEventListener('blur',()=>{ const g=Jg.g; if(g&&g.tipo==='cor') Jg.pausa(); });
})();

/* Escolha certa: tela modelo (pergunta no centro, respostas embaixo, em pé e deitado) */
(function(){ const J='#jogo:has(#jg-tb)', s=document.createElement('style');
s.textContent=`
${J}{display:flex!important;flex-direction:column}
${J} .jx-bg,${J} #jx-st{display:none!important}
${J} #jg-b{flex:1 0 auto;display:flex;flex-direction:column;gap:14px;width:100%;max-width:760px;margin:0 auto;box-sizing:border-box;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}
${J} .jg-hud{background:none;border:0;box-shadow:none;justify-content:center}
${J} .jg-eq{flex:1;display:flex;flex-direction:column;justify-content:center;margin:0}
${J} .jg-eq p{font-size:clamp(19px,3.4vmin,30px);line-height:1.35;text-align:center}
${J} .jg-esc{margin:0}
${J} .jg-oi{min-height:clamp(60px,9vh,96px);font-size:clamp(16px,2.6vmin,22px);width:100%}
${J} .jg-dica:empty{display:none}
${J} .jg-eq p{flex:1;display:flex;align-items:center;justify-content:center;margin:0;font-size:clamp(22px,5vmin,40px)!important}
${J} .jg-tb{flex:none;margin:0}
@media(max-width:500px){${J} .jg-h h2{font-size:17px}}
@media(orientation:landscape){
${J} #jg-b{max-width:1150px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto 1fr auto;column-gap:20px}
${J} .jg-hud,${J} .jg-dica{grid-column:1/-1}
${J} .jg-eq{grid-column:1;grid-row:2;min-height:0}
${J} .jg-esc{grid-column:2;grid-row:2;align-self:center}
}`;
document.head.appendChild(s); })();
