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
const open=new Set();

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

/* assuntos com revisão vencida ou erro nos últimos 14 dias */
function fracos(){ const hoje=D.iso(D.today()), lim=D.iso(new Date(D.today().getTime()-14*864e5)), R={};
  Object.values(Store.data.revisoes||{}).forEach(r=>{ if(r&&!r.feita&&r.prox&&r.prox<=hoje) R[r.a]='revisão vencida'; });
  Object.values(Store.data.erros||{}).forEach(e=>{ if(e&&e.a&&e.data>=lim&&!R[e.a]) R[e.a]='erros recentes'; });
  return R; }

function estado(T,j,fr){ const est=j.est||{}, fav=j.fav||{};
  T.jog=T.modos.filter(m=>j.rec[m.id]||est[m.id]).length;
  T.fav=T.modos.some(m=>fav[m.t+':'+m.id]);
  T.fraco=T.modos.some(m=>est[m.id]===1)?'pouca estrela':(fr[T.a]||'');
  T.top=T.modos.length>0&&T.modos.every(m=>est[m.id]>=3);
  T.rec=(j.rc||[]).findIndex(x=>T.modos.some(m=>m.t===x.t&&m.id===x.id)); }

function recorde(m,j){ const r=j.rec[m.id]; if(!r) return j.est&&j.est[m.id]?'jogado':'novo';
  return D.plural(r.v,r.menor?'erro':'acerto',r.menor?'erros':'acertos'); }
function botao(m,j,rot){ const e=(j.est||{})[m.id]||0, duelo=m.t==='duelo', sub=duelo?'vencer recorde':recorde(m,j);
  return '<button type="button" class="jx-m'+(e||j.rec[m.id]?' ok':'')+'" data-jg="abrir:'+m.t+':'+m.id+'" aria-label="Jogar '+E(rot||ROT[m.t])+', '+E(sub)+(e?', '+e+' de 3 estrelas':'')+'">'+
    Jg.gi(m.t,'sm')+'<span><b>'+E(rot||ROT[m.t])+'</b><small>'+(e?'<i aria-hidden="true">'+'★'.repeat(e)+'</i> ':'')+E(sub)+'</small></span></button>'; }

function linha(T,j,contexto){ const modos=T.duelo?T.modos:T.modos.slice().sort((a,b)=>TIPOS.indexOf(a.t)-TIPOS.indexOf(b.t));
  const q=N([contexto,T.nome,modos.map(m=>ROT[m.t]).join(' ')].join(' '));
  return '<li class="jx-t" data-q="'+E(q)+'"><div class="jx-th"><h4>'+E(T.nome)+'</h4>'+
    (T.fraco?'<span class="tag warn" title="'+E(T.fraco)+'">Revisar</span>':'')+
    (T.duelo?'':'<button type="button" class="jp-fav'+(T.fav?' on':'')+'" data-hf="'+E(T.key)+'" aria-pressed="'+T.fav+'" aria-label="'+(T.fav?'Tirar dos favoritos':'Favoritar')+': '+E(T.nome)+'">'+Jg.svg(T.fav?'star':'starO')+'</button>')+
    '</div><div class="jx-ms">'+modos.map(m=>botao(m,j)).join('')+'</div></li>'; }

/* temas com nome "Matéria · Tema" ganham um subtítulo por matéria */
function partes(L,j,ctx){ const P=new Map(); L.forEach(T=>{ const m=/^(.+?) · (.+)$/.exec(T.nome), mat=m&&!T.duelo&&m[1]!=='Política de Saúde'?m[1]:'', nome=m&&!T.duelo?m[2]:T.nome;
    if(!P.has(mat)) P.set(mat,[]); P.get(mat).push(Object.assign({},T,{nome,mat})); });
  const chaves=[...P.keys()].sort((a,b)=>(a===''?1:0)-(b===''?1:0));
  return chaves.map(k=>(chaves.length>1?'<li class="jx-mat">'+E(k||'Outros temas')+'</li>':'')+P.get(k).map(T=>linha(T,j,ctx+' '+T.mat)).join('')).join(''); }

