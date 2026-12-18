/* Perfil: avatar no cabeçalho, tela de Perfil e uso do nome (config.nome) nas saudações, mensagens, jogos e estados vazios.
   Camada por cima do app: não troca o app.js. Sem nome preenchido, todos os textos ficam como eram.
   Dados: config.nome e config.avatar ({t:'ini'|'emoji'|'foto', c:'#cor', e:'emoji'}) ficam nos dados e entram no backup.
   A foto (256 px, JPEG) fica à parte, em localStorage 'estudo:avatar-foto': só neste aparelho, não infla o backup nem as cópias diárias.
   Para desligar, tire a linha do perfil.js no index.html. */
(function(){
'use strict';
if(typeof Screens==='undefined'||typeof UI==='undefined'||typeof Store==='undefined'||typeof App==='undefined'||typeof Data==='undefined') return;
const E=s=>UI.esc(s);
const KF='estudo:avatar-foto';
const CORES=['#4A35D0','#0F766E','#BE185D','#B45309','#475569','#15803D'];
const NOMES_COR=['Índigo','Verde-azulado','Rosa','Âmbar','Cinza','Verde'];
const EMOJIS=['🧠','📚','🌿','🦉','🌻','☕','🎧','✨','🦋','🐢','🐱','🌙','🍀','🎯','💜','🌈','🦊','🐝','🪴','🔬','🧩','🕊️','🌊','⭐'];
const PESSOA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>';
const OK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const P={de:null,msg:null};

/* ---------- dados ---------- */
const cfg=()=>Store.data.config;
const nome=()=>String(cfg().nome||'').trim().slice(0,30);
const av=()=>{ const a=cfg().avatar; return a&&typeof a==='object'?a:{t:'ini',c:CORES[0]}; };
const foto=()=>{ try{ const f=localStorage.getItem(KF); return f&&/^data:image\/(jpeg|png|webp);base64,/.test(f)?f:null; }catch(e){ return null; } };
const cor=a=>CORES.indexOf(a&&a.c)>=0?a.c:CORES[0];
const iniciais=n=>{ const w=n.split(/\s+/).filter(Boolean).map(x=>Array.from(x)[0]); return (w.length>1?w[0]+w[w.length-1]:w[0]||'').toUpperCase(); };
const poe=a=>{ Store.setp(['config','avatar'],a,true); };

function avatar(cls){ const a=av(), n=nome(), f=a.t==='foto'?foto():null; let inner, c='pf-av '+cls, st='';
  if(f){ inner='<img src="'+f+'" alt="">'; c+=' pf-foto'; }
  else if(a.t==='emoji'&&a.e){ inner='<span class="pf-em">'+E(a.e)+'</span>'; c+=' pf-emj'; }
  else { st=' style="--c:'+cor(a)+'"'; inner=n?'<span class="pf-ini">'+E(iniciais(n))+'</span>':PESSOA; }
  return '<span class="'+c+'"'+st+' aria-hidden="true">'+inner+'</span>'; }

/* ---------- tela de Perfil ---------- */
const kpi=(v,l,s)=>'<div class="kpi"><b>'+v+'</b><span>'+l+'</span>'+(s?'<small>'+s+'</small>':'')+'</div>';
const chip=(act,arg,label,on)=>'<button type="button" class="chip" data-act="'+act+'" data-arg="'+arg+'" aria-pressed="'+on+'">'+label+'</button>';
function temaAtual(){ let v=null; try{ v=localStorage.getItem(Tema.k); }catch(e){} return v==='noite'||v==='claro'?v:'auto'; }

function tela(){ const a=av(), n=nome(), f=foto(), tipo=a.t==='emoji'?'emoji':(a.t==='foto'?'foto':'ini');
  const dias=Math.max(0,D.diff(D.today(),D.fim())), rs=window.EstudoResumo?window.EstudoResumo():null;
  let h='<section class="card pf-id"><div class="card-b"><div class="pf-idr">'+avatar('pf-lg')+'<div class="pf-idt"><h2>'+(n?E(n):'Seu perfil')+'</h2><p>'+(n?'É assim que você aparece nas saudações e nos jogos.':'Diga como quer ser chamada: o nome aparece nas saudações, nos jogos e nas mensagens.')+'</p></div></div>'+
    '<div class="pf-kp">'+kpi(dias,dias===1?'dia para a prova':'dias para a prova')+kpi(rs?rs.seq:'—','dias seguidos','a sequência pula domingos')+kpi(rs?rs.dias:'—','dias estudados','no total')+'</div></div></section>';
  /* nome e avatar */
  let corpo=UI.field('Como quer ser chamada','<input type="text" id="pf-nome" maxlength="30" autocomplete="off" placeholder="Seu nome ou apelido" data-store="config.nome" value="'+E(cfg().nome||'')+'">')+
    '<p class="sub pf-sub">Avatar</p><div class="chips" role="group" aria-label="Tipo de avatar">'+chip('pf-av','t|ini','Iniciais',tipo==='ini')+chip('pf-av','t|emoji','Emoji',tipo==='emoji')+chip('pf-av','t|foto','Foto',tipo==='foto')+'</div>';
  if(tipo==='ini') corpo+='<p class="sub pf-sub">Cor</p><div class="pf-sws" role="group" aria-label="Cor do avatar">'+CORES.map((c,i)=>'<button type="button" class="pf-sw" style="--c:'+c+'" data-act="pf-av" data-arg="c|'+c+'" aria-label="'+NOMES_COR[i]+'" aria-pressed="'+(cor(a)===c)+'">'+OK+'</button>').join('')+'</div>';
  if(tipo==='emoji') corpo+='<p class="sub pf-sub">Escolha um emoji</p><div class="pf-ems" role="group" aria-label="Emoji do avatar">'+EMOJIS.map(e=>'<button type="button" class="pf-e" data-act="pf-av" data-arg="e|'+e+'" aria-label="Emoji '+e+'" aria-pressed="'+(a.e===e)+'">'+e+'</button>').join('')+'</div>';
  if(tipo==='foto') corpo+='<p class="sub pf-sub">Foto</p><div class="row-btns"><label class="btn btn-secondary pf-up"><input type="file" accept="image/*" id="pf-foto" class="pf-vis">'+(f?'Trocar foto':'Escolher foto')+'</label>'+(f?UI.btn({label:'Remover foto',act:'pf-foto-tira'}):'')+'</div>'+
    '<p class="note">A foto é reduzida para 256 px e fica só neste aparelho: não entra no backup. Sem foto, o avatar mostra as iniciais.</p>';
  if(P.msg) corpo+='<p class="pf-msg '+P.msg.k+'" role="status">'+E(P.msg.t)+'</p>';
  h+=UI.card({id:'pf-nome',title:'Nome e avatar',body:corpo});
  /* prova e aparência */
  const t=temaAtual();
  h+=UI.card({id:'pf-prova',title:'Prova e aparência',body:UI.field('Data da prova','<input type="date" id="pf-prova" data-store="config.dataProva" value="'+E(cfg().dataProva||'')+'">','Muda a contagem de dias em toda a plataforma.')+
    '<p class="sub pf-sub">Tema</p><div class="chips" role="group" aria-label="Tema">'+chip('pf-tema','claro','Claro',t==='claro')+chip('pf-tema','noite','Noite',t==='noite')+chip('pf-tema','auto','Automático',t==='auto')+'</div>'+
    '<p class="note">Automático segue o tema do aparelho.</p>'});
  /* dados e backup: resumo; o conteúdo completo está na sub-aba ao lado */
  const ult=(Store.data.backup||{}).ultimo, dd=ult&&typeof Bib!=='undefined'?Bib.dias():null;
  h+=UI.card({id:'pf-dados',title:'Dados e backup',body:'<p>Último backup: <b>'+(ult?E(ult.split('-').reverse().join('/')):'nunca')+'</b>'+(dd!=null?' <span class="note">('+(dd<=0?'hoje':D.plural(dd,'dia','dias')+' atrás')+')</span>':'')+'</p>'+
    '<p class="sub">Backup, restauração, cópias automáticas, sincronização e configurações.</p>'+UI.btn({label:'Abrir dados e backup',act:'sub',arg:'dados'})});
  return {body:h}; }

/* ---------- Dados e backup: a antiga sub-aba Backup da Biblioteca, com as mesmas peças (Sync, cópias automáticas, desenhos, configurações) ---------- */
function dados(){ const f=Screens.biblioteca&&Screens.biblioteca.backup, r=f?f():{body:''}; let b=String(r.body||'');
  b=b.replace(/<label class="field"><span>Seu nome<\/span>[\s\S]*?<\/label>/,'');
  b=b.replace(/<label class="field"><span>Data da prova<\/span>[\s\S]*?<\/label>/,'<p class="note">Nome, avatar, data da prova e tema ficam no Perfil.</p><div class="row-btns" style="margin:0 0 12px">'+UI.btn({label:'Abrir Perfil',act:'sub',arg:'perfil',cls:'sm'})+'</div>');
  r.body=b; return r; }

/* ---------- foto: reduz para 256 px, avisa se for grande e cuida do limite do armazenamento ---------- */
function msg(k,t){ P.msg=t?{k,t}:null; App.render(true); }
const kb=n=>n>=1048576?(n/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(n/1024))+' KB';
function trataFoto(file){ if(!file) return;
  if(!/^image\//.test(file.type||'')) return msg('err','Esse arquivo não é uma imagem. Escolha uma foto.');
  const grande=file.size>2*1048576, url=URL.createObjectURL(file), img=new Image();
  img.onerror=()=>{ URL.revokeObjectURL(url); msg('err','Não consegui abrir essa imagem. Tente outra foto.'); };
  img.onload=()=>{ URL.revokeObjectURL(url);
    try{ const T=256, w=img.naturalWidth, hh=img.naturalHeight, m=Math.min(w,hh), cv=document.createElement('canvas'); cv.width=cv.height=T;
      const g=cv.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,T,T); g.drawImage(img,(w-m)/2,(hh-m)/2,m,m,0,0,T,T);
      let q=.86, d=cv.toDataURL('image/jpeg',q); while(d.length>90000&&q>.4){ q-=.1; d=cv.toDataURL('image/jpeg',q); }
      try{ localStorage.setItem(KF,d); }catch(e){ return msg('err','Não coube no armazenamento do aparelho. Libere espaço (por exemplo, apague um backup antigo) ou use iniciais ou emoji.'); }
      poe(Object.assign({},av(),{t:'foto'})); Store.save();
      msg(grande?'warn':'ok',grande?'Foto grande ('+kb(file.size)+'). Reduzi para 256 px ('+kb(Math.round(d.length*.75))+') e guardei neste aparelho.':'Foto guardada neste aparelho ('+kb(Math.round(d.length*.75))+').');
    }catch(e){ msg('err','Não consegui preparar essa foto. Tente outra.'); } };
  img.src=url; }

/* ---------- ações ---------- */
const A0=App.act;
App.act=function(a,arg,el){
  if(a==='goto'&&arg==='biblioteca/backup') arg='perfil/dados'; /* atalhos antigos */
  if(a==='goto'&&String(arg).split('/')[0]==='perfil'&&S.tab!=='perfil'){ P.de={tab:S.tab}; P.msg=null; }
  if(a==='perfil'){ if(S.tab!=='perfil') P.de={tab:S.tab}; UI.close(); P.msg=null; S.topo=true; S.tab='perfil'; S.detail.perfil=null; App.render(); return; }
  if(a==='pf-volta'){ const t=P.de&&Data.tabs.some(x=>x.id===P.de.tab&&x.id!=='perfil')?P.de.tab:'hoje'; S.tab=t; App.render(); return; }
  if(a==='pf-av'){ const [k,v]=String(arg).split('|'), at=Object.assign({},av()); if(k==='t') at.t=v; else if(k==='c'){ at.c=v; at.t='ini'; } else if(k==='e'){ at.e=v; at.t='emoji'; } poe(at); P.msg=null; App.render(true); return; }
  if(a==='pf-tema'){ try{ if(arg==='auto') localStorage.removeItem(Tema.k); else localStorage.setItem(Tema.k,arg); }catch(e){} Tema.aplica(); App.render(true); return; }
  if(a==='pf-foto-tira'){ try{ localStorage.removeItem(KF); }catch(e){} poe(Object.assign({},av(),{t:'ini'})); msg('ok','Foto removida.'); return; }
  return A0.call(this,a,arg,el); };
document.addEventListener('change',e=>{ const t=e.target; if(!t||!t.id) return;
  if(t.id==='pf-foto'){ trataFoto(t.files&&t.files[0]); return; }
  if(t.id==='pf-nome'||t.id==='pf-prova') App.render(true); });
document.addEventListener('input',e=>{ const t=e.target; if(!t||t.id!=='pf-nome') return;
  const n=String(t.value||'').trim().slice(0,30), el=document.querySelector('.pf-idt h2'); if(el) el.textContent=n||'Seu perfil';
  document.querySelectorAll('.pf-av:not(.pf-foto):not(.pf-emj)').forEach(x=>{ x.innerHTML=n?'<span class="pf-ini">'+E(iniciais(n))+'</span>':PESSOA; }); });

/* ---------- registro da aba (escondida da barra de abas) ---------- */
Data.tabs.push({id:'perfil',label:'Perfil',subs:[['perfil','Perfil'],['dados','Dados e backup']],help:['Perfil: seu nome, seu avatar, a data da prova e o tema. Dados e backup: copiar e restaurar seus dados, cópias automáticas e sincronização.','O nome aparece nas saudações, nas mensagens de conclusão e nos jogos. Sem nome, os textos ficam como eram.','Toque no avatar, no alto da tela, para voltar aqui quando quiser.']});
Data.icons.perfil='<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>';
S.sub.perfil='perfil'; Screens.perfil={perfil:tela,dados:dados};

/* depois de cada desenho da tela: avatar no cabeçalho; na aba Perfil, botão Voltar e sem item na barra */
function pos(){
  document.querySelectorAll('#nav [data-arg="perfil"]').forEach(b=>b.remove());
  const tb=document.querySelector('.head .topbar');
  if(tb&&!tb.querySelector('.pf-btn')){ const n=nome(), b=document.createElement('button'); b.type='button'; b.className='ibtn pf-btn'; b.dataset.act='perfil';
    b.setAttribute('aria-label',n?'Perfil de '+n:'Perfil'); if(S.tab==='perfil') b.setAttribute('aria-current','page'); b.innerHTML=avatar('pf-sm'); tb.appendChild(b); }
  if(S.tab==='perfil'){ const lg=document.querySelector('.head .logo'); if(lg) lg.outerHTML='<button type="button" class="back" data-act="pf-volta" aria-label="Voltar">'+UI.ic('back')+'Voltar</button>';
    const st=document.querySelector('.head .subtabs'); if(st&&st.children.length<2) st.remove();
    const m=document.querySelector('#nav .mais'); if(m) m.removeAttribute('aria-current'); } }
const R0=App.render; App.render=function(){ const r=R0.apply(this,arguments); try{ pos(); }catch(e){ console.error(e); } return r; };

/* ---------- o nome nos textos ---------- */
const rep=(s,de,para)=>s.split(de).join(para);
Screens.hoje.plano=(function(old){ return function(){ const r=old.apply(this,arguments), n=nome();
  if(n&&r&&typeof r.body==='string'){ const e=E(n); let b=r.body;
    b=rep(b,'<h2 class="mesa-t">Tudo feito por hoje</h2>','<h2 class="mesa-t">Tudo feito por hoje, '+e+'</h2>');
    b=rep(b,'<span>Tudo feito por hoje.</span>','<span>Tudo feito por hoje, '+e+'.</span>');
    b=rep(b,'Bom descanso. Amanhã você retoma.','Bom descanso, '+e+'. Amanhã você retoma.');
    r.body=b; }
  if(n&&r&&typeof r.first==='string') r.first=r.first.replace(/(<div class="hi">)(Bom dia|Boa tarde|Boa noite) · /,(m,a,s)=>a+s+', '+E(n)+' · ');
  return r; }; })(Screens.hoje.plano);

const VAZIO=[['Nenhum flashcard para hoje.','Nenhum flashcard para hoje, @.'],['Nenhum dia pendente.','Nenhum dia pendente, @.'],['Faça o primeiro simulado','@, faça o primeiro simulado'],
  ['Ainda não há questões respondidas.','Ainda não há questões respondidas, @.'],['Nenhuma revisão ainda.','Nenhuma revisão ainda, @.'],['Nenhum registro ainda.','Nenhum registro ainda, @.']];
UI.empty=(function(old){ return function(o){ const n=nome();
  if(n&&o&&typeof o.text==='string'){ for(let i=0;i<VAZIO.length;i++){ const v=VAZIO[i]; if(o.text.indexOf(v[0])===0){ o=Object.assign({},o,{text:v[1].split('@').join(n)+o.text.slice(v[0].length)}); break; } } }
  return old.call(UI,o); }; })(UI.empty);

if(typeof Jg!=='undefined'){
  /* fim de partida: uma linha com o nome logo abaixo do título */
  const F0=Jg.fimTela; Jg.fimTela=function(o){ const r=F0.apply(this,arguments);
    try{ const n=nome(), t=n&&document.querySelector('.jg-fim .jg-ft'); if(t){ const est=(o&&o.est)|0;
      t.insertAdjacentHTML('afterend','<p class="pf-par">'+(est>=3?'Parabéns, '+E(n)+'!':est===2?'Muito bem, '+E(n)+'.':'Quase lá, '+E(n)+'.')+'</p>'); } }catch(e){}
    return r; };
  /* cartão de nível e placar */
  const H0=Jg.hero; Jg.hero=function(){ let h=H0.apply(this,arguments); const n=nome();
    if(n&&typeof h==='string') h=h.replace(/<p>Faltam (\d+) XP para o nível (\d+)\.<\/p>/,(m,x,y)=>'<p>Faltam '+x+' XP para o nível '+y+', '+E(n)+'.</p>');
    return h; };
  if(Screens.jogos&&Screens.jogos.placar) Screens.jogos.placar=(function(old){ return function(){ const r=old.apply(this,arguments), n=nome();
    if(n&&r&&typeof r.body==='string') r.body=rep(r.body,'Nenhuma partida ainda. Jogue','Nenhuma partida ainda, '+E(n)+'. Jogue');
    return r; }; })(Screens.jogos.placar);
}

/* links e estados antigos para Biblioteca › Backup levam ao Perfil › Dados e backup */
if(typeof Pos!=='undefined'&&Pos.ler){ const L0=Pos.ler; Pos.ler=function(){
  try{ const n=JSON.parse(localStorage.getItem('estudo:nav'));
    if(n&&n.t==='biblioteca'&&n.s&&n.s.biblioteca==='backup'){ n.t='perfil'; n.s.perfil='dados'; n.s.biblioteca='fontes'; n.d=n.d||{}; n.d.perfil=null; localStorage.setItem('estudo:nav',JSON.stringify(n)); }
    if(/^#biblioteca\/backup/.test(location.hash)) history.replaceState(null,'','#perfil/dados'); }catch(e){}
  return L0.apply(this,arguments); }; }
window.addEventListener('popstate',()=>{ if(/^#biblioteca\/backup/.test(location.hash)){ S.tab='perfil'; S.sub.perfil='dados'; S.detail.perfil=null; App.render(); } });

window.Perfil={nome,avatar,tela,dados};

/* ---------- estilos ---------- */
const css=document.createElement('style'); css.textContent=
'.pf-av{display:inline-grid;place-items:center;flex:none;border-radius:50%;overflow:hidden;background:var(--c,#4A35D0);color:#fff;font-weight:800;letter-spacing:-.02em;line-height:1;user-select:none}'+
'.pf-av.pf-emj{background:var(--pri-soft)}.pf-av img{width:100%;height:100%;object-fit:cover;display:block}.pf-av>svg{width:58%;height:58%}'+
'.pf-sm{width:36px;height:36px;font-size:14px}.pf-sm .pf-em{font-size:20px}.pf-lg{width:88px;height:88px;font-size:32px}.pf-lg .pf-em{font-size:46px}'+
'.pf-btn .pf-av{box-shadow:0 0 0 1.5px var(--line)}.pf-btn[aria-current=page] .pf-av{box-shadow:0 0 0 2.5px var(--pri)}'+
'.pf-idr{display:flex;align-items:center;gap:18px;padding:12px 0 18px}.pf-idt{min-width:0}.pf-idt h2{font-size:var(--fs-t);font-weight:800;letter-spacing:-.025em;margin:0 0 2px;overflow-wrap:anywhere}.pf-idt p{margin:0;font-size:var(--fs-b);color:var(--txt2d)}'+
'.pf-kp{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}'+
'.pf-id .kpi small{display:block;font-size:var(--fs-s);line-height:1.35;color:var(--txt2d);margin-top:2px}'+
'.pf-sub{margin:16px 0 8px;color:var(--txt2d);font-size:var(--fs-s);font-weight:600}'+
'.pf-sws,.pf-ems{display:flex;flex-wrap:wrap;gap:10px}'+
'.pf-sw{position:relative;width:48px;height:48px;border-radius:50%;border:3px solid transparent;background:var(--c);box-shadow:inset 0 0 0 2px var(--card);color:#fff;display:grid;place-items:center;padding:0;cursor:pointer}'+
'.pf-sw svg{width:20px;height:20px;opacity:0}.pf-sw[aria-pressed=true]{border-color:var(--txt)}.pf-sw[aria-pressed=true] svg{opacity:1}'+
'.pf-e{width:52px;height:52px;border-radius:16px;border:1.5px solid var(--line);background:var(--card);font-size:26px;line-height:1;padding:0;cursor:pointer;display:grid;place-items:center}'+
'.pf-e[aria-pressed=true]{border-color:var(--pri);background:var(--pri-soft);box-shadow:0 0 0 2px var(--pri)}'+
'.pf-up{position:relative;cursor:pointer}.pf-vis{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px}.pf-up:focus-within{outline:3px solid var(--pri);outline-offset:2px}'+
'.pf-msg{margin:12px 0 0;padding:10px 12px;border-radius:12px;background:var(--pri-soft);color:var(--txt);font-size:var(--fs-s);line-height:1.45;border-left:4px solid var(--pri)}.pf-msg.warn{border-left-color:#B45309}.pf-msg.err{border-left-color:#BE185D}'+
'.pf-par{margin:0;color:#E6E2FB;font-size:var(--fs-b);font-weight:600}';
document.head.appendChild(css);
})();
