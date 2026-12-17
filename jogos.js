/* Jogos organizados por disciplina → assunto do edital → tema, com os modos de cada tema lado a lado.
   Só reorganiza a tela: regras, perguntas, recordes, favoritos e históricos continuam os do app.js. */
(function(){
'use strict';
if(typeof Jg==='undefined') return;
const E=s=>UI.esc(s), N=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const TIPOS=['ter','mem','tri','ord','for','cac','des','qso','qua'];
const ROT={ter:'Escolha certa',mem:'Memória',tri:'Triagem',ord:'Ordem certa',for:'Forca',cac:'Caça-palavras',des:'Deslize',qso:'Quem sou eu',qua:'Quadro',duelo:'Duelo'};
/* conjuntos que o app.js não liga a um assunto */
const FIXO={'m-abord':'esp-abordagens','m-psico':'esp-psicopatologia','m-etica':'esp-etica','m-norma':'pol-marcos','m-pol8':'pol-digital','m-pol9':'pol-bioetica',
  't-raps':'esp-saude-mental','t-interna':'esp-saude-mental','t-eca':'esp-eca','t-testes':'esp-psicodiagnostico','t-metodos':'esp-geral','t-sentido':'por-semantica',
  'qs-aut':'esp-psicopatologia','qs-nor':'pol-marcos'};

/* junta os modos do mesmo conteúdo num tema só */
function temas(){ const M=new Map();
  TIPOS.forEach(t=>{ let L=[]; try{ L=Jg.lista(t)||[]; }catch(e){ console.error(e); }
    L.forEach(s=>{ const id=s.id; let key=t+':'+id, nome=s.nome, a='', eixo='', m;
      if(t==='des'&&(m=/^d-e-(\w+)$/.exec(id))){ eixo=m[1]; key='mix:'+eixo; nome='Assuntos misturados'; }
      else if(id==='d-mix'){ nome='Mistura de todos os assuntos'; }
      else if((t==='des'&&s.banco)||(t==='ter'&&s.banco)){ a=id.replace(/^(q-b-|d-)/,''); key='b:'+a; nome='Questões de provas anteriores'; }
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
  if(d) h+='<div class="jx-hero">'+Jg.gi(d.t)+'<div class="jx-ht"><span>Jogo do dia</span><h3>'+E(d.s.nome)+'</h3><p>'+E(ROT[d.t])+' · '+E(d.s.desc)+'</p></div><div class="jx-hb"><button type="button" class="jx-go" data-jg="abrir:'+d.t+':'+d.s.id+'">'+Jg.svg('play')+'Jogar</button><button type="button" class="jx-tr" data-ht="1">Trocar</button></div></div>';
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
'.jx-ht{flex:1 1 160px;min-width:0}.jx-ht span{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;opacity:.75}.jx-ht h3{margin:2px 0;font-size:19px;font-weight:800;line-height:1.2}.jx-ht p{margin:0;font-size:13px;opacity:.82}.jx-hero h3{color:#fff}'+
'.jx-hb{display:flex;gap:8px;width:100%}.jx-hb>*{flex:1}.jx-go,.jx-tr{min-height:46px;border-radius:99px;border:0;font:inherit;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}.jx-go{background:#D4F25A;color:#140D3F}.jx-go svg{width:16px;height:16px}.jx-tr{flex:0 0 96px;background:rgba(255,255,255,.14);color:#fff}'+
'.jx-nums{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 16px}@media(min-width:700px){.jx-nums{grid-template-columns:repeat(4,1fr)}}'+
'.jx-num{display:block;text-align:left;padding:12px 14px;border-radius:18px;border:1.5px solid transparent;background:var(--pri-soft);color:var(--txt);font:inherit}button.jx-num{cursor:pointer}.jx-num[aria-pressed=true]{border-color:var(--pri)}.jx-num b{display:block;font-size:26px;font-weight:800;line-height:1.1}.jx-num span{font-size:13px;color:var(--txt2d)}'+
'.jx-f{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 10px}.jx-f input,.jx-f select{width:100%;min-width:0;min-height:48px}.jx-f input{grid-column:1/-1}@media(min-width:760px){.jx-f{grid-template-columns:2fr 1fr 1fr}.jx-f input{grid-column:auto}}'+
'.jx-sort{width:100%;margin:12px 0 0}.jx-dh{display:flex;align-items:center;gap:8px;margin:22px 4px 10px;font-size:18px;font-weight:800;letter-spacing:-.025em}'+
'.jx-cg{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(158px,1fr))}@media(min-width:760px){.jx-cg{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}}'+
'.jx-c,.jx-t{--k:#5F46E7;min-width:0;background:var(--card);border:1px solid var(--line);border-top:4px solid var(--k);border-radius:20px;color:var(--txt)}.jx-c.pol,.jx-t.pol{--k:#9B7BFF}.jx-c.por,.jx-t.por{--k:#A9C92E}.jx-c.mix,.jx-t.mix{--k:#9C9CB0}'+
'.jx-c{display:flex;flex-direction:column;gap:10px;padding:14px;font:inherit;text-align:left;cursor:pointer;transition:transform .15s}.jx-c:hover{transform:translateY(-2px)}.jx-c:active{transform:scale(.97)}'+
'.jx-ct{display:flex;justify-content:space-between;align-items:flex-start}.jx-ring{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(closest-side,var(--card) 74%,transparent 76%),conic-gradient(var(--k) calc(var(--p)*1%),var(--line) 0)}.jx-ring b{font-size:12px;font-weight:800}'+
'.jx-cn{flex:1;font-size:15px;font-weight:750;line-height:1.25}.jx-ic{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.jx-ic .gi.sm{width:24px;height:24px;border-radius:8px;box-shadow:none}.jx-ic em{font-style:normal;font-size:12px;color:var(--txt2d)}'+
'.jx-top{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:18px 0 12px}.jx-top h3{margin:0;font-size:20px;font-weight:800;flex:1 1 200px}.jx-mat{margin:18px 4px 8px;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--pri)}.jx-n{display:flex;justify-content:space-between;align-items:center;margin:14px 4px 10px;font-weight:700}'+
'.jx-g{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}'+
'.jx-t{display:flex;flex-direction:column;gap:8px;padding:12px}.jx-t>.tag{align-self:flex-start}.jx-th{display:flex;align-items:flex-start;gap:6px}.jx-th h4{flex:1;margin:4px 0 0;font-size:15px;font-weight:750;line-height:1.3}.jx-th h4 small{display:block;font-size:11px;font-weight:700;color:var(--txt2d)}'+
'.jx-ms{display:grid;grid-template-columns:repeat(auto-fit,minmax(68px,1fr));gap:6px;margin-top:auto}'+
'.jx-m{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;padding:8px 2px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--txt);font:inherit;text-align:center;cursor:pointer}'+
'.jx-m:hover,.jx-m.ok{background:var(--pri-soft)}.jx-m:active{transform:scale(.96)}.jx-m .gi.sm{width:36px;height:36px;border-radius:12px}.jx-m>span:last-child{display:grid;min-width:0}'+
'.jx-m b{font-size:12px;font-weight:750;line-height:1.2}.jx-m small{font-size:11px;color:var(--txt2d)}.jx-m i{display:block;font-style:normal;color:#C98200}'+
'.jx-rg{list-style:none;margin:0;padding:0;display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}.jx-r{display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--line);border-radius:16px}.jx-r>div{flex:1;min-width:0}.jx-r .t{font-size:14px;font-weight:700}.jx-r .s{font-size:12px;color:var(--txt2d)}.jx-pts{font-size:13px;white-space:nowrap}'+
'@media(min-width:700px){ol.jtr{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}ol.jtr>.jtc{grid-column:1/-1;margin-left:0}ol.jtr>.jtf{min-width:0;margin:0}ol.jtr::before{display:none}}';
document.head.appendChild(css);
})();