function grupo(id,titulo,L,j,contexto,aberto){ const jog=L.filter(T=>T.jog).length, rv=L.some(T=>T.fraco);
  return '<details class="jx-a" data-g="'+id+'"'+(aberto||open.has(id)?' open':'')+'><summary><span class="jx-an"><b>'+E(titulo)+'</b><small>'+D.plural(L.length,'tema','temas')+' · '+jog+' '+(jog===1?'jogado':'jogados')+'</small>'+
    UI.bar(L.length?Math.round(jog*100/L.length):0)+'</span>'+(rv?'<span class="tag warn">Revisar</span>':'')+UI.ic('chev','jx-ch')+'</summary><ul>'+partes(L,j,contexto+' '+titulo)+'</ul></details>'; }

function inicio(){ const j=Jg.est(), fr=fracos();
  let disc=S.sel.jd||'', tipo=S.sel.jtp||'', st=S.sel.jst||'todos';
  let all=temas(); all.forEach(T=>estado(T,j,fr));
  const tot=all.length, jog=all.filter(T=>T.jog).length, top=all.filter(T=>T.top).length, rev=all.filter(T=>T.fraco).length;
  try{ Jg.conq(); }catch(e){}
  let L=all;
  if(tipo==='duelo'){ L=Jg.dueSets().map(s=>{ const b=all.find(T=>T.modos.some(m=>m.t===s.t&&m.id===s.base.id))||{};
      const T={key:'du:'+s.id,nome:s.nome+' · '+ROT[s.t],eixo:b.eixo||'',a:b.a||'',modos:[{t:'duelo',id:s.id}],duelo:true}; estado(T,j,fr); T.jog=((j.duelo||{}).por||{})[s.id]?1:0; T.fraco=b.fraco||''; return T; }); }
  else if(tipo) L=L.map(T=>Object.assign({},T,{modos:T.modos.filter(m=>m.t===tipo)})).filter(T=>T.modos.length).map(T=>{ estado(T,j,fr); return T; });
  if(disc) L=L.filter(T=>T.eixo===disc);
  if(st==='novo') L=L.filter(T=>!T.jog); else if(st==='rev') L=L.filter(T=>T.fraco); else if(st==='fav') L=L.filter(T=>T.fav); else if(st==='rec') L=L.filter(T=>T.rec>=0).sort((a,b)=>a.rec-b.rec);
  const filtrado=!!(tipo||st!=='todos');

  let h=Jg.pDia();
  h+='<section class="jx-res" aria-label="Seu progresso nos jogos"><div class="jx-rt"><b>'+jog+' de '+tot+' temas jogados</b><span>Nível '+Jg.nivel().n+' · '+D.plural(Jg.seq(),'dia seguido','dias seguidos')+'</span></div>'+UI.bar(tot?Math.round(jog*100/tot):0)+
    '<p>'+D.plural(tot-jog,'pendente','pendentes')+' · '+D.plural(rev,'para revisar','para revisar')+' · '+D.plural(top,'completo com 3 estrelas','completos com 3 estrelas')+'</p></section>';

  const tipos=TIPOS.filter(t=>all.some(T=>T.modos.some(m=>m.t===t))).concat('duelo');
  h+='<div class="jx-f"><input type="search" id="jx-q" placeholder="Buscar assunto, tema ou jogo" aria-label="Buscar jogos" autocomplete="off" value="'+E(S.sel.jq||'')+'">'+
    UI.chips('jd',[['','Todas']].concat(['esp','pol','por'].map(k=>[k,Data.eixos[k].curto])),'')+
    '<div class="jx-f2"><select data-sel="jtp" aria-label="Tipo de jogo"><option value="">Todos os jogos</option>'+tipos.map(t=>'<option value="'+t+'"'+(t===tipo?' selected':'')+'>'+ROT[t]+'</option>').join('')+'</select>'+
    '<select data-sel="jst" aria-label="Status">'+[['todos','Todos os status'],['novo','Não jogados'],['rev','Para revisar'],['fav','Favoritos'],['rec','Jogados recentemente']].map(o=>'<option value="'+o[0]+'"'+(o[0]===st?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></div></div>';

  if(tipo==='duelo'&&Jg.dueComRec().length) h+='<button type="button" class="btn btn-primary jx-sort" data-jg="dsort">Sortear um duelo</button>';

  if(st==='rec'){ h+=L.length?'<div class="jx-a jx-flat"><ul>'+L.map(T=>linha(T,j,T.a?findAssunto(T.a).a[1]:'')).join('')+'</ul></div>':''; }
  else{
    ['esp','pol','por'].forEach(k=>{ const Lk=L.filter(T=>T.eixo===k); if(!Lk.length) return; const ex=Data.eixos[k]; let g='';
      ex.assuntos.forEach(a=>{ const La=Lk.filter(T=>T.a===a[0]); if(La.length) g+=grupo(a[0],a[1],La,j,ex.nome+' '+ex.curto,filtrado); });
      const mix=Lk.filter(T=>!T.a); if(mix.length) g+=grupo('mix-'+k,'Revisão misturada da disciplina',mix,j,ex.nome+' '+ex.curto,filtrado);
      h+='<section class="jx-d '+k+'"><h3><i class="dot '+k+'"></i>'+E(ex.nome)+'</h3>'+g+'</section>'; });
    const soltos=L.filter(T=>!T.eixo); if(soltos.length) h+='<section class="jx-d"><h3>Mistos e pessoais</h3>'+grupo('pessoais','Todas as disciplinas e seu conteúdo',soltos,j,'mistos pessoais',filtrado)+'</section>';
  }
  if(!L.length) h+=UI.card({id:'jx-v',title:'Nada por aqui',body:'<p class="sub">Nenhum jogo com esses filtros.</p><button type="button" class="btn btn-secondary" data-hl="1">Limpar filtros</button>'});
  else h+='<p class="note jx-nada" hidden>Nenhum jogo encontrado nessa busca. <button type="button" class="btn btn-secondary sm" data-hl="1">Limpar</button></p>';
  if(!disc&&(!tipo||tipo==='qua')&&st==='todos'&&!(Jg.quaSets()||[]).length)
    h+='<p class="note">O Quebra-cabeça usa os seus quadros. <button type="button" class="btn btn-secondary sm" data-jg="irq">Preencher um quadro</button></p>';
  setTimeout(busca,0);
  return {body:h}; }

function progresso(){ const j=Jg.est(), fr=fracos(), L=temas(); L.forEach(T=>estado(T,j,fr));
  const linhas=[]; L.forEach(T=>T.modos.forEach(m=>{ if(j.rec[m.id]) linhas.push('<li><div class="li">'+Jg.gi(m.t,'sm')+'<div class="grow"><div class="t">'+E(T.nome)+'</div><div class="s">'+ROT[m.t]+(T.a?' · '+E(findAssunto(T.a).a[1]):'')+'</div></div><b class="jx-pts">'+recorde(m,j)+'</b></div></li>'); }));
  return {body:Jg.hero()+Jg.pMetas()+
    UI.card({id:'jx-rec',title:'Recordes',sum:D.plural(j.n,'partida jogada','partidas jogadas'),collapsed:true,body:linhas.length?'<ul class="list">'+linhas.join('')+'</ul>':'<p class="sub">Jogue uma rodada para registrar o primeiro recorde.</p>'})+
    Jg.pConq()+Jg.duePlacar()+Jg.dominio()}; }

/* busca ao digitar, sem redesenhar a tela (o teclado não fecha) */
function busca(){ const i=document.getElementById('jx-q'); if(!i) return; const termos=N(i.value).split(/\s+/).filter(Boolean), M=document.getElementById('main'); let n=0;
  M.querySelectorAll('.jx-t').forEach(li=>{ const ok=termos.every(t=>li.dataset.q.indexOf(t)>=0); li.hidden=!ok; if(ok) n++; });
  M.querySelectorAll('.jx-a').forEach(a=>{ const v=!!a.querySelector('.jx-t:not([hidden])'); a.hidden=!v; if(a.tagName==='DETAILS'){ if(termos.length){ if(v&&!a.open){ a.dataset.auto='1'; a.open=true; } } else if(a.dataset.auto){ delete a.dataset.auto; a.open=false; } } });
  M.querySelectorAll('.jx-mat').forEach(h=>{ let v=false; for(let x=h.nextElementSibling;x&&x.classList.contains('jx-t');x=x.nextElementSibling) if(!x.hidden){ v=true; break; } h.hidden=!v; });
  M.querySelectorAll('.jx-d').forEach(d=>{ d.hidden=!d.querySelector('.jx-a:not([hidden])'); });
  const z=M.querySelector('.jx-nada'); if(z) z.hidden=!!n; }
document.addEventListener('input',e=>{ if(e.target.id==='jx-q'){ S.sel.jq=e.target.value; busca(); } });
document.addEventListener('toggle',e=>{ const d=e.target; if(!d.classList||!d.classList.contains('jx-a')||d.dataset.auto||S.sel.jq||S.sel.jtp||(S.sel.jst&&S.sel.jst!=='todos')) return; if(d.open) open.add(d.dataset.g); else open.delete(d.dataset.g); },true);
document.addEventListener('click',e=>{ const f=e.target.closest('[data-hf]'), l=e.target.closest('[data-hl]');
  if(f){ const T=temas().find(x=>x.key===f.dataset.hf); if(!T) return; const j=Jg.est(), fav=j.fav=j.fav||{}, ks=T.modos.map(m=>m.t+':'+m.id);
    if(ks.some(k=>fav[k])) ks.forEach(k=>delete fav[k]); else fav[ks[0]]=1; Store.save(); App.render(true); }
  if(l){ ['jq','jd','jtp','jst'].forEach(k=>delete S.sel[k]); App.render(true); } });

Screens.jogos.inicio=inicio; Screens.jogos.placar=progresso;
const tab=Data.tabs.find(t=>t.id==='jogos');
if(tab){ const p=tab.subs.find(s=>s[0]==='placar'); if(p) p[1]='Progresso';
  tab.help=['Jogos curtos, organizados por disciplina, assunto e tema.','Abra um assunto e toque no tipo de jogo para começar. Busca e filtros ajudam a achar; a estrela guarda um tema nos favoritos.','Metas, recordes e conquistas ficam em Progresso. A Trilha sugere uma sequência.']; }

const css=document.createElement('style'); css.textContent=
'.jx-res,.jx-a{background:var(--card);border:1px solid var(--line);border-radius:20px}'+
'.jx-res{padding:16px;margin:0 0 16px}.jx-res p{margin:8px 0 0;font-size:13px;color:var(--txt2d)}.jx-rt{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;margin-bottom:10px}.jx-rt b{font-size:17px;font-weight:800}.jx-rt span{font-size:13px;color:var(--txt2d)}'+
'.jx-f{display:grid;gap:10px;margin:0 0 8px}.jx-f input,.jx-f select{width:100%;min-width:0;min-height:48px}.jx-f2{display:grid;grid-template-columns:1fr 1fr;gap:10px}'+
'.jx-sort{width:100%;margin:8px 0}'+
'.jx-d>h3{display:flex;align-items:center;gap:8px;margin:22px 4px 10px;font-size:18px;font-weight:800;letter-spacing:-.025em}'+
'.jx-a{margin:0 0 10px;overflow:hidden}.jx-a>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:12px;padding:14px 16px;min-height:64px}.jx-a>summary::-webkit-details-marker{display:none}'+
'.jx-an{flex:1;min-width:0;display:grid;gap:3px}.jx-an b{font-size:16px;font-weight:750;line-height:1.25}.jx-an small{font-size:13px;color:var(--txt2d)}.jx-an .bar{height:5px;max-width:220px}'+
'.jx-ch{flex:none;width:20px;height:20px;transition:transform .2s}.jx-a[open] .jx-ch{transform:rotate(180deg)}'+
'.jx-a ul{list-style:none;margin:0;padding:0 16px 6px}.jx-flat ul{padding-top:2px}'+
'.jx-t{border-top:1px solid var(--line);padding:10px 0 12px}.jx-flat .jx-t:first-child{border-top:0}'+
'.jx-th{display:flex;align-items:center;gap:8px;min-height:44px}.jx-th h4{flex:1;margin:0;font-size:15px;font-weight:700;line-height:1.3}'+
'.jx-ms{display:grid;grid-template-columns:repeat(auto-fill,minmax(146px,1fr));gap:8px}'+
'.jx-m{display:flex;align-items:center;gap:8px;min-width:0;min-height:58px;padding:7px 8px;border-radius:16px;border:1px solid var(--line);background:var(--card);color:var(--txt);font:inherit;text-align:left;cursor:pointer}'+
'.jx-m:hover,.jx-m.ok{background:var(--pri-soft)}.jx-m:active{transform:scale(.97)}.jx-m .gi.sm{width:34px;height:34px;border-radius:11px}.jx-m>span:last-child{display:grid;min-width:0}'+
'.jx-m b{font-size:13px;font-weight:750;line-height:1.2}.jx-m small{font-size:12px;color:var(--txt2d)}.jx-m i{font-style:normal;color:#C98200}'+
'.jx-mat{list-style:none;padding:14px 0 6px;border-top:1px solid var(--line);font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--pri)}.jx-mat[hidden]{display:none}'+
'.jx-pts{font-size:14px;white-space:nowrap}.jx-a[hidden],.jx-t[hidden],.jx-d[hidden]{display:none}';
document.head.appendChild(css);
})();
