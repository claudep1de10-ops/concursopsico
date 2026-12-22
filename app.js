"use strict";
/* Chaves de armazenamento (não renomear: os dados salvos dependem delas)
   estudo:v1              salvamento principal
   estudo:v1:ilegivel     cópia de um salvamento que não pôde ser lido
   estudo:v1:snap         até 3 cópias automáticas
   estudo:v1:desenho:<id> desenhos
   estudo:nav             última tela aberta
   estudo:sync            sessão da nuvem
   estudo:tema            claro ou noite
   estudo:tm / tmpos      cronômetro em andamento / posição na tela
   Cache do navegador: estudo-banco. Supabase: estudo_estado, estudo_desenhos. */

/* =========================================================
   MÓDULO Store — salvamento seguro (localStorage, chave única)
   ========================================================= */
const Store = {
  KEY:'estudo:v1', VERSAO:1, ok:true, data:null, aviso:'', lastSave:0, _t:null,
  /* objeto base: todas as chaves do modelo de dados (seção 5 do pedido), vazias */
  blank(){ return {versao:1, config:{nome:'',dataProva:'2027-02-21',sons:true,tourVisto:false,dataTeste:''}, retificacao:{conferida:false,data:'',obs:''},
    dias:{},semanas:{},dominio:{},etapas:{},revisoes:{},fichas:{},quadros:{},erros:{},flashcards:{},questoes:{},simulados:{},anotacoes:{},checklists:{},links:{},abertos:{},meus:{},backup:{ultimo:''},jogos:{xp:0,n:0,dias:{},rec:{}},auto:{log:[]}}; },
  /* migração: cada passo leva a versão N para N+1. Hoje só existe a versão 1. */
  MIG:{ 0:function(d){ return d; } },
  migrate(d){ const b=this.blank(); if(!d||typeof d!=='object'||Array.isArray(d)) return b;
    for(const k in b){ const bv=b[k], dv=d[k];
      if(dv==null||typeof dv!==typeof bv||Array.isArray(dv)!==Array.isArray(bv)) d[k]=bv;
      else if(k==='config'||k==='retificacao'||k==='backup'){ for(const j in bv) if(!(j in dv)) dv[j]=bv[j]; } }
    let v=Number.isInteger(d.versao)?d.versao:0;
    while(v<this.VERSAO){ if(this.MIG[v]) d=this.MIG[v](d)||d; v++; }
    if(!(d.versao>this.VERSAO)) d.versao=this.VERSAO;
    return d; },
  /* leitura segura: se o armazenamento falhar ou o texto salvo estiver ilegível, a plataforma continua com dados vazios */
  load(){ let raw=null, d=null;
    try{ raw=localStorage.getItem(this.KEY); this.ok=true; }catch(e){ this.ok=false; }
    if(raw){ try{ d=JSON.parse(raw); }catch(e){ try{ localStorage.setItem(this.KEY+':ilegivel',raw); }catch(_){}
      this.aviso='Os dados salvos estavam ilegíveis. Guardei uma cópia e comecei do zero.'; } }
    this.data=this.migrate(d); },
  /* gravação: tudo em try/catch; se falhar, a faixa amarela aparece */
  /* texto a gravar/enviar: questões fixas guardam só o que difere do banco (histórico e edições); o enunciado vem de banco-questoes.js na abertura */
  ser(){ try{ const d=this.data, B=window.BANCO_QUESTOES; if(!d||!d.questoes||!B||!Array.isArray(B.questoes)) return JSON.stringify(d);
      const X=(window.CONTEUDO_EXTRA&&window.CONTEUDO_EXTRA.just)||{}, bk={}, qs={}; B.questoes.forEach(b=>{ bk[b.id]=b; });
      for(const id in d.questoes){ const q=d.questoes[id], b=bk[id]; if(!q||!q.fixa||!b){ qs[id]=q; continue; }
        const base=Object.assign({},b,{fixa:true}); delete base.id; if(!b.j&&X[id]){ base.j=X[id]; base.jx=X[id]; }
        const m={}; for(const k in q){ if(k==='hist'){ if(q.hist&&q.hist.length) m.hist=q.hist; } else if(JSON.stringify(q[k])!==JSON.stringify(base[k])) m[k]=q[k]; }
        if(Object.keys(m).length) qs[id]=m; }
      return JSON.stringify(Object.assign({},d,{questoes:qs})); }catch(e){ return JSON.stringify(this.data); } },
  write(){ try{ localStorage.setItem(this.KEY,this.ser()); this.ok=true; this.lastSave=Date.now(); }catch(e){ this.ok=false; } UI.banner(); if(typeof Sync!=='undefined') Sync.agenda(); },
  save(){ clearTimeout(this._t); this._t=setTimeout(()=>{ this._t=null; this.write(); },300); },
  /* N12: progresso do Treino de Lei (estudo:leis, guardado por leis.js) acompanha backup, cópias diárias e nuvem */
  leisGet(){ try{ const o=JSON.parse(localStorage.getItem('estudo:leis')||'null'); return o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length?o:null; }catch(e){ return null; } },
  leisPoe(L){ try{ if(L&&typeof L==='object'&&!Array.isArray(L)) localStorage.setItem('estudo:leis',JSON.stringify(L)); }catch(e){} },
  serX(){ const j=this.ser(), L=this.leisGet(); if(!L) return j; try{ const o=JSON.parse(j); o.leis=L; return JSON.stringify(o); }catch(e){ return j; } },
  flush(){ if(this._t){ clearTimeout(this._t); this._t=null; this.write(); } },
  /* leitura e gravação por caminho, por exemplo ['semanas','2','dias','3'] */
  getp(p){ let o=this.data; for(const k of p){ if(o==null||typeof o!=='object') return undefined; o=o[k]; } return o; },
  setp(p,v,keep){ let o=this.data; for(let i=0;i<p.length-1;i++){ const k=p[i]; if(o[k]==null||typeof o[k]!=='object') o[k]={}; o=o[k]; }
    const last=p[p.length-1]; if(!keep&&(v===false||v===''||v==null)) delete o[last]; else o[last]=v; this.save(); },
  /* onde cada marca da tela mora dentro dos dados (null = fica só na tela) */
  route(id){ let m;
    if((m=/^blk(\d+)$/.exec(id))) return ['dias',D.iso(D.today()),'blocos',m[1]];
    if((m=/^d(\d+)-(\d+)$/.exec(id))) return ['semanas',m[1],'dias',m[2]];
    if((m=/^ent(\d+)$/.exec(id))) return ['semanas',m[1],'entrega'];
    if((m=/^pz-(.+)$/.exec(id))) return ['checklists','prazos',m[1]];
    if(id==='inscricao-paga') return ['checklists','prazos','inscricao-paga'];
    if((m=/^ck:([^:]+):(\d+)$/.exec(id))) return ['checklists',m[1],m[2]];
    if((m=/^et:(.+):(\d+)$/.exec(id))) return ['etapas',m[1],m[2],'ok'];
    if(id==='sons') return ['config','sons'];
    return null; },
  /* nota de domínio: quatro notas (0 a 3) e a data da última mudança */
  setDom(){ /* as notas de domínio são calculadas pelo app (Auto.dom); não há mais gravação manual */ }
};

/* =========================================================
   MÓDULO UI — peças reutilizáveis (botões, cartões, painéis)
   ========================================================= */
const UI = {
  esc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); },
  ic(n,cls){ return '<svg class="i '+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true">'+Data.icons[n]+'</svg>'; },
  /* botão: estilo primary | secondary | danger */
  btn(o){ if(/^Fechar( modo foco)?$/.test(o.label)) return '<button type="button" class="btn btn-secondary" data-act="'+o.act+'" aria-label="'+o.label+'" style="width:48px;min-width:48px;flex:none;margin-left:auto;padding:0;font-size:var(--fs-b);line-height:1">×</button>';
    const a=o.act?' data-act="'+o.act+'"'+(o.arg!=null?' data-arg="'+UI.esc(o.arg)+'"':''):'';
    return '<button type="button" class="btn btn-'+(o.style||'secondary')+(o.cls?' '+o.cls:'')+'"'+a+(o.disabled?' disabled':'')+'>'+(o.icon?UI.ic(o.icon):'')+UI.esc(o.label)+'</button>'; },
  /* cartão com cabeçalho (título à esquerda, ação à direita) e conteúdo recolhível */
  card(o){ const col=S.collapsed[o.id]!=null?S.collapsed[o.id]:!!o.collapsed;
    return '<section class="card'+(o.accent?' accent-'+o.accent:'')+(col?' collapsed':'')+'" data-card="'+o.id+'"><div class="card-h">'+
      '<button type="button" class="card-t" data-act="fold" data-arg="'+o.id+'" aria-expanded="'+(!col)+'"><h2>'+UI.esc(o.title)+'</h2>'+UI.ic('chev','chev')+'</button>'+(o.action||'')+
      '</div>'+(o.sum?'<p class="card-sum">'+UI.esc(o.sum)+'</p>':'')+'<div class="card-b">'+o.body+'</div></section>'; },
  /* estado vazio: frase útil + botão de ação */
  empty(o){ return '<div class="empty"><div class="em" aria-hidden="true">'+UI.ic(o.em||'notes')+'</div><p>'+UI.esc(o.text)+'</p>'+(o.label?UI.btn({label:o.label,act:o.act||'soon',arg:o.arg,style:'secondary',icon:o.icon}):'')+'</div>'; },
  tag(cls,txt){ return '<span class="tag '+cls+'">'+UI.esc(txt)+'</span>'; },
  eixoTag(k){ return '<span class="tag '+k+'"><i class="dot '+k+'"></i>'+UI.esc(Data.eixos[k].curto)+'</span>'; },
  chips(g,items,def){ const cur=S.sel[g]!=null?S.sel[g]:def; return '<div class="chips" role="group">'+items.map(([v,l])=>'<button type="button" class="chip" data-act="chip" data-g="'+g+'" data-v="'+v+'" aria-pressed="'+(cur===v)+'">'+UI.esc(l)+'</button>').join('')+'</div>'; },
  field(label,html,hint){ return '<label class="field"><span>'+UI.esc(label)+(hint?'<small class="hint">'+UI.esc(hint)+'</small>':'')+'</span>'+html+'</label>'; },
  ta(ph,path){ const v=path?Store.getp(path.split('.')):''; return '<textarea'+(path?' data-store="'+UI.esc(path)+'"':'')+' placeholder="'+UI.esc(ph||'')+'">'+UI.esc(v||'')+'</textarea>'; },
  ck(id,label,sub){ return '<label class="ck"><input type="checkbox" data-chk="'+id+'"'+(S.checks[id]?' checked':'')+'><span>'+label+(sub?'<br><span class="sub">'+sub+'</span>':'')+'</span></label>'; },
  cbx(id,aria,on){ return '<label class="cbx"><input type="checkbox" data-chk="'+id+'" aria-label="'+UI.esc(aria)+'"'+(on?' checked':'')+'></label>'; },
  bar(p,cls){ cls=cls||(p>=100?'done':''); return '<div class="bar '+cls+'" role="progressbar" aria-valuenow="'+p+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+p+'%"></i></div>'; },
  /* faixa amarela de armazenamento */
  banner(){ const m=!Store.ok?'Não estou conseguindo salvar neste navegador. O que você marcar vale só até fechar a página.':Store.aviso;
    document.getElementById('sbanner').innerHTML=m?'<div class="save-warn" role="alert">'+UI.esc(m)+'</div>':''; },
  toast(msg){ const t=document.getElementById('toast'); t.innerHTML='<div class="toast">'+UI.esc(msg)+'</div>'; clearTimeout(UI._tt); UI._tt=setTimeout(()=>{t.innerHTML='';},2000); },
  /* painel inferior (bottom sheet) */
  sheet(o){ const L=document.getElementById('layer'); L.innerHTML='<div class="ov" data-act="close-ov"><div class="sheet" role="dialog" aria-modal="true" aria-label="'+UI.esc(o.title)+'"><div class="grab"></div><h2>'+UI.esc(o.title)+'</h2>'+o.body+'</div></div>';
    const f=L.querySelector('textarea,input,select,.btn'), sh=L.querySelector('.sheet'); if(!UI._op||!document.contains(UI._op)) UI._op=document.activeElement; sh.tabIndex=-1; if(f&&o.focus) f.focus(); else sh.focus({preventScroll:true});
    if(!UI._h){ try{ history.pushState(null,'',location.href); UI._h=true; Pos.n=(Pos.n||0)+1; UI._hn=Pos.n; }catch(e){} } },
  close(){ const L=document.getElementById('layer'), op=UI._op; UI._op=null; const ficha=!!L.querySelector('.fch-g,[data-rr]'); L.innerHTML=''; if(ficha) App.render(true);
    if(UI._h){ UI._h=false; setTimeout(()=>{ if(Pos.n===UI._hn){ UI._ign=true; history.back(); } },0); } if(op&&op!==document.body&&document.contains(op)){ try{ op.focus({preventScroll:true}); }catch(e){} } },
  confirm(o){ UI.sheet({title:o.title,body:'<p>'+UI.esc(o.text)+'</p><div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:o.ok,style:o.danger?'danger solid':'primary',act:'confirmed',arg:o.done})+'</div>'}); }
};

/* =========================================================
   Estado de tela (aba, filtros, detalhe aberto: só memória).
   As marcações com lugar no modelo de dados passam pelo Store (ver S.checks e S.sel abaixo).
   ========================================================= */
const S = { tab:'hoje', sub:{}, detail:{}, dsub:{}, checks:{}, collapsed:{}, sel:{}, scroll:{}, tour:0 };
Data.tabs.forEach(t=>{ S.sub[t.id]=t.subs[0][0]; });
S.dsub.edital='visao';
/* S.checks e S.sel: o que tem lugar no modelo de dados é lido e gravado no Store (e fica salvo ao recarregar);
   o resto (filtros, escolhas de tela) fica só na memória, como antes. */
S.checks=new Proxy({},{
  get(t,id){ if(typeof id!=='string') return t[id]; const p=Store.route(id); if(!p) return t[id]; const v=Store.getp(p); return p[0]==='config'?(v!==false):!!v; },
  set(t,id,v){ const p=Store.route(id); if(!p){ t[id]=v; return true; } const cfg=p[0]==='config'; Store.setp(p,cfg?!!v:(v?true:false),cfg); return true; }
});
S.sel=new Proxy({},{
  get(t,k){ const m=typeof k==='string'&&/^dom:(.+):(\d)$/.exec(k); if(!m) return t[k]; const n=Store.getp(['dominio',m[1],'notas']); return n&&n[m[2]]!=null?n[m[2]]:undefined; },
  set(t,k,v){ const m=typeof k==='string'&&/^dom:(.+):(\d)$/.exec(k); if(!m){ t[k]=v; return true; } Store.setDom(m[1],+m[2],v); return true; }
});

/* =========================================================
   Datas (contagem regressiva, semana, disciplina do dia)
   ========================================================= */
const D = {
  real(){ const n=new Date(); return new Date(n.getFullYear(),n.getMonth(),n.getDate()); },
  /* hoje = data de teste (se houver, em Configurações) ou a data real do aparelho */
  today(){ const c=Store.data&&Store.data.config, t=c&&D.parse(c.dataTeste); return t?D.mk(t):D.real(); },
  mk(a){ return new Date(a[0],a[1]-1,a[2]); },
  fim(){ return D.mk(D.parse(Store.data.config.dataProva)||[2027,2,21]); },
  iso(t){ return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'); },
  parse(s){ const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||''); return m?[+m[1],+m[2],+m[3]]:null; },
  diff(a,b){ return Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/864e5); },
  plural(n,s,p){ return n+' '+(Math.abs(n)===1?s:p); },
  semanaTxt(t){ const dd=D.diff(D.mk([2026,12,14]),t); if(dd<0) return 'O plano começa em '+D.plural(-dd,'dia','dias'); if(D.diff(t,D.fim())<0) return 'Plano concluído'; return 'Semana '+(Math.floor(dd/7)+1)+' de 10'; },
  /* semana do plano: 0 = antes de 14/12; 1 a 10; 11 = depois de 20/02 */
  semanaN(t){ const dd=D.diff(D.mk([2026,12,14]),t); if(dd<0) return 0; if(D.diff(t,D.fim())<0) return 11; return Math.floor(dd/7)+1; },
  feriado(t){ const i=D.iso(t), f=Data.datas.feriados.find(x=>x[0]===i); return f?f[1]:''; },
  /* horas = soma dos blocos marcados no dia (em minutos) */
  horasDia(i){ const b=((Store.data.dias||{})[i]||{}).blocos||{}; let m=0; Data.blocos.forEach((x,k)=>{ if(b[k]) m+=x[1]; }); return m; },
  semanaDias(t){ const a=new Date(t.getFullYear(),t.getMonth(),t.getDate()-((t.getDay()+6)%7)); return [0,1,2,3,4,5].map(k=>new Date(a.getFullYear(),a.getMonth(),a.getDate()+k)); },
  horasSemana(t){ return D.semanaDias(t).reduce((a,d)=>a+D.horasDia(D.iso(d)),0); },
  /* sequência: dias seguidos com algum bloco feito; domingo não quebra a sequência */
  sequencia(t){ let n=0; const d=new Date(t.getFullYear(),t.getMonth(),t.getDate()); if(d.getDay()!==0&&D.horasDia(D.iso(d))===0) d.setDate(d.getDate()-1);
    for(let k=0;k<400;k++){ if(d.getDay()===0){ d.setDate(d.getDate()-1); continue; } if(D.horasDia(D.iso(d))>0){ n++; d.setDate(d.getDate()-1); } else break; } return n; },
  hh(m){ return (m/60).toFixed(1).replace('.',',').replace(',0',''); },
  /* o que estudar hoje: texto do roteiro do guia, por trilha */
  tema(t){ const n=D.semanaN(t), w=Data.roteiro.semanas[n-1], i=D.iso(t), dw=t.getDay(), dt=Data.datas; let rot='', itens=[];
    if(!w) return {rot:'',itens:[]};
    if(i===dt.diagnostico) rot='Simulado diagnóstico'; else if(dt.mini.includes(i)) rot='Mini-simulado'; else if(dt.completos.includes(i)) rot='Simulado completo'; else if(i===dt.revisaoLeve) rot='Revisão leve (até 2 horas) e descanso';
    const esp=w.esp||[], pol=w.pol||[], por=w.por||[], add=(k,a)=>a.forEach(x=>itens.push([k,x]));
    if(dw===1||dw===3||dw===5){ if(n===1&&dw===1) add('esp',esp.slice(0,1)); else add('esp',n===1?esp.slice(1):esp); }
    else if(dw===2) add('por',por); else if(dw===4) add('pol',pol); else if(dw===6){ add('pol',pol); add('por',por); }
    if(rot==='Mini-simulado'||i===dt.revisaoLeve) itens=[];
    return {rot,itens}; },
  /* roteiro: data de cada dia (i = 0 segunda ... 5 sábado), progresso, pendências */
  diaSem(n,i){ const b=D.mk([2026,12,14]); return new Date(b.getFullYear(),b.getMonth(),b.getDate()+(n-1)*7+i); },
  dm(t){ return String(t.getDate()).padStart(2,'0')+'/'+String(t.getMonth()+1).padStart(2,'0'); },
  semAtual(){ const n=D.semanaN(D.today()); return n<1?1:n>10?10:n; },
  progSem(n){ const d=(Store.data.semanas[n]||{}).dias||{}; let k=0; for(let i=0;i<6;i++) if(d[i]) k++; return k; },
  pendentes(){ const r=[]; for(let n=1;n<=10;n++){ const p=((Store.data.semanas[n]||{}).pend)||{}; for(let i=0;i<6;i++) if(p[i]) r.push({n,i,m:p[i].motivo||'',t:D.diaSem(n,i)}); } return r; },
  disciplina(t){ return ['Descanso (domingo)','Conhecimentos Específicos','Língua Portuguesa','Conhecimentos Específicos','Política de Saúde','Conhecimentos Específicos','Português e Política de Saúde'][t.getDay()]; }
};

/* =========================================================
   TELAS — cada uma devolve {body, primary|fab, dseg}
   ========================================================= */
/* =========================================================
   MÓDULO Rev — revisões espaçadas (D+1, D+7, D+30)
   Cada revisão é um item em Store.data.revisoes:
   chave = assunto|data-base|tipo  ->  {a, base, tag, prox, feita, hist}
   Regra do guia: D+30 só para conteúdos das semanas 1 a 5.
   ========================================================= */
const Rev = {
  nome:{D1:'D+1',D7:'D+7',D30:'D+30'},
  dias:{D1:1,D7:7,D30:30},
  semana(id){ const w=Data.semAssunto[id]||[]; return w.length?Math.max.apply(null,w):0; },
  temD30(id){ const n=Rev.semana(id); return n>=1&&n<=5; },
  tipos(id){ return Rev.temD30(id)?['D1','D7','D30']:['D1','D7']; },
  mais(t,n){ return D.iso(new Date(t.getFullYear(),t.getMonth(),t.getDate()+n)); },
  dm(iso){ const a=D.parse(iso); return a?D.dm(D.mk(a)):''; },
  /* marcar estudado hoje: cria as revisões que ainda não existem */
  marcar(id){ const t=D.today(), base=D.iso(t); let novos=0;
    Rev.tipos(id).forEach(tag=>{ const k=id+'|'+base+'|'+tag; if(Store.getp(['revisoes',k])) return;
      Store.setp(['revisoes',k],{a:id,base:base,tag:tag,prox:Rev.mais(t,Rev.dias[tag]),feita:'',hist:[]},true); novos++; });
    return {novos}; },
  hojeOk(id){ const base=D.iso(D.today()), r=Store.data.revisoes||{}; for(const k in r) if(r[k]&&r[k].a===id&&r[k].base===base) return true; return false; },
  desfazer(id){ const base=D.iso(D.today()), r=Store.data.revisoes; let n=0;
    for(const k in r){ if(r[k]&&r[k].a===id&&r[k].base===base&&!(r[k].hist&&r[k].hist.length)){ delete r[k]; n++; } }
    Store.save(); return n; },
  doAssunto(id){ const r=Store.data.revisoes||{}, o=[]; for(const k in r) if(r[k]&&r[k].a===id) o.push(r[k]);
    o.sort((a,b)=>a.prox<b.prox?-1:a.prox>b.prox?1:(a.tag<b.tag?-1:1)); return o; },
  vencidas(t){ const i=D.iso(t||D.today()), r=Store.data.revisoes||{}, o=[];
    for(const k in r){ const x=r[k]; if(x&&!x.feita&&x.prox&&x.prox<=i) o.push(x); }
    o.sort((a,b)=>a.prox<b.prox?-1:a.prox>b.prox?1:0); return o; },
  /* quanto falta (ou quanto atrasou) */
  quando(x){ const n=D.diff(D.mk(D.parse(x.prox)),D.today()); return n>0?'venceu há '+D.plural(n,'dia','dias'):n===0?'vence hoje':'em '+D.plural(-n,'dia','dias'); },
  depois:{D1:'1 dia depois',D7:'1 semana depois',D30:'1 mês depois'},
  /* erros que originaram esta revisão (para refazer a questão errada) */
  erros(x){ const r=Store.data.erros||{}, k=x.a+'|'+x.base+'|'+x.tag, o=[]; for(const id in r){ const e=r[id]; if(e&&typeof e==='object'&&Array.isArray(e.rv)&&e.rv.indexOf(k)>=0) o.push(Object.assign({},e,{id:id})); } return o; },
  li(x){ const f=findAssunto(x.a); if(!f) return ''; const late=D.diff(D.mk(D.parse(x.prox)),D.today())>0, er=x.ori==='erro', n=er?Rev.erros(x).length:0;
    const por=er?(n?'Você errou '+D.plural(n,'questão','questões')+' em '+Rev.dm(x.base):'Erro registrado em '+Rev.dm(x.base)):('Estudado em '+Rev.dm(x.base));
    return '<li><button type="button" class="li" data-act="rev-abrir" data-arg="'+UI.esc(x.a+'|'+x.base+'|'+x.tag)+'"><div class="grow"><div class="t">'+UI.esc(f.a[1])+'</div><div class="s">'+UI.eixoTag(f.eixo)+' '+UI.tag(late?'warn':'rev',Rev.depois[x.tag])+' '+por+' · '+Rev.quando(x)+'</div></div>'+UI.ic('go','go')+'</button></li>'; },
  cardBody(modo){ const v=Rev.vencidas(); if(!v.length) return UI.empty(modo==='fila'?{em:'leaf',text:'Nenhuma revisão para hoje. Ao marcar um assunto como estudado, as revisões chegam aqui na data certa.',label:'Ir ao Edital',act:'goto',arg:'edital/esp'}:{em:'leaf',text:'Nenhuma revisão para hoje. Ao marcar um assunto como estudado, as revisões chegam aqui na data certa.'});
    const er=v.filter(x=>x.ori==='erro'), es=v.filter(x=>x.ori!=='erro');
    const grupo=(t,s,l)=>l.length?'<h3 class="sec-h" style="font-size:var(--fs-b);margin:16px 0 2px">'+t+'</h3><p class="sub" style="margin:0 0 6px">'+s+'</p><ul class="list">'+l.map(Rev.li).join('')+'</ul>':'';
    return '<p class="sub">'+D.plural(v.length,'revisão para hoje','revisões para hoje')+'. Rever o que você errou ou estudou depois de 1 dia, 1 semana e 1 mês é o que fixa. Cada item é um cartão: responda de cabeça, vire e diga como foi.</p>'+
      (modo==='aba'?'':'<div class="row-btns">'+UI.btn({label:'Começar as revisões',style:'primary',icon:'refresh',act:'goto',arg:'revisar/fila'})+'</div>')+
      grupo('Questões que você errou','Refaça a questão sem olhar. Hoje confere se fixou.',er)+
      grupo('Assuntos que você estudou','Lembre do assunto sem consultar. Hoje confere se ficou.',es)+
      '<p class="note" style="margin-top:12px">Tocar num item abre só aquele cartão.</p>'; },
  /* assuntos estudados que ficaram sem D+30: voltam na revisão integrada da semana 10 */
  integrada(){ const seen={}, o=[]; const r=Store.data.revisoes||{};
    for(const k in r){ const x=r[k]; if(x&&!seen[x.a]&&!Rev.temD30(x.a)&&findAssunto(x.a)){ seen[x.a]=1; o.push(x.a); } }
    return o; },
  integradaCard(){ const l=Rev.integrada(); if(!l.length) return '';
    return UI.card({id:'h-int',title:'Revisão integrada da semana 10',body:'<p class="sub">Estes assuntos não têm D+30, porque a prova é em 21/02/2027. Eles voltam na revisão integrada da semana 10 (15 a 20/02).</p><ul class="list">'+
      l.map(id=>{ const f=findAssunto(id); return '<li><button type="button" class="li" data-act="open-edital" data-arg="'+f.eixo+'|'+id+'"><div class="grow"><div class="t">'+UI.esc(f.a[1])+'</div><div class="s">'+UI.eixoTag(f.eixo)+' semana '+Rev.semana(id)+' do roteiro</div></div>'+UI.ic('go','go')+'</button></li>'; }).join('')+'</ul>'}); },
  /* cartão do assunto: regra aplicada e revisões criadas */
  cardAssunto(id){ const n=Rev.semana(id), l=Rev.doAssunto(id), hoje=D.iso(D.today());
    const regra=Rev.temD30(id)?'Este assunto é da semana '+n+' do roteiro. “Marcar estudado hoje” cria D+1, D+7 e D+30.':'Este assunto é da semana '+n+' do roteiro. Depois da semana 5 não há D+30: “Marcar estudado hoje” cria D+1 e D+7, e o assunto volta na revisão integrada da semana 10.';
    const lista=l.length?'<ul class="list">'+l.map(x=>'<li><div class="li"><div class="grow"><div class="t">'+Rev.nome[x.tag]+' · '+Rev.dm(x.prox)+'</div><div class="s">'+(x.ori==='erro'?'erro em ':'estudado em ')+Rev.dm(x.base)+' · '+(x.feita?'feita':Rev.quando(x))+'</div></div></div></li>').join('')+'</ul>':UI.empty({em:'leaf',text:'Nenhuma revisão ainda. Toque em “Marcar estudado hoje” para criar.'});
    const des=l.some(x=>x.base===hoje)?'<div class="row-btns">'+UI.btn({label:'Desfazer a marcação de hoje',act:'desmarcar',arg:id,cls:'sm'})+'</div>':'';
    return UI.card({id:'a-rev-'+id,title:'Revisões deste assunto',body:'<p class="sub">'+UI.esc(regra)+'</p>'+lista+des}); }
};

/* ---------- busca por palavra no edital (todos os eixos) ---------- */
function edNorm(t){ return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(); }
function edAcha(q){ const w=edNorm(q).trim().split(/\s+/).filter(Boolean), out=[]; if(!w.length) return out;
  for(const k in Data.eixos) Data.eixos[k].assuntos.forEach(a=>{ const c=Data.conteudo[a[0]]||{};
    const x=edNorm([a[1],(c.edital||[]).join(' '),c.complemento,c.fontes,c.fazer].join(' ')); if(w.every(z=>x.indexOf(z)>=0)) out.push({k:k,a:a}); });
  return out; }
function edFiltro(){ const inp=document.getElementById('ed-q'); if(!inp) return; const q=(S.edq||'').trim(), hit=edAcha(q), ids={}; hit.forEach(h=>{ ids[h.a[0]]=1; });
  document.querySelectorAll('[data-edli]').forEach(li=>{ li.style.display=(q&&!ids[li.dataset.edli])?'none':''; });
  const box=document.getElementById('ed-res'); if(!box) return; if(!q){ box.innerHTML=''; return; }
  const aqui=hit.filter(h=>h.k===S.sub.edital).length, fora=hit.filter(h=>h.k!==S.sub.edital);
  box.innerHTML='<p class="sub" role="status">'+(aqui?D.plural(aqui,'assunto neste eixo','assuntos neste eixo'):'Nenhum assunto deste eixo tem “'+UI.esc(q)+'”.')+'</p>'+
    (fora.length?'<p class="sub"><b>Também aparece em outros eixos:</b></p><ul class="list">'+fora.map(h=>'<li><button type="button" class="li" data-act="open-edital" data-arg="'+h.k+'|'+h.a[0]+'"><div class="grow"><div class="t">'+UI.esc(h.a[1])+'</div><div class="s">'+UI.eixoTag(h.k)+'</div></div>'+UI.ic('go','go')+'</button></li>').join('')+'</ul>':''); }

/* ---------- ETAPA 6: responder revisões ---------- */
Rev.FIM='2027-02-20';  /* último dia de estudo (sábado antes da prova) */
/* revisão criada por erro nunca nasce depois do último dia de estudo */
Rev.teto=function(p){ return p>Rev.FIM?Rev.FIM:p; };
Rev.chave=function(x){ return x.a+'|'+x.base+'|'+x.tag; };
/* respostas usam só os degraus do guia (1, 7 e 30 dias):
   Acertei = conclui a revisão; Errei = volta amanhã; Com dúvida = repete o mesmo intervalo do item. */
Rev.responder=function(key,r){ const x=Store.getp(['revisoes',key]); if(!x) return 'Revisão não encontrada';
  const t=D.today(), hoje=D.iso(t); (x.hist=x.hist||[]).push({d:hoje,r:r});
  if(r==='acertei'){ x.feita=hoje; Store.save(); return 'Revisão concluída'; }
  let p=Rev.mais(t,r==='errei'?1:Rev.dias[x.tag]); if(p>Rev.FIM) p=Rev.FIM;
  if(p<=hoje){ x.feita=hoje; Store.save(); return 'Revisão concluída (a prova está perto)'; }
  x.prox=p; x.feita=''; Store.save(); return 'Próxima revisão em '+Rev.dm(p); };
/* verso do cartão de erro: só o essencial (gabarito, sua resposta, justificativa); a questão inteira fica recolhida */
Rev.versoErro=function(e){ const z=Err.snapDe(e), qb=Err.qb(e), J=(qb&&qb.j)||(z&&z.j)||'', gab=e.gab||(z&&z.g)||'', resp=e.resp||'', i=Qz.L.indexOf(gab), alt=z&&z.alt&&i>=0?z.alt[i]:'';
  return (z&&z.cod?'<p class="sub"><b>'+UI.esc(z.cod)+'</b></p>':'')+'<p><b>Gabarito: '+UI.esc(gab)+')</b> '+UI.esc(alt)+'</p>'+
    '<p class="sub">'+(resp?'Você tinha marcado '+UI.esc(resp)+')'+(resp===gab?' (acertou com dúvida)':'')+'.':'Você tinha deixado em branco.')+'</p>'+
    (J?'<p><b>Por quê:</b> '+UI.esc(J)+'</p>':'<p class="note">Sem justificativa ainda.</p>')+
    '<details class="qz-tb"><summary>Ver a questão de novo</summary>'+Err.qhtml(e,1)+'</details>'; };
Rev.nivel=function(tag){ return Data.niveis[{D1:0,D7:1,D30:2}[tag]||0]; };

/* =========================================================
   MÓDULO Err — caderno de erros (seção 11 do guia)
   erros[id] = {data, origem, a (assunto), tipo (0 a 4), corrigir, rev (data da revisão ou vazio)}
   "Acertei por chute" (tipo 4) conta como erro para fins de revisão.
   ========================================================= */
const Err = {
  lista(){ const r=Store.data.erros||{}, o=[]; for(const k in r) if(r[k]&&typeof r[k]==='object') o.push(Object.assign({id:k},r[k]));
    o.sort((a,b)=>a.data<b.data?1:a.data>b.data?-1:(a.id<b.id?1:-1)); return o; },
  paraRever(){ return Err.lista().filter(e=>!e.rev); },
  /* tipo já escolhido? (erros automáticos nascem sem tipo: "a classificar") */
  cl(e){ return e.tipo!==''&&e.tipo!=null&&!!Data.erros[e.tipo]; },
  /* registro automático (simulado e treino): não duplica e não sobrescreve o que você já editou */
  auto(o){ const r=Store.data.erros=Store.data.erros||{}; if(r[o.id]) return false;
    r[o.id]={data:o.data||D.iso(D.today()),origem:o.origem||'',a:o.a||'',tipo:o.tipo===undefined?'':o.tipo,corrigir:'',rev:'',fonte:o.fonte||'',eixo:o.eixo||'',resp:o.resp||'',gab:o.gab||'',duv:!!o.duv,qid:o.qid||'',snap:o.snap||null}; Auto.erro(o.id); return true; },
  /* cópia da questão guardada no erro: continua válida se o banco mudar */
  snapDe(e){ if(e.snap&&e.snap.e) return e.snap; const q=e.qid&&(Store.data.questoes||{})[e.qid]; return q?Qz.snap(q):null; },
  qb(e){ return e.qid&&(Store.data.questoes||{})[e.qid]||null; },
  qhtml(e,sj){ const z=Err.snapDe(e), qb=Err.qb(e), J=(qb&&qb.j)||(z&&z.j)||''; if(!z) return '<p class="note">Este erro não tem cópia do enunciado (foi registrado sem questão do banco).</p>';
    const gab=e.gab||z.g||'', resp=e.resp||'';
    return (z.cod?'<p class="sub"><b>'+UI.esc(z.cod)+'</b>'+(z.ori?' · '+UI.esc(z.ori):'')+'</p>':'')+Qz.tb(z)+'<div class="qz-en">'+UI.esc(z.e)+'</div>'+
      (z.alt||[]).map((t,i)=>{ const l=Qz.L[i]; return '<div class="dom-row qz-r'+(l===gab?' cor':l===resp?' min':'')+'"><p><b>'+l+')</b> '+UI.esc(t)+(l===gab?' '+UI.tag('ok','gabarito'):'')+(l===resp&&l!==gab?' '+UI.tag('warn','sua resposta'):'')+(l===resp&&l===gab?' '+UI.tag('warn','sua resposta (acerto com dúvida)'):'')+'</p></div>'; }).join('')+
      (!resp?'<p class="note">Você deixou esta questão em branco.</p>':'')+(sj?'':J?'<p class="sub"><b>Justificativa:</b> '+UI.esc(J)+'</p>':'<p class="note">Sem justificativa ainda.</p>'); },
  /* questão sem gabarito nem justificativa, para refazer na revisão */
  qfrente(e){ const z=Err.snapDe(e); if(!z) return ''; return (z.cod?'<p class="sub"><b>'+UI.esc(z.cod)+'</b>'+(z.ori?' · '+UI.esc(z.ori):'')+'</p>':'')+Qz.tb(z)+'<div class="qz-en">'+UI.esc(z.e)+'</div>'+(z.alt||[]).map((t,i)=>'<div class="dom-row qz-r"><p><b>'+Qz.L[i]+')</b> '+UI.esc(t)+'</p></div>').join(''); },
  ver(id){ const e=Store.getp(['erros',id]); if(!e) return; const z=Err.snapDe(e);
    UI.sheet({title:z&&z.cod?'Questão '+z.cod:'Questão do erro',body:'<p class="sub">'+(e.fonte?UI.tag('nt',e.fonte==='treino'?'Treino':e.fonte==='jogo'?'Jogo':'Simulado')+' ':'')+(Err.cl(e)?UI.tag(e.tipo===4?'warn':'nt','T'+(e.tipo+1)+' · '+Data.erros[e.tipo][0]):UI.tag('warn','A classificar'))+' '+Rev.dm(e.data)+(Err.orig(e)?' · '+UI.esc(Err.orig(e)):'')+'</p>'+Err.qhtml(e)+
      '<div class="row-btns">'+UI.btn({label:'Fechar',act:'close'})+UI.btn({label:'Transformar em…',act:'erro-vira',arg:'menu:'+id})+(Err.qb(e)?UI.btn({label:Err.qb(e).j?'Editar justificativa':'Escrever justificativa',act:'erro-just',arg:id}):'')+UI.btn({label:Err.cl(e)||!e.fonte?'Editar':'Classificar',style:'primary',act:'erro-form',arg:id})+'</div>'}); },
  just(id){ const e=Store.getp(['erros',id]), q=e&&Err.qb(e); if(!q) return UI.toast('Esta questão não está mais no banco.');
    UI.sheet({title:'Justificativa'+(Qz.cod(q)?' · '+Qz.cod(q):''),body:Err.qhtml(e,1)+UI.field('Sua justificativa (por que o gabarito está certo e o que a alternativa errada escondia)','<textarea id="er-j" rows="5">'+UI.esc(q.j||'')+'</textarea>')+'<div class="row-btns">'+UI.btn({label:'Voltar',act:'erro-ver',arg:id})+UI.btn({label:'Salvar justificativa',style:'primary',act:'erro-just-ok',arg:id})+'</div>'}); },
  justOk(id){ const e=Store.getp(['erros',id]), q=e&&Err.qb(e), t=document.getElementById('er-j'); if(!q||!t) return; q.j=t.value.trim(); if(e.snap) e.snap.j=q.j; Store.save(); UI.toast(q.j?'Justificativa salva':'Justificativa removida'); Err.ver(id); },
  backfill(){ try{ let m=false; const r=Store.data.erros||{}; for(const k in r){ const e=r[k]; if(e&&typeof e==='object'&&!e.snap&&e.qid){ const q=(Store.data.questoes||{})[e.qid]; if(q){ e.snap=Qz.snap(q); m=true; } } } if(m) Store.save(); }catch(x){} },
  resp(e){ return e.gab?'sua resposta '+(e.resp||'em branco')+' · gabarito '+e.gab+(e.duv?' · marcada com dúvida':''):''; },
  opcoes(sel){ return '<option value="">Escolha o assunto</option>'+Object.keys(Data.eixos).map(k=>'<optgroup label="'+UI.esc(Data.eixos[k].curto)+'">'+Data.eixos[k].assuntos.map(a=>'<option value="'+a[0]+'"'+(sel===a[0]?' selected':'')+'>'+UI.esc(a[1])+'</option>').join('')+'</optgroup>').join(''); },
  sug(i){ return i===''||Data.erros[+i]==null?'Escolha o tipo para ver o corretivo sugerido pelo guia.':'Corretivo sugerido pelo guia: '+Data.erros[+i][2]+(+i===4?' Conta como erro para fins de revisão.':''); },
  form(id,pre){ const e=id?Store.getp(['erros',id]):null, v=e||{data:D.iso(D.today()),origem:S.origem||'',a:pre||'',tipo:'',corrigir:''};
    UI.sheet({title:e?(Err.cl(e)||!e.fonte?'Editar erro':'Classificar erro'):'Registrar erro',body:
      (e&&e.fonte?'<div class="aviso info"><div><b>Registrado automaticamente</b>'+UI.esc(Err.resp(e)||'Sem detalhes da resposta.')+' Falta só dizer o tipo do erro e o que corrigir.</div></div>':'')+(e&&Err.snapDe(e)?'<details class="qz-tb" open><summary>Ver a questão</summary>'+Err.qhtml(e)+'</details>':'')+
      UI.field('Data','<input type="date" id="er-d" value="'+UI.esc(v.data)+'">')+
      UI.field('Questão (origem)','<input type="text" id="er-o" value="'+UI.esc(v.origem)+'" placeholder="Ano, banca, cargo, número">')+
      UI.field('Assunto do edital','<select id="er-a">'+Err.opcoes(v.a)+'</select>')+
      UI.field('Tipo de erro','<select id="er-t"><option value="">'+(e&&e.fonte?'Classificar depois':'Escolha o tipo')+'</option>'+Data.erros.map((t,i)=>'<option value="'+i+'"'+(String(v.tipo)===String(i)?' selected':'')+'>'+UI.esc(t[0])+'</option>').join('')+'</select>')+
      '<p class="note" id="er-sug" style="margin:-6px 0 14px">'+UI.esc(Err.sug(v.tipo===''?'':String(v.tipo)))+'</p>'+
      UI.field('O que corrigir','<textarea id="er-c" placeholder="O que você vai fazer para não errar de novo?">'+UI.esc(v.corrigir)+'</textarea>')+
      '<div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:'Salvar erro',style:'primary',act:'erro-salvar',arg:id||''})+'</div>'}); },
  salvar(id){ const g=k=>document.getElementById(k), a=g('er-a').value, t=g('er-t').value, old=id?Store.getp(['erros',id]):null;
    if(!(old&&old.fonte)){ if(!a){ UI.toast('Escolha o assunto do edital.'); return false; } if(t===''){ UI.toast('Escolha o tipo de erro.'); return false; } }
    const k=id||('e'+Date.now().toString(36)+Math.random().toString(36).slice(2,5));
    Store.setp(['erros',k],Object.assign({},old||{},{data:g('er-d').value||D.iso(D.today()),origem:g('er-o').value.trim(),a:a,tipo:t===''?'':+t,corrigir:g('er-c').value.trim(),rev:old?old.rev||'':''}),true); Auto.erro(k); return true; },
  orig(e){ const q=e.qid&&(Store.data.questoes||{})[e.qid], c=q?Qz.cod(q):'', o=e.origem||''; return c&&o.indexOf(c)<0?c+' · '+o:o; },
  item(e){ const f=findAssunto(e.a), cl=Err.cl(e), t=cl?Data.erros[e.tipo]:['','',''], dt=Rev.dm(e.data), ex=f?f.eixo:(e.eixo&&Data.eixos[e.eixo]?e.eixo:'');
    return '<li class="erro"><div class="li" style="align-items:flex-start"><div class="grow"><div class="t">'+UI.esc(f?f.a[1]:(e.fonte?'Assunto a definir':'Assunto removido'))+'</div>'+
      '<div class="s">'+(ex?UI.eixoTag(ex)+' ':'')+(e.fonte?UI.tag('nt',e.fonte==='treino'?'Treino':e.fonte==='jogo'?'Jogo':'Simulado')+' ':'')+(cl?UI.tag(e.tipo===4?'warn':'nt','T'+(e.tipo+1)+' · '+t[0]):UI.tag('warn','A classificar'))+' '+dt+(Err.orig(e)?' · '+UI.esc(Err.orig(e)):'')+'</div>'+(Err.marcas?'<div class="s" style="margin-top:6px">'+Err.marcas(e)+'</div>':'')+
      (Err.resp(e)?'<p class="note" style="margin:6px 0 0">'+UI.esc(Err.resp(e))+'</p>':'')+
      (e.corrigir?'<p style="margin:8px 0 0"><b>O que corrigir:</b> '+UI.esc(e.corrigir)+'</p>':'')+
      (cl?'<p class="note" style="margin:6px 0 0"><b>Corretivo sugerido pelo guia:</b> '+UI.esc(t[2]||'')+'</p>':'')+
      '<p class="note" style="margin:6px 0 10px">'+(e.rev?'Revisado em '+Rev.dm(e.rev)+'.':'Ainda não revisado.')+'</p>'+
      '<div class="row-btns">'+UI.btn({label:'Transformar em…',icon:'plus',act:'erro-vira',arg:'menu:'+e.id,cls:'sm'})+(Err.snapDe(e)?UI.btn({label:'Ver questão',act:'erro-ver',arg:e.id,cls:'sm'}):'')+UI.btn({label:e.rev?'Rever de novo':'Marcar revisado',icon:'check',act:'erro-rev',arg:e.id,cls:'sm'})+UI.btn({label:cl||!e.fonte?'Editar':'Classificar',act:'erro-form',arg:e.id,cls:'sm'})+UI.btn({label:'Apagar',style:'danger',act:'erro-del',arg:e.id,cls:'sm'})+'</div></div></div></li>'; },
  chart(vals,labels,nome,cores){ const mx=Math.max.apply(null,vals.concat([1]));
    return '<div class="chart" role="img" aria-label="'+UI.esc(nome+': '+labels.map((l,i)=>l+' '+vals[i]).join(', '))+'">'+vals.map((v,i)=>'<div><i style="height:'+(v?6+Math.round(v/mx*64):4)+'px'+(cores&&cores[i]?';background:'+cores[i]+';opacity:1':'')+'"></i>'+v+'<br>'+UI.esc(labels[i])+'</div>').join('')+'</div>'; }
};

/* ===== ETAPA 7: Simulado em folha de respostas ===== */
const Sim={
  Q:{mini:{esp:10,por:8,pol:7},diag:{esp:10,por:10,pol:5},comp:{esp:25,por:15,pol:10}},
  MIN:{mini:90,diag:90,comp:180}, N:{esp:'Específicos',por:'Português',pol:'Política'},
  L:['A','B','C','D','E'],
  nome:m=>/^p\d+$/.test(m)?'Prova '+m.slice(1):Data.modos.find(x=>x[0]===m)[1],
  todos(){ Sim.regProvas(); return Object.entries(Store.data.simulados).map(([id,v])=>Object.assign({id},v)).sort((a,b)=>a.criado-b.criado); },
  atual(){ return Sim.todos().find(x=>x.fase!=='fim'); },
  feitos(){ return Sim.todos().filter(x=>x.fase==='fim'); },
  areas(m){ let n=0; return Object.entries(Sim.Q[m]).map(([k,q])=>{ const a=[k,n+1,n+q]; n+=q; return a; }); },
  total:m=>Object.values(Sim.Q[m]).reduce((a,b)=>a+b),
  seg(x){ return x.seg+(x.ini?(Date.now()-x.ini)/1000:0); },
  fecha(o){ if(o.ini){ const d=(Date.now()-o.ini)/1000; o.seg+=d; o.t[o.area]+=d; o.ini=0; } },
  hms(t){ t=Math.max(0,Math.round(t)); return Math.floor(t/3600)+':'+String(Math.floor(t/60)%60).padStart(2,'0')+':'+String(t%60).padStart(2,'0'); },
  dia:i=>i.split('-').reverse().slice(0,2).join('/'),
  calc(x){ const p={esp:0,por:0,pol:0}, erros=[]; let ac=0;
    Sim.areas(x.modo).forEach(([k,a,b])=>{ for(let n=a;n<=b;n++){ if(x.r[n]&&x.r[n]===x.g[n]){ const v=(x.m&&x.m[n])?0.5:1; p[k]+=v; ac+=v; } else erros.push([n,k]); } });
    /* projeção em 50: cada eixo com o peso que tem na prova real (25/15/10) */
    let sm=0,w=0; Sim.areas(x.modo).forEach(([k,a,b])=>{ if(b>=a){ sm+=p[k]/(b-a+1)*Dz.W[k]; w+=Dz.W[k]; } });
    const eq=w?Math.round(sm*50/w):0; return {p,ac,erros,eq,nota:eq*2}; },
  media(){ const f=Sim.feitos(); return f.length?Math.round(f.reduce((a,x)=>a+Sim.calc(x).eq,0)/f.length):null; },
  tempo(){ const x=Sim.atual(); if(!x) return ''; const e=Sim.seg(x), lim=Sim.MIN[x.modo]*60, q=Math.min(Sim.total(x.modo),Math.floor(e/216)+1);
    return '<div class="sim-tm">'+Sim.hms(lim-e)+'</div><p class="sub">'+(e>=lim?'Tempo esgotado. Encerre a prova.':'No ritmo de 3 min 36 s, você estaria na questão '+q+'.')+(x.ini?'':' Cronômetro pausado.')+'</p>'; },
  bt(label,arg,style){ return UI.btn({label,act:'sim',arg,style:style||'sec'}); },
  letras(x,campo,n,rot){ return '<div class="sim-l"><span>'+rot+'</span>'+Sim.L.map(l=>'<button type="button" class="'+(x[campo][n]===l?'on':'')+'" data-act="sim" data-arg="'+campo+':'+n+':'+l+'" aria-pressed="'+(x[campo][n]===l)+'" aria-label="Questão '+n+', '+rot+' '+l+'">'+l+'</button>').join('')+'</div>'; },
  folha(x){ const g=x.fase==='gab';
    return Sim.areas(x.modo).map(([k,a,b])=>{ let h='';
      for(let n=a;n<=b;n++) h+='<div class="sim-q"><div class="sim-h"><b>Questão '+n+'</b>'+(Sim.cod(x,n)?' <span class="s">'+Sim.cod(x,n)+'</span>':'')+'</div>'+(x.qs?Qz.tb(x.qs[n].tb?x.qs[n]:Qz.todas().find(q=>q.e===x.qs[n].e))+'<p class="sim-e" style="white-space:pre-wrap">'+UI.esc(x.qs[n].e)+'</p>'+x.qs[n].alt.map((t,i)=>'<p><b>'+Sim.L[i]+')</b> '+UI.esc(t)+'</p>').join(''):'')+Sim.letras(x,'r',n,'Resposta')+(!g?'<div class="sim-h" style="justify-content:flex-start;margin-top:14px"><button type="button" class="sim-m'+(x.m[n]?' on':'')+'" data-act="sim" data-arg="m:'+n+'" aria-pressed="'+!!x.m[n]+'">'+(x.m[n]?'✓ Com dúvida':'Marcar dúvida')+'</button></div>':'')+(!g&&x.qs&&x.g[n]?(x.v&&x.v[n]?'<p class="sim-rv '+(x.r[n]===x.g[n]?'ok':'no')+'"><b>Gabarito: '+x.g[n]+'</b> · '+(x.r[n]===x.g[n]?'você acertou':'sua resposta: '+(x.r[n]||'em branco'))+'</p>':'')+'<button type="button" class="sim-m" data-act="sim" data-arg="v:'+n+'">'+(x.v&&x.v[n]?'Ocultar resposta':'Ver resposta')+'</button>':'')+(g?Sim.letras(x,'g',n,'Gabarito'):'')+'</div>';
      return UI.card({id:'sim-'+k,title:Sim.N[k]+' ('+a+' a '+b+')',body:h}); }).join(''); },
  tela(){ const x=Sim.atual(); if(!x) return null;
    if(x.fase==='prova') return {body:UI.card({id:'sim-t',title:'Tempo de prova',body:'<div id="sim-tm">'+Sim.tempo()+'</div><p class="sub">O tempo vai sozinho para a área da questão marcada.</p><div class="sim-seg">'+Object.keys(Sim.N).map(k=>Sim.bt(Sim.N[k],'area:'+k,x.area===k?'primary':'sec')).join('')+'</div><div class="sim-ac">'+Sim.bt(x.ini?'Pausar':'Continuar','pausa')+Sim.bt(S.full?'Sair da tela cheia':'Tela cheia','tela')+Sim.bt('Descartar simulado','descartar','danger')+'</div>'})+Sim.folha(x),
      primary:pri('Encerrar prova','check','sim','encerrar')};
    const falta=Sim.total(x.modo)-Object.keys(x.g).length;
    return {body:UI.card({id:'sim-t',title:'Informe o gabarito',body:'<p>Marque o gabarito de cada questão. Questão sem resposta conta como erro.</p><div class="row-btns">'+Sim.bt('Voltar à prova','voltar')+Sim.bt('Descartar simulado','descartar','danger')+'</div>'})+Sim.folha(x),
      primary:pri('Ver resultado','trend','sim','fim',falta?{disabled:true,reason:(falta===1?'Falta 1 questão':'Faltam '+falta+' questões')+' no gabarito.'}:{})}; },
  grafico(f){ const X=i=>f.length<2?170:40+i*(260)/(f.length-1), Y=v=>196-v*3.6;
    return '<svg class="res-svg" viewBox="0 0 380 232" role="img" aria-label="Evolução dos acertos em escala de 50: '+f.map(x=>Sim.dia(x.data)+' '+Sim.calc(x).eq).join(', ')+'"><rect x="8" y="'+Y(50)+'" width="364" height="'+(Y(35)-Y(50))+'" fill="#E6E2FB"/><rect x="8" y="'+Y(35)+'" width="364" height="'+(Y(25)-Y(35))+'" fill="#ECE9FD"/><rect x="8" y="'+Y(25)+'" width="364" height="'+(Y(0)-Y(25))+'" fill="#E8E7E1"/>'+[[25,'mínimo 25'],[35,'meta 35']].map(([v,t])=>'<line x1="8" x2="372" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#8B78F5" stroke-dasharray="4 4"/><text x="372" y="'+(Y(v)-6)+'" font-size="13" text-anchor="end" fill="#3B2BB0">'+t+'</text>').join('')+
      '<polyline fill="none" stroke="#4A35D0" stroke-width="3" points="'+f.map((x,i)=>X(i)+','+Y(Sim.calc(x).eq)).join(' ')+'"/>'+f.map((x,i)=>'<circle cx="'+X(i)+'" cy="'+Y(Sim.calc(x).eq)+'" r="6" stroke="#fff" stroke-width="2" fill="'+(Sim.calc(x).eq>=35?'#4A35D0':Sim.calc(x).eq>=25?'#8B78F5':'#3F3D4D')+'"/><text x="'+X(i)+'" y="'+(Y(Sim.calc(x).eq)-10)+'" font-size="13" font-weight="700" text-anchor="middle" fill="#4A35D0">'+Sim.calc(x).eq+'</text><text x="'+X(i)+'" y="222" font-size="13" text-anchor="middle" fill="#3B5560">'+Sim.dia(x.data)+'</text>').join('')+'</svg>'; },
  resultado(){ const f=Sim.feitos(); if(!f.length) return '';
    const x=f.find(v=>v.id===S.sel.sim)||f[f.length-1], c=Sim.calc(x), curto=Sim.total(x.modo)<50;
    const li=(t,d)=>'<li><div class="li"><div class="grow">'+t+'</div>'+d+'</div></li>';
    const br=c.erros.filter(([n])=>!x.r[n]).length, dv=Object.keys(x.m||{}).filter(q=>x.m[q]), seg=dv.filter(n=>x.r[n]&&x.r[n]===x.g[n]).length;
    return UI.card({id:'res-um',title:Sim.nome(x.modo)+' de '+Sim.dia(x.data),body:'<div class="hero"><div class="hi">Resultado</div><div class="big"><b>'+Auto.fmt(c.ac)+'</b><span>de '+Sim.total(x.modo)+' acertos'+(c.ac%1?' (acerto com dúvida vale 0,5)':'')+'</span></div></div><div class="dz-kpis">'+Dz.kpi(c.erros.length-br,'erradas')+Dz.kpi(br,'em branco')+Dz.kpi(seg,'acertos com dúvida')+'</div>'+
        Sim.areas(x.modo).filter(([k,a,b])=>b>=a).map(([k,a,b])=>{ const n=b-a+1, t=x.t[k]/n; return Dz.linha(k,Auto.fmt(c.p[k])+' de '+n,c.p[k]/n,Data.eixos[k].meta/Data.eixos[k].q,t?Math.floor(t/60)+' min '+Math.round(t%60)+' s por questão'+(t>216?', acima do ritmo de 3 min 36 s':''):'tempo não registrado'); }).join('')+
        '<p class="note">Tempo total: '+Sim.hms(x.seg)+(curto?'. Prova curta: a projeção em 50 é uma estimativa.':'.')+'</p>'})+
      UI.card({id:'res-err',title:'Erros deste simulado',collapsed:c.erros.length>5,sum:D.plural(c.erros.length,'erro','erros')+'. Já estão no caderno de erros.',body:(c.erros.length?'<p class="note">Estes erros entraram sozinhos em Revisar › Erros. Falta só classificar o tipo de cada um, quando você puder.</p><ul class="list">'+c.erros.map(([n,k])=>{ const eid=Sim.eid(x,n), e=eid&&Store.getp(['erros',eid]); return li('Questão '+n+(Sim.cod(x,n)?' ('+Sim.cod(x,n)+')':'')+' · '+Sim.N[k]+'<div class="s">sua resposta '+(x.r[n]||'em branco')+' · gabarito '+x.g[n]+(x.m[n]?' · com dúvida':'')+'</div>',e?Sim.bt(Err.cl(e)?'Editar':'Classificar','erro:'+x.id+':'+n):Sim.bt('Registrar','reg:'+x.id+':'+n)); }).join('')+'</ul>':'<p>Nenhum erro neste simulado.</p>')+(function(){ const dc=[]; Sim.areas(x.modo).forEach(([k,a,b])=>{ for(let q=a;q<=b;q++) if(x.m&&x.m[q]&&x.r[q]&&x.r[q]===x.g[q]) dc.push(q); }); if(!dc.length) return '';
        const falta=dc.filter(q=>!Sim.eid(x,q)).length; return '<p class="sub" style="margin-top:14px"><b>Acertou com dúvida:</b> questão'+(dc.length>1?'s ':' ')+dc.join(', ')+'. O guia manda tratar acerto sem segurança como erro (T5).</p>'+(falta?'<div class="row-btns">'+Sim.bt('Registrar como T5','chutes:'+x.id)+'</div>':'<p class="note">Já registradas no caderno.</p>'); })()})+
      UI.card({id:'res-hist',title:'Histórico',body:'<ul class="list">'+f.slice().reverse().map(v=>li(Sim.nome(v.modo)+' · '+Sim.dia(v.data)+'<div class="s">'+Auto.fmt(Sim.calc(v).ac)+' de '+Sim.total(v.modo)+'</div>',Sim.bt('Ver','ver:'+v.id)+Sim.bt('Apagar','apagar:'+v.id,'danger'))).join('')+'</ul>'}); },
  act(arg){ const [a,b,c]=String(arg).split(':'), x=Sim.atual(), o=x&&Store.data.simulados[x.id];
    const pergunta=(titulo,texto,ok,acao)=>UI.sheet({title:titulo,body:'<p>'+texto+'</p><div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+Sim.bt(ok,acao,'danger solid')+'</div>'});
    if(a==='iniciar'){ const m=S.sel.modo||(Sim.feitos().some(f=>f.modo==='diag')?'mini':'diag'); Store.data.simulados['s'+Date.now()]={modo:m,data:D.iso(D.today()),criado:Date.now(),fase:'prova',seg:0,ini:Date.now(),area:'esp',t:{esp:0,por:0,pol:0},r:{},g:{},m:{}}; const k0=Object.keys(Store.data.simulados).pop(), falta=Qz.paraSimulado(Store.data.simulados[k0]); if(falta){ delete Store.data.simulados[k0]; UI.toast(falta); } }
    else if(a==='ver') S.sel.sim=b;
    else if(a==='apagar') return pergunta('Apagar este simulado?','Ele sai do histórico. Não dá para desfazer.','Apagar','apagar-ok:'+b);
    else if(a==='apagar-ok'){ delete Store.data.simulados[b]; UI.close(); }
    else if(a==='erro'){ const v=Store.data.simulados[b]; Err.form(v?Sim.eid(Object.assign({id:b},v),+c):''); return; }
    else if(a==='reg'){ const v=Store.data.simulados[b]; if(v){ Sim.registra(Object.assign({id:b},v),{so:+c}); UI.toast('Erro registrado no caderno'); } }
    else if(a==='chutes'){ const v=Store.data.simulados[b]; if(v){ const n=Sim.registra(Object.assign({id:b},v),{chutes:true}); UI.toast(n?D.plural(n,'questão registrada','questões registradas')+' como T5':'Nada novo para registrar'); } }
    else if(a==='tela'){ Sim.cheia(!S.full); }
    else if(a==='serie') S.sel.serie=b;
    else if(!o) return;
    else if(a==='r'||a==='g'){ if(a==='r') Sim.conta(o,+b); if(o[a][b]===c) delete o[a][b]; else o[a][b]=c; }
    else if(a==='m'){ Sim.conta(o,+b); o.m[b]=!o.m[b]; }
    else if(a==='v'){ if(!o.r[b]) return UI.toast('Marque a sua resposta antes de ver o gabarito'); o.v=o.v||{}; o.v[b]=!o.v[b]; }
    else if(a==='area'){ const run=o.ini; Sim.fecha(o); o.area=b; if(run) o.ini=Date.now(); }
    else if(a==='pausa'){ if(o.ini) Sim.fecha(o); else o.ini=Date.now(); }
    else if(a==='encerrar'){ Sim.fecha(o); o.fase='gab'; Sim.cheia(false); }
    else if(a==='voltar') o.fase='prova';
    else if(a==='descartar') return pergunta('Descartar este simulado?','As respostas digitadas serão apagadas.','Descartar','descartar-ok');
    else if(a==='descartar-ok'){ delete Store.data.simulados[x.id]; Sim.cheia(false); UI.close(); }
    else if(a==='fim'){ Sim.cheia(false); o.fase='fim'; S.sel.sim=x.id; Sim.registra(Object.assign({id:x.id},o)); o.reg=true; Auto.dom(Auto.aSim(Object.assign({id:x.id},o))); Store.save(); App.go('treinar','resultados'); return; }
    Store.save(); App.render(a!=='iniciar'&&a!=='encerrar'); }
};
/* ===== DESEMPENHO (Treinar › Resultados) ===== */
const Dz={
  W:{esp:25,por:15,pol:10},
  cor:v=>v>=35?'ok':v>=25?'mid':'bad',
  kpi:(v,l)=>'<div class="kpi"><b>'+v+'</b><span>'+l+'</span></div>',
  linha(k,val,p,meta,sub){ return '<div class="dz-l dz-'+k+'"><div><b>'+Sim.N[k]+'</b><strong>'+val+'</strong></div><div class="dz-bar"><i style="width:'+Math.round(p*100)+'%"></i><em style="left:'+Math.round(meta*100)+'%"></em></div><small>'+sub+'</small></div>'; },
  grafico(f){ const s=S.sel.serie||'tot';
    const pts=f.map(x=>{ const c=Sim.calc(x); if(s==='tot') return {x,v:c.eq}; const a=Sim.areas(x.modo).find(a=>a[0]===s), n=a[2]-a[1]+1; return n>0?{x,v:Math.round(c.p[s]*100/n)}:null; }).filter(Boolean).slice(-8);
    const max=s==='tot'?50:100, meta=s==='tot'?35:Math.round(Data.eixos[s].meta*100/Data.eixos[s].q), min=s==='tot'?25:null;
    const X=i=>pts.length<2?185:44+i*280/(pts.length-1), Y=v=>170-v*150/max;
    const zona=(a,b,c)=>'<rect class="z-'+c+'" x="28" y="'+Y(b)+'" width="312" height="'+(Y(a)-Y(b))+'"/>';
    const marca=(v,t)=>'<line x1="28" x2="340" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text x="24" y="'+(Y(v)+4)+'" text-anchor="end">'+t+'</text>';
    return '<div class="dz-chips">'+[['tot','Total']].concat(Object.entries(Sim.N)).map(([k,l])=>'<button type="button" class="chip" aria-pressed="'+(k===s)+'" data-act="sim" data-arg="serie:'+k+'">'+l+'</button>').join('')+'</div>'+
      '<svg class="dz-svg dz-'+s+'" viewBox="0 0 350 196" role="img" aria-label="Evolução: '+pts.map(p=>Sim.dia(p.x.data)+' '+p.v).join(', ')+'">'+(min?zona(0,min,'bad')+zona(min,meta,'mid')+zona(meta,max,'ok')+marca(min,min):zona(0,meta,'mid')+zona(meta,max,'ok'))+marca(meta,meta)+
      '<polyline points="'+pts.map((p,i)=>X(i)+','+Y(p.v)).join(' ')+'"/>'+pts.map((p,i)=>'<circle cx="'+X(i)+'" cy="'+Y(p.v)+'" r="6"/><text class="v" x="'+X(i)+'" y="'+(Y(p.v)-10)+'" text-anchor="middle">'+p.v+'</text><text x="'+X(i)+'" y="190" text-anchor="middle">'+Sim.dia(p.x.data)+'</text>').join('')+'</svg>'+
      '<p class="note">'+(s==='tot'?'Acertos projetados em 50. Linhas: mínimo 25 e meta 35.':'% de acerto no eixo. Linha: meta de '+meta+'%.')+(f.length>8?' Últimos 8 simulados.':'')+'</p>'; },
  /* só o que é dos simulados; a análise geral (disciplinas, assuntos, treino) fica na aba Dados */
  painel(){ const f=Sim.feitos();
    if(!f.length) return UI.card({id:'t-res',title:'Evolução nos simulados',body:UI.empty({em:'trend',text:'Faça o primeiro simulado para ver a correção e a evolução.'})});
    const v=f.map(x=>Sim.calc(x).eq), u=v[v.length-1], d=v.length>1?u-v[v.length-2]:null, ult=v.slice(-3), m=Math.round(ult.reduce((a,b)=>a+b)/ult.length);
    return UI.card({id:'dz-evo',title:'Evolução nos simulados',body:'<div class="dz-kpis">'+Dz.kpi(d===null?'—':(d>0?'+':'')+d,'desde o anterior',d>0?'ok':d<0?'bad':'')+Dz.kpi(m,'média dos últimos '+ult.length,Dz.cor(m))+Dz.kpi(Math.max(...v),'melhor resultado',Dz.cor(Math.max(...v)))+'</div>'+Dz.grafico(f)}); }
};

/* tempo por área automático: o intervalo desde a última marcação vai para a área da questão marcada */
Sim.conta=function(o,n){ if(o.fase!=='prova') return; const ar=Sim.areas(o.modo).find(([k,a,b])=>n>=a&&n<=b); if(!ar) return; const run=o.ini; o.area=ar[0]; Sim.fecha(o); if(run) o.ini=Date.now(); };
/* erros do simulado vão sozinhos para o caderno de erros (Revisar › Erros), sem preencher nada na hora */
Sim.bq=function(sq){ if(!sq) return null; const t=Qz.todas(); return (sq.id&&t.find(z=>z.id===sq.id))||t.find(z=>z.e===sq.e)||null; };
/* provas antigas: cada prova do banco vira um simulado próprio (mesmas questões, na ordem do número) */
Sim.provas=function(){ const g={}; Qz.todas().forEach(q=>{ const c=Qz.cod(q); if(c) (g[c.slice(1,3)]=g[c.slice(1,3)]||[]).push(q); });
  return Object.keys(g).sort().map(p=>{ const l=g[p].sort((a,b)=>parseInt(a.num,10)-parseInt(b.num,10)), n={esp:0,por:0,pol:0}; l.forEach(q=>n[Qz.eixo(q)]++); return {id:'p'+p,p,l,n,t:l.length}; }); };
Sim.regProvas=function(){ const n=Object.keys(Store.data.questoes||{}).length; if(Sim._rp===n) return; Sim._rp=n; Sim.provas().forEach(v=>{ Sim.Q[v.id]=v.n; Sim.MIN[v.id]=Math.round(v.t*3.6); }); };
Sim.cod=function(x,n){ try{ const sq=x.qs&&x.qs[n], b=Sim.bq(sq); return b?Qz.cod(b):''; }catch(e){ return ''; } };
Sim.org=function(x,n){ return 'Simulado '+Sim.nome(x.modo)+' '+Sim.dia(x.data)+', questão '+n; };
Sim.eid=function(x,n){ const id='sim_'+x.id+'_'+n; if(Store.data.erros&&Store.data.erros[id]) return id; const o=Sim.org(x,n), e=Err.lista().find(e=>e.origem===o||(e.origem||'').indexOf(o+' · ')===0); return e?e.id:''; };
Sim.registra=function(x,op){ op=op||{}; const c=Sim.calc(x), it=[];
  if(op.chutes) Sim.areas(x.modo).forEach(([k,a,b])=>{ for(let q=a;q<=b;q++) if(x.m&&x.m[q]&&x.r[q]&&x.r[q]===x.g[q]) it.push([q,k,1]); });
  else c.erros.forEach(([q,k])=>{ if(!op.so||q===op.so) it.push([q,k,0]); });
  let novos=0; it.forEach(([q,k,ch])=>{ if(Sim.eid(x,q)) return; const sq=x.qs&&x.qs[q], bq=Sim.bq(sq);
    if(Err.auto({id:'sim_'+x.id+'_'+q,fonte:'simulado',data:x.data,origem:Sim.org(x,q)+(bq&&Qz.origem(bq)?' · '+Qz.origem(bq):''),a:bq?bq.a:'',qid:bq?bq.id:'',eixo:k,resp:x.r[q]||'',gab:x.g[q]||'',duv:!!(x.m&&x.m[q]),tipo:ch?4:'',snap:sq?{cod:bq?Qz.cod(bq):'',ori:bq?Qz.origem(bq):'',e:sq.e,alt:(sq.alt||[]).slice(),g:x.g[q]||'',j:bq?bq.j||'':'',tb:sq.tb||(bq&&bq.tb)||''}:null})) novos++; });
  return novos; };
/* simulados já terminados antes desta versão: registra uma única vez (não ressuscita o que você apagar depois) */
Sim.backfill=function(){ try{ let mud=false; Sim.feitos().forEach(x=>{ if(x.reg) return; Sim.registra(x); Store.data.simulados[x.id].reg=true; mud=true; }); Sim.feitos().forEach(x=>Auto.dom(Auto.aSim(x))); if(mud) Store.save(); }catch(e){} };
Sim.cheia=function(on){ S.full=!!on; document.body.classList.toggle('sim-full',S.full); };
setInterval(()=>{ const el=document.getElementById('sim-tm'), x=el&&Sim.atual(); if(x&&x.ini) el.innerHTML=Sim.tempo(); },1000);

/* ===== ETAPA 8: Biblioteca e backup ===== */
const Bib={
  li:(t,d)=>'<li><div class="li" style="align-items:flex-start"><div class="grow">'+t+'</div>'+(d||'')+'</div></li>',
  blocos(a){ return a.map(b=>Array.isArray(b)?'<p class="sub"><b>'+b[0].map(c=>UI.esc(c)).join(' · ')+'</b></p><ul class="list">'+b.slice(1).map(r=>Bib.li(r.map((c,i)=>'<div class="'+(i?'s':'t')+'">'+(i&&b[0].length>2?'<b>'+UI.esc(b[0][i])+':</b> ':'')+Bib.auto(c)+'</div>').join(''))).join('')+'</ul>':'<p style="margin:8px 0">'+Bib.auto(b)+'</p>').join(''); },
  auto:t=>UI.esc(t).replace(/(https?:\/\/)?\b[\w-]+(\.[\w-]+)*\.(br|org|com)\b(\/[\w\-./]*[\w/])?/g,m=>'<a class="lnk" target="_blank" rel="noopener" href="'+(m.startsWith('http')?m:'https://'+m)+'">'+m+'</a>'),
  link(i){ const [n,u,ok]=Data.links[i]; return Bib.li('<div class="t">'+UI.esc(n)+'</div><a class="lnk s" target="_blank" rel="noopener" href="'+u+'">'+u+'</a><div>'+Bib.tag(i)+'</div>'+UI.field('Testei em','<input type="date" data-store="links.l'+i+'" value="'+UI.esc((Store.data.links||{})['l'+i]||'')+'">')); },
  doAssunto(t){ const K=[/VUNESP/,/Prefeitura/,/Constitui|CF,? art/,/8\.080/,/8\.142/,/7\.508/,/10\.216/,/8\.069|\bECA\b/,/10\.741|Pessoa Idosa/,/14\.831/,/CFP/,/SATEPSI/i,/Fiocruz|Campus Virtual/,/SciELO/i,/OpenStax/,/\bBVS\b/];
    const l=K.map((r,i)=>r.test(t)?i:-1).filter(i=>i>=0); return l.length?'<ul class="list">'+l.map(Bib.link).join('')+'</ul>':'<p class="note">Sem link direto no guia. Veja a Biblioteca.</p>'; },
  livros(){ const f=S.sel.lf||'todos', tipos={gratis:'Gratuito',emp:'Empréstimo',sem:'Sem versão gratuita'}; let h='', n=0;
    Data.guia[15].forEach(t=>{ if(typeof t!=='string'){ h+=Bib.blocos([t]); return; }
      if(t.length<60&&!t.includes('.')){ h+='<h3 style="margin-top:16px">'+UI.esc(t)+'</h3>'; return; }
      if(!/^(★ )?([A-ZÀ-Ü]{2,}[ ,]|Manual|Uma gramática)/.test(t)){ h+='<p class="note">'+UI.esc(t)+'</p>'; return; }
      const id='b'+(n++), v=(Store.data.livros||{})[id]||{}; if(f!=='todos'&&v.tipo!==f) return;
      h+='<div style="padding:8px 0"><p>'+UI.esc(t)+'</p><select aria-label="Acesso" data-store="livros.'+id+'.tipo"><option value="">Acesso não marcado</option>'+Object.entries(tipos).map(([k,l])=>'<option value="'+k+'"'+(v.tipo===k?' selected':'')+'>'+l+'</option>').join('')+'</select> '+UI.btn({label:v.lido?'✓ Lido ou emprestado':'Marcar lido ou emprestado',act:'bib',arg:'lido:'+id,cls:'sm'})+'</div>'; });
    return h; },
  dias(){ const u=Store.data.backup.ultimo, n=new Date(); return Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.parse(u||'2026-12-14'))/864e5); },
  /* linha discreta no fim de Hoje: último backup copiado e situação da nuvem */
  status(){ try{ const n=new Date(), h2=x=>String(x).padStart(2,'0'), iso=n.getFullYear()+'-'+h2(n.getMonth()+1)+'-'+h2(n.getDate()), u=Store.data.backup.ultimo,
      bk=u?(u===iso?'hoje':u.split('-').reverse().slice(0,2).join('/')):'nunca';
      let nv='desligada'; const s=typeof Sync!=='undefined'?Sync.s:null;
      if(s&&s.email&&!s.rt) nv='entre de novo';
      else if(Sync.ativo()){ if(Sync.erro) nv='com problema'; else if(s.sujo) nv='alterações pendentes';
        else if(s.base){ const d=new Date(s.base), hh=h2(d.getHours())+':'+h2(d.getMinutes()), di=d.getFullYear()+'-'+h2(d.getMonth()+1)+'-'+h2(d.getDate());
          nv='sincronizada '+(di===iso?'hoje':h2(d.getDate())+'/'+h2(d.getMonth()+1))+' às '+hh; }
        else nv='aguardando a primeira sincronização'; }
      return '<p class="note" style="margin-top:16px">Backup copiado: '+bk+' · Nuvem: '+nv+'</p>'; }catch(e){ return ''; } },
  lembrete(){ return Bib.dias()>7?'<p class="note">'+(Store.data.backup.ultimo?'Seu último backup tem '+Bib.dias()+' dias.':'Você ainda não fez backup.')+'</p>'+UI.btn({label:'Abrir backup',act:'goto',arg:'perfil/dados',cls:'sm'}):''; },
  act(arg){ const [a,id]=arg.split(':');
    if(a==='conf') return UI.sheet({title:'Confiabilidade da fonte',body:Bib.blocos(Data.guia[5])+UI.btn({label:'Fechar',act:'close'})});
    if(a==='lido'){ Store.setp(['livros',id,'lido'],!(Store.data.livros&&Store.data.livros[id]&&Store.data.livros[id].lido),true); }
    else if(a==='copiar'||a==='copiar-sem'){ const n=new Date(); Store.data.backup.ultimo=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0'); Store.save(); const j=Des.json(a==='copiar'); App.render(true); const t=document.getElementById('bk-out'); t.value=j; t.hidden=false;
      const falha=()=>{ t.select(); UI.toast('Toque e segure o texto para copiar'); }; if(navigator.clipboard) navigator.clipboard.writeText(j).then(()=>UI.toast('Backup copiado'),falha); else falha(); return; }
    else if(a==='ler'){ let o=null; try{ o=JSON.parse(document.getElementById('bk-in').value); }catch(e){} if(!o||o.versao!==1||!o.config||!o.dias) return UI.toast('Esse texto não é um backup válido'); Bib.novo=o;
      return UI.sheet({title:'Restaurar o backup?',body:'<p>Os dados atuais serão trocados pelos do backup. Não dá para desfazer.</p><p class="note">'+(o.desenhos&&typeof o.desenhos==='object'?'Este backup traz '+D.plural(Object.keys(o.desenhos).length,'desenho','desenhos')+'. Os desenhos atuais serão trocados por eles.':'Este backup não traz desenhos. Os desenhos que já estão neste aparelho ficam como estão.')+'</p><div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:'Trocar os dados',style:'danger solid',act:'bib',arg:'trocar'})+'</div>'}); }
    else if(a==='trocar'){ Auto.snap(true); const ds=Bib.novo.desenhos; delete Bib.novo.desenhos; Store.leisPoe(Bib.novo.leis); delete Bib.novo.leis; Store.data=Store.migrate(Bib.novo); Qz.carregaFixas(); if(ds&&typeof ds==='object') Des.restaura(ds); Store.save(); UI.close(); UI.toast('Backup restaurado'); }
    App.render(true); }
};

const Screens = {};
const pri=(label,icon,act,arg,o)=>Object.assign({label,icon,act,arg},o||{});

/* ---------- HOJE ---------- */
Screens.hoje={
  plano(){ const t=D.today(), iso=D.iso(t), dias=D.diff(t,D.mk(D.parse(Store.data.config.dataProva)||[2027,2,21])), h=new Date().getHours(), n=D.semanaN(t), dw=t.getDay(), fer=D.feriado(t);
    const sau=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';
    const data=t.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
    const strip=(cls,html)=>'<div class="strip '+cls+'">'+UI.ic(cls==='warn'?'warn':'help')+'<div class="strip-b">'+html+'</div></div>';
    const hero='<div class="hero"><div class="hi">'+sau+' · '+UI.esc(data)+'</div><div class="big"><b>'+(dias>=0?dias:0)+'</b><span>'+(dias===1?'dia':'dias')+' para a prova</span></div>'+
      '<span class="wk">'+D.semanaTxt(t)+'</span></div>';
    const retif=Store.data.retificacao.conferida?'':strip('warn','<b>Retificação nº 05 ainda não conferida.</b><br>Compare com o Anexo II, o Anexo IV e o capítulo 6 antes de seguir o plano.<div>'+UI.btn({label:'Abrir cartão da Retificação',act:'goto',arg:'biblioteca/fontes',cls:'sm'})+'</div>');
    let avisos=Store.data.config.dataTeste?strip('info','Data de teste ativa. Para voltar à data real, abra Perfil › Dados e backup › Configurações.'):'';
    if(n===0) avisos+=strip('info','<b>O plano começa em '+D.plural(D.diff(t,D.mk([2026,12,14])),'dia','dias')+'.</b> Antes, faça o checklist de preparação.<div>'+UI.btn({label:'Abrir checklist de preparação',act:'goto',arg:'ferramentas/checklists',cls:'sm'})+'</div>');
    if(dw===0&&n>=1&&n<=10) avisos+=strip('info','<b>Domingo é de descanso.</b> Se quiser, faça só uma revisão leve.');
    if(fer) avisos+=strip(Store.data.retificacao.conferida?'warn':'info','<b>Dia leve ('+UI.esc(fer)+').</b> Proteja questões e revisão.');
    if(n===10) avisos+=strip('info','<b>Modo fechamento.</b> Na semana 10 não se estuda conteúdo novo.');
    /* cartão: plano de hoje, com o texto do roteiro do guia */
    const tm=D.tema(t), soRot=(tm.rot==='Mini-simulado'||tm.rot.indexOf('Revisão leve')===0); let corpo='<p><b>Hoje:</b> '+(soRot?UI.esc(tm.rot):D.disciplina(t))+'</p>';
    if(tm.rot&&!soRot) corpo+='<p><span class="tag">'+UI.esc(tm.rot)+'</span></p>';
    if(tm.itens.length) corpo+='<ul class="list">'+tm.itens.map(x=>'<li><div class="li" style="align-items:flex-start">'+UI.eixoTag(x[0])+'<div class="grow">'+UI.esc(x[1])+'</div></div></li>').join('')+'</ul>';
    else if(n>=1&&n<=10&&!tm.rot&&dw!==0) corpo+='<p class="sub">Sem tema de conteúdo neste dia. Use o tempo para pendências e pontos fracos.</p>';
    if(n>=1&&n<=10) corpo+='<p class="sub">Entrega da semana '+n+': '+UI.esc((Data.roteiro.semanas[n-1].entrega||[]).join(' '))+'</p>';
    const plano=UI.card({id:'h-plano',collapsed:true,sum:'Tema, itens e entrega do dia',title:'Plano de hoje',body:corpo+UI.btn({label:'Ver semana',act:'goto',arg:'roteiro/semanas',cls:'sm'})});
    /* três cartões de ritmo */
    const hs=D.horasSemana(t), seq=D.sequencia(t);
    const mini=(ic,lab,val,sub)=>'<div class="mini"><span class="mi">'+UI.ic(ic)+'</span><div><div class="s">'+lab+'</div><div class="v">'+val+'</div><div class="s">'+sub+'</div></div></div>';
    const minis='<div class="minis">'+mini('clock','Horas na semana',D.hh(hs)+' h','meta: 24 h')+mini('trend','Sequência',D.plural(seq,'dia','dias'),'domingo não quebra')+mini('target','Aprovação',Sim.media()==null?'25 a 35':String(Sim.media()),Sim.media()!=null?'média em 50':'acertos')+'</div>';
    /* blocos do dia em cartões com barra */
    const feitos=Data.blocos.filter((b,i)=>S.checks['blk'+i]).length;
    const red=(Foco.cansaco(iso)==='sim'&&[1,2].indexOf(Foco.energia(iso))>=0)?Foco.RED:null;
    const nx=Data.blocos.findIndex((b,i)=>!S.checks['blk'+i]&&(!red||red.indexOf(i)>=0));
    const dia=(Store.data.dias[iso]||{});
    const blocos=UI.card({id:'h-blocos',collapsed:true,sum:feitos+' de '+Data.blocos.length+' blocos feitos'+(dia.concluido?' · dia concluído':''),title:'Blocos do dia · 240 min',body:'<div class="bgrid">'+Data.blocos.map((b,i)=>{ const ok=S.checks['blk'+i];
        return '<div class="bcard'+(ok?' ok':'')+(i===nx?' next':'')+'"><div class="bt">'+UI.cbx('blk'+i,'Marcar '+b[0],ok)+'<div class="grow"><div class="t">'+b[0]+'</div><div class="s">'+b[1]+' min'+(ok?' · feito':'')+'</div></div>'+(i===nx?UI.tag('ok','Próximo'):'')+'</div>'+
          '<p class="sub">'+UI.esc(b[2])+'</p>'+UI.bar(ok?100:0,'teal')+UI.btn({label:ok?'Refazer bloco':'Iniciar bloco',icon:'play',act:'timer',arg:'bloco|'+i,cls:'sm'})+'</div>'; }).join('')+'</div>'+UI.btn({label:dia.concluido?'Reabrir o dia':'Concluir o dia',act:'concluir',cls:'sm'})});
    /* mesa do dia: uma coisa de cada vez; o resto fica recolhido */
    const atual=nx>=0?Data.blocos[nx]:null, depois=nx>=0?Data.blocos.slice(nx+1).find((b,k)=>!S.checks['blk'+(nx+1+k)]):null;
    const mesa='<section class="mesa" aria-label="Mesa do dia"><div class="passos" role="list" aria-label="Blocos do dia">'+Data.blocos.map((b,i)=>'<span role="listitem" class="passo'+(S.checks['blk'+i]?' ok':i===nx?' now':'')+'" aria-label="Bloco '+(i+1)+(S.checks['blk'+i]?', feito':i===nx?', agora':'')+'">'+(S.checks['blk'+i]?'✓':(i+1))+'</span>').join('')+'</div>'+
      (dia.concluido?'<div class="mesa-k">Dia concluído</div><h2 class="mesa-t">Dia concluído e salvo</h2><p class="mesa-d">'+(dia.pendencia?'Pendência anotada: '+UI.esc(dia.pendencia):'Bom descanso. Amanhã você retoma.')+'</p>':atual?'<div class="mesa-k">Agora · '+atual[1]+' min</div><h2 class="mesa-t">'+UI.esc(atual[0])+'</h2><p class="mesa-d">'+UI.esc(atual[2])+'</p>'+(depois?'<p class="mesa-n">Depois: '+UI.esc(depois[0])+'</p>':'<p class="mesa-n">Este é o último bloco.</p>'):'<div class="mesa-k">Dia completo</div><h2 class="mesa-t">Tudo feito por hoje</h2><p class="mesa-d">Conclua o dia ou faça uma revisão leve.</p>')+'</section>';
    return {first:hero, body:Bib.lembrete()+retif+avisos+mesa+plano+blocos+'<!--dia-->'+minis+Bib.status(), primary:!Sim.feitos().some(f=>f.modo==='diag')?pri('Fazer o diagnóstico','play','goto','treinar/simulado'):dia.concluido?pri('Reabrir o dia','check','concluir'):(nx>=0?pri('Iniciar: '+Data.blocos[nx][0],'play','timer','bloco|'+nx):pri('Concluir o dia','check','concluir'))}; },
  revisoes(){ return {body:UI.card({id:'h-rev',title:'Revisões de hoje',action:Rev.vencidas().length?'':UI.btn({label:'Ir ao Edital',act:'goto',arg:'edital/esp',cls:'sm'}),
      body:Rev.cardBody('aba')})+Rev.integradaCard()+
      UI.card({id:'h-pend',title:'Dias pendentes do roteiro',collapsed:true,sum:'Dias do roteiro que ficaram para trás.',action:UI.btn({label:'Abrir ajustes',act:'goto',arg:'roteiro/ajustes',cls:'sm'}),body:(function(){ const pd=D.pendentes(); return pd.length?'<ul class="list">'+pd.map(q=>'<li><div class="li" style="align-items:flex-start"><div class="grow"><div class="t">Semana '+q.n+' · '+Data.dias[q.i]+' '+D.dm(q.t)+'</div>'+(q.m?'<div class="s">'+UI.esc(q.m)+'</div>':'')+'</div>'+UI.btn({label:'Abrir semana',act:'open-sem',arg:String(q.n),cls:'sm'})+'</div></li>').join('')+'</ul>':UI.empty({em:'leaf',text:'Nenhum dia pendente. Se perder um dia, use “Perdi um dia” no Roteiro.'}); })()})+UI.card({id:'h-erros',title:'Erros do caderno para rever',collapsed:true,sum:'O caderno completo. As questões erradas também chegam como cartões, acima.',action:UI.btn({label:'Abrir erros',act:'goto',arg:'revisar/erros',cls:'sm'}),body:(function(){ const l=Err.paraRever(); if(!l.length) return UI.empty({em:'notebook',text:Err.lista().length?'Todos os erros do caderno já foram revisados.':'Nenhum erro registrado ainda. Anote o primeiro quando errar uma questão.'});
        return '<p class="sub">'+D.plural(l.length,'erro ainda não revisado','erros ainda não revisados')+'.</p><ul class="list">'+l.slice(0,5).map(e=>{ const f=findAssunto(e.a); return '<li><button type="button" class="li" data-act="goto" data-arg="revisar/erros"><div class="grow"><div class="t">'+UI.esc(f?f.a[1]:(e.origem||'Erro'))+'</div><div class="s">'+(Err.cl(e)?UI.tag(e.tipo===4?'warn':'nt','T'+(e.tipo+1)+' · '+UI.esc(Data.erros[e.tipo][0])):UI.tag('warn','A classificar'))+' '+Rev.dm(e.data)+'</div></div>'+UI.ic('go','go')+'</button></li>'; }).join('')+'</ul>'+(l.length>5?'<p class="note">E mais '+(l.length-5)+'. Veja todos em Revisar › Erros.</p>':''); })()}),
      primary:Rev.vencidas().length?pri('Começar revisões','refresh','goto','revisar/fila'):pri('Começar revisões','refresh','soon','',{disabled:true,reason:'Sem revisões vencidas hoje.'})}; },
  ritmo(){ const t=D.today(), hs=D.horasSemana(t), seq=D.sequencia(t), dsem=D.semanaDias(t).filter(d=>D.horasDia(D.iso(d))>0).length;
    const w=UI.card({id:'h-horas',title:'Horas da semana',body:'<p><b>'+D.hh(hs)+' h</b> de 24 h</p>'+UI.bar(Math.min(100,Math.round(hs/1440*100)),'viol')+'<p class="sub" style="margin-top:8px">Meta do guia: 4 horas por dia, 6 dias por semana.</p>'});
    const s=UI.card({id:'h-seq',title:'Sequência de dias estudados',body:'<div class="kpis"><div class="kpi"><b>'+seq+'</b><span>'+(seq===1?'dia seguido':'dias seguidos')+'</span></div><div class="kpi"><b>'+dsem+'</b><span>'+(dsem===1?'dia nesta semana':'dias nesta semana')+'</span></div></div><p class="sub">Domingo é de descanso e não quebra a sequência.</p>'});
    const f=UI.card({id:'h-faixa',title:'Faixa de aprovação',body:'<div class="meter" aria-label="Escala de acertos de 0 a 50"><i class="m" style="left:50%"></i><span class="a" style="left:50%">25 = mínimo</span><i class="m" style="left:70%"></i><span class="b" style="left:70%">35 = meta</span></div>'+
      '<p>Média de acertos nos simulados (em 50): <b>'+(Sim.media()==null?'—':Sim.media())+'</b></p><p class="sub">Metas sugeridas: Específicos 18, Português 10, Política de Saúde 7. Ajuste depois do diagnóstico.</p><p class="sub">25 acertos (50 pontos) habilitam. 35 acertos (70 pontos) é a meta de segurança do guia.</p>'});
    return {body:w+s+f, primary:pri('Fazer um simulado','treinar','goto','treinar/simulado')}; },
  prazos(){ const t=D.today(); const rows=Data.prazos.map(p=>{ const n=D.diff(t,D.mk(p[3])); const txt=n>0?'faltam '+D.plural(n,'dia','dias'):n===0?'é hoje':'prazo passou';
      return '<li><div class="li"><div class="grow"><div class="t">'+p[1]+'</div><div class="s">'+p[2]+'</div>'+UI.tag(n<0?'nt':'warn',txt)+'</div></div>'+UI.ck('pz-'+p[0],'feito')+'</li>'; }).join('');
    const paid=!!S.checks['inscricao-paga'];
    return {body:UI.card({id:'h-prazos',title:'Prazos oficiais',body:'<ul class="list">'+rows+'</ul>'})+
      UI.card({id:'h-paga',title:'Inscrição',body:UI.ck('inscricao-paga','Inscrição paga','Marque depois de pagar o boleto.')}),
      primary:paid?pri('Inscrição paga','check','toggle','inscricao-paga',{done:true}):pri('Marcar inscrição paga','check','toggle','inscricao-paga')}; }
};

/* ---------- visual do roteiro ---------- */
(function(){ const e=document.createElement('style'); e.textContent=
 '.rd-lista{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}'+
 '.rd{display:flex;gap:6px;align-items:flex-start;padding:12px 12px 12px 6px;border:1px solid rgba(127,127,140,.22);border-radius:16px}'+
 '.rd-hoje{border:2px solid #6a52e0;background:rgba(106,82,224,.10)}'+
 '.rd-corpo{flex:1;min-width:0}'+
 '.rd-abrir{display:flex;flex-direction:column;gap:10px;width:100%;padding:8px 0 0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}'+
 '.rd-top{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px}'+
 '.rd-seta{margin-left:auto;display:flex;opacity:.45}.rd-seta svg{width:18px;height:18px}'+
 '.rd-item{display:flex;flex-direction:column;align-items:flex-start;gap:4px}'+
 '.rd-txt{line-height:1.5;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}'+
 '.rd-hoje .rd-txt{-webkit-line-clamp:unset}'+
 '.rd-nota{font-size:var(--fs-s);opacity:.7}'+
 '.rd-acoes{margin-top:12px}'+
 '.rd-feito .rd-item{flex-direction:row;opacity:.6}.rd-feito .rd-item .tag{display:none}.rd-feito .rd-txt{-webkit-line-clamp:1}'+
 '.trail .tr-st:not(.tr-cur):not(.on) .tr-s{-webkit-line-clamp:1}'+
 '.trail .tr-next:not(.on) .tr-dots,.trail .tr-next:not(.on) .tr-f{display:none}'+
 '.md.md-rail{display:grid;grid-template-columns:76px minmax(0,1fr);gap:18px;align-items:start}'+
 '.md-rail>.md-list{width:auto;max-width:none;min-width:0;position:sticky;top:12px}'+
 '.semrail{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;align-items:center;gap:10px}'+
 '.semrail li{margin:0}'+
 '.rail-b{width:48px;height:48px;padding:0;border-radius:50%;border:2px solid rgba(127,127,140,.35);background:transparent;color:inherit;font:inherit;font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer}'+
 '.rail-b svg{width:20px;height:20px}'+
 '.rail-done .rail-b{background:rgba(106,82,224,.14);border-color:#6a52e0}'+
 '.rail-cur .rail-b{box-shadow:0 0 0 3px rgba(106,82,224,.30)}'+
 '.rail-on .rail-b{background:#4A35D0;border-color:#4A35D0;color:#fff}';
 document.head.appendChild(e); })();

/* ---------- fechamento: horas, questões e acertos da semana saem das atividades feitas na plataforma ---------- */
const Fech={
  auto(n){ const dias=[0,1,2,3,4,5,6].map(i=>D.iso(D.diaSem(n,i))), ok={}; dias.forEach(d=>{ ok[d]=1; });
    let h=0, q=0, ac=0; dias.forEach(d=>{ h+=D.horasDia(d); });
    Qz.todas().forEach(z=>(z.hist||[]).forEach(x=>{ if(ok[x.d]){ q++; if(x.ok) ac++; } }));
    Sim.feitos().forEach(x=>{ if(!ok[x.data]||!x.g||!x.r) return; for(const k in x.g){ if(!x.g[k]||!x.r[k]) continue; q++; if(x.r[k]===x.g[k]) ac+=(x.m&&x.m[k])?0.5:1; } });
    return {h:h,q:q,ac:ac}; },
  num(v){ return (Math.round(v*10)/10).toString().replace('.',','); },
  pn(v){ return parseFloat(String(v||'').replace(',','.'))||0; }
};

/* ---------- ROTEIRO ---------- */
Screens.roteiro={
semanas(){ const id=S.detail.roteiro, cur=D.semAtual();
    const SD=Store.data.semanas, tot=Data.roteiro.semanas.reduce((t,w,i)=>t+D.progSem(i+1),0);
    const resumo='<div class="tr-sum"><div class="tr-k">Você está na semana <b>'+cur+'</b> de 10</div><div class="s">'+tot+' de 60 dias marcados · faltam '+(60-tot)+'</div>'+UI.bar(Math.round(tot/60*100))+'</div>';
    const list=resumo+'<ol class="trail" aria-label="Trilha das 10 semanas">'+Data.roteiro.semanas.map((w,i)=>{ const n=i+1, k=D.progSem(n), sm=Data.semanas[i], tema=(w.esp&&w.esp.length)?w.esp[w.esp.length-1]:'', sx=SD[n]||{}, dd=sx.dias||{}, pd=sx.pend||{}, fal=6-k;
      const st=k===6?'done':n===cur?'cur':n<cur?'late':'next';
      const dots='<span class="tr-dots" role="img" aria-label="'+k+' de 6 dias">'+[0,1,2,3,4,5].map(j=>'<i class="'+(dd[j]?'on':pd[j]?'pd':'')+'"></i>').join('')+'</span>';
      const fim=st==='done'?'Concluída'+(sx.entrega?' · entrega feita':'')+(n===cur?' · semana atual':''):st==='cur'?'Você está aqui · '+(fal===1?'falta 1 dia':'faltam '+fal+' dias'):st==='late'?(fal===1?'Falta 1 dia':'Faltam '+fal+' dias'):(k?k+' de 6 dias':'Ainda não começou');
      return '<li class="tr-st tr-'+st+(id==='sem-'+n?' on':'')+'"><button type="button" class="tr-b" data-act="open" data-arg="sem-'+n+'"'+(n===cur?' aria-current="step"':'')+'><span class="tr-node">'+(st==='done'?UI.ic('check'):n)+'</span><span class="tr-body"><span class="tr-t">Semana '+n+' · '+sm[0]+'</span><span class="tr-s clamp2">'+(sm[1]?UI.esc(sm[1])+' · ':'')+UI.esc(tema)+'</span>'+dots+'<span class="tr-f">'+fim+'</span></span></button></li>'; }).join('')+'</ol>';
    const n=id?parseInt(id.slice(4),10):0, w=n?Data.roteiro.semanas[n-1]:null; let det;
    if(w){ const sm=Data.semanas[n-1], k=D.progSem(n), pend=((Store.data.semanas[n]||{}).pend)||{};
      const head='<div class="card"><div class="card-h"><div class="card-t"><h2>Semana '+n+' · '+sm[0]+'</h2></div></div><div class="card-b">'+(sm[1]?'<p>'+UI.tag('warn',sm[1])+'</p>':'')+'<div class="sub">'+k+' de 6 dias marcados</div>'+UI.bar(Math.round(k/6*100))+'</div></div>';
      const dias=Data.dias.map((nome,i)=>{ const t=D.diaSem(n,i), tm=D.tema(t), fer=D.feriado(t), pd=pend[i];
        const ehHoje=D.iso(t)===D.iso(D.today());
        const feito=!!S.checks['d'+n+'-'+i], passou=D.iso(t)<D.iso(D.today());
        const extras=(ehHoje?UI.tag('ok','Hoje'):'')+(tm.rot?UI.tag('alta',tm.rot):'')+(fer?UI.tag('warn',fer):'')+(pd?UI.tag('warn','Pendente'):'');
        let txt=tm.itens.map(x=>'<span class="rd-item">'+UI.eixoTag(x[0])+'<span class="rd-txt">'+UI.esc(x[1].replace(/^Seg \d\d\/\d\d: (.)/,(m,c)=>c.toUpperCase()))+'</span></span>').join('');
        if(i===5&&!tm.rot) txt+='<span class="rd-nota">Estudo de fonte dividido em 55 min de cada.</span>';
        if(pd&&pd.motivo) txt+='<span class="rd-nota">Motivo: '+UI.esc(pd.motivo)+'</span>';
        if(DiaD.tem(D.iso(t))) txt+='<span class="rd-nota">Com registro</span>';
        /* botões só onde há o que fazer: hoje, dia atrasado ou pendente */
        let acao=ehHoje?UI.btn({label:'Abrir o dia',style:'primary',act:'open-dia',arg:n+'|'+i,cls:'sm'}):'';
        if(pd) acao+=UI.btn({label:'Resolvi',act:'resolvi',arg:n+'|'+i,cls:'sm'});
        else if(ehHoje||(passou&&!feito)) acao+=UI.btn({label:'Perdi um dia',act:'perdi',arg:n+'|'+i,cls:'sm'});
        return '<li class="rd'+(ehHoje?' rd-hoje':'')+(feito&&!ehHoje?' rd-feito':'')+'">'+UI.cbx('d'+n+'-'+i,'Marcar '+nome,feito)+'<div class="rd-corpo"><button type="button" class="rd-abrir" data-act="open-dia" data-arg="'+n+'|'+i+'"><span class="rd-top"><b>'+nome+' · '+D.dm(t)+'</b>'+extras+'<span class="rd-seta">'+UI.ic('go')+'</span></span>'+txt+'</button>'+(acao?'<div class="row-btns rd-acoes">'+acao+'</div>':'')+'</div></li>'; }).join('');
      det=head+UI.card({id:'r-dias-'+n,title:'Os 6 dias',body:'<ul class="rd-lista">'+dias+'</ul>'})+
        UI.card({id:'r-ent-'+n,title:'Entrega da semana',body:'<p>'+UI.esc(w.entrega.join(' '))+'</p>'+UI.ck('ent'+n,'Entrega feita','Marque quando o quadro ou mapa estiver pronto.')+UI.field('Onde guardei a entrega (opcional)',UI.ta('','semanas.'+n+'.entregaObs'))})+
        UI.card({id:'r-intro-'+n,title:'Como ler o roteiro',collapsed:true,body:'<p class="note">'+UI.esc(Data.roteiro.intro)+'</p>'}); }
    else det='<div class="card"><div class="card-b">'+UI.empty({em:'notes',text:'Escolha uma semana para ver os 6 dias e a entrega.'})+'</div></div>';
    const isSem=/^sem-/.test(id||'')&&!!w;
    const rail='<ol class="semrail" aria-label="Semanas">'+Data.roteiro.semanas.map((x,i)=>{ const m=i+1, k=D.progSem(m); return '<li class="'+(k===6?'rail-done ':'')+(m===cur?'rail-cur ':'')+(m===n?'rail-on':'')+'"><button type="button" class="rail-b" data-act="open" data-arg="sem-'+m+'" aria-label="Semana '+m+', '+k+' de 6 dias"'+(m===n?' aria-current="true"':'')+' title="Semana '+m+'">'+((k===6&&m!==n)?UI.ic('check'):m)+'</button></li>'; }).join('')+'</ol>';
    return {md:{list:isSem?rail:list,rail:isSem,detail:det,has:!!w,title:'Semana '+n}, primary:w?pri('Fechar a semana','check','fechar-sem',String(n)):pri('Ir para a semana atual','go','open','sem-'+cur)}; },
  ajustes(){ const pd=D.pendentes();
    const lista=pd.length?'<ul class="list">'+pd.map(p=>'<li><div class="li" style="align-items:flex-start"><div class="grow"><div class="t">Semana '+p.n+' · '+Data.dias[p.i]+' '+D.dm(p.t)+'</div>'+(p.m?'<div class="s">'+UI.esc(p.m)+'</div>':'')+'</div>'+UI.btn({label:'Abrir semana',act:'open-sem',arg:String(p.n),cls:'sm'})+UI.btn({label:'Resolvi',act:'resolvi',arg:p.n+'|'+p.i,cls:'sm'})+'</div></li>').join('')+'</ul>':UI.empty({em:'leaf',text:'Nenhum dia pendente. Se perder um dia, registre aqui: nada é comprimido.'});
    return {body:UI.card({id:'r-pend',title:'Dias pendentes',body:lista})+UI.card({id:'r-aj',title:'Regras de ajuste do guia',body:'<ul class="list">'+Data.ajustes.map(a=>'<li><div class="li" style="align-items:flex-start"><div class="grow"><div class="t">'+a[0]+'</div><div class="note">'+a[1]+'</div></div></div></li>').join('')+'</ul>'}),
      primary:pri('Perdi um dia','warn','perdi')}; },
  fechamento(){ const cur=D.semAtual(), n=parseInt(S.sel.fechsem||cur,10), sd=Store.data.semanas[n]||{}, f=sd.fech||{}, P='semanas.'+n+'.fech.';
    const chips=UI.chips('fechsem',Data.roteiro.semanas.map((w,i)=>[String(i+1),'Semana '+(i+1)]),String(cur));
    const num=(k,lab)=>UI.field(lab,'<input type="number" inputmode="decimal" min="0" placeholder="0" data-store="'+P+k+'" value="'+UI.esc(f[k]||'')+'">');
    const r=f.r||{};
    const au=Fech.auto(n), eh=Fech.pn(f.horas), eq=parseInt(f.questoes,10)||0, ea=Fech.pn(f.acertos), tq=au.q+eq, ta=au.ac+ea, th=au.h+Math.round(eh*60);
    const lin=(t,v,sb)=>'<li><div class="li" style="align-items:flex-start"><div class="grow"><div class="t">'+t+'</div>'+(sb?'<div class="s">'+sb+'</div>':'')+'</div><b>'+v+'</b></div></li>';
    const resumo='<ul class="list">'+
      lin('Horas estudadas',D.hh(th)+' h','Meta: 24 h · na plataforma '+D.hh(au.h)+' h'+(eh?' + de fora '+Fech.num(eh)+' h':''))+
      lin('Questões resolvidas',String(tq),'Na plataforma '+au.q+(eq?' + de fora '+eq:''))+
      lin('Acertos',Fech.num(ta),'Na plataforma '+Fech.num(au.ac)+(ea?' + de fora '+Fech.num(ea):''))+
      lin('Aproveitamento',tq<3?'Sem dados suficientes':Math.round(ta/tq*100)+'%',tq<3?'Precisa de pelo menos 3 questões na semana.':'')+'</ul>';
    return {body:UI.card({id:'r-fech',title:'Semana '+n+' · '+Data.semanas[n-1][0],action:sd.fechado?UI.tag('media','Fechada em '+sd.fechado.split('-').reverse().join('/')):'',
        body:chips+resumo+'<p class="sub">Tudo o que você faz na plataforma entra sozinho: horas dos blocos marcados, questões do treino e dos simulados.</p>'})+
      UI.card({id:'r-fech-ext',title:'Estudo de fora (opcional)',collapsed:true,sum:'Livro, aula, questões de outros bancos.',body:'<div class="two">'+num('horas','Horas de fora')+num('questoes','Questões de fora')+'</div>'+num('acertos','Acertos de fora')+'<p class="sub">Preencha só o que você estudou fora da plataforma. O total acima soma os dois.</p>'})+
      UI.card({id:'r-fech9',title:'As 9 perguntas do controle semanal',body:Data.fechamento.map((q,i)=>UI.field((i+1)+'. '+q,'<textarea data-store="'+P+'r.'+i+'" placeholder="">'+UI.esc(r[i]||'')+'</textarea>')).join('')}),
      primary:pri('Salvar fechamento','check','fech-ok',String(n))}; }
};

/* ---------- EDITAL ---------- */
function avgOf(id){ const v=[0,1,2,3].map(i=>S.sel['dom:'+id+':'+i]).filter(x=>x!=null); return v.length?v.reduce((a,b)=>a+b,0)/v.length:null; }
function avgCls(a){ return a==null?'n':a<1?'r':a<2?'y':'g'; }
function avgTxt(a){ return a==null?'sem dados suficientes':(a.toFixed(1).replace('.',','))+(a<1?' · fraco':a<2?' · em construção':' · firme'); }
function findAssunto(id){ for(const k in Data.eixos){ const a=Data.eixos[k].assuntos.find(x=>x[0]===id); if(a) return {eixo:k,a}; } return null; }
function assuntoDetail(id){ const f=findAssunto(id); if(!f) return {body:'',primary:null}; const ex=Data.eixos[f.eixo]; const ds=S.dsub.edital={etapas:'visao',fichas:'caderno'}[S.dsub.edital]||S.dsub.edital||'visao'; let body='',primary=null,fab=null;
  const head='<div class="card ed-head accent-'+f.eixo+'"><div class="card-b"><div class="chips">'+UI.eixoTag(f.eixo)+UI.tag(f.a[2]==='Alta'?'alta':'media','Prioridade '+f.a[2])+'<span class="avg '+avgCls(avgOf(id))+'">Domínio: '+avgTxt(avgOf(id))+'</span></div><h2 class="ed-h2">'+f.a[1]+'</h2></div></div>';
  if(ds==='visao'){ const a=avgOf(id);
    const c=Data.conteudo[id]||{};
    const Qd=((window.CONTEUDO_EXTRA||{}).quadros||{})[id];
    body=head+(Qd?UI.card({id:'a-quadro-'+id,title:Qd.titulo,body:Qd.html}):'')+UI.card({id:'a-edital-'+id,title:'O que o edital pede',body:'<span class="ed-l">O edital diz</span>'+(c.edital||[]).map(q=>'<p class="ed-q">'+UI.esc(q)+'</p>').join('')+(c.complemento?'<div class="gu-b"><span class="ed-l">Complemento do guia</span><p>'+UI.esc(c.complemento)+'</p></div>':'<p class="sub">O guia não traz complemento para este assunto.</p>')})+
      UI.card({id:'a-dom-'+id,title:'Nota de domínio',action:'<span class="avg '+avgCls(a)+'" style="margin-right:8px">'+avgTxt(a)+'</span>',body:'<p class="note">As quatro notas são calculadas pelas suas respostas. Cada uma precisa de '+Auto.MIN+' respostas no assunto; antes disso aparece “sem dados suficientes”.</p><p class="sub">Recordar: flashcards e revisões · Diferenciar: Termo certo, Forca e Ordem certa · Aplicar: questões e simulados · Transferir: questões novas e simulados. Nota 0 = menos de 40% de acerto; 1 = 40% a 59%; 2 = 60% a 79%; 3 = 80% ou mais.</p>'+Auto.linhas(id)})+
      UI.card({id:'a-fazer-'+id,title:'O que você deve conseguir fazer',action:UI.tag('nt','Do guia'),body:'<p>'+UI.esc(c.fazer||'')+'</p>'})+
      UI.card({id:'a-fontes-'+id,title:'Fontes',action:UI.tag('nt','Do guia')+' '+UI.btn({label:'Biblioteca',act:'goto',arg:'biblioteca/fontes',cls:'sm'}),body:'<p>'+UI.esc(c.fontes||'')+'</p>'+Bib.doAssunto(c.fontes||'')+'</p><p class="note" style="margin-top:8px">Links e status de cada fonte: Biblioteca › Fontes.</p>'})+
      Cad.etapas(id)+Rev.cardAssunto(id)+DiaD.hist(id);

    primary=(Rev.hojeOk(id)?pri('Estudado hoje · desfazer','check','desmarcar',id):pri('Marcar estudado hoje','check','estudei',id)); }
  else if(ds==='caderno'){ body=head+Cad.tela(id)+Cad.ficha(id); fab=pri('Adicionar bloco','plus','cad','add:'+id+':end'); }
    else { const el=Err.lista().filter(e=>e.a===id); body=head+'<div class="row-btns" style="margin:0 0 12px">'+UI.btn({label:'Treinar questões deste assunto',act:'praticar',arg:id,style:'primary'})+'</div>'+UI.card({id:'a-er-'+id,title:'Erros ligados a este assunto',action:el.length?'<span class="tag nt" style="margin-right:12px">'+el.length+'</span>':'',body:el.length?'<ul class="list">'+el.map(Err.item).join('')+'</ul>':UI.empty({em:'notebook',text:'Nenhum erro deste assunto. Quando errar uma questão, registre aqui.'})}); fab=pri('Registrar erro','plus','novo','erro'); }
  const dsegItems=[['visao','Estudar'],['caderno','Anotar'],['erros','Praticar']];
  return {body,primary,fab,dseg:dsegItems,title:f.a[1],crumbExtra:ex.curto}; }
['esp','pol','por'].forEach(k=>{ Screens.edital=Screens.edital||{}; Screens.edital[k]=function(){ const ex=Data.eixos[k]; const id=S.detail.edital;
  const gd=a=>{ const v=avgOf(a[0]); return v==null?'v':v<2?'m':'c'; };
  const gl=a=>{ const c=gd(a); return '<span class="gl gl-'+c+'" role="img" aria-label="'+(c==='v'?'sem dados suficientes':c==='m'?'em construção':'firme')+'"></span>'; };
  const gav=Object.keys(Data.eixos).map(kk=>{ const e=Data.eixos[kk], n=e.assuntos.length, c=e.assuntos.filter(a=>gd(a)==='c').length, m=e.assuntos.filter(a=>gd(a)==='m').length, pc=Math.round(c/n*100), pm=Math.round(m/n*100), on=!S.gavFech&&kk===k;
    const body=on?'<div class="gv-b"><p class="note gv-ex">O círculo mostra a % de assuntos com nota firme (domínio médio de 2 ou mais, de 0 a 3). “Em construção” é nota abaixo de 2. “Sem nota” é assunto sem respostas suficientes para calcular.</p><ul class="list sel">'+e.assuntos.map(a=>'<li data-edli="'+a[0]+'" class="'+(id===a[0]?'on':'')+'"><button type="button" class="li" data-act="open" data-arg="'+a[0]+'">'+gl(a)+'<div class="grow"><div class="t">'+a[1]+'</div><div class="s">'+UI.tag(a[2]==='Alta'?'alta':'media',a[2])+' <span class="avg '+avgCls(avgOf(a[0]))+'" style="margin-left:4px">'+avgTxt(avgOf(a[0]))+'</span></div></div>'+UI.ic('go','go')+'</button></li>').join('')+'</ul></div>':'';
    return '<section class="gv gv-'+kk+(on?' on':'')+'"><button type="button" class="gv-h" data-act="gav" data-arg="'+kk+'" aria-expanded="'+on+'"><span class="gv-ring" style="--p:'+pc+'" aria-hidden="true"><b>'+pc+'%</b></span><span class="gv-t"><b>'+e.nome+'</b><span>'+n+' assuntos · '+e.q+' questões</span><span class="gv-seg" aria-hidden="true"><i class="c" style="width:'+pc+'%"></i><i class="m" style="width:'+pm+'%"></i></span><span class="gv-cnt" role="img" aria-label="'+c+' firmes, '+m+' em construção, '+(n-c-m)+' sem nota"><span class="p"><i class="gl gl-c"></i>'+c+' firme'+(c===1?'':'s')+'</span><span class="p"><i class="gl gl-m"></i>'+m+' em construção</span><span class="p"><i class="gl gl-v"></i>'+(n-c-m)+' sem nota</span></span></span>'+UI.ic('chev','gv-ch')+'</button>'+body+'</section>'; }).join('');
  const list='<label class="field" style="margin:0 0 12px"><span class="sr">Buscar no edital</span><input type="search" id="ed-q" data-edq="1" value="'+UI.esc(S.edq||'')+'" placeholder="Buscar no edital" aria-label="Buscar no edital"></label><div id="ed-res" aria-live="polite"></div>'+gav;
  const has=!!id&&!!findAssunto(id)&&findAssunto(id).eixo===k; const d=has?assuntoDetail(id):null;
  return {md:{list,detail:has?d.body:'<div class="card"><div class="card-b">'+UI.empty({em:'notes',text:'Escolha um assunto à esquerda para ver o edital, as etapas e o caderno.'})+'</div></div>',has,title:has?d.title:'',dseg:has?d.dseg:null},
    primary:has?d.primary:pri('Onde estudar agora?','edital','onde'), fab:has?d.fab:null}; }; });
Screens.edital.lacunas=function(){ const all=[]; for(const k in Data.eixos) Data.eixos[k].assuntos.forEach(a=>all.push({k,a}));
  const grid=Object.keys(Data.eixos).map(k=>'<h3 class="sec-h ed-sec">'+UI.eixoTag(k)+'</h3><div class="grid-gaps">'+Data.eixos[k].assuntos.map(a=>{ const v=avgOf(a[0]); return '<button type="button" class="tile '+avgCls(v)+'" data-act="open-edital" data-arg="'+k+'|'+a[0]+'"><b>'+a[1]+'</b><span class="sub">'+(v==null?'sem nota':avgTxt(v))+'</span></button>'; }).join('')+'</div>').join('');
  return {body:UI.card({id:'l-leg',title:'Mapa de lacunas',body:'<div class="legend"><span><i class="sw r"></i>Vermelho 0–1 (fraco)</span><span><i class="sw y"></i>Amarelo 1–2 (em construção)</span><span><i class="sw g"></i>Verde 2–3 (firme)</span><span><i class="sw n"></i>Sem nota</span></div>'+grid}),
    primary:pri('Onde estudar agora?','edital','onde')}; };

/* ---------- REVISAR ---------- */
Screens.revisar={
  fila(){ const v=Rev.vencidas();
    const P=[['erro','Questões erradas','refazer sem olhar'],['D1','Assuntos de 1 dia','estudados ontem'],['D7','Assuntos de 1 semana','estudados há 7 dias'],['D30','Assuntos de 1 mês','estudados há 30 dias']];
    const pil=k=>v.filter(x=>k==='erro'?x.ori==='erro':(x.ori!=='erro'&&x.tag===k));
    let sel=S.sel.pilha; if(!sel||!pil(sel).length){ const f=P.find(q=>pil(q[0]).length); sel=f?f[0]:(sel||'D1'); }
    const comCartas=P.filter(q=>pil(q[0]).length).length;
    const piles=comCartas<2?'':'<p class="sub rv-sub">Os cartões de hoje, separados pela origem. Toque numa pilha para trocar.</p><div class="pl-grid" role="group" aria-label="Pilhas da fila de revisão">'+P.filter(q=>pil(q[0]).length).map(q=>{ const n=pil(q[0]).length; return '<button type="button" class="pl pl-'+q[0]+(sel===q[0]?' on':'')+(n?'':' vz')+(n>2?' s3':n>1?' s2':'')+'" data-act="chip" data-g="pilha" data-v="'+q[0]+'" aria-pressed="'+(sel===q[0])+'"><b>'+n+'</b><span class="pl-n">'+q[1]+'</span><span class="pl-s">'+(n?q[2]:'vazia')+'</span></button>'; }).join('')+'</div>';
    const resp=UI.card({id:'v-resp',title:'Como responder',collapsed:true,sum:'O que cada resposta faz com a revisão.',body:'<div class="row-btns"><span class="tag alta">Errei</span><span class="tag warn">Com dúvida</span><span class="tag ok">Acertei</span></div><p class="note" style="margin-top:8px"><b>Errei:</b> o item volta amanhã. <b>Com dúvida:</b> volta no mesmo intervalo do item (D+1, D+7 ou D+30). <b>Acertei:</b> conclui esta revisão.</p><p class="note">D+1, D+7 e D+30 são as revisões 1, 7 e 30 dias depois de estudar o assunto.</p>'});
    const lista=pil(sel), x=(S.revSel&&lista.find(q=>Rev.chave(q)===S.revSel))||lista[0];
    if(!x) return {body:piles+UI.card({id:'v-fila',title:'Revisões de hoje',body:Rev.cardBody('fila')})+resp,primary:pri('Virar o cartão','refresh','soon','',{disabled:true,reason:'Nada para revisar hoje.'})};
    const f=findAssunto(x.a), c=Data.conteudo[x.a]||{}, key=Rev.chave(x), show=S.revShow===key, nv=Rev.nivel(x.tag), late=D.diff(D.mk(D.parse(x.prox)),D.today())>0;
    const nome=(P.find(q=>q[0]===sel)||P[0])[1];
    const ers=x.ori==='erro'?Rev.erros(x).filter(e=>Err.snapDe(e)):[];
    const frente='<div class="chips">'+UI.eixoTag(f.eixo)+UI.tag(late?'warn':'rev',Rev.depois[x.tag])+'</div><h3 class="rv-h">'+UI.esc(f.a[1])+'</h3><p class="sub"><b>Por que está aqui:</b> '+(x.ori==='erro'?'você errou '+(ers.length?D.plural(ers.length,'questão','questões')+' deste assunto':'uma questão deste assunto')+' em '+Rev.dm(x.base):'você estudou este assunto em '+Rev.dm(x.base))+'. Hoje é a revisão de '+Rev.depois[x.tag]+'.'+(late?' Venceu há '+D.plural(D.diff(D.mk(D.parse(x.prox)),D.today()),'dia','dias')+'.':'')+'</p>'+
      (ers.length?'<div class="strip info">'+UI.ic('help')+'<div class="strip-b"><b>Refaça sem olhar.</b> Escolha a alternativa de cabeça, ou no papel. Depois vire o cartão para conferir o gabarito e a justificativa.</div></div>'+ers.map(Err.qfrente).join('<hr style="border:0;border-top:1px solid var(--line);margin:16px 0">'):
      '<div class="strip info">'+UI.ic('help')+'<div class="strip-b"><b>'+UI.esc(nv[0])+':</b> '+UI.esc(nv[1])+'<br>Responda de cabeça, ou no papel, antes de virar o cartão.</div></div>');
    const verso='<p class="fz-k">Conferência</p><h3 class="rv-h rv-h0">'+UI.esc(f.a[1])+'</h3>'+(ers.length?ers.map(Rev.versoErro).join('<hr style="border:0;border-top:1px solid var(--line);margin:16px 0">')+'<p class="note" style="margin-top:12px">Se errou de novo, diga “Errei”: o cartão volta amanhã.</p>':'<p><b>O que conferir:</b> '+UI.esc(c.fazer||'')+'</p>')+'<p class="sub" style="margin:12px 0">Como foi?</p><div class="row-btns rv-resp">'+UI.btn({label:'Errei',style:'danger',act:'rev-resp',arg:key+'~errei'})+UI.btn({label:'Com dúvida',act:'rev-resp',arg:key+'~duvida'})+UI.btn({label:'Acertei',act:'rev-resp',arg:key+'~acertei'})+'</div>';
    const cartao='<div class="fz-wrap"><div class="fz '+(show&&!ers.length?'fz-v':'fz-f')+'"><div class="fz-in">'+(show?verso:frente)+'</div></div></div><div class="row-btns" style="margin-top:12px">'+UI.btn({label:'Abrir o assunto',act:'open-edital',arg:f.eixo+'|'+x.a,cls:'sm'})+'</div>';
    return {body:piles+UI.card({id:'v-fila',title:nome+' · cartão '+(lista.indexOf(x)+1)+' de '+lista.length,action:'<span class="tag nt" style="margin-right:12px">'+D.plural(v.length,'restante','restantes')+' hoje</span>',body:cartao})+resp,
      primary:show?null:pri('Virar o cartão','refresh','rev-show',key)}; },
  cards(){ return {body:UI.card({id:'v-cards',title:'Meus flashcards',body:UI.empty({em:'cards',text:'Nenhum flashcard ainda. Crie um com frente e verso, ou gere a partir de uma ficha.'})}),fab:pri('Novo flashcard','plus','novo','flashcard')}; },
  erros(){ const all=Err.lista(), fs=S.sel.ef||'todos', fa=S.sel.efa||'', ft=S.sel.eft||'';
    const l=all.filter(e=>(fs!=='nrev'||!e.rev)&&(fs!=='vd'||e.vd)&&((fs!=='simulado'&&fs!=='treino')||e.fonte===fs)&&(fs!=='clas'||!Err.cl(e))&&(!fa||e.a===fa)&&(ft===''||String(e.tipo)===ft));
    const filt=UI.card({id:'v-filt',title:'Filtros',body:UI.chips('ef',[['todos','Todos'],['nrev','Não revisado'],['vd','Ver depois'],['clas','A classificar'],['simulado','Simulado'],['treino','Treino']],'todos')+
      '<div class="two" style="margin-top:12px">'+UI.field('Assunto','<select data-sel="efa">'+Err.opcoes(fa).replace('Escolha o assunto','Todos os assuntos')+'</select>')+
      UI.field('Tipo de erro','<select data-sel="eft"><option value="">Todos os tipos</option>'+Data.erros.map((t,i)=>'<option value="'+i+'"'+(ft===String(i)?' selected':'')+'>'+UI.esc(t[0])+'</option>').join('')+'</select>')+'</div>'});
    const lista=UI.card({id:'v-lista',title:'Caderno de erros',action:all.length?'<span class="tag nt" style="margin-right:12px">'+l.length+' de '+all.length+'</span>':'',
      body:!all.length?UI.empty({em:'notebook',text:'Nenhum erro registrado ainda. Os erros de simulados e treinos entram aqui sozinhos. Os de outras fontes você registra no botão abaixo.',label:'Registrar o primeiro erro',act:'novo',arg:'erro'}):
        l.length?'<ul class="list">'+l.map(Err.item).join('')+'</ul>':UI.empty({em:'search',text:'Nenhum erro com esses filtros.',label:'Limpar filtros',act:'erro-limpa'})});
    const pt=Data.erros.map((t,i)=>all.filter(e=>e.tipo===i).length), pe=['esp','pol','por'].map(k=>all.filter(e=>{ const f=findAssunto(e.a); return f&&f.eixo===k; }).length);
    const graf=UI.card({id:'v-graf',title:'Erros por tipo',body:Err.chart(pt,Data.erros.map((e,i)=>'T'+(i+1)),'Erros por tipo',['var(--c-rev)','var(--c-evo)','var(--c-prog)','var(--c-rosa)','var(--c-du)'])+'<p class="note" style="margin-top:8px">T1 a T5 seguem a lista abaixo. “Acertei por chute” (T5) conta como erro para fins de revisão. Erros ainda “a classificar” não entram neste gráfico.</p>'})+
      UI.card({id:'v-graf2',title:'Erros por eixo',body:Err.chart(pe,['Específicos','Política de Saúde','Português'],'Erros por eixo',['var(--esp)','var(--pol)','var(--por)'])});
    const tipos=UI.card({id:'v-tipos',title:'Os 5 tipos de erro e como corrigir',collapsed:true,sum:'T1 a T5, com o corretivo de cada tipo.',body:'<ul class="list">'+Data.erros.map((e,i)=>'<li><div class="li" style="align-items:flex-start"><div class="grow"><div class="t">T'+(i+1)+' · '+e[0]+'</div><div class="s">'+e[1]+'</div><div class="note"><b>Corrigir:</b> '+e[2]+'</div></div></div></li>').join('')+'</ul>'});
    return {body:filt+lista+graf+tipos,fab:pri('Registrar erro','plus','novo','erro')}; }
};

/* ---------- TREINAR ---------- */
Screens.treinar={
  questoes(){ return {body:'<div class="strip info">'+UI.ic('help')+'<div class="strip-b">Questão <b>autoral</b> não prova que a banca cobra o tema. Por isso cada questão leva a etiqueta “oficial” ou “autoral”.</div></div>'+
      UI.card({id:'t-q',title:'Meu banco de questões',body:'<label class="field"><span class="sr">Buscar questão</span><input type="search" placeholder="Buscar questão" aria-label="Buscar questão"></label>'+UI.chips('qf',[['todas','Todas'],['oficial','Oficial'],['autoral','Autoral']],'todas')+
        UI.empty({em:'pencil',text:'A plataforma não traz questões prontas. Adicione as suas, com origem (ano, banca, cargo, número).'})}),fab:pri('Nova questão','plus','novo','questao')}; },
  treino(){ return {body:UI.card({id:'t-cfg',title:'Montar o treino',body:UI.field('Eixo',UI.chips('te',[['todos','Todos'],['esp','Específicos'],['pol','Política de Saúde'],['por','Português']],'todos'))+
      UI.field('Assunto','<select><option>Todos os assuntos</option></select>')+UI.field('Quantidade',UI.chips('tq',[['5','5'],['10','10'],['20','20']],'10'))+
      '<p class="note">Você escreve uma justificativa curta antes de ver o gabarito. Depois analisa todas as alternativas.</p>'}),
      primary:pri('Começar treino','play','soon','',{disabled:true,reason:'Adicione ao menos 1 questão para treinar.'})}; },
  simulado(){ const run=Sim.tela(); if(run) return run; const m=S.sel.modo||(Sim.feitos().some(f=>f.modo==='diag')?'mini':'diag'); return {body:UI.card({id:'t-modo',title:'Escolha o simulado',body:'<ul class="list sel">'+Data.modos.concat(Sim.provas().map(v=>[v.id,'Prova '+v.p,v.t+' questões em '+Math.round(v.t*3.6)+' min',v.n.esp+' Específicos · '+v.n.por+' Português · '+v.n.pol+' Política de Saúde'])).map(x=>'<li class="'+(m===x[0]?'on':'')+'"><button type="button" class="li" data-act="chip" data-g="modo" data-v="'+x[0]+'" aria-pressed="'+(m===x[0])+'"><div class="grow"><div class="t">'+x[1]+' · '+x[2]+'</div><div class="s">'+x[3]+'</div></div>'+(m===x[0]?UI.ic('check'):'')+'</button></li>').join('')+'</ul>'+
      '<p class="note" style="margin-top:8px">Ritmo: 3 min 36 s por questão. Sem questões suas, o simulado vira uma folha de respostas em branco com cronômetro.</p>'})+
      UI.card({id:'t-cal',title:'Calendário dos simulados do guia',body:'<ul class="list">'+Data.simulados.map(s=>'<li><div class="li"><div class="grow"><div class="t">'+s[0]+'</div><div class="s">'+s[1]+'</div></div></div></li>').join('')+'</ul>'}),
      primary:pri('Iniciar simulado','play','sim','iniciar')}; },
  resultados(){ return {body:'<div class="dz">'+Sim.resultado()+Dz.painel()+'<div class="row-btns">'+UI.btn({label:'Ver desempenho geral',act:'goto',arg:'desempenho/resumo'})+'</div></div>',
      primary:pri('Fazer um simulado','treinar','goto','treinar/simulado')}; }
};

/* ---------- FERRAMENTAS ---------- */
Screens.ferramentas={
  fichas(){ const id=S.detail.ferramentas; const list='<ul class="list sel"><li class="'+(id==='ficha-modelo'?'on':'')+'"><button type="button" class="li" data-act="open" data-arg="ficha-modelo"><div class="grow"><div class="t">Modelo de ficha (vazio)</div><div class="s">Campos do guia</div></div>'+UI.ic('go','go')+'</button></li></ul>';
    const det=id?UI.card({id:'f-form',title:'Ficha de estudo',body:Data.ficha.map(f=>UI.field(f,UI.ta())).join('')+'<div class="field"><span>Nota de domínio (0 a 3)</span><div class="sub">Calculada pelas suas respostas. Veja em Visão geral.</div></div>'+UI.field('Próximas revisões','<div class="two"><input type="text" placeholder="D+1" aria-label="D+1"><input type="text" placeholder="D+7" aria-label="D+7"></div>','D+30 só para conteúdos das semanas 1 a 5.')}):
      '<div class="card"><div class="card-b">'+UI.empty({em:'notes',text:'Abra o modelo para ver os campos da ficha.'})+'</div></div>';
    return {md:{list:UI.card({id:'f-list',title:'Minhas fichas',body:list}),detail:det,has:!!id,title:'Ficha de estudo'},fab:pri('Nova ficha','plus','novo','ficha')}; },
  quadros(){ return {body:UI.card({id:'q-modelos',title:'Modelos prontos',body:'<div class="chips">'+Data.modelos.map(m=>'<button type="button" class="chip" data-act="soon" data-arg="Os modelos entram na versão 2.">'+m+'</button>').join('')+'</div>'})+
      UI.card({id:'q-campos',title:'Os 7 campos do quadro',body:'<ul class="list">'+Data.campos.map(c=>'<li><div class="li" style="align-items:flex-start"><div class="grow"><div class="t">'+c[0]+'</div><div class="s">'+c[1]+'</div></div></div></li>').join('')+'</ul>'})+
      UI.card({id:'q-meus',title:'Meus quadros',body:UI.empty({em:'puzzle',text:'Nenhum quadro ainda. As colunas são as abordagens ou autores que você escolher.'})}),primary:pri('Novo quadro','plus','novo','quadro')}; },
  normas(){ return {body:UI.card({id:'n-lista',title:'Normas citadas no edital',body:'<p class="note">Cada norma terá: o que regula, o campo “li o texto vigente em…” e o link.</p><ul class="list">'+Data.normas.map(n=>'<li><div class="li"><div class="grow"><div class="t">'+n[0]+'</div></div>'+UI.eixoTag(n[1])+'</div></li>').join('')+'</ul>'})}; },
  cron(){ const i0=Math.max(0,Data.blocos.findIndex((b,i)=>!S.checks['blk'+i]));
    const ctr=(a)=>'<div class="row-btns" style="justify-content:center">'+UI.btn({label:'Iniciar',icon:'play',act:'timer',arg:a})+'</div>';
    return {body:UI.card({id:'c-foco',title:'Blocos de Hoje',body:'<p class="sub">Escolha um bloco. Ao terminar, ele se marca sozinho em Hoje e soma as horas.</p><div class="row-btns" style="flex-wrap:wrap">'+Data.blocos.map((b,i)=>UI.btn({label:b[0]+' · '+b[1]+' min',icon:'play',act:'timer',arg:'bloco|'+i,cls:'sm'})).join('')+'</div>'})+
      UI.card({id:'c-q',title:'Questão',body:'<div class="timer">03:36</div>'+ctr('questao')})+
      UI.card({id:'c-livre',title:'Livre',body:'<div class="timer">00:00</div>'+ctr('livre')}),
      primary:pri('Iniciar '+Data.blocos[i0][0].toLowerCase(),'play','timer','bloco|'+i0)}; },
  notas(){ return {body:UI.card({id:'no-l',title:'Anotações rápidas',body:'<label class="field"><span class="sr">Buscar anotação</span><input type="search" placeholder="Buscar anotação" aria-label="Buscar anotação"></label>'+UI.empty({em:'notes',text:'Nenhuma anotação ainda. Escreva uma e marque com o assunto.'})}),fab:pri('Nova anotação','plus','novo','nota')}; },
  checks(){ const mk=(id,t,items,col)=>UI.card({id:'ck-'+id,title:t,collapsed:col,body:items.map((x,i)=>UI.ck('ck:'+id+':'+i,x)).join('')});
    return {body:mk('prep','Preparação do dia 1',Data.checks.prep,false)+mk('prova','Dia da prova',Data.checks.prova,true)+mk('fonte','Confiabilidade de fonte',Data.checks.fonte,true)}; },
  diario(){ return Dia.tela(); }
};

/* ---------- BIBLIOTECA ---------- */
Screens.biblioteca={
  fontes(){ const r=Store.data.retificacao; return {body:UI.card({id:'b-ret',title:'Retificação nº 05',action:UI.tag(r.conferida?'ok':'warn',r.conferida?'conferida':'não conferida'),
      body:'<p class="note">Publicada em 09/12/2026. O guia não leu esse documento. Compare com o Anexo II, o Anexo IV e o capítulo 6.</p><p><a class="lnk" href="https://portal.jandira.sp.gov.br/concurso/60" target="_blank" rel="noopener">Abrir a página da Prefeitura '+UI.ic('ext')+'</a> '+UI.tag('ok','confirmado em 13/12/2026')+'</p>'+
        UI.field('Conferida em','<input type="date" value="'+UI.esc(r.data)+'" data-store="retificacao.data">')+UI.field('Observações',UI.ta('O que mudou, se mudou.').replace('<textarea','<textarea data-store="retificacao.obs"').replace('></textarea>','>'+UI.esc(r.obs)+'</textarea>'))})+
      UI.card({id:'b-links',title:'Fontes e portais',body:'<ul class="list">'+Data.links.map((l,i)=>Bib.link(i)).join('')+'</ul>'})+
      Bib.cards14()+
      UI.card({id:'b-g5',title:'Hierarquia de fontes e confiabilidade',collapsed:true,body:Bib.blocos(Data.guia[5])}),
      primary:r.conferida?pri('Desmarcar conferência','check','retif'):pri('Marcar Retificação nº 05 como conferida','check','retif')}; },
  livros(){ return {body:Bib.card14(3,false)+UI.card({id:'b-liv',title:'Livros do guia',body:UI.chips('lf',[['todos','Todos'],['gratis','Gratuito'],['emp','Empréstimo'],['sem','Sem versão gratuita']],S.sel.lf||'todos')+Bib.livros()})}; },
  prova(){ return {body:UI.card({id:'p-reg',title:'Regras da prova',body:Bib.blocos(Data.guia[1])})+
      Screens.hoje.prazos().body}; },
  backup(){ return {body:UI.card({id:'bk-b',title:'Backup',body:'<p>Último backup: <b>'+(Store.data.backup.ultimo?Store.data.backup.ultimo.split('-').reverse().join('/'):'nunca')+'</b></p>'+UI.btn({label:'Copiar backup',act:'bib',arg:'copiar'})+'<textarea id="bk-out" readonly hidden></textarea>'+UI.field('Colar backup','<textarea id="bk-in" placeholder="Cole aqui o texto copiado"></textarea>')+'<div class="row-btns">'+UI.btn({label:'Restaurar',act:'bib',arg:'ler'})+'</div>'})+
      UI.card({id:'bk-c',title:'Configurações',body:UI.field('Seu nome','<input type="text" autocomplete="off" placeholder="Como devo chamar você?" data-store="config.nome" value="'+UI.esc(Store.data.config.nome)+'">')+UI.field('Data da prova','<input type="date" data-store="config.dataProva" value="'+UI.esc(Store.data.config.dataProva)+'">')+
        UI.field('Data de teste (só para conferir o plano)','<input type="date" data-store="config.dataTeste" value="'+UI.esc(Store.data.config.dataTeste||'')+'">','Deixe vazio para usar a data de hoje.')+'<div class="row-btns" style="margin:0 0 12px">'+UI.btn({label:'Usar a data real',act:'datareal',cls:'sm'})+'</div>'+'<div class="switch"><span>Sons ao terminar um bloco</span>'+UI.cbx('sons','Sons ligados',S.checks.sons!==false)+'</div>'+'<div class="row-btns" style="margin-top:12px">'+UI.btn({label:'Rever o tour',act:'tour'})+'</div>'})+
      UI.card({id:'bk-st',title:'Salvamento e conteúdo do guia',body:'<ul class="list">'+
        '<li><div class="li"><div class="grow"><div class="t">Salvamento neste aparelho</div><div class="s">'+(Store.ok?'Funcionando. Última gravação: '+(Store.lastSave?new Date(Store.lastSave).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'nenhuma ainda nesta abertura')+'.':'Com falha: o que você marcar vale só até fechar a página.')+'</div></div>'+UI.tag(Store.ok?'ok':'warn',Store.ok?'funcionando':'com falha')+'</div></li>'+
        '<li><div class="li"><div class="grow"><div class="t">Conteúdo do guia dentro da plataforma</div><div class="s">'+Data.roteiro.semanas.length+' semanas · '+Object.keys(Data.conteudo).length+' assuntos com texto do edital · '+Data.normas.length+' normas · '+Data.blocos.length+' blocos do dia ('+Data.blocos.reduce((a,b)=>a+b[1],0)+' min)</div></div></div></li></ul>'})+
      UI.card({id:'bk-s',title:'Sobre e limites',collapsed:true,body:Data.apoio.s17.map((x,k)=>'<p'+(k===Data.apoio.s17.length-1?' class="note"':'')+'>'+UI.esc(x)+'</p>').join('')})+
      UI.card({id:'bk-d',title:'Apagar tudo',collapsed:true,body:'<p class="note">Apaga todos os dados deste aparelho. Só use depois de copiar o backup.</p>'+UI.btn({label:'Apagar todos os dados',style:'danger',act:'apagar'})}),
      primary:pri('Copiar backup','copy','bib','copiar')}; }
};

/* =========================================================
   MÓDULO App — navegação e desenho da tela
   ========================================================= */
/* ===== ETAPA 10: caderno, fichas, quadros e normas ===== */
const Cad={
  T:{titulo:'Título',texto:'Texto livre',lista:'Lista de marcar',destaque:'Destaque',quadro:'Quadro',fonte:'Fonte'},
  K:['importante','dúvida','cai na prova?'], cor:{esp:'#4A35D0',pol:'#4A35D0',por:'#8B78F5'},
  bt:(label,arg,cls)=>'<button type="button" class="bt-c '+(cls||'')+'" data-act="cad" data-arg="'+arg+'">'+label+'</button>',
  inp:(path,v,ph)=>'<input type="text" data-store="'+path+'" value="'+UI.esc(v||'')+'" placeholder="'+ph+'" aria-label="'+ph+'">',
  novo(t){ return t==='lista'?{t,itens:[{x:'',ok:false}]}:t==='quadro'?{t,cel:[['',''],['','']]}:t==='destaque'?{t,k:0,x:''}:{t,x:''}; },
  blocos(id){ let l=Store.getp(['cadernos',id]); if(l) return l; const c=Data.conteudo[id]||{};
    l=[{t:'texto',h:'Meu resumo',x:''},{t:'destaque',h:'Dúvidas',k:1,x:''},{t:'erros',h:'Erros ligados'}];
    Store.setp(['cadernos',id],l,true); return l; },
  corpo(b,p,id,i){ const a=id+':'+i;
    if(b.t==='titulo') return Cad.inp(p+'x',b.x,'Título');
    if(b.t==='texto') return UI.ta('Escreva aqui',p+'x');
    if(b.t==='destaque') return '<div>'+Cad.K.map((k,n)=>Cad.bt(k,'k:'+a+':'+n,b.k===n?'on':'')).join('')+'</div><div class="hl h'+b.k+'">'+UI.ta('Escreva aqui',p+'x')+'</div>';
    if(b.t==='fonte') return Cad.inp(p+'x',b.x,'Título da fonte')+Cad.inp(p+'url',b.url,'Link (https://…)')+(/^https?:\/\//.test(b.url||'')?'<a class="lnk" target="_blank" rel="noopener" href="'+UI.esc(b.url)+'">Abrir link</a> '+Bib.tagUrl(b.url):'');
    if(b.t==='lista') return b.itens.map((it,n)=>'<div class="lin">'+Cad.bt(it.ok?'✓':'','ok:'+a+':'+n,'chk'+(it.ok?' on':''))+Cad.inp(p+'itens.'+n+'.x',it.x,'Item')+Cad.bt('×','tira:'+a+':'+n)+'</div>').join('')+Cad.bt('+ Item','item:'+a);
    if(b.t==='quadro') return '<div class="tb"><table>'+b.cel.map((r,y)=>'<tr>'+r.map((v,x)=>'<td>'+Cad.inp(p+'cel.'+y+'.'+x,v,'Célula')+'</td>').join('')+'</tr>').join('')+'</table></div>'+[['+ Linha','l+'],['− Linha','l-'],['+ Coluna','c+'],['− Coluna','c-']].map(q=>Cad.bt(q[0],q[1]+':'+a)).join('');
    const e=Err.lista().filter(e=>e.a===id); return e.length?'<ul class="list">'+e.map(Err.item).join('')+'</ul>':'<p class="sub">Nenhum erro deste assunto.</p>'; },
  resumo(b,id){ const t=s=>{ s=String(s||'').replace(/\s+/g,' ').trim(); return s.length>90?s.slice(0,90)+'…':s; };
    if(b.t==='lista'){ const n=(b.itens||[]).filter(x=>x.ok).length; return n+' de '+(b.itens||[]).length+' itens marcados'; }
    if(b.t==='quadro') return (b.cel||[]).length+' linhas × '+((b.cel||[])[0]||[]).length+' colunas';
    if(b.t==='fonte') return t(b.x||b.url);
    if(b.t==='erros'){ const n=Err.lista().filter(e=>e.a===id).length; return n?n+(n===1?' erro ligado':' erros ligados'):'Nenhum erro deste assunto'; }
    return t(b.x); },
  /* três partes fixas: minhas anotações (escreve direto), fontes e consulta ao edital; os dados não mudam */
  tela(id){ const l=Cad.blocos(id), cor=Cad.cor[findAssunto(id).eixo], g={nota:'',fonte:'',ed:''};
    l.forEach((b,i)=>{ const a=id+':'+i, nome=UI.esc(b.h||Cad.T[b.t]||'Bloco'), mais=Cad.bt('Mais','mais:'+a).replace('<button','<button aria-label="Mais ações: '+nome+'"');
      const caixa=(extra,corpo)=>'<div class="blk cad" style="border-left:5px solid '+cor+'"><div class="cad-h"><b>'+nome+'</b>'+extra+mais+'</div>'+corpo+'</div>';
      if(b.h==='O que o edital pede'||b.h==='O que devo conseguir fazer') g.ed+=caixa(Cad.bt('Editar','bl:'+a),'<p class="sub" style="white-space:pre-line">'+UI.esc(b.x||'')+'</p>');
      else if(b.t==='fonte') g.fonte+=caixa(Cad.bt('Editar','bl:'+a),'<p class="sub">'+UI.esc(b.x||'Sem título')+'</p>'+(/^https?:\/\//.test(b.url||'')?'<a class="lnk" target="_blank" rel="noopener" href="'+UI.esc(b.url)+'">Abrir link</a>':''));
      else if(b.t==='erros'){ if(Err.lista().some(e=>e.a===id)) g.nota+=caixa(Cad.bt('Abrir','bl:'+a),'<p class="sub">'+UI.esc(Cad.resumo(b,id))+'</p>'); }
      else if(b.t==='desenho') g.nota+=caixa(Cad.bt(b.fechado?'Abrir':'Recolher','fecha:'+a),b.fechado?'':Cad.corpo(b,'cadernos.'+id+'.'+i+'.',id,i));
      else g.nota+=caixa('',Cad.corpo(b,'cadernos.'+id+'.'+i+'.',id,i)); });
    const h=t=>'<h3 class="sec-h" style="font-size:var(--fs-b);margin:16px 0 8px">'+t+'</h3>';
    return (Cad.lixo&&Cad.lixo.id===id?Cad.bt('Desfazer apagar','volta:'+id):'')+
      h('Minhas anotações')+(g.nota||'<p class="sub">Toque em “Adicionar bloco” para começar.</p>')+
      h('Fontes (vídeos, artigos, livros)')+(g.fonte||'<p class="sub">Nenhuma fonte salva. Registre na tela Hoje.</p>')+
      (g.ed?'<details style="margin-top:16px"><summary><b>Consultar o que o edital pede</b></summary>'+g.ed+'</details>':''); },
  blocoJanela(id,i){ const b=Cad.blocos(id)[i]; if(!b) return;
    UI.sheet({title:b.h||Cad.T[b.t],body:'<div data-rr="1"><div data-cb="'+id+':'+i+'">'+Cad.corpo(b,'cadernos.'+id+'.'+i+'.',id,i)+'</div></div><p class="note">O texto é salvo enquanto você digita.</p><div class="row-btns">'+UI.btn({label:'Concluir',act:'close',style:'primary'})+'</div>'}); },
  ficha(id){ const campos=Data.ficha.map((f,i)=>/^(Assunto|Nota|Próximas)/i.test(f)?-1:i).filter(i=>i>=0), v=(Store.data.fichas||{})[id]||{}, n=campos.filter(i=>String(v[i]||'').trim()).length;
    const P=((window.CONTEUDO_EXTRA||{}).fichas||{})[id];
    if(P) return UI.card({id:'f-'+id,title:'Ficha: '+findAssunto(id).a[1],body:[1,2,3,4].map(i=>'<p style="white-space:pre-line;margin-bottom:12px"><b>'+UI.esc(Data.ficha[i])+'</b><br>'+UI.esc(v[i]!==undefined?v[i]:P[i])+'</p>').join('')+UI.btn({label:'Editar ou completar',act:'cad',arg:'fw:'+id,style:'secondary'})});
    return UI.card({id:'f-'+id,title:'Ficha: '+findAssunto(id).a[1],body:'<p class="sub">'+n+' de '+campos.length+' campos preenchidos.</p>'+UI.btn({label:n?'Continuar a ficha':'Preencher ficha',act:'cad',arg:'fw:'+id,style:'primary'})}); },
  fichaJanela(id){ const P=((window.CONTEUDO_EXTRA||{}).fichas||{})[id]||{}; Object.keys(P).forEach(i=>{ if(Store.getp(['fichas',id,i])===undefined) Store.setp(['fichas',id,i],P[i]); }); const r=Rev.doAssunto(id).filter(x=>!x.feita);
    UI.sheet({title:'Ficha: '+findAssunto(id).a[1],body:'<div class="aviso info"><div><b>Nota de domínio: '+avgTxt(avgOf(id))+'</b>Próximas revisões: '+(r.length?r.map(x=>Rev.nome[x.tag]+' '+Rev.dm(x.prox)).join(' · '):'nenhuma')+'.</div></div><p class="note"><b>Quando preencher:</b> depois de ler a fonte, com ela fechada. Os campos de questões e erros, só depois de resolver as questões.</p><div class="fch-g">'+
      Data.ficha.map((f,i)=>/^(Assunto|Nota|Próximas)/i.test(f)?'':UI.field(f,UI.ta('','fichas.'+id+'.'+i))).join('')+'</div><p class="note">O texto é salvo enquanto você digita.</p><div class="row-btns">'+UI.btn({label:'Concluir',act:'close',style:'primary'})+'</div>'}); },
  etapas(id){ const ok=i=>!!S.checks['et:'+id+':'+i], fe=Data.etapas.filter((e,i)=>ok(i)).length;
    return UI.card({id:'a-et-'+id,title:'As 6 etapas deste assunto',action:'<span class="tag'+(fe===6?' ok':'')+'">'+fe+' de 6</span>',
      body:'<ul class="list">'+Data.etapas.map((e,i)=>'<li><div class="li"><div class="grow"><div class="t">'+(i+1)+'. '+UI.esc(e[0])+'</div></div>'+UI.tag(ok(i)?'ok':'nt',ok(i)?'feita':'pendente')+'</div></li>').join('')+'</ul>'+UI.btn({label:fe?'Continuar as etapas':'Abrir as etapas',act:'cad',arg:'ew:'+id,style:'primary'})}); },
  etapasJanela(id){
    UI.sheet({title:'Etapas: '+findAssunto(id).a[1],body:'<div data-rr="1"><p class="note">Marque cada etapa quando fizer e escreva a evidência. O texto é salvo enquanto você digita.</p>'+
      Data.etapas.map((e,i)=>'<div class="dom-row">'+UI.ck('et:'+id+':'+i,'<b>'+(i+1)+'. '+e[0]+'</b>',e[1])+UI.field('Evidência de que foi feito',UI.ta('','etapas.'+id+'.'+i+'.ev'),e[2])+'</div>').join('')+'</div><div class="row-btns">'+UI.btn({label:'Concluir',act:'close',style:'primary'})+'</div>'}); },
  act(arg){ const [op,id,i0,n]=arg.split(':'), i=+i0;
    if(op==='fw') return Cad.fichaJanela(id);
    if(op==='ew') return Cad.etapasJanela(id);
    if(op==='bl') return Cad.blocoJanela(id,i);
    if(op==='add') return UI.sheet({title:'Inserir bloco',body:'<div class="chips">'+Object.entries(Cad.T).map(([k,v])=>Cad.bt(v,'ins:'+id+':'+i0+':'+k)).join('')+'</div>'});
    if(op==='mais'){ const t=Cad.blocos(id)[i], bt2=(l,x,cl)=>UI.btn({label:l,act:'cad',arg:x+':'+id+':'+i0,style:cl||'sec'}); return UI.sheet({title:'Ações do bloco: '+(t.h||Cad.T[t.t]),body:'<div class="row-btns">'+bt2('Subir','sobe')+bt2('Descer','desce')+bt2('Duplicar','dup')+bt2('Apagar','del','danger')+'</div>'}); }
    if(/^(sobe|desce|dup|del)$/.test(op)) UI.close();
    const l=Cad.blocos(id), b=l[i];
    if(op==='ins'){ l.splice(i0===undefined||i0==='end'?l.length:i,0,Cad.novo(n)); UI.close(); }
    else if(op==='sobe'&&i>0) l.splice(i-1,0,l.splice(i,1)[0]);
    else if(op==='desce') l.splice(i+1,0,l.splice(i,1)[0]);
    else if(op==='dup'){ const c=JSON.parse(JSON.stringify(b)); if(c.t==='desenho') c.did=Des.copia(b.did); l.splice(i+1,0,c); }
    else if(op==='del') Cad.lixo={id,i,b:l.splice(i,1)[0]};
    else if(op==='volta'){ l.splice(Cad.lixo.i,0,Cad.lixo.b); Cad.lixo=null; }
    else if(op==='fecha') b.fechado=!b.fechado;
    else if(op==='k') b.k=+n;
    else if(op==='ok') b.itens[n].ok=!b.itens[n].ok;
    else if(op==='item') b.itens.push({x:'',ok:false});
    else if(op==='tira') b.itens.splice(n,1);
    else if(op==='l+') b.cel.push(b.cel[0].map(()=>''));
    else if(op==='l-'&&b.cel.length>1) b.cel.pop();
    else if(op==='c+') b.cel.forEach(r=>r.push(''));
    else if(op==='c-'&&b.cel[0].length>1) b.cel.forEach(r=>r.pop());
    Store.save(); const cb=b&&document.querySelector('#layer [data-cb="'+id+':'+i+'"]'); if(cb) cb.innerHTML=Cad.corpo(b,'cadernos.'+id+'.'+i+'.',id,i); else App.render(true); }
};
const Qd={
  M:[['As 9 abordagens',['Centrada na pessoa','Corporal','Psicanalítica','Cognitivo-comportamental','Existencialista','Analítica','Gestáltica','Psicodramática','Psicossomática']],['Piaget × Vygotsky × Wallon',['Piaget','Vygotsky','Wallon']],['Spitz e Gesell',['Spitz','Gesell']],['Quadro em branco',['Coluna 1','Coluna 2']],
    ['Normas × o que regulam',['Lei 10.216/2001','Portaria 336/2002','Portaria 3.088/2011','Lei 8.069/1990 (ECA)'],[['Assunto principal','O que a norma regula, em uma frase?'],['Público ou alvo','A quem a norma se aplica?'],['Pontos que o edital pode cobrar','Quais artigos ou ideias merecem atenção?'],['Conceitos-chave','Que termos aparecem no texto?'],['Na prática do psicólogo','Como isso aparece no serviço?'],['Com o que é confundida','Qual outra norma costuma ser trocada com esta?']],[5,4,3,2,1,0]],
    ['Componentes da RAPS',['Atenção básica','Atenção psicossocial especializada','Urgência e emergência','Residencial de caráter transitório','Atenção hospitalar','Desinstitucionalização','Reabilitação psicossocial'],[['Pontos de atenção','Quais serviços fazem parte deste componente?'],['Público','Quem é atendido aqui?'],['Função na rede','Qual o papel dele no cuidado?'],['Como o usuário chega','Porta de entrada, encaminhamento ou demanda espontânea?'],['Articulação','Com quais outros componentes ele dialoga?'],['Com o que é confundido','O que costuma ser trocado na prova?']],[5,4,3,2,1,0]],
    ['Tipos de teste psicológico',['Projetivos','Psicomotores','Nível intelectual'],[['O que avalia','Que aspecto da pessoa o instrumento investiga?'],['Exemplos de instrumentos','Quais testes se encaixam aqui?'],['Aplicação e interpretação','Material, tarefa e forma de correção?'],['Faixa etária e uso','Para quem se indica? Há restrições?'],['Limites','O que este tipo de teste não permite concluir?'],['Cuidados normativos','SATEPSI, uso profissional e devolutiva']],[5,4,3,2,1,0]],
    ['Funções psíquicas',['Consciência','Atenção','Memória','Sensopercepção','Pensamento','Linguagem','Afetividade','Vontade'],[['Como funciona','Qual o funcionamento esperado?'],['Alterações principais','Que termos descrevem a alteração?'],['Como aparece','Como se nota numa fala ou num comportamento?'],['Com o que é confundida','Qual alteração parecida costuma ser trocada?'],['Onde é citada','Em quais quadros ou situações aparece?']],[4,3,2,1,0]],
    ['Ética: situação e conduta',['Sigilo','Quebra de sigilo','Depoimento em juízo','Atendimento de criança','Equipe multiprofissional'],[['O que diz o Código','Qual a regra, em uma frase?'],['Exceções','Quando a regra não se aplica?'],['Exemplo prático','Uma situação do serviço'],['Erro mais comum','O que o candidato costuma errar?']],[3,2,1,0]]],
  L(q){ return q&&Array.isArray(q.linhas)&&q.linhas.length?q.linhas:Data.campos; },
  ord(q){ const n=Qd.L(q).length; return q&&Array.isArray(q.ordem)&&q.ordem.length?q.ordem.filter(r=>r>=0&&r<n):(q&&Array.isArray(q.linhas)&&q.linhas.length?Array.from({length:n},(x,i)=>n-1-i):Jg.QSO_ORD); },
  act(arg){ const [op,a]=arg.split(':'), id=S.sel.qd, q=(Store.data.quadros||{})[id];
    if(op==='novo'){ const k='q'+Date.now(), m=Qd.M[a], nq={nome:m[0],cols:m[1].map((n,i)=>({k:'c'+i,n})),cel:{}}; if(m[2]){ nq.linhas=m[2].map(x=>[x[0],x[1]]); nq.ordem=(m[3]||[]).slice(); } Store.setp(['quadros',k],nq,true); S.sel.qd=k; }
    else if(op==='abrir') S.sel.qd=a;
    else if(op==='fechar') S.sel.qd='';
    else if(op==='col') q.cols.push({k:'c'+Date.now(),n:'Coluna '+(q.cols.length+1)});
    else if(op==='tira'||op==='apagar') return UI.sheet({title:op==='tira'?'Tirar a última coluna?':'Apagar este quadro?',body:'<p>'+(op==='tira'?'O que está escrito na última coluna será perdido.':'O quadro e tudo o que está escrito nele serão perdidos.')+' Não dá para desfazer.</p><div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:op==='tira'?'Tirar coluna':'Apagar quadro',style:'danger solid',act:'qd',arg:op+'ok'})+'</div>'});
    else if(op==='tiraok'){ if(q.cols.length>1) q.cols.pop(); UI.close(); }
    else if(op==='apagarok'){ delete Store.data.quadros[id]; S.sel.qd=''; UI.close(); }
    Store.save(); App.render(true); },
  tela(){ const id=S.sel.qd, q=(Store.data.quadros||{})[id], b=(l,arg)=>UI.btn({label:l,act:'qd',arg,style:'sec',cls:'sm'}), e=UI.esc;
    if(q){ const P='quadros.'+id+'.';
      const cab=q.cols.map((c,i)=>'<th scope="col"><textarea rows="2" data-store="'+P+'cols.'+i+'.n" aria-label="Nome da coluna '+(i+1)+'">'+e(c.n)+'</textarea></th>').join('');
      const lin=Qd.L(q).map((f,r)=>'<tr><th scope="row"><b>'+e(f[0])+'</b><small>'+e(f[1])+'</small></th>'+q.cols.map(c=>'<td><textarea data-store="'+P+'cel.'+c.k+'_'+r+'" aria-label="'+e(f[0]+' — '+c.n)+'">'+e(Store.getp((P+'cel.'+c.k+'_'+r).split('.'))||'')+'</textarea></td>').join('')+'</tr>').join('');
      return {body:UI.card({id:'q-um',title:q.nome,body:'<div class="row-btns">'+b('Voltar aos quadros','fechar')+b('Adicionar coluna','col')+b('Tirar última coluna','tira')+UI.btn({label:'Apagar quadro',act:'qd',arg:'apagar',style:'danger',cls:'sm'})+'</div>'+'<p class="tbl-hint qd">Se faltar espaço, deslize a tabela para o lado. A coluna dos campos fica fixa.</p>'+'<div class="tbl-wrap qd"><table><thead><tr><th scope="col">Campo</th>'+cab+'</tr></thead><tbody>'+lin+'</tbody></table></div>'})}; }
    const meus=Object.entries(Store.data.quadros||{}), it=(t,s2,arg,ic)=>'<li><button type="button" class="li" data-act="qd" data-arg="'+arg+'"><div class="grow"><div class="t">'+e(t)+'</div><div class="s">'+e(s2)+'</div></div>'+UI.ic(ic,'go')+'</button></li>';
    const mod=UI.card({id:'q-modelos',title:'Novo quadro',body:'<p class="note">Escolha um modelo. Depois você pode renomear, adicionar e tirar colunas.</p><ul class="list sel">'+[0,1,2,4,5,6,7,8,3].filter(i=>Qd.M[i]).map(i=>{ const m=Qd.M[i]; return it(m[0],m[1].length+' colunas · '+(m[2]||Data.campos).length+' campos','novo:'+i,'plus'); }).join('')+'</ul>'});
    const lis=UI.card({id:'q-meus',title:'Meus quadros',body:meus.length?'<ul class="list sel">'+meus.map(([k,v])=>it(v.nome,v.cols.length+' colunas','abrir:'+k,'go')).join('')+'</ul>':UI.empty({em:'puzzle',text:'Nenhum quadro criado. Comece por um quadro em branco ou por um dos modelos.',label:'Criar quadro em branco',act:'qd',arg:'novo:3'})});
    return {body:meus.length?lis+mod:mod+lis}; }
};
Screens.ferramentas.quadros=Qd.tela;
Screens.ferramentas.menu=function(){ const I={fichas:'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6M9 16h3"/>',quadros:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M10 10v10"/>',normas:'<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 6h6zM19 7l-3 6h6z"/>',cron:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',notas:'<path d="M4 20l1-4L16 5l3 3L8 19zM13 8l3 3"/>',checks:'<path d="M4 6l2 2 3-4M4 16l2 2 3-4M13 7h7M13 17h7"/>',diario:'<path d="M6 3h11a2 2 0 012 2v16H7a2 2 0 01-2-2V4zM5 18a2 2 0 012-2h12M10 8h5"/>'};
  return {body:'<div class="fer-grade">'+Data.tabs.find(t=>t.id==='ferramentas').subs.filter(x=>I[x[0]]).map(([id,l])=>'<button type="button" class="fer" data-act="sub" data-arg="'+id+'"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+I[id]+'</svg><span>'+l+'</span></button>').join('')+'</div>'}; };
Screens.ferramentas.fichas=function(){ const id=S.detail.ferramentas, ok=!!id&&!!findAssunto(id);
  const list=Object.keys(Data.eixos).map(k=>'<p style="margin-top:8px">'+UI.eixoTag(k)+'</p><ul class="list sel">'+Data.eixos[k].assuntos.map(a=>'<li class="'+(id===a[0]?'on':'')+'"><button type="button" class="li" data-act="open" data-arg="'+a[0]+'"><div class="grow"><div class="t">'+a[1]+'</div></div>'+UI.ic('go','go')+'</button></li>').join('')+'</ul>').join('');
  return {md:{list:UI.card({id:'f-list',title:'Modelo por assunto',body:list}),detail:ok?Cad.ficha(id):UI.card({id:'f-v',title:'Ficha de estudo',body:UI.empty({em:'notes',text:'Escolha um assunto na lista para abrir a ficha.',label:'Abrir a primeira ficha',act:'open',arg:Object.values(Data.eixos)[0].assuntos[0][0]})}),has:ok,title:'Ficha de estudo'}}; };
const Nm={
  data(v){ const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||''); return m?m[3]+'/'+m[2]+'/'+m[1]:UI.esc(v||''); },
  link(n){ const num=(n[0].match(/\d+\.\d{3}/)||[])[0]; return Data.links.find(l=>num?l[0].includes(num):/^Constitui/.test(n[0])&&/^Constitui/.test(l[0])); },
  abrir(i){ const n=Data.normas[i]; if(!n) return; const E=UI.esc, l=Nm.link(n), v=(Store.data.normas||{})['n'+i]||'';
    UI.sheet({title:n[0],body:'<div data-rr="1"><p>'+UI.eixoTag(n[1])+'</p><p>'+E(n[2])+'</p>'+
      '<p class="nm-l">'+(l?'<a class="lnk" target="_blank" rel="noopener" href="'+l[1]+'">Abrir texto</a> '+(l[2]?UI.tag('ok','confirmado em 13/12/2026'):Bib.tagUrl(l[1])):'<span class="sub">Sem link direto no guia.</span>')+'</p>'+
      '<label class="nm-d"><span>Li o texto vigente em</span><input type="date" data-store="normas.n'+i+'" value="'+E(v)+'" aria-label="Li o texto vigente em: '+E(n[0])+'"></label></div>'+
      '<div class="row-btns">'+UI.btn({label:'Concluir',act:'close',style:'primary'})+'</div>'}); }
};
Screens.ferramentas.normas=function(){ const f=S.sel.nm||'', E=UI.esc, val=i=>(Store.data.normas||{})['n'+i]||'';
  const feitas=Data.normas.filter((n,i)=>val(i)).length, tot=Data.normas.length;
  const filtro=Data.normas.map((n,i)=>({n,i})).filter(x=>!f||(f==='sem'?!val(x.i):x.n[1]===f));
  const li=filtro.map(({n,i})=>'<li class="nm"><button type="button" class="li" data-act="norma" data-arg="'+i+'"><div class="grow"><div class="nm-h"><div class="t">'+E(n[0])+'</div>'+UI.eixoTag(n[1])+'</div><div class="s">'+E(n[2])+'</div><div class="s">'+(val(i)?'Lida em '+Nm.data(val(i)):'Sem data de leitura')+'</div></div>'+UI.ic('go','go')+'</button></li>').join('');
  const vazio='<div class="empty"><div class="em" aria-hidden="true">'+UI.ic('notes')+'</div><p>Nenhuma norma neste filtro.</p><button type="button" class="btn btn-secondary" data-act="chip" data-g="nm" data-v="">Mostrar todas as normas</button></div>';
  return {body:UI.card({id:'n-lista',title:'Normas do concurso',body:'<div class="aviso info"><div><b><span id="nm-cont" aria-live="polite">'+feitas+' de '+tot+'</span> normas lidas</b>Anote a data em que você leu o texto vigente de cada norma.</div></div>'+UI.chips('nm',[['','Todas'],['sem','Sem data de leitura'],['pol','Política de Saúde'],['esp','Específicos']],f)+(filtro.length?'<ul class="list nm-ul">'+li+'</ul>':vazio)})}; };
document.addEventListener('change',function(e){ const t=e.target, c=document.getElementById('nm-cont'); if(c&&t.matches&&t.matches('[data-store^="normas."]')) c.textContent=Data.normas.filter((n,i)=>(Store.data.normas||{})['n'+i]).length+' de '+Data.normas.length; });

/* ===== ETAPA 11: flashcards e orientações do guia ===== */
Data.guia[7]=["Para cada autor ou abordagem, produza uma tabela comparativa com os mesmos campos. Isso evita fichamentos longos e facilita a recuperação ativa.", [["CAMPO", "PERGUNTA-GUIA"], ["Concepção de sujeito", "Como essa teoria compreende a pessoa e seu desenvolvimento?"], ["Objeto de estudo", "Que fenômenos procura explicar?"], ["Concepção de sofrimento", "Como compreende o conflito, o sintoma ou a dificuldade?"], ["Processo de mudança", "O que favorece desenvolvimento, aprendizagem ou mudança clínica?"], ["Papel do profissional", "Qual é a posição do psicólogo ou pesquisador?"], ["Conceitos-chave", "Quais 3 a 6 conceitos são indispensáveis?"], ["Limites e críticas", "Quais limites, debates ou críticas aparecem na literatura?"]], "Não tente comparar todos os autores em uma única sessão. Estude um autor por vez e só depois compare dois ou três. Para Piaget, Vygotsky e Wallon, compare concepção de desenvolvimento, papel do meio, linguagem, afetividade e aprendizagem. Spitz e Gesell entram no mesmo quadro, com ênfase em: Spitz, organizadores do psiquismo e hospitalismo; Gesell, finalidade da escala e áreas de comportamento avaliadas (confirme na fonte)."];
Data.guia[8]=["Memorize com prioridade o que precisa ser recuperado com precisão para resolver questões. Compreenda em profundidade o que exige interpretação. Não transforme todo parágrafo de um livro em item de memorização.", [["TIPO DE CONTEÚDO", "AÇÃO RECOMENDADA"], ["Definições e distinções", "Memorizar a formulação central e conseguir explicá-la com palavras próprias."], ["Autores e conceitos", "Associar autor, conceito, significado e diferença em relação a teorias próximas."], ["Leis e normas", "Memorizar finalidade, estrutura, princípios, competências e dispositivos destacados no edital (use o quadro 6.D); consultar o texto oficial."], ["Processos e modelos", "Reconstruir etapas, relações e consequências sem olhar o material."], ["Listas extensas", "Entender a lógica de organização; memorizar itens apenas quando o edital ou a cobrança justificar."], ["Exemplos", "Criar exemplos próprios; não decorar os exemplos da fonte."]]];
Data.guia[9]=[[["NÍVEL", "TESTE", "CRITÉRIO DE DOMÍNIO"], ["1. Recordar", "Explique o assunto sem olhar.", "Consegue apresentar definição e elementos centrais."], ["2. Diferenciar", "Compare com um conceito semelhante.", "Não confunde termos próximos."], ["3. Aplicar", "Resolva um caso ou questão nova.", "Identifica qual conceito se aplica e por quê."], ["4. Transferir", "Responda a um enunciado formulado de outro modo.", "Reconhece o conceito sem depender das mesmas palavras da aula."]], "Use a escala: 0 = não consigo; 1 = consigo com consulta; 2 = consigo sem consulta, mas com hesitação; 3 = consigo explicar e aplicar. Só marque 3 quando conseguir justificar, não apenas reconhecer a resposta."];
Data.guia[10]=[[["CAMPO", "PREENCHIMENTO"], ["Assunto do edital", "________________________________________________"], ["Fonte principal (autor, título, edição, capítulo/páginas)", "________________________________________________"], ["Fonte complementar", "________________________________________________"], ["Conceitos que preciso dominar", "________________________________________________\n________________________________________________"], ["Autores / normas associados", "________________________________________________"], ["O que consigo explicar sem consulta?", "________________________________________________\n________________________________________________"], ["O que ainda confundo?", "________________________________________________"], ["Questões resolvidas / acertos", "________________________________________________"], ["Erros e motivo do erro", "________________________________________________\n________________________________________________"], ["Nota de domínio (0 a 3)", "Recordar: ___   Diferenciar: ___   Aplicar: ___   Transferir: ___"], ["Próxima revisão", "D+1: __________   D+7: __________   D+30: __________"]], "Atenção ao D+30: como a prova é em 21/02/2027, a revisão de 30 dias só cabe para conteúdos das semanas 1 a 5. Para os demais, use D+1, D+7 e a revisão integrada da semana 10."];
Data.guia[12]=["Priorize provas anteriores da VUNESP para cargos de Psicólogo e, depois, provas da mesma banca para áreas próximas.", "Registre ano, cargo, banca, número da questão e link ou arquivo de origem.", "Antes de ler o gabarito, responda e escreva uma justificativa curta.", "Depois de conferir o gabarito oficial, analise todas as alternativas, não apenas a correta.", "Se uma questão usar nomenclatura antiga ou norma revogada, registre a data da prova e confira a legislação vigente.", "Não use questões autorais como evidência de que a banca cobra determinado tema.", "Política de Saúde: o programa atual inclui temas recentes (saúde digital, telessaúde, eMulti). Provas antigas podem não cobri-los; complemente com normas do Ministério da Saúde.", "Simulado completo: 50 questões em 3 horas, sem pausa e sem consulta, com a caneta e a folha de respostas que você usará na prova. Treine a gestão de tempo (média de 3 min 36 s por questão) e defina de antemão a ordem das áreas.", "Diagnóstico do dia 1: se não houver prova anterior com o mesmo desenho, monte 25 questões (10 Específicos, 10 Português e 5 Política de Saúde) e use o resultado para decidir onde reduzir ou reforçar a leitura."];
const Fc={ INT:[1,7,30],
  todos(){ return Object.entries(Store.data.flashcards||{}).map(([id,c])=>Object.assign({id},c)); },
  hoje:()=>D.iso(D.today()),
  vencidos(){ const t=Fc.hoje(); return Fc.todos().filter(c=>!c.feita&&c.prox<=t).sort((a,b)=>a.prox<b.prox?-1:1); },
  cria(id,f,v,a){ const old=Store.data.flashcards[id]; Store.data.flashcards[id]=Object.assign({nivel:0,prox:Fc.hoje(),feita:'',hist:[]},old,{f,v,a}); },
  gerar(){ let n=0; Object.entries(Store.data.fichas||{}).forEach(([aid,campos])=>Data.ficha.forEach((nome,i)=>{ const v=String(campos[i]||'').trim(); if(!v||!/conceitos|autores|explico|confundo|erros/i.test(nome)) return; const id='ff_'+aid+'_'+i; if(!Store.data.flashcards[id]) n++; Fc.cria(id,findAssunto(aid).a[1]+': '+nome,v,aid); })); return n; },
  responder(c,r){ const t=Fc.hoje(), max=c.a&&!Rev.temD30(c.a)?1:2; c.hist.push({d:t,r});
    if(r==='errei') c.nivel=0; else if(r==='acertei'){ if(c.nivel>=max){ c.feita=t; return; } c.nivel++; }
    if(t>=Rev.FIM){ c.feita=t; return; } const p=Rev.mais(D.today(),Fc.INT[c.nivel]); c.prox=p>Rev.FIM?Rev.FIM:p; },
  bt:(label,arg,style)=>UI.btn({label,act:'fc',arg,style:style||'sec',cls:'sm'}),
  form(id){ const c=id?Store.data.flashcards[id]:{f:'',v:'',a:''};
    UI.sheet({title:id?'Editar flashcard':'Novo flashcard',body:UI.field('Frente','<textarea id="fc-f">'+UI.esc(c.f)+'</textarea>')+UI.field('Verso','<textarea id="fc-v">'+UI.esc(c.v)+'</textarea>')+UI.field('Assunto','<select id="fc-a">'+Err.opcoes(c.a)+'</select>')+'<div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:'Salvar flashcard',style:'primary',act:'fc',arg:'salvar:'+(id||'')})+'</div>'}); },
  act(arg){ const [op,id]=arg.split(':');
    if(op==='novo') return Fc.form(''); if(op==='editar') return Fc.form(id);
    if(op==='salvar'){ const g=k=>document.getElementById(k).value.trim(); if(!g('fc-f')||!g('fc-v')) return UI.toast('Preencha frente e verso'); Fc.cria(id||'fc'+Date.now(),g('fc-f'),g('fc-v'),g('fc-a')); UI.close(); }
    else if(op==='gerar'){ const n=Fc.gerar(); UI.toast(n?n+' flashcards criados':'Nada novo nas fichas'); }
    else if(op==='ver') S.fcVer=id;
    else if(op==='apagar') return UI.sheet({title:'Apagar este flashcard?',body:'<p>Não dá para desfazer.</p><div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+Fc.bt('Apagar','apagarok:'+id,'danger solid')+'</div>'});
    else if(op==='apagarok'){ delete Store.data.flashcards[id]; UI.close(); }
    else { const c=Store.data.flashcards[id]; if(!c) return; Fc.responder(c,op); S.fcVer=''; UI.toast('Resposta registrada'); }
    Store.save(); App.render(true); },
  tela(){ const v=Fc.vencidos(), c=v[0], todos=Fc.todos();
    const fila=c?'<p class="sub">'+D.plural(v.length,'flashcard para hoje','flashcards para hoje')+'</p><div class="qz-en"><b>'+UI.esc(c.f)+'</b></div>'+(S.fcVer===c.id?'<p class="fc-v">'+UI.esc(c.v)+'</p><p class="sub" style="margin-bottom:8px">Como foi?</p><div class="row-btns fc-resp">'+Fc.bt('Errei','errei:'+c.id)+Fc.bt('Com dúvida','duvida:'+c.id)+Fc.bt('Acertei','acertei:'+c.id)+'</div>':'<p class="sub">Responda de cabeça antes de ver o verso.</p><div class="row-btns">'+Fc.bt('Mostrar verso','ver:'+c.id)+'</div>'):
      (todos.length?UI.empty({em:'cards',text:'Nenhum flashcard para hoje. Os próximos voltam na data marcada.'}):UI.empty({em:'cards',text:'Nenhum flashcard ainda. Crie um com frente e verso, ou gere a partir das suas fichas.',label:'Novo flashcard',act:'fc',arg:'novo'}));
    return {body:UI.card({id:'fc-fila',title:'Fila de flashcards',body:fila})+UI.card({id:'fc-todos',title:'Meus flashcards ('+todos.length+')',body:'<div class="row-btns">'+Fc.bt('Gerar das fichas','gerar')+'</div>'+(todos.length?'<ul class="list">'+todos.map(x=>'<li class="fc-li"><div class="t">'+UI.esc(x.f)+'</div><div class="s">'+(x.feita?'concluído':'volta em '+Rev.dm(x.prox))+'</div><div class="row-btns fc-acts">'+Fc.bt('Editar','editar:'+x.id)+Fc.bt('Apagar','apagar:'+x.id,'danger')+'</div></li>').join('')+'</ul>':'')}),
      fab:pri('Novo flashcard','plus','fc','novo')}; } };
Screens.revisar.cards=Fc.tela;
[[7,'ferramentas','quadros',"Guia, seção 7: Como estudar autores e teorias sem decorar superficialmente"],[8,'revisar','cards',"Guia, seção 8: Como saber o que memorizar"],[9,'edital','lacunas',"Guia, seção 9: Teste de domínio: quatro níveis"],[10,'ferramentas','fichas',"Guia, seção 10: Ficha individual de estudo"],[12,'treinar','simulado',"Guia, seção 12: Uso de questões e simulados da VUNESP"]].forEach(([n,tab,sub,titulo])=>{ const f=Screens[tab][sub]; Screens[tab][sub]=function(){ const r=f.apply(this,arguments), c=UI.card({id:'g'+n,title:titulo.replace(/^Guia, seção \d+: /,''),action:'<span class="tag nt" style="margin-right:12px">Do guia</span>',collapsed:true,body:Bib.blocos(Data.guia[n])}); if(r.md) r.md.list+=c; else r.body+=c; return r; }; });

/* ===== ETAPA 12: banco de questões e modo treino ===== */
const Qz={ L:['A','B','C','D','E'],
  todas(){ return Object.entries(Store.data.questoes||{}).filter(([id,q])=>q&&q.e).map(([id,q])=>Object.assign({id},q)); },
  eixo:q=>findAssunto(q.a).eixo,
  cod:q=>{ const m=/(\d+)\s*\.pdf/i.exec(q.link||''), n=parseInt(q.num,10); return m&&n?'P'+m[1].padStart(2,'0')+'-Q'+String(n).padStart(2,'0'):''; },
  snap:q=>({cod:Qz.cod(q),ori:Qz.origem(q),e:q.e,alt:(q.alt||[]).slice(),g:q.g,j:q.j||'',tb:q.tb||''}),
  origem:q=>{ const c=Qz.cod(q); return [c,q.ano,q.banca,q.cargo,c?'':(q.num?'questão '+q.num:'')].filter(Boolean).join(' · '); },
  bt:(label,arg,style)=>UI.btn({label,act:'qz',arg,style:style||'sec',cls:'sm'}),
  form(){ const q=(Store.data.questoes||{})[S.qed]||{alt:[],of:false,g:''}, f=(l,id,v,area)=>UI.field(l,area?'<textarea id="'+id+'">'+UI.esc(v||'')+'</textarea>':'<input type="text" id="'+id+'" value="'+UI.esc(v||'')+'">');
    const sel=(l,id,ops,v)=>UI.field(l,'<select id="'+id+'">'+ops.map(o=>'<option value="'+o[0]+'"'+(String(v)===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>');
    return UI.card({id:'qz-form',title:S.qed==='nova'?'Nova questão':'Editar questão',body:f('Enunciado','qz-e',q.e,1)+Qz.L.map((l,i)=>f('Alternativa '+l,'qz-'+i,q.alt[i],1)).join('')+
      sel('Gabarito','qz-g',[['','Escolha']].concat(Qz.L.map(l=>[l,l])),q.g)+f('Justificativa','qz-j',q.j,1)+UI.field('Assunto','<select id="qz-a">'+Err.opcoes(q.a)+'</select>')+
      sel('Tipo','qz-of',[['0','Autoral'],['1','Oficial']],q.of?'1':'0')+f('Ano','qz-ano',q.ano)+f('Banca','qz-banca',q.banca)+f('Cargo','qz-cargo',q.cargo)+f('Número','qz-num',q.num)+f('Link ou arquivo de origem','qz-link',q.link)+
      '<p class="note">Questão autoral não prova que a banca cobra o tema.</p><div class="row-btns">'+Qz.bt('Cancelar','cancelar')+Qz.bt('Salvar questão','salvar','primary')+'</div>'}); },
  banco(){ if(S.qed) return {body:Qz.form()}; const all=Qz.todas(), qf=S.sel.qf||'todas', nz=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(), bq=nz(S.sel.qb).trim(),
      t=all.filter(q=>(qf==='todas'||(qf==='oficial')===!!q.of)&&(!S.sel.qp||Qz.cod(q).slice(1,3)===S.sel.qp)&&(!S.sel.qa||q.a===S.sel.qa)&&(!bq||nz(Qz.cod(q)+' '+q.e+' '+(q.alt||[]).join(' ')).indexOf(bq)>=0));
    const aviso='<div class="strip info">'+UI.ic('help')+'<div class="strip-b">Questão <b>autoral</b> não prova que a banca cobra o tema. Cada questão leva a etiqueta “oficial” ou “autoral”.</div></div>';
    const item=q=>'<li class="qb-li"><div class="t">'+(Qz.cod(q)?'<b>'+Qz.cod(q)+'</b> · ':'')+UI.esc(q.e.length>120?q.e.slice(0,120).trim()+'…':q.e)+'</div><div class="s">'+UI.esc(findAssunto(q.a).a[1])+(Qz.origem(q)?' · '+UI.esc(Qz.origem(q).split(' · ').filter(p=>p!==Qz.cod(q)).join(' · ')):'')+'</div><div class="qb-a">'+UI.tag(q.of?'ok':'warn',q.of?'oficial':'autoral')+(q.fixa?Qz.bt(q.j?'Editar justificativa':'Escrever justificativa','just:'+q.id):Qz.bt('Editar','editar:'+q.id)+Qz.bt('Apagar','apagar:'+q.id,'danger'))+'</div></li>';
    /* paginação: 10 por página; mudar busca ou filtro volta à página 1 */
    const POR=10, sig=[qf,S.sel.qp,S.sel.qa,bq].join('|'); if(S.qsig!==sig){ S.qsig=sig; S.qpag=1; }
    const tp=Math.max(1,Math.ceil(t.length/POR)), pg=Math.min(Math.max(1,S.qpag||1),tp), ini=(pg-1)*POR, vis=t.slice().reverse().slice(ini,ini+POR);
    const nav=t.length?'<p class="sub" style="text-align:center;margin:12px 0 8px">'+(ini+1)+' a '+(ini+vis.length)+' de '+t.length+' · página '+pg+' de '+tp+'</p>'+(tp>1?'<div class="row-btns" style="justify-content:center">'+(pg>1?Qz.bt('Anterior','pag:'+(pg-1)):'')+(pg<tp?Qz.bt('Próxima','pag:'+(pg+1)):'')+'</div>':''):'';
    const corpo=!all.length?UI.empty({em:'notes',text:'Nenhuma questão ainda. Adicione as suas, com origem (ano, banca, cargo, número).',label:'Nova questão',act:'qz',arg:'editar:nova'}):
      '<label class="field"><span class="sr">Buscar questão</span><input type="search" data-sel="qb" placeholder="Buscar no enunciado ou nas alternativas" value="'+UI.esc(S.sel.qb||'')+'"></label>'+UI.field('Prova','<select data-sel="qp"><option value="">Todas as provas</option>'+Sim.provas().map(v=>'<option value="'+v.p+'"'+(S.sel.qp===v.p?' selected':'')+'>Prova '+v.p+'</option>').join('')+'</select>')+UI.field('Assunto','<select data-sel="qa">'+Err.opcoes(S.sel.qa).replace('Escolha o assunto','Todos os assuntos')+'</select>')+UI.chips('qf',[['todas','Todas ('+all.length+')'],['oficial','Oficiais'],['autoral','Autorais']],'todas')+(t.length?'<ul class="list" data-qtopo>'+vis.map(item).join('')+'</ul>'+nav:UI.empty({em:'search',text:'Nenhuma questão com esses filtros.',label:'Mostrar todas',act:'qz',arg:'filtro:todas'}));
    return {body:aviso+UI.card({id:'qz-banco',title:'Meu banco ('+all.length+')',body:corpo}),fab:pri('Nova questão','plus','qz','editar:nova')}; },
  filtro(){ const ts=S.sel.ts||'todas'; return Qz.todas().filter(q=>{ const h=q.hist||[], u=h[h.length-1];
      return (!S.sel.te||Qz.eixo(q)===S.sel.te)&&(!S.sel.ta||q.a===S.sel.ta)&&(!S.sel.tp||Qz.cod(q).slice(1,3)===S.sel.tp)&&(ts==='todas'||(ts==='err'?u&&!u.ok:!h.length)); }); },
  treino(){ const tr=S.tr;
    if(!tr){ const n=Qz.filtro().length;
      return {body:UI.card({id:'qz-set',title:'Montar treino',body:UI.field('Eixo','<select data-sel="te"><option value="">Todos os eixos</option>'+Object.keys(Data.eixos).map(k=>'<option value="'+k+'"'+(S.sel.te===k?' selected':'')+'>'+Data.eixos[k].nome+'</option>').join('')+'</select>')+UI.field('Assunto','<select data-sel="ta">'+Err.opcoes(S.sel.ta).replace('Escolha o assunto','Todos os assuntos')+'</select>')+UI.field('Prova','<select data-sel="tp"><option value="">Todas as provas</option>'+Sim.provas().map(v=>'<option value="'+v.p+'"'+(S.sel.tp===v.p?' selected':'')+'>Prova '+v.p+' ('+v.t+')</option>').join('')+'</select>')+UI.field('Quais questões',UI.chips('ts',[['todas','Todas'],['err','Que errei'],['nov','Nunca fiz']],S.sel.ts||'todas'))+UI.field('Quantidade',UI.chips('tq',[['5','5'],['10','10'],['20','20']],S.sel.tq||'10'))+(Qz.todas().length?'<p class="sub">'+D.plural(n,'questão disponível','questões disponíveis')+'.</p>':UI.empty({em:'notes',text:'Você ainda não adicionou questões. O treino usa as suas questões.',label:'Nova questão',act:'goto',arg:'treinar/questoes'}))+'<p class="note">Você escolhe a alternativa e escreve uma justificativa curta antes de ver o gabarito. Depois comenta cada alternativa.</p>'}),
        primary:pri('Começar treino','play','qz','comecar',n?{}:{disabled:true,reason:'Adicione uma questão deste filtro.'})}; }
    const q=(Store.data.questoes||{})[tr.ids[tr.i]];
    if(!q) return {body:UI.card({id:'qz-fim',title:'Treino concluído',body:'<p><b>'+tr.ac+' de '+tr.ids.length+'</b> acertos ('+Math.round(tr.ac*100/Math.max(1,tr.ids.length))+'%).</p><p class="sub">Os erros já foram para Revisar › Erros. Classifique o tipo de cada um quando puder.</p>'}),primary:pri('Novo treino','refresh','qz','sair')};
    const h=tr.fase?q.hist[q.hist.length-1]:null, eid='trn_'+tr.ids[tr.i]+'_'+D.iso(D.today());
    const alts=Qz.L.map((l,i)=>tr.fase?'<div class="dom-row qz-r'+(l===q.g?' cor':l===tr.resp?' min':'')+'"><p><b>'+l+')</b> '+UI.esc(q.alt[i])+(l===q.g?' '+UI.tag('ok','gabarito'):'')+(l===tr.resp?' '+UI.tag('warn','sua resposta'):'')+'</p>'+UI.ta('Por que está certa ou errada?','questoes.'+tr.ids[tr.i]+'.an.'+l)+'</div>':
      '<button type="button" class="qz-alt'+(tr.resp===l?' on':'')+'" data-act="qz" data-arg="resp:'+l+'" aria-pressed="'+(tr.resp===l)+'"><b>'+l+')</b> '+UI.esc(q.alt[i])+'</button>').join('');
    return {body:UI.card({id:'qz-q',title:'Questão '+(tr.i+1)+' de '+tr.ids.length,body:'<div class="qz-prog" role="progressbar" aria-valuemin="0" aria-valuemax="'+tr.ids.length+'" aria-valuenow="'+(tr.i+1)+'"><i style="width:'+Math.round((tr.i+(tr.fase?1:0))*100/tr.ids.length)+'%"></i></div><p class="sub">'+(q.of?'Oficial':'Autoral')+(Qz.origem(q)?' · '+UI.esc(Qz.origem(q)):'')+'</p>'+Qz.tb(q)+'<div class="qz-en">'+UI.esc(q.e)+'</div>'+
      (tr.fase?'<div class="aviso '+(h.ok?'info':'erro')+'" role="status"><div><b>'+(h.ok?'Você acertou':'Você errou')+'</b>em '+Sim.hms(h.seg)+'. Gabarito: '+UI.esc(q.g)+'.</div></div>'+(h.just?'<p class="sub"><b>Sua justificativa:</b> '+UI.esc(h.just)+'</p>':'')+'<p class="sub"><b>Justificativa da questão:</b> '+UI.esc(q.j||'não informada.')+'</p>':'')+'<div class="qz-alts">'+alts+'</div>'+
      (tr.fase?'<div class="row-btns">'+Qz.bt(h.chute?'✓ Acertei por chute':'Acertei por chute','chute')+Qz.bt('Editar justificativa','just:'+tr.ids[tr.i])+(Store.getp(['erros',eid])?Qz.bt('Abrir no caderno de erros','erro'):'')+'</div><p class="note">'+(h.chute?'Registrado no caderno como T5 (acerto por chute).':h.ok?'Acertou sem segurança? Toque em “Acertei por chute” e ele entra no caderno como erro.':'Este erro já entrou no caderno (Revisar › Erros). Classifique o tipo quando puder.')+'</p>':UI.field('Sua justificativa curta (opcional)','<textarea id="qz-just">'+UI.esc(tr.just)+'</textarea>'))+'<div class="row-btns">'+Qz.bt('Encerrar treino','sair')+'</div>'}),
      primary:tr.fase?pri('Próxima questão','go','qz','prox'):pri('Ver gabarito','check','qz','ver')}; },
  act(arg){ const [op,v]=arg.split(':'), tr=S.tr, j=document.getElementById('qz-just'); if(tr&&j) tr.just=j.value;
    const q=tr&&(Store.data.questoes||{})[tr.ids[tr.i]];
    if(op==='pag'){ S.qpag=+v; setTimeout(()=>{ const c=document.querySelector('[data-qtopo]'); if(c) c.scrollIntoView(); },60); }
    if(op==='just'){ const z=(Store.data.questoes||{})[v]; if(!z) return UI.toast('Questão não encontrada');
      return UI.sheet({title:'Justificativa'+(Qz.cod(z)?' · '+Qz.cod(z):''),body:'<p class="sub">'+UI.esc(z.e.length>160?z.e.slice(0,160).trim()+'…':z.e)+'</p><p class="sub"><b>Gabarito:</b> '+UI.esc(z.g||'')+'</p>'+
        UI.field('Justificativa (por que o gabarito está certo e o que cada alternativa errada escondia)','<textarea id="qz-jx" rows="8">'+UI.esc(z.j||'')+'</textarea>')+
        (z.jx&&z.j!==z.jx?'<p class="note">Você já alterou o texto original. Para voltar a ele, use o botão abaixo.</p>':'')+
        '<div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+(z.jx&&z.j!==z.jx?Qz.bt('Voltar ao original','just-orig:'+v):'')+Qz.bt('Salvar justificativa','just-ok:'+v,'primary')+'</div>'}); }
    if(op==='just-ok'||op==='just-orig'){ const z=(Store.data.questoes||{})[v], t=document.getElementById('qz-jx'); if(!z) return;
      let val=op==='just-orig'?(z.jx||''):(t?t.value.trim():z.j||''); if(!val&&z.jx) val=z.jx; z.j=val; Store.save(); UI.close();
      UI.toast(op==='just-orig'?'Voltou ao texto original':(val?'Justificativa salva':'Justificativa removida')); return App.render(true); }
    if(op==='editar'){ if((Store.data.questoes[v]||{}).fixa) return UI.toast('Questão fixa: altere na planilha'); S.qed=v; }
    else if(op==='cancelar') S.qed='';
    else if(op==='filtro'){ S.sel.qf=v; S.sel.qb=S.sel.qp=S.sel.qa=''; }
    else if(op==='salvar'){ const g=k=>document.getElementById('qz-'+k).value.trim(), alt=Qz.L.map((l,i)=>g(i));
      if(!g('e')||alt.some(x=>!x)||!g('g')||!g('a')) return UI.toast('Preencha enunciado, 5 alternativas, gabarito e assunto');
      const id=S.qed==='nova'?'q'+Date.now():S.qed; Store.data.questoes[id]=Object.assign({hist:[]},Store.data.questoes[id],{e:g('e'),alt,g:g('g'),j:g('j'),a:g('a'),of:g('of')==='1',ano:g('ano'),banca:g('banca'),cargo:g('cargo'),num:g('num'),link:g('link')}); S.qed=''; UI.toast('Questão salva'); }
    else if(op==='apagar') return UI.sheet({title:'Apagar esta questão?',body:'<p>Não dá para desfazer.</p><div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+Qz.bt('Apagar','apagarok:'+v,'danger solid')+'</div>'});
    else if(op==='apagarok'){ if((Store.data.questoes[v]||{}).fixa){ UI.close(); return UI.toast('Questão fixa: altere na planilha'); } delete Store.data.questoes[v]; UI.close(); }
    else if(op==='comecar') S.tr={ids:Qz.filtro().sort(()=>Math.random()-.5).slice(0,+(S.sel.tq||10)).map(x=>x.id),i:0,ac:0,resp:'',just:'',fase:0,t0:Date.now()};
    else if(op==='sair') S.tr=null;
    else if(op==='resp') tr.resp=v;
    else if(op==='ver'){ if(!tr.resp) return UI.toast('Escolha uma alternativa para ver a resposta'); const ok=tr.resp===q.g; if(ok) tr.ac++; (q.hist=q.hist||[]).push({d:D.iso(D.today()),r:tr.resp,ok,seg:Math.round((Date.now()-tr.t0)/1000),just:tr.just}); tr.fase=1;
      if(!ok) Err.auto({id:'trn_'+tr.ids[tr.i]+'_'+D.iso(D.today()),fonte:'treino',origem:Qz.origem(q)||'Questão autoral',a:q.a,eixo:Qz.eixo(q),resp:tr.resp,gab:q.g,qid:tr.ids[tr.i],snap:Qz.snap(q)}); Auto.dom([q.a]); }
    else if(op==='chute'){ const h=q.hist[q.hist.length-1]; if(!h.ok&&!h.chute) return UI.toast('Só dá para marcar chute em uma resposta certa'); h.chute=!h.chute; h.ok=!h.chute; tr.ac+=h.ok?1:-1;
      const ce='trn_'+tr.ids[tr.i]+'_'+D.iso(D.today());
      if(h.chute) Err.auto({id:ce,fonte:'treino',origem:Qz.origem(q)||'Questão autoral',a:q.a,eixo:Qz.eixo(q),resp:q.g,gab:q.g,tipo:4,qid:tr.ids[tr.i],snap:Qz.snap(q)});
      else { const e=Store.getp(['erros',ce]); if(e&&e.tipo===4&&!e.corrigir) delete Store.data.erros[ce]; } Auto.dom([q.a]); }
    else if(op==='erro'){ Err.form('trn_'+tr.ids[tr.i]+'_'+D.iso(D.today())); return; }
    else if(op==='prox'){ tr.i++; tr.resp=tr.just=''; tr.fase=0; tr.t0=Date.now(); }
    Store.save(); App.render(op==='resp'||op==='chute'); },
  /* usa o banco no simulado quando há questões suficientes em todos os eixos */
  paraSimulado(x){ if(/^p\d+$/.test(x.modo)){ Sim.regProvas(); const v=Sim.provas().find(z=>z.id===x.modo); if(!v) return; x.qs={}; let n=0;
      ['esp','por','pol'].forEach(k=>v.l.filter(q=>Qz.eixo(q)===k).forEach(q=>{ n++; x.qs[n]={id:q.id,e:q.e,alt:q.alt,tb:q.tb}; x.g[n]=q.g; })); return; }
    /* N9: prefere questões ainda não feitas (em simulado ou treino); se faltar questão num eixo, devolve o aviso */
    const vistas=new Set(); Sim.feitos().forEach(f=>{ if(f.qs) for(const k in f.qs) vistas.add(f.qs[k].e); });
    const fez=q=>(vistas.has(q.e)||(q.hist&&q.hist.length))?1:0;
    const pegar=Sim.areas(x.modo).map(([k,a,b])=>({k,a,b,l:Qz.todas().filter(q=>Qz.eixo(q)===k).sort(()=>Math.random()-.5).sort((p,r)=>fez(p)-fez(r))}));
    const falta=pegar.filter(p=>p.l.length<p.b-p.a+1);
    if(falta.length) return 'Faltam questões no banco para este simulado: '+falta.map(p=>Data.eixos[p.k].curto+' (tem '+p.l.length+', precisa de '+(p.b-p.a+1)+')').join('; ')+'.'; x.qs={}; pegar.forEach(p=>{ for(let n=p.a;n<=p.b;n++){ const q=p.l[n-p.a]; x.qs[n]={id:q.id,e:q.e,alt:q.alt,tb:q.tb}; x.g[n]=q.g; } }); }
};
/* texto-base: fica só em banco-questoes.js (window.BANCO_QUESTOES.textos); a questão guarda apenas o id em q.tb */
Qz.tb=function(q){ try{ const B=window.BANCO_QUESTOES, t=q&&q.tb&&B&&B.textos&&B.textos[q.tb]; if(!t) return '';
  return '<details class="qz-tb" open><summary>Texto-base · '+UI.esc(t.titulo||'')+'</summary>'+(t.img?'<img src="'+t.img+'" alt="'+UI.esc(t.titulo||'Figura do texto-base')+'">':'')+(t.txt?'<div class="qz-tx">'+UI.esc(t.txt)+'</div>':'')+(t.fonte?'<p class="sub">'+UI.esc(t.fonte)+'</p>':'')+'</details>'; }catch(e){ return ''; } };
/* questões fixas: vêm do arquivo banco-questoes.js e entram em todos os aparelhos; histórico e comentários de cada questão ficam salvos neste aparelho */
Qz.carregaFixas=function(){ try{ const B=window.BANCO_QUESTOES; if(!B||!Array.isArray(B.questoes)) return; const q=Store.data.questoes=Store.data.questoes||{}; let mudou=false;
  B.questoes.forEach(b=>{ const o=q[b.id], n=Object.assign({},o||{},b,{fixa:true,hist:(o&&o.hist)||[]}); delete n.id; if(o&&o.j&&!b.j) n.j=o.j;
    { const X=window.CONTEUDO_EXTRA&&window.CONTEUDO_EXTRA.just&&window.CONTEUDO_EXTRA.just[b.id]; if(X&&!b.j){ const meu=o&&o.j&&o.j!==o.jx; if(!meu) n.j=X; n.jx=X; } }
    if(JSON.stringify(o)!==JSON.stringify(n)){ q[b.id]=n; mudou=true; } });
  if(mudou) Store.write(); }catch(e){} };
Screens.treinar.questoes=Qz.banco;
Screens.treinar.treino=Qz.treino;

/* ===== AUTOMAÇÕES (aplicam sozinhas; cada uma tem botão "Desfazer") =====
   1. erro com assunto  -> revisões D+1, D+7 e D+30 (as mesmas regras de semana do roteiro)
   2. erro com "o que corrigir" -> flashcard
   3. respostas (questões, simulados, flashcards, revisões e jogos) -> as 4 notas de domínio do assunto, com mínimo de respostas
   4. cópia de segurança diária neste aparelho (as 3 últimas)
   O registro do que foi feito fica em Store.data.auto.log. */
const Auto={ SK:'estudo:v1:snap',
  log(o){ const a=Store.data.auto=Store.data.auto||{log:[]}; a.log=a.log||[]; const t=Date.now();
    if(o.k){ const x=a.log.find(z=>!z.feito&&z.k===o.k); if(x){ if(o.upd) x.txt=o.txt; x.t=t; return; } }
    a.log.push({id:'a'+t.toString(36)+Math.random().toString(36).slice(2,4),t:t,k:o.k||'',tipo:o.tipo,txt:o.txt,und:o.und,feito:false});
    if(a.log.length>60) a.log.splice(0,a.log.length-60); },
  lista(tp,dias){ const lim=Date.now()-(dias||14)*864e5; return (((Store.data.auto||{}).log)||[]).filter(z=>!z.feito&&z.t>lim&&(!tp||tp.indexOf(z.tipo)>=0)).slice().reverse().slice(0,dias?30:8); },
  /* card recolhido por padrão; só mostra os últimos 2 dias; revisões criadas por erros viram uma linha só, sem Desfazer */
  card(tp,id){ const l=Auto.lista(tp,2); if(!l.length) return '';
    const er=Store.data.erros||{}, rv=l.filter(z=>z.tipo==='rev'&&((z.und||{}).keys||[]).length), ou=l.filter(z=>z.tipo!=='rev');
    let nr=0; const tm={}; rv.forEach(z=>{ const u=z.und||{}; nr+=(u.keys||[]).length; const e=er[u.eid]; if(e&&e.a&&findAssunto(e.a)) tm[e.a]=1; });
    const ts=Object.keys(tm), nt=ts.length;
    const nd=ou.filter(z=>z.tipo==='dom').length, nf=ou.filter(z=>z.tipo==='fc').length, p=[];
    if(nd) p.push(D.plural(nd,'nota ajustada','notas ajustadas')); if(nf) p.push(D.plural(nf,'flashcard criado','flashcards criados')); if(nr) p.push(D.plural(nr,'revisão criada','revisões criadas'));
    if(!p.length) return '';
    const dt=z=>new Date(z.t).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'});
    const row=(txt,z,btn)=>'<li><div class="li" style="align-items:flex-start"><div class="grow">'+UI.esc(txt)+'<div class="s">'+dt(z)+'</div></div>'+btn+'</div></li>';
    let h=''; if(nr) h+=row(D.plural(nr,'revisão criada','revisões criadas')+' porque você errou questões '+(nt===1?'de “'+findAssunto(ts[0]).a[1]+'”':nt>1?'em '+nt+' temas':'desses temas'),rv[0],'');
    h+=ou.map(z=>row(z.txt,z,UI.btn({label:'Desfazer',act:'auto',arg:'undo:'+z.id,cls:'sm'}))).join('');
    return UI.card({id:'au-'+id,title:'Feito automaticamente',collapsed:true,sum:p.join(' · '),body:'<p class="note">O app fez isto sozinho nos últimos 2 dias. Toque em Desfazer se não quiser.</p><ul class="list">'+h+'</ul>'}); },
  junta(r,h){ if(h){ if(r.md) r.md.list+=h; else r.body+=h; } return r; },
  /* 1 e 2: o que sai de um erro */
  erro(id){ Auto.rev(id); Auto.fc(id); },
  rev(id){ const e=Store.data.erros&&Store.data.erros[id]; if(!e||e.rv||!e.a||!findAssunto(e.a)||(e.noauto&&e.noauto.rev)||!D.parse(e.data)) return;
    const t=D.mk(D.parse(e.data)), ks=[]; Store.data.revisoes=Store.data.revisoes||{};
    Rev.tipos(e.a).forEach(tag=>{ const k=e.a+'|'+e.data+'|'+tag; if(Store.data.revisoes[k]) return; Store.data.revisoes[k]={a:e.a,base:e.data,tag:tag,prox:Rev.teto(Rev.mais(t,Rev.dias[tag])),feita:'',hist:[],ori:'erro'}; ks.push(k); });
    e.rv=ks;
    if(ks.length) Auto.log({tipo:'rev',txt:D.plural(ks.length,'revisão criada','revisões criadas')+' para “'+findAssunto(e.a).a[1]+'”, porque você errou questões desse tema',und:{keys:ks,eid:id}});
    Store.save(); },
  fc(id){ const e=Store.data.erros&&Store.data.erros[id]; if(!e||!e.corrigir||!e.a||!findAssunto(e.a)||(e.noauto&&e.noauto.fc)) return;
    const fid='fe_'+id, q=e.qid&&(Store.data.questoes||{})[e.qid], nome=findAssunto(e.a).a[1], fl=Store.data.flashcards=Store.data.flashcards||{}, old=fl[fid];
    const T=Err.fcTexto(e), f=T.f, v=T.v;
    if(old){ if(old.v!==e.fcv||(old.f===f&&old.v===v)) return; Auto.log({k:'fc:'+fid,tipo:'fc',txt:'Flashcard do seu erro em “'+nome+'” criado',und:{eid:id,fid:fid,antes:{f:old.f,v:old.v}}}); }
    else Auto.log({k:'fc:'+fid,tipo:'fc',txt:'Flashcard criado a partir do seu erro em “'+nome+'”',und:{eid:id,fid:fid,novo:true}});
    Fc.cria(fid,f,v,e.a); e.fcv=v; Store.save(); },
  /* 3: as quatro notas de domínio (Recordar, Diferenciar, Aplicar, Transferir) saem das respostas feitas no app.
     Com menos de MIN respostas no assunto, a nota fica ausente ("sem dados suficientes"): não entra em média e não vale zero. */
  MIN:10,
  aSim(x){ const o={}; if(x&&x.qs) for(const k in x.qs){ const b=Qz.todas().find(z=>z.e===x.qs[k].e); if(b&&b.a) o[b.a]=1; } return Object.keys(o); },
  todosIds(){ const l=[]; for(const k in Data.eixos) Data.eixos[k].assuntos.forEach(a=>l.push(a[0])); return l; },
  /* respostas por assunto: [n, acertos] para cada uma das quatro notas */
  contagem(){ const R={}, ok=a=>a&&findAssunto(a), z=a=>R[a]||(R[a]=[[0,0],[0,0],[0,0],[0,0]]), emap={};
    /* Aplicar = todas as respostas a questões (treino e simulado). Transferir = 1ª resposta de cada questão do treino (questão nova) + simulados */
    Qz.todas().forEach(q=>{ if(q.a) emap[q.e]=q.a; if(!ok(q.a)) return; (q.hist||[]).forEach((h,i)=>{ const c=z(q.a); c[2][0]++; if(h.ok) c[2][1]++; if(i===0){ c[3][0]++; if(h.ok) c[3][1]++; } }); });
    Sim.feitos().forEach(x=>{ if(!x.qs) return; for(const k in x.qs){ if(!x.g[k]) continue; const a=emap[x.qs[k].e]; if(!ok(a)) continue; const c=z(a), v=(x.r[k]&&x.r[k]===x.g[k])?((x.m&&x.m[k])?0.5:1):0; c[2][0]++; c[2][1]+=v; c[3][0]++; c[3][1]+=v; } });
    /* Recordar = flashcards e revisões (D+1, D+7, D+30); "com dúvida" vale meio acerto */
    const hit=r=>r==='acertei'?1:r==='duvida'?0.5:0;
    Object.values(Store.data.flashcards||{}).forEach(c=>{ if(!c||!ok(c.a)) return; (c.hist||[]).forEach(h=>{ const t=z(c.a)[0]; t[0]++; t[1]+=hit(h.r); }); });
    Object.values(Store.data.revisoes||{}).forEach(x=>{ if(!x||!ok(x.a)) return; (x.hist||[]).forEach(h=>{ const t=z(x.a)[0]; t[0]++; t[1]+=hit(h.r); }); });
    /* Diferenciar = Termo certo, Forca e Ordem certa (gravados em jogos.resp ao fim de cada partida) */
    const J=(Store.data.jogos||{}).resp||{}; for(const a in J){ if(!ok(a)) continue; const t=z(a)[1]; ['ter','for','ord'].forEach(k=>{ const v=J[a][k]; if(v){ t[0]+=v[0]; t[1]+=v[1]; } }); }
    return R; },
  nota(c){ if(!c||c[0]<Auto.MIN) return null; const p=c[1]/c[0]; return p<0.4?0:p<0.6?1:p<0.8?2:3; },
  fx(D0,i){ return ((D0&&D0.fx)||[]).indexOf(i)>=0||(i===2&&!!(D0&&D0.noauto)); },
  fmt(x){ return (Math.round(x*10)/10).toString().replace('.',','); },
  /* N1: se o banco não carregou, as questões fixas guardadas só em forma resumida (sem enunciado) ficam fora da conta; então não recalcula nem grava notas */
  bancoFalta(){ const B=window.BANCO_QUESTOES; if(B&&Array.isArray(B.questoes)) return false; return Object.values(Store.data.questoes||{}).some(q=>q&&!q.e); },
  dom(ids,quiet){ if(Auto.bancoFalta()) return; const C=Auto.contagem(), dm=Store.data.dominio=Store.data.dominio||{}; let mud=false;
    (ids||Auto.todosIds()).forEach(aid=>{ if(!aid||!findAssunto(aid)) return; const cs=C[aid]||[[0,0],[0,0],[0,0],[0,0]]; let D0=dm[aid];
      if(!D0){ if(!cs.some(c=>c[0])) return; D0=dm[aid]={notas:[null,null,null,null],data:''}; }
      if(!Array.isArray(D0.notas)) D0.notas=[null,null,null,null];
      if(!D0.auto){ D0.auto=true; if(D0.notas.some(x=>x!=null)&&!D0.legado) D0.legado={notas:D0.notas.slice(),data:D0.data||''}; }
      const cc=cs.map(c=>[c[0],Math.round(c[1]*10)/10]); if(JSON.stringify(D0.c)!==JSON.stringify(cc)){ D0.c=cc; mud=true; }
      for(let i=0;i<4;i++){ if(Auto.fx(D0,i)) continue; const nova=Auto.nota(cs[i]), atual=D0.notas[i]==null?null:D0.notas[i]; if(nova===atual) continue;
        if(!quiet) Auto.log({k:'dom:'+aid+':'+i,upd:true,tipo:'dom',txt:'Nota “'+Data.niveis[i][0]+'” de “'+findAssunto(aid).a[1]+'”: '+(atual==null?'sem nota':atual)+' → '+(nova==null?'sem dados suficientes':nova)+' ('+Auto.fmt(cs[i][1])+' de '+cs[i][0]+' respostas)',und:{aid:aid,i:i,antes:atual}});
        D0.notas[i]=nova; D0.data=D.iso(D.today()); mud=true; } });
    if(mud) Store.save(); },
  /* as quatro linhas do cartão "Nota de domínio" de um assunto */
  linhas(id){ const D0=(Store.data.dominio||{})[id]||{}, c=D0.c||[[0,0],[0,0],[0,0],[0,0]];
    return Data.niveis.map((n,i)=>{ const nota=(D0.notas||[])[i], tot=c[i][0], frz=Auto.fx(D0,i); let t;
      if(frz) t=(nota!=null?'Nota '+nota:'Sem nota')+' · desfeita por você, o app não calcula mais';
      else if(nota!=null) t='<b>Nota '+nota+'</b> · '+D.plural(tot,'resposta','respostas');
      else t='sem dados suficientes · '+Math.min(tot,Auto.MIN)+' de '+Auto.MIN+' respostas';
      return '<div class="dom-row"><b>'+(i+1)+'. '+n[0]+'</b> <span class="sub">— '+n[1]+'</span><div class="sub" style="margin-top:6px">'+t+'</div>'+(frz?'<div style="margin-top:6px">'+UI.btn({label:'Voltar ao automático',act:'auto',arg:'reativa:'+id+'|'+i,cls:'sm'})+'</div>':'')+'</div>'; }).join(''); },
  /* desfazer */
  act(arg){ const [op,id]=String(arg).split(':');
    if(op==='undo') Auto.undo(id);
    else if(op==='reativa'){ const p=String(id).split('|'), a=p[0], i=+p[1], D0=(Store.data.dominio||{})[a]; if(D0){ D0.fx=(D0.fx||[]).filter(x=>x!==i); if(i===2) D0.noauto=false; Auto.dom([a],true); Store.save(); } UI.toast('A nota voltou a ser calculada'); }
    else if(op==='rest'){ const l=Auto.snaps(), z=l[+id]; if(!z) return; return UI.sheet({title:'Restaurar esta cópia?',body:'<p>Os dados atuais serão trocados pela cópia de '+Auto.dm(z.d)+'. Antes disso o app guarda uma cópia do estado atual.</p><div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:'Restaurar',style:'danger solid',act:'auto',arg:'restok:'+id})+'</div>'}); }
    else if(op==='restok'){ const l=Auto.snaps(), z=l[+id]; if(!z) return; let o=null; try{ o=JSON.parse(z.j); }catch(e){} if(!o) return UI.toast('Essa cópia não pôde ser lida');
      Auto.snap(true); Store.leisPoe(o.leis); delete o.leis; Store.data=Store.migrate(o); Qz.carregaFixas(); Store.save(); UI.close(); UI.toast('Cópia restaurada'); }
    App.render(true); },
  undo(id){ const a=Store.data.auto, z=a&&a.log.find(x=>x.id===id); if(!z||z.feito) return; const u=z.und||{}, er=Store.data.erros||{};
    if(z.tipo==='rev'){ let fica=0; (u.keys||[]).forEach(k=>{ const r=Store.data.revisoes[k]; if(!r) return; if(r.hist&&r.hist.length) fica++; else delete Store.data.revisoes[k]; });
      const e=er[u.eid]; if(e){ e.rv=[]; e.noauto=Object.assign({},e.noauto,{rev:true}); } UI.toast(fica?'Desfeito, menos as revisões que você já respondeu':'Revisões desfeitas'); }
    else if(z.tipo==='fc'){ const c=Store.data.flashcards[u.fid]; const e=er[u.eid];
      if(c&&u.novo&&c.hist&&c.hist.length) return UI.toast('Você já respondeu este flashcard. Apague-o em Revisar › Flashcards se quiser.');
      if(c&&u.novo) delete Store.data.flashcards[u.fid]; else if(c&&u.antes){ c.f=u.antes.f; c.v=u.antes.v; if(e) e.fcv=u.antes.v; }
      if(e) e.noauto=Object.assign({},e.noauto,{fc:true}); UI.toast('Flashcard desfeito'); }
    else if(z.tipo==='dom'){ const i=u.i==null?2:u.i, D0=(Store.data.dominio||{})[u.aid]; if(D0&&Array.isArray(D0.notas)){ D0.notas[i]=u.antes; D0.fx=(D0.fx||[]).filter(x=>x!==i).concat(i); if(i===2) D0.auto2=false; } UI.toast('Nota desfeita. O app não muda mais esta nota neste assunto.'); }
    z.feito=true; Store.save(); },
  /* 4: cópia de segurança diária */
  dm(iso){ const a=D.parse(iso); return a?D.dm(D.mk(a)):''; },
  snaps(){ try{ const l=JSON.parse(localStorage.getItem(Auto.SK)||'[]'); return Array.isArray(l)?l:[]; }catch(e){ return []; } },
  snap(force){ try{ if(!Store.ok||!Store.data) return; const hoje=D.iso(D.today()), l=Auto.snaps(); if(!force&&l.length&&l[l.length-1].d===hoje) return;
      l.push({d:hoje,h:Date.now(),j:Store.serX()}); while(l.length>3) l.shift();
      try{ localStorage.setItem(Auto.SK,JSON.stringify(l)); Auto.snapErro=false; }catch(e){ try{ localStorage.setItem(Auto.SK,JSON.stringify(l.slice(-1))); Auto.snapErro=false; UI.toast('Falta espaço: o app guardou só a cópia de hoje. Faça um backup em Perfil › Dados e backup.'); }catch(e2){ Auto.snapErro=true; UI.toast('Não foi possível gravar a cópia automática de hoje. Faça um backup em Perfil › Dados e backup.'); } } }catch(e){} },
  snapCard(){ const l=Auto.snaps();
    return UI.card({id:'au-snap',title:'Cópias automáticas deste aparelho',collapsed:!l.length,sum:l.length?'':'Ainda não há cópias.',body:(Auto.snapErro?'<div class="aviso erro"><div><b>A última cópia automática falhou</b>Falta espaço neste aparelho. Faça um backup manual em Perfil › Dados e backup.</div></div>':'')+'<p class="note">O app guarda sozinho uma cópia por dia (as 3 últimas) ao abrir. Ela protege contra engano e restauração errada. Se o aparelho for perdido, use a sincronização na nuvem.</p>'+
      (l.length?'<ul class="list">'+l.map((z,i)=>({z:z,i:i})).reverse().map(o=>'<li><div class="li"><div class="grow">'+Auto.dm(o.z.d)+'<div class="s">'+Math.max(1,Math.round(o.z.j.length/1024))+' KB</div></div>'+UI.btn({label:'Restaurar',act:'auto',arg:'rest:'+o.i,cls:'sm'})+'</div></li>').join('')+'</ul>':'<p class="sub">Ainda não há cópias.</p>')}); }
};
[['revisar','erros',['rev','fc','dom']],['revisar','fila',['rev']],['revisar','cards',['fc']],['edital','lacunas',['dom']],['treinar','resultados',['rev','fc','dom']]].forEach(([tab,sub,tp])=>{ const f=Screens[tab][sub]; Screens[tab][sub]=function(){ return Auto.junta(f.apply(this,arguments),Auto.card(tp,tab+'-'+sub)); }; });
Screens.biblioteca.backup=(function(old){ return function(){ const r=old.apply(this,arguments); r.body+=Auto.snapCard(); return r; }; })(Screens.biblioteca.backup);

/* ===== ETAPA 13: Diário de estudo (humor e energia de 1 a 5, gráfico semanal) ===== */
/* Fica em dias[data].diario = {estudei, min, humor, energia}. Campos de texto salvam sozinhos. */
const Dia={
  iso(){ return S.sel.dd||D.iso(D.today()); },
  dt(i){ return D.mk(D.parse(i)||D.parse(D.iso(D.today()))); },
  get(i){ return ((Store.data.dias[i]||{}).diario)||{}; },
  /* minutos do dia: o que foi digitado no diário; se vazio, a soma dos blocos concluídos */
  mins(i){ const m=parseInt(Dia.get(i).min,10); return isNaN(m)?D.horasDia(i):m; },
  tem(g){ return !!(g&&(g.estudei||g.min||g.humor||g.energia)); },
  chart(vals,labels,nome,mx,cor){ return '<div class="chart" role="img" aria-label="'+UI.esc(nome+': '+labels.map((l,k)=>l+' '+(vals[k]||'sem registro')).join(', '))+'">'+vals.map((v,k)=>'<div><i style="height:'+(v?6+Math.round(v/mx*64):4)+'px'+(cor?';background:'+cor+';opacity:.9':'')+'"></i>'+(v||'–')+'<br>'+UI.esc(labels[k])+'</div>').join('')+'</div>'; },
  media(a){ const v=a.filter(x=>x); return v.length?(v.reduce((p,q)=>p+q,0)/v.length).toFixed(1).replace('.',','):'–'; },
  tela(){ const i=Dia.iso(), t=Dia.dt(i), g=Dia.get(i), hoje=D.iso(D.today()), pend=(Store.data.dias[i]||{}).pendencia;
    const seg=(k,nome)=>'<div class="field"><span>'+nome+' (1 a 5)</span><div class="seg" role="group" aria-label="'+nome+'">'+[1,2,3,4,5].map(v=>'<button type="button" data-act="di" data-arg="'+k+':'+v+'" aria-pressed="'+(g[k]===v)+'">'+v+'</button>').join('')+'</div></div>';
    const form=UI.card({id:'di-f',title:'Diário de estudo · '+D.dm(t)+(i===hoje?' (hoje)':''),body:
      UI.field('Dia','<input type="date" data-sel="dd" value="'+i+'">','Mude a data para ver ou completar outro dia.')+
      UI.field('O que estudei',UI.ta('Assuntos, páginas, questões…','dias.'+i+'.diario.estudei'))+
      UI.field('Quanto tempo (minutos)','<input type="number" inputmode="numeric" min="0" data-store="dias.'+i+'.diario.min" value="'+UI.esc(g.min||'')+'" placeholder="'+D.horasDia(i)+'">','Se ficar vazio, vale a soma dos blocos concluídos em Hoje ('+D.horasDia(i)+' min).')+
      '<p class="sub" style="margin:0 0 8px">Humor e energia: 1 = muito baixo, 5 = muito alto. Toque de novo para limpar.</p><div class="di-g">'+seg('humor','Humor')+seg('energia','Energia')+'</div>'+
      (typeof pend==='string'&&pend?'<p class="note">Pendência anotada ao concluir o dia: '+UI.esc(pend)+'</p>':'')+
      (i!==hoje?'<div class="row-btns">'+UI.btn({label:'Voltar para hoje',act:'di',arg:'hoje',cls:'sm'})+'</div>':'')});
    /* semana (segunda a sábado) do dia escolhido */
    const dias=D.semanaDias(t), isos=dias.map(d=>D.iso(d)), nomes=['Seg','Ter','Qua','Qui','Sex','Sáb'];
    const lab=dias.map((d,k)=>nomes[k]+' '+String(d.getDate()).padStart(2,'0'));
    const hu=isos.map(x=>Dia.get(x).humor||0), en=isos.map(x=>Dia.get(x).energia||0), mi=isos.map(x=>Dia.mins(x));
    const reg=isos.filter(x=>Dia.tem(Dia.get(x))).length;
    const graf=UI.card({id:'di-g',title:'Semana de '+D.dm(dias[0])+' a '+D.dm(dias[5]),action:UI.tag(reg?'ok':'warn',reg+' de 6 dias'),body:
      '<div class="row-btns">'+UI.btn({label:'Semana anterior',act:'di',arg:'sem:-1',cls:'sm'})+UI.btn({label:'Próxima semana',act:'di',arg:'sem:1',cls:'sm'})+'</div>'+
      '<p style="margin:12px 0 4px"><b>Humor · média '+Dia.media(hu)+'</b></p>'+Dia.chart(hu,lab,'Humor',5,'var(--c-evo)')+
      '<p style="margin:12px 0 4px"><b>Energia · média '+Dia.media(en)+'</b></p>'+Dia.chart(en,lab,'Energia',5,'var(--c-du)')+
      '<p style="margin:12px 0 4px"><b>Minutos estudados</b></p>'+Dia.chart(mi,lab,'Minutos estudados',Math.max.apply(null,mi.concat([240])),'var(--c-prog)')+
      '<p class="note" style="margin-top:8px">Compare os três gráficos no mesmo dia para ver o que ajuda no seu estudo. Dia sem registro aparece com traço.</p>'});
    /* registros recentes */
    const rec=Object.keys(Store.data.dias).filter(x=>Dia.tem(Dia.get(x))).sort().reverse().slice(0,14);
    const hist=UI.card({id:'di-h',title:'Registros recentes',collapsed:true,body:rec.length?'<ul class="list">'+rec.map(x=>{ const r=Dia.get(x); return '<li><button type="button" class="li" data-act="di" data-arg="abrir:'+x+'"><div class="grow"><div class="t">'+D.dm(Dia.dt(x))+' · '+Dia.mins(x)+' min</div><div class="s">Humor '+(r.humor||'–')+' · Energia '+(r.energia||'–')+(r.estudei?' · '+UI.esc(String(r.estudei).slice(0,80)):'')+'</div></div>'+UI.ic('go','go')+'</button></li>'; }).join('')+'</ul>':UI.empty({em:'notes',text:'Nenhum registro ainda. Preencha o diário de hoje e toque em “Salvar diário”.',label:'Ir para o diário de hoje',act:'di',arg:'hoje'})});
    return {body:form+graf+hist,primary:pri('Salvar diário','check','di','salvar')}; },
  act(arg){ const p=arg.indexOf(':'), op=p<0?arg:arg.slice(0,p), v=p<0?'':arg.slice(p+1), i=Dia.iso();
    if(op==='humor'||op==='energia'){ Store.setp(['dias',i,'diario',op],Dia.get(i)[op]===+v?'':+v); }
    else if(op==='sem'){ const t=Dia.dt(i); S.sel.dd=D.iso(new Date(t.getFullYear(),t.getMonth(),t.getDate()+7*(+v))); }
    else if(op==='abrir') S.sel.dd=v;
    else if(op==='hoje') S.sel.dd='';
    else if(op==='salvar'){ if(!Dia.tem(Dia.get(i))) return UI.toast('Preencha algo no diário antes de salvar'); Store.save(); UI.toast('Diário salvo'); }
    App.render(true); }
};

/* ===== ETAPA 14: Biblioteca completa (seção 14 em cartões), anotações, dúvidas e busca global ===== */
/* Seção 14 do guia dividida em 14.1 a 14.5, cada uma no seu cartão (14.3 fica em Livros). Nada é resumido. */
Bib.sec14=function(n){ const a=Data.guia[14], idx=a.map((x,i)=>typeof x==='string'&&/^14\.\d/.test(x)?i:-1).filter(i=>i>=0), k=idx.findIndex(i=>a[i].indexOf('14.'+n+' ')===0);
  if(k<0) return null; return {h:a[idx[k]].replace(/^14\.\d+\s+/,'').replace(/^Livros da seção 15: (.)/,function(m,c){return c.toUpperCase();}),body:a.slice(idx[k]+1,k+1<idx.length?idx[k+1]:a.length)}; };
Bib.card14=function(n,col){ const x=Bib.sec14(n); return x?UI.card({id:'b-g14'+n,title:x.h,collapsed:col,body:Bib.blocos(x.body)}):''; };
Bib.cards14=function(){ const a=Data.guia[14], p=a.findIndex(x=>typeof x==='string'&&/^14\.\d/.test(x));
  return UI.card({id:'b-g14i',title:'Sobre os links do guia',collapsed:true,body:Bib.blocos(a.slice(0,p))})+[1,2,4,5].map(n=>Bib.card14(n,true)).join(''); };

/* Anotações rápidas e dúvidas: anotacoes[id] = {t, a (assunto), tipo ('nota' ou 'duvida'), d (data)} */
const Nt={
  K:[['nota','Anotação'],['duvida','Dúvida']],
  nome:id=>{ const f=id&&findAssunto(id); return f?f.a[1]:''; },
  lista(){ const q=edNorm(S.nq||'').trim().split(/\s+/).filter(Boolean), f=S.sel.nt||'';
    const l=Object.entries(Store.data.anotacoes||{}).map(([id,n])=>Object.assign({id},n)).filter(n=>(!f||n.tipo===f)&&q.every(w=>edNorm(n.t+' '+Nt.nome(n.a)).indexOf(w)>=0)).sort((a,b)=>(b.d||'').localeCompare(a.d||'')||b.id.localeCompare(a.id));
    if(!l.length) return (S.nq||f)?UI.empty({em:'notes',text:'Nada encontrado. Troque a palavra ou o filtro.',label:'Limpar busca e filtro',act:'nt',arg:'limpa:'}):UI.empty({em:'notes',text:'Nenhuma anotação ainda. Registre aqui dúvidas e anotações sobre os assuntos.',label:'Nova anotação',act:'novo',arg:'nota'});
    return '<ul class="list">'+l.map(n=>Bib.li('<div class="nt-m">'+UI.tag(n.tipo==='duvida'?'warn':'ok',n.tipo==='duvida'?'dúvida':'anotação')+'<span class="s">'+(n.d?D.dm(D.mk(D.parse(n.d)))+' · ':'')+(Nt.nome(n.a)?UI.esc(Nt.nome(n.a)):'Sem assunto')+(n.eid?' · do caderno de erros':'')+'</span></div><div class="t nt-t">'+UI.esc(n.t)+'</div><div class="row-btns">'+Nt.bt('Editar','editar:'+n.id)+Nt.bt('Apagar','apagar:'+n.id)+'</div>')).join('')+'</ul>'; },
  bt:(l,a)=>UI.btn({label:l,act:'nt',arg:a,cls:'sm'}),
  tela(){ return {body:UI.card({id:'no-l',title:'Anotações e dúvidas',body:'<label class="field"><span class="sr">Buscar anotação</span><input type="search" data-nq placeholder="Buscar anotação" aria-label="Buscar anotação" value="'+UI.esc(S.nq||'')+'"></label>'+UI.chips('nt',[['','Todas'],['duvida','Dúvidas'],['nota','Anotações']],S.sel.nt||'')+'<div id="nt-list">'+Nt.lista()+'</div>'}),fab:pri('Nova anotação','plus','novo','nota')}; },
  form(id,tipo,pre){ Nt.eid=(!id&&pre&&pre.eid)||''; const n=id?Store.getp(['anotacoes',id]):null, v=n||{t:(pre&&pre.t)||'',a:(pre&&pre.a)||'',tipo:tipo||'nota'};
    UI.sheet({title:id?(v.tipo==='duvida'?'Editar dúvida':'Editar anotação'):(v.tipo==='duvida'?'Registrar dúvida':'Nova anotação'),focus:1,body:UI.field(v.tipo==='duvida'?'Qual é a dúvida?':'Anotação','<textarea id="nt-t" placeholder="Escreva aqui">'+UI.esc(v.t)+'</textarea>')+
      UI.field('Assunto (opcional)','<select id="nt-a">'+Err.opcoes(v.a).replace('Escolha o assunto','Sem assunto')+'</select>')+
      UI.field('Tipo','<select id="nt-k">'+Nt.K.map(k=>'<option value="'+k[0]+'"'+(v.tipo===k[0]?' selected':'')+'>'+k[1]+'</option>').join('')+'</select>')+
      '<div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:'Salvar',style:'primary',act:'nt',arg:'salvar:'+(id||'')})+'</div>'}); },
  act(arg){ const p=arg.indexOf(':'), op=arg.slice(0,p), v=arg.slice(p+1);
    if(op==='editar') return Nt.form(v);
    if(op==='limpa'){ S.nq=''; S.sel.nt=''; return App.render(true); }
    if(op==='apagar') return UI.sheet({title:'Apagar esta anotação?',body:'<p>O texto será perdido. Não dá para desfazer.</p><div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:'Apagar anotação',style:'danger solid',act:'nt',arg:'apagarok:'+v})+'</div>'});
    if(op==='apagarok'){ delete Store.data.anotacoes[v]; Store.save(); UI.close(); UI.toast('Anotação apagada'); return App.render(true); }
    if(op==='salvar'){ const t=document.getElementById('nt-t').value.trim(); if(!t) return UI.toast('Escreva o texto antes de salvar');
      const id=v||'n'+Date.now().toString(36), old=Store.data.anotacoes[id], tipo=document.getElementById('nt-k').value;
      Store.setp(['anotacoes',id],Object.assign({t,a:document.getElementById('nt-a').value,tipo,d:old&&old.d?old.d:D.iso(D.today())},(old&&old.eid)?{eid:old.eid}:(Nt.eid?{eid:Nt.eid}:{})),true); Nt.eid=''; UI.close(); UI.toast(tipo==='duvida'?'Dúvida salva':'Anotação salva'); App.render(true); } }
};
Screens.ferramentas.notas=Nt.tela;

/* ===== Transformar qualquer erro em flashcard, anotação, dúvida, "ver depois", revisão, estudo e ficha ===== */
Object.assign(Err,{
  /* texto-base do erro, usado para preencher os formulários */
  base(e){ const f=findAssunto(e.a), nome=f?f.a[1]:'', z=Err.snapDe(e), q=Err.qb(e), J=(q&&q.j)||(z&&z.j)||'', gab=e.gab||(z&&z.g)||'', cl=Err.cl(e)?Data.erros[e.tipo]:null;
    const enun=z&&z.e?(z.e.length>280?z.e.slice(0,280).trim()+'…':z.e):'';
    const fix=e.corrigir||(cl?cl[2]:'');
    return {nome:nome,enun:enun,gab:gab,J:J,fix:fix,orig:Err.orig(e),tipo:cl?cl[0]:''}; },
  fcDe(id){ return (Store.data.flashcards||{})['fe_'+id]; },
  /* flashcard pronto: frente com a questão completa (texto-base, enunciado e alternativas); verso com o gabarito escrito por extenso, o porquê e o que corrigir */
  fcTexto(e){ const b=Err.base(e), z=Err.snapDe(e), nome=b.nome||'sem assunto';
    if(!(z&&z.e)){ return {f:'Erro em “'+nome+'”'+(b.orig?' ('+b.orig+')':'')+'. Como evitar?', v:((b.gab?'Gabarito: '+b.gab+'. ':'')+(b.fix?b.fix+' ':'')+(b.J?'Por quê: '+b.J:'')).trim()}; }
    let t=null; try{ const B=window.BANCO_QUESTOES; t=z.tb&&B&&B.textos&&B.textos[z.tb]; }catch(x){}
    const alt=(z.alt||[]).map((a,i)=>Qz.L[i]+') '+a).join('\n'), i=Qz.L.indexOf(b.gab), certa=z.alt&&i>=0?z.alt[i]:'';
    const f='Erro em “'+nome+'”'+(z.cod?' ('+z.cod+')':'')+'\n\n'+(t?'Texto-base'+(t.titulo?' · '+t.titulo:'')+'\n'+(t.txt||'(a figura está na questão, em Revisar › Erros)')+'\n\n':'')+z.e+(alt?'\n\n'+alt:'');
    const v=(b.gab?'Gabarito: '+b.gab+')'+(certa?' '+certa:''):'')+(b.J?'\n\nPor quê: '+b.J:'')+(b.fix?'\n\nPara não errar de novo: '+b.fix:'');
    return {f:f,v:v.trim()}; },
  notasDe(id){ return Object.entries(Store.data.anotacoes||{}).filter(([k,n])=>n&&n.eid===id).map(([k,n])=>Object.assign({id:k},n)); },
  marcas(e){ let h=''; if(Err.fcDe(e.id)) h+=UI.tag('ok','Flashcard')+' '; const n=Err.notasDe(e.id); if(n.length) h+=UI.tag('ok',n.some(x=>x.tipo==='duvida')&&!n.some(x=>x.tipo!=='duvida')?'Dúvida':'Anotação')+' '; if(e.vd) h+=UI.tag('warn','Ver depois')+' '; return h; },
  vira(arg){ const p=String(arg).indexOf(':'), op=String(arg).slice(0,p), id=String(arg).slice(p+1), e=Store.getp(['erros',id]); if(!e) return UI.toast('Esse erro não existe mais.');
    const f=findAssunto(e.a), b=Err.base(e), li=(k,t,s,ok)=>'<li><button type="button" class="li" data-act="erro-vira" data-arg="'+k+':'+id+'"><div class="grow"><div class="t">'+t+(ok?' '+UI.tag('ok',ok):'')+'</div><div class="s">'+s+'</div></div>'+UI.ic('go','go')+'</button></li>';
    if(op==='menu'){ const nn=Err.notasDe(id);
      return UI.sheet({title:'Transformar este erro em…',body:'<p class="sub">'+UI.esc(b.nome||'Erro sem assunto')+(b.orig?' · '+UI.esc(b.orig):'')+'</p><ul class="list">'+
        li('fc','Flashcard','Frente e verso já preenchidos; você ajusta antes de salvar.',Err.fcDe(id)?'já existe':'')+
        li('nota','Anotação','Guarda o que você aprendeu com este erro em Ferramentas › Anotações.',nn.some(x=>x.tipo!=='duvida')?'já existe':'')+
        li('duvida','Dúvida','Registra o que ficou sem resposta, para perguntar ou pesquisar.',nn.some(x=>x.tipo==='duvida')?'já existe':'')+
        li('vd',e.vd?'Tirar de “ver depois”':'Ver depois','Fica numa lista em Hoje › Revisões e no filtro “Ver depois” dos erros.',e.vd?'marcado':'')+
        li('rev','Agendar revisões','Cria D+1, D+7 (e D+30, quando couber) para o assunto, a partir de hoje.','')+
        li('estudar','Estudar o assunto','Abre o assunto no Edital para reler e marcar como estudado.','')+
        li('ficha','Levar para a ficha do assunto','Acrescenta o erro e o corretivo em “Erros e motivo do erro”.','')+
        '</ul><div class="row-btns">'+UI.btn({label:'Fechar',act:'close'})+'</div>'}); }
    if(op==='fc'){ const c=Err.fcDe(id), a=c?c.a:e.a, T0=Err.fcTexto(e), fr=c?c.f:T0.f,
        ve=c?c.v:T0.v;
      return UI.sheet({title:c?'Editar flashcard deste erro':'Flashcard a partir do erro',body:UI.field('Frente','<textarea id="ef-f">'+UI.esc(fr)+'</textarea>')+UI.field('Verso','<textarea id="ef-v" placeholder="O que você precisa lembrar para não errar de novo">'+UI.esc(ve)+'</textarea>')+UI.field('Assunto','<select id="ef-a">'+Err.opcoes(a)+'</select>')+
        '<div class="row-btns">'+UI.btn({label:'Voltar',act:'erro-vira',arg:'menu:'+id})+UI.btn({label:'Salvar flashcard',style:'primary',act:'erro-vira',arg:'fc-ok:'+id})+'</div>'}); }
    if(op==='fc-ok'){ const fr=document.getElementById('ef-f'), ve=document.getElementById('ef-v'), as=document.getElementById('ef-a'); if(!fr||!ve) return;
      if(!fr.value.trim()||!ve.value.trim()) return UI.toast('Preencha frente e verso');
      Store.data.flashcards=Store.data.flashcards||{}; Fc.cria('fe_'+id,fr.value.trim(),ve.value.trim(),as.value); e.fcv=ve.value.trim(); e.noauto=Object.assign({},e.noauto,{fc:true});
      Store.save(); UI.close(); UI.toast('Flashcard salvo. Ele entra na fila de hoje.'); return App.render(true); }
    if(op==='nota'||op==='duvida'){ const t=op==='duvida'?'Dúvida sobre o erro em “'+(b.nome||'sem assunto')+'”: ':'Erro em “'+(b.nome||'sem assunto')+'”'+(b.orig?' ('+b.orig+')':'')+'.';
      const corpo=op==='duvida'?'':((b.enun?' '+b.enun:'')+(b.gab?' Gabarito: '+b.gab+'.':'')+(b.fix?' '+b.fix:'')+(b.J?' Justificativa: '+b.J:''));
      return Nt.form('',op,{t:(t+corpo).trim(),a:e.a||'',eid:id}); }
    if(op==='vd'){ e.vd=e.vd?'':D.iso(D.today()); Store.save(); UI.close(); UI.toast(e.vd?'Vai aparecer em “Erros para ver depois”':'Saiu de “ver depois”'); return App.render(true); }
    if(op==='rev'||op==='estudar'||op==='ficha'){ if(!f){ UI.toast('Escolha o assunto deste erro primeiro.'); return Err.form(id); }
      if(op==='rev'){ const t=D.today(), base=D.iso(t), ks=[]; Store.data.revisoes=Store.data.revisoes||{};
        Rev.tipos(e.a).forEach(tag=>{ const k=e.a+'|'+base+'|'+tag; if(Store.data.revisoes[k]) return; Store.data.revisoes[k]={a:e.a,base:base,tag:tag,prox:Rev.teto(Rev.mais(t,Rev.dias[tag])),feita:'',hist:[],ori:'erro'}; ks.push(k); });
        e.rv=(Array.isArray(e.rv)?e.rv:[]).concat(ks); Store.save(); UI.close(); UI.toast(ks.length?'Revisões agendadas: '+ks.map(k=>Rev.nome[k.split('|')[2]]).join(', '):'Este assunto já tem revisões agendadas hoje.'); return App.render(true); }
      if(op==='estudar'){ UI.close(); S.gavFech=false; S.tab='edital'; S.sub.edital=f.eixo; S.detail.edital=e.a; S.dsub.edital='visao'; return App.render(); }
      if(op==='ficha'){ const i=Data.ficha.findIndex(x=>/^Erros e motivo/i.test(x)), cur=String(Store.getp(['fichas',e.a,String(i)])||''),
          linha='• '+Rev.dm(e.data)+(b.orig?' ('+b.orig+')':'')+': '+(b.tipo?b.tipo+'. ':'')+(b.fix||b.enun||'revisar este ponto.');
        if(cur.indexOf(linha)>=0){ UI.close(); return UI.toast('Esse erro já está na ficha.'); }
        Store.setp(['fichas',e.a,String(i)],(cur?cur+'\n':'')+linha,true); Store.save(); UI.close(); UI.toast('Acrescentado à ficha de “'+f.a[1]+'”'); return App.render(true); } }
  },
  /* erros marcados para ver depois (Hoje › Revisões) */
  vdCard(){ const l=Err.lista().filter(e=>e.vd); if(!l.length) return '';
    return UI.card({id:'h-vd',title:'Erros para ver depois',action:'<span class="tag nt" style="margin-right:12px">'+l.length+'</span>',body:'<ul class="list">'+l.map(e=>{ const f=findAssunto(e.a); return '<li><div class="li" style="align-items:flex-start"><div class="grow"><div class="t">'+UI.esc(f?f.a[1]:'Assunto a definir')+'</div><div class="s">marcado em '+Rev.dm(e.vd)+(Err.orig(e)?' · '+UI.esc(Err.orig(e)):'')+'</div></div>'+(Err.snapDe(e)?UI.btn({label:'Abrir',act:'erro-ver',arg:e.id,cls:'sm'}):UI.btn({label:'Abrir',act:'erro-form',arg:e.id,cls:'sm'}))+UI.btn({label:'Já vi',act:'erro-vira',arg:'vd:'+e.id,cls:'sm'})+'</div></li>'; }).join('')+'</ul>'}); }
});
Screens.hoje.revisoes=(function(old){ return function(){ const r=old(); r.body+=Err.vdCard(); return r; }; })(Screens.hoje.revisoes);
/* hierarquia de fontes (seção 5 do guia) também em Ferramentas › Checklists */
Screens.ferramentas.checks=(function(old){ return function(){ const r=old(); r.body+=UI.card({id:'ck-hier',title:'Hierarquia de fontes',collapsed:true,body:Bib.blocos(Data.guia[5])}); return r; }; })(Screens.ferramentas.checks);

/* Busca global: assuntos, cadernos, fichas, erros, anotações e links */
const Bq={
  G:[['ass','Assuntos do edital'],['cad','Cadernos'],['fic','Fichas'],['err','Erros'],['not','Anotações e dúvidas'],['lnk','Links']],
  txt(v){ return Array.isArray(v)?v.map(Bq.txt).join(' '):(v&&typeof v==='object')?Object.values(v).map(Bq.txt).join(' '):String(v==null?'':v); },
  corpus(){ const c=[], St=Store.data;
    for(const k in Data.eixos) Data.eixos[k].assuntos.forEach(a=>{ const d=Data.conteudo[a[0]]||{}; c.push({g:'ass',t:a[1],x:[a[1],Bq.txt(d.edital),d.complemento,d.fazer,d.fontes].join(' '),r:k+'|'+a[0]}); });
    Object.entries(St.cadernos||{}).forEach(([id,l])=>{ const f=findAssunto(id); if(f) c.push({g:'cad',t:'Caderno · '+f.a[1],x:Bq.txt(l),r:f.eixo+'|'+id}); });
    Object.entries(St.fichas||{}).forEach(([id,fc])=>{ const f=findAssunto(id); if(f) c.push({g:'fic',t:'Ficha · '+f.a[1],x:Bq.txt(fc),r:id}); });
    Object.entries(St.erros||{}).forEach(([id,e])=>c.push({g:'err',t:'Erro · '+(Nt.nome(e.a)||'sem assunto'),x:[e.origem,e.corrigir,Data.erros[e.tipo]?Data.erros[e.tipo][0]:'',Nt.nome(e.a)].join(' '),r:id}));
    Object.entries(St.anotacoes||{}).forEach(([id,n])=>c.push({g:'not',t:(n.tipo==='duvida'?'Dúvida':'Anotação')+(Nt.nome(n.a)?' · '+Nt.nome(n.a):''),x:n.t,r:id}));
    Data.links.forEach((l,i)=>c.push({g:'lnk',t:l[0],x:l[0]+' '+l[1],r:String(i)}));
    return c; },
  achar(q){ const w=edNorm(q).trim().split(/\s+/).filter(Boolean); if(!w.length) return null;
    return Bq.corpus().filter(c=>{ const n=edNorm(c.t+' '+c.x); return w.every(x=>n.indexOf(x)>=0); }).map(c=>{ const n=edNorm(c.x), i=Math.max(0,n.indexOf(w[0])); c.s=(i>30?'…':'')+c.x.slice(Math.max(0,i-30),i+90).replace(/\s+/g,' ')+(c.x.length>i+90?'…':''); return c; }); },
  html(q){ const r=Bq.achar(q);
    if(!r) return UI.empty({em:'search',text:'Digite uma palavra para buscar em assuntos, cadernos, fichas, erros, anotações, flashcards, questões e links.'});
    if(!r.length) return UI.empty({em:'search',text:'Nada encontrado para “'+UI.esc(q)+'”. Tente outra palavra.'});
    return Bq.G.map(([g,nm])=>{ const l=r.filter(x=>x.g===g); if(!l.length) return '';
      return '<p class="sub" style="margin:12px 0 4px"><b>'+nm+' ('+l.length+')</b></p><ul class="list">'+l.slice(0,5).map(x=>'<li><button type="button" class="li" data-act="bq" data-arg="'+g+':'+UI.esc(x.r)+'"><div class="grow"><div class="t">'+UI.esc(x.t)+'</div><div class="s">'+UI.esc(x.s)+'</div></div>'+UI.ic('go','go')+'</button></li>').join('')+'</ul>'+(l.length>5?'<p class="note">Mais '+(l.length-5)+' resultados. Use uma palavra mais específica.</p>':''); }).join(''); },
  abrir(){ UI.sheet({title:'Buscar',focus:1,body:'<label class="field"><span class="sr">Buscar</span><input type="search" data-gq placeholder="Assuntos, cadernos, fichas, erros, anotações, flashcards, questões e links" aria-label="Buscar"></label><div id="bq-res">'+Bq.html('')+'</div><div class="row-btns">'+UI.btn({label:'Fechar',act:'close'})+'</div>'}); },
  ir(arg){ const p=arg.indexOf(':'), g=arg.slice(0,p), r=arg.slice(p+1); UI.close();
    if(g==='ass'||g==='cad'){ const q=r.split('|'); S.tab='edital'; S.gavFech=false; S.sub.edital=q[0]; S.detail.edital=q[1]; S.dsub.edital=g==='cad'?'caderno':'visao'; App.render(); }
    else if(g==='fic'){ S.tab='ferramentas'; S.sub.ferramentas='fichas'; S.detail.ferramentas=r; App.render(); }
    else if(g==='err') App.go('revisar','erros');
    else if(g==='not'){ S.nq=''; S.sel.nt=''; App.go('ferramentas','notas'); }
    else App.go('biblioteca','fontes'); }
};

/* =========================================================
   ETAPA 15 (versão 3): bloco de desenho, modo foco, modo cansaço, modo véspera e frases de foco
   ========================================================= */

/* 30 frases de foco, fixas, curtas e sem pressão. Uma por dia, em rodízio a partir de 14/12/2026. */

/* ---------------------------------------------------------
   DESENHO: traços vetoriais (listas de pontos x,y,pressão), cada desenho na sua própria chave
   estudo:v1:desenho:<id>. Espaço lógico fixo de 1000 x 600; a tela só escala.
   --------------------------------------------------------- */
const Des={
  W:1000, H:600, PRE:'estudo:v1:desenho:', LIM:5000000,
  CORES:[['#1F2937','Preto'],['#4A35D0','Azul-petróleo'],['#3F3D4D','Vermelho'],['#4A35D0','Verde'],['#8B78F5','Âmbar'],['#6D28D9','Roxo']],
  ESP:[[2,'Fina'],[4,'Média'],[8,'Grossa']],
  FUNDOS:[['liso','Liso'],['pautado','Pautado'],['quad','Quadriculado']],
  ui:{tool:'p',c:0,w:1}, cache:{}, redo:{}, full:'', penT:0, avisou:false,
  novoId(){ return 'd'+Date.now().toString(36)+Math.random().toString(36).slice(2,6); },
  ler(id){ if(Des.cache[id]) return Des.cache[id]; let d=null; try{ const r=localStorage.getItem(Des.PRE+id); if(r) d=JSON.parse(r); }catch(e){}
    if(!d||!Array.isArray(d.tr)) d={v:1,bg:'liso',tr:[]}; return Des.cache[id]=d; },
  gravar(id){ try{ localStorage.setItem(Des.PRE+id,JSON.stringify(Des.cache[id])); if(typeof Sync!=='undefined') Sync.dmarca(id); return true; }catch(e){ UI.toast('Sem espaço para salvar o desenho. Copie o backup e apague desenhos antigos.'); return false; } },
  ids(){ const r=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.indexOf(Des.PRE)===0) r.push(k.slice(Des.PRE.length)); } }catch(e){} return r; },
  /* espaço usado no navegador (estimativa em caracteres; o limite típico é de cerca de 5 MB) */
  uso(){ let n=0; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); n+=k.length+(localStorage.getItem(k)||'').length; } }catch(e){} return n; },
  pct(){ return Math.round(Des.uso()/Des.LIM*100); },
  medidor(){ const u=Des.uso(), p=Math.round(u/Des.LIM*100), mb=x=>(x/1e6).toFixed(1).replace('.',',');
    return '<p class="sub">Espaço do navegador: <b>'+p+'%</b> usado ('+mb(u)+' de cerca de 5 MB, estimativa).</p>'+UI.bar(Math.min(100,p),p>80?'warn':'')+
      (p>80?'<p class="note" role="alert"><b>Pouco espaço.</b> Copie o backup e apague desenhos que você não usa mais.</p>':''); },
  atualizaMedidor(){ document.querySelectorAll('.des-med').forEach(n=>{ n.innerHTML=Des.medidor(); }); },
  orfaos(){ const usados={}; Object.values(Store.data.cadernos||{}).forEach(l=>(l||[]).forEach(b=>{ if(b&&b.t==='desenho'&&b.did) usados[b.did]=1; })); return Des.ids().filter(i=>!usados[i]); },
  copia(did){ const n=Des.novoId(); Des.cache[n]=JSON.parse(JSON.stringify(Des.ler(did))); Des.gravar(n); return n; },
  /* backup: todos os desenhos juntos, ou nenhum ("sem desenhos") */
  json(incl){ const o=JSON.parse(Store.serX()); if(incl){ o.desenhos={}; Des.ids().forEach(i=>{ o.desenhos[i]=Des.ler(i); }); } return JSON.stringify(o); },
  restaura(ds){ Des.ids().forEach(i=>{ if(!(i in ds)){ try{ localStorage.removeItem(Des.PRE+i); }catch(e){} } });
    Des.cache={}; Des.redo={}; Object.keys(ds).forEach(i=>{ const d=ds[i]; if(d&&Array.isArray(d.tr)){ Des.cache[i]=d; Des.gravar(i); } }); },
  /* bloco dentro do caderno */
  bloco(b,id,i){ if(!b.did){ b.did=Des.novoId(); Store.save(); } const did=b.did, d=Des.ler(did);
    const B=(lab,op,v,cls,ic)=>'<button type="button" class="des-b '+(cls||'')+'" data-act="des" data-arg="'+op+':'+did+(v!==undefined&&v!==''?':'+v:'')+'"'+(op==='cor'?' aria-label="Cor: '+lab+'"':'')+'>'+(ic?UI.ic(ic):'')+(op==='cor'?'<i style="background:'+Des.CORES[v][0]+'"></i>':'<span>'+lab+'</span>')+'</button>';
    return '<div class="des'+(Des.full===did?' full':'')+'" data-des-w="'+did+'">'+
      '<div class="des-bar"><div class="des-row">'+B('Caneta','tool','p','','pencil')+B('Borracha','tool','e','','eraser')+B('Desfazer','undo','','','undo')+B('Refazer','redo','','','redo')+B('Limpar','limpar','','','trash')+B('Tela cheia','full','','des-fs-on','expand')+B('Sair da tela cheia','sair','','des-fs-off','back')+'</div>'+
      '<div class="des-row" role="group" aria-label="Cores">'+Des.CORES.map((c,n)=>B(c[1],'cor',n,'cor')).join('')+'</div>'+
      '<div class="des-row" role="group" aria-label="Espessura">'+Des.ESP.map((e,n)=>B(e[1],'esp',n,'esp w'+n)).join('')+'</div>'+
      '<div class="des-row" role="group" aria-label="Fundo">'+Des.FUNDOS.map(f=>B(f[1],'fundo',f[0])).join('')+'</div></div>'+
      '<div class="des-cv bg-'+d.bg+'"><canvas data-des="'+did+'" role="img" aria-label="Área de desenho. Use o dedo ou a Apple Pencil."></canvas></div>'+
      '<div class="des-med">'+Des.medidor()+'</div></div>'; },
  act(arg){ const q=arg.split(':'), op=q[0], did=q[1], v=q[2]; if(op==='orfaos'||op==='orfaosok') return Des.limpaOrfaos(op==='orfaosok'); const d=Des.ler(did);
    if(op==='tool') Des.ui.tool=v;
    else if(op==='cor'){ Des.ui.c=+v; Des.ui.tool='p'; }
    else if(op==='esp') Des.ui.w=+v;
    else if(op==='undo'){ if(d.tr.length){ (Des.redo[did]=Des.redo[did]||[]).push(d.tr.pop()); Des.salvar(did); Des.refaz(did); } }
    else if(op==='redo'){ const r=Des.redo[did]; if(r&&r.length){ d.tr.push(r.pop()); Des.salvar(did); Des.refaz(did); } }
    else if(op==='limpar') return UI.sheet({title:'Limpar o desenho?',body:'<p>Todos os traços deste desenho serão apagados. Não dá para desfazer.</p><div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:'Limpar desenho',style:'danger solid',act:'des',arg:'limparok:'+did})+'</div>'});
    else if(op==='limparok'){ d.tr=[]; Des.redo[did]=[]; Des.salvar(did); UI.close(); Des.refaz(did); UI.toast('Desenho limpo'); }
    else if(op==='fundo'){ d.bg=v; Des.salvar(did); document.querySelectorAll('[data-des-w="'+did+'"] .des-cv').forEach(e=>{ e.className='des-cv bg-'+v; }); }
    else if(op==='full'){ Des.full=did; Des.aplicaFull(); }
    else if(op==='sair'){ Des.full=''; Des.aplicaFull(); }
    Des.pinta(); },
  limpaOrfaos(ok){ const o=Des.orfaos(); if(!ok) return UI.sheet({title:'Apagar desenhos sem caderno?',body:'<p>'+D.plural(o.length,'desenho não aparece','desenhos não aparecem')+' em nenhum caderno. Eles serão apagados. Não dá para desfazer.</p><div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:'Apagar desenhos',style:'danger solid',act:'des',arg:'orfaosok'})+'</div>'});
    o.forEach(i=>{ try{ localStorage.removeItem(Des.PRE+i); }catch(e){} delete Des.cache[i]; }); UI.close(); UI.toast('Desenhos apagados'); App.render(true); },
  aplicaFull(){ document.querySelectorAll('[data-des-w]').forEach(e=>e.classList.toggle('full',e.dataset.desW===Des.full)); document.body.classList.toggle('des-open',!!Des.full); },
  /* deixa o estado dos botões (pressionado e desativado) em dia */
  pinta(){ document.querySelectorAll('.des [data-act=des]').forEach(b=>{ const q=b.dataset.arg.split(':'), op=q[0], did=q[1], v=q[2], d=Des.ler(did), u=Des.ui; let on=null;
      if(op==='tool') on=u.tool===v; else if(op==='cor') on=u.tool==='p'&&u.c===+v; else if(op==='esp') on=u.w===+v; else if(op==='fundo') on=d.bg===v;
      if(on!==null) b.setAttribute('aria-pressed',on);
      if(op==='undo') b.disabled=!d.tr.length; if(op==='redo') b.disabled=!(Des.redo[did]||[]).length; }); },
  salvar(did){ Des.gravar(did); Des.atualizaMedidor(); const p=Des.pct(); if(p>80&&!Des.avisou){ Des.avisou=true; UI.toast('Espaço do navegador acima de 80%. Copie o backup.'); } if(p<=80) Des.avisou=false; },
  refaz(did){ document.querySelectorAll('canvas[data-des="'+did+'"]').forEach(Des.desenha); },
  /* desenho dos traços */
  pos(cv,e){ const r=cv.getBoundingClientRect(); return [Math.round((e.clientX-r.left)/r.width*Des.W*10)/10,Math.round((e.clientY-r.top)/r.height*Des.H*10)/10]; },
  larg(s,p){ const b=Des.ESP[s.w][0]*(s.k==='e'?5:1); return s.pr&&s.k!=='e'?b*(.35+1.3*p/100):b; },
  seg(ctx,s,a,b){ const P=s.p; ctx.save(); ctx.globalCompositeOperation=s.k==='e'?'destination-out':'source-over'; ctx.strokeStyle=ctx.fillStyle=s.k==='e'?'#000':Des.CORES[s.c][0]; ctx.lineCap=ctx.lineJoin='round';
    if(P.length===3){ ctx.beginPath(); ctx.arc(P[0],P[1],Des.larg(s,P[2])/2,0,6.2832); ctx.fill(); }
    else for(let i=Math.max(1,a);i<b;i++){ ctx.lineWidth=Des.larg(s,P[i*3+2]); ctx.beginPath(); ctx.moveTo(P[i*3-3],P[i*3-2]); ctx.lineTo(P[i*3],P[i*3+1]); ctx.stroke(); }
    ctx.restore(); },
  desenha(cv){ const r=cv.getBoundingClientRect(); if(!r.width) return; const dpr=Math.min(window.devicePixelRatio||1,2), w=Math.round(r.width*dpr), h=Math.round(r.width*dpr*Des.H/Des.W);
    if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; } const ctx=cv.getContext('2d'); ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,cv.width,cv.height); ctx.setTransform(cv.width/Des.W,0,0,cv.width/Des.W,0,0);
    Des.ler(cv.dataset.des).tr.forEach(s=>Des.seg(ctx,s,1,s.p.length/3)); },
  /* simplifica o traço (Ramer–Douglas–Peucker), guardando a pressão dos pontos que ficam */
  simplifica(P,eps){ const n=P.length/3; if(n<3) return P; const keep=new Uint8Array(n), pilha=[[0,n-1]]; keep[0]=keep[n-1]=1;
    while(pilha.length){ const ab=pilha.pop(), a=ab[0], b=ab[1]; let mx=0, ix=-1; const ax=P[a*3], ay=P[a*3+1], dx=P[b*3]-ax, dy=P[b*3+1]-ay, L=Math.hypot(dx,dy)||1e-9;
      for(let i=a+1;i<b;i++){ const d=Math.abs(dy*(P[i*3]-ax)-dx*(P[i*3+1]-ay))/L; if(d>mx){ mx=d; ix=i; } }
      if(mx>eps&&ix>0){ keep[ix]=1; pilha.push([a,ix],[ix,b]); } }
    const o=[]; for(let i=0;i<n;i++) if(keep[i]) o.push(P[i*3],P[i*3+1],P[i*3+2]); return o; },
  /* Pointer Events: caneta com pressão; com a caneta em uso, o toque da palma é ignorado */
  liga(cv){ const did=cv.dataset.des; let st=null, pid=null;
    const add=e=>{ const P=st.p, n=P.length/3, xy=Des.pos(cv,e), pr=e.pointerType==='pen'?Math.max(1,Math.round((e.pressure||.5)*100)):50;
      if(n){ const dx=xy[0]-P[n*3-3], dy=xy[1]-P[n*3-2]; if(dx*dx+dy*dy<1.5) return; }
      P.push(xy[0],xy[1],pr); const ctx=cv.getContext('2d'); ctx.setTransform(cv.width/Des.W,0,0,cv.width/Des.W,0,0); Des.seg(ctx,st,P.length/3-1,P.length/3); };
    cv.addEventListener('pointerdown',e=>{ if(e.pointerType==='pen') Des.penT=Date.now(); else if(e.pointerType==='touch'&&Date.now()-Des.penT<8000) return;
      if(e.pointerType==='mouse'&&e.button!==0) return; if(pid!==null) return; e.preventDefault(); pid=e.pointerId; try{ cv.setPointerCapture(pid); }catch(_){}
      st={k:Des.ui.tool==='e'?'e':'p',c:Des.ui.c,w:Des.ui.w,pr:e.pointerType==='pen'?1:0,p:[]}; add(e); });
    cv.addEventListener('pointermove',e=>{ if(e.pointerType==='pen') Des.penT=Date.now(); if(e.pointerId!==pid||!st) return; e.preventDefault(); const l=e.getCoalescedEvents?e.getCoalescedEvents():[]; (l.length?l:[e]).forEach(add); });
    const fim=cancel=>e=>{ if(e.pointerId!==pid||!st) return; pid=null; const s=st; st=null;
      if(cancel){ Des.desenha(cv); return; }
      s.p=s.p.length>9?Des.simplifica(s.p,s.pr?.4:.7):s.p; Des.ler(did).tr.push(s); Des.redo[did]=[]; Des.salvar(did); Des.pinta(); Des.desenha(cv); };
    cv.addEventListener('pointerup',fim(false)); cv.addEventListener('pointercancel',fim(true));
    cv.addEventListener('contextmenu',e=>e.preventDefault());
    if(window.ResizeObserver) new ResizeObserver(()=>Des.desenha(cv)).observe(cv); },
  /* roda depois de cada desenho da tela */
  montar(){ document.querySelectorAll('canvas[data-des]').forEach(cv=>{ Des.liga(cv); Des.desenha(cv); });
    if(Des.full&&!document.querySelector('.des.full')){ Des.full=''; } document.body.classList.toggle('des-open',!!Des.full); Des.pinta(); }
};

/* o caderno ganha o sétimo tipo de bloco */
Cad.T.desenho='Desenho';
Cad.novo=(function(old){ return function(t){ return t==='desenho'?{t,h:'',did:Des.novoId()}:old(t); }; })(Cad.novo);
Cad.corpo=(function(old){ return function(b,p,id,i){ return b.t==='desenho'?Des.bloco(b,id,i):old(b,p,id,i); }; })(Cad.corpo);

/* ---------------------------------------------------------
   FRASE DE FOCO, MODO FOCO, MODO CANSAÇO e MODO VÉSPERA
   --------------------------------------------------------- */
const Foco={
  wl:null,
  frase(t){ const n=Data.frases.length; return Data.frases[((D.diff(D.mk([2026,12,14]),t||D.today())%n)+n)%n]; },
  assuntos(){ const t=D.today(), tm=D.tema(t); return tm.itens&&tm.itens.length?tm.itens.slice(0,3):[[null,D.disciplina(t)]]; },
  /* abre a tela limpa; se nenhum cronômetro estiver rodando, começa o próximo bloco do dia */
  abrir(){ if(!App.tm){ const i=Math.max(0,Data.blocos.findIndex((b,k)=>!S.checks['blk'+k])); App.tmStart('bloco',i); }
    S.foco=true; try{ if(navigator.wakeLock) navigator.wakeLock.request('screen').then(l=>{ Foco.wl=l; },()=>{}); }catch(e){} App.tmDraw(false); },
  sair(){ S.foco=false; Foco.solta(); App.tmDraw(false); },
  solta(){ try{ if(Foco.wl){ Foco.wl.release(); Foco.wl=null; } }catch(e){} },
  draw(T){ const msg=T.done?'Tempo concluído.':(T.run?'Em andamento.':'Em pausa.');
    document.getElementById('layer').innerHTML='<div class="ov foco"><div class="foco-in" role="dialog" aria-modal="true" aria-label="Modo foco"><div class="foco-l">'+UI.esc(T.label)+'</div>'+
      '<div class="timer" id="tmv">'+App.tmTxt()+'</div><p class="foco-s" role="status">'+msg+'</p>'+
      '<ul class="foco-a">'+Foco.assuntos().map(x=>'<li>'+(x[0]?'<span class="foco-e">'+UI.esc(Data.eixos[x[0]].curto)+'</span> ':'')+UI.esc(x[1])+'</li>').join('')+'</ul>'+
      '<p class="foco-f">'+UI.esc(Foco.frase())+'</p><div class="row-btns">'+
      (T.done?UI.btn({label:'Fechar modo foco',style:'primary',act:'tm-close'}):UI.btn({label:T.run?'Pausar':'Continuar',icon:T.run?'pause':'play',style:'primary',act:'tm-pause'})+UI.btn({label:'Sair do modo foco',act:'foco-sai'}))+'</div></div></div>'; },

  /* ---- modo cansaço: energia 1 ou 2 sugere um plano reduzido, sem apagar o original ---- */
  RED:[2,3,4],
  energia(iso){ return ((Store.data.dias[iso]||{}).diario||{}).energia; },
  cansaco(iso){ return (Store.data.dias[iso]||{}).cansaco||''; },
  cartaoEnergia(iso){ const e=Foco.energia(iso);
    return UI.card({id:'h-energia',title:'Energia de hoje',collapsed:!!e&&e>2,action:e?UI.tag(e<=2?'warn':'ok',e<=2?'baixa':'boa'):'',body:'<div class="seg" role="group" aria-label="Energia de hoje, de 1 a 5">'+[1,2,3,4,5].map(v=>'<button type="button" data-act="cans" data-arg="en:'+v+'" aria-pressed="'+(e===v)+'">'+v+'</button>').join('')+'</div><p class="note" style="margin-top:8px">1 = muito baixa, 5 = muito alta. Com 1 ou 2, sugerimos um plano reduzido. Toque de novo para limpar. O valor vale também para o Diário.</p>'}); },
  cartaoCansaco(iso){ const e=Foco.energia(iso), c=Foco.cansaco(iso); if(!(e===1||e===2)) return '';
    const bl=Foco.RED.map(i=>[i,Data.blocos[i]]), tot=bl.reduce((a,x)=>a+x[1][1],0);
    const lista='<div class="bgrid">'+bl.map(x=>{ const i=x[0], b=x[1], ok=S.checks['blk'+i]; return '<div class="bcard'+(ok?' ok':'')+'"><div class="bt">'+UI.cbx('blk'+i,'Marcar '+b[0],ok)+'<div class="grow"><div class="t">'+b[0]+'</div><div class="s">'+b[1]+' min'+(ok?' · feito':'')+'</div></div></div><p class="sub">'+UI.esc(b[2])+'</p>'+UI.bar(ok?100:0,'teal')+UI.btn({label:ok?'Refazer bloco':'Iniciar bloco',icon:'play',act:'timer',arg:'bloco|'+i,cls:'sm'})+'</div>'; }).join('')+'</div>';
    const msg=c==='sim'?'Plano reduzido ativo hoje: '+tot+' min, sem leitura densa. O plano completo está recolhido abaixo.':'Energia baixa hoje. Sugestão: no lugar da leitura densa, fazer questões, correção e revisão ('+tot+' min). O plano completo continua abaixo.';
    return UI.card({id:'h-cansaco',title:'Plano reduzido',collapsed:c==='nao',action:UI.tag('warn',c==='sim'?'ativo':c==='nao'?'plano completo':'sugestão'),
      body:'<p>'+msg+'</p>'+lista+'<div class="row-btns" style="margin-top:12px">'+(c==='sim'?UI.btn({label:'Voltar ao plano completo',act:'cans',arg:'nao',cls:'sm'}):UI.btn({label:'Usar o plano reduzido hoje',act:'cans',arg:'sim',cls:'sm'})+(c==='nao'?'':UI.btn({label:'Manter o plano completo',act:'cans',arg:'nao',cls:'sm'})))+'</div>'}); },

  /* ---- modo véspera: só o checklist do dia da prova e a revisão leve ---- */
  ehVespera(t){ return D.diff(t,D.mk(D.parse(Store.data.config.dataProva)||[2027,2,21]))===1; },
  vespera(t){ const iso=D.iso(t), tm=D.tema(t), dia=Store.data.dias[iso]||{};
    const strip='<div class="strip info">'+UI.ic('help')+'<div class="strip-b"><b>Modo véspera.</b> Hoje: checklist do dia da prova e revisão leve de até 2 horas. Sem conteúdo novo.<div>'+UI.btn({label:'Ver o plano completo deste dia',act:'vespera',arg:'off',cls:'sm'})+'</div></div></div>';
    const prova=UI.card({id:'v-prova',title:'Checklist do dia da prova',body:Data.checks.prova.map((x,i)=>UI.ck('ck:prova:'+i,x)).join('')});
    const leve=UI.card({id:'v-leve',title:'Revisão leve (até 2 h)',body:(tm.rot&&tm.rot.indexOf('Revisão leve')===0?'<p><span class="tag">'+UI.esc(tm.rot)+'</span></p>':'')+Rev.cardBody('hoje')+'<p class="note">Revise o que já estudou, nos Erros e nas Fichas. Pare cedo e descanse.</p>'});
    return {body:strip+prova+leve+'<p class="frase"><span>Frase de foco do dia</span>'+UI.esc(Foco.frase(t))+'</p>',primary:pri(dia.concluido?'Reabrir o dia':'Concluir o dia','check','concluir')}; }
};
/* registro único de vídeo/artigo: grava no caderno do assunto (mesma fonte de dados do Edital) */
const RegF={ d:{},
  padrao(){ const t=D.today(), n=D.semanaN(t), k={2:'por',4:'pol',6:'pol'}[t.getDay()]||'esp'; return Object.keys(Data.semAssunto).find(a=>a.indexOf(k+'-')===0&&Data.semAssunto[a].indexOf(n)>=0)||''; },
  hoje(){ const h=D.iso(D.today()), l=[]; Object.entries(Store.data.cadernos||{}).forEach(([a,bs])=>(bs||[]).forEach(b=>{ if(b&&b.t==='fonte'&&b.d===h&&findAssunto(a)) l.push([a,b]); })); return l; },
  card(tem){ const v=RegF.d, inp=(id,ph)=>'<input type="text" id="'+id+'" value="'+UI.esc(v[id]||'')+'" placeholder="'+ph+'" aria-label="'+ph+'">';
    const lista=RegF.hoje().map(([a,b])=>{ const f=findAssunto(a); return '<li><button type="button" class="li" data-act="open-edital" data-arg="'+f.eixo+'|'+a+'"><div class="grow"><div class="t">'+UI.esc(b.h+': '+(b.x||b.url))+'</div><div class="s">'+UI.esc(f.a[1])+'</div></div>'+UI.ic('go','go')+'</button></li>'; }).join('');
    return UI.card({id:'h-fonte',title:'Registrar vídeo ou artigo',collapsed:!Object.keys(v).length,sum:lista?'Há fontes salvas hoje. Toque para ver.':'Toque para salvar o link e suas anotações.',body:
      UI.field('Tipo','<select id="rf-tipo">'+['Videoaula','Artigo','Livro','Outro'].map(x=>'<option'+(v['rf-tipo']===x?' selected':'')+'>'+x+'</option>').join('')+'</select>')+
      UI.field('Assunto','<select id="rf-a">'+Err.opcoes(v['rf-a']||RegF.padrao())+'</select>')+
      UI.field('Título',inp('rf-x','Nome da aula ou do artigo'))+UI.field('Link',inp('rf-url','https://…'))+
      UI.field('O que aprendi ou minhas dúvidas','<textarea id="rf-n" rows="3">'+UI.esc(v['rf-n']||'')+'</textarea>')+
      '<div class="row-btns">'+UI.btn({label:'Salvar no assunto',act:'reg-fonte'})+UI.btn({label:tem?'Ver registro do dia':'Tempo e humor do dia',act:'reg-hoje',style:'sec'})+'</div>'+
      (lista?'<p class="sub" style="margin-top:12px"><b>Salvos hoje</b></p><ul class="list">'+lista+'</ul>':'')}); },
  salva(){ const g=id=>((document.getElementById(id)||{}).value||'').trim(), a=g('rf-a'), x=g('rf-x'), url=g('rf-url'), nota=g('rf-n'), tipo=g('rf-tipo');
    if(!findAssunto(a)) return UI.toast('Escolha o assunto.'); if(!x&&!url) return UI.toast('Informe o título ou o link.');
    const l=Cad.blocos(a); l.push({t:'fonte',h:tipo,x:x,url:url,d:D.iso(D.today())}); if(nota) l.push({t:'texto',h:'Anotações: '+(x||tipo),x:nota});
    Store.setp(['cadernos',a],l,true); Store.save(); RegF.d={}; UI.toast('Salvo no caderno do assunto'); App.render(true); } };
['input','change'].forEach(ev=>document.addEventListener(ev,e=>{ const c=e.target; if(c.id&&c.id.indexOf('rf-')===0) RegF.d[c.id]=c.value; }));
Screens.hoje.plano=(function(old){ return function(){ const r=old.apply(this,arguments), iso=D.iso(D.today()), tem=DiaD.tem(iso);
  if(typeof r.body==='string') { r.body=RegF.card(tem)+r.body.replace('<!--dia-->',''); }
  return r; }; })(Screens.hoje.plano);
/* o cronômetro de Ferramentas ganha a entrada do modo foco */
Screens.ferramentas.cron=(function(old){ return function(){ const r=old(); r.body=r.body.replace('<p class="sub">Escolha um bloco.','<div class="row-btns" style="margin-bottom:12px">'+UI.btn({label:'Abrir o modo foco',icon:'target',act:'foco',cls:'sm'})+'</div><p class="sub">Escolha um bloco.'); return r; }; })(Screens.ferramentas.cron);

/* Perfil › Dados e backup: backup sem desenhos e espaço usado */
Screens.biblioteca.backup=(function(old){ return function(){ const r=old(), n=Des.ids().length, o=Des.orfaos().length;
  r.body=r.body.replace('<textarea id="bk-out"',UI.btn({label:'Copiar backup sem desenhos',act:'bib',arg:'copiar-sem'})+'<textarea id="bk-out"');
  r.body=r.body.replace('<section class="card" data-card="bk-c"',UI.card({id:'bk-des',title:'Desenhos e espaço',body:'<p>'+(n?D.plural(n,'desenho salvo','desenhos salvos'):'Nenhum desenho salvo ainda.')+' O backup comum inclui os desenhos; use “sem desenhos” se ele ficar grande demais.</p><div class="des-med">'+Des.medidor()+'</div>'+(o?'<div class="row-btns" style="margin-top:12px">'+UI.btn({label:'Apagar '+D.plural(o,'desenho sem caderno','desenhos sem caderno'),act:'des',arg:'orfaos',cls:'sm'})+'</div>':'')})+'<section class="card" data-card="bk-c"');
  return r; }; })(Screens.biblioteca.backup);

/* busca global também em flashcards e questões */
Bq.G.push(['fc','Flashcards'],['qz','Questões']);
Bq.corpus=(function(old){ return function(){ const c=old();
  Object.entries(Store.data.flashcards||{}).forEach(([id,f])=>c.push({g:'fc',t:'Flashcard'+(Nt.nome(f.a)?' · '+Nt.nome(f.a):''),x:[f.f,f.v].join(' '),r:id}));
  Object.entries(Store.data.questoes||{}).forEach(([id,q])=>c.push({g:'qz',t:'Questão'+(Nt.nome(q.a)?' · '+Nt.nome(q.a):'')+(q.of?' (oficial)':' (autoral)'),x:[q.e,(q.alt||[]).join(' '),q.j,Qz.origem(q)].join(' '),r:id}));
  return c; }; })(Bq.corpus);
Bq.ir=(function(old){ return function(arg){ const g=arg.slice(0,arg.indexOf(':'));
  if(g==='fc'){ UI.close(); S.detail.revisar=null; return App.go('revisar','cards'); }
  if(g==='qz'){ UI.close(); S.detail.treinar=null; return App.go('treinar','questoes'); }
  return old(arg); }; })(Bq.ir);

/* ===== REFINO (lote 4): Biblioteca › Fontes, Livros, Prova e prazos =====
   Só muda a apresentação. Data.links, Data.guia[1], [5], [14], [15] e Data.prazos não são alterados. */
Bib.cab=function(a){ return typeof a==='string'&&a.length<64&&!/[.:;?]$/.test(a)&&a.charAt(0)!=='\u2610'; };
Bib.rot=function(h){ return h.charAt(0)+h.slice(1).toLowerCase(); };
Bib.tab=function(b,ref){ const h=b[0], n=h.length;
  return '<div class="btc"><div class="tbl-wrap bt"><table class="bt-t"><thead><tr>'+h.map(c=>'<th scope="col">'+UI.esc(c)+'</th>').join('')+'</tr></thead><tbody>'+
    b.slice(1).map(r=>'<tr>'+r.map((c,i)=>'<td data-l="'+(i?UI.esc(Bib.rot(h[i]||'')):'')+'" class="'+(i===0?'c0':'')+(ref&&i===n-1?' ref':'')+'">'+Bib.auto(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></div>'; };
Bib.blocosT=function(a,ref){ return a.map(b=>Array.isArray(b)?Bib.tab(b,ref):Bib.cab(b)?'<h3 class="grp-h">'+UI.esc(b)+'</h3>':b.charAt(0)==='\u2610'?'<p class="ck-l">'+Bib.auto(b)+'</p>':'<p class="txt">'+Bib.auto(b)+'</p>').join(''); };
Bib.resumo=function(a){ const t=a.filter(Array.isArray).length, p=a.filter(x=>!Array.isArray(x)&&!Bib.cab(x)).length, r=[];
  if(t) r.push(D.plural(t,'tabela','tabelas')); if(p) r.push(D.plural(p,'parágrafo','parágrafos')); return r.length?'Contém '+r.join(' e ')+'.':''; };
Bib.cardT=function(o){ return UI.card({id:o.id,title:o.title,collapsed:o.collapsed,sum:o.collapsed?Bib.resumo(o.body):'',body:Bib.blocosT(o.body,o.ref)}); };
Bib.card14T=function(n,col){ const x=Bib.sec14(n); return x?Bib.cardT({id:'b-g14'+n,title:x.h,collapsed:col,body:x.body}):''; };
Bib.cards14T=function(){ const a=Data.guia[14], p=a.findIndex(x=>typeof x==='string'&&/^14\.\d/.test(x));
  return Bib.cardT({id:'b-g14i',title:'Sobre os links do guia',collapsed:true,body:a.slice(0,p)})+[1,2,4,5].map(n=>Bib.card14T(n,true)).join(''); };

/* --- Fontes --- */
Bib.GR=[['Concurso',[0,1]],['Normas',[2,3,4,5,6,7,8,9]],['Psicologia',[10,11]],['Estudo gratuito',[12,13,14,15]]];
Bib.dt=function(i){ return (Store.data.links||{})['l'+i]||((Store.data.abertos||{})[(Data.links[i]||[])[1]])||''; };
Bib.ef=function(i){ return !!Data.links[i][2]||!!Bib.dt(i); };
Bib.tag=function(i){ const d=Bib.dt(i); return Data.links[i][2]?UI.tag('ok','confirmado em 13/12/2026'):d?UI.tag('ok','testado em '+(/^\d{4}-\d\d-\d\d$/.test(d)?d.split('-').reverse().join('/'):UI.esc(d))):UI.tag('warn','não testado'); };
Bib.fSum=function(){ const t=Data.links.length, c=Data.links.filter(l=>l[2]).length, u=Data.links.filter((l,i)=>!l[2]&&Bib.dt(i)).length;
  return '<p class="note fx-sum">'+c+' de '+t+' links confirmados em 13/12/2026'+(u?' e '+u+(u===1?' testado':' testados')+' por você':'')+'. Faltam '+(t-c-u)+'. '+UI.btn({label:'Checar confiabilidade',act:'bib',arg:'conf',cls:'sm'})+'</p>'; };
Bib.fAtualiza=function(){ const s=document.querySelector('.fx-sum'), b=document.querySelector('.fx-bar'); if(s) s.outerHTML=Bib.fSum(); if(b) b.outerHTML=Bib.fBar(); Bib.fRefresh(); };
Bib.fRow=function(i){ const l=Data.links[i], n=l[0], u=l[1], ok=l[2];
  return '<li class="fr"><div class="fr-m"><div class="t">'+UI.esc(n)+'</div><a class="lnk s fr-u" target="_blank" rel="noopener" href="'+u+'">'+u+'</a></div><div class="fr-s">'+Bib.tag(i)+'</div>'+
    '<div class="fr-c"><label class="fr-d"><span>Testei em</span><input type="date" data-store="links.l'+i+'" value="'+UI.esc((Store.data.links||{})['l'+i]||'')+'" aria-label="Testei em: '+UI.esc(n)+'"></label></div></li>'; };
Bib.fLista=function(){ const f=S.sel.ff||'todos', q=edNorm(S.fq||'').trim().split(/\s+/).filter(Boolean); let h='', n=0;
  Bib.GR.forEach(g=>{ const l=g[1].filter(i=>{ const k=Data.links[i]; return (f==='todos'||(f==='ok')===Bib.ef(i))&&q.every(w=>edNorm(k[0]+' '+k[1]).indexOf(w)>=0); });
    if(!l.length) return; n+=l.length; h+='<h3 class="grp-h">'+g[0]+' <span class="grp-n">'+l.length+'</span></h3><ul class="list">'+l.map(Bib.fRow).join('')+'</ul>'; });
  return n?h:UI.empty({em:'link',text:'Nenhum link com essa busca ou filtro.',label:'Mostrar todos',act:'bib',arg:'limpa-f'}); };
Bib.fRefresh=function(){ const l=document.getElementById('fx-list'); if(l) l.innerHTML=Bib.fLista(); };
Bib.fBar=function(){ const t=Data.links.length, ok=Data.links.filter((l,i)=>Bib.ef(i)).length;
  return '<div class="fx-bar"><label class="field"><span class="sr">Buscar link</span><input type="search" data-fq placeholder="Buscar link" aria-label="Buscar link" value="'+UI.esc(S.fq||'')+'"></label>'+
    UI.chips('ff',[['todos','Todos ('+t+')'],['pend','Não testados ('+(t-ok)+')'],['ok','Confirmados ('+ok+')']],'todos')+'</div>'; };
Screens.biblioteca.fontes=function(){ const r=Store.data.retificacao, t=Data.links.length, ok=Data.links.filter(l=>l[2]).length;
  const ret=UI.card({id:'b-ret',title:'Retificação nº 05',action:UI.tag(r.conferida?'ok':'warn',r.conferida?'conferida':'não conferida'),
    body:'<p class="note">Publicada em 09/12/2026. O guia não leu esse documento. Compare com o Anexo II, o Anexo IV e o capítulo 6.</p><p class="rt-l"><a class="lnk" href="https://portal.jandira.sp.gov.br/concurso/60" target="_blank" rel="noopener">Abrir a página da Prefeitura '+UI.ic('ext')+'</a> '+UI.tag('ok','confirmado em 13/12/2026')+'</p>'+
      '<div class="rt-g">'+UI.field('Conferida em','<input type="date" value="'+UI.esc(r.data)+'" data-store="retificacao.data">')+UI.field('Observações',UI.ta('Anote o que mudou ou escreva “nada mudou”.').replace('<textarea','<textarea data-store="retificacao.obs"').replace('></textarea>','>'+UI.esc(r.obs)+'</textarea>'))+'</div>'});
  const lk=(UI.card({id:'b-links',title:'Fontes e portais',body:Bib.fSum()+Bib.fBar()+'<div id="fx-list">'+Bib.fLista()+'</div>'}));
  return {body:ret+lk+Bib.cards14T()+Bib.cardT({id:'b-g5',title:'Hierarquia de fontes e confiabilidade',collapsed:true,body:Data.guia[5]}),
    primary:r.conferida?pri('Desmarcar conferência','check','retif'):pri('Marcar Retificação nº 05 como conferida','check','retif')}; };

/* --- Livros --- */
Bib.eLivro=function(t){ return typeof t==='string'&&!(t.length<60&&!t.includes('.'))&&/^(★ )?([A-ZÀ-Ü]{2,}[ ,]|Manual|Uma gramática)/.test(t); };
Bib.lLista=function(){ const f=S.sel.lf||'todos', q=edNorm(S.lq||'').trim().split(/\s+/).filter(Boolean), tipos={gratis:'Gratuito',emp:'Empréstimo',sem:'Sem versão gratuita'}, L=Store.data.livros||{};
  let n=0, shown=0, h='', cab='', buf='';
  const fecha=()=>{ if(buf) h+=(cab?'<h3 class="grp-h">'+UI.esc(cab)+'</h3>':'')+'<ul class="list">'+buf+'</ul>'; buf=''; };
  Data.guia[15].forEach((t,k)=>{
    if(typeof t!=='string'){ return; }
    if(t.length<60&&!t.includes('.')){ fecha(); cab=t; return; }
    if(!Bib.eLivro(t)){ return; }
    const id='b'+(n++), v=L[id]||{};
    if(f==='lido'?!v.lido:(f!=='todos'&&v.tipo!==f)) return;
    if(!q.every(w=>edNorm(t).indexOf(w)>=0)) return;
    shown++;
    buf+='<li class="bk'+(v.lido?' is-lido':'')+'"><p class="bk-t">'+UI.esc(t)+'</p><div class="bk-c"><select aria-label="Acesso: '+UI.esc(t.slice(0,48))+'" data-store="livros.'+id+'.tipo"><option value="">Acesso não marcado</option>'+Object.keys(tipos).map(c=>'<option value="'+c+'"'+(v.tipo===c?' selected':'')+'>'+tipos[c]+'</option>').join('')+'</select>'+
      UI.btn({label:v.lido?'Lido ou emprestado':'Marcar lido ou emprestado',act:'bib',arg:'lido:'+id,cls:'sm',icon:v.lido?'check':''}).replace('<button','<button aria-pressed="'+!!v.lido+'"')+'</div></li>';
  });
  fecha();
  return shown?h:UI.empty({em:'cards',text:'Nenhum livro com essa busca ou filtro.',label:'Mostrar todos',act:'bib',arg:'limpa-l'}); };
Bib.lRefresh=function(){ const l=document.getElementById('lv-list'); if(l) l.innerHTML=Bib.lLista(); };
Bib.lBar=function(){ let n=0, lidos=0; Data.guia[15].forEach(t=>{ if(Bib.eLivro(t)){ const v=(Store.data.livros||{})['b'+n]||{}; if(v.lido) lidos++; n++; } });
  return '<div class="fx-bar"><label class="field"><span class="sr">Buscar livro</span><input type="search" data-lq placeholder="Buscar por autor ou título" aria-label="Buscar livro" value="'+UI.esc(S.lq||'')+'"></label>'+
    UI.chips('lf',[['todos','Todos'],['gratis','Gratuito'],['emp','Empréstimo'],['sem','Sem versão gratuita'],['lido','Lidos ou emprestados']],'todos')+'<p class="note fx-sum" style="margin:8px 0 0">'+lidos+' de '+n+' livros lidos ou emprestados.</p></div>'; };
Screens.biblioteca.livros=function(){ const g=Data.guia[15];
  return {body:(UI.card({id:'b-liv',title:'Livros do guia',body:'<div class="aviso info">'+UI.ic('help')+'<div>'+UI.esc(g[0])+'</div></div>'+Bib.lBar()+'<div id="lv-list">'+Bib.lLista()+'</div>'}))+Bib.card14T(3,true)}; };

/* --- Prova e prazos --- */
Bib.pzDias=function(){ const p=D.parse(Store.data.config.dataProva)||[2027,2,21]; return {n:D.diff(D.today(),D.mk(p)),txt:String(p[2]).padStart(2,'0')+'/'+String(p[1]).padStart(2,'0')+'/'+p[0]}; };
Bib.pzHero=function(){ const t=D.today(), d=Bib.pzDias(); let nx=null;
  Data.prazos.forEach(p=>{ const n=D.diff(t,D.mk(p[3])); if(n>=0&&!S.checks['pz-'+p[0]]&&(!nx||n<nx.n)) nx={p:p,n:n}; });
  const big=d.n>0?'<b>'+d.n+'</b><span>'+(d.n===1?'dia':'dias')+' para a prova, em '+d.txt+'</span>':'<div class="pz-msg">'+(d.n===0?'A prova é hoje.':'A prova já passou.')+'</div>';
  const nxt=nx?'<span class="pz-k">Próximo prazo</span><b>'+UI.esc(nx.p[1])+'</b><span>'+UI.esc(nx.p[2])+'</span>'+UI.tag(nx.n===0?'warn':nx.n<=7?'warn':'nt',nx.n===0?'é hoje':'faltam '+D.plural(nx.n,'dia','dias')):'<span class="pz-k">Próximo prazo</span><b>Nenhum prazo em aberto.</b>';
  return '<section class="pz-hero" aria-label="Contagem regressiva"><div class="pz-big">'+big+'</div><div class="pz-next">'+nxt+'</div></section>'; };
Bib.pzTab=function(){ const t=D.today();
  const rows=Data.prazos.map(p=>{ const n=D.diff(t,D.mk(p[3])), feito=!!S.checks['pz-'+p[0]];
    const tag=feito?UI.tag('ok','feito'):n<0?UI.tag('nt','prazo passou'):n===0?UI.tag('warn','é hoje'):UI.tag(n<=7?'warn':'nt','faltam '+D.plural(n,'dia','dias'));
    return '<tr><td data-l="" class="c0">'+UI.esc(p[1])+'</td><td data-l="Quando">'+UI.esc(p[2])+'</td><td data-l="Contagem">'+tag+'</td><td data-l="">'+UI.ck('pz-'+p[0],'Feito<span class="sr">: '+UI.esc(p[1])+'</span>')+'</td></tr>'; }).join('');
  return '<div class="btc"><div class="tbl-wrap bt"><table class="bt-t pz-t"><thead><tr><th scope="col">Prazo</th><th scope="col">Quando</th><th scope="col">Contagem</th><th scope="col">Feito</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>'; };
Bib.secoes=function(a,titulo,pref){ const g=[]; let cur={t:titulo,b:[]}; g.push(cur);
  a.forEach(x=>{ if(Bib.cab(x)){ cur={t:x,b:[]}; g.push(cur); } else cur.b.push(x); });
  return g.map((s,i)=>Bib.cardT({id:pref+i,title:s.t,collapsed:/^Calend/.test(s.t),body:s.b,ref:i===0})).join(''); };
Screens.biblioteca.prova=function(){ const h=Screens.hoje.prazos();
  return {body:Bib.pzHero()+UI.card({id:'p-prazos',title:'Prazos oficiais',body:Bib.pzTab()})+UI.card({id:'h-paga',title:'Inscrição',body:UI.ck('inscricao-paga','Inscrição paga','Marque depois de pagar o boleto.')})+
    Bib.secoes(Data.guia[1],'Regras da prova','p-reg'),primary:h.primary}; };

/* ações novas de Bib: limpar busca e filtro */
Bib.act=(function(old){ return function(arg){ if(arg==='limpa-f'){ S.fq=''; S.sel.ff='todos'; App.render(true); return; } if(arg==='limpa-l'){ S.lq=''; S.sel.lf='todos'; App.render(true); return; } return old.call(this,arg); }; })(Bib.act);


/* ---------- LOTE 8a: nomes acessíveis para botões repetidos ----------
   Quando o mesmo texto de botão ou link aparece mais de uma vez na tela (Editar, Apagar, Iniciar bloco...),
   o leitor de tela recebe o nome do item junto: "Editar: Ética profissional". O texto visível não muda. */
const A11y={
  _t:0,
  alvo(el){ const c=el.closest('li,.bcard,.nm,.bk,.fr,[data-card]'); if(!c) return '';
    const t=c.querySelector('.nt-t,.bk-t,.bcard .t,.t,h2'); return t?(t.textContent||'').replace(/\s+/g,' ').trim().slice(0,60):''; },
  rotula(){ const m=document.getElementById('main'); if(!m) return; const n={}, L=[...m.querySelectorAll('button,a[href],label.ck input')].filter(e=>!e.getAttribute('aria-label')&&!e.closest('[role=group]'));
    L.forEach(e=>{ const k=(e.tagName==='INPUT'?(e.closest('label').textContent||''):(e.textContent||'')).replace(/\s+/g,' ').trim(); if(k){ e._k=k; n[k]=(n[k]||0)+1; } });
    L.forEach(e=>{ if(e._k&&n[e._k]>1){ const a=A11y.alvo(e); if(a&&a!==e._k) e.setAttribute('aria-label',e._k+': '+a); } }); },
  liga(){ const m=document.getElementById('main'); if(!m||!window.MutationObserver) return;
    new MutationObserver(()=>{ cancelAnimationFrame(A11y._t); A11y._t=requestAnimationFrame(A11y.rotula); }).observe(m,{childList:true,subtree:true}); A11y.rotula(); }
};

/* painel lateral: assuntos com mais erros ainda não revisados (só dados reais do caderno de erros) */
function Screens_pontosFracos(){ const c={}; Err.paraRever().forEach(e=>{ const f=e.a&&findAssunto(e.a); if(!f) return; const k=e.a; (c[k]=c[k]||{n:0,t:f.a[1]}).n++; });
  const l=Object.keys(c).map(k=>({k,n:c[k].n,t:c[k].t})).sort((a,b)=>b.n-a.n).slice(0,3); if(!l.length) return '';
  return '<div class="rcard"><h3>Pontos fracos</h3><ul class="list">'+l.map(x=>'<li><button type="button" class="li" data-act="goto" data-arg="revisar/erros"><div class="grow"><div class="t">'+UI.esc(x.t)+'</div></div>'+UI.tag('alta',D.plural(x.n,'erro','erros'))+'</button></li>').join('')+'</ul></div>'; }
document.addEventListener('click',e=>{ const n=document.getElementById('nav'); if(n&&n.classList.contains('mais-open')&&!e.target.closest('.mais,.mais-pop')) n.classList.remove('mais-open'); });
const App = {
  wide:()=>window.matchMedia('(min-width:900px)').matches,
  tabDef:()=>Data.tabs.find(t=>t.id===S.tab),
  viewKey(){ return S.tab+'/'+S.sub[S.tab]+'/'+(S.detail[S.tab]||'')+'/'+(S.detail[S.tab]?(S.dsub[S.tab]||''):''); },
  render(keep){
    const prevKey=App.key, wide=App.wide()&&!(S.tab==='roteiro'&&window.innerWidth<1100); /* roteiro só divide em duas colunas com espaço de sobra */
    if(prevKey) S.scroll[prevKey]=window.scrollY;
    if(S.tab==='treinar'){ if(S.tr) S.sub.treinar='treino'; else if(Sim.atual()) S.sub.treinar='simulado'; }
    const tab=App.tabDef(), sub=S.sub[S.tab], fn=Screens[S.tab][sub], r=fn();
    const hasD=!!(r.md&&r.md.has), narrowDetail=!wide&&hasD;
    /* migalha: Aba › Sub-aba › Assunto */
    const subLabel=tab.subs.find(x=>x[0]===sub)[1];
    const menu=S.tab==='ferramentas'&&sub==='menu', crumb=hasD?(tab.label+' › '+subLabel+' › '+(r.md.title||'')):menu?(tab.label+' › '+subLabel):tab.label;
    const title=(hasD||menu)?tab.label:subLabel; /* com assunto aberto o título fica o da aba: o nome do assunto é longo demais para o cabeçalho do celular */ document.documentElement.dataset.area=S.tab;
    const xs=S.tab==='treinar'?Sim.atual():null, im=!!(S.tab==='treinar'&&(S.tr||xs)), imT=S.tr?'Treino · '+Math.min(S.tr.i+1,S.tr.ids.length)+' de '+S.tr.ids.length:(xs?'Simulado '+Sim.nome(xs.modo):'');
    if(im) document.documentElement.dataset.imersivo='1'; else delete document.documentElement.dataset.imersivo;
    /* sub-abas do topo: em tela estreita com assunto aberto, mostram as sub-abas do assunto */
    let tabsHTML;
    if(narrowDetail&&r.md.dseg){ tabsHTML=r.md.dseg.map(([id,l])=>'<button role="tab" type="button" data-act="dsub" data-arg="'+id+'" aria-selected="'+((S.dsub[S.tab]||'visao')===id)+'">'+l+'</button>').join(''); }
    else if(S.tab==='ferramentas') tabsHTML='';
    else tabsHTML=tab.subs.map(([id,l])=>'<button role="tab" type="button" data-act="sub" data-arg="'+id+'" aria-selected="'+(sub===id)+'">'+l+'</button>').join('');
    const left=hasD?'<button type="button" class="back" data-act="back" aria-label="Voltar">'+UI.ic('back')+'Voltar</button>':(S.tab==='ferramentas'&&sub!=='menu')?'<button type="button" class="back" data-act="sub" data-arg="menu" aria-label="Voltar para Ferramentas">'+UI.ic('back')+'Voltar</button>':'<button type="button" class="logo" data-act="home" aria-label="Ir para a página inicial"><svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="10" fill="#4A35D0"/><path d="M8 22V10.5C11 9.5 14 10 16 12c2-2 5-2.5 8-1.5V22c-3-1-6-.5-8 1.5-2-2-5-2.5-8-1.5z" fill="none" stroke="#D4F25A" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg></button>';
    const head='<header class="head"><div class="topbar">'+left+'<div class="ttl">'+(function(){ const h=im?imT:title, c=(im?'Sala de prova':crumb).split(' › ').filter(p=>p&&p!==h).join(' › '); return c?'<div class="crumb">'+UI.esc(c)+'</div>':''; })()+'<h1>'+UI.esc(im?imT:title)+'</h1></div>'+
      '<button type="button" class="ibtn mais-btn" aria-label="Mais opções" aria-haspopup="true" aria-expanded="false">'+UI.ic('mais')+'</button><div class="acoes"><button type="button" class="ibtn" data-act="tema" aria-label="'+(Tema.get()==='noite'?'Voltar ao modo claro':'Ativar modo noturno')+'">'+UI.ic(Tema.get()==='noite'?'sun':'moon')+'</button><button type="button" class="ibtn" data-act="duvida" aria-label="Registrar dúvida">'+UI.ic('pencil')+'</button><button type="button" class="ibtn" data-act="search" aria-label="Buscar">'+UI.ic('search')+'</button><button type="button" class="ibtn" data-act="help" aria-label="Ajuda desta aba">'+UI.ic('help')+'</button></div></div>'+
      '<div class="subtabs" role="tablist" aria-label="Sub-abas">'+tabsHTML+'</div></header>';
    let content;
    if(r.md){ let det=r.md.detail; if(wide&&hasD&&r.md.dseg){ det='<div class="subtabs" role="tablist" aria-label="Sub-abas do assunto" style="padding:0;margin:0 0 12px">'+r.md.dseg.map(([id,l])=>'<button role="tab" type="button" data-act="dsub" data-arg="'+id+'" aria-selected="'+((S.dsub[S.tab]||'visao')===id)+'">'+l+'</button>').join('')+'</div>'+det; }
      content=wide?'<div class="md'+(r.md.full?' md-full':'')+(r.md.rail?' md-rail':'')+'"><aside class="md-list">'+r.md.list+'</aside><section class="md-detail">'+det+'</section></div>':(hasD?det:r.md.list); }
    else content=r.body;
    if(!im) content=(r.first||'')+Guia.topo(r)+content+(S.tab==='biblioteca'?Meus.card():'');
    document.getElementById('main').innerHTML=head+'<div class="lay"><div class="page t-'+S.tab+(keep?'':' enter')+'">'+content+'</div>'+(S.tab==='hoje'?App.rail():'')+'</div>';
    /* botão principal (no máximo 1 por tela) */
    const act=r.fab||r.primary, dock=document.getElementById('dock');
    if(act){ const b=UI.btn({label:act.label,icon:act.icon,style:'primary',act:act.act,arg:act.arg,disabled:act.disabled});
      dock.innerHTML='<div class="dock'+(r.fab?' fab':'')+'"><div class="dock-stack">'+b+(act.reason?'<div class="reason">'+UI.esc(act.reason)+'</div>':'')+'</div></div>'; }
    else dock.innerHTML='';
    /* barra de abas */
    document.getElementById('nav').innerHTML='<button type="button" class="brand" data-act="home" aria-label="Ir para a página inicial">'+'<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="10" fill="#4A35D0"/><path d="M8 22V10.5C11 9.5 14 10 16 12c2-2 5-2.5 8-1.5V22c-3-1-6-.5-8 1.5-2-2-5-2.5-8-1.5z" fill="none" stroke="#D4F25A" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>'+'Meta</button>'+(function(){ const PR=['hoje','edital','revisar','treinar','desempenho'], bt=(t,c)=>'<button type="button"'+(c?' class="'+c+'"':'')+' data-act="tab" data-arg="'+t.id+'"'+(t.id===S.tab?' aria-current="page"':'')+'><svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+Data.icons[t.id]+'</svg><span>'+t.label+'</span></button>';
      const sec=Data.tabs.filter(t=>PR.indexOf(t.id)<0), emSec=sec.some(t=>t.id===S.tab);
      /* celular (até 700px): 5 destinos + "Mais"; de 700px para cima nada muda (todas as abas aparecem como antes) */
      return Data.tabs.map(t=>bt(t,PR.indexOf(t.id)<0?'sec':'')).join('')+'<button type="button" class="mais" data-act="mais" aria-haspopup="true" aria-expanded="false"'+(emSec?' aria-current="page"':'')+'><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg><span>Mais</span></button><div class="mais-pop">'+sec.map(t=>bt(t,'')).join('')+'</div>'; })();
    document.getElementById('nav').classList.remove('mais-open');
    App.key=App.viewKey();
    Pos.gravar();
    const st=document.querySelector('.subtabs [aria-selected=true]'); if(st) st.scrollIntoView({inline:'center',block:'nearest'});
    document.querySelectorAll('.subtabs').forEach(marcaRolagem);
    document.documentElement.classList.remove('dock-min'); dockY=window.scrollY;
    if(S.topo){ S.scroll[App.key]=0; S.topo=false; window.scrollTo(0,0); } else window.scrollTo(0,keep&&prevKey===App.key?(S.scroll[prevKey]||0):(S.scroll[App.key]||0));
    edFiltro(); Des.montar();
    const hh=document.querySelector('.head'); if(hh) document.documentElement.style.setProperty('--head-h',hh.offsetHeight+'px');
  },
  /* cronômetro (bloco e questão: regressivo; livre: para cima). Guiado pelo relógio, então não atrasa se a tela apagar. */
  tm:null,
  tmStart(kind,i){ App.tmStop(); const b=kind==='bloco'?Data.blocos[i]:null;
    const T={kind,i,label:b?b[0]:(kind==='questao'?'Questão · 3 min 36 s':'Cronômetro livre'),total:kind==='bloco'?b[1]*60:kind==='questao'?216:0,acc:0,since:Date.now(),run:true,done:false};
    try{ const AC=window.AudioContext||window.webkitAudioContext; if(AC){ T.ac=new AC(); if(T.ac.resume) T.ac.resume(); } }catch(e){}
    T.iv=setInterval(App.tmTick,500); App.tm=T; App.tmSave(); App.tmDraw(true); },
  tmEl(){ const T=App.tm; return T.acc+(T.run?(Date.now()-T.since)/1000:0); },
  tmTxt(){ const T=App.tm, e=App.tmEl(), s=Math.max(0,Math.round(T.total?T.total-e:e)); return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); },
  tmTick(){ const T=App.tm; if(!T) return; if(T.total&&!T.done&&App.tmEl()>=T.total) App.tmEnd(); const el=document.getElementById('tmv'); if(el) el.textContent=App.tmTxt(); },
  tmEnd(){ const T=App.tm; T.done=true; T.run=false; clearInterval(T.iv); App.tmSave(); App.beep(); if(T.kind==='bloco'){ S.checks['blk'+T.i]=true; UI.toast('Bloco concluído'); } App.tmDraw(false); App.render(true); },
  tmPause(){ const T=App.tm; if(!T||T.done) return; if(T.run){ T.acc+=(Date.now()-T.since)/1000; T.run=false; } else { T.since=Date.now(); T.run=true; } App.tmSave(); App.tmDraw(false); },
  tmStop(){ const T=App.tm; if(T){ clearInterval(T.iv); try{ if(T.ac&&T.ac.close) T.ac.close(); }catch(e){} } App.tm=null; try{ localStorage.removeItem('estudo:tm'); }catch(e){} const W=document.getElementById('tmw'); if(W) W.remove(); },
  tmSave(){ const T=App.tm; if(!T) return; try{ localStorage.setItem('estudo:tm',JSON.stringify({kind:T.kind,i:T.i,label:T.label,total:T.total,acc:T.acc,since:T.since,run:T.run,done:T.done})); }catch(e){} },
  /* retoma o cronômetro se a página for recarregada no meio de um bloco */
  tmRestore(){ let o=null; try{ o=JSON.parse(localStorage.getItem('estudo:tm')); }catch(e){} if(!o||typeof o!=='object'||App.tm) return;
    if(!['bloco','livre','questao'].includes(o.kind)||typeof o.acc!=='number'||typeof o.since!=='number'||(o.run&&Date.now()-o.since>864e5)){ try{ localStorage.removeItem('estudo:tm'); }catch(e){} return; }
    const T={kind:o.kind,i:o.i,label:String(o.label||'Cronômetro'),total:+o.total||0,acc:o.acc,since:o.since,run:!!o.run,done:!!o.done};
    T.iv=setInterval(App.tmTick,500); App.tm=T; App.tmDraw(true); if(!T.done&&T.total&&App.tmEl()>=T.total) App.tmEnd(); },
  /* aviso sonoro curto e suave, só se os sons estiverem ligados */
  beep(){ if(Store.data.config.sons===false) return; try{ const T=App.tm, a=T&&T.ac; if(!a) return; [0,.3,.6].forEach(d=>{ const o=a.createOscillator(), g=a.createGain(); o.frequency.value=880; g.gain.value=.12; o.connect(g); g.connect(a.destination); o.start(a.currentTime+d); o.stop(a.currentTime+d+.16); }); }catch(e){} },
  tmDraw(first){ const T=App.tm, W=document.getElementById('tmw'); if(!T){ if(W) W.remove(); return; }
    if(S.foco){ if(W) W.remove(); return Foco.draw(T); }
    const L=document.getElementById('layer'); if(L&&L.querySelector('.foco')) UI.close();
    const msg=T.done?(T.kind==='bloco'?'Bloco concluído':'Tempo esgotado'):(T.run?'Em andamento':'Em pausa');
    const w=W||App.tmMk();
    w.className='tmw'+(T.done?' done':'');
    w.innerHTML='<div class="tmw-h" aria-hidden="true"><i></i></div><div class="tmw-l">'+UI.esc(T.label)+'</div><div class="tmw-t" id="tmv">'+App.tmTxt()+'</div><div class="tmw-s" role="status">'+msg+'</div><div class="tmw-b">'+
      (T.done?'':'<button type="button" class="tmw-k" data-act="tm-pause" aria-label="'+(T.run?'Pausar':'Continuar')+'">'+UI.ic(T.run?'pause':'play')+'</button><button type="button" class="tmw-k" data-act="foco" aria-label="Modo foco">'+UI.ic('target')+'</button>')+
      '<button type="button" class="tmw-k tmw-x" data-act="tm-close" aria-label="'+(T.done?'Fechar cronômetro':'Encerrar cronômetro')+'">'+'×'+'</button></div>'; },
  /* cria o cronômetro flutuante: pode ser arrastado pela tela */
  tmMk(){ const w=document.createElement('div'); w.id='tmw'; w.setAttribute('role','region'); w.setAttribute('aria-label','Cronômetro');
    let pos=null; try{ pos=JSON.parse(localStorage.getItem('estudo:tmpos')); }catch(e){}
    if(pos&&typeof pos.x==='number'&&typeof pos.y==='number'){ w.style.left=Math.max(0,Math.min(pos.x,innerWidth-150))+'px'; w.style.top=Math.max(0,Math.min(pos.y,innerHeight-110))+'px'; w.style.right='auto'; w.style.bottom='auto'; }
    let d=null;
    w.addEventListener('pointerdown',e=>{ if(e.target.closest('button')) return; const r=w.getBoundingClientRect(); d={dx:e.clientX-r.left,dy:e.clientY-r.top}; try{ w.setPointerCapture(e.pointerId); }catch(x){} });
    w.addEventListener('pointermove',e=>{ if(!d) return; const x=Math.max(0,Math.min(e.clientX-d.dx,innerWidth-w.offsetWidth)), y=Math.max(0,Math.min(e.clientY-d.dy,innerHeight-w.offsetHeight)); w.style.left=x+'px'; w.style.top=y+'px'; w.style.right='auto'; w.style.bottom='auto'; });
    const fim=()=>{ if(!d) return; d=null; try{ const r=w.getBoundingClientRect(); localStorage.setItem('estudo:tmpos',JSON.stringify({x:Math.round(r.left),y:Math.round(r.top)})); }catch(e){} };
    w.addEventListener('pointerup',fim); w.addEventListener('pointercancel',fim);
    document.body.appendChild(w); return w; },
  /* painel à direita (iPad deitado): resumo que acompanha todas as abas */
  rail(){ const t=D.today(), dias=D.diff(t,D.mk(D.parse(Store.data.config.dataProva)||[2027,2,21])), h=new Date().getHours(), nome=(Store.data.config.nome||'').trim();
    const sau=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite', dn=['Seg','Ter','Qua','Qui','Sex','Sáb'];
    const barras=D.semanaDias(t).map((d,k)=>{ const m=D.horasDia(D.iso(d)); return '<div class="rb"><i style="height:'+Math.max(4,Math.round(Math.min(m,240)/240*56))+'px"></i><span>'+dn[k]+'</span></div>'; }).join('');
    const feitos=Data.blocos.filter((b,i)=>S.checks['blk'+i]).length;
    const ns=D.semanaN(t), pn=D.pendentes().length, nv=Rev.vencidas(t).length, ne=Err.paraRever().length, sem=(ns>=1&&ns<=10)?'<div class="rcard"><h3>Roteiro · semana '+ns+'</h3><div class="rv">'+D.progSem(ns)+' de 6 dias</div>'+UI.bar(Math.round(D.progSem(ns)/6*100))+'</div>':'';
    const topo=S.tab==='hoje'?'':'<div class="rcard rhero"><div class="hi">'+sau+(nome?', '+UI.esc(nome):'')+'</div><div class="rbig"><b>'+(dias>=0?dias:0)+'</b> '+(dias===1?'dia':'dias')+' para a prova</div><span class="wk">'+D.semanaTxt(t)+'</span></div>';
    return '<aside class="rail" aria-label="Resumo">'+topo+
      '<div class="rcard"><h3>Horas da semana</h3><div class="rv">'+D.hh(D.horasSemana(t))+' de 24 h</div><div class="rbars">'+barras+'</div></div>'+
      sem+(S.tab==='hoje'?'':'<div class="rcard"><h3>Hoje</h3><div class="rv">'+feitos+' de '+Data.blocos.length+' blocos</div>'+UI.bar(Math.round(feitos/Data.blocos.length*100),'teal')+'</div>')+
      Screens_pontosFracos()+
      '<div class="rcard"><h3>Revisões de hoje</h3><p class="sub">'+(nv?D.plural(nv,'revisão vencida','revisões vencidas'):'Nenhuma revisão vencida.')+(ne?' · '+D.plural(ne,'erro a rever','erros a rever'):'')+(pn?' · '+D.plural(pn,'dia pendente','dias pendentes'):'')+'</p>'+UI.btn({label:'Ver tudo',act:'goto',arg:'hoje/revisoes',cls:'sm'})+'</div></aside>'; },
  go(tab,sub){ S.tab=tab; if(sub) S.sub[tab]=sub; App.render(); },
  /* ação de cada botão/toque */
  act(a,arg,el){
    switch(a){
      case 'mais': { const n=document.getElementById('nav'), o=n.classList.toggle('mais-open'); const b=n.querySelector('.mais'); if(b) b.setAttribute('aria-expanded',o?'true':'false'); break; }
      case 'home': { UI.close(); Object.keys(S.detail).forEach(k=>{ S.detail[k]=null; }); S.tab='hoje'; S.sub.hoje=Data.tabs[0].subs[0][0]; S.scroll[App.viewKey()]=0; App.render(); window.scrollTo(0,0); break; }
      case 'tab': S.topo=true; if(arg==='ferramentas'){ S.sub.ferramentas='menu'; S.detail.ferramentas=null; } S.tab=arg; App.render(); break;
      case 'sub': S.topo=true; S.sub[S.tab]=arg; S.detail[S.tab]=null; App.render(); break;
      case 'dsub': S.topo=true; S.dsub[S.tab]=arg; App.render(); break;
      case 'open': S.topo=true; S.detail[S.tab]=arg; if(S.tab==='roteiro') S.dsub.roteiro='visao'; if(S.tab==='edital') S.dsub.edital='visao'; App.render(); break;
      case 'gav': { S.topo=true; if(arg===S.sub.edital&&!S.gavFech) S.gavFech=true; else { S.gavFech=false; if(arg!==S.sub.edital){ S.sub.edital=arg; S.detail.edital=null; } } App.render(); break; }
      case 'open-edital': { S.topo=true; const [k,id]=arg.split('|'); UI.close(); S.gavFech=false; S.tab='edital'; S.sub.edital=k; S.detail.edital=id; S.dsub.edital='visao'; App.render(); break; }
      case 'back': { const dm=S.tab==='roteiro'&&/^dia-(\d+)-\d$/.exec(S.detail.roteiro||''); S.detail[S.tab]=dm?'sem-'+dm[1]:null; App.render(); break; }
      case 'open-dia': { const [n,i]=arg.split('|'); S.topo=true; S.tab='roteiro'; S.sub.roteiro='semanas'; S.detail.roteiro='dia-'+n+'-'+i; S.dsub.roteiro='visao'; UI.close(); App.render(); break; }
      case 'dia-ass': { const [iso,a]=arg.split('|'), l=DiaD.ass(iso).slice(), k=l.indexOf(a); if(k>=0) l.splice(k,1); else l.push(a); Store.setp(['dias',iso,'diario','ass'],l,true); Store.save(); App.render(true); break; }
      case 'dia-hum': { const [iso,k,v]=arg.split('|'); Store.setp(['dias',iso,'diario',k],DiaD.reg(iso)[k]===+v?'':+v,true); Store.save(); App.render(true); break; }
      case 'dia-erro': { const l=DiaD.ass(arg); Err.form('',l[0]||''); break; }
      case 'tema': Tema.alterna(); break;
      case 'goto': { S.topo=true; const [t,s]=arg.split('/'); S.detail[t]=null; App.go(t,s); break; }
      case 'fold': { const c=el.closest('.card'); c.classList.toggle('collapsed'); S.collapsed[arg]=c.classList.contains('collapsed'); el.setAttribute('aria-expanded',!c.classList.contains('collapsed')); break; }
      case 'chip': S.sel[el.dataset.g]=el.dataset.v; App.render(true); break;
      case 'dom': S.sel[el.dataset.g]=parseInt(el.dataset.v,10); App.render(true); break;
      case 'toggle': S.checks[arg]=!S.checks[arg]; App.render(true); UI.toast(S.checks[arg]?'Salvo':'Desmarcado'); break;
      case 'retif': { const r=Store.data.retificacao; r.conferida=!r.conferida; if(r.conferida&&!r.data){ const n=new Date(); r.data=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0'); } Store.save(); App.render(true); UI.toast(r.conferida?'Retificação conferida':'Conferência desmarcada'); break; }
      case 'timer': { const [k,i]=arg.split('|'); App.tmStart(k,+i); break; }
      case 'tm-pause': App.tmPause(); break;
      case 'tm-close': S.foco=false; Foco.solta(); App.tmStop(); if(document.querySelector('#layer .foco')) UI.close(); break;
      case 'concluir-ok': Store.setp(['dias',D.iso(D.today()),'concluido'],true); UI.close(); UI.toast('Dia concluído e salvo'); App.render(true); break;
      case 'datareal': Store.setp(['config','dataTeste'],'',true); UI.toast('Voltou à data real'); App.render(true); break;
      case 'estudei': Mar.abrir(arg); break;
      case 'mar-seg': Mar.seg(el,arg); break;
      case 'mar-ok': Mar.ok(); break;
      case 'reg-hoje': Reg.abrir(); break;
      case 'reg-seg': Reg.seg(el,arg); break;
      case 'desmarcar': { const n=Rev.desfazer(arg); UI.toast(n?'Marcação de hoje desfeita':'Nada para desfazer'); App.render(true); break; }
      case 'rev-show': S.revShow=arg; S.topo=true; App.render(); break;
      case 'rev-abrir': { const x=Store.getp(['revisoes',arg]); if(!x) break; S.revSel=arg; S.revShow=''; S.sel.pilha=x.ori==='erro'?'erro':x.tag; S.topo=true; S.detail.revisar=null; App.go('revisar','fila'); break; }
      case 'rev-resp': { const q=arg.split('~'); const m=Rev.responder(q[0],q[1]); S.revShow=''; S.revSel=''; S.topo=true; UI.toast(m); App.render(); break; }
      case 'erro-form': Err.form(arg); break;
      case 'erro-ver': Err.ver(arg); break;
      case 'erro-just': Err.just(arg); break;
      case 'erro-just-ok': Err.justOk(arg); break;
      case 'erro-salvar': if(Err.salvar(arg)){ UI.close(); UI.toast('Erro salvo'); App.render(true); } break;
      case 'erro-vira': Err.vira(arg); break;
      case 'erro-rev': { const e=Store.getp(['erros',arg]); if(e){ e.rev=e.rev?'':D.iso(D.today()); Store.save(); UI.toast(e.rev?'Marcado como revisado':'Voltou para “não revisado”'); App.render(true); } break; }
      case 'erro-del': UI.sheet({title:'Apagar este erro?',body:'<p>O erro sai do caderno. Não dá para desfazer.</p><div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:'Apagar erro',style:'danger solid',act:'erro-del-ok',arg:arg})+'</div>'}); break;
      case 'erro-limpa': S.sel.ef='todos'; S.sel.efa=''; S.sel.eft=''; App.render(true); break;
      case 'erro-del-ok': { delete Store.data.erros[arg]; Store.save(); UI.close(); UI.toast('Erro apagado'); App.render(true); break; }
      case 'sim': Sim.act(arg); break;
      case 'bib': Bib.act(arg); break;
      case 'sync': Sync.act(arg); break;
      case 'cad': Cad.act(arg); break;
      case 'reg-fonte': RegF.salva(); break;
      case 'praticar': S.sel.ta=arg; S.sel.te=S.sel.tp=''; S.sel.ts='todas'; App.go('treinar','treino'); break;
      case 'norma': Nm.abrir(+arg); break;
      case 'qd': Qd.act(arg); break;
      case 'fc': Fc.act(arg); break;
      case 'auto': Auto.act(arg); break;
      case 'qz': Qz.act(arg); break;
      case 'di': Dia.act(arg); break;
      case 'des': Des.act(arg); break;
      case 'foco': Foco.abrir(); break;
      case 'foco-sai': Foco.sair(); break;
      case 'cans': { const i=D.iso(D.today()); if(arg.indexOf('en:')===0){ const v=+arg.slice(3); Store.setp(['dias',i,'diario','energia'],Foco.energia(i)===v?'':v); } else { Store.setp(['dias',i,'cansaco'],arg); S.collapsed['h-blocos']=(arg==='sim'); S.collapsed['h-cansaco']=(arg==='nao'); } App.render(true); break; }
      case 'vespera': S.vesperaOff=(arg==='off'); App.render(true); break;
      case 'soon': UI.toast(arg||'Em breve: este botão ganha vida numa próxima etapa.'); break;
      case 'help': { const t=App.tabDef(); UI.sheet({title:'Sobre a aba '+t.label,body:'<ul class="list">'+t.help.map(x=>'<li><div class="li">'+UI.esc(x)+'</div></li>').join('')+'</ul><div class="row-btns">'+UI.btn({label:'Mostrar de novo as dicas fechadas',act:'guia-reset',cls:'sm'})+UI.btn({label:'Entendi',style:'primary',act:'close'})+'</div>'}); break; }
      case 'guia-reset': try{ localStorage.removeItem(Guia.K); }catch(e){} UI.close(); App.render(true); UI.toast('As dicas voltaram'); break;
      case 'search': Bq.abrir(); break;
      case 'bq': Bq.ir(arg); break;
      case 'duvida': Nt.form('','duvida'); break;
      case 'nt': Nt.act(arg); break;
      case 'close': case 'close-ov': UI.close(); break;
      case 'concluir': { const i=D.iso(D.today()); if(Store.getp(['dias',i,'concluido'])){ Store.setp(['dias',i,'concluido'],false); UI.toast('Dia reaberto'); App.render(true); break; } UI.sheet({title:'Concluir o dia',focus:1,body:'<p>O que ficou pendente hoje?</p>'+UI.field('Pendências','<textarea data-store="dias.'+i+'.pendencia" placeholder="Escreva aqui (opcional)">'+UI.esc(Store.getp(['dias',i,'pendencia'])||'')+'</textarea>')+'<div class="row-btns">'+UI.btn({label:'Voltar',act:'close'})+UI.btn({label:'Salvar e concluir',style:'primary',act:'concluir-ok'})+'</div>'}); break; }
      case 'perdi': { const t=D.today(); let n=D.semAtual(), i=Math.max(0,Math.min(5,(t.getDay()+6)%7)); if(arg){ const q=arg.split('|'); n=+q[0]; i=+q[1]; }
        UI.sheet({title:'Perdi um dia',focus:1,body:'<p>O dia fica como pendente e o resto do plano não muda. O pendente aparece nas revisões diárias.</p><div class="two">'+
          UI.field('Semana','<select id="pd-s">'+[1,2,3,4,5,6,7,8,9,10].map(k=>'<option value="'+k+'"'+(k===n?' selected':'')+'>Semana '+k+'</option>').join('')+'</select>')+
          UI.field('Dia','<select id="pd-d">'+Data.dias.map((d,k)=>'<option value="'+k+'"'+(k===i?' selected':'')+'>'+d+'</option>').join('')+'</select>')+'</div>'+
          UI.field('Motivo','<textarea id="pd-m" placeholder="O que aconteceu?"></textarea>')+'<div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:'Marcar como pendente',style:'primary',act:'perdi-ok'})+'</div>'}); break; }
      case 'perdi-ok': { const n=+document.getElementById('pd-s').value, i=+document.getElementById('pd-d').value, m=document.getElementById('pd-m').value.trim();
        Store.setp(['semanas',n,'pend',i],{motivo:m,data:D.iso(D.today())},true); UI.close(); UI.toast('Dia marcado como pendente'); App.render(true); break; }
      case 'resolvi': { const q=arg.split('|'), p=Store.getp(['semanas',q[0],'pend']); if(p){ delete p[q[1]]; Store.save(); } UI.toast('Pendência resolvida'); App.render(true); break; }
      case 'open-sem': S.tab='roteiro'; S.sub.roteiro='semanas'; S.detail.roteiro='sem-'+arg; App.render(); break;
      case 'fechar-sem': S.sel.fechsem=arg; App.go('roteiro','fechamento'); break;
      case 'fech-ok': Store.setp(['semanas',arg,'fechado'],D.iso(D.today())); UI.toast('Fechamento salvo'); App.render(true); break;
      case 'soonclose': UI.close(); UI.toast(arg); break;
      case 'novo': { if(arg==='nota'){ Nt.form(''); break; } if(arg==='erro'){ Err.form('',S.tab==='edital'&&S.detail.edital?S.detail.edital:''); break; } const nome={erro:'Registrar erro',bloco:'Adicionar bloco',flashcard:'Novo flashcard',questao:'Nova questão',ficha:'Nova ficha',nota:'Nova anotação',quadro:'Novo quadro'}[arg]||'Novo item';
        const campos={erro:UI.field('Questão (origem)','<input type="text" placeholder="Ano, banca, cargo, número">')+UI.field('Tipo de erro','<select>'+Data.erros.map(e=>'<option>'+e[0]+'</option>').join('')+'</select>')+UI.field('O que corrigir',UI.ta()),
          flashcard:UI.field('Frente',UI.ta())+UI.field('Verso',UI.ta()),questao:UI.field('Enunciado',UI.ta())+UI.field('Gabarito (A a E)','<input type="text" maxlength="1">')};
        UI.sheet({title:nome,focus:1,body:(campos[arg]||UI.field('Título','<input type="text">')+UI.field('Texto',UI.ta()))+'<div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:'Salvar',style:'primary',act:'soonclose',arg:'Exemplo: na etapa certa isto será salvo de verdade.'})+'</div>'}); break; }
      case 'onde': { const al=[]; Data.eixos.esp.assuntos.concat(Data.eixos.pol.assuntos,Data.eixos.por.assuntos).forEach(a=>{ if(a[2]==='Alta') al.push(a); });
        al.sort((x,y)=>(avgOf(x[0])||0)-(avgOf(y[0])||0)); const top=al.slice(0,3);
        UI.sheet({title:'Onde estudar agora?',body:'<p>Os 3 assuntos de prioridade Alta com a menor nota:</p><ul class="list">'+top.map(a=>'<li><button type="button" class="li" data-act="open-edital" data-arg="'+findAssunto(a[0]).eixo+'|'+a[0]+'"><div class="grow"><div class="t">'+a[1]+'</div><div class="s">'+avgTxt(avgOf(a[0]))+'</div></div>'+UI.ic('go','go')+'</button></li>').join('')+'</ul><div class="row-btns">'+UI.btn({label:'Fechar',act:'close'})+'</div>'}); break; }
      case 'meus': Meus.act(arg); break;
      case 'restaurar': UI.confirm({title:'Restaurar o backup?',text:'Os dados atuais serão trocados pelos do backup colado. Não dá para desfazer.',ok:'Restaurar',done:'Backup restaurado.'}); break;
      case 'apagar': UI.confirm({title:'Apagar todos os dados?',text:'Tudo será apagado deste aparelho. Copie o backup antes.',ok:'Apagar tudo',danger:1,done:'Exemplo: nada foi apagado.'}); break;
      case 'confirmed': UI.close(); UI.toast(arg); break;
      case 'tour': App.tour(0); break;
      case 'tour-next': App.tour(S.tour+1); break;
      case 'tour-skip': UI.close(); Store.data.config.tourVisto=true; Store.save(); break;
    }
  },
  /* tour de 5 passos, pode pular */
  tour(i){ S.tour=i; const p=Data.tourPassos[i]; if(!p){ UI.close(); Store.data.config.tourVisto=true; Store.save(); return; }
    UI.sheet({title:p[1],body:'<div class="dots" aria-hidden="true">'+Data.tourPassos.map((_,k)=>'<i class="'+(k===i?'on':'')+'"></i>').join('')+'</div><p style="font-size:var(--fs-b)"><span aria-hidden="true" class="tour-i">'+UI.ic(p[0])+'</span><br>'+UI.esc(p[2])+'</p><p class="sub">Passo '+(i+1)+' de 5</p><div class="row-btns">'+UI.btn({label:'Pular tour',act:'tour-skip'})+UI.btn({label:i===4?'Começar':'Próximo',style:'primary',act:'tour-next'})+'</div>'}); },
  init(){
    Store.load(); Qz.carregaFixas(); Auto.snap(false); Sim.backfill(); Err.backfill(); try{ Auto.dom(undefined,true); }catch(e){} UI.banner();
    document.addEventListener('click',e=>{ const el=e.target.closest('[data-act]'); if(!el) return; if(el.classList.contains('ov')&&e.target!==el) return; App.act(el.dataset.act,el.dataset.arg,el); });
    const gravaCampo=c=>{ const s=c.dataset.store; Store.setp(s.split('.'),c.value,/^(config|retificacao)\./.test(s)); };
    document.addEventListener('change',e=>{ const c=e.target; if(c.dataset&&c.dataset.sel){ S.sel[c.dataset.sel]=c.value; App.render(true); return; } if(c.id==='er-t'){ const n=document.getElementById('er-sug'); if(n) n.textContent=Err.sug(c.value); return; } if(c.dataset.chk){ S.checks[c.dataset.chk]=c.checked; if(/^(d\d+-\d+|ent\d+|blk\d+|et:[^:]+:\d+|pz-\w+|inscricao-paga)$/.test(c.dataset.chk)&&!(/^et:/.test(c.dataset.chk)&&c.closest('#layer'))) App.render(true); } if(c.dataset.store){ gravaCampo(c); if(c.dataset.store==='config.dataTeste') App.render(true); else if(/^links\./.test(c.dataset.store)) Bib.fAtualiza(); } });
    document.addEventListener('input',e=>{ const c=e.target; if(c.dataset&&c.dataset.edq){ S.edq=c.value; edFiltro(); } if(c.dataset&&c.dataset.nq!==undefined){ S.nq=c.value; const l=document.getElementById('nt-list'); if(l) l.innerHTML=Nt.lista(); } if(c.dataset&&c.dataset.fq!==undefined){ S.fq=c.value; Bib.fRefresh(); } if(c.dataset&&c.dataset.lq!==undefined){ S.lq=c.value; Bib.lRefresh(); } if(c.dataset&&c.dataset.gq!==undefined){ const l=document.getElementById('bq-res'); if(l) l.innerHTML=Bq.html(c.value); } if(c.dataset&&c.dataset.store) gravaCampo(c); });
    window.addEventListener('pagehide',()=>Store.flush());
    document.addEventListener('visibilitychange',()=>{ if(document.hidden) Store.flush(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape') UI.close();
      if(e.key==='Tab'){ const d=document.querySelector('#layer [role=dialog]'); if(!d) return; const f=[...d.querySelectorAll('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x=>!x.disabled&&x.getBoundingClientRect().width>0); if(!f.length) return; const a=document.activeElement, i=f.indexOf(a);
        if(e.shiftKey&&(i<=0)){ e.preventDefault(); f[f.length-1].focus(); } else if(!e.shiftKey&&(i===f.length-1||!d.contains(a))){ e.preventDefault(); f[0].focus(); } } });
    window.matchMedia('(min-width:900px)').addEventListener('change',()=>App.render(true));
    window.matchMedia('(min-width:1100px)').addEventListener('change',()=>App.render(true));
    const rolagem=Pos.ler();
    App.render();
    if(rolagem) requestAnimationFrame(()=>window.scrollTo(0,rolagem));
    window.addEventListener('pagehide',()=>Pos.gravar());
    window.addEventListener('popstate',()=>{ if(UI._ign){ UI._ign=false; return; } if(UI._h){ UI._h=false; UI.close(); return; } let h=[]; try{ h=location.hash.slice(1).split('/').map(decodeURIComponent); }catch(e){} const t=Data.tabs.find(x=>x.id===h[0]); if(!t) return; UI.close(); S.tab=t.id; if(t.subs.some(x=>x[0]===h[1])) S.sub[t.id]=h[1]; S.detail[t.id]=h[2]||null; if(h[3]) S.dsub[t.id]=h[3]; Pos.pop=true; App.render(); });
  }
};

/* ===== Posição, orientação de continuidade e meus links ===== */
const Pos={
  gravar(){ const p={t:S.tab,s:S.sub,d:S.detail,ds:S.dsub,tr:S.tr,y:window.scrollY};
    try{ localStorage.setItem('estudo:nav',JSON.stringify(p)); }catch(e){}
    try{ const h='#'+[S.tab,S.sub[S.tab],S.detail[S.tab]||'',S.dsub[S.tab]||''].map(encodeURIComponent).join('/'); const novo=Pos.ini&&!Pos.pop&&h!==location.hash; if(novo) Pos.n=(Pos.n||0)+1; Pos.ini=true; Pos.pop=false; history[novo?'pushState':'replaceState'](null,'',h); }catch(e){} },
  ler(){ let n=null; try{ n=JSON.parse(localStorage.getItem('estudo:nav')); }catch(e){}
    try{ history.scrollRestoration='manual'; }catch(e){}
    const aba=id=>Data.tabs.find(t=>t.id===id), ok=(t,v)=>t.subs.some(x=>x[0]===v);
    if(n){ if(aba(n.t)) S.tab=n.t; Data.tabs.forEach(t=>{ const v=n.s&&n.s[t.id]; if(v&&ok(t,v)) S.sub[t.id]=v; }); Object.assign(S.detail,n.d); Object.assign(S.dsub,n.ds); if(n.tr) S.tr=n.tr; }
    let h=[]; try{ h=location.hash.slice(1).split('/').map(decodeURIComponent); }catch(e){}
    const t=aba(h[0]); if(t){ S.tab=t.id; if(ok(t,h[1])) S.sub[t.id]=h[1]; S.detail[t.id]=h[2]||null; if(h[3]) S.dsub[t.id]=h[3]; }
    return n&&n.y||0; }
};
const Guia={
  K:'estudo:guias',
  st(){ try{ return JSON.parse(localStorage.getItem(this.K))||{}; }catch(e){ return {}; } },
  put(o){ try{ localStorage.setItem(this.K,JSON.stringify(o)); }catch(e){} },
  caixa(titulo,texto,botoes){ const id=String(titulo).replace(/<[^>]*>/g,'').slice(0,60), s=Object.assign({},Guia.st()[id]||{}); if(s.off) return '';
    /* celular: o passo a passo inicial nasce recolhido (1ª visita) para não ocupar meia tela; quem abrir ou fechar mantém a escolha */
    if(s.min==null&&/^Comece por aqui/.test(id)&&window.matchMedia('(max-width:700px)').matches) s.min=true;
    return '<div class="guia'+(s.min?' min':'')+'" data-guia="'+UI.esc(id)+'"><div class="guia-h"><b>'+titulo+'</b><span class="guia-x"><button type="button" class="guia-bt guia-mn" data-gact="min" aria-expanded="'+(!s.min)+'" aria-label="Minimizar ou abrir esta dica">'+UI.ic('chev')+'</button><button type="button" class="guia-bt" data-gact="off" aria-label="Fechar esta dica"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></span></div><div class="guia-c">'+texto+(botoes?'<div class="guia-b">'+botoes.map(([l,act,arg])=>UI.btn({label:l,act,arg,cls:'sm'})).join('')+'</div>':'')+'</div></div>'; },
  topo(r){ const t=S.tab, sub=S.sub[t], diag=Sim.feitos().some(x=>x.modo==='diag'), g=this.caixa;
    if(t==='hoje'&&sub==='plano'){
      if(!diag) return g('Comece por aqui, nesta ordem','<ol><li>Confira a inscrição e a Retificação nº 05.</li><li>Faça o <b>simulado diagnóstico sem ler nada antes</b>. Ele mostra o que você já sabe.</li><li>No fim, toque em “Encerrar prova”, informe o gabarito e toque em “Ver resultado”. Os erros entram sozinhos no caderno.</li><li>Classifique o tipo de cada erro. O estudo com leitura começa depois.</li></ol>',[['1. Retificação','goto','biblioteca/fontes'],['2. Simulado','goto','treinar/simulado'],['4. Erros','goto','revisar/erros']]);
      return ''; }
    if(t==='edital'&&r.md&&r.md.has){ const ds=S.dsub.edital||'visao';
      return ''; }
    if(t==='treinar'&&sub==='simulado'&&!diag&&!Sim.atual()) return g('Diagnóstico: sem estudar antes','Deixe “Diagnóstico” selecionado e toque em “Iniciar simulado”. Não consulte nada. O que não souber, marque no palpite e toque em “Marcar dúvida”.');
    if(t==='treinar'&&sub==='resultados'&&Sim.feitos().length) return g('E agora?','Os erros já estão no caderno: classifique o tipo de cada um. Depois, nos assuntos que você errou, leia a fonte, faça a ficha e só então dê a nota de domínio.',[['Lacunas','goto','edital/lacunas'],['Erros','goto','revisar/erros']]);
    if(t==='ferramentas'&&sub==='fichas') return g('Aqui é só o modelo','A ficha que fica salva está em Edital › assunto › Fichas. Preencha depois de ler, com a fonte fechada.',[['Ir ao Edital','goto','edital/esp']]);
    return ''; }
};
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-gact]'); if(!b) return; e.preventDefault(); e.stopPropagation();
  const g=b.closest('.guia'), id=g.dataset.guia, o=Guia.st(); o[id]=o[id]||{};
  if(b.dataset.gact==='min'){ g.classList.toggle('min'); o[id].min=g.classList.contains('min'); b.setAttribute('aria-expanded',String(!o[id].min)); } else { g.remove(); o[id].off=1; }
  Guia.put(o); },true);
const Meus={
  chave(){ const d=S.detail[S.tab]; return (S.tab==='edital'&&d)?'a:'+d:S.tab+'/'+S.sub[S.tab]+(d?'/'+d:''); },
  nome(k){ if(k.indexOf('a:')===0){ const f=findAssunto(k.slice(2)); return f?f.a[1]:'Assunto'; } const [t,s]=k.split('/'), tb=Data.tabs.find(x=>x.id===t), sb=tb&&tb.subs.find(x=>x[0]===s); return sb?tb.label+' › '+sb[1]:k; },
  itens(k){ return ((Store.data.meus||{})[k]||[]).map((l,i)=>'<li class="ml"><a class="lnk" target="_blank" rel="noopener" href="'+UI.esc(l.u)+'">'+UI.esc(l.t||l.u)+'</a>'+UI.btn({label:'Apagar',act:'meus',arg:i+'|'+k,cls:'sm'})+'</li>').join(''); },
  card(){ if(S.tab==='biblioteca'&&S.sub.biblioteca==='backup') return ''; const x=Sim.atual(); if(x&&S.tab==='treinar'&&S.sub.treinar==='simulado') return '';
    const k=this.chave(), todos=k==='biblioteca/fontes'?Object.keys(Store.data.meus||{}).filter(o=>o!==k&&Store.data.meus[o].length).map(o=>'<p class="sub"><b>'+UI.esc(this.nome(o))+'</b></p><ul class="list">'+this.itens(o)+'</ul>').join(''):'';
    return UI.card({id:'meus-links',title:'Meus links de fontes',body:'<ul class="list">'+this.itens(k)+'</ul>'+UI.btn({label:'Adicionar link',style:'primary',act:'meus',arg:'novo'})+todos}); },
  act(arg){ const m=Store.data.meus||(Store.data.meus={});
    if(arg==='novo') return UI.sheet({title:'Novo link',focus:1,body:UI.field('Nome da fonte','<input type="text" id="ml-t">')+UI.field('Link','<input type="url" id="ml-u" placeholder="https://…">')+'<div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:'Salvar link',style:'primary',act:'meus',arg:'add'})+'</div>'});
    if(arg==='add'){ let u=document.getElementById('ml-u').value.trim(); if(!u) return UI.toast('Cole o link primeiro'); if(!/^https?:\/\//i.test(u)) u='https://'+u;
      const k=this.chave(); (m[k]||(m[k]=[])).push({t:document.getElementById('ml-t').value.trim(),u}); Store.write(); UI.close(); UI.toast('Link salvo'); }
    else { const a2=arg.replace(/^ok:/,''), c=a2.indexOf('|'), k=a2.slice(c+1); if(arg.indexOf('ok:')!==0) return UI.sheet({title:'Apagar este link?',body:'<div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:'Apagar',act:'meus',arg:'ok:'+arg,style:'danger'})+'</div>'}); UI.close(); m[k].splice(+a2.slice(0,c),1); Store.write(); }
    App.render(true); }
};
/* ===== Sincronização com Supabase (login por e-mail e senha) ===== */
const Sync={
  URL:'https://parenefvjmkrgtivktwp.supabase.co', KEY:'sb_publishable_ND1v0hPHigO8hkIrDYV-Bw_f6jSlJV9', LS:'estudo:sync',
  s:null, busy:false, v:0, ult:null, _t:null, _tp:null, rem:null, erro:'', ok:0,
  load(){ try{ this.s=JSON.parse(localStorage.getItem(this.LS))||null; }catch(e){ this.s=null; } },
  salva(){ try{ localStorage.setItem(this.LS,JSON.stringify(this.s)); }catch(e){} },
  ativo(){ return !!(this.s&&this.s.rt&&this.s.uid); },
  async auth(tipo,corpo){ const r=await fetch(this.URL+'/auth/v1/token?grant_type='+tipo,{method:'POST',headers:{apikey:this.KEY,'Content-Type':'application/json'},body:JSON.stringify(corpo)});
    let j={}; try{ j=await r.json(); }catch(e){} if(!r.ok||!j.access_token){ const e=new Error('auth'); e.status=r.status; e.auth=true; throw e; } return j; },
  async token(){ const s=this.s; if(Date.now()<s.exp-60000) return s.at;
    if(!this._tp) this._tp=this.auth('refresh_token',{refresh_token:s.rt}).then(j=>{ s.at=j.access_token; s.rt=j.refresh_token; s.exp=Date.now()+j.expires_in*1000; this.salva(); return s.at; }).finally(()=>{ this._tp=null; });
    return this._tp; },
  async api(path,o){ const t=await this.token(); o=o||{}; o.headers=Object.assign({apikey:this.KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},o.headers||{});
    const r=await fetch(this.URL+'/rest/v1/'+path,o); if(!r.ok){ const e=new Error('http'); e.status=r.status; throw e; } return r.status===204?null:r.json(); },
  /* chamado por Store.write(): marca como "não enviado" só se algo mudou de verdade */
  agenda(){ if(!this.ativo()||this.aplicando) return; const j=Store.serX(); if(j===this.ult) return;
    this.v++; this.s.sujo=true; this.salva(); clearTimeout(this._t); this._t=setTimeout(()=>this.sync(),4000); },
  async sync(){ if(!this.ativo()||this.busy) return; Store.flush(); clearTimeout(this._t); this.busy=true; this.erro='';
    try{ const uid=this.s.uid, rows=await this.api('estudo_estado?select=data,updated_at&user_id=eq.'+uid), rem=rows[0];
      if(!rem) await this.envia(null);
      else if(rem.updated_at===this.s.base){ if(this.s.sujo) await this.envia(rem.updated_at); else this.ok=Date.now(); }
      else if(this.s.base&&!this.s.sujo) this.aplica(rem);
      else this.conflito(rem);
      if(!this.aplicando) await this.sincDes();
    }catch(e){ if(e.status===401||(e.status===400&&e.auth)){ this.s.rt=''; this.salva(); this.erro='Sua sessão expirou. Entre de novo.'; } else this.erro='Sem conexão com a nuvem. Tento de novo quando voltar.'; }
    finally{ this.busy=false; if(this.s&&(this.s.sujo||this.dpend())&&!this.erro&&!this.rem) this._t=setTimeout(()=>this.sync(),4000); this.tela(); } },
  async envia(base){ const uid=this.s.uid, v0=this.v, j=Store.serX(), corpo={data:JSON.parse(j),updated_at:new Date().toISOString()}, h={Prefer:'return=representation'}; let r;
    if(base==null) r=await this.api('estudo_estado',{method:'POST',headers:h,body:JSON.stringify(Object.assign({user_id:uid},corpo))});
    else r=await this.api('estudo_estado?user_id=eq.'+uid+'&updated_at=eq.'+encodeURIComponent(base),{method:'PATCH',headers:h,body:JSON.stringify(corpo)});
    if(!r||!r.length){ const x=await this.api('estudo_estado?select=data,updated_at&user_id=eq.'+uid); if(x[0]) this.conflito(x[0]); return; }
    this.s.base=r[0].updated_at; this.s.sujo=(this.v!==v0); if(!this.s.sujo) this.ult=j; this.salva(); this.ok=Date.now(); },
  aplica(rem){ this.aplicando=true; clearTimeout(Store._t); Store._t=null; clearTimeout(this._t);
    try{ const dl=Object.assign({},rem.data); Store.leisPoe(dl.leis); delete dl.leis; localStorage.setItem(Store.KEY,JSON.stringify(Store.migrate(dl))); this.s.base=rem.updated_at; this.s.sujo=false; this.salva(); }catch(e){ this.aplicando=false; this.erro='Não consegui salvar os dados da nuvem neste aparelho.'; return; }
    location.reload(); },
  conflito(rem){ this.rem=rem; if(document.querySelector('#layer .sheet')) return; const d=new Date(rem.updated_at);
    UI.sheet({title:'Os dados são diferentes',body:'<p>Este aparelho e a nuvem têm dados diferentes. A nuvem foi atualizada em '+d.toLocaleDateString('pt-BR')+' às '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'.</p><p class="note">Quem você não escolher será substituído. Na dúvida, toque em “Decidir depois” e copie um backup em Perfil › Dados e backup.</p><div class="row-btns">'+UI.btn({label:'Decidir depois',act:'sync',arg:'depois'})+UI.btn({label:'Manter os deste aparelho',act:'sync',arg:'local'})+UI.btn({label:'Usar os da nuvem',style:'danger solid',act:'sync',arg:'nuvem'})+'</div>'}); },
  dmarca(id){ if(!this.ativo()||this.aplicando) return; const s=this.s; (s.dsujo||(s.dsujo={}))[id]=new Date().toISOString(); this.salva(); clearTimeout(this._t); this._t=setTimeout(()=>this.sync(),4000); },
  dpend(){ return !!(this.s&&this.s.dsujo&&Object.keys(this.s.dsujo).length); },
  /* desenhos: uma linha por desenho; vale o mais recente; apagar aqui apaga na nuvem e vice-versa */
  async sincDes(){ const s=this.s, uid=s.uid, q='estudo_desenhos', mapa=s.dmap||(s.dmap={}), sujo=s.dsujo||(s.dsujo={}), rem={};
    (await this.api(q+'?select=id,updated_at&user_id=eq.'+uid)).forEach(r=>{ rem[r.id]=r.updated_at; });
    const loc=Des.ids(), tem={}; loc.forEach(i=>{ tem[i]=1; }); let mudou=0;
    const sobe=async id=>{ const r=await this.api(q,{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},body:JSON.stringify({user_id:uid,id:id,data:Des.ler(id),updated_at:new Date().toISOString()})}); mapa[id]=r[0].updated_at; delete sujo[id]; };
    const baixa=async id=>{ const r=await this.api(q+'?select=data,updated_at&user_id=eq.'+uid+'&id=eq.'+encodeURIComponent(id)); if(!r[0]) return; localStorage.setItem(Des.PRE+id,JSON.stringify(r[0].data)); delete Des.cache[id]; mapa[id]=r[0].updated_at; delete sujo[id]; mudou++; };
    for(const id in rem){
      if(!tem[id]){ if(mapa[id]){ await this.api(q+'?user_id=eq.'+uid+'&id=eq.'+encodeURIComponent(id),{method:'DELETE'}); delete mapa[id]; delete sujo[id]; } else await baixa(id); }
      else if(rem[id]===mapa[id]){ if(sujo[id]) await sobe(id); }
      else if(!sujo[id]) await baixa(id);
      else if(Date.parse(sujo[id])>Date.parse(rem[id])) await sobe(id); else await baixa(id); }
    for(const id of loc){ if(id in rem) continue; if(mapa[id]&&!sujo[id]){ localStorage.removeItem(Des.PRE+id); delete Des.cache[id]; delete mapa[id]; mudou++; } else await sobe(id); }
    for(const id in sujo) if(!tem[id]&&!(id in rem)) delete sujo[id];
    this.salva(); if(mudou&&!Des.full&&!document.querySelector('#layer .sheet')) App.render(true); },
  tela(){ if(S.tab==='perfil'&&S.sub.perfil==='dados'&&!document.querySelector('#layer .sheet')) App.render(true); },
  card(){ const s=this.s, on=this.ativo(); let b;
    if(on){ const hh=this.ok?new Date(this.ok).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'';
      b='<p>Conectado como <b>'+UI.esc(s.email||'')+'</b>.</p><p class="note">'+(this.erro?UI.esc(this.erro):s.sujo?'Há alterações ainda não enviadas.':hh?'Tudo enviado às '+hh+'.':'Aguardando a primeira sincronização.')+'</p><div class="row-btns">'+UI.btn({label:'Sincronizar agora',act:'sync',arg:'agora'})+UI.btn({label:'Sair',act:'sync',arg:'sair'})+'</div>'; }
    else b=(s&&s.email&&!s.rt?'<p class="note">'+UI.esc(this.erro||'Entre de novo para voltar a sincronizar.')+'</p>':'<p>Entre para guardar seu progresso na nuvem e continuar de onde parou em qualquer aparelho.</p>')+UI.field('E-mail','<input type="email" id="sy-e" autocomplete="username" autocapitalize="off" value="'+UI.esc((s&&s.email)||'')+'">')+UI.field('Senha','<input type="password" id="sy-p" autocomplete="current-password">')+UI.btn({label:'Entrar',act:'sync',arg:'entrar'});
    return UI.card({id:'bk-sync',title:'Sincronizar entre aparelhos',body:b}); },
  async act(a){
    if(a==='entrar'){ const e=document.getElementById('sy-e').value.trim(), p=document.getElementById('sy-p').value; if(!e||!p) return UI.toast('Digite e-mail e senha');
      UI.toast('Entrando…');
      try{ const j=await this.auth('password',{email:e,password:p}); this.s={at:j.access_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1000,uid:j.user.id,email:j.user.email,base:null,sujo:false}; this.ult=null; this.salva(); this.erro=''; await this.sync(); App.render(true); }
      catch(x){ UI.toast(x.status===400||x.status===401?'E-mail ou senha incorretos':'Sem conexão. Tente de novo.'); } }
    else if(a==='agora'){ await this.sync(); UI.toast(this.erro||'Sincronizado'); }
    else if(a==='sair'){ UI.sheet({title:'Sair desta conta?',body:'<p>Os dados continuam neste aparelho.</p><div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+UI.btn({label:'Sair',act:'sync',arg:'sairok',style:'primary'})+'</div>'}); }
    else if(a==='sairok'){ UI.close(); try{ localStorage.removeItem(this.LS); }catch(e){} this.s=null; this.ult=null; App.render(true); }
    else if(a==='depois'){ UI.close(); }
    else if(a==='local'){ UI.close(); if(this.rem){ this.s.base=this.rem.updated_at; this.s.sujo=true; this.salva(); this.rem=null; this.ult=null; await this.sync(); UI.toast(this.erro||'Dados deste aparelho enviados'); } }
    else if(a==='nuvem'){ UI.close(); if(this.rem){ const r=this.rem; this.rem=null; this.aplica(r); } } },
  start(){ this.load(); this.ult=this.s&&!this.s.sujo?Store.serX():null;
    document.addEventListener('visibilitychange',()=>{ if(!this.ativo()) return; if(document.hidden){ Store.flush(); if(this.s.sujo) this.sync(); } else this.sync(); });
    window.addEventListener('online',()=>this.sync()); if(this.ativo()) this.sync(); }
};
Screens.biblioteca.backup=(function(old){ return function(){ const r=old(); r.body=Sync.card()+r.body; return r; }; })(Screens.biblioteca.backup);
/* =========================================================
   JOGOS — Memória e Triagem
   Todo o conteúdo vem do que já está no arquivo (normas, assuntos do edital e obras do guia, seção 15). Nada foi inventado.
   Visual: manchas de tinta simétricas (como no teste de Rorschach) são o fio condutor.
   ========================================================= */
const Jg = {
  SETS:{
    mem:[
      {id:'m-abord',nome:'Autor e abordagem',desc:'Quem está ligado a qual abordagem do edital.',nota:'Fonte: Do guia, autores sugeridos por abordagem.',pares:[
        ['Rogers','Centrada na pessoa'],['Freud','Psicanalítica'],['Beck','Cognitivo-comportamental'],['May e Frankl','Existencialista'],['Jung','Analítica'],
        ['Perls','Gestáltica'],['Moreno','Psicodramática'],['Reich e Lowen','Corporal'],['Mello Filho','Psicossomática']]},
      {id:'m-psico',nome:'Termo e definição em psicopatologia',desc:'Alterações das funções psíquicas.',nota:'Definições clássicas de psicopatologia. Confira em Dalgalarrondo.',pares:[['Alucinação','Percepção sem objeto real presente'],['Ilusão','Percepção deformada de um objeto real'],['Delírio','Alteração do juízo: convicção falsa e irremovível'],['Obnubilação','Rebaixamento leve a moderado da consciência'],['Anterógrada','Amnésia para fatos posteriores ao evento'],['Retrógrada','Amnésia para fatos anteriores ao evento'],['Anedonia','Perda da capacidade de sentir prazer'],['Ecolalia','Repetição das palavras ou frases do outro'],['Abulia','Ausência ou grande redução da vontade']]},
      {id:'m-etica',nome:'Situação e regra ética',desc:'Código de Ética (Resolução CFP 010/2005).',nota:'Resumo do Código de Ética: confira o texto vigente.',pares:[['Sigilo','Proteger a intimidade de pessoas e grupos atendidos'],['Quebra de sigilo','Só em conflito ético, buscando o menor prejuízo'],['Depoimento em juízo','Prestar apenas as informações necessárias'],['Atendimento de criança','Comunicar aos responsáveis só o essencial'],['Equipe multiprofissional','Compartilhar só o relevante para qualificar o serviço']]},
      {id:'m-norma',nome:'Norma e o que regula',desc:'Cada norma citada no edital com o seu assunto.',nota:'Confira o texto vigente de cada norma em Ferramentas › Normas.',pares:[
        ['Constituição Federal, arts. 196 a 200','Saúde como direito de todos e dever do Estado'],['Lei 8.080/1990','Lei Orgânica da Saúde'],
        ['Lei 8.142/1990','Participação da comunidade e transferências entre os entes'],['Decreto 7.508/2011','Regulamenta a Lei 8.080: regiões de saúde e articulação interfederativa'],
        ['Portaria de Consolidação GM/MS 3/2017','Consolida as normas sobre as Redes de Atenção à Saúde'],['Lei 10.216/2001','Direitos das pessoas com transtornos mentais'],
        ['Portaria 336/2002','Define os CAPS e suas modalidades'],['Portaria 3.088/2011','Institui a Rede de Atenção Psicossocial (RAPS)'],
        ['Lei 14.831/2024','Certificado Empresa Promotora da Saúde Mental'],['Lei 10.741/2003','Estatuto da Pessoa Idosa'],
        ['Lei 8.069/1990','Estatuto da Criança e do Adolescente (ECA)'],['Resolução CFP 010/2005','Código de Ética Profissional do Psicólogo']]},
      {id:'m-geral',nome:'Pesquisa e método',desc:'Método, estatística básica e ética em pesquisa.',nota:'Base: guia, seção sobre Psicologia geral e pesquisa. Confira em Cozby e na Resolução CNS 466/2012.',pares:[['Hipótese','Resposta provisória que a pesquisa se propõe a testar'],['Variável independente','Fator que o pesquisador manipula no experimento'],['Variável dependente','Resultado que é medido no experimento'],['Correlação','Relação entre variáveis que, sozinha, não prova causa'],['Experimento','Manipula a variável independente e controla as demais'],['Estudo de caso','Análise aprofundada de um caso ou de poucos casos'],['Levantamento','Coleta de dados de uma amostra, por exemplo por questionário'],['Amostra','Parte da população que de fato é estudada'],['TCLE','Termo de Consentimento Livre e Esclarecido, exigido em pesquisa com pessoas'],['Grupo controle','Grupo que não recebe a manipulação e serve de comparação'],['Randomização','Distribuição dos participantes entre os grupos ao acaso'],['Variável de confusão','Fator não controlado que varia junto com a variável independente e distorce a conclusão'],['Observação naturalística','Observação do comportamento no ambiente natural, sem intervenção'],['Média','Soma dos valores dividida pelo número de casos'],['Mediana','Valor central dos dados ordenados'],['Moda','Valor que mais se repete'],['Desvio padrão','Medida de quanto os valores se espalham em torno da média'],['Comitê de Ética em Pesquisa','Instância que analisa e aprova antes pesquisas com seres humanos'],['Resolução CNS 466/2012','Diretrizes e normas para pesquisas envolvendo seres humanos']]},
      {id:'m-pol1',nome:'Reforma Sanitária e SUS',desc:'Origem do SUS, conceito ampliado de saúde, princípios e diretrizes.',nota:'Base: roteiro da Semana 1 (Política de Saúde). Confira na Constituição, nas Leis 8.080 e 8.142 e em Ferramentas › Normas.',pares:[['Reforma Sanitária','Movimento pela saúde como direito de todos, que deu origem ao SUS'],['8ª Conferência Nacional de Saúde','Marco de 1986 da Reforma Sanitária, que propôs as bases do SUS'],['Arouca','Sérgio Arouca, sanitarista que presidiu a 8ª Conferência Nacional de Saúde'],['Constituição','A de 1988 criou o SUS e fez da saúde direito de todos e dever do Estado'],['SUS','Conjunto de ações e serviços públicos de saúde das três esferas de governo'],['Conceito ampliado de saúde','Saúde como resultado das condições de vida, e não só ausência de doença'],['Determinantes sociais','Moradia, renda, trabalho, educação e saneamento, que influenciam a saúde'],['Universalidade','Acesso às ações e serviços de saúde para todas as pessoas'],['Integralidade','Conjunto articulado e contínuo de ações preventivas e curativas, em todos os níveis de complexidade'],['Equidade','Atender conforme a necessidade, para reduzir desigualdades'],['Descentralização','Direção única em cada esfera de governo, com ênfase nos municípios'],['Conselhos','Instâncias de controle social do SUS, com participação da comunidade'],['Cidadania','Ideia de saúde como direito de todos, central na Reforma Sanitária']]},
      {id:'m-pol2',nome:'Lei 8.080/1990: organização do SUS',desc:'Direção, princípios e campo de atuação do SUS.',nota:'Base: roteiro da Semana 2 (Política de Saúde). Confira o texto vigente da Lei 8.080/1990 em Ferramentas › Normas.',pares:[['Direção única','Em cada esfera de governo, a direção do SUS é exercida por um único órgão'],['Ministério da Saúde','Direção do SUS no âmbito da União'],['Secretaria Estadual','Direção do SUS no âmbito dos estados'],['Secretaria Municipal','Direção do SUS no âmbito dos municípios'],['Autonomia','Princípio de preservação da autonomia das pessoas na defesa de sua integridade física e moral'],['Igualdade','Princípio de assistência sem preconceitos ou privilégios de qualquer espécie'],['Informação','Direito das pessoas assistidas a informações sobre a sua saúde'],['Epidemiologia','Usada para estabelecer prioridades, alocar recursos e orientar programas'],['Vigilância sanitária','Ações para eliminar, diminuir ou prevenir riscos à saúde em produtos, serviços e ambiente'],['Vigilância epidemiológica','Detecção e prevenção de mudanças nos fatores determinantes de doenças e agravos'],['Saúde do trabalhador','Ações de promoção, proteção e recuperação da saúde de quem trabalha, no campo do SUS'],['Comunidade','Participação da comunidade como princípio do SUS'],['Duplicidade','Os serviços devem se organizar para evitar duplicidade de meios para fins idênticos']]},
      {id:'m-pol3',nome:'Participação social e regiões de saúde',desc:'Lei 8.142/1990 e Decreto 7.508/2011.',nota:'Base: roteiro da Semana 3 (Política de Saúde). Confira a Lei 8.142/1990 e o Decreto 7.508/2011 em Ferramentas › Normas.',pares:[['Conferência','Reunião a cada quatro anos para avaliar a situação de saúde e propor diretrizes'],['Conselho de Saúde','Colegiado permanente e deliberativo, com governo, prestadores, profissionais e usuários'],['Paridade','Os usuários ocupam metade das vagas do Conselho de Saúde'],['Fundo a fundo','Repasse regular e automático de recursos entre os fundos de saúde'],['Região de Saúde','Espaço contínuo de municípios limítrofes, para integrar as ações e serviços'],['Portas de entrada','Atenção primária, urgência e emergência, atenção psicossocial e serviços especiais de acesso aberto'],['COAP','Contrato Organizativo da Ação Pública da Saúde, acordo entre os entes na região'],['RENASES','Relação Nacional de Ações e Serviços de Saúde'],['RENAME','Relação Nacional de Medicamentos Essenciais'],['CIT','Comissão Intergestores Tripartite: pactuação entre União, estados e municípios'],['CIB','Comissão Intergestores Bipartite: pactuação entre estado e municípios'],['Mapa da Saúde','Descrição geográfica da distribuição de recursos humanos e de ações e serviços de saúde']]},
      {id:'m-pol4',nome:'Atenção primária: PNAB, ESF e eMulti',desc:'Território, equipe e cuidado na atenção primária.',nota:'Base: roteiro da Semana 4 (Política de Saúde). Confira a PNAB e a portaria das eMulti vigentes em Ferramentas › Normas.',pares:[['Atenção primária','Porta de entrada preferencial do SUS e ordenadora do cuidado na rede'],['PNAB','Política que organiza a atenção básica, com a Saúde da Família como estratégia prioritária'],['Saúde da Família','Estratégia prioritária de expansão e consolidação da atenção básica'],['Território','Área de responsabilidade da equipe, base para o planejamento das ações'],['População adscrita','Pessoas cadastradas e acompanhadas por uma equipe de saúde'],['Longitudinalidade','Acompanhamento da pessoa ao longo do tempo, com vínculo com a equipe'],['Coordenação do cuidado','Articulação da atenção primária com os demais pontos da rede'],['Agente comunitário','Profissional que liga a equipe às famílias do território'],['eMulti','Equipes multiprofissionais que apoiam as equipes da atenção primária'],['NASF','Núcleo de apoio que as eMulti substituíram'],['Resolutividade','Capacidade da equipe de resolver a maior parte dos problemas de saúde da população'],['Saúde bucal','Equipe com dentista e auxiliar ou técnico, que pode integrar a Saúde da Família']]},
      {id:'m-pol5',nome:'Redes de Atenção à Saúde',desc:'Pontos de atenção, apoio, logística e linhas de cuidado.',nota:'Base: roteiro da Semana 5 (Política de Saúde). Confira a Portaria de Consolidação GM/MS 3/2017 em Ferramentas › Normas.',pares:[['Rede de Atenção','Serviços de diferentes densidades tecnológicas, integrados para garantir a integralidade do cuidado'],['Centro de comunicação','Papel da atenção primária, que ordena o cuidado na rede'],['Pontos de atenção','Locais que oferecem serviços de saúde, como UBS, CAPS, hospitais e pronto-atendimento'],['Sistemas de apoio','Diagnóstico e terapêutico, assistência farmacêutica e informação em saúde'],['Sistemas logísticos','Cartão SUS, prontuário, regulação e transporte sanitário'],['Governança','Organiza os arranjos de gestão e a relação entre os pontos da rede'],['Linha de cuidado','Percurso da pessoa por uma condição, ao longo de toda a rede'],['Regulação','Organiza o acesso da população aos serviços conforme a necessidade'],['Urgência e Emergência','Rede temática que articula serviços como SAMU e UPA'],['Rede temática','Rede organizada em torno de um cuidado específico, como urgência ou atenção psicossocial'],['Integralidade','Cuidado articulado e contínuo, preventivo e curativo, em todos os níveis de complexidade'],['SAMU','Serviço de Atendimento Móvel de Urgência, componente da rede de urgência e emergência'],['Prontuário','Registro clínico da pessoa, parte dos sistemas logísticos da rede'],['Hospital','Ponto de atenção de maior densidade tecnológica, para casos de maior complexidade']]},
      {id:'m-pol6',nome:'Vigilância em saúde e epidemiologia',desc:'Conceitos de epidemiologia e componentes da vigilância.',nota:'Base: roteiro da Semana 6 (Política de Saúde). Confira a PNVS (Resolução CNS 588/2018) em Ferramentas › Normas.',pares:[['Vigilância em saúde','Análise permanente da situação de saúde para planejar e executar ações de proteção e prevenção'],['Incidência','Casos novos de uma doença em um período'],['Prevalência','Total de casos existentes, novos e antigos, em um momento ou período'],['Mortalidade','Óbitos em relação à população total'],['Letalidade','Proporção de óbitos entre as pessoas que adoeceram'],['Endemia','Ocorrência habitual de uma doença em determinado local'],['Epidemia','Aumento acima do esperado de casos em uma região'],['Surto','Epidemia restrita a um local, como uma escola ou um bairro'],['Pandemia','Epidemia que se espalha por vários países ou continentes'],['Notificação compulsória','Comunicação obrigatória de doenças e agravos às autoridades de saúde'],['Mortalidade infantil','Óbitos de menores de um ano para cada mil nascidos vivos'],['Saúde do trabalhador','Vigilância que detecta e controla riscos e agravos relacionados ao trabalho']]},
      {id:'m-pol7',nome:'Promoção da saúde e intersetorialidade',desc:'Promoção, prevenção, equidade e populações específicas.',nota:'Base: roteiro da Semana 7 (Política de Saúde). Confira a Política Nacional de Promoção da Saúde em Ferramentas › Normas.',pares:[['Promoção da saúde','Ações sobre os determinantes sociais para melhorar as condições de vida'],['Prevenção primária','Evita o aparecimento da doença, como a vacinação'],['Prevenção secundária','Detecta cedo a doença para tratar logo, como no rastreamento'],['Prevenção terciária','Reduz as sequelas e reabilita a pessoa que já adoeceu'],['Intersetorialidade','Articulação entre setores, como saúde, educação e assistência social'],['Ottawa','Carta de 1986 que definiu a promoção da saúde'],['Alma-Ata','Declaração de 1978 que defendeu a atenção primária e saúde para todos'],['Empoderamento','Ampliação da capacidade das pessoas de decidir sobre a própria saúde'],['PNPS','Política Nacional de Promoção da Saúde, que tem a intersetorialidade entre seus princípios'],['Populações específicas','Grupos com políticas próprias de saúde, como a população negra e a indígena'],['Equidade','Cuidado conforme a necessidade, com atenção a quem vive em maior vulnerabilidade'],['Rastreamento','Busca de doença em pessoas sem sintomas, exemplo de prevenção secundária'],['Vacinação','Exemplo clássico de prevenção primária'],['Reabilitação','Ação típica da prevenção terciária, para reduzir sequelas']]},
      {id:'m-pol8',nome:'Saúde digital, qualidade e humanização',desc:'Telessaúde, segurança do paciente, humanização e público-privado.',nota:'Base: roteiro da Semana 8 (Política de Saúde). Confira a legislação de telessaúde e a Política Nacional de Humanização na fonte.',pares:[['Telessaúde','Uso de tecnologias de informação e comunicação para ações de saúde à distância'],['Teleconsulta','Consulta realizada à distância, mediada por tecnologia'],['RNDS','Rede Nacional de Dados em Saúde, para troca de informações entre serviços'],['Segurança do paciente','Reduzir ao mínimo aceitável o risco de dano desnecessário durante o cuidado'],['Evento adverso','Incidente que resulta em dano ao paciente'],['Núcleo de Segurança','Instância do serviço que promove e acompanha as ações de segurança do paciente'],['Humanização','Política do SUS que valoriza usuários, trabalhadores e gestores'],['Acolhimento','Escuta qualificada e responsabilização pela necessidade de quem procura o serviço'],['Clínica ampliada','Cuidado que considera a pessoa, o contexto e a equipe, e não só a doença'],['Saúde suplementar','Setor privado de planos e seguros de saúde, regulado pela ANS'],['Participação complementar','Serviços privados integram o SUS por contrato ou convênio, com preferência aos filantrópicos']]},
      {id:'m-pol9',nome:'Ética, bioética e justiça distributiva',desc:'Princípios da bioética e teorias de justiça na saúde.',nota:'Base: roteiro da Semana 9 (Política de Saúde). Confira em Beauchamp e Childress e em um texto de bioética e justiça sanitária.',pares:[['Bioética','Reflexão ética sobre a vida e o cuidado com a saúde'],['Autonomia','Respeito à decisão da pessoa sobre o próprio cuidado'],['Beneficência','Agir em favor do bem do paciente'],['Não maleficência','Evitar causar dano ao paciente'],['Justiça','Distribuir benefícios e ônus de modo justo'],['Justiça distributiva','Distribuição justa dos recursos e dos serviços de saúde entre as pessoas'],['Utilitarismo','Prioriza a ação que traz o maior benefício para o maior número de pessoas'],['Rawls','Justiça como equidade: a desigualdade só se justifica se beneficiar os menos favorecidos'],['Libertarismo','Defende a liberdade individual e o mercado, com pouca intervenção do Estado'],['Igualitarismo','Defende acesso igual para todos, independentemente da condição'],['Judicialização','Busca de medicamentos e serviços por meio de ações na Justiça'],['Reserva do possível','Argumento de que o Estado só atende o que os recursos permitem']]},
      {id:'m-psicoter',nome:'Psicoterapia e ludoterapia',desc:'Modalidades, enquadre e autores sugeridos no guia.',nota:'Fonte: Do guia, autores sugeridos por abordagem. Confira o conceito na obra de cada autor.',pares:[['Psicoterapia individual','Atendimento de uma pessoa por vez'],['Psicoterapia de grupo','O processo grupal é o recurso terapêutico'],['Atendimento familiar','A família é a unidade atendida'],['Ludoterapia','Usa o brincar como forma de expressão da criança'],['Enquadre','Condições do atendimento: horário, duração, honorários e sigilo'],['Vínculo','Relação de confiança entre terapeuta e paciente'],['Yalom e Leszcz','Psicoterapia de grupo: teoria e prática'],['Zimerman','Fundamentos básicos das grupoterapias'],['Axline','Ludoterapia: a dinâmica interior da criança']]},
      {id:'m-diag',nome:'Psicodiagnóstico e avaliação',desc:'Etapas, instrumentos e normas da avaliação psicológica.',nota:'Fonte: edital e guia. Confira a Resolução CFP 31/2022 e o SATEPSI.',pares:[['Psicodiagnóstico','Processo que integra entrevistas, observação e testes'],['Entrevista','Coleta da queixa e da história, base do processo'],['Observação lúdica','Observação do brincar, muito usada com crianças'],['Teste projetivo','Material pouco estruturado, interpretado pelas respostas da pessoa'],['Teste psicomotor','Avalia habilidades motoras e coordenação'],['Teste de inteligência','Avalia o nível intelectual'],['SATEPSI','Sistema do CFP que informa se um teste está aprovado para uso profissional'],['Devolutiva','Retorno dos resultados à pessoa avaliada ou ao responsável'],['Validade','O teste mede aquilo a que se propõe'],['Precisão','Consistência dos resultados do teste em medidas repetidas']]},
      {id:'m-port',nome:'Português: texto e gramática',desc:'Conceitos de interpretação, semântica e gramática do edital.',nota:'Base: temas de Português do roteiro. Confira numa gramática de referência.',pares:[['Sinônimo','Palavra de sentido semelhante'],['Antônimo','Palavra de sentido oposto'],['Sentido figurado','Uso da palavra fora do seu significado literal'],['Pressuposto','Informação implícita que o enunciado assume como verdadeira'],['Subentendido','Ideia que o leitor infere, sem que esteja dita'],['Concordância verbal','Ajuste do verbo ao sujeito, em número e pessoa'],['Regência verbal','Relação do verbo com o seu complemento, com ou sem preposição'],['Colocação pronominal','Posição do pronome oblíquo átono: próclise, ênclise ou mesóclise'],['Crase','Fusão da preposição a com o artigo a ou com certos pronomes']]},
      {id:'m-ptexto',nome:'Interpretação e sentido',desc:'Sentido das palavras e leitura do texto.',nota:'Base: temas de Português das semanas 1 e 2. Confira numa gramática de referência.',pares:[['Denotação','Sentido literal, o de dicionário'],['Conotação','Sentido figurado, que depende do contexto'],['Polissemia','Presença de vários sentidos numa mesma palavra'],['Homonímia','Palavras de mesma forma e sentidos sem relação entre si'],['Paronímia','Palavras de forma parecida e sentidos diferentes'],['Ambiguidade','Trecho que admite mais de uma interpretação'],['Tese','Ideia central que o autor defende'],['Argumento','Razão apresentada para sustentar a ideia central'],['Ironia','Dizer o contrário do que se pensa, com intenção crítica'],['Metáfora','Comparação implícita, sem conectivo comparativo']]},
      {id:'m-ppont',nome:'Pontuação',desc:'Para que serve cada sinal.',nota:'Base: temas de Português das semana 3. Confira numa gramática de referência.',pares:[['Vírgula','Separa itens de uma enumeração e isola o aposto'],['Ponto e vírgula','Pausa intermediária, usada para separar itens longos de uma lista'],['Dois-pontos','Introduzem enumeração, explicação ou citação'],['Travessão','Marca a fala em diálogos ou isola uma explicação'],['Aspas','Marcam citação, estrangeirismo ou ironia'],['Parênteses','Isolam uma informação acessória'],['Reticências','Indicam interrupção ou suspensão do pensamento'],['Aposto','Termo que explica outro e vem separado por vírgulas'],['Vocativo','Termo que chama o interlocutor e vem separado por vírgulas']]},
      {id:'m-pclasses',nome:'Classes de palavras',desc:'Função de cada classe gramatical.',nota:'Base: temas de Português das semanas 4 e 5. Confira numa gramática de referência.',pares:[['Substantivo','Nomeia seres, lugares, sentimentos e ideias'],['Adjetivo','Caracteriza o substantivo'],['Numeral','Indica quantidade ou posição em uma série'],['Artigo','Determina o substantivo de forma definida ou indefinida'],['Pronome','Substitui o substantivo ou o acompanha'],['Verbo','Indica ação, estado ou fenômeno e se flexiona em tempo e modo'],['Advérbio','Indica circunstância (lugar, tempo, modo) e modifica verbo, adjetivo ou palavra da mesma classe'],['Preposição','Palavra invariável que liga termos e estabelece relação entre eles'],['Conjunção','Palavra invariável que liga orações ou termos de mesma função']]},
      {id:'m-pconc',nome:'Concordância',desc:'Regras de concordância verbal e nominal.',nota:'Base: temas de Português das semana 6. Confira numa gramática de referência.',pares:[['Sujeito composto','Em regra, leva o verbo ao plural'],['Haver (existir)','No sentido de existir, o verbo fica sempre no singular'],['Fazer (tempo)','Indicando tempo decorrido, o verbo fica no singular'],['Concordância nominal','Artigo, adjetivo, pronome e numeral ajustam-se ao substantivo'],['Pronome de tratamento','Leva o verbo para a terceira pessoa'],['Se apassivador','O verbo concorda com o sujeito, que é o paciente da ação'],['Índice de indeterminação','Com verbo sem objeto direto, deixa o verbo no singular'],['Obrigado','Concorda com o gênero de quem agradece'],['Meio (advérbio)','Invariável: não flexiona em gênero nem em número']]},
      {id:'m-preg',nome:'Regência verbal',desc:'Qual preposição cada verbo pede.',nota:'Base: temas de Português das semana 7. Confira numa gramática de referência.',pares:[['Assistir (ver)','Pede a preposição a: o complemento é o que se vê'],['Aspirar (desejar)','Pede a preposição a: o complemento é o objetivo'],['Aspirar (respirar)','Não pede preposição: o complemento é o ar ou o cheiro'],['Preferir','Pede a preposição a para o termo preterido'],['Chegar','Pede a preposição a para o destino'],['Implicar (acarretar)','Não pede preposição: é transitivo direto'],['Informar','Aceita duas construções: o fato a alguém, ou alguém do fato'],['Obedecer','Pede a preposição a: o complemento é a ordem ou quem manda']]},
      {id:'m-pcrase',nome:'Crase e colocação pronominal',desc:'Quando há crase e onde fica o pronome.',nota:'Base: temas de Português das semana 8. Confira numa gramática de referência.',pares:[['Crase','Fusão da preposição a com o artigo a'],['Antes de verbo','Não ocorre crase'],['Antes de masculino','Em regra, não ocorre crase'],['Horas','Ocorre crase quando a hora é determinada'],['Pronome pessoal','Não ocorre crase antes dele'],['Próclise','Pronome antes do verbo'],['Ênclise','Pronome depois do verbo'],['Mesóclise','Pronome no meio do verbo, usada no futuro'],['Palavra negativa','Atrai o pronome para antes do verbo'],['Início de frase','Não se começa com pronome oblíquo átono']]}
    ],
    tri:[
      {id:'t-raps',nome:'Componentes da RAPS',desc:'Em que componente fica cada ponto de atenção.',nota:'Fonte: Portaria 3.088/2011, hoje na Consolidação GM/MS 3/2017.',
        bins:()=>[{id:'ab',t:'Atenção básica'},{id:'es',t:'Especializada'},{id:'rt',t:'Residencial transitório'},{id:'de',t:'Desinstitucionalização'}],
        itens:()=>[['Unidade Básica de Saúde','ab'],['Consultório na Rua','ab'],['Centro de Convivência','ab'],['CAPS I','es'],['CAPS III','es'],['CAPS AD','es'],['CAPS infantojuvenil','es'],['Unidade de Acolhimento adulto','rt'],['Unidade de Acolhimento infantojuvenil','rt'],['Comunidade terapêutica','rt'],['Serviço Residencial Terapêutico','de'],['Programa de Volta para Casa','de']].map(x=>({t:x[0],b:x[1]}))},
      {id:'t-interna',nome:'Tipos de internação',desc:'Voluntária, involuntária ou compulsória.',nota:'Fonte: Lei 10.216/2001, arts. 6º a 9º.',
        bins:()=>[{id:'v',t:'Voluntária'},{id:'i',t:'Involuntária'},{id:'c',t:'Compulsória'}],
        itens:()=>[['Com o consentimento do usuário','v'],['Paciente assina que optou pelo tratamento','v'],['Alta a pedido escrito do próprio paciente','v'],['Sem consentimento, a pedido de terceiro','i'],['Comunicação ao Ministério Público em 72 horas','i'],['Término por pedido escrito do familiar ou responsável','i'],['Determinada pela Justiça','c'],['Juiz considera a segurança do estabelecimento','c']].map(x=>({t:x[0],b:x[1]}))},
      {id:'t-eca',nome:'Medidas do ECA',desc:'Protetiva ou socioeducativa.',nota:'Fonte: ECA, arts. 101 e 112.',
        bins:()=>[{id:'p',t:'Protetiva (art. 101)'},{id:'s',t:'Socioeducativa (art. 112)'}],
        itens:()=>[['Encaminhamento aos pais com termo de responsabilidade','p'],['Orientação e apoio temporários','p'],['Matrícula e frequência obrigatórias','p'],['Acolhimento institucional','p'],['Colocação em família substituta','p'],['Advertência','s'],['Obrigação de reparar o dano','s'],['Prestação de serviços à comunidade','s'],['Liberdade assistida','s'],['Semiliberdade','s'],['Internação','s']].map(x=>({t:x[0],b:x[1]}))},
      {id:'t-testes',nome:'Tipos de teste psicológico',desc:'Projetivo, de inteligência ou psicomotor.',nota:'Confira a classificação de cada instrumento no SATEPSI.',
        bins:()=>[{id:'pj',t:'Projetivo'},{id:'in',t:'Nível intelectual'},{id:'pm',t:'Psicomotor'}],
        itens:()=>[['Rorschach','pj'],['TAT','pj'],['HTP (Casa-Árvore-Pessoa)','pj'],['Pirâmides Coloridas de Pfister','pj'],['WISC','in'],['WAIS','in'],['Matrizes Progressivas de Raven','in'],['Bateria Psicomotora de Fonseca','pm'],['Escala de Desenvolvimento Motor','pm'],['Teste de Oseretsky','pm']].map(x=>({t:x[0],b:x[1]}))},
      {id:'t-metodos',nome:'Métodos de pesquisa',desc:'Experimental ou não experimental?',nota:'Confira em Cozby, Métodos de pesquisa em ciências do comportamento.',
        bins:()=>[{id:'ex',t:'Experimental'},{id:'ne',t:'Não experimental'}],
        itens:()=>[['Experimento de laboratório','ex'],['Grupos com randomização e grupo controle','ex'],['Manipulação da variável independente','ex'],['Estudo de caso','ne'],['Levantamento por questionário','ne'],['Observação naturalística','ne'],['Estudo correlacional','ne'],['Análise de prontuários','ne']].map(x=>({t:x[0],b:x[1]}))},
      {id:'t-sentido',nome:'Sentido próprio ou figurado',desc:'Em cada frase, a palavra está no sentido próprio ou no figurado?',nota:'Confira numa gramática de referência.',
        bins:()=>[{id:'pr',t:'Sentido próprio'},{id:'fi',t:'Sentido figurado'}],
        itens:()=>[['Ele tem um coração de pedra','fi'],['A pedra caiu no rio','pr'],['Estou morrendo de fome','fi'],['O paciente morreu na UTI','pr'],['Chovia canivetes','fi'],['Choveu forte ontem','pr'],['Ela é uma raposa nos negócios','fi'],['A raposa foi vista na mata','pr']].map(x=>({t:x[0],b:x[1]}))}
    ]
  },
  g:null, prev:null, _to:null, _iv:null, _iv2:null, ac:null,
  COR:['#8C7BFF','#5BE3F0','#FFC857','#FF9BD2'], LIME:'#D4F25A', CORAL:'#FF6B6B',
  IC:{
    heart:'<path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.4 3 5 6.300 5c2 0 3.500 1.100 5.700 3.400C14.200 6.100 15.700 5 17.700 5 21 5 22.800 8.400 21.500 11.800 19.500 16.400 12 21 12 21z"/>',
    flame:'<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.500 2-4.500.2 1.500 1 2.500 2 2.500C10.500 8.500 10.500 5 12 2z"/>',
    star:'<path d="M12 2.500l2.900 6.200 6.800.8-5 4.700 1.300 6.700L12 17.500 6 20.900l1.300-6.700-5-4.700 6.800-.8z"/>',
    play:'<path d="M8 5.500v13l11-6.500z"/>', check:'<path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  svg(n,cls){ return '<svg class="jg-i '+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">'+Jg.IC[n]+'</svg>'; },
  achar(tipo,id){ return Jg.lista(tipo).find(x=>x.id===id); },
  shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const t=a[i]; a[i]=a[j]; a[j]=t; } return a; },
  est(){ const d=Store.data, j=d.jogos=(d.jogos&&typeof d.jogos==='object'&&!Array.isArray(d.jogos))?d.jogos:{};
    if(typeof j.xp!=='number') j.xp=0; if(typeof j.n!=='number') j.n=0;
    if(!j.dias||typeof j.dias!=='object') j.dias={}; if(!j.rec||typeof j.rec!=='object') j.rec={}; return j; },
  nivel(){ const xp=Jg.est().xp; return {n:Math.floor(xp/200)+1, r:xp%200}; },
  seq(){ const dias=Jg.est().dias, t=D.today(), d=new Date(t.getFullYear(),t.getMonth(),t.getDate()); if(!dias[D.iso(d)]) d.setDate(d.getDate()-1);
    let n=0; while(dias[D.iso(d)]&&n<1000){ n++; d.setDate(d.getDate()-1); } return n; },
  grava(id,valor,menor,xp){ const j=Jg.est(), h=D.iso(D.today()); j.xp+=xp; j.n++; j.dias[h]=(j.dias[h]||0)+1;
    const r=j.rec[id]; const novo=!r||(menor?valor<r.v:valor>r.v); if(novo) j.rec[id]={v:valor,menor:!!menor}; Store.save(); return novo&&!!r; },
  recTxt(tipo,id){ if(tipo==='duelo') return Jg.dueTxt(id); const r=Jg.est().rec[id]; if(!r) return 'Ainda sem partidas'; return 'Melhor: '+(tipo==='tri'||tipo==='ter'||tipo==='for'||tipo==='des'||tipo==='qso'?D.plural(r.v,'acerto','acertos'):D.plural(r.v,'erro','erros')); },

  /* mancha de tinta: metade esquerda sorteada e espelhada */
  mancha(seed,fill,op,at){ let s=(seed*7919+13)%233280||1; const r=()=>{ s=(s*9301+49297)%233280; return s/233280; }, n=7, pts=[];
    for(let i=0;i<n;i++) pts.push([50-(5+r()*40), 8+i*(84/(n-1))+(r()-.5)*7]);
    let d='M50 '+(pts[0][1]-5).toFixed(1)+' L'+pts[0][0].toFixed(1)+' '+pts[0][1].toFixed(1);
    for(let i=1;i<n;i++) d+=' Q'+pts[i-1][0].toFixed(1)+' '+pts[i-1][1].toFixed(1)+' '+((pts[i-1][0]+pts[i][0])/2).toFixed(1)+' '+((pts[i-1][1]+pts[i][1])/2).toFixed(1);
    d+=' L'+pts[n-1][0].toFixed(1)+' '+pts[n-1][1].toFixed(1)+' L50 '+(pts[n-1][1]+5).toFixed(1)+'Z';
    let sp=''; for(let i=0;i<3;i++){ const cx=(6+r()*16).toFixed(1), cy=(10+r()*80).toFixed(1), rr=(1.5+r()*3).toFixed(1); sp+='<circle cx="'+cx+'" cy="'+cy+'" r="'+rr+'"/><circle cx="'+(100-cx).toFixed(1)+'" cy="'+cy+'" r="'+rr+'"/>'; }
    return '<svg viewBox="0 0 100 100" aria-hidden="true" '+(at||'')+'><g fill="'+fill+'" opacity="'+op+'"><path d="'+d+'"/><path d="'+d+'" transform="translate(100 0) scale(-1 1)"/>'+sp+'</g></svg>'; },
  som(t){ if(Store.data.config.sons===false) return; try{ if(!Jg.ac){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; Jg.ac=new AC(); } const a=Jg.ac; if(a.resume) a.resume();
      const sq={ok:[[660,0],[990,.09]],no:[[196,0],[147,.1]],fim:[[523,0],[659,.1],[784,.2],[1047,.3]],tick:[[440,0]],vai:[[880,0]]}[t]||[];
      sq.forEach(([f,d])=>{ const o=a.createOscillator(), g=a.createGain(), st=a.currentTime+d; o.type=t==='no'?'sawtooth':'sine'; o.frequency.value=f;
        g.gain.setValueAtTime(.0001,st); g.gain.exponentialRampToValueAtTime(.07,st+.01); g.gain.exponentialRampToValueAtTime(.0001,st+.2); o.connect(g); g.connect(a.destination); o.start(st); o.stop(st+.22); }); }catch(e){} },
  burst(el,n){ const o=document.getElementById('jogo'); if(!o||!el) return; const r=el.getBoundingClientRect(), cs=[Jg.LIME,'#8C7BFF','#5BE3F0','#FFC857','#FFFFFF'];
    for(let i=0;i<(n||14);i++){ const s=document.createElement('i'), a=Math.random()*6.283, d=45+Math.random()*80; s.className='jg-p';
      s.style.cssText='left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px;--dx:'+Math.round(Math.cos(a)*d)+'px;--dy:'+Math.round(Math.sin(a)*d)+'px;background:'+cs[i%cs.length]+';animation-delay:'+Math.round(Math.random()*70)+'ms';
      o.appendChild(s); setTimeout(()=>s.remove(),950); } },

  /* ---------- entrada (dentro das abas) ---------- */
  artMem(){ return '<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><g transform="rotate(-11 112 78)"><rect x="70" y="22" width="84" height="110" rx="14" fill="#5F46E7" stroke="rgba(255,255,255,.35)" stroke-width="2"/>'+Jg.mancha(5,'#fff',.92,'x="82" y="48" width="60" height="60"')+'</g>'+
      '<g><rect x="118" y="12" width="84" height="110" rx="14" fill="#fff"/><rect x="132" y="34" width="46" height="8" rx="4" fill="#140D3F"/><rect x="132" y="52" width="56" height="6" rx="3" fill="#C9C2F5"/><rect x="132" y="66" width="40" height="6" rx="3" fill="#C9C2F5"/></g>'+
      '<g transform="rotate(11 208 80)"><rect x="168" y="26" width="84" height="110" rx="14" fill="#D4F25A"/><path d="M194 80l11 11 22-24" fill="none" stroke="#140D3F" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g></svg>'; },
  artTri(){ const t=(x,y,w,c)=>'<rect x="'+x+'" y="'+(y-34)+'" width="3" height="30" rx="1.500" fill="'+c+'" opacity=".35"/><rect x="'+(x+w-3)+'" y="'+(y-34)+'" width="3" height="30" rx="1.500" fill="'+c+'" opacity=".35"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="26" rx="9" fill="#fff"/><rect x="'+(x+10)+'" y="'+(y+9)+'" width="'+(w-28)+'" height="7" rx="3.500" fill="#140D3F"/>';
    return '<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice">'+t(40,44,78,'#8C7BFF')+t(138,70,84,'#5BE3F0')+t(236,38,64,'#FFC857')+
      '<path d="M18 150v-26a10 10 0 0 1 10-10h74a10 10 0 0 1 10 10v26z" fill="#8C7BFF"/><path d="M118 150v-26a10 10 0 0 1 10-10h74a10 10 0 0 1 10 10v26z" fill="#5BE3F0"/><path d="M218 150v-26a10 10 0 0 1 10-10h74a10 10 0 0 1 10 10v26z" fill="#FFC857"/></svg>'; },
  hero(){ const nv=Jg.nivel(), sq=Jg.seq(), C=2*Math.PI*44, falta=200-nv.r;
    return '<section class="jh"><div class="jh-art" aria-hidden="true">'+Jg.mancha(11,'#fff',.1)+'</div><div class="jh-ring" role="img" aria-label="Nível '+nv.n+', '+nv.r+' de 200 XP"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="b"/><circle cx="50" cy="50" r="44" class="f" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-nv.r/200)).toFixed(1)+'"/></svg><b>'+nv.n+'</b></div>'+
      '<div class="jh-t"><h2>Nível '+nv.n+'</h2><p>Faltam '+falta+' XP para o nível '+(nv.n+1)+'.</p></div>'+
      '<div class="jh-s">'+Jg.svg('flame','jh-fl'+(sq?' on':''))+'<div><b>'+sq+'</b><span>'+(sq===1?'dia seguido':'dias seguidos')+'</span></div></div></section>'; },
  tile(tipo){ const mem=tipo==='mem';
    return '<section class="jt jt-'+tipo+'"><div class="jt-art" aria-hidden="true">'+(mem?Jg.artMem():Jg.artTri())+'</div><div class="jt-b"><h3>'+(mem?'Memória':'Triagem')+'</h3>'+
      '<p>'+(mem?'Vire as cartas e junte cada termo à sua definição. Menos erros, mais XP.':'Os termos caem e você os joga na caixa certa. A cada acerto, mais rápido.')+'</p><ul>'+
      Jg.SETS[tipo].map(s=>'<li><button type="button" class="jp" data-jg="abrir:'+tipo+':'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt(tipo,s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul></div></section>'; },

  /* ---------- sobreposição do jogo ---------- */
  abre(titulo,sub){ Jg.fecha(true); Jg.prev=document.activeElement; const o=document.createElement('div'); o.id='jogo'; o.className='jg'; o.setAttribute('role','dialog'); o.setAttribute('aria-modal','true'); o.setAttribute('aria-label',titulo+': '+sub);
    o.innerHTML='<div class="jg-h"><div class="jg-ht"><h2>'+UI.esc(titulo)+'</h2><span>'+UI.esc(sub)+'</span></div><span class="jg-xp" id="jg-xp"></span><button type="button" class="jg-p" id="jg-pb" data-jg="pausa" aria-label="Pausar o jogo">'+Jg.svg('pause')+'Pausar</button><button type="button" class="jg-x" data-jg="x">Sair</button></div><div class="jg-b" id="jg-b"></div>';
    document.body.appendChild(o); document.body.style.overflow='hidden'; Jg.xpTxt(); },
  xpTxt(){ const e=document.getElementById('jg-xp'); if(e) e.textContent=Jg.est().xp+' XP'; },
  tela(html,fixo){ const b=document.getElementById('jg-b'); if(!b) return; b.className='jg-b'+(fixo?' jg-fix':''); b.innerHTML=html; b.scrollTop=0; const f=b.querySelector('[data-foco]'); if(f) f.focus(); },
  fecha(silencio){ const g=Jg.g; if(g&&g.raf) cancelAnimationFrame(g.raf); clearTimeout(Jg._to); clearInterval(Jg._iv); clearInterval(Jg._iv2); Jg.g=null; const o=document.getElementById('jogo'); if(o) o.remove(); document.body.style.overflow='';
    if(!silencio){ if(Jg.prev&&Jg.prev.focus&&document.contains(Jg.prev)) Jg.prev.focus(); if(S.tab==='jogos') App.render(true); } },
  act(a){ const p=a.split(':'), c=p[0];
    if(c==='abrir'){ const s=Jg.achar(p[1],p[2]); if(!s) return; Jg.som('tick'); Jg.abre(Jg.NOME[p[1]],s.nome); Jg.INI(p[1],s); }
    else if(c==='ini'){ const s=Jg.achar(p[1],p[2]); if(!s) return; Jg.abre(Jg.NOME[p[1]],s.nome); Jg.INI(p[1],s); }
    else if(c==='x') Jg.fecha(); else if(c==='pausa') Jg.pausa(); else if(c==='retoma') Jg.retoma();
    else if(c==='c') Jg.memVira(+p[1]);
    else if(c==='mc') Jg.memSegue();
    else if(c==='b') Jg.triEscolhe(+p[1]);
    else if(c==='o') Jg.ordToca(+p[1]); else if(c==='conf') Jg.ordConfere(); else if(c==='nota') Jg.ordNota(); else if(c==='t') Jg.terResp(+p[1]); else if(c==='cartao') Jg.terCartoes(); else if(c==='tcont') Jg.terSegue();
    else if(c==='p') Jg.quaPick(+p[1]); else if(c==='s') Jg.quaSlot(+p[1]); else if(c==='qc') Jg.quaConfere(); else if(c==='qf') Jg.quaCartoes(); else if(c==='irq') App.go('ferramentas','quadros'); else if(c==='l') Jg.forTecla(p[1]); else if(c==='ff') Jg.forCartoes(); else if(c==='dsort') Jg.dueSorteio(); else if(c==='kc') Jg.cacCel(+p[1]); else if(c==='kd') Jg.cacDica(); else if(c==='cc') Jg.cacCartoes(); else if(c==='d') Jg.desResp(+p[1]); else if(c==='qso') Jg.qsoResp(+p[1]); else if(c==='qsm') Jg.qsoMais(); else if(c==='qsc') Jg.qsoSegue(); else if(c==='fav') Jg.favTroca(p[1],p[2]); },
  /* tela final comum: estrelas, XP animado, barra de nível, o que rever */
  fimTela(o){ try{ const j=Jg.est(), k=String(o.de).split(':')[1]; j.est=j.est||{}; if(k&&(j.est[k]||0)<o.est){ j.est[k]=o.est; Store.save(); } }catch(e){} const nvD=Jg.nivel(), A=o.antes, mesmo=A.n===nvD.n; Jg.som('fim');
    Jg.tela('<div class="jg-fim"><div class="jg-est" role="img" aria-label="'+o.est+' de 3 estrelas">'+[1,2,3].map(n=>'<span class="'+(n<=o.est?'on':'')+'" style="--d:'+(n*240)+'ms">'+Jg.svg('star')+'</span>').join('')+'</div>'+
      '<h3 class="jg-ft">'+UI.esc(o.titulo)+'</h3>'+(o.rec?'<span class="jg-rec">Novo recorde</span>':'')+
      '<div class="jg-xpn"><span>+</span><b id="jg-xn">0</b><span>XP</span></div>'+
      '<div class="jg-lv"><div class="jg-lvh"><span>Nível '+nvD.n+'</span><span>'+nvD.r+' de 200 XP</span></div><div class="jg-barra"><i id="jg-lb" style="width:'+(mesmo?A.r/2:0)+'%"></i></div>'+(mesmo?'':'<p class="jg-up">Você subiu para o nível '+nvD.n+'.</p>')+'</div>'+
      '<ul class="jg-sts">'+o.stats.map(x=>'<li><b>'+x[1]+'</b><span>'+x[0]+'</span></li>').join('')+'</ul>'+
      (o.rever?'<h4 class="jg-rt">'+UI.esc(o.reverT)+'</h4><ul class="jg-rv">'+o.rever+'</ul>':'')+
      '<p class="jg-nota">'+UI.esc(o.nota)+'</p><div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="ini:'+o.de+'">Jogar de novo</button>'+(o.extra||'')+'<button type="button" class="jg-btn g" data-jg="x">Voltar aos jogos</button></div></div>');
    Jg.xpTxt(); setTimeout(()=>{ const b=document.getElementById('jg-lb'); if(b) b.style.width=(nvD.r/2)+'%'; },80);
    let v=0; const el=document.getElementById('jg-xn'); clearInterval(Jg._iv2); Jg._iv2=setInterval(()=>{ v=Math.min(o.xp,v+Math.max(1,Math.round(o.xp/22))); if(el) el.textContent=v; if(v>=o.xp) clearInterval(Jg._iv2); },35);
    const es=document.querySelector('.jg-est'); if(es) Jg.burst(es,18); },
  /* ---------- MEMÓRIA ---------- */
  memIni(s){ const pares=Jg.rod(s.id,s.pares,6,p=>p[0]), cartas=[];
    pares.forEach((p,i)=>{ cartas.push({k:i,t:p[0],def:false}); cartas.push({k:i,t:p[1],def:true}); }); Jg.shuffle(cartas);
    Jg.g={tipo:'mem',s:s,pares:pares,cartas:cartas,aberta:[],feitas:0,tent:0,trava:false,vistas:new Set(),err:new Set(),ne:0,t0:Date.now(),cb:0,mcb:0,antes:Jg.nivel()};
    Jg.tela('<div class="jg-hud"><div class="jg-pp" id="jg-pp" aria-hidden="true">'+pares.map(()=>'<i></i>').join('')+'</div><span class="jg-cb" id="jg-cb" hidden></span><span class="jg-chip" id="jg-t">0 tentativas</span><span class="jg-chip" id="jg-tm">0:00</span></div>'+
      '<p class="jg-dica" id="jg-m" role="status" aria-live="polite">Vire um termo e uma definição e ache os pares.</p>'+
      '<div class="jg-grid jg-mm">'+cartas.map((c,i)=>'<button type="button" class="jg-c'+(c.def?' d':'')+'" id="jg-c'+i+'" data-jg="c:'+i+'" aria-label="Carta fechada '+(i+1)+'"><span class="jg-ci"><span class="jg-f" aria-hidden="true">'+Jg.mancha(i*37+Math.floor(Math.random()*999),'#fff',.9)+'<small>'+(c.def?'Definição':'Termo')+'</small></span><span class="jg-v'+(c.t.length>46?' lg':'')+'" aria-hidden="true">'+UI.esc(c.t)+'</span></span></button>').join('')+'</div>');
    Jg.memObs();
    clearInterval(Jg._iv); Jg._iv=setInterval(()=>{ const g=Jg.g, e=document.getElementById('jg-tm'); if(!g||g.tipo!=='mem'||!e) return; const s=Math.floor((Date.now()-g.t0)/1000); e.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); },1000); },
  /* a grade ocupa o espaço que sobra da tela; o texto longo diminui até caber */
  memObs(){ if(Jg._ro) Jg._ro.disconnect(); Jg._ro=null; requestAnimationFrame(Jg.memAjusta);
    const b=document.getElementById('jg-b'); if(!b||!window.ResizeObserver) return; Jg._ro=new ResizeObserver(()=>requestAnimationFrame(Jg.memAjusta));
    setTimeout(()=>{ if(!Jg._ro) return; Jg._ro.observe(b); [...b.children].forEach(e=>{ if(!e.classList.contains('jg-mm')) Jg._ro.observe(e); }); },60); },
  memAjusta(){ const b=document.getElementById('jg-b'), e=b&&b.querySelector('.jg-mm'); if(!e) return;
    const W=e.clientWidth, br=b.getBoundingClientRect(), cols=(innerHeight<500&&innerWidth>innerHeight)?6:W>=600?4:3, lin=Math.ceil(e.children.length/cols), gap=cols===4?12:8;
    const H=br.bottom-e.getBoundingClientRect().top-b.scrollTop-parseFloat(getComputedStyle(b).paddingBottom), cw=(W-gap*(cols-1))/cols, ch=Math.max(72,Math.min(cw*1.3,Math.floor((H-gap*(lin-1))/lin)));
    e.style.gap=gap+'px'; e.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))'; e.style.gridTemplateRows='repeat('+lin+','+ch+'px)';
    e.querySelectorAll('.jg-v').forEach(v=>{ v.style.fontSize=''; let f=parseFloat(getComputedStyle(v).fontSize); while(f>10&&(v.scrollHeight>v.clientHeight||v.scrollWidth>v.clientWidth)){ f-=.5; v.style.fontSize=f+'px'; } }); },
  memPinta(i){ const g=Jg.g, c=g.cartas[i], e=document.getElementById('jg-c'+i); if(!e) return; const ab=g.aberta.includes(i)||c.feita;
    e.classList.toggle('on',ab&&!c.feita); e.classList.toggle('ok',!!c.feita); if(c.n) e.querySelector('.jg-v').dataset.n=c.n; e.setAttribute('aria-label',ab?(c.feita?'Par feito: ':'Carta aberta: ')+c.t:'Carta fechada '+(i+1)); },
  memVira(i){ const g=Jg.g; if(!g||g.tipo!=='mem'||g.trava) return; const c=g.cartas[i]; if(!c||c.feita||g.aberta.includes(i)) return;
    if(g.aberta.length===1&&g.cartas[g.aberta[0]].def===c.def){ const d=document.getElementById('jg-m'); d.className='jg-dica'; d.textContent='Agora vire uma carta de '+(c.def?'termo':'definição')+'.'; return; }
    g.aberta.push(i); Jg.memPinta(i); Jg.som('tick'); if(g.aberta.length<2) return;
    g.tent++; document.getElementById('jg-t').textContent=D.plural(g.tent,'tentativa','tentativas'); const ia=g.aberta[0], ib=g.aberta[1], a=g.cartas[ia], b=g.cartas[ib], m=document.getElementById('jg-m');
    if(a.k===b.k){ a.feita=b.feita=true; g.feitas++; a.n=b.n=g.feitas; g.cb++; g.mcb=Math.max(g.mcb,g.cb); g.aberta=[]; Jg.memPinta(ia); Jg.memPinta(ib);
      const pp=document.querySelectorAll('#jg-pp i'); if(pp[g.feitas-1]) pp[g.feitas-1].className='f';
      m.className='jg-dica ok'; m.innerHTML=Jg.svg('check','jg-ck')+'<span><b>'+UI.esc(g.pares[a.k][0])+'</b> = '+UI.esc(g.pares[a.k][1])+'</span>';
      const cb=document.getElementById('jg-cb'); if(g.cb>=2){ cb.hidden=false; cb.innerHTML=Jg.svg('flame')+'Combo x'+g.cb; cb.classList.remove('pop'); void cb.offsetWidth; cb.classList.add('pop'); }
      Jg.som('ok'); setTimeout(()=>{ Jg.burst(document.getElementById('jg-c'+ia),9); Jg.burst(document.getElementById('jg-c'+ib),9); },380);
      if(g.feitas===g.pares.length) Jg._to=Jg.to(Jg.memFim,1100); }
    else{ g.trava=true; g.cb=0; document.getElementById('jg-cb').hidden=true; m.className='jg-dica no'; Jg.som('no');
      /* só é erro quando a carta certa já tinha aparecido */
      const par=g.cartas.findIndex((x,j)=>j!==ia&&x.k===a.k), erro=g.vistas.has(par); if(erro){ g.ne++; g.err.add(a.k); Jg.memCartao(g,a.k); }
      g.vistas.add(ia); g.vistas.add(ib);
      m.innerHTML='<span>'+(erro?'Não é um par. O certo já tinha aparecido.':'Ainda não é um par.')+'</span><button type="button" class="jg-btn" data-jg="mc" id="jg-mc">Continuar</button>';
      [ia,ib].forEach(x=>{ const e=document.getElementById('jg-c'+x); if(e) e.classList.add('mal'); });
      const bt=document.getElementById('jg-mc'); if(bt) bt.focus({preventScroll:true}); } },
  memSegue(){ const g=Jg.g; if(!g||g.tipo!=='mem'||!g.trava||Jg.pz) return; const l=g.aberta; g.aberta=[]; g.trava=false;
    l.forEach(x=>{ Jg.memPinta(x); const e=document.getElementById('jg-c'+x); if(e) e.classList.remove('mal'); });
    const m=document.getElementById('jg-m'); m.className='jg-dica'; m.textContent='Vire um termo e uma definição.'; },
  memCartao(g,k){ const p=g.pares[k]; if(g.cartoes&&g.cartoes.has(k)) return; (g.cartoes=g.cartoes||new Set()).add(k);
    Jg.cartaoErro('jg_'+g.s.id+'_mem_'+p[0],p[0],p[1],g.s.a||''); Store.save(); },
  memFim(){ const g=Jg.g; if(!g) return; clearInterval(Jg._iv); const erros=g.ne, nfc=g.err.size, xp=20+Math.max(0,30-5*erros)+Math.min(10,g.mcb*2), seg=Math.round((Date.now()-g.t0)/1000), est=erros<=1?3:erros<=3?2:1;
    const rec=Jg.grava(g.s.id,erros,true,xp); Jg.g=null;
    Jg.fimTela({titulo:est===3?'Memória afiada':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'mem:'+g.s.id,nota:[nfc?D.plural(nfc,'par foi','pares foram')+' para os seus flashcards.':'',g.s.nota||''].filter(Boolean).join(' '),reverT:'Os pares desta rodada',
      stats:[['erros',erros],['tentativas',g.tent],['maior combo','x'+Math.max(1,g.mcb)],['tempo',Math.floor(seg/60)+':'+String(seg%60).padStart(2,'0')]],
      rever:g.pares.map((p,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(p[0])+'</b><span>'+UI.esc(p[1])+'</span></li>').join('')}); },

  /* ---------- TRIAGEM ---------- */
  triIni(s){ const bins=s.bins(), itens=Jg.rod(s.id,s.itens(),20,x=>x.t), cols=bins.length>3?(window.innerWidth>=600?bins.length:2):bins.length;
    Jg.g={tipo:'tri',s:s,bins:bins,fila:itens,i:0,vidas:3,ac:0,seq:0,mseq:0,err:[],dur:11000,p:0,pausa:true,last:null,raf:0,antes:Jg.nivel()};
    Jg.tela('<div class="jg-hud"><span class="jg-vd" id="jg-v" role="img"></span><span class="jg-cb" id="jg-cb" hidden></span><span class="jg-chip" id="jg-n"></span></div>'+
      '<p class="jg-dica" id="jg-m" role="status" aria-live="polite">Toque na caixa certa'+(bins.length>1&&matchMedia('(hover:hover) and (pointer:fine)').matches?' ou use as teclas 1 a '+bins.length:'')+'.</p>'+
      '<div class="jg-campo" id="jg-campo" style="--n:'+cols+'"><div class="jg-item" id="jg-it"></div><div class="jg-cd" id="jg-cd" aria-hidden="true"></div></div>'+
      '<div class="jg-bins" style="--n:'+cols+'">'+bins.map((b,k)=>'<button type="button" class="jg-bin" id="jg-bin'+k+'" data-jg="b:'+k+'" style="--c:'+Jg.COR[k%4]+'"><kbd aria-hidden="true">'+(k+1)+'</kbd><span>'+UI.esc(b.t)+'</span></button>').join('')+'</div>',true);
    Jg.triHud(); Jg.triItem(); Jg.contagem(['3','2','1','Vai'],0); },
  contagem(a,i){ const g=Jg.g, e=document.getElementById('jg-cd'); if(!g||g.tipo!=='tri'||!e) return;
    if(i>=a.length){ e.textContent=''; g.pausa=false; g.last=null; g.raf=requestAnimationFrame(Jg.triLoop); return; }
    e.textContent=a[i]; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); Jg.som(i<3?'tick':'vai'); Jg._to=Jg.to(()=>Jg.contagem(a,i+1),i<3?700:450); },
  triHud(){ const g=Jg.g; document.getElementById('jg-v').innerHTML=[0,1,2].map(k=>Jg.svg('heart',k<g.vidas?'':'x')).join(''); document.getElementById('jg-v').setAttribute('aria-label',D.plural(g.vidas,'vida','vidas'));
    document.getElementById('jg-n').textContent=g.i>=g.fila.length?'Termo '+(g.nb||g.fila.length)+' de '+(g.nb||g.fila.length):Jg.posTxt(g,'Termo');
    const cb=document.getElementById('jg-cb'); if(g.seq>=2){ cb.hidden=false; cb.innerHTML=Jg.svg('flame')+'Sequência x'+g.seq; cb.classList.remove('pop'); void cb.offsetWidth; cb.classList.add('pop'); } else cb.hidden=true; },
  triItem(){ const g=Jg.g, e=document.getElementById('jg-it'); e.textContent=g.fila[g.i].t; e.className='jg-item'; void e.offsetWidth; e.className='jg-item pop'; g.p=0; g.extra=Math.min(3500,Math.max(0,g.fila[g.i].t.length-15)*70); e.style.visibility=''; Jg.triMove(); },
  triMove(){ const g=Jg.g, c=document.getElementById('jg-campo'), e=document.getElementById('jg-it'); if(!c||!e) return; e.style.transform='translateY('+Math.round(g.p*Math.max(0,c.clientHeight-e.offsetHeight-6))+'px)'; e.classList.toggle('urg',g.p>.72); },
  triLoop(ts){ const g=Jg.g; if(!g||g.tipo!=='tri') return; if(Jg.pz){ g.last=null; g.raf=requestAnimationFrame(Jg.triLoop); return; } if(g.last==null) g.last=ts; const dt=Math.min(100,ts-g.last); g.last=ts;
    if(!g.pausa){ g.p+=dt/(g.dur+(g.extra||0)); if(g.p>=1){ Jg.triErra(-1); } else Jg.triMove(); } if(Jg.g===g) g.raf=requestAnimationFrame(Jg.triLoop); },
  triEscolhe(k){ const g=Jg.g; if(!g||g.tipo!=='tri'||g.pausa||Jg.pz||!g.bins[k]) return; const it=g.fila[g.i], bin=document.getElementById('jg-bin'+k);
    if(it.b===g.bins[k].id){ if(!it.re) g.ac++; g.seq++; g.mseq=Math.max(g.mseq,g.seq); g.dur=Math.max(4500,g.dur*0.95); const m=document.getElementById('jg-m'); m.className='jg-dica ok'; m.innerHTML=Jg.svg('check','jg-ck')+'<span>'+UI.esc(it.t)+' → <b>'+UI.esc(g.bins[k].t)+'</b></span>';
      Jg.som('ok'); Jg.burst(bin,12); bin.classList.remove('hit'); void bin.offsetWidth; bin.classList.add('hit'); g.pausa=true; document.getElementById('jg-it').style.visibility='hidden'; Jg.triHud(); Jg._to=Jg.to(()=>Jg.triSegue(g),900); }
    else Jg.triErra(k); },
  triErra(k){ const g=Jg.g, it=g.fila[g.i], certo=g.bins.findIndex(b=>b.id===it.b); g.pausa=true; g.vidas--; g.seq=0; if(!it.re) g.err.push(it); const vol=g.vidas>0&&Jg.retorna(g,it); Jg.triHud(); Jg.som('no');
    const m=document.getElementById('jg-m'); m.className='jg-dica no'; m.style.flexWrap='wrap'; m.innerHTML='<span style="flex:1 1 200px">'+(k<0?'Tempo esgotado. ':'Errou. ')+UI.esc(it.t)+' → <b>'+UI.esc(g.bins[certo].t)+'</b>'+(vol?' (volta daqui a pouco)':'')+'</span><button type="button" class="jg-x" id="jg-ok" style="margin-left:auto">Continuar</button>';
    const e=document.getElementById('jg-bin'+certo), st=document.getElementById('jg-campo'); if(e) e.classList.add('certo'); if(st){ st.classList.remove('sk'); void st.offsetWidth; st.classList.add('sk'); }
    document.getElementById('jg-it').style.visibility='hidden';
    const ok=document.getElementById('jg-ok'); ok.onclick=()=>{ if(Jg.g!==g||Jg.pz) return; ok.remove(); m.className='jg-dica'; m.textContent='Toque na caixa certa.'; if(e) e.classList.remove('certo'); if(g.vidas<=0){ return Jg.triFim(); } Jg.triSegue(g); }; ok.focus({preventScroll:true}); },
  triSegue(g){ if(Jg.g!==g) return; if(++g.i>=g.fila.length){ Jg.triHud(); return Jg.triFim(); } g.pausa=false; g.last=null; Jg.triHud(); Jg.triItem(); },
  triFim(){ const g=Jg.g; if(!g) return; cancelAnimationFrame(g.raf); const xp=g.ac*3+Math.min(10,g.mseq)+(g.vidas>0?10:0), pct=g.ac/(g.nb||g.fila.length), est=g.vidas>0&&pct>=.85?3:pct>=.6?2:1, rec=Jg.grava(g.s.id,g.ac,false,xp); Jg.g=null;
    const bins=g.s.bins();
    Jg.fimTela({titulo:g.vidas>0?(est===3?'Triagem perfeita':'Rodada completa'):'Fim das vidas',est:est,xp:xp,rec:rec,antes:g.antes,de:'tri:'+g.s.id,nota:g.s.nota,reverT:g.err.length?'Para rever':'',
      stats:[['acertos',g.ac],['erros',g.err.length],['maior sequência','x'+g.mseq]],
      rever:g.err.map(it=>{ const bi=bins.findIndex(b=>b.id===it.b); return '<li style="--c:'+Jg.COR[bi%4]+'"><b>'+UI.esc(it.t)+'</b><span>'+UI.esc(bins[bi].t)+'</span></li>'; }).join('')}); }
};
/* ===== ORDEM CERTA: toque em dois itens para trocá-los; o que está no lugar fica travado ===== */
Jg.NOME={mem:'Memória',tri:'Triagem',ord:'Ordem certa',ter:'Escolha certa',qua:'Quebra-cabeça',for:'Forca do edital',cac:'Caça-palavras',duelo:'Duelo'};
Jg.lista=function(t){ return t==='duelo'?Jg.dueSets():t==='cac'?Jg.cacSets():t==='ord'?Jg.ordSets():t==='ter'?Jg.terSets():t==='qua'?Jg.quaSets():t==='for'?Jg.forSets():Jg.SETS[t]; };
/* rodízio: sorteia primeiro o que apareceu menos vezes, para o conteúdo não se repetir antes da hora */
Jg.rod=function(id,itens,n,chave){ const j=Jg.est(); j.vis=j.vis||{}; const V=j.vis[id]=j.vis[id]||{};
  const L=Jg.shuffle(itens.slice()).sort((a,b)=>(V[chave(a)]||0)-(V[chave(b)]||0)).slice(0,n);
  L.forEach(x=>{ V[chave(x)]=(V[chave(x)]||0)+1; }); Store.save(); return Jg.shuffle(L); };
Jg.INI=function(t,s){ return ({mem:Jg.memIni,tri:Jg.triIni,ord:Jg.ordIni,ter:Jg.terIni,qua:Jg.quaIni,for:Jg.forIni,cac:Jg.cacIni,duelo:Jg.dueIni})[t](s); };
Jg.ORD=[
  {id:'o-socio',nome:'Medidas socioeducativas',desc:'Na ordem em que aparecem no art. 112 do ECA, da advertência à internação.',nota:'Fonte: ECA, art. 112, I a VI.',a:'esp-eca',itens:()=>['Advertência','Obrigação de reparar o dano','Prestação de serviços à comunidade','Liberdade assistida','Semiliberdade','Internação'].map((t,i)=>({t:t,d:'',rev:'Inciso '+['I','II','III','IV','V','VI'][i]}))},
  {id:'o-piaget',nome:'Estágios de Piaget',desc:'Do nascimento à adolescência.',nota:'Idades aproximadas.',a:'esp-desenvolvimento',itens:()=>[['Sensório-motor','0 a 2 anos'],['Pré-operatório','2 a 7 anos'],['Operatório concreto','7 a 11 anos'],['Operatório formal','a partir dos 11 ou 12 anos']].map(e=>({t:e[0],d:'',rev:e[1]}))},
  {id:'o-marcos',nome:'Marcos legais, em ordem cronológica',desc:'Da Constituição à consolidação das normas de rede.',nota:'As datas de publicação não vêm do guia: confira cada uma no texto vigente, em Ferramentas › Normas.',a:'pol-marcos',
    itens:()=>[['Constituição Federal','05/10/1988'],['Lei 8.080/1990','19/09/1990'],['Lei 8.142/1990','28/12/1990'],['Lei 10.216/2001','06/04/2001'],['Portaria 336/2002','19/02/2002'],['Decreto 7.508/2011','28/06/2011'],['Portaria 3.088/2011','23/12/2011'],['Portaria de Consolidação GM/MS 3/2017','28/09/2017']].map(x=>({t:x[0],d:'',rev:x[1]}))}
];
/* anotações com lista numerada (3 a 8 passos) viram rodadas */
Jg.ordSets=function(){ const u=[]; try{ Object.entries(Store.data.anotacoes||{}).forEach(([id,n])=>{ if(!n||typeof n.t!=='string'||/^\s*Ordem certa:/i.test(n.t)) return;
      const it=[]; let tit=''; n.t.split(/\r?\n/).forEach(l=>{ const m=l.match(/^\s*(\d{1,2})[.)]\s+(.+?)\s*$/); if(m) it.push({t:m[2],d:''}); else if(!it.length&&!tit&&l.trim()) tit=l.trim(); });
      if(it.length>=3){ const L=it.slice(0,8); u.push({id:'o-n'+id,nome:(tit||Nt.nome(n.a)||'Minha lista').slice(0,60),desc:'Vem de uma anotação sua: '+L.length+' passos.',nota:'Vem de uma anotação sua. Para mudar a lista, edite a anotação em Ferramentas › Anotações.',a:n.a||'',user:true,itens:()=>L}); } }); }catch(e){}
  return Jg.ORD.concat(u); };
Jg.tileOrd=function(){ const art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><g transform="translate(-12 0)"><rect x="60" y="16" width="210" height="32" rx="12" fill="#D4F25A"/><circle cx="80" cy="32" r="10" fill="#140D3F"/><rect x="100" y="28" width="96" height="8" rx="4" fill="#140D3F" opacity=".7"/></g><g transform="translate(16 0)"><rect x="60" y="59" width="210" height="32" rx="12" fill="#fff"/><circle cx="80" cy="75" r="10" fill="#8C7BFF"/><rect x="100" y="71" width="110" height="8" rx="4" fill="#140D3F" opacity=".7"/></g><g transform="translate(-4 0)"><rect x="60" y="102" width="210" height="32" rx="12" fill="#5BE3F0"/><circle cx="80" cy="118" r="10" fill="#140D3F"/><rect x="100" y="114" width="80" height="8" rx="4" fill="#140D3F" opacity=".7"/></g></svg>';
  return '<section class="jt jt-ord"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Ordem certa</h3><p>Toque num item e depois na posição dele até a sequência ficar certa. Listas numeradas das suas anotações viram rodadas aqui.</p><ul>'+
    Jg.ordSets().map(s=>'<li><button type="button" class="jp" data-jg="abrir:ord:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('ord',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul></div></section>'; };
Jg.ordIni=function(s){ const o=s.itens().map((x,i)=>({t:x.t,d:x.d||'',rev:x.rev||'',k:i})); let n=0; do{ Jg.shuffle(o); n++; }while(n<20&&o.every((x,i)=>x.k===i));
  Jg.g={tipo:'ord',s:s,o:o,sel:-1,tent:0,antes:Jg.nivel()};
  Jg.tela('<div class="jg-hud"><span class="jg-chip" id="jg-t">0 conferências</span></div><p class="oc-crit">'+(s.user?'<b>Ordem da sua anotação:</b> '+UI.esc(s.nome):'<b>Critério:</b> '+UI.esc(s.desc))+'</p><p class="jg-dica" id="jg-m" role="status" aria-live="polite">Toque num item e depois na posição para onde ele vai.</p><ol class="jg-ord" id="jg-ord"></ol><div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="conf">Conferir a ordem</button></div>');
  Jg.ordPinta(); };
Jg.ordPinta=function(){ const g=Jg.g, e=document.getElementById('jg-ord'); if(!g||g.tipo!=='ord'||!e) return;
  e.innerHTML=g.o.map((x,i)=>'<li><button type="button" class="jg-oi'+(x.ok?' ok':'')+(g.sel===i?' sel':'')+(x.mal?' no':'')+'" data-jg="o:'+i+'"'+(x.ok?' disabled':'')+' aria-label="Posição '+(i+1)+': '+UI.esc(x.t)+(x.ok?', no lugar certo'+(x.rev?'. '+UI.esc(x.rev):''):g.sel===i?', selecionado':x.mal?', fora do lugar':'')+'"><span class="jg-on" aria-hidden="true">'+(i+1)+'</span><span class="jg-ot"><b>'+UI.esc(x.t)+'</b>'+(x.d?'<small>'+UI.esc(x.d)+'</small>':'')+(x.ok&&x.rev?'<small class="oc-rev">'+UI.esc(x.rev)+'</small>':'')+'</span></button></li>').join(''); };
Jg.ordToca=function(i){ const g=Jg.g; if(!g||g.tipo!=='ord'||!g.o[i]||g.o[i].ok) return; g.o.forEach(x=>{ x.mal=false; });
  if(g.sel<0||g.o[g.sel]===undefined) g.sel=i; else if(g.sel===i) g.sel=-1; else{ const pos=g.o.map((x,j)=>x.ok?-1:j).filter(j=>j>=0), livres=pos.map(j=>g.o[j]); livres.splice(pos.indexOf(i),0,livres.splice(pos.indexOf(g.sel),1)[0]); pos.forEach((j,n)=>{ g.o[j]=livres[n]; }); g.sel=-1; }
  Jg.som('tick'); Jg.ordPinta(); };
Jg.ordConfere=function(){ const g=Jg.g; if(!g||g.tipo!=='ord') return; g.tent++; let c=0; g.o.forEach((x,i)=>{ if(x.k===i){ x.ok=true; x.mal=false; c++; } else x.mal=true; }); g.sel=-1;
  if(g.tent===1&&c<g.o.length){ try{ Jg.ordCartao(g); }catch(e){ console.error(e); } }
  document.getElementById('jg-t').textContent=D.plural(g.tent,'conferência','conferências'); const m=document.getElementById('jg-m'); Jg.ordPinta();
  if(c===g.o.length){ m.className='jg-dica ok'; m.innerHTML=Jg.svg('check','jg-ck')+'<span>Tudo no lugar.</span>'; Jg.som('ok'); Jg.burst(document.getElementById('jg-ord'),14); clearTimeout(Jg._to); Jg._to=Jg.to(Jg.ordFim,1000); return; }
  m.className='jg-dica no'; m.textContent=c+' de '+g.o.length+' no lugar. Mova os marcados com ✕.'; Jg.som('no'); };
/* errou na primeira conferência: a sequência certa vira (ou volta a ser) um flashcard para revisar */
Jg.ordCartao=function(g){ const cor=g.o.slice().sort((a,b)=>a.k-b.k).map(x=>x.t);
  Jg.cartaoErro('jg_'+g.s.id+'_seq','Coloque em ordem ('+g.s.nome+'): '+cor.slice().sort((a,b)=>a.localeCompare(b,'pt-BR')).join('; '),cor.map((t,i)=>(i+1)+'. '+t).join(' → '),g.s.a||''); g.cartao=true; Store.save(); };
Jg.ordFim=function(){ const g=Jg.g; if(!g||g.tipo!=='ord') return; const erros=g.tent-1, xp=15+Math.max(0,25-8*erros)+(erros===0?10:0), est=erros===0?3:erros<=2?2:1, rec=Jg.grava(g.s.id,erros,true,xp), cor=g.o.slice().sort((a,b)=>a.k-b.k); Jg.ult=g.s; Jg.g=null;
  Jg.fimTela({titulo:est===3?'Ordem perfeita':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'ord:'+g.s.id,nota:g.s.nota,reverT:'A ordem certa',
    stats:[['erros',erros],['conferências',g.tent]],
    rever:cor.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+(i+1)+'. '+UI.esc(x.t)+'</b>'+((x.rev||x.d)?'<span>'+UI.esc(x.rev||x.d)+'</span>':'')+'</li>').join(''),
    extra:g.s.user?'':'<button type="button" class="jg-btn g" id="jg-nota" data-jg="nota">Guardar nas minhas anotações</button>'});
  const f=document.querySelector('.jg-fim'); if(f&&g.cartao) f.insertAdjacentHTML('afterbegin','<p class="jg-nota">Salvo na sua revisão: 1 flashcard com a sequência certa.</p>'); };
Jg.ordNota=function(){ const s=Jg.ult, b=document.getElementById('jg-nota'); if(!s||!b||b.disabled) return; const A=Store.data.anotacoes=Store.data.anotacoes||{},
    t='Ordem certa: '+s.nome+'\n'+s.itens().map((x,i)=>(i+1)+'. '+x.t+(x.rev?' ('+x.rev+')':'')).join('\n');
  if(!Object.values(A).some(n=>n&&n.t===t)) Store.setp(['anotacoes','n'+Date.now().toString(36)],{t:t,a:s.a||'',tipo:'nota',d:D.iso(D.today())},true);
  b.disabled=true; b.textContent='Guardada em Ferramentas › Anotações'; };
/* ===== TERMO CERTO: uma definição, dois termos parecidos, 9 segundos ===== */
Jg.TERA={'m-ptexto':'por-interpretacao','m-ppont':'por-pontuacao','m-pclasses':'por-pontuacao','m-pconc':'por-concordancia','m-preg':'por-concordancia','m-pcrase':'por-concordancia','m-port':'por-semantica','m-geral':'esp-geral','m-pol1':'pol-reforma','m-pol2':'pol-marcos','m-pol3':'pol-marcos','m-pol4':'pol-aps','m-pol5':'pol-redes','m-pol6':'pol-vigilancia','m-pol7':'pol-promocao','m-psicoter':'esp-psicoterapia','m-diag':'esp-psicodiagnostico','m-abord':'esp-abordagens','m-psico':'esp-psicopatologia','m-etica':'esp-etica','m-norma':'pol-marcos'};
/* jogos de 15, 16 e 17/12 */
[["m-d-int", "Interpretação: conceitos", "por-interpretacao", [["Tema", "O assunto de que o texto trata"], ["Ideia principal", "A afirmação central sobre o assunto"], ["Ideia secundária", "Exemplo ou detalhe que sustenta o central"], ["Comando", "Parte que diz o que a questão pede"], ["Leitura global", "Primeiro contato com o texto inteiro"], ["Alternativas", "Opções a confrontar com o texto"]]], ["m-d-beh", "Condicionamento: termos", "esp-geral", [["Pavlov", "Associação entre estímulos (clássico)"], ["Skinner", "Consequências e frequência (operante)"], ["Watson", "Behaviorismo metodológico"], ["Reforçamento", "Consequência que aumenta a resposta"], ["Punição", "Consequência que reduz a resposta"], ["Extinção", "Queda ao cessar o reforço ou o pareamento"]]], ["m-d-pro", "Processos psicológicos", "esp-geral", [["Atenção", "Seleciona e mantém o foco em estímulos"], ["Percepção", "Organiza e interpreta informações sensoriais"], ["Memória", "Codifica, armazena e recupera"], ["Emoção", "Reação com vivência, corpo e conduta"], ["Habituação", "Resposta diminui com a repetição"], ["Sensibilização", "Resposta fica mais intensa"]]]].forEach(m=>Jg.SETS.mem.push({id:m[0],nome:m[1],desc:"Ligue cada termo à definição.",nota:"Base: tópicos do roteiro de estudos; conceitos padrão escritos para a plataforma.",pares:m[3]}));
[["m-d-int", "por-interpretacao"], ["m-d-beh", "esp-geral"], ["m-d-pro", "esp-geral"]].forEach(x=>{Jg.TERA[x[0]]=x[1];});
[{"id": "t-d-lit", "nome": "Literário ou não literário", "a": "por-interpretacao", "bins": ["Literário", "Não literário"], "itens": [["Romance", 0], ["Conto", 0], ["Poema", 0], ["Bula de remédio", 1], ["Edital de concurso", 1], ["Artigo científico", 1]]}, {"id": "t-d-fig", "nome": "Metáfora, metonímia ou comparação", "a": "por-semantica", "bins": ["Metáfora", "Metonímia", "Comparação"], "itens": [["Seus olhos são duas estrelas", 0], ["O tempo é um ladrão", 0], ["Bebi um copo inteiro", 1], ["Vive do seu suor", 1], ["Forte como um touro", 2], ["Falava tal qual um professor", 2]]}, {"id": "t-d-con", "nome": "Reforço ou punição", "a": "esp-geral", "bins": ["Reforço positivo", "Reforço negativo", "Punição positiva", "Punição negativa"], "itens": [["Bônus faz a meta ser batida mais vezes", 0], ["Figurinha aumenta a participação", 0], ["Colocar o cinto cessa o apito e o hábito cresce", 1], ["Abrir o guarda-chuva evita se molhar e o hábito cresce", 1], ["Bronca reduz as interrupções", 2], ["Tarefa extra reduz os atrasos", 2], ["Multa (perda de dinheiro) reduz a infração", 3], ["Perder o recreio reduz as brigas", 3]]}, {"id": "t-d-apr", "nome": "Que tipo de aprendizagem?", "a": "esp-geral", "bins": ["Clássico", "Operante", "Habituação", "Sensibilização"], "itens": [["Música do dentista passa a causar ansiedade", 0], ["Cheiro ligado a um enjoo passa a enjoar", 0], ["Rato pressiona mais a barra ao ganhar comida", 1], ["Aluno pergunta mais após ser elogiado", 1], ["Deixa de notar o ruído do ventilador", 2], ["Reage cada vez menos ao mesmo toque leve", 2], ["Após um susto, sobressalta-se com sons fracos", 3], ["Dor forte aumenta a reação a toques leves", 3]]}].forEach(t=>Jg.SETS.tri.push({id:t.id,nome:t.nome,a:t.a,desc:"Coloque cada exemplo na categoria certa.",nota:"Base: tópicos do roteiro de estudos; conceitos padrão escritos para a plataforma.",bins:()=>t.bins.map((n,i)=>({id:"b"+i,t:n})),itens:()=>t.itens.map(x=>({t:x[0],b:"b"+x[1]}))}));
[["o-d-met", "Método de interpretação", "por-interpretacao", ["Ler o comando", "Fazer a leitura global", "Identificar tema e ideias", "Confrontar alternativas com o texto"], "Sequência sugerida de estudo; a ordem entre comando e leitura pode variar."], ["o-d-cla", "Condicionamento clássico", "esp-geral", ["Estímulo neutro não provoca salivação", "Som é pareado repetidamente com comida", "Som sozinho provoca salivação", "Som repetido sem comida: resposta diminui"], "Modelo de Pavlov: aquisição e extinção."]].forEach(o=>Jg.ORD.push({id:o[0],nome:o[1],a:o[2],desc:"Coloque as etapas na ordem.",nota:o[4],itens:()=>o[3].map(t=>({t:t,d:"",rev:""}))}));
{
/* jogos de Psicologia Geral, Experimental, Pesquisa e Política de Saúde (17/12) */
const NN=[["m-n-hist", "Psicologia Geral · Pioneiros e marcos", "esp-geral", [["Wundt", "Fundou o laboratório de Psicologia experimental em Leipzig, em 1879"], ["Titchener", "Estruturalismo: analisar a consciência em elementos por introspecção"], ["William James", "Funcionalismo: a consciência a serviço da adaptação"], ["Watson", "Manifesto behaviorista de 1913: estudar o comportamento observável"], ["Wertheimer", "Fundador da Gestalt, com estudos sobre o movimento aparente"], ["Freud", "Criador da psicanálise e do conceito de inconsciente dinâmico"], ["Fechner", "Psicofísica: relação entre estímulo físico e sensação"], ["Ebbinghaus", "Estudo experimental da memória e curva do esquecimento"], ["Galton", "Diferenças individuais, hereditariedade e métodos estatísticos"], ["Binet", "Primeira escala de inteligência, com Simon, em 1905"], ["Rogers e Maslow", "Psicologia humanista, a terceira força"]]], ["m-n-esc", "Psicologia Geral · Escolas e objeto de estudo", "esp-geral", [["Estruturalismo", "Consciência decomposta em elementos"], ["Funcionalismo", "Função da mente na adaptação ao ambiente"], ["Behaviorismo", "Comportamento observável e suas relações com o ambiente"], ["Gestalt", "Percepção e organização do todo"], ["Psicanálise", "Inconsciente e conflitos psíquicos"], ["Humanismo", "Experiência subjetiva, liberdade e crescimento da pessoa"], ["Cognitivismo", "Processamento de informação: atenção, memória e pensamento"], ["Psicofísica", "Medida da relação entre estímulo e sensação"], ["Introspecção", "Observação sistemática da própria experiência consciente"]]], ["m-n-exp", "Psicologia Experimental · Método científico", "esp-geral", [["Método científico", "Observar, formular hipóteses, testar com dados e concluir"], ["Hipótese nula", "Afirma que não há efeito nem diferença"], ["Hipótese alternativa", "Afirma que há efeito ou diferença"], ["Falseabilidade", "A hipótese precisa poder ser refutada pelos dados"], ["Replicação", "Repetir o estudo para ver se o resultado se mantém"], ["Operacionalização", "Definir a variável por procedimentos observáveis e mensuráveis"], ["Placebo", "Tratamento sem efeito ativo, usado para controlar a expectativa"], ["Duplo-cego", "Nem participante nem avaliador sabem quem recebeu o tratamento"], ["Efeito Hawthorne", "Mudança de comportamento por saber que está sendo observado"], ["Efeito de expectativa", "O que o pesquisador espera influencia o resultado, sem intenção"]]], ["m-n-var", "Psicologia Experimental · Variáveis, grupos e delineamentos", "esp-geral", [["Variável estranha", "Fator que não é a VI, mas pode afetar a VD"], ["Grupo experimental", "Recebe a manipulação da variável independente"], ["Entre grupos", "Cada participante fica em uma única condição"], ["Intra-sujeitos", "Os mesmos participantes passam por todas as condições"], ["Efeito de ordem", "Prática ou fadiga que distorce condições repetidas"], ["Contrabalanceamento", "Variar a ordem das condições entre os participantes"], ["Quase-experimento", "Compara grupos sem distribuição aleatória"], ["Validade interna", "Segurança de que a VI causou a mudança na VD"], ["Validade externa", "Possibilidade de generalizar os resultados"], ["Emparelhamento", "Igualar os grupos em uma característica relevante"], ["Grupo de espera", "Controle que recebe a intervenção só depois do estudo"]]], ["m-n-tip", "Pesquisa em Psicologia · Tipos de pesquisa", "esp-geral", [["Qualitativa", "Busca sentidos e significados, com dados não numéricos"], ["Quantitativa", "Mede e analisa dados numéricos com estatística"], ["Exploratória", "Aproxima o pesquisador de um tema pouco conhecido"], ["Descritiva", "Descreve características de uma população ou fenômeno"], ["Explicativa", "Procura os fatores que determinam o fenômeno"], ["Pesquisa-ação", "Pesquisador e participantes intervêm juntos num problema"], ["Transversal", "Coleta de dados em um único momento"], ["Longitudinal", "Acompanha os mesmos participantes ao longo do tempo"], ["Bibliográfica", "Levantamento em material já publicado"], ["Etnografia", "Imersão prolongada para descrever a cultura de um grupo"], ["Amostra por conveniência", "Participantes escolhidos pela facilidade de acesso"], ["Amostra estratificada", "Sorteio dentro de cada subgrupo da população"]]], ["m-n-etica", "Pesquisa em Psicologia · Ética em pesquisa", "esp-geral", [["Resolução CNS 466/2012", "Diretrizes para pesquisa com seres humanos"], ["Resolução CNS 510/2016", "Pesquisas em Ciências Humanas e Sociais"], ["CEP", "Comitê de Ética em Pesquisa: avalia o projeto antes da coleta"], ["CONEP", "Comissão Nacional de Ética em Pesquisa, instância nacional do sistema"], ["TALE", "Termo de Assentimento Livre e Esclarecido, para crianças e adolescentes"], ["Confidencialidade", "Proteção da identidade e dos dados dos participantes"], ["Desistência", "O participante pode sair a qualquer momento, sem prejuízo"], ["Risco e benefício", "Os benefícios esperados devem justificar os riscos"], ["Código de Nuremberg", "Pós-guerra: consentimento voluntário é essencial"], ["Declaração de Helsinque", "Princípios éticos para pesquisa médica com seres humanos"], ["Relatório Belmont", "Respeito às pessoas, beneficência e justiça"]]], ["m-n-est", "Pesquisa em Psicologia · Estatística", "esp-geral", [["Estatística descritiva", "Resume e organiza os dados da amostra"], ["Estatística inferencial", "Generaliza da amostra para a população"], ["Variância", "Média dos quadrados dos desvios em relação à média"], ["Desvio-padrão", "Raiz quadrada da variância"], ["Amplitude", "Diferença entre o maior e o menor valor"], ["Valor-p", "Probabilidade de um resultado tão extremo se a hipótese nula for verdadeira"], ["Nível de significância", "Limite, em geral 0,05, para rejeitar a hipótese nula"], ["Erro tipo I", "Rejeitar uma hipótese nula verdadeira"], ["Erro tipo II", "Não rejeitar uma hipótese nula falsa"], ["Teste t", "Compara as médias de dois grupos"], ["ANOVA", "Compara as médias de três ou mais grupos"], ["Distribuição normal", "Curva em sino, simétrica em torno da média"]]], ["m-n-cor", "Pesquisa em Psicologia · Correlação e causalidade", "esp-geral", [["Coeficiente r", "Varia de −1 a +1 e indica sentido e força da relação"], ["Correlação positiva", "As duas variáveis aumentam e diminuem juntas"], ["Correlação negativa", "Quando uma aumenta, a outra tende a diminuir"], ["r igual a zero", "Ausência de relação linear"], ["Correlação espúria", "Relação aparente, criada por uma terceira variável"], ["Terceira variável", "Fator não medido que pode explicar a relação"], ["Direção ambígua", "Não se sabe qual variável causa a outra"], ["Precedência temporal", "A causa vem antes do efeito"], ["Covariação", "Causa e efeito variam juntos"], ["Pearson", "Coeficiente para duas variáveis quantitativas"], ["r ao quadrado", "Proporção da variação compartilhada entre as variáveis"], ["Causalidade", "Exige covariação, precedência e exclusão de explicações alternativas"]]], ["m-n-ant", "Política de Saúde · Antecedentes do SUS", "pol-reforma", [["Sanitarismo campanhista", "Início do século XX: campanhas coletivas e coercitivas contra epidemias"], ["Oswaldo Cruz", "Sanitarista das campanhas contra febre amarela e varíola"], ["Revolta da Vacina", "Reação popular à vacinação obrigatória contra varíola, em 1904"], ["Lei Eloy Chaves", "Criou as Caixas de Aposentadorias e Pensões, em 1923"], ["IAPs", "Institutos de Aposentadorias e Pensões, por categoria profissional"], ["INPS", "Unificou os institutos previdenciários, em 1966"], ["INAMPS", "Assistência médica aos trabalhadores segurados da Previdência"], ["Medicina previdenciária", "Acesso à assistência ligado à contribuição previdenciária"], ["Alma-Ata", "Conferência de 1978: cuidados primários e saúde para todos"], ["CEBES", "Centro Brasileiro de Estudos de Saúde, espaço do movimento sanitário"], ["SUDS", "Sistema Unificado e Descentralizado de Saúde, transição para o SUS"]]], ["m-n-dir", "Política de Saúde · Conceito e direito à saúde", "pol-reforma", [["Conceito da OMS", "Completo bem-estar físico, mental e social, não só ausência de doença"], ["Art. 196", "Saúde é direito de todos e dever do Estado"], ["Art. 194", "Define a seguridade social: saúde, previdência e assistência"], ["Art. 197", "Ações e serviços de saúde são de relevância pública"], ["Art. 198", "Rede regionalizada e hierarquizada, com as diretrizes do SUS"], ["Art. 199", "Assistência livre à iniciativa privada; participação complementar no SUS"], ["Art. 200", "Competências do SUS, como vigilância sanitária e epidemiológica"], ["Art. 3º da Lei 8.080", "Determinantes e condicionantes: alimentação, moradia, saneamento, trabalho, renda"], ["Saúde não contributiva", "Acesso ao SUS sem contribuição prévia, ao contrário da previdência"]]]];
NN.forEach(m=>{ if(!Jg.SETS.mem.some(x=>x.id===m[0])){ Jg.SETS.mem.push({id:m[0],nome:m[1],desc:'Ligue cada termo à definição.',nota:"Base: tópicos do roteiro de estudos; conceitos padrão escritos para a plataforma. Confira nas fontes do edital.",pares:m[3]}); } Jg.TERA[m[0]]=m[2]; });
const NT=[["t-n-hist", "Raízes filosóficas ou Psicologia científica", "esp-geral", ["Raízes filosóficas", "Psicologia científica"], [["Aristóteles: a alma como princípio da vida", 0], ["Descartes: dualismo entre mente e corpo", 0], ["Locke: a mente como tábula rasa", 0], ["Laboratório de Wundt, em Leipzig", 1], ["Medidas de limiar sensorial, de Fechner", 1], ["Memória com sílabas sem sentido, de Ebbinghaus", 1]]], ["t-n-var", "Variável independente, dependente ou controlada", "esp-geral", ["Independente", "Dependente", "Controlada"], [["Dose de cafeína sorteada para cada participante", 0], ["Método de estudo usado por cada turma", 0], ["Horas de sono definidas pelo pesquisador", 0], ["Nota na prova de memória", 1], ["Tempo de reação em milissegundos", 1], ["Número de erros na tarefa", 1], ["Mesma sala e mesmo horário para todos", 2], ["Mesmas instruções lidas a todos os participantes", 2]]], ["t-n-grp", "Grupo experimental ou grupo controle", "esp-geral", ["Experimental", "Controle"], [["Recebe o novo tratamento", 0], ["Passa pelo treino de memória em estudo", 0], ["Sofre a manipulação da variável independente", 0], ["Recebe placebo", 1], ["Fica na lista de espera", 1], ["Sem intervenção, serve de comparação", 1]]], ["t-n-esc", "Escala de medida", "esp-geral", ["Nominal", "Ordinal", "Intervalo ou razão"], [["Estado civil", 0], ["Cidade de residência", 0], ["Grau de escolaridade", 1], ["Posição na classificação do concurso", 1], ["Satisfação: pouca, média ou muita", 1], ["Idade em anos", 2], ["Altura em centímetros", 2], ["Número de acertos no teste", 2]]], ["t-n-etica", "Permitido ou contrário à ética em pesquisa", "esp-geral", ["Permitido", "Contraria a ética"], [["Explicar riscos e benefícios no TCLE", 0], ["Garantir o sigilo dos dados", 0], ["Permitir a desistência sem prejuízo", 0], ["Colher o assentimento da criança além da autorização dos pais", 0], ["Coletar dados antes da aprovação do CEP", 1], ["Pressionar o participante a continuar", 1], ["Divulgar o nome do participante sem autorização", 1], ["Omitir riscos sérios para aumentar a adesão", 1]]], ["t-n-cor", "Só correlação ou apoio causal", "esp-geral", ["Só correlação", "Apoia relação causal"], [["Quem dorme menos tem notas menores, em levantamento", 0], ["Sorvete e afogamentos aumentam juntos no verão", 0], ["Mais redes sociais e mais ansiedade, em questionário", 0], ["Grupo sorteado para dormir pouco rende menos que o controle", 1], ["Com sorteio e grupo controle, a terapia reduziu os sintomas", 1], ["Variar só a dose do remédio, com sorteio, altera a resposta", 1]]], ["t-n-mod", "Modelo anterior ou SUS", "pol-reforma", ["Modelo anterior a 1988", "Com o SUS"], [["Assistência ligada à carteira assinada", 0], ["Não segurados dependiam de Santas Casas e filantropia", 0], ["INAMPS centralizava a assistência médica", 0], ["Campanhas coercitivas contra epidemias", 0], ["Saúde como direito de todos", 1], ["Acesso universal e igualitário", 1], ["Direção única em cada esfera de governo", 1], ["Participação da comunidade na gestão", 1]]], ["t-n-seg", "Saúde, previdência ou assistência social", "pol-reforma", ["Saúde", "Previdência social", "Assistência social"], [["Consulta na unidade básica de saúde", 0], ["Vacinação pelo SUS", 0], ["Aposentadoria por tempo de contribuição", 1], ["Pensão por morte", 1], ["Auxílio por incapacidade temporária, com contribuição", 1], ["Benefício de Prestação Continuada, o BPC", 2], ["Atendimento no CRAS a família vulnerável", 2], ["Transferência de renda a famílias em pobreza", 2]]]];
NT.forEach(t=>{ if(!Jg.SETS.tri.some(x=>x.id===t[0])) Jg.SETS.tri.push({id:t[0],nome:t[1],a:t[2],desc:'Coloque cada item na categoria certa.',nota:"Base: tópicos do roteiro de estudos; conceitos padrão escritos para a plataforma. Confira nas fontes do edital.",bins:()=>t[3].map((n,i)=>({id:'b'+i,t:n})),itens:()=>t[4].map(x=>({t:x[0],b:'b'+x[1]}))}); });
const NO=[["o-n-hist", "Marcos da história da Psicologia", "esp-geral", [["Laboratório de Wundt em Leipzig", "1879"], ["Princípios de Psicologia, de James", "1890"], ["A Interpretação dos Sonhos, de Freud", "1899/1900"], ["Gestalt: estudo do movimento aparente", "1912"], ["Manifesto behaviorista de Watson", "1913"], ["Lei 4.119, da profissão no Brasil", "1962"]], "Datas aproximadas dos marcos; confira na obra de história da Psicologia."], ["o-n-met", "Etapas do método científico", "esp-geral", [["Observar o fenômeno e formular o problema", ""], ["Formular a hipótese", ""], ["Definir as variáveis e planejar o estudo", ""], ["Coletar os dados", ""], ["Analisar os dados", ""], ["Concluir e divulgar para replicação", ""]], "Sequência didática; a redação das etapas varia conforme o autor."], ["o-n-sus", "Do campanhismo ao SUS", "pol-reforma", [["Lei Eloy Chaves", "1923"], ["Criação do INPS", "1966"], ["Criação do INAMPS", "1977"], ["Conferência de Alma-Ata", "1978"], ["8ª Conferência Nacional de Saúde", "1986"], ["Constituição Federal", "1988"], ["Leis 8.080 e 8.142", "1990"]], "Confira as datas nos textos oficiais e em Ferramentas › Normas."]];
NO.forEach(o=>{ if(!Jg.ORD.some(x=>x.id===o[0])) Jg.ORD.push({id:o[0],nome:o[1],a:o[2],desc:'Coloque as etapas na ordem.',nota:o[4],itens:()=>o[3].map(x=>({t:x[0],d:'',rev:x[1]}))}); });
}
Jg.terSets=function(){ const L=Jg.SETS.mem.map(s=>({id:'q-'+s.id,nome:s.nome,desc:'Dois termos parecidos para cada definição. Base: '+s.nome.toLowerCase()+'.',nota:s.nota,a:Jg.TERA[s.id]||'',itens:()=>s.pares.map((p,k)=>({q:p[1],c:p[0],k:k,pool:s.pares.map(x=>x[0])}))}));
  try{ const F=Fc.todos().filter(c=>c.f&&c.v&&c.f.length<=140&&c.v.length<=70);
    if(F.length>=4) L.push({id:'q-fc',nome:'Meus flashcards',desc:'A frente do cartão, com o verso certo e um parecido. Os erros voltam para Revisar.',nota:'',a:'',fc:true,itens:()=>F.map((c,k)=>({q:c.f,c:c.v,k:k,fid:c.id,pool:F.filter(x=>x.id!==c.id).sort((a,b)=>(b.a===c.a)-(a.a===c.a)).map(x=>x.v)}))}); }catch(e){}
  try{ ((window.CONTEUDO_EXTRA||{}).termos||[]).forEach(s=>{ if(!s||!s.id||!Array.isArray(s.itens)) return; L.push({id:s.id,nome:s.nome,desc:s.desc,nota:s.nota||'',a:s.a||'',seg:s.seg||9,itens:()=>s.itens.map((p,k)=>({q:p[0],c:p[1],k:s.id+':'+k,pool:p[2],ex:p[3]}))}); }); }catch(e){}
  try{ Jg.terBancoSets().forEach(x=>L.push(x)); }catch(e){}
  try{ Jg.terTextoSets().forEach(x=>L.push(x)); }catch(e){}
  return L; };
Jg.tileTer=function(){ const art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><rect x="70" y="14" width="180" height="40" rx="14" fill="#fff" opacity=".95"/><rect x="88" y="30" width="110" height="8" rx="4" fill="#140D3F" opacity=".7"/><g transform="rotate(-4 100 100)"><rect x="34" y="78" width="120" height="44" rx="14" fill="#D4F25A"/><path d="M52 100l8 8 14-16" fill="none" stroke="#140D3F" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="rotate(4 220 100)"><rect x="166" y="78" width="120" height="44" rx="14" fill="#8C7BFF"/><rect x="184" y="96" width="70" height="8" rx="4" fill="#fff" opacity=".8"/></g></svg>';
  return '<section class="jt jt-ter"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Escolha certa</h3><p>Uma pergunta, definição ou frase aparece e você escolhe entre duas opções, com tempo curto. Seus flashcards curtos entram aqui, e há questões de provas anteriores por assunto.</p><ul>'+
    Jg.terSets().filter(s=>!s.banco).map(s=>'<li><button type="button" class="jp" data-jg="abrir:ter:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('ter',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>'+Jg.terBanco()+'</div></section>'; };
Jg.terIni=function(s){ const fila=Jg.comErros(s.itens(),Jg.rod(s.id,s.itens(),10,x=>x.k||x.q)); Jg.g={tipo:'ter',s:s,fila:fila,i:0,ac:0,err:[],antes:Jg.nivel(),rest:0,lock:false}; Jg.terPerg(); };
Jg.terPerg=function(){ const g=Jg.g; if(!g||g.tipo!=='ter') return; if(g.i>=g.fila.length) return Jg.terFim(); const it=g.fila[g.i], cand=it.pool.filter(x=>x!==it.c);
  if(!cand.length){ g.i++; return Jg.terPerg(); }
  const d=cand[Math.floor(Math.random()*Math.min(cand.length,g.s.fc?3:cand.length))], op=Jg.shuffle([it.c,d]); g.cur={it:it,op:op,ok:op.indexOf(it.c)}; g.lock=false; g.esp=false; g.tot=g.rest=(it.t?Math.min(180,25+Math.ceil((it.t.length+it.q.length+it.c.length+d.length)/14)):g.s.banco?Math.min(60,Math.max(9,8+Math.ceil((it.q.length+it.c.length+d.length)/20))):g.s.seg?g.s.seg:Math.min(25,Math.max(9,7+Math.ceil((it.q.length+it.c.length+d.length)/14))))*1000;
  Jg.tela('<div class="jg-hud"><span class="jg-chip" id="jg-n">'+Jg.posTxt(g,'Pergunta')+'</span><span class="jg-chip" id="jg-a">'+D.plural(g.ac,'acerto','acertos')+'</span></div>'+
    (it.t?'<div class="jg-tx"><b>'+UI.esc(it.tt||'')+'</b>'+UI.esc(it.t)+'</div>':'')+'<div class="jg-eq'+(it.q.length>110?' lg':'')+'"><p>'+UI.esc(it.q)+'</p><div class="jg-tb" aria-hidden="true"><i id="jg-tb"></i></div></div>'+
    '<ul class="jg-esc">'+op.map((t,k)=>'<li><button type="button" class="jg-oi" id="jg-op'+k+'" data-jg="t:'+k+'"><span class="jg-ot"><b>'+UI.esc(t)+'</b></span></button></li>').join('')+'</ul><p class="jg-dica" id="jg-m" role="status" aria-live="polite"></p>');
  clearInterval(Jg._iv); Jg._iv=setInterval(()=>{ const q=Jg.g; if(!q||q.tipo!=='ter'||q.lock||Jg.pz) return; q.rest-=100; const b=document.getElementById('jg-tb'); if(b) b.style.width=Math.max(0,q.rest/(q.tot/100))+'%'; if(q.rest<=0) Jg.terResp(-1); },100); };
Jg.terResp=function(k){ const g=Jg.g; if(!g||g.tipo!=='ter'||g.lock) return; g.lock=true; clearInterval(Jg._iv); const c=g.cur, ok=k===c.ok, m=document.getElementById('jg-m');
  [0,1].forEach(j=>{ const e=document.getElementById('jg-op'+j); if(!e) return; e.disabled=true; if(j===c.ok) e.classList.add('ok'); else if(j===k) e.classList.add('no'); });
  if(ok){ if(!c.it.re) g.ac++; m.className='jg-dica ok'; m.innerHTML=Jg.svg('check','jg-ck')+'<span>Certo.'+(c.it.ex?' '+UI.esc(c.it.ex):'')+'</span>'; Jg.som('ok'); Jg.burst(document.getElementById('jg-op'+k),10); document.getElementById('jg-a').textContent=D.plural(g.ac,'acerto','acertos'); }
  else{ if(!c.it.re) g.err.push(Object.assign({},c.it,{sua:k<0?'':c.op[k]})); const outra=(k>=0&&!g.s.banco&&!g.s.seg&&!c.it.t)?g.s.itens().find(x=>x.c===c.op[k]):null; const vol=Jg.retorna(g,c.it); m.className='jg-dica no'; m.textContent=(k<0?'Tempo esgotado. ':'Não é essa. ')+'O certo é: '+c.it.c+(c.it.ex?'. '+c.it.ex:'')+(vol?' (volta daqui a pouco)':''); m.innerHTML='<span>'+UI.esc(m.textContent)+'</span>'+(outra?'<span class="jg-par">A sua opção, <b>'+UI.esc(outra.c)+'</b>, corresponde a: '+UI.esc(outra.q)+'</span>':'')+'<button type="button" class="jg-btn" data-jg="tcont" id="jg-tc">Continuar</button>'; g.esp=true; Jg.som('no');
    if(g.s.fc&&!c.it.re){ const cd=(Store.data.flashcards||{})[c.it.fid]; if(cd){ cd.feita=''; Fc.responder(cd,'errei'); Store.save(); } } }
  if(m.scrollIntoView) m.scrollIntoView({block:'nearest'});
  if(!ok){ const bt=document.getElementById('jg-tc'); if(bt) bt.focus({preventScroll:true}); return; }
  clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; g.i++; Jg.terPerg(); },c.it.ex?3500:900); };
Jg.terSegue=function(){ const g=Jg.g; if(!g||g.tipo!=='ter'||!g.esp||Jg.pz) return; g.esp=false; g.i++; Jg.terPerg(); };
Jg.terFim=function(){ const g=Jg.g; if(!g||g.tipo!=='ter') return; clearInterval(Jg._iv); const n=g.nb||g.fila.length, xp=g.ac*3+(n&&g.ac===n?10:0), p=n?g.ac/n:0, est=p>=.85?3:p>=.6?2:1, rec=Jg.grava(g.s.id,g.ac,false,xp); Jg.ultT={s:g.s,err:g.err}; Jg.g=null;
  const nota=g.s.fc?(g.err.length?'Os cartões que você errou voltaram para a fila de Revisar.':'Você acertou todos: a fila de Revisar não mudou.'):g.s.nota;
  Jg.fimTela({titulo:est===3?'Termo na ponta da língua':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'ter:'+g.s.id,nota:nota,reverT:g.err.length?'Para rever':'',
    stats:[['acertos',g.ac],['erros',g.err.length]],
    rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.q)+'</b><span>'+UI.esc(x.c)+'</span><small class="jg-sua">'+(x.sua?'Você marcou: '+UI.esc(x.sua):'Tempo esgotado')+'</small></li>').join(''),
    extra:(g.s.banco&&!g.s.txt&&g.err.length)?'<button type="button" class="jg-btn g" id="jg-cartao" data-jg="cartao">Criar flashcards com o que errei</button>':''}); };
Jg.terCartoes=function(){ const u=Jg.ultT, b=document.getElementById('jg-cartao'); if(!u||!b||b.disabled) return; Store.data.flashcards=Store.data.flashcards||{};
  u.err.forEach(x=>{ const qb=x.k&&(Store.data.questoes||{})[x.k], i=qb?Qz.L.indexOf(qb.g):-1, J=qb&&qb.j; Fc.cria('jg_'+u.s.id+'_'+x.k,x.q,(qb&&i>=0?'Gabarito: '+qb.g+') ':'')+x.c+(J?'\n\nPor quê: '+J:''),u.s.a||''); }); Store.save(); b.disabled=true; b.textContent='Cartões criados em Revisar › Flashcards'; };
/* temas prontos do banco de questões: cada assunto vira um tema da Escolha certa (a pergunta e duas opções: a certa e uma errada da própria questão) */
/* enunciados negativos fora do Escolha certa e do Deslize (\b não funciona depois de letra acentuada) */
Jg.NEG2=/n[aã]o\s+(?:é|s[aã]o|est[aá]|est[aã]o|h[aá]|tem|t[eê]m|se|ocorre|pode|deve|apresenta|estabelece|mant[eé]m|corresponde|possui|constitui|faz(?:em)? parte|condiz|representa|integra|compete|cabe|consta|contempla|configura|caracteriza)(?![a-zà-ú])/i;
Jg.terBancoSets=function(){ const B=window.BANCO_QUESTOES, out=[]; if(!B||!Array.isArray(B.questoes)||!Data.eixos) return out; const por={},
    dep=/\b(texto|trecho|par[aá]grafo|figura|tira|charge|tirinha|cartum|gr[aá]fico|tabela|imagem|abaixo|acima|destacad[oa]s?|sublinhad[oa]s?|colchetes)\b/i,
    ref=/(anteriores|nenhuma das|todas as alternativas|alternativas? [a-e]\b)|^(?:[IVX]+(?:,| e)?\s*)+(?:apenas)?\.?$/i;
  B.questoes.forEach(x=>{ if(!x||x.tb||!x.a||!Array.isArray(x.alt)||x.alt.length<3||typeof x.e!=='string'||x.e.length>700||dep.test(x.e)||Jg.DES_NEG.test(x.e)||Jg.NEG2.test(x.e)) return;
    const gi='ABCDE'.indexOf(x.g), c=x.alt[gi]; if(gi<0||typeof c!=='string'||!c||c.length>200||ref.test(c)) return;
    const pool=x.alt.filter((a,i)=>i!==gi&&typeof a==='string'&&a&&a.length<=200&&a!==c&&!ref.test(a)); if(!pool.length) return;
    (por[x.a]=por[x.a]||[]).push({q:x.e,c:c,k:x.id,pool:pool}); });
  ['esp','pol','por'].forEach(e=>{ if(!Data.eixos[e]) return; Data.eixos[e].assuntos.forEach(a=>{ const it=por[a[0]]; if(it&&it.length>=4)
    out.push({id:'q-b-'+a[0],nome:a[1],desc:D.plural(it.length,'questão','questões')+' de provas anteriores. Escolha entre a resposta certa e uma errada.',nota:'Vem do banco de questões da plataforma. O gabarito é o do banco: em caso de dúvida, confira na prova original.',a:a[0],banco:true,eixo:e,itens:()=>it,n:it.length}); }); });
  return out; };
/* jogos de leitura: questões de interpretação e semântica com o texto-base na tela */
Jg.terTextoSets=function(){ const B=window.BANCO_QUESTOES, out=[]; if(!B||!Array.isArray(B.questoes)||!B.textos) return out; const g={},
    dep=/\b(sublinhad[oa]s?|destacad[oa]s?|colchetes|figura|par[aá]grafos?|linhas?|lacunas?|numerad[oa]s?)\b|\(\d\)/i,
    ref=/(anteriores|nenhuma das|todas as alternativas|alternativas? [a-e]\b)|^(?:[IVX]+(?:,| e)?\s*)+(?:apenas)?\.?$/i;
  B.questoes.forEach(x=>{ if(!x||!x.tb||!/^por-(interpretacao|semantica)$/.test(x.a||'')||!Array.isArray(x.alt)||typeof x.e!=='string'||x.e.length>700||dep.test(x.e)||Jg.DES_NEG.test(x.e)||Jg.NEG2.test(x.e)) return;
    const t=B.textos[x.tb]; if(!t||t.img||typeof t.txt!=='string'||t.txt.length>2800) return;
    const gi='ABCDE'.indexOf(x.g), c=x.alt[gi]; if(gi<0||typeof c!=='string'||!c||c.length>400||ref.test(c)) return;
    const pool=x.alt.filter((a,i)=>i!==gi&&typeof a==='string'&&a&&a.length<=400&&a!==c&&!ref.test(a)); if(!pool.length) return;
    (g[x.a]=g[x.a]||[]).push({q:x.e,tt:t.titulo||'',t:t.txt,c:c,k:x.id,pool:pool}); });
  [['por-interpretacao','q-pt-texto-int','Leitura: interpretação com texto'],['por-semantica','q-pt-texto-sem','Leitura: sentido e semântica no texto']].forEach(d=>{ const it=g[d[0]]; if(it&&it.length>=4)
    out.push({id:d[1],nome:d[2],desc:D.plural(it.length,'questão','questões')+' de provas anteriores, com o texto na tela. Escolha entre a resposta certa e uma errada.',nota:'Vem do banco de questões da plataforma. O gabarito é o do banco: em caso de dúvida, confira na prova original.',a:d[0],seg:9,txt:true,itens:()=>it,n:it.length}); });
  return out; };
Jg.terBanco=function(){ const L=Jg.terSets().filter(s=>s.banco); if(!L.length) return ''; const g={}; L.forEach(s=>{ (g[s.eixo]=g[s.eixo]||[]).push(s); });
  return '<details class="jd-bq"><summary>Questões do banco, por assunto ('+L.length+' temas)</summary>'+Object.keys(g).map(k=>'<h4>'+UI.esc(Data.eixos[k].curto)+'</h4><ul>'+g[k].map(s=>'<li><button type="button" class="jp" data-jg="abrir:ter:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('ter',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>').join('')+'</details>'; };
/* ===== TRILHA: fases em sequência; concluir uma (qualquer nota, mínimo 1 estrela) libera a próxima ===== */
Jg.IC.lock='<rect x="5" y="11" width="14" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/>';
/* pergunta errada volta mais adiante na mesma partida (até 2 vezes). A volta não conta como acerto nem como novo erro. */
Jg.retorna=function(g,it){ if(!g||!g.fila||!it) return false; const n=it.re||0; if(n>=2) return false;
  if(!g.nb) g.nb=g.fila.length; const c=Object.assign({},it,{re:n+1}); if(Array.isArray(c.op)) c.op=Jg.shuffle(c.op.slice());
  g.fila.splice(Math.min(g.fila.length,g.i+1+3),0,c); return true; };
Jg.posTxt=function(g,rot){ const it=g.fila[g.i]; if(it&&it.re) return it.re>1?'Última chance':'Mais uma chance'; return rot+' '+g.fila.slice(0,g.i+1).filter(x=>!x.re).length+' de '+(g.nb||g.fila.length); };
Jg.CAPS=[
  {n:'Semana 1 · Pesquisa, SUS e sentido das palavras',d:'Método, estatística e ética em pesquisa; Reforma Sanitária e SUS; interpretação e semântica.',ids:[['mem','m-geral'],['ter','q-m-geral'],['for','f-m-geral'],['cac','c-m-geral'],['tri','t-metodos'],['mem','m-pol1'],['ter','q-m-pol1'],['for','f-m-pol1'],['cac','c-m-pol1'],['mem','m-ptexto'],['ter','q-m-ptexto'],['for','f-m-ptexto'],['cac','c-m-ptexto'],['tri','t-sentido']]},
  {n:'Semana 2 · Desenvolvimento e Lei 8.080',d:'Estágios de Piaget na ordem certa; organização e princípios do SUS.',ids:[['ord','o-piaget'],['mem','m-pol2'],['ter','q-m-pol2'],['for','f-m-pol2'],['cac','c-m-pol2']]},
  {n:'Semanas 3 e 4 · Abordagens e rede de saúde',d:'Do autor ao conceito; participação social, regiões de saúde e atenção primária.',ids:[['mem','m-abord'],['ter','q-m-abord'],['for','f-m-abord'],['cac','c-m-abord'],['mem','m-pol3'],['ter','q-m-pol3'],['for','f-m-pol3'],['cac','c-m-pol3'],['mem','m-pol4'],['ter','q-m-pol4'],['for','f-m-pol4'],['cac','c-m-pol4']]},
  {n:'Semana 5 · Psicoterapia e redes de atenção',d:'Modalidades, enquadre e autores; redes de atenção à saúde.',ids:[['mem','m-psicoter'],['ter','q-m-psicoter'],['for','f-m-psicoter'],['cac','c-m-psicoter'],['mem','m-pol5'],['ter','q-m-pol5'],['for','f-m-pol5'],['cac','c-m-pol5']]},
  {n:'Semana 6 · Psicodiagnóstico e vigilância',d:'Etapas, testes e normas da avaliação; vigilância e epidemiologia.',ids:[['mem','m-diag'],['tri','t-testes'],['ter','q-m-diag'],['for','f-m-diag'],['cac','c-m-diag'],['mem','m-pol6'],['ter','q-m-pol6'],['for','f-m-pol6'],['cac','c-m-pol6']]},
  {n:'Semana 7 · Psicopatologia e promoção da saúde',d:'Termos e definições; promoção da saúde e intersetorialidade.',ids:[['mem','m-psico'],['ter','q-m-psico'],['for','f-m-psico'],['cac','c-m-psico'],['mem','m-pol7'],['ter','q-m-pol7'],['for','f-m-pol7'],['cac','c-m-pol7']]},
  {n:'Semana 8 · Reforma psiquiátrica, rede e saúde digital',d:'RAPS, internações, normas e marcos legais; telessaúde, segurança e humanização.',ids:[['tri','t-raps'],['tri','t-interna'],['mem','m-norma'],['ter','q-m-norma'],['for','f-m-norma'],['ord','o-marcos'],['mem','m-pol8'],['ter','q-m-pol8'],['for','f-m-pol8'],['cac','c-m-pol8']]},
  {n:'Semana 9 · Ética, ECA e bioética',d:'Regras éticas, medidas do ECA e socioeducativas; bioética e justiça distributiva.',ids:[['mem','m-etica'],['ter','q-m-etica'],['for','f-m-etica'],['tri','t-eca'],['ord','o-socio'],['mem','m-pol9'],['ter','q-m-pol9'],['for','f-m-pol9'],['cac','c-m-pol9']]},
  {n:'Português · Conceitos gerais',d:'Visão geral de semântica e gramática do edital.',ids:[['mem','m-port'],['ter','q-m-port'],['for','f-m-port'],['cac','c-m-port']]},
  {n:'Português · Pontuação e classes de palavras',d:'Semanas 3 a 5.',ids:[['mem','m-ppont'],['ter','q-m-ppont'],['for','f-m-ppont'],['cac','c-m-ppont'],['mem','m-pclasses'],['ter','q-m-pclasses'],['for','f-m-pclasses'],['cac','c-m-pclasses']]},
  {n:'Português · Concordância, regência e crase',d:'Semanas 6 a 8.',ids:[['mem','m-pconc'],['ter','q-m-pconc'],['for','f-m-pconc'],['cac','c-m-pconc'],['mem','m-preg'],['ter','q-m-preg'],['for','f-m-preg'],['cac','c-m-preg'],['mem','m-pcrase'],['ter','q-m-pcrase'],['for','f-m-pcrase'],['cac','c-m-pcrase']]},
  {n:'Psicologia Geral · História da Psicologia',d:'Pioneiros, escolas e marcos.',ids:[['mem', 'm-n-hist'], ['ter', 'q-m-n-hist'], ['for', 'f-m-n-hist'], ['cac', 'c-m-n-hist'], ['mem', 'm-n-esc'], ['ter', 'q-m-n-esc'], ['for', 'f-m-n-esc'], ['cac', 'c-m-n-esc'], ['tri', 't-n-hist'], ['ord', 'o-n-hist'], ['ter', 'q-n-hist']]},
  {n:'Psicologia Experimental · Método e controle',d:'Método científico, variáveis, grupos e hipóteses.',ids:[['mem', 'm-n-exp'], ['ter', 'q-m-n-exp'], ['for', 'f-m-n-exp'], ['cac', 'c-m-n-exp'], ['mem', 'm-n-var'], ['ter', 'q-m-n-var'], ['for', 'f-m-n-var'], ['cac', 'c-m-n-var'], ['tri', 't-n-var'], ['tri', 't-n-grp'], ['ord', 'o-n-met'], ['ter', 'q-n-exp']]},
  {n:'Pesquisa em Psicologia · Métodos, ética e estatística',d:'Tipos de pesquisa, ética, estatística, correlação e causalidade.',ids:[['mem', 'm-n-tip'], ['ter', 'q-m-n-tip'], ['for', 'f-m-n-tip'], ['cac', 'c-m-n-tip'], ['mem', 'm-n-etica'], ['ter', 'q-m-n-etica'], ['for', 'f-m-n-etica'], ['cac', 'c-m-n-etica'], ['mem', 'm-n-est'], ['ter', 'q-m-n-est'], ['for', 'f-m-n-est'], ['cac', 'c-m-n-est'], ['mem', 'm-n-cor'], ['ter', 'q-m-n-cor'], ['for', 'f-m-n-cor'], ['cac', 'c-m-n-cor'], ['tri', 't-n-esc'], ['tri', 't-n-etica'], ['tri', 't-n-cor'], ['ter', 'q-n-pesq']]},
  {n:'Política de Saúde · Antecedentes e criação do SUS',d:'Antes do SUS, conceito de saúde, direito à saúde e criação do SUS.',ids:[['mem', 'm-n-ant'], ['ter', 'q-m-n-ant'], ['for', 'f-m-n-ant'], ['cac', 'c-m-n-ant'], ['mem', 'm-n-dir'], ['ter', 'q-m-n-dir'], ['for', 'f-m-n-dir'], ['cac', 'c-m-n-dir'], ['tri', 't-n-mod'], ['tri', 't-n-seg'], ['ord', 'o-n-sus'], ['ter', 'q-n-sus']]},
  {n:'Desafio final',d:'Enfrente o seu recorde.',ids:[]}
];
/* capítulos na ordem das semanas do roteiro; em cada um, da base ao desafio (memória, escolha, forca, caça-palavras); só entram conjuntos que existem */
Jg.fases=function(){ const out=[], usado={}, ult=Jg.CAPS.length-1;
  const add=(t,s,c)=>{ const k=t+':'+s.id; if(usado[k]) return; usado[k]=1; out.push({t:t,s:s,cap:c}); };
  /* a Memória fecha cada tema: vai para depois dos outros jogos do mesmo tema (q-, f-, c- + o mesmo nome) */
  const tema=id=>String(id).replace(/^[qfc]-/,'');
  Jg.CAPS.forEach((c,ci)=>{ const ids=c.ids.slice();
    for(let i=0;i<ids.length;i++){ if(ids[i][0]!=='mem') continue; let ult2=i;
      for(let j=i+1;j<ids.length;j++) if(ids[j][0]!=='mem'&&tema(ids[j][1])===ids[i][1]) ult2=j;
      if(ult2>i){ const m=ids.splice(i,1)[0]; ids.splice(ult2,0,m); i--; } }
    ids.forEach(x=>{ const s=Jg.achar(x[0],x[1]); if(s) add(x[0],s,ci); }); });
  ['tri'].forEach(t=>Jg.SETS[t].forEach(s=>{ if(/^[mt]-(abord|psico|etica|norma|raps|interna|eca)$/.test(s.id)) add(t,s,ult); }));
  const dt=Jg.achar('tri','t-raps'); if(dt) add('duelo',Jg.dueSet('tri',dt,true),ult);
  Jg.SETS.mem.forEach(s=>{ if(/^m-(abord|psico|etica|norma|raps|interna|eca)$/.test(s.id)) add('mem',s,ult); });
  return out; };
Jg.bonus=function(){ return Jg.ordSets().filter(s=>s.user).map(s=>({t:'ord',s:s})).concat(Jg.terSets().filter(s=>s.fc).map(s=>({t:'ter',s:s}))).concat(Jg.quaSets().map(s=>({t:'qua',s:s}))).concat(Jg.forSets().filter(s=>s.fc).map(s=>({t:'for',s:s}))).concat(Jg.cacSets().filter(s=>s.fc).map(s=>({t:'cac',s:s}))).concat(Jg.dueSets().filter(s=>s.user&&!s.fixo).map(s=>({t:'duelo',s:s}))); };
Jg.trilhaTela=function(){ const E=Jg.est().est||{}, F=Jg.fases(), B=Jg.bonus(), feitas=F.filter(f=>E[f.s.id]>=1).length, prox=F.findIndex(f=>!(E[f.s.id]>=1));
  const li=(f,n,st)=>{ const e=E[f.s.id]||0, on=st!=='lock';
    return '<li class="jtf '+st+'"><span class="jtf-n" aria-hidden="true">'+(st==='done'?Jg.svg('check'):st==='lock'?Jg.svg('lock'):n)+'</span><button type="button" class="jp" '+(on?'data-jg="abrir:'+f.t+':'+f.s.id+'"':'disabled')+'><span class="jp-t"><b>'+UI.esc(f.s.nome)+'</b><small>'+(f.t==='duelo'?'Duelo · '+Jg.NOME[f.s.t]:Jg.NOME[f.t])+(st==='lock'?' · conclua a fase anterior':'')+'</small><em class="jtf-s" role="img" aria-label="'+e+' de 3 estrelas">'+[1,2,3].map(k=>'<span style="color:'+(k<=e?'#F5B800':'#CFC9EE')+'">'+Jg.svg('star')+'</span>').join('')+'</em></span>'+(on?'<span class="jp-go">'+Jg.svg('play')+'</span>':'')+'</button></li>'; };
  const cabe=(f,i)=>{ if(i&&F[i-1].cap===f.cap) return ''; const c=Jg.CAPS[f.cap]||{n:'Mais desafios',d:''}, tot=F.filter(x=>x.cap===f.cap), ok=tot.filter(x=>E[x.s.id]>=1).length; return '<li class="jtc"><b>'+UI.esc(c.n)+'</b><span>'+ok+'/'+tot.length+'</span>'+(c.d?'<small>'+UI.esc(c.d)+'</small>':'')+'</li>'; };
  const pct=F.length?Math.round(feitas*100/F.length):0;
  return {body:Jg.hero()+'<section class="jtr-h"><h3>Trilha do edital</h3><p>'+(feitas>=F.length&&F.length?'Trilha completa. Jogue de novo para buscar mais estrelas.':D.plural(feitas,'fase concluída','fases concluídas')+' de '+F.length+'. Os capítulos seguem as semanas do roteiro. Terminar uma fase, com qualquer nota, libera a próxima. Rejogue para buscar mais estrelas.')+'</p><div class="jtr-bar" role="img" aria-label="'+pct+'% da trilha"><i style="width:'+pct+'%"></i></div></section>'+
    '<ol class="jtr">'+F.map((f,i)=>cabe(f,i)+li(f,i+1,E[f.s.id]>=1?'done':i===prox?'next':'lock')).join('')+'</ol>'+
    (B.length?'<h3 class="jtr-t">Bônus das suas anotações e cartões</h3><p class="jtr-d">Sempre liberadas. Aparecem quando você cria listas numeradas nas notas ou flashcards curtos.</p><ol class="jtr">'+B.map((f,i)=>li(f,i+1,E[f.s.id]>=1?'done':'next')).join('')+'</ol>':'')}; };
/* ===== QUEBRA-CABEÇA DE QUADRO: as células preenchidas dos seus quadros viram lacunas ===== */
Jg.quaSets=function(){ const L=[]; try{ Object.entries(Store.data.quadros||{}).forEach(([qid,q])=>{ if(!q||!Array.isArray(q.cols)) return; const cel=[];
      Qd.L(q).forEach((f,r)=>q.cols.forEach(c=>{ const t=String((q.cel||{})[c.k+'_'+r]||'').trim(); if(t.length>=3&&t.length<=180) cel.push({t:t,lab:f[0]+' · '+(c.n||'coluna'),lin:f[0],col:c.n||'coluna',key:c.k+'_'+r}); }));
      if(cel.length>=4) L.push({id:'qq-'+qid,nome:q.nome||'Meu quadro',desc:cel.length+' células preenchidas. Cada rodada tira até 6 e você devolve cada trecho ao lugar.',nota:'Vem do seu quadro. Para mudar o conteúdo, edite em Ferramentas › Quadros.',qid:qid,qn:q.nome||'Quadro',itens:()=>cel}); }); }catch(e){}
  return L; };
Jg.tileQua=function(){ const art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><rect x="40" y="20" width="110" height="46" rx="10" fill="#fff"/><rect x="170" y="20" width="110" height="46" rx="10" fill="#fff" opacity=".9"/><rect x="40" y="82" width="110" height="46" rx="10" fill="none" stroke="#D4F25A" stroke-width="3" stroke-dasharray="7 6"/><g transform="rotate(-6 225 105)"><rect x="170" y="82" width="110" height="46" rx="10" fill="#D4F25A"/><rect x="186" y="101" width="70" height="8" rx="4" fill="#140D3F" opacity=".7"/></g></svg>', L=Jg.quaSets();
  return '<section class="jt jt-qua"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Quebra-cabeça de quadro</h3><p>Trechos tirados dos seus quadros comparativos voltam para a célula certa: toque no trecho e depois na lacuna.</p>'+
    (L.length?'<ul>'+L.map(s=>'<li><button type="button" class="jp" data-jg="abrir:qua:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('qua',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>':
      '<ul><li><button type="button" class="jp" data-jg="irq"><span class="jp-t"><b>Preencha um quadro primeiro</b><small>Com pelo menos 4 células escritas em Ferramentas › Quadros, ele aparece aqui.</small></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li></ul>')+'</div></section>'; };
Jg.quaIni=function(s){ const vis={}, pool=Jg.rod(s.id,s.itens().filter(c=>vis[c.t]?false:(vis[c.t]=1)),6,c=>c.key);
  Jg.g={tipo:'qua',s:s,slots:pool.map(c=>({lab:c.lab,lin:c.lin,col:c.col,t:c.t,key:c.key,put:-1,ok:false,mal:false,errou:false})),bank:Jg.shuffle(pool.map(c=>({t:c.t,used:false}))),sel:-1,erros:0,antes:Jg.nivel()};
  Jg.tela('<div class="jg-hud"><span class="jg-chip" id="jg-t">0 erros</span></div><div class="qc-pg"><span id="qc-n"></span><i><b id="qc-b"></b></i></div><p class="jg-dica" id="jg-m" role="status" aria-live="polite">Toque num trecho e depois na lacuna onde ele vai.</p><div class="qc-bd" id="jg-ord"></div><div class="qc-bj"><h3 class="jg-st">Peças</h3><ul class="jg-ord" id="jg-bank"></ul><div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="qc">Conferir</button></div></div>');
  Jg.quaPinta(); };
Jg.quaPinta=function(){ const g=Jg.g, e=document.getElementById('jg-ord'), b=document.getElementById('jg-bank'); if(!g||g.tipo!=='qua'||!e||!b) return;
  const n=g.slots.length, p=g.slots.filter(x=>x.put>=0).length, sx=b.scrollLeft, sy=b.scrollTop;
  document.getElementById('qc-n').textContent=p+' de '+n+' peças encaixadas'; document.getElementById('qc-b').style.width=(100*p/n)+'%';
  e.innerHTML=Array.from(new Set(g.slots.map(x=>x.lin))).map(l=>'<section><h4>'+UI.esc(l)+'</h4>'+g.slots.map((x,i)=>x.lin!==l?'':'<button type="button" class="qc-sl'+(x.ok?' ok':'')+(x.mal?' no':'')+(x.put<0?' vz':'')+'" data-jg="s:'+i+'"'+(x.ok?' disabled':'')+' aria-label="'+UI.esc(x.lab)+': '+(x.put>=0?UI.esc(g.bank[x.put].t)+(x.ok?', certo':x.mal?', errado':''):'vazio')+'"><small>'+UI.esc(x.col)+'</small><span>'+(x.put>=0?UI.esc(g.bank[x.put].t):'Encaixe aqui')+'</span></button>').join('')+'</section>').join('');
  b.innerHTML=g.bank.map((x,k)=>x.used?'':'<li><button type="button" class="jg-oi'+(g.sel===k?' sel':'')+'" data-jg="p:'+k+'"><span class="jg-ot"><b>'+UI.esc(x.t)+'</b></span></button></li>').join('')||'<li><p class="jg-dica">Todos os trechos estão nas lacunas. Toque em Conferir.</p></li>'; b.scrollLeft=sx; b.scrollTop=sy; };
Jg.quaPick=function(k){ const g=Jg.g; if(!g||g.tipo!=='qua'||!g.bank[k]||g.bank[k].used) return; g.slots.forEach(x=>{ x.mal=false; }); g.sel=g.sel===k?-1:k; Jg.som('tick'); Jg.quaPinta(); };
Jg.quaSlot=function(i){ const g=Jg.g, x=g&&g.slots[i]; if(!g||g.tipo!=='qua'||!x||x.ok) return; g.slots.forEach(y=>{ y.mal=false; });
  if(g.sel>=0){ if(x.put>=0) g.bank[x.put].used=false; x.put=g.sel; g.bank[g.sel].used=true; g.sel=-1; } else if(x.put>=0){ g.bank[x.put].used=false; x.put=-1; }
  Jg.som('tick'); Jg.quaPinta(); };
Jg.quaConfere=function(){ const g=Jg.g; if(!g||g.tipo!=='qua') return; const m=document.getElementById('jg-m');
  if(g.slots.some(x=>x.put<0)){ m.className='jg-dica no'; m.textContent='Coloque todos os trechos antes de conferir.'; Jg.som('no'); return; }
  let c=0; g.slots.forEach(x=>{ if(x.ok){ c++; return; } if(g.bank[x.put].t===x.t){ x.ok=true; x.mal=false; c++; } else{ x.mal=true; x.errou=true; g.erros++; } });
  document.getElementById('jg-t').textContent=D.plural(g.erros,'erro','erros'); Jg.quaPinta();
  if(c===g.slots.length){ m.className='jg-dica ok'; m.innerHTML=Jg.svg('check','jg-ck')+'<span>Tudo no lugar.</span>'; Jg.som('ok'); Jg.burst(document.getElementById('jg-ord'),14); clearTimeout(Jg._to); Jg._to=Jg.to(Jg.quaFim,1000); return; }
  m.className='jg-dica no'; m.textContent=c+' de '+g.slots.length+' no lugar. Toque nos vermelhos para tirar o trecho e tente outro.'; Jg.som('no'); };
Jg.quaFim=function(){ const g=Jg.g; if(!g||g.tipo!=='qua') return; const n=g.slots.length, er=g.erros, xp=10+n*4+Math.max(0,15-3*er), est=er===0?3:er<=3?2:1, rec=Jg.grava(g.s.id,er,true,xp); Jg.ultQ={s:g.s,err:g.slots.filter(x=>x.errou)}; Jg.g=null;
  Jg.fimTela({titulo:est===3?'Quadro na ponta da língua':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'qua:'+g.s.id,nota:g.s.nota,reverT:'O quadro certo',stats:[['erros',er],['células',n]],
    rever:g.slots.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.lab)+'</b><span>'+UI.esc(x.t)+'</span></li>').join(''),
    extra:Jg.ultQ.err.length?'<button type="button" class="jg-btn g" id="jg-qf" data-jg="qf">Criar flashcards com o que errei</button>':''}); };
Jg.quaCartoes=function(){ const u=Jg.ultQ, b=document.getElementById('jg-qf'); if(!u||!b||b.disabled) return; Store.data.flashcards=Store.data.flashcards||{};
  u.err.forEach(x=>Fc.cria('jq_'+u.s.qid+'_'+x.key,u.s.qn+' — '+x.lab,x.t,'')); Store.save(); b.disabled=true; b.textContent='Cartões criados em Revisar › Flashcards'; };
/* ===== FORCA DO EDITAL: adivinhe o termo pela definição, letra a letra ===== */
Jg.forNorm=function(c){ return String(c).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase(); };
Jg.forOk=function(t){ if(!Jg.semCitacao(t)) return false; const n=Jg.forNorm(t).replace(/[^A-Z]/g,'').length; return n>=4&&n<=18&&String(t).length<=28; };
Jg.forSets=function(){ const L=Jg.SETS.mem.map(s=>{ const it=[]; s.pares.forEach((p,i)=>[[p[0],p[1]],[p[1],p[0]]].forEach((x,d)=>{ if(Jg.forOk(x[0])&&x[1].length<=160&&x[0]!==x[1]) it.push({t:x[0],h:x[1],k:i*2+d}); }));
    return {id:'f-'+s.id,nome:s.nome,desc:'Descubra o termo pela dica, letra a letra. Base: '+s.nome.toLowerCase()+'.',nota:s.nota,a:Jg.TERA[s.id]||'',itens:()=>it,n:it.length}; }).filter(s=>s.n>=5);
  try{ const F=Fc.todos().filter(c=>c.f&&c.v&&c.f.length<=160&&Jg.forOk(c.v)); if(F.length>=5) L.push({id:'f-fc',nome:'Meus flashcards',desc:'O verso do cartão é a palavra; a frente é a dica. Os erros voltam para Revisar.',nota:'',a:'',fc:true,n:F.length,itens:()=>F.map((c,k)=>({t:c.v,h:c.f,k:k,fid:c.id}))}); }catch(e){}
  return L; };
Jg.tileFor=function(){ const art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M40 120h38M59 120V30h60v16" opacity=".9"/></g><circle cx="119" cy="58" r="11" fill="none" stroke="#FF9BD2" stroke-width="5"/><g><rect x="160" y="100" width="26" height="6" rx="3" fill="#fff"/><rect x="194" y="100" width="26" height="6" rx="3" fill="#fff"/><rect x="228" y="100" width="26" height="6" rx="3" fill="#fff"/><rect x="262" y="100" width="26" height="6" rx="3" fill="#fff"/><text x="207" y="92" font-size="28" font-weight="800" text-anchor="middle" fill="#D4F25A" font-family="Inter,sans-serif">E</text></g></svg>', L=Jg.forSets();
  return '<section class="jt jt-for"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Forca do edital</h3><p>Uma dica aparece e você descobre o termo escolhendo letras. Seis erros encerram a palavra. Seus flashcards curtos também entram.</p><ul>'+
    L.map(s=>'<li><button type="button" class="jp" data-jg="abrir:for:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('for',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul></div></section>'; };
Jg.forIni=function(s){ const fila=Jg.rod(s.id,s.itens(),5,x=>x.k||x.t); Jg.g={tipo:'for',s:s,fila:fila,i:0,ac:0,xp:0,et:0,err:[],antes:Jg.nivel(),w:null}; Jg.forPerg(); };
Jg.forPerg=function(){ const g=Jg.g; if(!g||g.tipo!=='for') return; if(g.i>=g.fila.length) return Jg.forFim(); const it=g.fila[g.i]; g.w={it:it,ns:Jg.forNorm(it.t),u:{},erros:0,fim:false};
  const tec='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l=>'<button type="button" class="jg-k" id="jg-k'+l+'" data-jg="l:'+l+'">'+l+'</button>').join('');
  Jg.tela('<div class="jg-hud"><span class="jg-chip" id="jg-n">'+Jg.posTxt(g,'Palavra')+'</span><span class="jg-chip" id="jg-e">Erros 0 de 6</span></div><div class="jg-q"><small>Dica</small>'+UI.esc(it.h)+'</div><p class="jg-dica" id="jg-m" role="status" aria-live="polite">Escolha uma letra.</p><div class="jg-pal" id="jg-pal" role="img"></div><div class="jg-kb">'+tec+'</div>');
  Jg.forPinta(); };
Jg.forPinta=function(){ const g=Jg.g, w=g&&g.w, e=document.getElementById('jg-pal'); if(!w||!e) return; const L=Array.from(w.it.t), N=Array.from(w.ns); let aria='';
  e.innerHTML=L.map((ch,i)=>{ const n=N[i]||ch; if(/[A-Z]/.test(n)){ const v=w.u[n]||w.fim; aria+=v?ch.toUpperCase():' _ '; return '<span class="jg-lt'+(w.fim&&!w.u[n]?' no':'')+'">'+(v?UI.esc(ch.toUpperCase()):'')+'</span>'; } if(ch===' '){ aria+=' '; return '<span class="jg-lt sp"></span>'; } aria+=ch; return '<span class="jg-lt fx">'+UI.esc(ch)+'</span>'; }).join('');
  e.setAttribute('aria-label','Palavra: '+aria); };
Jg.forTecla=function(l){ const g=Jg.g, w=g&&g.w; if(!g||g.tipo!=='for'||!w||w.fim||w.u[l]||!/^[A-Z]$/.test(l)) return; w.u[l]=1; const k=document.getElementById('jg-k'+l), acerto=w.ns.indexOf(l)>=0; if(k){ k.disabled=true; k.classList.add(acerto?'ok':'no'); }
  if(!acerto){ w.erros++; g.et++; Jg.som('no'); document.getElementById('jg-e').textContent='Erros '+w.erros+' de 6'; } else Jg.som('tick');
  const ganhou=Array.from(w.ns).every(c=>!/[A-Z]/.test(c)||w.u[c]), perdeu=!ganhou&&w.erros>=6, m=document.getElementById('jg-m'); Jg.forPinta(); if(!ganhou&&!perdeu) return;
  w.fim=true; document.querySelectorAll('.jg-k').forEach(b=>{ b.disabled=true; });
  if(ganhou){ if(!w.it.re) g.ac++; g.xp+=6+(6-w.erros); m.className='jg-dica ok'; m.innerHTML=Jg.svg('check','jg-ck')+'<span>Isso: '+UI.esc(w.it.t)+'</span>'; Jg.som('ok'); Jg.burst(document.getElementById('jg-pal'),12); }
  else{ if(!w.it.re) g.err.push(w.it); const vol=Jg.retorna(g,w.it); m.className='jg-dica no'; m.textContent='Acabaram as tentativas. Era: '+w.it.t+(vol?' (volta daqui a pouco)':''); Jg.forPinta();
    if(g.s.fc&&!w.it.re){ const cd=(Store.data.flashcards||{})[w.it.fid]; if(cd){ cd.feita=''; Fc.responder(cd,'errei'); Store.save(); } } }
  clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; g.i++; Jg.forPerg(); },ganhou?1000:2000); };
Jg.forFim=function(){ const g=Jg.g; if(!g||g.tipo!=='for') return; const n=g.nb||g.fila.length, xp=g.xp+(n&&g.ac===n?10:0), est=g.ac===n&&g.et<=5?3:g.ac/n>=.6?2:1, rec=Jg.grava(g.s.id,g.ac,false,xp); Jg.ultF={s:g.s,err:g.err}; Jg.g=null;
  const nota=g.s.fc?(g.err.length?'Os cartões que você errou voltaram para a fila de Revisar.':'Você acertou todas: a fila de Revisar não mudou.'):g.s.nota;
  Jg.fimTela({titulo:est===3?'Palavras na ponta da língua':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'for:'+g.s.id,nota:nota,reverT:g.err.length?'Para rever':'',stats:[['acertos',g.ac],['erros de letra',g.et]],
    rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.t)+'</b><span>'+UI.esc(x.h)+'</span></li>').join(''),
    extra:(!g.s.fc&&g.err.length)?'<button type="button" class="jg-btn g" id="jg-ff" data-jg="ff">Criar flashcards com o que errei</button>':''}); };
Jg.forCartoes=function(){ const u=Jg.ultF, b=document.getElementById('jg-ff'); if(!u||!b||b.disabled) return; Store.data.flashcards=Store.data.flashcards||{};
  u.err.forEach(x=>Fc.cria('jf_'+u.s.id+'_'+x.k,x.h,x.t,u.s.a||'')); Store.save(); b.disabled=true; b.textContent='Cartões criados em Revisar › Flashcards'; };
/* ===== CAÇA-PALAVRAS TEMÁTICO: ache no quadro os termos de um assunto, guiada pelas dicas ===== */
Jg.CACD=[[0,1],[1,0],[1,1],[-1,1]];
Jg.cacNorm=function(t){ return Jg.forNorm(t).replace(/[^A-Z0-9]/g,''); };
Jg.semCitacao=function(t){ const s=String(t).trim(); return !(/[0-9§º°]/.test(s)||/^(art\b|arts\b|lei\b|cf\b|decreto\b|portaria\b|resolu)/i.test(s)); };
Jg.cacOk=function(t){ if(!Jg.semCitacao(t)) return false; const n=Jg.cacNorm(t).length; return n>=4&&n<=12&&String(t).length<=28; };
Jg.cacSets=function(){ const L=Jg.SETS.mem.map(s=>{ const it=[]; s.pares.forEach((p,i)=>[[p[0],p[1]],[p[1],p[0]]].forEach((x,d)=>{ if(Jg.cacOk(x[0])&&x[1].length<=160&&x[0]!==x[1]) it.push({t:x[0],h:x[1],k:i*2+d,par:i}); }));
    return {id:'c-'+s.id,nome:s.nome,desc:'Ache no quadro os termos pelas dicas. Base: '+s.nome.toLowerCase()+'.',nota:s.nota,a:Jg.TERA[s.id]||'',itens:()=>it,n:it.length}; }).filter(s=>s.n>=5);
  try{ const F=Fc.todos().filter(c=>c.f&&c.v&&c.f.length<=160&&Jg.cacOk(c.v)); if(F.length>=5) L.push({id:'c-fc',nome:'Meus flashcards',desc:'O verso do cartão é o termo escondido; a frente é a dica. Os cartões que pedirem dica voltam para Revisar.',nota:'',a:'',fc:true,n:F.length,itens:()=>F.map((c,k)=>({t:c.v,h:c.f,k:k,par:k,fid:c.id}))}); }catch(e){}
  return L; };
/* monta o quadro: até 6 termos, 4 direções (sem palavras de trás para frente), cruzando letras iguais */
Jg.cacGera=function(pool){ let melhor=null;
  for(let t=0;t<40;t++){ const esc=[], usados=[];
    Jg.shuffle(pool.slice()).forEach(it=>{ const w=Jg.cacNorm(it.t), h=Jg.cacNorm(it.h); if(esc.length>=6||esc.some(e=>e.it.par===it.par||Jg.cacNorm(e.it.h)===w||e.w===h)||usados.some(u=>u.indexOf(w)>=0||w.indexOf(u)>=0)) return; usados.push(w); esc.push({it:it,w:w}); });
    if(esc.length<4) return null;
    const n=Math.min(12,Math.max(9,esc.reduce((m,x)=>Math.max(m,x.w.length),0))), G=Array.from({length:n},()=>Array(n).fill('')), ws=[];
    esc.slice().sort((a,b)=>b.w.length-a.w.length).forEach(x=>{ const L=x.w.length;
      for(let k=0;k<150;k++){ const d=Jg.CACD[Math.floor(Math.random()*4)], dr=d[0], dc=d[1];
        const r0=dr===0?Math.floor(Math.random()*n):dr===1?Math.floor(Math.random()*(n-L+1)):L-1+Math.floor(Math.random()*(n-L+1)), c0=Math.floor(Math.random()*(n-L+1)), cells=[]; let ok=true;
        for(let i=0;i<L&&ok;i++){ const r=r0+dr*i, c=c0+dc*i, v=G[r][c]; if(v&&v!==x.w[i]) ok=false; else cells.push(r*n+c); }
        if(ok){ cells.forEach((q,i)=>{ G[Math.floor(q/n)][q%n]=x.w[i]; }); ws.push({it:x.it,w:x.w,sol:cells,ok:false,dica:false}); return; } } });
    if(!melhor||ws.length>melhor.ws.length) melhor={n:n,G:G,ws:ws};
    if(ws.length===esc.length) break; }
  if(!melhor||melhor.ws.length<4) return null;
  const dig=melhor.ws.some(x=>/\d/.test(x.w)), AB='AAAAEEEEIIIOOOUUSSRRTTNNLLCCDDMMPPVBGFHQJXZ'+(dig?'0123456789':'');
  melhor.G=melhor.G.map(l=>l.map(v=>v||AB[Math.floor(Math.random()*AB.length)])); Jg.shuffle(melhor.ws); return melhor; };
Jg.tileCac=function(){ const art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><g font-family="Inter,sans-serif" font-weight="800" font-size="20" fill="#fff" opacity=".9" text-anchor="middle">'+
    [0,1,2,3,4,5].map(c=>[0,1,2,3].map(r=>'<text x="'+(70+c*36)+'" y="'+(40+r*30)+'">'+'ASRTEOMNLPCDBIUG'[(c*5+r*3)%16]+'</text>').join('')).join('')+'</g><rect x="52" y="52" width="216" height="26" rx="13" fill="#D4F25A" opacity=".55" transform="rotate(0)"/></svg>', L=Jg.cacSets();
  return '<section class="jt jt-cac"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Caça-palavras temático</h3><p>Leia a dica e ache o termo no quadro, na horizontal, na vertical ou na diagonal: toque na primeira letra e depois na última. Seus flashcards curtos também entram.</p><ul>'+
    L.map(s=>'<li><button type="button" class="jp" data-jg="abrir:cac:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('cac',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul></div></section>'; };
Jg.cacIni=function(s){ const R=Jg.cacGera(s.itens());
  if(!R){ Jg.tela('<p class="jg-dica no">Há poucos termos neste assunto para montar o quadro.</p><div class="jg-bt"><button type="button" class="jg-btn g" data-foco data-jg="x">Voltar aos jogos</button></div>'); return; }
  Jg.g={tipo:'cac',s:s,n:R.n,G:R.G,ws:R.ws,sel:-1,erros:0,ach:0,cor:{},mal:null,trava:false,t0:Date.now(),antes:Jg.nivel()};
  Jg.tela('<div class="jg-hud"><span class="jg-chip" id="jg-t">0 erros</span><span class="jg-chip" id="jg-a"></span><span class="jg-chip" id="jg-tm">0:00</span></div>'+
    '<p class="jg-dica" id="jg-m" role="status" aria-live="polite">Toque na primeira letra do termo e depois na última. Termos de mais de uma palavra aparecem sem espaços.</p>'+
    '<div class="jg-cp" id="jg-cp" style="--n:'+R.n+'" role="group" aria-label="Quadro de letras"></div>'+
    '<div class="jg-bt"><button type="button" class="jg-btn g" data-jg="kd">Dica: marcar uma inicial (conta como um erro)</button></div>'+
    '<h3 class="jg-st">Termos para achar</h3><ul class="jg-rv" id="jg-cl"></ul>');
  clearInterval(Jg._iv); Jg._iv=setInterval(()=>{ const g=Jg.g, e=document.getElementById('jg-tm'); if(!g||g.tipo!=='cac'||!e) return; const q=Math.floor((Date.now()-g.t0)/1000); e.textContent=Jg.dueTempo(q); },1000);
  Jg.cacPinta(); };
Jg.cacPinta=function(){ const g=Jg.g, e=document.getElementById('jg-cp'), l=document.getElementById('jg-cl'); if(!g||g.tipo!=='cac'||!e||!l) return; const n=g.n, dc={};
  g.ws.forEach(w=>{ if(w.dica&&!w.ok) dc[w.sol[0]]=1; });
  e.innerHTML=g.G.map((lin,r)=>lin.map((ch,c)=>{ const i=r*n+c, ok=g.cor[i]!==undefined, mal=g.mal&&g.mal.indexOf(i)>=0;
    return '<button type="button" class="jg-ce'+(ok?' ok':'')+(g.sel===i?' sel':'')+(mal?' no':'')+(dc[i]?' dc':'')+'" data-jg="kc:'+i+'"'+(ok?' style="--c:'+g.cor[i]+'"':'')+' aria-label="Linha '+(r+1)+', coluna '+(c+1)+', '+ch+(ok?', parte de um termo achado':g.sel===i?', início selecionado':dc[i]?', inicial de um termo, dica':'')+'">'+ch+'</button>'; }).join('')).join('');
  l.innerHTML=g.ws.map((w,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(w.ok?w.it.t:w.it.h)+'</b><span>'+(w.ok?UI.esc(w.it.h):w.w.length+(/\d/.test(w.w)?' caracteres':' letras'))+(w.ok?'':(w.dica?' · inicial marcada':''))+'</span></li>').join('');
  document.getElementById('jg-t').textContent=D.plural(g.erros,'erro','erros'); document.getElementById('jg-a').textContent=g.ach+' de '+g.ws.length+' achados'; };
Jg.cacCel=function(i){ const g=Jg.g; if(!g||g.tipo!=='cac'||g.trava||i<0||i>=g.n*g.n) return; const n=g.n;
  if(g.sel<0){ g.sel=i; Jg.som('tick'); return Jg.cacPinta(); }
  if(g.sel===i){ g.sel=-1; return Jg.cacPinta(); }
  const r0=Math.floor(g.sel/n), c0=g.sel%n, dr=Math.floor(i/n)-r0, dc=i%n-c0;
  if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc))){ g.sel=i; Jg.som('tick'); return Jg.cacPinta(); }
  const L=Math.max(Math.abs(dr),Math.abs(dc))+1, sr=Math.sign(dr), sc=Math.sign(dc), cel=[]; let t='';
  for(let k=0;k<L;k++){ const q=(r0+sr*k)*n+(c0+sc*k); cel.push(q); t+=g.G[Math.floor(q/n)][q%n]; }
  const rv=t.split('').reverse().join(''), w=g.ws.find(x=>!x.ok&&(x.w===t||x.w===rv)), m=document.getElementById('jg-m'); g.sel=-1;
  if(w){ w.ok=true; g.ach++; const cor=Jg.COR[g.ws.indexOf(w)%4]; cel.forEach(q=>{ g.cor[q]=cor; }); Jg.cacPinta();
    m.className='jg-dica ok'; m.innerHTML=Jg.svg('check','jg-ck')+'<span><b>'+UI.esc(w.it.t)+'</b> = '+UI.esc(w.it.h)+'</span>'; Jg.som('ok'); Jg.burst(document.querySelector('.jg-ce[data-jg="kc:'+i+'"]'),10);
    if(g.ach===g.ws.length) Jg._to=Jg.to(Jg.cacFim,1100); return; }
  g.erros++; g.mal=cel; g.trava=true; Jg.cacPinta(); m.className='jg-dica no'; m.textContent='Essas letras não formam nenhum dos termos. Tente de novo.'; Jg.som('no');
  clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; g.mal=null; g.trava=false; Jg.cacPinta(); },800); };
Jg.cacDica=function(){ const g=Jg.g; if(!g||g.tipo!=='cac'||g.trava) return; const R=g.ws.filter(x=>!x.ok), w=Jg.shuffle(R.filter(x=>!x.dica))[0]||R[0]; if(!w) return; const m=document.getElementById('jg-m');
  if(!w.dica){ w.dica=true; g.erros++; if(g.s.fc){ const cd=(Store.data.flashcards||{})[w.it.fid]; if(cd){ cd.feita=''; Fc.responder(cd,'errei'); Store.save(); } } }
  g.sel=-1; Jg.cacPinta(); m.className='jg-dica'; m.textContent='A primeira letra do termo desta dica está marcada em amarelo: '+w.it.h; Jg.som('tick'); };
Jg.cacFim=function(){ const g=Jg.g; if(!g||g.tipo!=='cac') return; clearInterval(Jg._iv); const n=g.ws.length, er=g.erros, xp=10+n*5+Math.max(0,15-3*er), est=er===0?3:er<=3?2:1, rec=Jg.grava(g.s.id,er,true,xp), seg=Math.round((Date.now()-g.t0)/1000), err=g.ws.filter(x=>x.dica).map(x=>x.it);
  Jg.ultC={s:g.s,err:err}; Jg.g=null; const nota=g.s.fc?(err.length?'Os cartões em que você pediu dica voltaram para a fila de Revisar.':'Você não precisou de dicas: a fila de Revisar não mudou.'):g.s.nota;
  Jg.fimTela({titulo:est===3?'Olhar afiado':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'cac:'+g.s.id,nota:nota,reverT:'Os termos do quadro',stats:[['erros',er],['termos',n],['tempo',Jg.dueTempo(seg)]],
    rever:g.ws.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.it.t)+'</b><span>'+UI.esc(x.it.h)+'</span></li>').join(''),
    extra:(!g.s.fc&&err.length)?'<button type="button" class="jg-btn g" id="jg-cc" data-jg="cc">Criar flashcards com o que errei</button>':''}); };
Jg.cacCartoes=function(){ const u=Jg.ultC, b=document.getElementById('jg-cc'); if(!u||!b||b.disabled) return; Store.data.flashcards=Store.data.flashcards||{};
  u.err.forEach(x=>Fc.cria('jc_'+u.s.id+'_'+x.k,x.h,x.t,u.s.a||'')); Store.save(); b.disabled=true; b.textContent='Cartões criados em Revisar › Flashcards'; };
/* ===== DUELO CONTRA SI MESMA: enfrenta o recorde de qualquer jogo, com o fantasma do ritmo da última partida ===== */
Jg.DUE_TIPOS=['mem','tri','ord','ter','qua','for','cac'];
Jg.DUE_MENOR={mem:1,ord:1,qua:1,cac:1};
Jg.dueVt=function(men,v){ return men?D.plural(v,'erro','erros'):D.plural(v,'acerto','acertos'); };
Jg.dueTempo=function(s){ s=Math.round(s); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
Jg.dueSet=function(t,b,fixo){ return {id:'du-'+t+'-'+b.id,nome:b.nome,desc:'Enfrente o seu recorde em '+Jg.NOME[t]+'.',nota:b.nota||'',t:t,base:b,user:!!(b.user||b.fc||b.qid),fixo:!!fixo}; };
Jg.dueSets=function(){ const j=Jg.est(), rit=j.rit||{}, L=[];
  Jg.DUE_TIPOS.forEach(t=>{ (Jg.lista(t)||[]).forEach(b=>{ const fx=t==='tri'&&b.id==='t-raps'; if(j.rec[b.id]||fx) L.push(Jg.dueSet(t,b,fx)); }); });
  return L.sort((a,b)=>((rit[b.base.id]||{}).em||0)-((rit[a.base.id]||{}).em||0)); };
Jg.dueTxt=function(id){ const j=Jg.est(), r=j.rec[id.slice(7)], p=((j.duelo||{}).por||{})[id], U={ven:'vitória',emp:'empate',der:'derrota',ini:'primeiro recorde'};
  return (r?'Recorde a vencer: '+Jg.dueVt(r.menor,r.v):'Sem recorde: esta partida será o primeiro')+(p&&U[p.u]?' · último duelo: '+U[p.u]:''); };
Jg.dueComRec=function(){ const r=Jg.est().rec; return Jg.dueSets().filter(s=>r[s.base.id]); };
Jg.dueSorteio=function(){ const L=Jg.dueComRec(); if(L.length) Jg.act('abrir:duelo:'+L[Math.floor(Math.random()*L.length)].id); };
Jg.dueIni=function(s){ const j=Jg.est(), r=j.rec[s.base.id], f=(j.rit||{})[s.base.id];
  Jg.duelo={id:s.id,t:s.t,bid:s.base.id,alvo:r?{v:r.v,menor:!!r.menor}:null,fan:(f&&Array.isArray(f.p)&&f.p.length>1)?{t:f.t,v:f.v,p:f.p}:null};
  Jg.INI(s.t,s.base); };
/* estado comum dos jogos: progresso (0 a 1) e pontuação na mesma unidade do recorde */
Jg.dueEstado=function(){ const g=Jg.g; if(!g) return null; let p=0, v=0;
  if(g.tipo==='mem'){ p=g.feitas/g.pares.length; v=Math.max(0,g.tent-g.feitas); }
  else if(g.tipo==='tri'){ p=g.i/g.fila.length; v=g.ac; }
  else if(g.tipo==='ord'){ const k=g.o.filter(x=>x.ok).length; p=k/g.o.length; v=Math.max(0,g.tent-(k===g.o.length?1:0)); }
  else if(g.tipo==='ter'){ p=g.i/g.fila.length; v=g.ac; }
  else if(g.tipo==='qua'){ p=g.slots.filter(x=>x.ok).length/g.slots.length; v=g.erros; }
  else if(g.tipo==='for'){ p=(g.i+(g.w&&g.w.fim?1:0))/g.fila.length; v=g.ac; }
  else if(g.tipo==='cac'){ p=g.ach/g.ws.length; v=g.erros; }
  else return null;
  return {p:Math.min(1,Math.max(0,p)),v:v}; };
Jg.fanEm=function(f,s){ const P=f.p; if(s>=f.t) return {p:100,v:f.v}; let a=P[0], b=P[P.length-1];
  for(let i=0;i<P.length;i++){ if(P[i][0]<=s) a=P[i]; else{ b=P[i]; break; } }
  const d=b[0]-a[0], k=d>0?Math.min(1,(s-a[0])/d):0; return {p:a[1]+(b[1]-a[1])*k,v:a[2]}; };
/* gravação do ritmo: toda partida grava, para virar o fantasma da próxima */
Jg.recIni=function(t,s){ clearInterval(Jg._ivR); Jg.recG={bid:s.id,t:t,t0:Date.now(),pts:[[0,0,0]],k:1,n:0}; Jg.duePainel(); Jg._ivR=setInterval(Jg.recTick,500); };
Jg.recTick=function(){ const R=Jg.recG, g=Jg.g; if(!R||!g||g.tipo!==R.t||Jg.pz) return; const e=Jg.dueEstado(); if(!e) return; const sg=(Date.now()-R.t0)/1000; R.n++;
  if(R.n%(2*R.k)===0){ R.pts.push([Math.round(sg),Math.round(e.p*100),e.v]); if(R.pts.length>240){ R.pts=R.pts.filter((x,i)=>i%2===0); R.k*=2; } }
  Jg.dueDesenha(sg,e); };
Jg.duePainel=function(){ const d=Jg.duelo, o=document.getElementById('jogo'); if(!d||!o||document.getElementById('jd')) return; const A=d.alvo, F=d.fan, men=!!Jg.DUE_MENOR[d.t];
  const meta=(A?'Recorde a vencer: '+Jg.dueVt(A.menor,A.v)+'.':'Sem recorde ainda: esta partida será o primeiro.')+(F?' Fantasma: '+Jg.dueTempo(F.t)+'.':' Sem fantasma ainda: esta partida grava o ritmo para o próximo duelo.');
  const h=document.createElement('div'); h.id='jd'; h.className='jd';
  h.innerHTML='<p class="jd-meta">'+UI.esc(meta)+'</p><div class="jd-r"><span class="jd-l">Você</span><div class="jd-bar" aria-hidden="true"><i id="jd-v"></i></div><b id="jd-vv" aria-hidden="true">'+Jg.dueVt(men,0)+'</b></div>'+
    (F?'<div class="jd-r g"><span class="jd-l">Fantasma</span><div class="jd-bar" aria-hidden="true"><i id="jd-g"></i></div><b id="jd-gv" aria-hidden="true">'+Jg.dueVt(men,0)+'</b></div>':'')+'<p class="jd-st" id="jd-st" role="status" aria-live="polite"></p>';
  const hd=o.querySelector('.jg-h'); if(hd) hd.insertAdjacentElement('afterend',h); };
Jg.dueDesenha=function(sg,e){ const d=Jg.duelo, bv=document.getElementById('jd-v'); if(!d||!bv) return; const men=!!Jg.DUE_MENOR[d.t];
  bv.style.width=(e.p*100).toFixed(1)+'%'; document.getElementById('jd-vv').textContent=Jg.dueVt(men,e.v); if(!d.fan) return;
  const f=Jg.fanEm(d.fan,sg), bg=document.getElementById('jd-g'); if(!bg) return; bg.style.width=f.p.toFixed(1)+'%'; document.getElementById('jd-gv').textContent=Jg.dueVt(men,f.v);
  const dp=e.p*100-f.p, k=dp>3?'a':dp<-3?'b':'e', st=document.getElementById('jd-st'); if(st&&st.dataset.k!==k){ st.dataset.k=k; st.textContent=k==='a'?'Você está à frente do fantasma.':k==='b'?'O fantasma está à frente.':'Vocês estão emparelhados.'; } };
(function(){
  const I0=Jg.INI; Jg.INI=function(t,s){ if(t==='duelo') return I0(t,s); const r=I0(t,s); Jg.recIni(t,s); return r; };
  const F0=Jg.fecha; Jg.fecha=function(sil){ clearInterval(Jg._ivR); Jg.recG=null; Jg.duelo=null; return F0.call(Jg,sil); };
  const G0=Jg.grava; Jg.grava=function(id,valor,menor,xp){ Jg._ult={id:id,valor:valor,menor:!!menor}; return G0.apply(Jg,arguments); };
  const T0=Jg.fimTela; Jg.fimTela=function(o){ let r=null; try{ r=Jg.dueFecha(o); }catch(e){ r=null; } T0.call(Jg,o); try{ Jg.dueMostra(r); }catch(e){} };
})();
/* fim da partida: grava o ritmo (novo fantasma) e, se for duelo, decide o resultado */
Jg.dueFecha=function(o){ clearInterval(Jg._ivR); const R=Jg.recG, U=Jg._ult, k=String(o.de).split(':')[1], d=Jg.duelo; Jg.recG=null; Jg._ult=null;
  if(!R||!U||R.bid!==k||U.id!==k) return null;
  const j=Jg.est(), T=Math.round((Date.now()-R.t0)/1000), pts=(R.pts[R.pts.length-1][0]>=T?R.pts.slice(0,-1):R.pts).concat([[T,100,U.valor]]), duelo=!!(d&&d.bid===k), fan=duelo?d.fan:null, alvo=duelo?d.alvo:null; let r=null;
  if(duelo){ const men=!!U.menor; let u, est, bonus, df=0, rap=null;
    if(!alvo){ u='ini'; est=2; bonus=5; }
    else{ df=men?alvo.v-U.valor:U.valor-alvo.v; rap=fan?T<fan.t:null;
      if(df>0||(df===0&&rap)){ u='ven'; est=3; bonus=15; } else if(df===0){ u='emp'; est=2; bonus=5; } else{ u='der'; est=1; bonus=0; } }
    const du=j.duelo=(j.duelo&&typeof j.duelo==='object'&&!Array.isArray(j.duelo))?j.duelo:{}; du.v=du.v||0; du.e=du.e||0; du.d=du.d||0; du.seq=du.seq||0; du.ms=du.ms||0; du.por=du.por||{};
    const pi=du.por[d.id]=du.por[d.id]||{n:0,v:0}; pi.n++; pi.u=u;
    if(u==='ven'){ du.v++; pi.v++; du.seq++; du.ms=Math.max(du.ms,du.seq); } else if(u==='emp'){ du.e++; du.seq=0; } else if(u==='der'){ du.d++; du.seq=0; }
    j.est=j.est||{}; if((j.est[d.id]||0)<est) j.est[d.id]=est;
    j.xp+=bonus; o.xp+=bonus;
    r={u:u,df:df,rap:rap,alvo:alvo,fan:fan,men:men,valor:U.valor,T:T,pts:pts,bonus:bonus,id:d.id}; }
  j.rit=(j.rit&&typeof j.rit==='object'&&!Array.isArray(j.rit))?j.rit:{}; j.rit[k]={t:T,v:U.valor,p:pts,em:Date.now()}; Store.save(); return r; };
Jg.dueMostra=function(r){ if(!r) return; const fim=document.querySelector('.jg-fim'); if(!fim) return; const men=r.men, f=r.fan;
  const TI={ven:'Vitória no duelo',emp:'Empate com o recorde',der:'O recorde ganhou desta vez',ini:'Primeiro recorde registrado'};
  const PQ=r.u==='ini'?'Você ainda não tinha recorde neste jogo: esta partida passa a ser o primeiro.':r.u==='ven'?(r.df>0?'Você superou o recorde.':'Você igualou o recorde e terminou antes do fantasma.'):r.u==='emp'?(f?'Você igualou o recorde, mas não terminou antes do fantasma.':'Você igualou o recorde. Sem fantasma, o empate não se desfaz.'):'Ficou abaixo do recorde. Tente de novo: o ritmo desta partida será o novo fantasma.';
  const L1=r.alvo?'Recorde: '+Jg.dueVt(men,r.alvo.v)+' · Você: '+Jg.dueVt(men,r.valor):'Você: '+Jg.dueVt(men,r.valor);
  const L2=f?'Fantasma: '+Jg.dueTempo(f.t)+' · Você: '+Jg.dueTempo(r.T)+' ('+(r.T<f.t?(f.t-r.T)+' s mais rápido':r.T>f.t?(r.T-f.t)+' s mais lento':'mesmo tempo')+')':'Sem fantasma nesta partida. O ritmo dela ficou gravado para o próximo duelo.';
  const TT=Math.max(r.T,f?f.t:0,1), pl=a=>a.map(q=>(q[0]/TT*300).toFixed(1)+','+(62-q[1]/100*56).toFixed(1)).join(' ');
  const sv='<svg class="jd-sp" viewBox="0 0 300 68" role="img" aria-label="Seu ritmo comparado ao do fantasma, do início ao fim da partida">'+(f?'<polyline class="g" points="'+pl(f.p)+'"/>':'')+'<polyline class="v" points="'+pl(r.pts)+'"/></svg>';
  const h='<section class="jd-fim '+r.u+'" aria-label="Resultado do duelo"><p class="ln">'+UI.esc(PQ)+'</p><p>'+UI.esc(L1)+'</p><p>'+UI.esc(L2)+'</p>'+sv+'<p class="jd-lg"><span>Você</span>'+(f?'<span class="g">Fantasma</span>':'')+'</p>'+(r.bonus?'<p>+'+r.bonus+' XP de bônus do duelo.</p>':'')+'</section>';
  const t=fim.querySelector('.jg-ft'); if(t) t.textContent=TI[r.u]; const st=fim.querySelector('.jg-sts'); if(st) st.insertAdjacentHTML('beforebegin',h);
  const b=fim.querySelector('[data-foco]'); if(b){ b.dataset.jg='ini:duelo:'+r.id; b.textContent='Novo duelo'; } };
/* cartão da aba Jogar e bloco do Placar */
Jg.tileDuelo=function(){ const L=Jg.dueComRec(), art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><rect x="30" y="36" width="260" height="22" rx="11" fill="#fff" opacity=".16"/><rect x="30" y="36" width="168" height="22" rx="11" fill="#fff" opacity=".5"/><circle cx="198" cy="47" r="14" fill="#fff" opacity=".8"/><rect x="30" y="92" width="260" height="22" rx="11" fill="#fff" opacity=".16"/><rect x="30" y="92" width="212" height="22" rx="11" fill="#D4F25A"/><circle cx="242" cy="103" r="14" fill="#D4F25A" stroke="#140D3F" stroke-width="3"/></svg>';
  return '<section class="jt jt-duelo"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Duelo contra si mesma</h3><p>Escolha um jogo que você já jogou e enfrente o seu recorde, com um fantasma que repete o ritmo da última partida. Vence quem fizer melhor; no empate, quem terminar antes.</p>'+
    (L.length?'<button type="button" class="jd-sort" data-jg="dsort">Sortear um duelo</button><ul>'+L.slice(0,8).map(s=>'<li><button type="button" class="jp" data-jg="abrir:duelo:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(Jg.NOME[s.t])+'</small><em>'+UI.esc(Jg.dueTxt(s.id))+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>'+(L.length>8?'<p class="jd-mais">Mostrando os 8 jogos mais recentes, de '+L.length+'.</p>':''):
      '<p class="jd-vz">Jogue qualquer jogo uma vez. O recorde dele passa a aparecer aqui para você enfrentar.</p>')+'</div></section>'; };
Jg.duePlacar=function(){ const du=Jg.est().duelo||{}, por=du.por||{}; let L=[]; try{ L=Jg.dueSets().filter(s=>por[s.id]&&por[s.id].n); }catch(e){}
  return '<section class="jr"><h3>Duelos</h3>'+(L.length?'<ul>'+L.map((s,i)=>'<li><span class="jr-m" aria-hidden="true">'+Jg.mancha(i*17+5,'#5F46E7',.9)+'</span><span class="jr-t"><b>'+UI.esc(s.nome)+'</b><small>Duelo · '+UI.esc(Jg.NOME[s.t])+'</small></span><em>'+D.plural(por[s.id].v||0,'vitória','vitórias')+' em '+D.plural(por[s.id].n,'duelo','duelos')+'</em></li>').join('')+'</ul>'+
    '<p class="jr-n">'+D.plural(du.v||0,'vitória','vitórias')+', '+D.plural(du.e||0,'empate','empates')+' e '+D.plural(du.d||0,'derrota','derrotas')+'. Sequência de vitórias: '+(du.seq||0)+' (maior: '+(du.ms||0)+').</p>':
    '<p class="jr-v">Nenhum duelo ainda. Na aba Jogar, escolha um jogo e enfrente o seu recorde.</p>')+'</section>'; };

/* ===== DESLIZE: uma afirmação tirada das alternativas do banco; direita = verdadeira, esquerda = falsa ===== */
Jg.NOME.des='Deslize';
Jg._lista0=Jg.lista; Jg.lista=function(t){ return t==='des'?Jg.desSets():Jg._lista0(t); };
Jg._INI0=Jg.INI; Jg.INI=function(t,s){ return t==='des'?Jg.desIni(s):Jg._INI0(t,s); };
Jg.DES_NEG=/incorret|exceto|falsa|falha|n[aã]o (?:é|est[aá]|se|ocorre|pode|deve|apresenta|estabelece|mant[eé]m|corresponde|h[aá]|tem|possui)\b/i;
Jg.desBase=function(){ return Jg.terBancoSets().filter(s=>s.banco); };
/* sorteia os cartões em rodízio entre os temas (nunca dois seguidos do mesmo tema, se houver mais de um), dando preferência aos menos vistos */
Jg.desRod=function(L,n){ const V=Jg.est().dv||{}, F=Jg.shuffle(L.map(s=>Jg.shuffle(s.itens().filter(x=>x.q.length<=450&&!Jg.DES_NEG.test(x.q)&&!Jg.NEG2.test(x.q))).sort((a,b)=>(V[a.k]||0)-(V[b.k]||0)))), out=[];
  for(let r=0;out.length<n;r++){ let any=false; F.forEach(f=>{ if(out.length<n&&f[r]){ out.push(f[r]); any=true; } }); if(!any) break; } return out; };
Jg.desSets=function(){ const B=Jg.desBase(); if(!B.length) return []; const nota='Vem do banco de questões da plataforma. O gabarito é o do banco: em caso de dúvida, confira na prova original.', L=[
    {id:'d-mix',nome:'Mistura de assuntos',desc:'Um assunto diferente a cada cartão, de todos os eixos.',nota:nota,sets:()=>Jg.desBase()}];
  ['esp','pol','por'].forEach(e=>{ if(Data.eixos[e]&&B.filter(x=>x.eixo===e).length>1) L.push({id:'d-e-'+e,nome:Data.eixos[e].curto,desc:'Assuntos misturados deste eixo.',nota:nota,sets:()=>Jg.desBase().filter(x=>x.eixo===e)}); });
  B.forEach(x=>L.push({id:'d-'+x.a,nome:x.nome,desc:x.desc.replace(/ Escolha.*$/,''),nota:nota,sets:()=>[x],banco:true,eixo:x.eixo})); return L; };
Jg.desItem=function(s){ return '<li><button type="button" class="jp" data-jg="abrir:des:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('des',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>'; };
Jg.tileDes=function(){ const L=Jg.desSets(); if(!L.length) return ''; const art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><g transform="rotate(-9 160 80)"><rect x="96" y="22" width="128" height="104" rx="16" fill="#fff" opacity=".35"/></g><g transform="rotate(7 160 80)"><rect x="96" y="22" width="128" height="104" rx="16" fill="#fff" opacity=".95"/><rect x="114" y="46" width="92" height="8" rx="4" fill="#140D3F" opacity=".7"/><rect x="114" y="64" width="70" height="8" rx="4" fill="#140D3F" opacity=".4"/></g><path d="M44 78h36m-12-12l12 12-12 12" fill="none" stroke="#D4F25A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" transform="translate(196 0)"/><path d="M80 78H44m12-12L44 78l12 12" fill="none" stroke="#FF8FB1" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>', g={}, B=L.filter(s=>s.banco);
  B.forEach(s=>{ (g[s.eixo]=g[s.eixo]||[]).push(s); });
  return '<section class="jt jt-des"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Deslize</h3><p>Um cartão com uma afirmação tirada das alternativas das questões: deslize para a direita se for verdadeira e para a esquerda se for falsa. Cada rodada alterna os assuntos.</p><ul>'+L.filter(s=>!s.banco).map(Jg.desItem).join('')+'</ul>'+
    (B.length?'<details class="jd-bq"><summary>Por assunto ('+B.length+' temas)</summary>'+Object.keys(g).map(k=>'<h4>'+UI.esc(Data.eixos[k].curto)+'</h4><ul>'+g[k].map(Jg.desItem).join('')+'</ul>').join('')+'</details>':'')+'</div></section>'; };
Jg.desIni=function(s){ const base=Jg.desRod(s.sets(),12);
  if(base.length<4){ Jg.tela('<p class="jg-dica">Ainda não há questões suficientes neste tema.</p>'); return; }
  const v=Jg.shuffle(base.map((_,i)=>i<Math.ceil(base.length/2))), fila=base.map((it,i)=>({q:it.q,k:it.k,c:it.c,ok:v[i],t:v[i]?it.c:it.pool[Math.floor(Math.random()*it.pool.length)]}));
  Jg.g={tipo:'des',s:s,fila:fila,i:0,ac:0,err:[],antes:Jg.nivel(),lock:false}; Jg.desPerg(); };
Jg.desPerg=function(){ const g=Jg.g; if(!g||g.tipo!=='des') return; if(g.i>=g.fila.length) return Jg.desFim(); const it=g.fila[g.i]; g.cur=it; g.lock=false;
  Jg.tela('<div class="jg-hud"><span class="jg-chip">'+Jg.posTxt(g,'Cartão')+'</span><span class="jg-chip" id="jg-a">'+D.plural(g.ac,'acerto','acertos')+'</span></div>'+
    '<div class="ds-ar" aria-hidden="true"><span>← Falsa</span><span>Verdadeira →</span></div>'+
    '<div class="ds-card" id="ds-card"><div class="ds-q"><small>Questão</small><p class="ds-e">'+UI.esc(it.q)+'</p></div><small>Afirmação</small><p class="ds-t">'+UI.esc(it.t)+'</p><i class="ds-l f" aria-hidden="true">FALSA</i><i class="ds-l v" aria-hidden="true">VERDADEIRA</i></div>'+
    '<div class="ds-pe"><p class="jg-dica" id="jg-m" role="status" aria-live="polite">Deslize o cartão ou use os botões.</p>'+
    '<div class="ds-bt"><button type="button" class="jg-btn g" id="ds-b0" data-jg="d:0">Falsa</button><button type="button" class="jg-btn" id="ds-b1" data-jg="d:1">Verdadeira</button></div></div>');
  const c=document.getElementById('ds-card'); if(!c) return; let x0=null, dx=0;
  c.addEventListener('pointerdown',e=>{ if(g.lock) return; x0=e.clientX; dx=0; try{ c.setPointerCapture(e.pointerId); }catch(_){} c.style.transition='none'; });
  c.addEventListener('pointermove',e=>{ if(x0===null) return; dx=e.clientX-x0; c.style.transform='translateX('+dx+'px) rotate('+(dx/18)+'deg)'; c.style.setProperty('--v',Math.min(1,Math.max(0,dx/90))); c.style.setProperty('--f',Math.min(1,Math.max(0,-dx/90))); });
  const solta=()=>{ if(x0===null) return; const d=dx; x0=null; c.style.transition=''; c.style.transform=''; c.style.removeProperty('--v'); c.style.removeProperty('--f'); if(Math.abs(d)>=90) Jg.desResp(d>0?1:0); };
  c.addEventListener('pointerup',solta); c.addEventListener('pointercancel',()=>{ dx=0; solta(); }); };
Jg.desResp=function(v){ const g=Jg.g; if(!g||g.tipo!=='des'||g.lock) return; g.lock=true; const it=g.cur, ok=(v===1)===it.ok, m=document.getElementById('jg-m'), c=document.getElementById('ds-card');
  const j=Jg.est(); (j.dv=j.dv||{})[it.k]=Date.now();
  [0,1].forEach(k=>{ const b=document.getElementById('ds-b'+k); if(b) b.disabled=true; }); if(c){ c.classList.add(ok?'ok':'no',v===1?'rv':'rf'); }
  if(ok){ if(!it.re) g.ac++; m.className='jg-dica ok'; m.innerHTML='<strong>'+Jg.svg('check','jg-ck')+'Certo!</strong><span>Era '+(it.ok?'verdadeira':'falsa')+'.</span>'+(it.ok?'':'<span class="ds-c"><small>O certo era</small>'+UI.esc(it.c)+'</span>'); Jg.som('ok'); if(c) Jg.burst(c,10); const a=document.getElementById('jg-a'); if(a) a.textContent=D.plural(g.ac,'acerto','acertos'); }
  else{ if(!it.re) g.err.push(it); const vol=Jg.retorna(g,it); m.className='jg-dica no'; m.innerHTML='<strong>Não foi dessa vez</strong><span>Era '+(it.ok?'verdadeira':'falsa')+'.'+(vol?' Volta daqui a pouco.':'')+'</span>'+(it.ok?'':'<span class="ds-c"><small>O certo era</small>'+UI.esc(it.c)+'</span>')+Jg.desPq(it.k); Jg.som('no'); }
  clearTimeout(Jg._to); g.esp=false;
  const segue=()=>{ if(Jg.g!==g) return; g.esp=false; if(c) c.classList.add('sai'); Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; g.i++; Jg.desPerg(); },220); };
  if(ok){ Jg._to=Jg.to(segue,it.ok?900:Math.min(6000,2400+it.c.length*30)); return; }
  const bt=document.querySelector('#jogo .ds-bt'); if(!bt){ Jg._to=Jg.to(segue,6000); return; }
  g.esp=true; g.segue=()=>{ if(!g.esp) return; g.esp=false; segue(); };
  bt.innerHTML='<button type="button" class="jg-btn ds-ct" id="ds-ct">Continuar</button>'; const k=document.getElementById('ds-ct'); k.onclick=g.segue; try{ k.focus({preventScroll:true}); }catch(_){} };
/* justificativa da questão, quando houver */
Jg.desPq=function(k){ let q=(Store.data.questoes||{})[k]; if(!q||!q.j){ const B=window.BANCO_QUESTOES; q=B&&Array.isArray(B.questoes)&&B.questoes.find(x=>x&&x.id===k); }
  return q&&q.j?'<span class="ds-c"><small>Por quê</small>'+UI.esc(q.j)+'</span>':''; };
/* flashcards dos erros que não entram no caderno */
Jg.desCartoes=function(g){ const fim=document.querySelector('.jg-fim'), Q=Store.data.questoes||{}, L=g.err.filter(x=>!Q[x.k]); if(!fim||!L.length) return;
  const b=document.createElement('button'); b.type='button'; b.className='jg-btn g ds-fc'; b.textContent='Criar '+D.plural(L.length,'flashcard','flashcards')+' dos erros';
  b.onclick=()=>{ L.forEach(x=>Jg.cartaoErro('jg_'+g.s.id+'_'+x.k,'Verdadeiro ou falso? '+x.t+' (Questão: '+x.q+')',x.ok?'Verdadeiro.':'Falso. O certo é: '+x.c,g.s.a||'')); Store.save(); b.disabled=true; b.textContent='Flashcards salvos'; };
  fim.appendChild(b); };
/* teclado: ← falsa, → verdadeira, Enter continua */
document.addEventListener('keydown',e=>{ const g=Jg.g; if(!document.getElementById('jogo')||!g||g.tipo!=='des'||Jg.pz||e.repeat||e.metaKey||e.ctrlKey||e.altKey) return;
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!g.lock){ e.preventDefault(); Jg.desResp(e.key==='ArrowRight'?1:0); }
  else if(e.key==='Enter'&&g.esp&&e.target.tagName!=='BUTTON'){ e.preventDefault(); g.segue(); } });
Jg.desFim=function(){ const g=Jg.g; if(!g||g.tipo!=='des') return; const n=g.nb||g.fila.length, xp=g.ac*3+(n&&g.ac===n?10:0), p=n?g.ac/n:0, est=p>=.85?3:p>=.6?2:1, rec=Jg.grava(g.s.id,g.ac,false,xp); Jg.g=null;
  Jg.fimTela({titulo:est===3?'Olho clínico':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'des:'+g.s.id,nota:g.s.nota,reverT:g.err.length?'Para rever':'',
    stats:[['acertos',g.ac],['erros',g.err.length]],
    rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.t)+'</b><span>'+(x.ok?'Era verdadeira':'Era falsa · certo: '+UI.esc(x.c))+'</span></li>').join(''),extra:''}); Jg.desCartoes(g); };

/* ===== QUEM SOU EU: as pistas vêm da mais difícil para a mais fácil; quanto antes acertar, mais XP ===== */
Jg.NOME.qso='Quem sou eu';
Jg._lista1=Jg.lista; Jg.lista=function(t){ return t==='qso'?Jg.qsoSets():Jg._lista1(t); };
Jg._INI1=Jg.INI; Jg.INI=function(t,s){ return t==='qso'?Jg.qsoIni(s):Jg._INI1(t,s); };
Jg.QSO_ORD=[6,2,3,4,1,0,5]; /* campos do quadro, do mais difícil (limites e críticas) ao mais fácil (conceitos-chave) */
Jg.qsoComPool=function(L){ const nomes=L.map(x=>x.r); return L.map(x=>({r:x.r,cl:x.cl,pool:nomes.filter(n=>n!==x.r)})); };
Jg.qsoAut=function(){ const m=Jg.SETS.mem.find(x=>x.id==='m-psico'); if(!m) return [];
  return Jg.qsoComPool(m.pares.map(p=>({r:p[0],cl:['Minha definição: '+p[1]+'.',p[0].trim().includes(' ')?'Meu nome tem '+p[0].trim().split(/\s+/).length+' palavras.':'Meu nome é uma palavra de '+p[0].trim().length+' letras.','Começo com \"'+p[0][0]+'\".']}))); };
Jg.qsoNor=function(){ const n=Jg.SETS.mem.find(s=>s.id==='m-norma'); if(!n) return [];
  return Jg.qsoComPool(n.pares.map(p=>{ const t=p[0], tp=t.split(/[ ,]/)[0], an=(t.match(/(?:19|20)\d\d/g)||[]).pop(), nu=tp==='Constituição'?'':(t.match(/\d[\d.]*(?:\/\d{4})?/)||[''])[0];
    return {r:t,cl:['Eu regulo: '+p[1]+'.','Sou do tipo "'+tp+'"'+(an?', de '+an:'')+'.',nu?(d=>d.length>2?'Meu número termina em \"'+d.slice(-2)+'\".':'Meu número tem '+D.plural(d.length,'algarismo','algarismos')+'.')(nu.split('/')[0].replace(/\D/g,'')):'Meu nome começa com "'+t[0]+'".']}; })); };
Jg.qsoQuad=function(){ const out=[]; try{ Object.entries(Store.data.quadros||{}).forEach(([qid,q])=>{ if(!q||!Array.isArray(q.cols)) return; const it=[];
    q.cols.forEach(c=>{ const nm=String(c.n||'').trim(); if(!nm) return; const re=new RegExp(nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'), cl=[];
      Qd.ord(q).forEach(r=>{ const t=String((q.cel||{})[c.k+'_'+r]||'').trim(); if(t.length>=3&&t.length<=180&&cl.length<5) cl.push(Qd.L(q)[r][0]+': '+t.replace(re,'___')); });
      if(cl.length>=3) it.push({r:nm,cl:cl}); });
    if(it.length>=4) out.push({id:'qs-'+qid,nome:q.nome||'Meu quadro',desc:(Array.isArray(q.linhas)?D.plural(it.length,'item','itens'):D.plural(it.length,'abordagem','abordagens'))+' com pistas tiradas do seu quadro.',nota:'Vem do seu quadro. Para mudar o conteúdo, edite em Ferramentas › Quadros.',itens:()=>Jg.qsoComPool(it)}); }); }catch(e){}
  return out; };
Jg.qsoSets=function(){ const A=Jg.qsoAut(), N=Jg.qsoNor(), L=[];
  if(A.length>=4) L.push({id:'qs-aut',nome:'Psicopatologia',desc:'Pistas sobre uma alteração: adivinhe o termo.',nota:'Confira as definições em Dalgalarrondo.',itens:()=>A});
  if(N.length>=4) L.push({id:'qs-nor',nome:'Normas',desc:'O que a norma regula, tipo e ano: adivinhe qual é.',nota:'Confira o texto vigente de cada norma em Ferramentas › Normas.',itens:()=>N});
  Jg.qsoQuad().forEach(x=>L.push(x));
  if(L.length>1) L.unshift({id:'qs-mix',nome:'Mistura',desc:'Psicopatologia, normas e abordagens dos seus quadros, em rodízio.',nota:'',mix:true,itens:()=>[]});
  return L; };
Jg.tileQso=function(){ const L=Jg.qsoSets(); if(!L.length) return ''; const art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><circle cx="160" cy="62" r="30" fill="#fff" opacity=".95"/><path d="M100 128c4-30 26-44 60-44s56 14 60 44z" fill="#fff" opacity=".95"/><text x="160" y="76" text-anchor="middle" font-size="40" font-weight="900" fill="#140D3F">?</text><rect x="40" y="36" width="52" height="10" rx="5" fill="#D4F25A"/><rect x="40" y="56" width="38" height="10" rx="5" fill="#fff" opacity=".6"/><rect x="40" y="76" width="24" height="10" rx="5" fill="#fff" opacity=".35"/></svg>';
  return '<section class="jt jt-qso"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Quem sou eu</h3><p>As pistas aparecem uma a uma, da mais difícil para a mais fácil. Acerte o autor, a norma ou a abordagem antes de todas aparecerem: quanto antes, mais XP.</p><ul>'+
    L.map(s=>'<li><button type="button" class="jp" data-jg="abrir:qso:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('qso',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul></div></section>'; };
/* sorteia em rodízio entre os temas (nunca dois seguidos do mesmo tema, havendo mais de um), os menos vistos primeiro */
Jg.qsoRod=function(L,n){ const V=Jg.est().qv||{}, F=Jg.shuffle(L.map(s=>Jg.shuffle(s.itens().slice()).sort((a,b)=>(V[a.r]||0)-(V[b.r]||0)))), out=[];
  for(let r=0;out.length<n;r++){ let any=false; F.forEach(f=>{ if(out.length<n&&f[r]){ out.push(f[r]); any=true; } }); if(!any) break; } return out; };
Jg.qsoIni=function(s){ const base=Jg.qsoRod(s.mix?Jg.qsoSets().filter(x=>!x.mix):[s],8);
  if(base.length<3){ Jg.tela('<p class="jg-dica">Ainda não há conteúdo suficiente neste tema.</p>'); return; }
  Jg.g={tipo:'qso',s:s,fila:base.map(it=>({r:it.r,cl:it.cl,op:Jg.shuffle([it.r].concat(Jg.shuffle(it.pool.slice()).slice(0,3)))})),i:0,ac:0,xp:0,err:[],antes:Jg.nivel(),lock:false}; Jg.qsoPerg(); };
Jg.qsoPerg=function(){ const g=Jg.g; if(!g||g.tipo!=='qso') return; if(g.i>=g.fila.length) return Jg.qsoFim(); g.cur=g.fila[g.i]; g.k=1; g.off=[]; g.lock=false; g.res=null; g.esp=false; Jg.qsoPinta(); const j=document.getElementById('jogo'); if(j) j.scrollTop=0; };
Jg.qsoPinta=function(){ const g=Jg.g; if(!g||g.tipo!=='qso') return; const it=g.cur, T=it.cl.length, pts=Math.max(1,6-g.k), R=g.res;
  const v=R?(R.ok?pts:0):pts;
  Jg.tela('<div class="jg-hud"><span class="jg-chip">'+Jg.posTxt(g,'Pergunta')+'</span><span class="jg-chip" id="jg-a">'+D.plural(g.ac,'acerto','acertos')+'</span></div>'+
    '<div class="qs-card'+(R?(R.ok?' ok':' no'):'')+'"><span class="qs-av" aria-hidden="true">'+(R?(R.ok?'✓':'!'):'?')+'</span><div class="qs-id"><b>'+(R?UI.esc(it.r):'Quem sou eu?')+'</b>'+
    '<span class="qs-xp"><span aria-hidden="true">'+[1,2,3,4,5].map(n=>'<i'+(n<=v?' class="on"':'')+'></i>').join('')+'</span>'+(R?(R.ok?'+'+v+' XP':'0 XP'):'Vale '+v+' XP')+'</span></div></div>'+
    '<ol class="qs-t">'+it.cl.slice(0,g.k).map((t,j)=>'<li class="qs-p'+(j===g.k-1?' n':'')+'"><b aria-hidden="true">'+(j+1)+'</b><span><small>Pista '+(j+1)+' de '+T+'</small>'+UI.esc(t)+'</span></li>').join('')+'</ol>'+
    '<div class="qs-pe"><p class="jg-dica'+(R?(R.ok?' ok':' no'):'')+'" id="jg-m" role="status" aria-live="polite">'+(R?'<strong>'+(R.ok?'✓ Certo!':'✕ Não foi dessa vez')+'</strong><span>'+(R.ok?'':'Era: ')+UI.esc(it.r)+(/volta/.test(R.txt)?' (volta daqui a pouco)':'')+'</span>':(g.off.length?'Errou uma. Resta 1 tentativa. ':'')+(g.k<T?'Toque na resposta ou peça mais uma pista.':'Toque na resposta.'))+'</p>'+
    (g.esp?'<button type="button" class="jg-btn g qs-mais" data-jg="qsc">Continuar</button>':'<ul class="jg-ord">'+it.op.map((t,k)=>'<li><button type="button" class="jg-oi'+(R&&t===it.r?' ok':(g.off.indexOf(k)>=0?' no':''))+'" id="qso-op'+k+'" data-jg="qso:'+k+'"'+((R||g.off.indexOf(k)>=0)?' disabled':'')+'><span class="jg-on" aria-hidden="true">'+(k+1)+'</span><span class="jg-ot"><b>'+UI.esc(t)+'</b></span></button></li>').join('')+'</ul>')+
    (R?'':'<button type="button" class="jg-btn g qs-mais" data-jg="qsm"'+(g.k>=T?' disabled':'')+'>Mais uma pista</button>')+'</div>');
  if(!R&&g.k>1) requestAnimationFrame(()=>{ const n=document.querySelector('#jogo .qs-p.n'), pe=document.querySelector('#jogo .qs-pe'); if(n&&pe){ n.style.scrollMarginBottom=pe.offsetHeight+'px'; n.scrollIntoView({block:'nearest'}); } }); };
Jg.qsoMais=function(){ const g=Jg.g; if(!g||g.tipo!=='qso'||g.lock||g.k>=g.cur.cl.length) return; g.k++; Jg.qsoPinta(); };
Jg.qsoResp=function(k){ const g=Jg.g; if(!g||g.tipo!=='qso'||g.lock||g.off.indexOf(k)>=0) return; const it=g.cur, ok=it.op[k]===it.r, pts=Math.max(1,6-g.k);
  const fecha=r=>{ g.lock=true; g.res=r; g.esp=!r.ok; const e=Jg.est(); (e.qv=e.qv||{})[it.r]=Date.now(); if(!r.ok) g.k=it.cl.length; Jg.qsoPinta(); clearTimeout(Jg._to); if(r.ok) Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; g.i++; Jg.qsoPerg(); },1300); };
  if(ok){ if(!it.re) g.ac++; g.xp+=pts; Jg.som('ok'); fecha({ok:true,txt:'Certo: '+it.r+'. +'+pts+' XP.'}); const e=document.getElementById('qso-op'+k); if(e) Jg.burst(e,10); }
  else{ Jg.som('no'); g.off.push(k); if(g.off.length<2){ if(g.k<it.cl.length) g.k++; Jg.qsoPinta(); } else{ if(!it.re) g.err.push(it); const vol=Jg.retorna(g,it); fecha({ok:false,txt:'Era: '+it.r+'.'+(vol?' (volta daqui a pouco)':'')}); } } };
Jg.qsoSegue=function(){ const g=Jg.g; if(!g||g.tipo!=='qso'||!g.esp) return; g.esp=false; g.i++; Jg.qsoPerg(); };
document.addEventListener('keydown',e=>{ const g=Jg.g; if(!document.getElementById('jogo')||!g||g.tipo!=='qso'||Jg.pz||e.repeat||e.metaKey||e.ctrlKey||e.altKey) return;
  if(/^[1-4]$/.test(e.key)){ if(+e.key<=g.cur.op.length) Jg.qsoResp(+e.key-1); }
  else if((e.key===' '||e.key==='Enter')&&e.target.tagName!=='BUTTON'){ if(e.key===' '&&!g.lock){ e.preventDefault(); Jg.qsoMais(); } else if(e.key==='Enter'&&g.esp){ e.preventDefault(); Jg.qsoSegue(); } } });
Jg.qsoFim=function(){ const g=Jg.g; if(!g||g.tipo!=='qso') return; const n=g.nb||g.fila.length, xp=g.xp+(n&&g.ac===n?10:0), p=n?g.ac/n:0, est=p>=.85?3:p>=.6?2:1, rec=Jg.grava(g.s.id,g.ac,false,xp); Jg.g=null;
  Jg.fimTela({titulo:est===3?'Sem pista nenhuma':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'qso:'+g.s.id,nota:g.s.nota||'',reverT:g.err.length?'Para rever':'',
    stats:[['acertos',g.ac],['erros',g.err.length]],
    rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.r)+'</b><span>'+UI.esc(x.cl[0])+'</span></li>').join(''),extra:''}); };

/* ===== PAINEL DOS JOGOS no estilo do app: para hoje, metas, favoritos, recentes, conquistas e catálogo ===== */
Object.assign(Jg.IC,{
  starO:'<path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  bolt:'<path d="M13 2L5 13.5h6L10 22l9-12h-6z"/>',
  trophy:'<path d="M7 3h10v6a5 5 0 0 1-10 0z"/><path d="M7 5H3.5v2A3.5 3.5 0 0 0 7 10.5M17 5h3.5v2a3.5 3.5 0 0 1-3.5 3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11 14h2v4h-2zM8 20h8v2H8z"/>',
  target:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="1.8"/>',
  g_mem:'<rect x="3" y="7" width="11" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="10" y="3" width="11" height="14" rx="2.5"/>',
  g_tri:'<path d="M3.5 4.5h17L14 12.5V19l-4 2v-8.5z"/>',
  g_ord:'<path d="M4 6h16M4 12h11M4 18h6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M19 13v7m0 0l-2.5-2.5M19 20l2.5-2.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  g_ter:'<rect x="3" y="4" width="18" height="7" rx="3.5"/><rect x="3" y="13" width="18" height="7" rx="3.5" fill="none" stroke="currentColor" stroke-width="2.2"/>',
  g_des:'<rect x="7.5" y="4" width="9" height="16" rx="2.5"/><path d="M2.5 12h3m-3 0l1.8-1.8M2.5 12l1.8 1.8M21.5 12h-3m3 0l-1.8-1.8m1.8 1.8l-1.8 1.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  g_qso:'<circle cx="12" cy="8" r="4.2"/><path d="M3.5 21c.8-5 4-7.5 8.5-7.5s7.7 2.5 8.5 7.5z"/>',
  g_qua:'<path d="M4 4h6a2 2 0 1 1 4 0h6v6a2 2 0 1 0 0 4v6H4z"/>',
  g_for:'<path d="M7 16.5l5-12 5 12M8.8 12.5h6.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 21h4M10 21h4M16 21h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  g_cac:'<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5L21 21" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>'});
Object.assign(Jg.IC,{
  g_mem:'<rect x="2" y="6" width="11" height="14" rx="2.5" transform="rotate(-12 7.5 13)" opacity=".5"/><rect x="9" y="4" width="12" height="15" rx="2.5" transform="rotate(8 15 11.5)"/><path d="M15 8.2L15.82 10.47L18.23 10.55L16.33 12.03L17 14.35L15 13L13 14.35L13.67 12.03L11.77 10.55L14.18 10.47Z" transform="rotate(8 15 11.5)" style="fill:var(--c2,#4A35D0)"/>',
  g_tri:'<circle cx="12" cy="5.4" r="3.4"/><path d="M3.5 3.5l2 1.2M20.5 3.5l-2 1.2M3 7.5h2.2M21 7.5h-2.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="3" y="12.5" width="8" height="8.5" rx="2.5"/><rect x="13" y="12.5" width="8" height="8.5" rx="2.5" opacity=".5"/>',
  g_ord:'<path d="M12 1.4L12.65 3.11L14.47 3.2L13.05 4.34L13.53 6.1L12 5.1L10.47 6.1L10.95 4.34L9.53 3.2L11.35 3.11Z"/><rect x="2.5" y="12" width="5.5" height="9" rx="1.6" opacity=".5"/><rect x="9.25" y="7.5" width="5.5" height="13.5" rx="1.6"/><rect x="16" y="15" width="5.5" height="6" rx="1.6" opacity=".5"/>',
  g_ter:'<rect x="3" y="3" width="18" height="8" rx="4"/><path d="M7 7.2l2 2 3.6-3.8" fill="none" style="stroke:var(--c1,#D4F25A)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="3" y="13.5" width="18" height="7.5" rx="3.75" opacity=".4"/>',
  g_des:'<rect x="6.5" y="3.5" width="11" height="17" rx="3.2" transform="rotate(-8 12 12)"/><circle cx="10.4" cy="10" r="1.1" style="fill:var(--c2,#4A35D0)"/><circle cx="14" cy="9.4" r="1.1" style="fill:var(--c2,#4A35D0)"/><path d="M10 13.2q2.2 2.2 4.4.2" fill="none" style="stroke:var(--c2,#4A35D0)" stroke-width="1.6" stroke-linecap="round"/><path d="M2.5 12h2.6M2.5 12l1.6-1.6M2.5 12l1.6 1.6M21.5 12h-2.6M21.5 12l-1.6-1.6M21.5 12l-1.6 1.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  g_qso:'<circle cx="12" cy="9" r="5.4"/><path d="M4 21.5c.7-4.4 3.8-6.2 8-6.2s7.3 1.8 8 6.2z"/><path d="M10.4 7.3a1.7 1.7 0 1 1 2.5 1.5c-.6.4-.9.7-.9 1.4" fill="none" style="stroke:var(--c2,#4A35D0)" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="12" r=".95" style="fill:var(--c2,#4A35D0)"/>',
  g_qua:'<path d="M9.5 3.5a2 2 0 0 1 4 0V6H18a1.5 1.5 0 0 1 1.5 1.5V11h-1.8a2.2 2.2 0 1 0 0 4.4h1.8V19A1.5 1.5 0 0 1 18 20.5H14v-1.8a2.2 2.2 0 1 0-4.4 0v1.8H6A1.5 1.5 0 0 1 4.5 19V15h1.8a2.2 2.2 0 1 1 0-4.4H4.5V7.5A1.5 1.5 0 0 1 6 6h3.5z"/>',
  g_for:'<rect x="3" y="3" width="11" height="11" rx="3"/><path d="M5.8 11.6l2.2-5.8 2.2 5.8M6.6 9.7h2.8" fill="none" style="stroke:var(--c2,#4A35D0)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.5 13s-4-2.4-4-5.1a2.2 2.2 0 0 1 4-1.2 2.2 2.2 0 0 1 4 1.2c0 2.7-4 5.1-4 5.1z"/><path d="M3.5 19.5h4.5M9.75 19.5h4.5M16 19.5h4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  g_cac:'<circle cx="10" cy="10" r="6.6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 15l6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M7.6 12.6L10 7l2.4 5.6M8.5 10.9h3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 1.6l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z"/>',
  g_duelo:'<path d="M5 21V11a7 7 0 0 1 14 0v10l-2.33-1.9L14.33 21 12 19.1 9.67 21 7.33 19.1z"/><circle cx="9.4" cy="10.6" r="1.35" style="fill:var(--c2,#B02A5B)"/><circle cx="14.6" cy="10.6" r="1.35" style="fill:var(--c2,#B02A5B)"/><path d="M10.2 14.2q1.8 1.5 3.6 0" fill="none" style="stroke:var(--c2,#B02A5B)" stroke-width="1.5" stroke-linecap="round"/>'});
Jg.GI={mem:'g_mem',tri:'g_tri',ord:'g_ord',ter:'g_ter',des:'g_des',qso:'g_qso',qua:'g_qua',for:'g_for',cac:'g_cac',duelo:'g_duelo'};
Jg.GC={mem:['#8C7BFF','#4A35D0'],tri:['#FFD166','#F08A00'],ord:['#5BE3F0','#2A9DB0'],ter:['#D4F25A','#8FB515','#140D3F'],des:['#FF9BD2','#E0457B'],qso:['#FFB36B','#E8703A'],qua:['#A592FF','#5F46E7'],for:['#5BE3F0','#4A35D0'],cac:['#7BE0A3','#2E9C68'],duelo:['#FF7A7A','#B02A5B']};
Jg.giv=function(ic,c,cl){ return '<span class="gi'+(cl?' '+cl:'')+'" style="--c1:'+c[0]+';--c2:'+c[1]+';--ic:'+(c[2]||'#fff')+'" aria-hidden="true">'+Jg.svg(ic)+'</span>'; };
Jg.gi=function(t,cl){ return Jg.giv(Jg.GI[t],Jg.GC[t]||['#7C66FF','#4A35D0'],cl); };
/* registros do que foi jogado: último jogo, recentes, tipos do dia e XP do dia */
Jg._INI2=Jg.INI; Jg.INI=function(t,s){ try{ Jg.regIni(t,s); }catch(e){} return Jg._INI2(t,s); };
Jg.regIni=function(t,s){ const j=Jg.est(), iso=D.iso(D.today()); j.ult={t:t,id:s.id}; j.rc=(j.rc||[]).filter(x=>!(x.t===t&&x.id===s.id)); j.rc.unshift({t:t,id:s.id}); j.rc=j.rc.slice(0,8);
  (j.tp=j.tp||{})[t]=1; j.td=j.td||{}; (j.td[iso]=j.td[iso]||{})[t]=1; const ks=Object.keys(j.td).sort(); if(ks.length>30) ks.slice(0,ks.length-30).forEach(k=>delete j.td[k]); Store.save(); };
Jg._grava2=Jg.grava; Jg.grava=function(id,valor,menor,xp){ const r=Jg._grava2.call(Jg,id,valor,menor,xp);
  try{ const j=Jg.est(), iso=D.iso(D.today()); j.xpd=j.xpd||{}; j.xpd[iso]=(j.xpd[iso]||0)+(xp||0); const ks=Object.keys(j.xpd).sort(); if(ks.length>30) ks.slice(0,ks.length-30).forEach(k=>delete j.xpd[k]); Store.save(); }catch(e){} return r; };
Jg.favBtn=function(t,id,f){ const on=!!(f||{})[t+':'+id]; return '<button type="button" class="jp-fav'+(on?' on':'')+'" data-jg="fav:'+t+':'+id+'" aria-pressed="'+on+'" aria-label="'+(on?'Tirar dos favoritos':'Favoritar')+'">'+Jg.svg(on?'star':'starO')+'</button>'; };
Jg.favTroca=function(t,id){ const j=Jg.est(); j.fav=j.fav||{}; const k=t+':'+id; if(j.fav[k]) delete j.fav[k]; else j.fav[k]=1; Store.save(); App.render(true); };
Jg.jrow=function(t,s,f){ return '<li class="jp-w"><button type="button" class="jp" data-jg="abrir:'+t+':'+s.id+'">'+Jg.gi(t,'sm')+'<span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(Jg.NOME[t])+'</small><em>'+Jg.recTxt(t,s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button>'+Jg.favBtn(t,s.id,f)+'</li>'; };
/* jogo do dia: o tipo muda a cada dia e o tema, a cada volta completa; nunca repete o último jogado */
Jg.dia=function(){ const T=['ord','ter','des','qso','qua','for','cac','mem','tri'], hj=D.today(), n=Math.floor(Date.UTC(hj.getFullYear(),hj.getMonth(),hj.getDate())/864e5), u=Jg.est().ult||{};
  for(let k=0;k<T.length;k++){ const t=T[(n+k)%T.length], L=(Jg.lista(t)||[]).filter(s=>!s.banco); if(!L.length) continue; const s=L[Math.floor(n/T.length)%L.length]; if(u.t===t&&u.id===s.id&&k<T.length-1) continue; return {t:t,s:s}; } return null; };
Jg.metas=function(){ const j=Jg.est(), iso=D.iso(D.today()); return [{n:'Jogar 3 partidas',v:(j.dias||{})[iso]||0,m:3,ic:'play',c:['#7C66FF','#4A35D0']},{n:'Ganhar 30 XP',v:(j.xpd||{})[iso]||0,m:30,ic:'bolt',c:['#FFC857','#F08A00']},{n:'Jogar 2 tipos de jogo',v:Object.keys((j.td||{})[iso]||{}).length,m:2,ic:'g_cac',c:['#7BE0A3','#2E9C68']}]; };
Jg.CQ=[['c1','Primeira partida','Jogue 1 partida','play',['#7C66FF','#4A35D0'],(j)=>j.n>=1],['c2','Dez partidas','Jogue 10 partidas','star',['#FFC857','#F08A00'],(j)=>j.n>=10],['c3','Cinquenta partidas','Jogue 50 partidas','trophy',['#FFC857','#F08A00'],(j)=>j.n>=50],
  ['c4','Três dias seguidos','Sequência de 3 dias','flame',['#FFB36B','#E8703A'],()=>Jg.seq()>=3],['c5','Uma semana','Sequência de 7 dias','flame',['#FF6B6B','#B02A5B'],()=>Jg.seq()>=7],
  ['c6','Nível 3','Chegue ao nível 3','bolt',['#5BE3F0','#2A9DB0'],()=>Jg.nivel().n>=3],['c7','Nível 5','Chegue ao nível 5','bolt',['#8C7BFF','#5F46E7'],()=>Jg.nivel().n>=5],
  ['c8','Três estrelas','Tire 3 estrelas em um jogo','star',['#FF8FB1','#E0457B'],(j)=>Object.values(j.est||{}).some(v=>v>=3)],['c9','Meta do dia','Cumpra todas as metas de um dia','target',['#D4F25A','#9CC21B','#140D3F'],()=>Jg.metas().every(m=>m.v>=m.m)],
  ['c10','Explorador','Jogue 6 tipos de jogo diferentes','g_cac',['#7BE0A3','#2E9C68'],(j)=>Object.keys(j.tp||{}).length>=6]];
Jg.conq=function(){ const j=Jg.est(), ini=!j.cq, novos=[]; j.cq=j.cq||{};
  const L=Jg.CQ.map(c=>{ if(!j.cq[c[0]]){ let ok=false; try{ ok=!!c[5](j); }catch(e){} if(ok){ j.cq[c[0]]=Date.now(); if(!ini) novos.push(c[1]); } } return {id:c[0],n:c[1],d:c[2],ic:c[3],c:c[4],ok:!!j.cq[c[0]]}; });
  if(ini||novos.length) Store.save(); if(novos.length) setTimeout(()=>{ try{ UI.toast('Conquista: '+novos[0]); }catch(e){} },500); return L; };
Jg.pDia=function(){ const j=Jg.est(), d=Jg.dia(), u=j.ult&&Jg.achar(j.ult.t,j.ult.id), bt=(t,id,rot)=>'<button type="button" class="btn btn-primary" data-jg="abrir:'+t+':'+id+'">'+Jg.svg('play')+rot+'</button>'; let b='';
  if(d) b+='<div class="gd">'+Jg.gi(d.t)+'<div class="gd-t"><span class="tag ok">Jogo do dia</span><h3>'+UI.esc(d.s.nome)+'</h3><p>'+UI.esc(Jg.NOME[d.t])+' · '+UI.esc(d.s.desc)+'</p></div>'+bt(d.t,d.s.id,'Jogar')+'</div>';
  if(u) b+='<div class="gd">'+Jg.gi(j.ult.t,'sm')+'<div class="gd-t"><span class="tag nt">Continuar de onde parei</span><h3>'+UI.esc(u.nome)+'</h3><p>'+UI.esc(Jg.NOME[j.ult.t])+' · '+Jg.recTxt(j.ult.t,u.id)+'</p></div>'+bt(j.ult.t,u.id,'Jogar de novo')+'</div>';
  return b?UI.card({id:'jg-dia',title:'Para hoje',body:b,accent:'esp'}):''; };
Jg.pMetas=function(){ const M=Jg.metas(), n=M.filter(m=>m.v>=m.m).length;
  return UI.card({id:'jg-metas',title:'Metas do dia',body:'<p class="sub">'+(n===M.length?'Todas as metas de hoje foram cumpridas.':D.plural(n,'meta cumprida','metas cumpridas')+' de '+M.length+' hoje.')+'</p>'+
    M.map(m=>{ const ok=m.v>=m.m; return '<div class="mt'+(ok?' ok':'')+'">'+Jg.giv(m.ic,m.c,'sm')+'<div><b>'+UI.esc(m.n)+'</b><div class="mt-b" role="img" aria-label="'+Math.min(m.v,m.m)+' de '+m.m+'"><i style="width:'+Math.min(100,Math.round(m.v/m.m*100))+'%"></i></div></div><span class="mt-n">'+(ok?'Feita':Math.min(m.v,m.m)+' de '+m.m)+'</span></div>'; }).join('')}); };
Jg.pFav=function(){ const j=Jg.est(), f=j.fav||{}, L=Object.keys(f).map(k=>{ const i=k.indexOf(':'), t=k.slice(0,i), s=Jg.achar(t,k.slice(i+1)); return s?[t,s]:null; }).filter(Boolean);
  return UI.card({id:'jg-fav',title:'Favoritos',body:L.length?'<ul class="jg-l">'+L.map(x=>Jg.jrow(x[0],x[1],f)).join('')+'</ul>':'<p class="note">Toque na estrela ao lado de um jogo, mais abaixo, para guardá-lo aqui.</p>'}); };
Jg.pRec=function(){ const j=Jg.est(), f=j.fav||{}, L=(j.rc||[]).map(x=>{ const s=Jg.achar(x.t,x.id); return s?[x.t,s]:null; }).filter(Boolean).slice(0,5);
  return L.length?UI.card({id:'jg-rec',title:'Jogados recentemente',body:'<ul class="jg-l">'+L.map(x=>Jg.jrow(x[0],x[1],f)).join('')+'</ul>'}):''; };
Jg.pConq=function(){ const L=Jg.conq(), n=L.filter(c=>c.ok).length;
  return UI.card({id:'jg-conq',title:'Conquistas · '+n+' de '+L.length,collapsed:true,body:'<ul class="cq">'+L.map(c=>'<li class="cq-i'+(c.ok?'':' off')+'">'+Jg.giv(c.ic,c.c)+'<b>'+UI.esc(c.n)+'</b><small>'+UI.esc(c.d)+'</small></li>').join('')+'</ul>'}); };
Jg.painel=function(){ return Jg.pDia()+Jg.pMetas()+Jg.pFav()+Jg.pRec()+Jg.pConq(); };
/* catálogo: os cartões de cada jogo, com ícone no lugar da ilustração e estrela de favorito em cada tema */
Jg.catalogo=function(){ const f=Jg.est().fav||{}, H={mem:()=>Jg.tile('mem'),tri:()=>Jg.tile('tri'),ord:()=>Jg.tileOrd(),ter:()=>Jg.tileTer(),des:()=>Jg.tileDes(),qso:()=>Jg.tileQso(),qua:()=>Jg.tileQua(),for:()=>Jg.tileFor(),cac:()=>Jg.tileCac(),duelo:()=>Jg.tileDuelo()};
  return ['mem','tri','ord','ter','des','qso','qua','for','cac','duelo'].map(t=>{ let s=String(H[t]()||''); if(!s) return '';
    s=s.replace(/<div class="jt-art"[\s\S]*?<\/div><div class="jt-b">/,Jg.gi(t)+'<div class="jt-b">');
    return s.replace(/<li><button type="button" class="jp" data-jg="abrir:([a-z]+):([^"]+)">([\s\S]*?)<\/button><\/li>/g,(m,tt,id,inn)=>'<li class="jp-w"><button type="button" class="jp" data-jg="abrir:'+tt+':'+id+'">'+inn+'</button>'+Jg.favBtn(tt,id,f)+'</li>'); }).join(''); };
/* cada jogo começa fechado, só com ícone e nome; ao tocar, abrem os subtemas (um por vez) */
Jg._catalogo0=Jg.catalogo;
Jg.catalogo=function(){ return String(Jg._catalogo0()||'').replace(/<section class="(jt jt-([a-z]+))">([\s\S]*?)<div class="jt-b"><h3>([\s\S]*?)<\/h3>([\s\S]*?)<\/div><\/section>/g,
  (m,cl,t,gi,nome,resto)=>'<details class="'+cl+' jt-d" data-jt="'+t+'"'+(Jg._ab===t?' open':'')+'><summary>'+gi+'<h3>'+nome+'</h3></summary><div class="jt-b">'+resto+'</div></details>'); };
document.addEventListener('toggle',e=>{ const d=e.target; if(!d||!d.classList||!d.classList.contains('jt-d')) return; const t=d.dataset.jt;
  if(d.open){ Jg._ab=t; document.querySelectorAll('details.jt-d[open]').forEach(o=>{ if(o!==d) o.open=false; }); } else if(Jg._ab===t) Jg._ab=''; },true);
document.addEventListener('click',e=>{ const el=e.target.closest('[data-jg]'); if(el) Jg.act(el.dataset.jg); });
document.addEventListener('keydown',e=>{ if(!document.getElementById('jogo')) return; if(e.key==='Escape'){ Jg.fecha(); return; }
  if(Jg.g&&Jg.g.tipo==='tri'&&/^[1-9]$/.test(e.key)) Jg.triEscolhe(+e.key-1);
  const g=Jg.g; if(g&&g.tipo==='ter'&&!Jg.pz&&!e.repeat){ if((e.key==='1'||e.key==='2')&&!g.lock) Jg.terResp(+e.key-1); else if(e.key==='Enter'&&g.esp&&e.target.tagName!=='BUTTON'){ e.preventDefault(); Jg.terSegue(); } } });
/* ===== ERROS DOS JOGOS entram na revisão: questão do banco vai ao caderno de erros; o resto vira flashcard ===== */
Jg.cartaoErro=function(id,f,v,a){ const fl=Store.data.flashcards=Store.data.flashcards||{}, c=fl[id]; if(c){ c.feita=''; Fc.responder(c,'errei'); } else Fc.cria(id,f,v,a||''); };
Jg.revisaErros=function(g){ let ne=0, nc=0; const hoje=D.iso(D.today()), Q=Store.data.questoes||{};
  g.err.forEach(x=>{ const q=x.k&&Q[x.k];
    if(q){ if(Err.auto({id:'jg_'+x.k+'_'+hoje,fonte:'jogo',origem:Qz.origem(q)||'Questão autoral',a:q.a,eixo:Qz.eixo(q),gab:q.g,qid:x.k,snap:Qz.snap(q)})) ne++; return; }
    if(g.tipo==='ter'){ if(!g.s.banco&&!g.s.txt&&!g.s.fc){ Jg.cartaoErro('jg_'+g.s.id+'_'+x.k,x.q,x.c,g.s.a||''); nc++; } }
    else if(g.tipo==='qso'){ Jg.cartaoErro('jq_qso_'+x.r,x.cl.join(' '),x.r,''); nc++; }
    else if(g.tipo==='tri'){ const b=g.bins.find(z=>z.id===x.b); if(b){ Jg.cartaoErro('jg_'+g.s.id+'_'+x.t,'Onde se encaixa: '+x.t+'?',b.t,''); nc++; } } });
  Store.save(); const t=[]; if(ne) t.push(D.plural(ne,'erro novo no caderno','erros novos no caderno')); if(nc) t.push(D.plural(nc,'flashcard para revisar','flashcards para revisar'));
  const el=document.querySelector('.jg-fim'); if(el&&t.length) el.insertAdjacentHTML('afterbegin','<p class="jg-nota">Salvo na sua revisão: '+t.join(' e ')+'.</p>'); };
['desFim','terFim','qsoFim','triFim'].forEach(n=>{ const F=Jg[n]; Jg[n]=function(){ const g=Jg.g; F.apply(Jg,arguments);
  if(g&&!Jg.g&&g.err&&g.err.length&&!(g.tipo==='ter'&&g.s.fc)){ try{ Jg.revisaErros(g); }catch(e){ console.error(e); } } }; });
/* ===== PONTO FRACO DO DIA e metas de aprendizado ===== */
Jg.errosQ=function(){ return new Set(Object.values(Store.data.erros||{}).map(e=>e.qid).filter(Boolean)); };
/* o Teste traz até 3 questões que já estão no caderno de erros e ainda não foram recuperadas hoje */
Jg.comErros=function(todas,fila){ const E=Jg.errosQ(), feitas=(Jg.est().recu||{})[D.iso(D.today())]||{};
  const er=Jg.shuffle(todas.filter(x=>E.has(x.k)&&!feitas[x.k])).slice(0,3); return Jg.shuffle(er.concat(fila.filter(x=>!er.some(y=>y.k===x.k))).slice(0,fila.length)); };
/* escolhe o assunto uma vez por dia: revisões vencidas pesam 2, erros dos últimos 14 dias pesam 1 */
Jg.foco=function(){ const j=Jg.est(), hoje=D.iso(D.today()); if(j.foco&&j.foco.d===hoje&&Jg.achar(j.foco.t,j.foco.id)) return j.foco;
  const B=Jg.desBase(); if(!B.length) return null; const P={}, lim=D.iso(new Date(D.today().getTime()-14*864e5));
  Object.values(Store.data.revisoes||{}).forEach(r=>{ if(!r.feita&&r.prox&&r.prox<=hoje) P[r.a]=(P[r.a]||0)+2; });
  Object.values(Store.data.erros||{}).forEach(e=>{ if(e.a&&e.data>=lim) P[e.a]=(P[e.a]||0)+1; });
  const n=Math.floor(D.today().getTime()/864e5), com=B.filter(x=>P[x.a]).sort((a,b)=>P[b.a]-P[a.a]), x=com[0]||B[n%B.length];
  let t=n%2?'des':'ter', id=(t==='des'?'d-':'q-b-')+x.a; if(!Jg.achar(t,id)){ t='ter'; id='q-b-'+x.a; }
  j.foco={d:hoje,t:t,id:id,a:x.a,fraco:!!com[0],ok:false}; Store.save(); return j.foco; };
Jg._dia0=Jg.dia; Jg.dia=function(){ const f=Jg.foco(), s=f&&Jg.achar(f.t,f.id); if(!s) return Jg._dia0();
  return {t:f.t,s:Object.assign({},s,{desc:f.fraco?'Seu ponto fraco hoje: revisões vencidas e erros recentes.':'Ainda sem erros neste período: tema em rodízio.'})}; };
Jg._grava3=Jg.grava; Jg.grava=function(id){ const r=Jg._grava3.apply(Jg,arguments), f=Jg.foco(); if(f&&f.id===id){ f.ok=true; Store.save(); } return r; };
/* erro recuperado: acertar num jogo uma questão que está no caderno de erros */
['desFim','terFim'].forEach(n=>{ const F=Jg[n]; Jg[n]=function(){ const g=Jg.g;
  if(g&&g.fila){ const E=Jg.errosQ(), ruim=new Set(g.err.map(x=>x.k)), j=Jg.est(), h=D.iso(D.today()); j.recu=j.recu||{}; const R=j.recu[h]=j.recu[h]||{};
    g.fila.forEach(x=>{ if(E.has(x.k)&&!ruim.has(x.k)) R[x.k]=1; }); Store.save(); }
  F.apply(Jg,arguments); }; });
Jg.metas=function(){ const j=Jg.est(), hoje=D.iso(D.today()), R=Object.values(Store.data.revisoes||{}), f=Jg.foco();
  const feitas=R.filter(r=>(r.hist||[]).some(h=>h.d===hoje)).length, pend=R.filter(r=>!r.feita&&r.prox&&r.prox<=hoje&&!(r.hist||[]).some(h=>h.d===hoje)).length;
  const rec=Object.keys((j.recu||{})[hoje]||{}).length, ne=Jg.errosQ().size;
  return [...(feitas+pend?[{n:'Fazer as revisões do dia',v:feitas,m:feitas+pend,ic:'play',c:['#7C66FF','#4A35D0']}]:[]),
    {n:'Jogar o ponto fraco do dia',v:f&&f.ok?1:0,m:1,ic:'bolt',c:['#FFC857','#F08A00']},
    ne?{n:'Recuperar erros (acertar no Teste ou Deslize)',v:rec,m:Math.min(5,ne),ic:'g_cac',c:['#7BE0A3','#2E9C68']}:{n:'Jogar 2 tipos de jogo',v:Object.keys((j.td||{})[hoje]||{}).length,m:2,ic:'g_cac',c:['#7BE0A3','#2E9C68']}]; };
/* ===== XP, trilha, sequência e domínio ===== */
/* 3ª partida do mesmo jogo no dia em diante vale metade; cada erro recuperado soma 5 XP */
Jg._grava4=Jg.grava; Jg.grava=function(id,valor,menor,xp){ const j=Jg.est(), h=D.iso(D.today()); j.rep=j.rep&&j.rep.d===h?j.rep:{d:h,n:{}};
  const n=j.rep.n[id]=(j.rep.n[id]||0)+1, novo=(n>2?Math.round(xp/2):xp)+(Jg._bonus||0); Jg._adj=novo-xp; Jg._bonus=0; return Jg._grava4.call(Jg,id,valor,menor,novo); };
Jg._fim4=Jg.fimTela; Jg.fimTela=function(o){ o.xp+=Jg._adj||0; Jg._adj=0; return Jg._fim4.call(Jg,o); };
['desFim','terFim'].forEach(n=>{ const F=Jg[n]; Jg[n]=function(){ const h=D.iso(D.today()), antes=Object.keys((Jg.est().recu||{})[h]||{}).length, g=Jg.g;
  if(g&&g.fila){ const E=Jg.errosQ(), ruim=new Set(g.err.map(x=>x.k)), R=(Jg.est().recu||{})[h]||{}; Jg._bonus=5*g.fila.filter(x=>E.has(x.k)&&!ruim.has(x.k)&&!R[x.k]).length; }
  F.apply(Jg,arguments); }; });
/* sequência: conta dias com jogo, revisão, flashcard ou questão respondida */
Jg.seq=function(){ const dias=new Set(Object.keys(Jg.est().dias));
  [Store.data.revisoes,Store.data.flashcards,Store.data.questoes].forEach(o=>Object.values(o||{}).forEach(x=>(x.hist||[]).forEach(h=>dias.add(h.d))));
  const t=D.today(), d=new Date(t.getFullYear(),t.getMonth(),t.getDate()); if(!dias.has(D.iso(d))) d.setDate(d.getDate()-1);
  let n=0; while(dias.has(D.iso(d))&&n<1000){ n++; d.setDate(d.getDate()-1); } return n; };
/* domínio por assunto: acertos em questões, últimos 14 dias contra antes */
Jg.dominio=function(){ const lim=D.iso(new Date(D.today().getTime()-14*864e5)), M={};
  Object.values(Store.data.questoes||{}).forEach(q=>(q.hist||[]).forEach(h=>{ const m=M[q.a]||(M[q.a]=[0,0,0,0]), i=h.d>=lim?0:2; m[i+1]++; if(h.ok) m[i]++; }));
  const pc=(a,n)=>Math.round(a*100/n), L=Object.keys(M).filter(a=>findAssunto(a)).map(a=>{ const m=M[a]; return {nome:findAssunto(a).a[1],p:pc(m[0]+m[2],m[1]+m[3]),n:m[1]+m[3],ev:m[1]&&m[3]?pc(m[0],m[1])-pc(m[2],m[3]):null}; }).sort((a,b)=>a.p-b.p);
  return '<section class="jr"><h3>Domínio por assunto</h3>'+(L.length?'<ul>'+L.map(x=>'<li><span class="jr-t"><b>'+UI.esc(x.nome)+'</b><small>'+x.p+'% de acerto em '+D.plural(x.n,'resposta','respostas')+(x.ev===null?'':' · '+(x.ev>0?'subiu '+x.ev:x.ev<0?'caiu '+(-x.ev):'estável, 0')+' pontos em 14 dias')+'</small></span></li>').join('')+'</ul>':'<p class="jr-v">Responda questões no treino para ver seu domínio aqui.</p>')+'</section>'; };
Screens.jogos={
  inicio(){ return {body:Jg.hero()+'<h3 class="jg-sec">Todos os jogos</h3><div class="jt-grade">'+Jg.catalogo()+'</div>'+Jg.painel()}; },
  trilha(){ return Jg.trilhaTela(); },
  placar(){ const j=Jg.est(), tem=Object.keys(j.rec).length;
    return {body:Jg.hero()+'<section class="jr"><h3>Recordes</h3>'+(tem?'<ul>'+['mem','tri','ord','ter','des','qso','qua','for','cac'].reduce((a,t)=>a.concat(Jg.lista(t).filter(s=>!s.banco||Jg.est().rec[s.id]).map(s=>[t,s])),[]).map(([t,s],i)=>'<li><span class="jr-m" aria-hidden="true">'+Jg.mancha(i*13+3,'#5F46E7',.9)+'</span><span class="jr-t"><b>'+UI.esc(s.nome)+'</b><small>'+Jg.NOME[t]+'</small></span><em>'+Jg.recTxt(t,s.id).replace('Melhor: ','').replace('Ainda sem partidas','Sem partidas')+'</em></li>').join('')+'</ul>':
        '<p class="jr-v">Nenhuma partida ainda. Jogue uma rodada para registrar o primeiro recorde.</p>')+'<p class="jr-n">'+D.plural(j.n,'partida jogada','partidas jogadas')+' no total.</p></section>'+Jg.duePlacar()+Jg.dominio()}; }
};

/* ===== Pausa nos jogos ===== */
Jg.IC.pause='<rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/>';
Jg.pz=false;
Jg.to=function(fn,ms){ const o={fn:fn,ms:ms,t:Date.now()}; o.id=setTimeout(()=>{ if(Jg._tp===o) Jg._tp=null; fn(); },ms); Jg._tp=o; return o.id; };
{ const ct=window.clearTimeout; window.clearTimeout=function(id){ if(Jg._tp&&Jg._tp.id===id) Jg._tp=null; return ct.call(window,id); }; }
Jg.pausa=function(){ const g=Jg.g, o=document.getElementById('jogo'); if(!g||!o||Jg.pz||o.querySelector('.jg-fim')) return;
  Jg.pz=true; Jg._p0=Date.now(); const t=Jg._tp; Jg._pt=null;
  if(t&&t.id===Jg._to){ clearTimeout(t.id); t.rem=Math.max(0,t.ms-(Date.now()-t.t)); Jg._pt=t; }
  const d=document.createElement('div'); d.id='jg-pz'; d.className='jg-pz'; d.setAttribute('role','alertdialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','Jogo pausado');
  d.innerHTML='<div class="jg-pzi">'+Jg.svg('pause')+'<h3>Jogo pausado</h3><p>O tempo está parado. Seu jogo continua exatamente do ponto em que você parou.</p><button type="button" class="jg-btn" data-jg="retoma" id="jg-pc">Continuar</button><button type="button" class="jg-btn g" data-jg="x">Sair do jogo</button></div>';
  o.appendChild(d); ['.jg-h','#jg-b'].forEach(q=>{ const x=o.querySelector(q); if(x) x.inert=true; }); const c=document.getElementById('jg-pc'); if(c) c.focus(); };
Jg.retoma=function(){ if(!Jg.pz) return; const d=Date.now()-Jg._p0, g=Jg.g; Jg.pz=false; if(g&&g.t0) g.t0+=d; if(Jg.recG&&Jg.recG.t0) Jg.recG.t0+=d;
  const t=Jg._pt; Jg._pt=null; if(t&&g){ t.t=Date.now(); t.ms=t.rem; t.id=setTimeout(()=>{ if(Jg._tp===t) Jg._tp=null; t.fn(); },t.rem); Jg._tp=t; Jg._to=t.id; }
  const o=document.getElementById('jogo'); if(o) ['.jg-h','#jg-b'].forEach(q=>{ const x=o.querySelector(q); if(x) x.inert=false; }); const e=document.getElementById('jg-pz'); if(e) e.remove(); };
{ const F1=Jg.fecha; Jg.fecha=function(sil){ Jg.pz=false; Jg._pt=null; return F1.call(Jg,sil); }; }
{ const T0=Jg.tela; Jg.tela=function(){ const r=T0.apply(Jg,arguments); const b=document.getElementById('jg-pb'); if(b) b.hidden=!!document.querySelector('#jg-b .jg-fim'); return r; }; }
document.addEventListener('visibilitychange',()=>{ if(document.hidden) Jg.pausa(); });

/* ===== Modo noturno ===== */
Data.icons.moon='<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>';
Data.icons.sun='<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>';
const Tema={ k:'estudo:tema',
  /* sem escolha manual salva, segue o tema do aparelho; ao tocar no botão de tema a escolha passa a valer */
  get(){ let v=null; try{ v=localStorage.getItem(Tema.k); }catch(e){}
    if(v==='noite'||v==='claro') return v;
    try{ return window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'noite':'claro'; }catch(e){ return 'claro'; } },
  aplica(){ const n=Tema.get()==='noite', h=document.documentElement; if(n) h.setAttribute('data-tema','noite'); else h.removeAttribute('data-tema'); const m=document.querySelector('meta[name=theme-color]'); if(m) m.setAttribute('content',n?'#0F0F14':'#FDFDF9'); },
  alterna(){ try{ localStorage.setItem(Tema.k,Tema.get()==='noite'?'claro':'noite'); }catch(e){} Tema.aplica(); App.render(true); } };
Tema.aplica();
try{ const mq=window.matchMedia('(prefers-color-scheme: dark)'), seg=()=>{ let v=null; try{ v=localStorage.getItem(Tema.k); }catch(e){} if(v!=='noite'&&v!=='claro'){ Tema.aplica(); if(window.App&&App.render) App.render(true); } };
  if(mq.addEventListener) mq.addEventListener('change',seg); else if(mq.addListener) mq.addListener(seg); }catch(e){}

try{ if(navigator.storage&&navigator.storage.persist) navigator.storage.persist(); }catch(e){}
/* ===== Espaço do dia: registro, ficha, caderno, erros e revisão ligados a uma data do Roteiro ===== */
const DiaD={
  ABAS:[['visao','Registro'],['ficha','Ficha'],['caderno','Caderno'],['questoes','Questões'],['revisar','Revisar'],['fechar','Fechar o dia']],
  CAMPOS:['estudei','entendi','duvidas','tres','pend','min'],
  parse(id){ const m=/^dia-(\d+)-(\d)$/.exec(id||''); if(!m) return null; const n=+m[1], i=+m[2]; if(n<1||n>10) return null; return {n,i,t:D.diaSem(n,i),iso:D.iso(D.diaSem(n,i))}; },
  reg(iso){ return Dia.get(iso); },
  /* só conta como anotado o que foi escrito; um toque em energia, humor ou assunto não é registro */
  tem(iso){ const r=DiaD.reg(iso); return DiaD.CAMPOS.some(k=>String(r[k]||'').trim()); },
  ass(iso){ const a=DiaD.reg(iso).ass; return Array.isArray(a)?a.filter(id=>findAssunto(id)):[]; },
  /* assuntos sugeridos para a data: os da semana e do eixo do dia */
  sugeridos(n,tm){ const eixos=new Set(tm.itens.map(x=>x[0])), todos=Object.keys(Data.semAssunto).filter(id=>(Data.semAssunto[id]||[]).indexOf(n)>=0&&findAssunto(id));
    const dia=todos.filter(id=>eixos.has(findAssunto(id).eixo)); return dia.length?dia:todos; },
  /* histórico de dias em que o assunto foi estudado (aparece no assunto do Edital) */
  hist(id){ const d=Store.data.dias||{}, l=Object.keys(d).filter(k=>d[k]&&d[k].diario&&(d[k].diario.ass||[]).indexOf(id)>=0).sort().reverse(); if(!l.length) return '';
    return UI.card({id:'a-dias-'+id,title:'Dias em que estudei este assunto',action:UI.tag('nt',String(l.length)),body:'<ul class="list">'+l.map(iso=>{ const r=d[iso].diario, nd=DiaD.ondeE(iso), txt=String(r.estudei||r.tres||'').trim();
      return '<li><div class="li" style="align-items:flex-start"><div class="grow"><div class="t">'+iso.split('-').reverse().join('/')+'</div>'+(txt?'<div class="note clamp2">'+UI.esc(txt)+'</div>':'')+'</div>'+(nd?UI.btn({label:'Abrir o dia',act:'open-dia',arg:nd,cls:'sm'}):'')+'</div></li>'; }).join('')+'</ul>'}); },
  ondeE(iso){ for(let n=1;n<=10;n++) for(let i=0;i<6;i++) if(D.iso(D.diaSem(n,i))===iso) return n+'|'+i; return ''; },
  campo(iso,k,label,ph,hint){ return UI.field(label,UI.ta(ph||'','dias.'+iso+'.diario.'+k),hint); },
  semAss(msg){ return '<div class="card"><div class="card-b">'+UI.empty({em:'notes',text:msg,label:'Escolher assuntos do dia',act:'dsub',arg:'visao'})+'</div></div>'; },
  tela(id,base){ const p=DiaD.parse(id); if(!p) return null; const {n,i,t,iso}=p, tm=D.tema(t), fer=D.feriado(t), nome=Data.dias[i];
    const ds=S.dsub.roteiro||'visao', ass=DiaD.ass(iso), sug=DiaD.sugeridos(n,tm), hoje=iso===D.iso(D.today());
    const head='<div class="card"><div class="card-h"><div class="card-t"><h2>'+nome+' · '+D.dm(t)+' · Semana '+n+'</h2></div>'+(hoje?UI.tag('ok','Hoje'):'')+'</div><div class="card-b">'+(tm.rot?'<p>'+UI.tag('alta',tm.rot)+(fer?' '+UI.tag('warn',fer):'')+'</p>':'')+
      tm.itens.map(x=>'<div class="trilha">'+UI.eixoTag(x[0])+'<span>'+UI.esc(x[1])+'</span></div>').join('')+
      (ass.length?'<div class="sub" style="margin-top:8px">Assuntos do dia: '+ass.map(a=>UI.esc(findAssunto(a).a[1])).join(' · ')+'</div>':'')+'</div></div>';
    let body='', primary=null;
    if(ds==='visao'){
      const chips='<div class="chips" role="group" aria-label="Assuntos estudados neste dia">'+sug.map(a=>'<button type="button" class="chip" data-act="dia-ass" data-arg="'+iso+'|'+a+'" aria-pressed="'+(ass.indexOf(a)>=0)+'">'+UI.esc(findAssunto(a).a[1])+'</button>').join('')+'</div>';
      const outros=ass.filter(a=>sug.indexOf(a)<0);
      body=head+UI.card({id:'dia-ass-'+iso,title:'O que vou estudar neste dia',body:'<p class="sub">Toque nos assuntos do edital que você estudou. Eles abrem a ficha, o caderno e as revisões deste dia.</p>'+(sug.length?chips:'<p class="note">Nenhum assunto sugerido para esta semana. Escolha pelo Edital.</p>')+(outros.length?'<p class="note">Também marcados: '+outros.map(a=>UI.esc(findAssunto(a).a[1])).join(' · ')+'</p>':'')})+
        UI.card({id:'dia-reg-'+iso,title:'Registro do dia',body:
          DiaD.campo(iso,'estudei','O que estudei','Fonte, capítulo, páginas, o que li ou resolvi')+
          (DiaD.reg(iso).entendi?DiaD.campo(iso,'entendi','O que entendi, com minhas palavras','Explique como se fosse para outra pessoa'):'')+
          (DiaD.reg(iso).duvidas?DiaD.campo(iso,'duvidas','Dúvidas e o que ficou confuso','Anote para voltar depois'):'')+
          UI.field('Tempo estudado (minutos)','<input type="number" inputmode="numeric" min="0" placeholder="'+D.horasDia(iso)+'" data-store="dias.'+iso+'.diario.min" value="'+UI.esc(DiaD.reg(iso).min||'')+'">')+
          '<div class="di-g">'+['humor','energia'].map(k=>'<div class="field"><span>'+(k==='humor'?'Humor':'Energia')+' (1 a 5)</span><div class="seg" role="group">'+[1,2,3,4,5].map(v=>'<button type="button" data-act="dia-hum" data-arg="'+iso+'|'+k+'|'+v+'" aria-pressed="'+(DiaD.reg(iso)[k]===v)+'">'+v+'</button>').join('')+'</div></div>').join('')+'</div>'}); }
    else if(ds==='ficha'){ body=head+(ass.length?ass.map(a=>Cad.ficha(a)).join(''):DiaD.semAss('Escolha primeiro os assuntos deste dia, na aba Registro.')); }
    else if(ds==='caderno'){ body=head+(ass.length?ass.map(a=>UI.card({id:'dia-cad-'+iso+'-'+a,title:'Caderno: '+findAssunto(a).a[1],collapsed:ass.length>1,action:UI.btn({label:'Adicionar bloco',act:'cad',arg:'add:'+a+':end',cls:'sm'}),body:Cad.tela(a)})).join(''):DiaD.semAss('Escolha primeiro os assuntos deste dia, na aba Registro.')); }
    else if(ds==='questoes'){ const er=Err.lista().filter(e=>e.data===iso);
      body=head+UI.card({id:'dia-er-'+iso,title:'Erros registrados neste dia',action:er.length?UI.tag('nt',String(er.length)):'',body:er.length?'<ul class="list">'+er.map(Err.item).join('')+'</ul>':UI.empty({em:'notebook',text:'Nenhum erro registrado nesta data.'})})+
        UI.card({id:'dia-q-'+iso,title:'Praticar',body:'<div class="row-btns">'+UI.btn({label:'Registrar erro',act:'dia-erro',arg:iso,style:'secondary'})+UI.btn({label:'Resolver questões',act:'goto',arg:'treinar/treino',style:'secondary'})+UI.btn({label:'Cronômetro livre',act:'timer',arg:'livre|0',style:'secondary'})+'</div>'}); }
    else if(ds==='revisar'){ body=head+(ass.length?ass.map(a=>Rev.cardAssunto(a)).join(''):DiaD.semAss('Escolha primeiro os assuntos deste dia, na aba Registro.'))+
        UI.card({id:'dia-rv-'+iso,title:'Outros recursos',body:'<div class="row-btns">'+UI.btn({label:'Flashcards',act:'goto',arg:'revisar/cards',style:'secondary'})+UI.btn({label:'Fila de revisão',act:'goto',arg:'revisar/fila',style:'secondary'})+UI.btn({label:'Registrar dúvida',act:'duvida',style:'secondary'})+'</div>'}); }
    else { const marc=ass.length&&hoje?ass.map(a=>Rev.hojeOk(a)?UI.tag('ok','Estudado hoje: '+findAssunto(a).a[1])+' '+UI.btn({label:'Desfazer',act:'desmarcar',arg:a,cls:'sm'}):UI.btn({label:'Marcar estudado hoje: '+findAssunto(a).a[1],act:'estudei',arg:a,cls:'sm'})).join(''):'';
      body=head+UI.card({id:'dia-fe-'+iso,title:'Fechar o dia',body:
        DiaD.campo(iso,'tres','Resumo em 3 linhas','O que fica deste dia, em poucas palavras')+
        DiaD.campo(iso,'pend','O que ficou pendente para o próximo dia','')+
        UI.ck('d'+n+'-'+i,'Marcar este dia no roteiro','Conta no progresso da semana.')+
        (marc?'<div class="row-btns" style="margin-top:8px">'+marc+'</div>':'<p class="note">'+(ass.length?'As revisões (D+1, D+7, D+30) nascem na data em que você marca “estudado hoje”. Faça isso no próprio dia.':'Escolha os assuntos do dia na aba Registro para marcar como estudado.')+'</p>')}); }
    return {detail:body, title:nome+' '+D.dm(t)}; }
};
(function(){ const base=Screens.roteiro.semanas;
  Screens.roteiro.semanas=function(){ const r=base.apply(this,arguments), x=DiaD.tela(S.detail.roteiro,r); if(!x) return r;
    r.md.detail=x.detail; r.md.has=true; r.md.title=x.title; r.md.dseg=DiaD.ABAS; r.md.full=true; r.primary=null; r.fab=null; return r; }; })();

/* ===== Atalho em Hoje: abrir o espaço do dia de hoje ===== */
Screens.hoje.plano=(function(old){ return function(){ const r=old.apply(this,arguments), nd=DiaD.ondeE(D.iso(D.today()));
  if(nd&&typeof r.body==='string') { const c=UI.card({id:'h-dia',title:'Registro de hoje',collapsed:true,sum:DiaD.tem(D.iso(D.today()))?'Com registro':'Anotações do que você estudou',body:'<p class="sub">Anote o que estudou, use a ficha, o caderno, os erros e as revisões deste dia.</p>'+UI.btn({label:'Abrir o dia de hoje',act:'open-dia',arg:nd})}); r.body=r.body.replace('<!--dia-->',()=>c); }
  return r; }; })(Screens.hoje.plano);
/* ===== Link aberto conta como testado (vale para todo link do app) ===== */
Bib.tagUrl=function(u){ const d=(Store.data.abertos||{})[u]; return d?UI.tag('ok','testado em '+(/^\d{4}-\d\d-\d\d$/.test(d)?d.split('-').reverse().join('/'):UI.esc(d))):UI.tag('warn','não testado'); };
document.addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('a.lnk'); if(!a) return; const u=a.getAttribute('href')||''; if(!/^https?:\/\//.test(u)||!Store.data) return;
  const hoje=D.iso(D.today()); if((Store.data.abertos||{})[u]===hoje) return; Store.setp(['abertos',u],hoje,true); Store.save(); setTimeout(()=>{ try{ App.render(true); }catch(x){} },400); });
/* botão principal: encolhe descendo, volta subindo ou no fim da página */
var dockY=0;
window.addEventListener('scroll',()=>{ const y=window.scrollY, d=y-dockY; if(Math.abs(d)<8) return; dockY=y;
  const fim=y+window.innerHeight>=document.documentElement.scrollHeight-4;
  document.documentElement.classList.toggle('dock-min',d>0&&y>40&&!fim); },{passive:true});
/* menu de ações do cabeçalho */
document.addEventListener('click',e=>{ const m=document.querySelector('.acoes'), b=document.querySelector('.mais-btn'); if(!m||!b) return;
  const abre=b.contains(e.target)&&!m.classList.contains('aberto'); m.classList.toggle('aberto',abre); b.setAttribute('aria-expanded',abre); },true);
/* indício de rolagem das sub-abas */
function marcaRolagem(el){ const x=el.scrollLeft, max=el.scrollWidth-el.clientWidth; el.classList.toggle('mais-e',x>2); el.classList.toggle('mais-d',x<max-2); }
document.addEventListener('scroll',e=>{ const t=e.target; if(t.classList&&t.classList.contains('subtabs')) marcaRolagem(t); },true);
window.addEventListener('resize',()=>document.querySelectorAll('.subtabs').forEach(marcaRolagem));
/* ===== Janelas de preenchimento: registro de hoje e "marcar estudado" com nota de domínio ===== */
const Reg={
  abrir(){ const iso=D.iso(D.today()), g=Dia.get(iso), nd=DiaD.ondeE(iso);
    const seg=(k,nome)=>'<div class="field"><span>'+nome+' (1 a 5)</span><div class="seg" role="group" aria-label="'+nome+'">'+[1,2,3,4,5].map(v=>'<button type="button" data-act="reg-seg" data-arg="'+k+'|'+v+'" aria-pressed="'+(g[k]===v)+'">'+v+'</button>').join('')+'</div></div>';
    UI.sheet({title:'Registro de hoje',body:'<div data-rr="1">'+
      DiaD.campo(iso,'estudei','O que estudei','Fonte, capítulo, páginas, o que li ou resolvi')+
      DiaD.campo(iso,'entendi','O que entendi, com minhas palavras','Explique como se fosse para outra pessoa')+
      DiaD.campo(iso,'duvidas','Dúvidas e o que ficou confuso','Anote para voltar depois')+
      UI.field('Tempo estudado (minutos)','<input type="number" inputmode="numeric" min="0" placeholder="'+D.horasDia(iso)+'" data-store="dias.'+iso+'.diario.min" value="'+UI.esc(g.min||'')+'">')+
      '<div class="di-g">'+seg('humor','Humor')+seg('energia','Energia')+'</div></div>'+
      '<p class="note">O texto é salvo enquanto você digita.</p><div class="row-btns">'+(nd?UI.btn({label:'Abrir o dia inteiro',act:'open-dia',arg:nd}):'')+UI.btn({label:'Concluir',style:'primary',act:'close'})+'</div>'}); },
  seg(el,arg){ const [k,v]=arg.split('|'), iso=D.iso(D.today());
    Store.setp(['dias',iso,'diario',k],Dia.get(iso)[k]===+v?'':+v,true); Store.save();
    const atual=Dia.get(iso)[k]; el.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(atual===+b.dataset.arg.split('|')[1]))); }
};
const Mar={ tmp:null,
  abrir(id){ if(!findAssunto(id)) return; Mar.tmp={id:id}; Mar.ok(); },
  seg(){},
  ok(){ const t=Mar.tmp; if(!t) return UI.close(); Mar.tmp=null;
    const r=Rev.marcar(t.id); UI.close(); UI.toast(r.novos?'Marcado. '+D.plural(r.novos,'revisão criada','revisões criadas'):'Já marcado hoje'); App.render(true); }
};

/* ===== notas de domínio: recalculam a cada resposta ===== */
Fc.responder=(function(f){ return function(c){ const r=f.apply(this,arguments); try{ if(c&&c.a) Auto.dom([c.a]); }catch(e){} return r; }; })(Fc.responder);
Rev.responder=(function(f){ return function(key){ const r=f.apply(this,arguments); try{ const x=Store.getp(['revisoes',key]); if(x&&x.a) Auto.dom([x.a]); }catch(e){} return r; }; })(Rev.responder);
/* jogos de Diferenciar: no fim da partida, soma as respostas do assunto (a partida de flashcards pessoais já conta em Recordar) */
Jg.regResp=function(k,a,n,ac){ if(!a||!findAssunto(a)||!(n>0)) return; const j=Jg.est(); j.resp=j.resp||{}; const o=j.resp[a]=j.resp[a]||{}, t=o[k]=o[k]||[0,0]; t[0]+=n; t[1]+=ac; Store.save(); Auto.dom([a]); };
[['terFim','ter'],['forFim','for'],['ordFim','ord']].forEach(([f,k])=>{ const F=Jg[f]; Jg[f]=function(){ const g=Jg.g; let reg=null;
  try{ if(g&&g.tipo===k&&g.s&&!g.s.fc&&g.s.a){ if(k==='ord'){ const n=g.o.length; reg=[g.s.a,n,Math.max(0,n-Math.max(0,g.tent-1))]; } else reg=[g.s.a,g.nb||g.fila.length,g.ac]; } }catch(e){}
  const r=F.apply(this,arguments); try{ if(reg) Jg.regResp(k,reg[0],reg[1],reg[2]); }catch(e){} return r; }; });
/* ===== CHEFÃO DA SEMANA: o assunto mais fraco vira um chefão em 3 fases; cada acerto o fere, cada erro faz ele contra-atacar (5 energias) ===== */
Jg.NOME.bos='Chefão';
Jg._lista3=Jg.lista; Jg.lista=function(t){ return t==='bos'?Jg.bosSets():Jg._lista3(t); };
Jg._INI3=Jg.INI; Jg.INI=function(t,s){ if(t==='bos'){ try{ Jg.regIni(t,s); }catch(e){} return Jg.bosIni(s); } return Jg._INI3(t,s); };
Jg._act3=Jg.act; Jg.act=function(a){ const c=String(a).split(':')[0]; if(c==='bs'){ Jg.bosResp(+String(a).split(':')[1]); return; } if(c==='bsn'){ Jg.bosNext(); return; } if(c==='bsv'){ Jg.bosCont(); return; } return Jg._act3.apply(Jg,arguments); };
Jg._recTxt3=Jg.recTxt; Jg.recTxt=function(t,id){ if(t==='bos'){ const r=Jg.est().rec[id]; return r?'Melhor: '+D.plural(r.v,'acerto','acertos'):'Ainda sem partidas'; } return Jg._recTxt3.apply(Jg,arguments); };
Object.assign(Jg.IC,{g_bos:'<path d="M5.5 10L4 3.5l5 3.2zM18.5 10L20 3.5l-5 3.2z"/><path d="M3 15c-.8-6.500 3.500-10.500 9-10.500S20.800 8.500 21 15c0 3.500-2.500 5.500-5.500 5.500h-7C5.500 20.500 3 18.500 3 15z"/><circle cx="8.700" cy="12.500" r="2.200" style="fill:var(--c2,#B02A5B)"/><circle cx="15.300" cy="12.500" r="2.200" style="fill:var(--c2,#B02A5B)"/><path d="M8.500 17.200q3.500 2 7 0" fill="none" style="stroke:var(--c2,#B02A5B)" stroke-width="1.700" stroke-linecap="round"/>'});
Jg.GI.bos='g_bos'; Jg.GC.bos=['#FF7A7A','#B02A5B'];
/* questões do banco que cabem no jogo: sem figura, sem "exceto/incorreta" e com texto-base curto, quando houver */
Jg.bosPool=function(a){ const B=window.BANCO_QUESTOES; if(!B||!Array.isArray(B.questoes)) return []; Jg._bosP=Jg._bosP||{}; if(Jg._bosP[a]) return Jg._bosP[a];
  const dep=/\b(texto|trecho|par[aá]grafo|figura|tira|charge|tirinha|cartum|gr[aá]fico|tabela|imagem|abaixo|acima|destacad[oa]s?|sublinhad[oa]s?|colchetes)\b/i, ref=/(anteriores|nenhuma das|todas as alternativas|alternativas? [a-e]\b)|^(?:[IVX]+(?:,| e)?\s*)+(?:apenas)?\.?$/i;
  return Jg._bosP[a]=B.questoes.filter(x=>{ if(!x||x.a!==a||!Array.isArray(x.alt)||x.alt.length<4||typeof x.e!=='string'||x.e.length>700||Jg.DES_NEG.test(x.e)) return false;
    const gi='ABCDE'.indexOf(x.g); if(gi<0||gi>=x.alt.length||!x.alt.every(t=>typeof t==='string'&&t&&t.length<=300&&!ref.test(t))) return false;
    if(x.tb){ const t=B.textos&&B.textos[x.tb]; return !!t&&!t.img&&typeof t.txt==='string'&&t.txt.length<=2800; } return !dep.test(x.e); }); };
Jg.bosAlvos=function(){ const st={}, L=[]; Object.values(Store.data.questoes||{}).forEach(q=>{ if(!q||!q.a) return; const g=st[q.a]=st[q.a]||{n:0,ac:0}; (q.hist||[]).forEach(h=>{ if(h&&h.d){ g.n++; if(h.ok) g.ac++; } }); });
  ['esp','por','pol'].forEach(k=>{ const E=Data.eixos[k]; if(!E) return; const mp=E.meta*100/E.q; E.assuntos.forEach(a=>{ const P=Jg.bosPool(a[0]); if(P.length<8) return; const g=st[a[0]]||{n:0,ac:0};
      L.push({id:a[0],nome:a[1],k:k,prio:a[2],n:g.n,ac:g.ac,p:g.n?Math.round(g.ac*100/g.n):null,mp:Math.round(mp),perda:g.n>=5?g.n*mp/100-g.ac:0,pool:P}); }); }); return L; };
Jg.bosEscolhe=function(L){ const f=L.filter(c=>c.n>=5).sort((a,b)=>b.perda-a.perda||a.p-b.p);
  if(f.length){ const c=f[0]; return {c:c,why:c.ac+' de '+c.n+' acertos ('+c.p+'%), meta '+c.mp+'%'}; }
  const s=L.slice().sort((a,b)=>a.n-b.n||(a.prio==='Alta'?0:1)-(b.prio==='Alta'?0:1))[0]; return s?{c:s,why:'ainda com poucos dados: o menos treinado'}:null; };
Jg.bosSets=function(){ const L=Jg.bosAlvos(), out=[], vis={}; if(!L.length) return out;
  const mk=(id,rot,sel)=>{ const r=Jg.bosEscolhe(sel); if(!r||vis[r.c.id]) return; vis[r.c.id]=1; const c=r.c;
    out.push({id:id,nome:'Chefão: '+c.nome,desc:rot+' · '+r.why+'.',nota:'Vem do banco de questões da plataforma. O gabarito é o do banco: em caso de dúvida, confira na prova original.',a:c.id,k:c.k,c:c,itens:()=>c.pool}); };
  mk('bs-geral','Seu ponto mais fraco',L); ['esp','por','pol'].forEach(k=>mk('bs-'+k,Data.eixos[k].curto,L.filter(c=>c.k===k))); return out; };
/* ---- mecânica: 5 energias; o chefão tem 1 segmento de vida por questão (8 a 10); só acerto tira vida; erro = contra-ataque (-1 energia) e a questão volta; 4 acertos seguidos devolvem 1 energia ---- */
Jg.BOS_MAX=5;
Jg.bosCor=function(k){ return {esp:'#7C66FF',pol:'#2FB38A',por:'#E8703A'}[k]||'#7C66FF'; };
Jg.bosFase=function(g){ const r=(g.n-g.hit)/g.n; return g.hit>=g.n?'v':r>2/3?'1':r>1/3?'2':'3'; };
Jg.bosSvg=function(k){ const c=Jg.bosCor(k), d='#140D3F', S='stroke="'+d+'" stroke-linecap="round" fill="none"';
  return '<svg class="bs-svg" viewBox="0 0 200 176" aria-hidden="true">'+
    '<path class="a1 a2" d="M142 52l16-40-36 24z" fill="'+c+'"/><path class="a3 av" d="M142 52l8-18-22 10z" fill="'+c+'"/><path class="g3" d="M168 26l8 10-11 3z" fill="'+c+'"/><path d="M58 52L42 12l36 24z" fill="'+c+'"/>'+
    '<path d="M28 118C20 62 54 32 100 32s80 30 72 86c-3 18-18 30-38 30H66c-20 0-35-12-38-30z" fill="'+c+'"/><ellipse cx="100" cy="76" rx="56" ry="32" fill="#fff" opacity=".12"/>'+
    '<g class="g2" '+S+' stroke-width="2.6"><path d="M96 34l-6 16 10 8-8 14"/></g><g class="g3" '+S+' stroke-width="2.6"><path d="M142 52l-10 14 12 6M58 62l12 10-6 12"/></g>'+
    '<circle class="g3" cx="140" cy="104" r="9" fill="'+d+'" opacity=".25"/><g class="g3"><rect x="72" y="38" width="42" height="11" rx="3" transform="rotate(-12 93 43)" fill="#F4E4C1"/><path d="M86 41v6M96 39v6M106 37v6" stroke="#C9B58A" stroke-width="1.6"/></g>'+
    /* olhos */
    '<g class="a1"><circle cx="70" cy="84" r="17" fill="#fff"/><circle cx="130" cy="84" r="17" fill="#fff"/><circle cx="73" cy="87" r="8" fill="'+d+'"/><circle cx="127" cy="87" r="8" fill="'+d+'"/><path d="M46 62l36 12M154 62l-36 12" '+S+' stroke-width="7"/></g>'+
    '<g class="a2"><circle cx="70" cy="84" r="17" fill="#fff"/><circle cx="130" cy="84" r="17" fill="#fff"/><circle cx="72" cy="88" r="7" fill="'+d+'"/><circle cx="128" cy="92" r="6" fill="'+d+'"/><path d="M113 84a17 17 0 0134 0z" fill="'+c+'"/><path d="M46 62l36 12M120 74l32-8" '+S+' stroke-width="7"/></g>'+
    '<g class="a3"><circle cx="70" cy="84" r="17" fill="#fff"/><circle cx="130" cy="84" r="17" fill="#fff"/><g '+S+' stroke-width="2.4"><circle cx="70" cy="84" r="11"/><circle cx="70" cy="84" r="5.5"/><circle cx="130" cy="84" r="11"/><circle cx="130" cy="84" r="5.5"/></g><path d="M50 70q18-8 32 2M118 72q14-10 32-2" '+S+' stroke-width="5"/></g>'+
    '<g class="av"><circle cx="70" cy="84" r="17" fill="#fff"/><circle cx="130" cy="84" r="17" fill="#fff"/><path d="M60 74l20 20M80 74l-20 20M120 74l20 20M140 74l-20 20" '+S+' stroke-width="5"/></g>'+
    /* boca */
    '<g class="a1"><path d="M52 112q48 38 96 0z" fill="'+d+'"/><path d="M62 114l7 12 7-10M92 120l8 11 8-11M122 116l7 10 7-12" fill="#fff"/></g>'+
    '<g class="a2"><path d="M62 120h76" '+S+' stroke-width="6"/><path d="M74 114v12M88 114v12M102 114v12M116 114v12M130 114v12" '+S+' stroke-width="2.4" opacity=".7"/></g>'+
    '<g class="a3"><path d="M64 122q9-9 18 0t18 0 18 0 18 0" '+S+' stroke-width="5"/></g>'+
    '<g class="av"><path d="M74 118q26 12 52 0z" fill="'+d+'"/><ellipse cx="100" cy="128" rx="9" ry="8" fill="#FF8FB1"/></g>'+
    /* suor, estrelas, bandeira */
    '<path class="g2" d="M170 58q9 13 0 20-9-7 0-20z" fill="#8EE0FF"/><path class="g3" d="M30 74q9 13 0 20-9-7 0-20z" fill="#8EE0FF"/>'+
    '<g class="g3 bs-sts" fill="#D4F25A" font-size="16" text-anchor="middle"><text x="52" y="26">★</text><text x="100" y="14">★</text><text x="148" y="26">★</text></g>'+
    '<g class="av"><path d="M178 160V104" '+S+' stroke-width="3"/><path d="M178 104h-24l7 8-7 8h24z" fill="#fff"/></g></svg>'; };
Jg.bosVidas=function(v,m){ m=m||Jg.BOS_MAX; return Array.from({length:m},(_,i)=>'<span class="'+(i+1<=v?'':'off')+'">'+Jg.svg('heart')+'</span>').join(''); };
Jg.bosSeg=function(g){ return Array.from({length:g.n},(_,i)=>'<i class="'+(i<g.n-g.hit?'':'off')+'"></i>').join(''); };
Jg.bosFaseNome=function(f){ return {'1':'Confiante','2':'Abalado','3':'Cambaleando','v':'Derrotado'}[f]; };
Jg.BOS_FALA={ini:['Quer me enfrentar em <b>%</b>? Vamos ver o que você sabe.','Eu sou a sua maior dúvida em <b>%</b>!'],
  h1:['Hmpf! Foi só um arranhão.','Boa... mas ainda estou de pé.','Você estudou, hein?'],
  h2:['Ai! Isso doeu de verdade!','Minhas rachaduras! Como você sabe isso?','Não... de novo não!'],
  h3:['Tô vendo estrelas...','Mais um golpe e eu caio!','Para... por favor!'],
  f2:['Fase 2! Você me irritou... e me machucou.'],f3:['Fase 3! Estou cambaleando, mas não desisto!'],
  e:['Ha! Errou! Toma essa!','Sinto meu poder voltando!','Mais um passo para mim!','Essa doeu em você, não em mim!'],
  r:['Sequência! Você recuperou 1 de energia.'],v:['Impossível... você venceu...']};
Jg.bosFala=function(k,s){ const L=Jg.BOS_FALA[k]; return L[Math.floor(Math.random()*L.length)].replace('%',s||''); };
Jg.bosSom=function(t){ if(Store.data.config.sons===false) return; try{ if(!Jg.ac){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; Jg.ac=new AC(); } const a=Jg.ac; if(a.resume) a.resume();
    const S={hit:[[392,0,'square'],[587,.07,'square'],[880,.14,'triangle']],hurt:[[170,0,'sawtooth'],[120,.1,'sawtooth'],[85,.22,'sawtooth']],heal:[[523,0,'sine'],[784,.1,'sine'],[1047,.2,'sine']],
      ph:[[300,0,'square'],[450,.08,'square'],[300,.16,'square']],win:[[523,0,'triangle'],[659,.12,'triangle'],[784,.24,'triangle'],[1047,.38,'triangle'],[784,.56,'triangle'],[1047,.68,'triangle'],[1319,.82,'triangle']],lose:[[392,0,'sawtooth'],[330,.2,'sawtooth'],[262,.4,'sawtooth'],[196,.66,'sawtooth']]}[t]||[];
    S.forEach(([f,d,ty])=>{ const o=a.createOscillator(), g=a.createGain(), st=a.currentTime+d; o.type=ty; o.frequency.value=f; g.gain.setValueAtTime(.0001,st); g.gain.exponentialRampToValueAtTime(.16,st+.02); g.gain.exponentialRampToValueAtTime(.0001,st+.2); o.connect(g); g.connect(a.destination); o.start(st); o.stop(st+.22); }); }catch(e){} };
Jg.bosIni=function(s){ const c=s.c, Q=Store.data.questoes||{}, tx=(window.BANCO_QUESTOES||{}).textos||{}, pr={};
  c.pool.forEach(x=>{ const h=((Q[x.id]||{}).hist||[]).filter(z=>z&&z.d), u=h[h.length-1]; pr[x.id]=(!u?1:u.ok?0:2)+Math.random()*.9; });
  const fila=Jg.shuffle(c.pool.slice().sort((a,b)=>pr[b.id]-pr[a.id]).slice(0,10)).map(x=>{ const t=x.tb&&tx[x.tb], q=Q[x.id]||{};
    return {k:x.id,q:x.e,alt:x.alt.slice(),ok:'ABCDE'.indexOf(x.g),j:String(q.j||x.j||''),tt:t?(t.titulo||''):'',t:t?t.txt:'',re:0}; });
  Jg.g={tipo:'bos',s:s,fila:fila,i:0,n:fila.length,hit:0,vidas:Jg.BOS_MAX,seq:0,melhor:0,err:[],erk:{},fala:Jg.bosFala('ini',s.nome.replace(/^Chefão: /,'')),antes:Jg.nivel(),lock:false}; Jg.bosPerg(); };
Jg.bosArena=function(g,fim){ const f=Jg.bosFase(g), nm=g.s.nome.replace(/^Chefão: /,'');
  return '<div class="bs-arena'+(fim?' bs-end':'')+'" id="bs-ar" data-f="'+f+'"><div class="bs-say" id="bs-say" aria-live="polite"><span>'+g.fala+'</span></div>'+
    '<div class="bs-boss" id="bs-boss">'+Jg.bosSvg(g.s.c.k)+'</div>'+
    '<div class="bs-nm">'+UI.esc(nm)+' <small id="bs-fn">'+Jg.bosFaseNome(f)+'</small></div>'+
    '<div class="bs-hp" id="bs-hp" role="img" aria-label="Vida do chefão: '+(g.n-g.hit)+' de '+g.n+'">'+Jg.bosSeg(g)+'</div>'+
    '<div class="bs-me"><span>Sua energia</span><span class="bs-hr" id="bs-v" role="img" aria-label="'+D.plural(g.vidas,'energia','energias')+'">'+Jg.bosVidas(g.vidas)+'</span></div></div>'; };
Jg.bosPerg=function(){ const g=Jg.g; if(!g||g.tipo!=='bos') return; if(g.vidas<=0) return Jg.bosFim(false); if(g.hit>=g.n||g.i>=g.fila.length) return Jg.bosFim(g.hit>=g.n); g.cur=g.fila[g.i]; g.lock=false; const it=g.cur;
  Jg.tela('<div class="jg-hud"><span class="jg-chip" id="jg-n">'+(it.re?'Mais uma chance':'Golpe '+Math.min(g.hit+1,g.n)+' de '+g.n)+'</span>'+(g.seq>=2?'<span class="jg-chip" id="bs-sq">Sequência ×'+g.seq+'</span>':'')+'</div>'+Jg.bosArena(g)+
    (it.t?'<div class="jg-tx"><b>'+UI.esc(it.tt||'')+'</b>'+UI.esc(it.t)+'</div>':'')+'<div class="jg-q"><small>Acerte para ferir o chefão</small>'+UI.esc(it.q)+'</div><p class="jg-dica" id="jg-m" role="status" aria-live="polite">Escolha a alternativa certa. Erro = contra-ataque.</p><div id="bs-nx"></div>'+
    '<ul class="jg-ord">'+it.alt.map((t,k)=>'<li><button type="button" class="jg-oi" id="bs-op'+k+'" data-jg="bs:'+k+'"><span class="jg-on" aria-hidden="true">'+'ABCDE'[k]+'</span><span class="jg-ot"><b>'+UI.esc(t)+'</b></span></button></li>').join('')+'</ul>'); const bb=document.getElementById('jg-b'); if(bb) bb.classList.add('bs-b'); };
Jg.bosPop=function(txt,cor,alvo){ const ar=document.getElementById('bs-ar'), al=document.getElementById(alvo||'bs-boss'); if(!ar||!al) return; const e=document.createElement('b'), r=al.getBoundingClientRect(), q=ar.getBoundingClientRect();
  e.className='bs-pop'; e.textContent=txt; e.style.cssText='left:'+Math.round(r.left-q.left+r.width/2-14)+'px;top:'+Math.round(r.top-q.top+(alvo?0:r.height*.3))+'px;color:'+cor; ar.appendChild(e); setTimeout(()=>{ if(e.parentNode) e.parentNode.removeChild(e); },1000); };
Jg.bosAnim=function(c){ const ar=document.getElementById('bs-ar'); if(!ar) return; ar.classList.remove('hit','atk','ph'); void ar.offsetWidth; ar.classList.add(c); };
Jg.bosDiz=function(txt){ const e=document.getElementById('bs-say'); if(e) e.innerHTML='<span>'+txt+'</span>'; };
Jg.bosResp=function(k){ const g=Jg.g; if(!g||g.tipo!=='bos'||g.lock) return; g.lock=true; const it=g.cur, ok=k===it.ok, m=document.getElementById('jg-m');
  it.alt.forEach((x,j)=>{ const e=document.getElementById('bs-op'+j); if(!e) return; e.disabled=true; if(j===it.ok) e.classList.add('ok'); else if(j===k) e.classList.add('no'); });
  const ar=document.getElementById('bs-ar'), f0=Jg.bosFase(g);
  if(ok){ g.hit++; g.seq++; g.melhor=Math.max(g.melhor,g.seq); const f=Jg.bosFase(g), segs=document.querySelectorAll('#bs-hp i'); if(segs[g.n-g.hit]) segs[g.n-g.hit].classList.add('off');
    const hp=document.getElementById('bs-hp'); if(hp) hp.setAttribute('aria-label','Vida do chefão: '+(g.n-g.hit)+' de '+g.n); if(ar) ar.dataset.f=f; const fn=document.getElementById('bs-fn'); if(fn) fn.textContent=Jg.bosFaseNome(f);
    Jg.bosAnim('hit'); Jg.bosPop('-1','#FFD166'); Jg.burst(document.getElementById('bs-boss'),10);
    if(g.hit>=g.n){ Jg.bosSom('hit'); Jg.bosDiz(Jg.bosFala('v')); if(m){ m.className='jg-dica ok'; m.textContent='Golpe final!'; } clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g===g) Jg.bosFim(true); },1300); return; }
    let fala=Jg.bosFala('h'+f);
    if(f!==f0){ Jg.bosSom('ph'); Jg.bosAnim('ph'); fala=Jg.bosFala('f'+f); } else Jg.bosSom('hit');
    let extra=''; if(g.seq>=4&&g.seq%4===0&&g.vidas<Jg.BOS_MAX){ g.vidas++; const v=document.getElementById('bs-v'); if(v){ v.innerHTML=Jg.bosVidas(g.vidas); v.setAttribute('aria-label',D.plural(g.vidas,'energia','energias')); } Jg.bosPop('+1','#7BE0A3','bs-v'); Jg.bosSom('heal'); extra=' '+Jg.bosFala('r'); }
    Jg.bosDiz(fala); if(m){ m.className='jg-dica ok'; m.textContent='Acertou! O chefão perde 1 de vida.'+extra; }
    clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; g.i++; Jg.bosPerg(); },f!==f0?1800:1400); return; }
  g.vidas--; g.seq=0; Jg.bosSom('hurt'); Jg.bosAnim('atk'); Jg.bosPop('-1','#FF6B6B','bs-v'); const v=document.getElementById('bs-v'); if(v){ v.innerHTML=Jg.bosVidas(g.vidas); v.setAttribute('aria-label',D.plural(g.vidas,'energia','energias')); }
  if(!g.erk[it.k]){ g.erk[it.k]=1; g.err.push(it); } if(g.vidas>0) g.fila.push(Object.assign({},it,{re:(it.re||0)+1}));
  Jg.bosDiz(g.vidas>0?Jg.bosFala('e'):'Acabou a sua energia!');
  if(m){ m.className='jg-dica no'; m.textContent='Contra-ataque! Você perdeu 1 de energia'+(g.vidas>0?' e esta pergunta volta no fim. ':'. ')+'O certo é '+'ABCDE'[it.ok]+') '+it.alt[it.ok]+(it.j?' · '+(it.j.length>240?it.j.slice(0,240)+'…':it.j):''); }
  const nx=document.getElementById('bs-nx'); if(nx) nx.innerHTML='<div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="bsn">'+(g.vidas>0?'Continuar':'Ver resultado')+'</button></div>'; const b=nx&&nx.querySelector('button'); if(b) b.focus({preventScroll:true}); const bj=document.getElementById('jg-b'); if(bj) bj.scrollTop=0; };
Jg.bosNext=function(){ const g=Jg.g; if(!g||g.tipo!=='bos'||!g.lock) return; g.i++; Jg.bosPerg(); };
/* fim: primeiro a cena (vitória ou derrota), depois o resultado de sempre */
Jg.bosFim=function(win){ const g=Jg.g; if(!g||g.tipo!=='bos') return; clearTimeout(Jg._to); win=!!win&&g.hit>=g.n;
  const est=win?(g.vidas>=4?3:g.vidas>=2?2:1):1, xp=g.hit*4+(win?15:0)+g.vidas*3, rec=Jg.grava(g.s.id,g.hit,false,xp);
  g.fala=win?Jg.bosFala('v'):'Ha! Eu venci. Estude e volte!'; Jg._bsF={g:g,win:win,est:est,xp:xp,rec:rec}; Jg.g=null;
  const nm=g.s.nome.replace(/^Chefão: /,''), faltam=g.n-g.hit, titulo=win?(est===3?'Domínio total':est===2?'Vitória sólida':'Vitória suada'):'O chefão venceu desta vez';
  const estrelas=win?'<div class="bs-m" role="img" aria-label="'+est+' de 3 estrelas">'+[1,2,3].map(n=>'<span class="'+(n<=est?'on':'')+'" style="--d:'+(600+n*260)+'ms">'+Jg.svg('star')+'</span>').join('')+'</div>':'';
  const sts='<ul class="bs-st"><li><b>'+g.hit+' de '+g.n+'</b><span>golpes certeiros</span></li><li><b>'+g.vidas+' de '+Jg.BOS_MAX+'</b><span>energia restante</span></li><li><b>'+g.melhor+'</b><span>melhor sequência</span></li></ul>';
  const msg=win?'Você derrubou o chefão de <b>'+UI.esc(nm)+'</b>. Cada golpe foi uma questão que você acertou: o chefão caiu porque você aprendeu.':'O chefão de <b>'+UI.esc(nm)+'</b> ainda tem '+D.plural(faltam,'segmento de vida','segmentos de vida')+'. Os seus erros viram revisão: volte mais forte.';
  Jg.tela('<div class="bs-vit">'+Jg.bosArena(Object.assign({},g,{hit:win?g.n:g.hit}),true).replace('class="bs-arena bs-end"','class="bs-arena bs-end '+(win?'bs-ko':'bs-lose')+'"')+
    '<h2 class="bs-ban '+(win?'w':'l')+'">'+(win?'Chefão derrotado!':'Você caiu!')+'</h2><p class="bs-tt">'+titulo+'</p>'+estrelas+sts+'<p class="bs-msg">'+msg+'</p>'+
    '<div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="'+(win?'bsv':'ini:bos:'+g.s.id)+'">'+(win?'Ver resultado e XP':'Tentar de novo')+'</button>'+(win?'':'<button type="button" class="jg-btn g" data-jg="bsv">Ver o que errei</button>')+'</div></div>');
  Jg.bosSom(win?'win':'lose'); if(win){ const mm=()=>document.querySelector('.bs-m')||document.getElementById('bs-boss'); [200,900,1700].forEach(d=>setTimeout(()=>{ if(Jg._bsF&&document.querySelector('.bs-vit')) Jg.burst(mm(),18); },d)); } };
Jg.bosCont=function(){ const F=Jg._bsF; if(!F) return; Jg._bsF=null; const g=F.g, win=F.win;
  Jg.fimTela({titulo:win?'Chefão derrotado':'O chefão venceu desta vez',est:F.est,xp:F.xp,rec:F.rec,antes:g.antes,de:'bos:'+g.s.id,nota:g.s.nota||'',reverT:g.err.length?'Para rever':'',
    stats:[['acertos',g.hit],['energia',g.vidas],['melhor sequência',g.melhor]],rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.q.length>140?x.q.slice(0,140)+'…':x.q)+'</b><span>'+UI.esc('ABCDE'[x.ok]+') '+x.alt[x.ok])+'</span></li>').join(''),extra:''});
  if(g.err.length){ try{ Jg.revisaErros(g); }catch(e){ console.error(e); } } };
/* cartão no topo de Jogar */
Jg.bosCard=function(){ const L=Jg.bosSets(); if(!L.length) return '';
  return UI.card({id:'jg-bos',title:'Chefão da semana',sum:'Seu ponto fraco vira um chefão',body:'<p class="sub">Cada acerto fere o chefão e o enfraquece em 3 fases; cada erro faz ele contra-atacar e custa 1 das suas 5 energias. Acertou todas, ele cai. As questões são do banco, as que você mais errou vêm primeiro.</p><ul class="jg-l">'+
    L.map(s=>'<li class="jp-w"><button type="button" class="jp" data-jg="abrir:bos:'+s.id+'">'+Jg.gi('bos','sm')+'<span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('bos',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>'}); };
{ const css=document.createElement('style'); css.textContent=
'.bs-b>*{flex-shrink:0}.bs-hr{display:inline-flex;gap:4px;align-items:center}.bs-hr svg{width:20px;height:20px;color:#FF6B6B}.bs-hr .off{opacity:.22}'+
'.bs-arena{position:relative;border-radius:20px;padding:10px 14px 14px;background:radial-gradient(120% 90% at 50% 0%,#3A2A8C,#150F3A);color:#fff;overflow:hidden;margin:6px 0 14px}'+
'.bs-arena::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,transparent 45%,rgba(255,40,40,.6));opacity:0}'+
'.bs-say{min-height:40px;display:flex;justify-content:center;align-items:flex-end}.bs-say span{background:#fff;color:#140D3F;font-weight:700;font-size:var(--fs-s);padding:7px 12px;border-radius:14px;max-width:94%;text-align:center;position:relative;line-height:1.25}.bs-say span::after{content:"";position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#fff}'+
'.bs-boss{display:flex;justify-content:center;margin:12px 0 4px}.bs-svg{width:min(210px,58vw);height:auto;transform-origin:50% 90%;transition:scale .7s,rotate .7s,filter .7s;animation:bsf 3s ease-in-out infinite}'+
'.bs-svg .a1,.bs-svg .a2,.bs-svg .a3,.bs-svg .av,.bs-svg .g2,.bs-svg .g3{display:none}'+
'[data-f="1"] .a1,[data-f="2"] .a2,[data-f="2"] .g2,[data-f="3"] .a3,[data-f="3"] .g2,[data-f="3"] .g3,[data-f="v"] .av,[data-f="v"] .g2,[data-f="v"] .g3{display:inline}'+
'[data-f="2"] .bs-svg{scale:.94;filter:saturate(.85)}[data-f="3"] .bs-svg{scale:.86;rotate:-5deg;filter:saturate(.6) brightness(.95)}[data-f="v"] .bs-svg{scale:.8;filter:saturate(.4) brightness(.9)}'+
'[data-f="v"] .bs-sts,.bs-sts{animation:bsbl 1s steps(2) infinite}'+
'.bs-nm{text-align:center;font-weight:800;font-size:var(--fs-s)}.bs-nm small{display:inline-block;margin-left:6px;padding:2px 8px;border-radius:99px;background:rgba(255,255,255,.16);font-weight:700}'+
'.bs-hp{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:3px;margin:10px 0 8px}.bs-hp i{height:13px;border-radius:4px;background:#FF6B6B;transition:background .4s,transform .4s}.bs-hp i.off{background:rgba(255,255,255,.14);transform:scaleY(.55)}'+
'.bs-me{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:700;opacity:.95}'+
'.bs-pop{position:absolute;font-size:26px;font-weight:900;line-height:1;padding:4px 10px;border-radius:99px;background:rgba(20,13,63,.9);pointer-events:none;text-shadow:none;animation:bspop 1s ease-out forwards;z-index:3}'+
'.bs-arena.hit .bs-svg{animation:bsh .5s}.bs-arena.atk .bs-svg{animation:bsa .55s}.bs-arena.ph .bs-svg{animation:bsph .8s}.bs-arena.atk{animation:bssh .45s}.bs-arena.atk::after{animation:bsv .6s}.bs-arena.atk .bs-hr{animation:bssh .45s}'+
'.bs-end .bs-svg{animation:none}.bs-ko .bs-svg{animation:bsko 1.3s ease-in forwards}.bs-lose .bs-svg{animation:bsf 2s ease-in-out infinite}.bs-ko::before{content:"";position:absolute;left:50%;top:-30%;width:150%;aspect-ratio:1;margin-left:-75%;background:repeating-conic-gradient(rgba(212,242,90,.20) 0 9deg,transparent 9deg 18deg);animation:bsrot 16s linear infinite;pointer-events:none}'+
'.bs-vit{text-align:center}.bs-ban{margin:4px 0 0;font-size:28px;font-weight:900;animation:bspin .6s .4s both}.bs-ban.w{color:#9BB82E}.bs-ban.l{color:#E0457B}.bs-tt{margin:2px 0 8px;font-weight:700;opacity:.8}'+
'.bs-m{display:flex;justify-content:center;gap:8px;margin:6px 0 10px}.bs-m span{width:46px;height:46px;color:rgba(128,128,128,.28)}.bs-m span svg{width:100%;height:100%}.bs-m span.on{color:#FFC857;animation:bsstar .55s var(--d) both}'+
'.bs-st{list-style:none;padding:0;margin:8px 0;display:flex;gap:8px;justify-content:center}.bs-st li{flex:1;padding:8px 4px;border-radius:12px;background:rgba(124,102,255,.12);display:flex;flex-direction:column;gap:2px}.bs-st b{font-size:18px}.bs-st span{font-size:11px;opacity:.75}.bs-msg{margin:8px 4px 12px;line-height:1.4}'+
'@keyframes bsf{50%{translate:0 -5px}}@keyframes bsbl{50%{opacity:.25}}@keyframes bsh{20%{translate:-12px 0;filter:brightness(2.2)}50%{translate:9px 0}80%{translate:-4px 0}}@keyframes bsa{30%{scale:1.28;translate:0 16px;filter:drop-shadow(0 0 18px #ff3b3b)}}@keyframes bsph{40%{filter:brightness(2.4) saturate(2);scale:1.1}}'+
'@keyframes bssh{20%{translate:-7px 0}40%{translate:7px 0}60%{translate:-4px 0}80%{translate:3px 0}}@keyframes bsv{0%{opacity:0}30%{opacity:1}100%{opacity:0}}@keyframes bspop{0%{opacity:0;translate:0 10px}20%{opacity:1}100%{opacity:0;translate:0 -50px}}'+
'@keyframes bsko{0%{}40%{translate:0 -12px;rotate:-8deg}100%{translate:0 30px;rotate:78deg;scale:.8}}@keyframes bsrot{to{rotate:360deg}}@keyframes bspin{0%{scale:.3;opacity:0}70%{scale:1.15}100%{scale:1;opacity:1}}@keyframes bsstar{0%{scale:0;rotate:-90deg}70%{scale:1.35}100%{scale:1}}'+
'@media(prefers-reduced-motion:reduce){.bs-svg,.bs-arena,.bs-arena *,.bs-ko::before,.bs-ban,.bs-m span,.bs-sts{animation:none!important}}'; document.head.appendChild(css); }
/* ===== TRIBUNAL DA ÉTICA: um caso curto; você absolve ou condena e escolhe a regra do Código de Ética que justifica ===== */
Jg.NOME.tb='Tribunal da ética';
Jg.TB_R={r9:'Art. 9º · Sigilo e confidencialidade',r10:'Art. 10 · Quebra do sigilo só pelo menor prejuízo e com o estritamente necessário',r8:'Art. 8º · Autorização dos responsáveis para atender criança ou adolescente',r13:'Art. 13 · Aos responsáveis, só o estritamente essencial',r14:'Art. 14 · Informar o usuário sobre registro e observação',r15:'Art. 15 · Destino dos arquivos confidenciais',r12:'Art. 12 · Em equipe, registrar só o necessário',r16:'Art. 16 · Ética em estudos e pesquisas',r20:'Art. 20 · Regras para divulgar serviços',r6:'Art. 6º · Encaminhar o que foge ao campo e compartilhar só o relevante',r4:'Art. 4º · Valor informado antes do início',r2:'Art. 2º · Vedações ao psicólogo',r18:'Art. 18 · Instrumentos psicológicos não vão a leigos'};
/* [texto do caso, 1 = condena e 0 = absolve, regra certa, explicação, [duas regras erradas]] */
Jg.TB=[
 {id:'tb-sig',nome:'Sigilo, crianças e registros',desc:'Casos sobre sigilo, quebra, atendimento de criança, pesquisa e arquivos.',c:[
  ['O marido de uma paciente liga e pede à psicóloga que conte o que ela fala nas sessões. A psicóloga resume o conteúdo para tranquilizá-lo.',1,'r9','O sigilo protege a intimidade de quem é atendido. Informar terceiros, sem base ética ou legal, viola esse dever.',['r14','r4']],
  ['Um paciente descreve um plano concreto de ferir uma pessoa. O psicólogo avisa a autoridade e informa apenas o estritamente necessário.',0,'r10','Quando o sigilo entra em conflito com os princípios fundamentais, a quebra é possível, buscando o menor prejuízo e só o necessário.',['r14','r20']],
  ['Intimado a depor em juízo, o psicólogo entrega todo o prontuário e relata detalhes que nada têm a ver com o processo.',1,'r10','Mesmo havendo quebra, o psicólogo se restringe às informações estritamente necessárias.',['r16','r18']],
  ['Um adolescente de 15 anos inicia psicoterapia. O psicólogo o atende por meses sem pedir autorização a nenhum responsável.',1,'r8','Para atendimento não eventual de criança, adolescente ou interdito, é preciso autorização de ao menos um responsável.',['r15','r20']],
  ['A mãe de uma criança em atendimento pede relatos das sessões. A psicóloga comunica só o essencial para medidas em benefício da criança.',0,'r13','No atendimento de criança, adolescente ou interdito, comunica-se aos responsáveis apenas o estritamente essencial.',['r18','r4']],
  ['Uma pesquisadora publica os resultados sem identificar ninguém. Todos os participantes consentiram de forma livre e esclarecida.',0,'r16','Em pesquisa, garantem-se a participação voluntária com consentimento e o anonimato, salvo interesse manifesto dos participantes.',['r6','r15']],
  ['Ao encerrar o consultório, o psicólogo guarda os prontuários em local seguro e decide o destino dos arquivos confidenciais.',0,'r15','Na interrupção do trabalho, por qualquer motivo, o psicólogo zela pelo destino dos seus arquivos confidenciais.',['r12','r8']],
  ['Em equipe multiprofissional, o psicólogo registra no prontuário compartilhado só o que é necessário para os objetivos do trabalho.',0,'r12','Nos documentos de equipe multiprofissional, registram-se apenas as informações necessárias ao trabalho.',['r14','r6']],
  ['Um psicólogo grava as sessões em vídeo para estudo, sem avisar o paciente.',1,'r14','Meios de registro e observação da prática psicológica exigem informar o usuário desde o início.',['r10','r8']]]},
 {id:'tb-cond',nome:'Honorários, divulgação e conduta',desc:'Casos sobre divulgação, preço, encaminhamento, avaliação e vedações.',c:[
  ['Um psicólogo anuncia nas redes “cura garantida em cinco sessões” e destaca o preço promocional.',1,'r20','Na divulgação de serviços, não se faz previsão taxativa de resultados nem se usa o preço como publicidade.',['r4','r18']],
  ['Diante de um quadro que pede acompanhamento médico, a psicóloga encaminha a paciente ao psiquiatra e compartilha com ele só o relevante.',0,'r6','Demandas que extrapolam o campo são encaminhadas; entre profissionais, compartilha-se apenas o que qualifica o serviço.',['r2','r15']],
  ['O psicólogo só informa o valor da sessão no fim do primeiro mês e cobra mais do que o paciente imaginava.',1,'r4','O valor da remuneração deve ser comunicado antes do início do trabalho.',['r20','r16']],
  ['Uma psicóloga recebe um percentual de uma clínica a cada paciente que encaminha para lá.',1,'r2','É vedado receber ou pagar porcentagem por encaminhamento de serviços.',['r6','r4']],
  ['Convidado a avaliar um candidato que já é seu paciente, o psicólogo recusa, explicando que o vínculo comprometeria a avaliação.',0,'r2','É vedado atuar como perito ou avaliador quando vínculos pessoais ou profissionais afetem o trabalho. Recusar é a conduta correta.',['r10','r18']],
  ['Um psicólogo vende a um curso para leigos uma coleção de testes psicológicos.',1,'r18','Instrumentos e técnicas psicológicas não são cedidos nem vendidos a leigos.',['r20','r16']],
  ['Sem necessidade clínica, um psicólogo mantém o paciente em atendimento por meses a mais, só para garantir a renda.',1,'r2','É vedado prolongar desnecessariamente a prestação de serviços.',['r4','r12']],
  ['Em entrevista na TV, uma psicóloga divulga o diagnóstico de um cliente, sem citar o nome, mas com dados que o identificam.',1,'r2','É vedado divulgar diagnósticos ou resultados em meios de comunicação de modo a expor pessoas.',['r15','r8']]]}
];
Jg.tbSets=function(){ return Jg.TB.map(s=>({id:s.id,nome:s.nome,desc:s.desc,a:'esp-etica',nota:'Base: Código de Ética Profissional do Psicólogo (Resolução CFP 010/2005), escrito em casos fictícios para a plataforma. Confira o texto vigente em Ferramentas › Normas.',itens:()=>s.c})); };
Jg._lista4=Jg.lista; Jg.lista=function(t){ return t==='tb'?Jg.tbSets():Jg._lista4(t); };
Jg._INI4=Jg.INI; Jg.INI=function(t,s){ if(t==='tb'){ try{ Jg.regIni(t,s); }catch(e){} return Jg.tbIni(s); } return Jg._INI4(t,s); };
Jg._act4=Jg.act; Jg.act=function(a){ const p=String(a).split(':'), c=p[0]; if(c==='tbv'){ Jg.tbVeredito(+p[1]); return; } if(c==='tbr'){ Jg.tbRegra(p[1]); return; } if(c==='tbn'){ Jg.tbNext(); return; } return Jg._act4.apply(Jg,arguments); };
Jg._recTxt4=Jg.recTxt; Jg.recTxt=function(t,id){ if(t==='tb'){ const r=Jg.est().rec[id]; return r?'Melhor: '+D.plural(r.v,'caso certo','casos certos'):'Ainda sem partidas'; } return Jg._recTxt4.apply(Jg,arguments); };
Object.assign(Jg.IC,{g_tb:'<path d="M11 3h2v3.500h5v2h-.3l2.300 5.500a3 3 0 0 1-5.600 0l2.300-5.500H13v11h4v2H7v-2h4v-11H8.600l2.300 5.500a3 3 0 0 1-5.600 0l2.300-5.500H6v-2h5z"/>'});
Jg.GI.tb='g_tb'; Jg.GC.tb=['#FFD166','#B8651B','#140D3F'];
Jg.tbIni=function(s){ const V=Jg.est().tv=Jg.est().tv||{}, L=s.itens().map((c,k)=>({k:k,t:c[0],cond:c[1],r:c[2],ex:c[3],op:Jg.shuffle([c[2]].concat(c[4])),v:V[s.id+':'+k]||0}));
  const fila=Jg.shuffle(L.sort((a,b)=>a.v-b.v).slice(0,8));
  Jg.g={tipo:'tb',s:s,fila:fila,i:0,n:fila.length,pts:0,full:0,err:[],antes:Jg.nivel(),fase:0,lock:false}; Jg.tbPinta(); };
Jg.tbPinta=function(){ const g=Jg.g; if(!g||g.tipo!=='tb') return; if(g.i>=g.n) return Jg.tbFim(); const it=g.fila[g.i], F=g.fase;
  const ver=F>=1?'<p class="jg-dica '+(g.vOk?'ok':'no')+'" role="status">'+(g.vOk?'Veredito certo: ':'Veredito errado: ')+'era '+(it.cond?'condenar.':'absolver.')+'</p>':'';
  let corpo='';
  if(F===0) corpo='<p class="tb-p">Qual é o seu veredito?</p><ul class="jg-ord"><li><button type="button" class="jg-oi" data-foco data-jg="tbv:0"><span class="jg-on" aria-hidden="true">✓</span><span class="jg-ot"><b>Absolver</b><small>O psicólogo agiu de acordo com o Código</small></span></button></li><li><button type="button" class="jg-oi" data-jg="tbv:1"><span class="jg-on" aria-hidden="true">✗</span><span class="jg-ot"><b>Condenar</b><small>O psicólogo infringiu o Código</small></span></button></li></ul>';
  else if(F===1) corpo='<p class="tb-p">Qual regra justifica o veredito?</p><ul class="jg-ord">'+it.op.map((r,k)=>'<li><button type="button" class="jg-oi" id="tb-op'+k+'" data-jg="tbr:'+r+'"><span class="jg-on" aria-hidden="true">'+(k+1)+'</span><span class="jg-ot"><b>'+UI.esc(Jg.TB_R[r])+'</b></span></button></li>').join('')+'</ul>';
  else corpo='<p class="jg-dica '+(g.rOk?'ok':'no')+'" role="status">'+(g.rOk?'Regra certa: ':'A regra era: ')+UI.esc(Jg.TB_R[it.r])+'</p><p class="tb-ex">'+UI.esc(it.ex)+'</p><div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="tbn">'+(g.i+1>=g.n?'Ver resultado':'Próximo caso')+'</button></div>';
  Jg.tela('<div class="jg-hud"><span class="jg-chip">Caso '+(g.i+1)+' de '+g.n+'</span><span class="jg-chip">'+D.plural(g.full,'caso certo','casos certos')+'</span></div><div class="tb-c"><small>Caso '+(g.i+1)+'</small>'+UI.esc(it.t)+'</div>'+ver+corpo); };
Jg.tbVeredito=function(v){ const g=Jg.g; if(!g||g.tipo!=='tb'||g.fase!==0) return; const it=g.fila[g.i]; g.vOk=(v===it.cond); if(g.vOk) g.pts++; Jg.som(g.vOk?'ok':'no'); g.fase=1; Jg.tbPinta(); };
Jg.tbRegra=function(r){ const g=Jg.g; if(!g||g.tipo!=='tb'||g.fase!==1) return; const it=g.fila[g.i]; g.rOk=(r===it.r); if(g.rOk) g.pts++; Jg.som(g.rOk?'ok':'no');
  if(g.vOk&&g.rOk) g.full++; else g.err.push({it:it,v:g.vOk,r:g.rOk});
  const V=Jg.est().tv=Jg.est().tv||{}; V[g.s.id+':'+it.k]=Date.now(); g.fase=2; Jg.tbPinta(); };
Jg.tbNext=function(){ const g=Jg.g; if(!g||g.tipo!=='tb'||g.fase!==2) return; g.i++; g.fase=0; Jg.tbPinta(); };
Jg.tbFim=function(){ const g=Jg.g; if(!g||g.tipo!=='tb') return; const tot=g.n*2, p=tot?g.pts/tot:0, est=p>=.85?3:p>=.6?2:1, xp=g.pts*3+(g.full===g.n?10:0), rec=Jg.grava(g.s.id,g.full,false,xp); Jg.g=null;
  Jg.fimTela({titulo:est===3?'Justiça feita':est===2?'Bom julgamento':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'tb:'+g.s.id,nota:g.s.nota,reverT:g.err.length?'Para rever':'',
    stats:[['casos certos',g.full],['para rever',g.err.length]],
    rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.it.t.length>130?x.it.t.slice(0,130)+'…':x.it.t)+'</b><span>'+(x.it.cond?'Condenar':'Absolver')+' · '+UI.esc(Jg.TB_R[x.it.r])+'</span></li>').join(''),extra:''});
  try{ g.err.forEach(x=>Jg.cartaoErro('jg_tb_'+g.s.id+'_'+x.it.k,'Caso: '+x.it.t+' Absolver ou condenar? Qual regra do Código de Ética?',(x.it.cond?'Condenar':'Absolver')+' · '+Jg.TB_R[x.it.r]+'. '+x.it.ex,'esp-etica')); if(g.err.length){ Store.save(); const el=document.querySelector('.jg-fim'); if(el) el.insertAdjacentHTML('afterbegin','<p class="jg-nota">Salvo na sua revisão: '+D.plural(g.err.length,'flashcard para revisar','flashcards para revisar')+'.</p>'); } }catch(e){ console.error(e); } };
Jg.tbCard=function(){ return UI.card({id:'jg-tb',title:'Tribunal da ética',sum:'Absolva ou condene e cite a regra',body:'<p class="sub">Um caso curto por vez: você decide se o psicólogo agiu bem e escolhe o artigo do Código de Ética que justifica. Os casos errados viram flashcards.</p><ul class="jg-l">'+
  Jg.tbSets().map(s=>'<li class="jp-w"><button type="button" class="jp" data-jg="abrir:tb:'+s.id+'">'+Jg.gi('tb','sm')+'<span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('tb',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>'}); };
Jg._bosCard4=Jg.bosCard; Jg.bosCard=function(){ return Jg._bosCard4()+Jg.tbCard(); };
{ const css=document.createElement('style'); css.textContent='.tb-c{padding:18px;border-radius:22px;background:rgba(255,255,255,.12);font-size:var(--fs-b);font-weight:700;line-height:1.4}.tb-c small{display:block;margin-bottom:6px;font-size:var(--fs-s);font-weight:800;letter-spacing:.06em;text-transform:uppercase;opacity:.7}.tb-p{margin:0;font-weight:800;font-size:var(--fs-b)}.tb-ex{margin:0;font-size:var(--fs-b);line-height:1.45}.jg-ot small{display:block;font-weight:500;opacity:.8;font-size:var(--fs-s)}'; document.head.appendChild(css); }
/* ===== IMPOSTOR: quatro itens, três vão juntos e um é o impostor; nas afirmações, o impostor é a que está errada ===== */
Jg.NOME.imp='Impostor';
/* conjuntos que não trazem o assunto: mesma ligação que a tela de jogos usa */
Jg.IMP_FIXO={'t-raps':'esp-saude-mental','t-interna':'esp-saude-mental','t-eca':'esp-eca','t-testes':'esp-psicodiagnostico','t-metodos':'esp-geral','t-sentido':'por-semantica','m-pol8':'pol-digital','m-pol9':'pol-bioetica'};
Jg.impA=function(s){ return s.a||Jg.TERA[s.id]||Jg.IMP_FIXO[s.id]||''; };
Jg.impEixo=function(a){ try{ const f=a&&findAssunto(a); return f?f.eixo:''; }catch(e){ return ''; } };
/* cada semente é um impostor possível: um item da Triagem fora do grupo dos outros, ou um par da Memória com a definição trocada */
Jg.impSementes=function(){ const out=[];
  try{ (Jg.lista('tri')||[]).forEach(s=>{ if(s.banco||typeof s.bins!=='function'||typeof s.itens!=='function') return;
      const bins=s.bins(), itens=s.itens(), por={}; if(!bins||bins.length<2) return;
      itens.forEach(x=>{ (por[x.b]=por[x.b]||[]).push(x); });
      const grandes=bins.filter(b=>(por[b.id]||[]).length>=3); if(!grandes.length) return;
      itens.forEach(x=>{ if(x&&x.t&&grandes.some(b=>b.id!==x.b)) out.push({key:'g|'+s.id+'|'+x.t,tipo:'g',s:s,a:Jg.impA(s),item:x}); }); }); }catch(e){ console.error(e); }
  try{ (Jg.SETS.mem||[]).forEach(s=>{ const P=typeof s.pares==='function'?s.pares():s.pares; if(!Array.isArray(P)||P.length<6) return;
      P.forEach((p,k)=>{ if(p&&p[0]&&p[1]) out.push({key:'a|'+s.id+'|'+p[0],tipo:'a',s:s,a:Jg.impA(s),k:k,P:P}); }); }); }catch(e){ console.error(e); }
  return out; };
Jg.impSets=function(){ const todas=Jg.impSementes(), por={};
  todas.forEach(x=>{ const e=Jg.impEixo(x.a); if(e) (por[e]=por[e]||[]).push(x); });
  const nomeEixo=e=>{ try{ return Data.eixos[e].curto||e; }catch(_){ return e; } };
  const L=Object.keys(por).filter(e=>por[e].length>=8).map(e=>({id:'im-'+e,nome:nomeEixo(e),desc:'Quatro itens de '+nomeEixo(e)+': ache o que não pertence.',a:'',
    nota:'Base: os jogos de Triagem e de Memória da plataforma. Confira nas fontes do edital.',itens:()=>por[e]}));
  if(L.length>=2) L.push({id:'im-todos',nome:'Tudo misturado',desc:'Itens de todos os eixos na mesma partida.',a:'',nota:'Base: os jogos de Triagem e de Memória da plataforma. Confira nas fontes do edital.',itens:()=>todas});
  return L; };
/* monta uma rodada a partir da semente; devolve null se o conjunto não der */
Jg.impRodada=function(sd){
  if(sd.tipo==='g'){ const s=sd.s, bins=s.bins(), itens=s.itens(), por={};
    itens.forEach(x=>{ (por[x.b]=por[x.b]||[]).push(x); });
    const cand=bins.filter(b=>b.id!==sd.item.b&&(por[b.id]||[]).length>=3); if(!cand.length) return null;
    const X=cand[Math.floor(Math.random()*cand.length)], Yb=bins.find(b=>b.id===sd.item.b), tres=Jg.shuffle(por[X.id].slice()).slice(0,3);
    const alt=Jg.shuffle(tres.map(x=>({t:x.t,imp:false})).concat([{t:sd.item.t,imp:true}]));
    return {sd:sd,q:'g',alt:alt,ok:alt.findIndex(x=>x.imp),grupo:X.t,outro:Yb?Yb.t:'',item:sd.item.t}; }
  const P=sd.P, falso=P[sd.k], resto=P.map((p,i)=>i).filter(i=>i!==sd.k&&P[i]&&P[i][0]&&P[i][1]);
  if(resto.length<5) return null;
  const tres=Jg.shuffle(resto.slice()).slice(0,3), fora=resto.filter(i=>tres.indexOf(i)<0&&P[i][1]!==falso[1]); if(!fora.length) return null;
  const troca=P[fora[Math.floor(Math.random()*fora.length)]][1];
  const alt=Jg.shuffle(tres.map(i=>({t:P[i][0],d:P[i][1],imp:false})).concat([{t:falso[0],d:troca,imp:true}]));
  return {sd:sd,q:'a',alt:alt,ok:alt.findIndex(x=>x.imp),termo:falso[0],certo:falso[1],errada:troca}; };
Jg._lista5=Jg.lista; Jg.lista=function(t){ return t==='imp'?Jg.impSets():Jg._lista5(t); };
Jg._INI5=Jg.INI; Jg.INI=function(t,s){ if(t==='imp'){ try{ Jg.regIni(t,s); }catch(e){} return Jg.impIni(s); } return Jg._INI5(t,s); };
Jg._act5=Jg.act; Jg.act=function(a){ const p=String(a).split(':'), c=p[0]; if(c==='imv'){ Jg.impResp(+p[1]); return; } if(c==='imn'){ Jg.impNext(); return; } return Jg._act5.apply(Jg,arguments); };
Jg._recTxt5=Jg.recTxt; Jg.recTxt=function(t,id){ if(t==='imp'){ const r=Jg.est().rec[id]; return r?'Melhor: '+D.plural(r.v,'acerto','acertos'):'Ainda sem partidas'; } return Jg._recTxt5.apply(Jg,arguments); };
Object.assign(Jg.IC,{g_imp:'<path d="M3 11h18l-2.500-6.500a1 1 0 0 0-.9-.6H6.400a1 1 0 0 0-.9.6zM7 13a2.800 2.800 0 1 0 0 5.600A2.800 2.800 0 0 0 7 13zm10 0a2.800 2.800 0 1 0 0 5.600A2.800 2.800 0 0 0 17 13zM9.800 15.300h4.400v1.400H9.800z"/>'});
Jg.GI.imp='g_imp'; Jg.GC.imp=['#FF7A7A','#5F46E7'];
Jg.impIni=function(s){ const L=Jg.rod(s.id,s.itens(),10,x=>x.key), fila=[];
  L.forEach(sd=>{ if(fila.length>=8) return; const r=Jg.impRodada(sd); if(r) fila.push(r); });
  if(fila.length<3){ Jg.tela('<p class="tb-p">Ainda não há itens suficientes para esta partida.</p>'); return; }
  Jg.g={tipo:'imp',s:s,fila:fila,i:0,n:fila.length,hit:0,err:[],antes:Jg.nivel(),fase:0,pick:-1,lock:false}; Jg.impPinta(); };
Jg.impPinta=function(){ const g=Jg.g; if(!g||g.tipo!=='imp') return; if(g.i>=g.n) return Jg.impFim(); const r=g.fila[g.i], F=g.fase, E=s=>UI.esc(s);
  const alt=r.alt.map((x,k)=>'<li><button type="button" class="jg-oi'+(F?(x.imp?' ok':(k===g.pick?' no':'')):'')+'"'+(F?' disabled':' data-jg="imv:'+k+'"')+(!F&&k===0?' data-foco':'')+'><span class="jg-on" aria-hidden="true">'+(k+1)+'</span><span class="jg-ot"><b>'+E(x.t)+'</b>'+(x.d?'<small>'+E(x.d)+'</small>':'')+'</span></button></li>').join('');
  let fim='';
  if(F){ const ex=r.q==='g'
      ?'Os três são de «'+r.grupo+'». «'+r.item+'» é de «'+r.outro+'».'
      :'«'+r.termo+'» não combina com «'+r.errada+'». O certo é: «'+r.certo+'».';
    fim='<p class="jg-dica '+(g.acertou?'ok':'no')+'" role="status">'+(g.acertou?'Achou o impostor.':'Não era esse.')+'</p><p class="tb-ex">'+E(ex)+'</p><div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="imn">'+(g.i+1>=g.n?'Ver resultado':'Próxima rodada')+'</button></div>'; }
  Jg.tela('<div class="jg-hud"><span class="jg-chip">Rodada '+(g.i+1)+' de '+g.n+'</span><span class="jg-chip">'+D.plural(g.hit,'acerto','acertos')+'</span></div>'+
    '<div class="tb-c"><small>'+E(r.sd.s.nome)+'</small>'+(r.q==='g'?'Três destes itens vão juntos. Qual é o impostor?':'Três destas afirmações estão certas. Qual está errada?')+'</div>'+
    '<ul class="jg-ord">'+alt+'</ul>'+fim);
  if(F&&g.acertou){ try{ Jg.burst(document.querySelector('.jg-oi.ok'),10); }catch(e){} } };
Jg.impResp=function(k){ const g=Jg.g; if(!g||g.tipo!=='imp'||g.fase!==0||g.lock) return; const r=g.fila[g.i]; if(!r.alt[k]) return;
  g.pick=k; g.acertou=!!r.alt[k].imp; if(g.acertou) g.hit++; else g.err.push(r); Jg.som(g.acertou?'ok':'no'); g.fase=1; Jg.impPinta(); };
Jg.impNext=function(){ const g=Jg.g; if(!g||g.tipo!=='imp'||g.fase!==1) return; g.i++; g.fase=0; g.pick=-1; Jg.impPinta(); };
Jg.impFim=function(){ const g=Jg.g; if(!g||g.tipo!=='imp') return; const p=g.n?g.hit/g.n:0, est=p>=.85?3:p>=.6?2:1, xp=g.hit*4+(g.hit===g.n?10:0), rec=Jg.grava(g.s.id,g.hit,false,xp); Jg.g=null;
  const E=s=>UI.esc(s);
  Jg.fimTela({titulo:est===3?'Impostor desmascarado':est===2?'Bom olho':'Os impostores escaparam',est:est,xp:xp,rec:rec,antes:g.antes,de:'imp:'+g.s.id,nota:g.s.nota,reverT:g.err.length?'Para rever':'',
    stats:[['acertos',g.hit],['para rever',g.err.length]],
    rever:g.err.map((r,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+E(r.q==='g'?r.item:r.termo)+'</b><span>'+E(r.q==='g'?'Era de «'+r.outro+'»; os outros eram de «'+r.grupo+'»':'O certo: '+r.certo)+'</span></li>').join(''),extra:''});
  try{ g.err.forEach(r=>{ if(r.q==='g') Jg.cartaoErro('jg_'+r.sd.s.id+'_'+r.item,'Onde se encaixa: '+r.item+'?',r.outro,r.sd.a);
      else Jg.cartaoErro('jg_im_'+r.sd.s.id+'_'+r.termo,'Em «'+r.sd.s.nome+'»: qual é o par certo de «'+r.termo+'»?',r.certo,r.sd.a); });
    if(g.err.length){ Store.save(); const el=document.querySelector('.jg-fim'); if(el) el.insertAdjacentHTML('afterbegin','<p class="jg-nota">Salvo na sua revisão: '+D.plural(g.err.length,'flashcard para revisar','flashcards para revisar')+'.</p>'); } }catch(e){ console.error(e); } };
Jg.impCard=function(){ const L=Jg.impSets(); if(!L.length) return '';
  return UI.card({id:'jg-imp',title:'O impostor',sum:'Ache o item que não pertence',body:'<p class="sub">Quatro itens por vez: três vão juntos e um é o impostor. Em algumas rodadas, o impostor é a afirmação errada. Os erros viram flashcards.</p><ul class="jg-l">'+
  L.map(s=>'<li class="jp-w"><button type="button" class="jp" data-jg="abrir:imp:'+s.id+'">'+Jg.gi('imp','sm')+'<span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('imp',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>'}); };
Jg._bosCard5=Jg.bosCard; Jg.bosCard=function(){ return Jg._bosCard5()+Jg.impCard(); };
/* ===== CONSTRUA O SUS: cada acerto em Política de Saúde ergue uma obra numa cidade de 12 terrenos; a cidade fica salva ===== */
Jg.NOME.sus='Construa o SUS';
/* obra: [sigla, nome completo, cor, rótulo curto, o que faz no SUS] */
Jg.SUS_OB={sec:['SMS','Secretaria de Saúde','#A592FF','Secretaria','comanda a saúde no município'],cons:['CONS','Conselho de Saúde','#FFC857','Conselho','controle social: a comunidade fiscaliza e propõe (Lei 8.142)'],visa:['VISA','Vigilância Sanitária','#7BE0A3','Vigilância','vigilância sanitária e epidemiológica (CF, art. 200)'],praca:['AS','Academia da Saúde','#D4F25A','Academia','promoção da saúde e modos de vida saudáveis'],ubs:['UBS','Unidade Básica de Saúde','#5BE3F0','UBS','porta de entrada preferencial e coordenadora do cuidado'],farm:['FARM','Farmácia','#9AD0FF','Farmácia','assistência farmacêutica: os medicamentos do SUS'],caps:['CAPS','CAPS','#FF9BD2','CAPS','cuidado em saúde mental, na RAPS'],upa:['UPA','UPA 24 horas','#FFB36B','UPA','urgência e emergência, 24 horas'],samu:['SAMU','SAMU','#FF6B6B','SAMU','atendimento móvel de urgência'],hosp:['H','Hospital','#8C7BFF','Hospital','atenção hospitalar, de maior complexidade']};
Jg.SUS_N=12;
/* a cidade é construída sempre nesta ordem, de cima para baixo: gestão e prevenção, atenção básica, rede de atenção */
Jg.SUS_PLANO=['sec','cons','visa','praca','ubs','ubs','ubs','farm','caps','upa','samu','hosp'];
Jg.SUS_FAIXAS=['Gestão e prevenção','Atenção básica','Rede de atenção'];
Jg.susObra=function(a,n){ return Jg.SUS_PLANO[Math.min(Math.max(n,0),Jg.SUS_N-1)]; };
Jg.susCid=function(){ const j=Jg.est(), s=j.sus=(j.sus&&typeof j.sus==='object')?j.sus:{}; if(!Array.isArray(s.p)) s.p=[]; if(typeof s.c!=='number') s.c=0; s.p=s.p.slice(0,Jg.SUS_N).map((_,i)=>Jg.SUS_PLANO[i]); return s; };
Jg.susAdd=function(a){ const s=Jg.susCid(); if(s.p.length>=Jg.SUS_N){ s.c++; s.p=[]; } const o=Jg.SUS_PLANO[s.p.length]; s.p.push(o); Store.save(); return o; };
/* símbolo de cada obra, desenhado em torno de (0,0) */
Jg.susGl=function(o,cor){ const k='#140D3F', F='fill="'+k+'"';
  return ({sec:'<path d="M-7 10V-10" stroke="'+k+'" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M-6 -10h14l-4 5 4 5H-6z" '+F+'/>',
    cons:'<circle cx="-8" cy="-4" r="3.3" '+F+'/><circle cx="0" cy="-4" r="3.3" '+F+'/><circle cx="8" cy="-4" r="3.3" '+F+'/><path d="M-12.5 8a4.5 4.5 0 019 0zM-4.5 8a4.5 4.5 0 019 0zM3.5 8a4.5 4.5 0 019 0z" '+F+'/>',
    visa:'<path d="M0-11l9.5 3.6v6.4c0 5.6-4 9.2-9.5 11.4-5.5-2.2-9.5-5.8-9.5-11.4v-6.4z" '+F+'/><path d="M-4 0l3 3.2L4.6-3" fill="none" stroke="'+cor+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    praca:'<path d="M0 10C-12 3-12-7-5.8-7 -2.6-7-1-5 0-3 1-5 2.6-7 5.8-7 12-7 12 3 0 10z" '+F+'/>',
    ubs:'<path d="M-3.5-10h7v6.5h6.5v7h-6.5V10h-7V3.5H-10v-7h6.5z" '+F+'/>',
    farm:'<g transform="rotate(-40)"><rect x="-11.5" y="-5.2" width="23" height="10.4" rx="5.2" '+F+'/><path d="M0-5.2v10.4" stroke="'+cor+'" stroke-width="1.8"/></g>',
    caps:'<circle r="10.5" fill="none" stroke="'+k+'" stroke-width="2.4"/><circle cx="-3.6" cy="-3" r="1.7" '+F+'/><circle cx="3.6" cy="-3" r="1.7" '+F+'/><path d="M-5.2 3.4q5.2 5 10.4 0" fill="none" stroke="'+k+'" stroke-width="2.2" stroke-linecap="round"/>',
    upa:'<text y="5" text-anchor="middle" font-size="14" font-weight="800" '+F+'>24h</text>',
    samu:'<path d="M-13 6V-6h14l6.5 5H13V6z" '+F+'/><circle cx="-6" cy="7" r="3" '+F+' stroke="'+cor+'" stroke-width="1.4"/><circle cx="7" cy="7" r="3" '+F+' stroke="'+cor+'" stroke-width="1.4"/><path d="M-8.2-2.2h1.8v-1.9h1.8v1.9h1.8v1.8h-1.8v1.9h-1.8v-1.9h-1.8z" fill="'+cor+'"/>',
    hosp:'<text y="8" text-anchor="middle" font-size="23" font-weight="800" '+F+'>H</text>'})[o]||''; };
Jg.susSvg=function(novo){ const s=Jg.susCid(), N=Jg.SUS_N; let g='';
  for(let r=0;r<3;r++){ const y0=r*108;
    g+='<text x="6" y="'+(y0+13)+'" font-size="10" font-weight="700" letter-spacing=".9" fill="currentColor" opacity=".85">'+Jg.SUS_FAIXAS[r].toUpperCase()+'</text>'; }
  for(let i=0;i<N;i++){ const r=Math.floor(i/4), cx=(i%4)*90+45, y0=r*108, o=s.p[i], d=Jg.SUS_OB[o||Jg.SUS_PLANO[i]], prox=i===s.p.length;
    g+='<rect x="'+(cx-38)+'" y="'+(y0+78)+'" width="76" height="4" rx="2" fill="currentColor" opacity=".14"/>';
    if(!o){ g+='<g'+(prox?' class="su-next"':'')+'><rect x="'+(cx-29)+'" y="'+(y0+44)+'" width="58" height="32" rx="5" fill="none" stroke="'+(prox?'#7C5CFF':'currentColor')+'" stroke-width="2" stroke-dasharray="5 4" opacity="'+(prox?1:.35)+'"/><text x="'+cx+'" y="'+(y0+65)+'" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor" opacity="'+(prox?1:.75)+'">'+(i+1)+'</text></g>'+
        '<text x="'+cx+'" y="'+(y0+98)+'" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor" opacity="'+(prox?1:.75)+'">'+d[3]+'</text>'; continue; }
    g+='<g'+(novo&&i===s.p.length-1?' class="su-new"':'')+'><polygon points="'+(cx-36)+','+(y0+44)+' '+cx+','+(y0+21)+' '+(cx+36)+','+(y0+44)+'" fill="'+d[2]+'"/><polygon points="'+(cx-36)+','+(y0+44)+' '+cx+','+(y0+21)+' '+(cx+36)+','+(y0+44)+'" fill="#140D3F" opacity=".22"/>'+
      '<rect x="'+(cx-29)+'" y="'+(y0+44)+'" width="58" height="34" rx="4" fill="'+d[2]+'"/><g transform="translate('+cx+','+(y0+61)+')">'+Jg.susGl(o,d[2])+'</g></g>'+
      '<text x="'+cx+'" y="'+(y0+98)+'" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">'+d[3]+'</text>'; }
  return '<svg class="su-city" viewBox="0 0 360 324" role="img" aria-label="Cidade com '+s.p.length+' de '+N+' obras">'+g+'</svg>'; };
Jg.susProx=function(){ const s=Jg.susCid(); return s.p.length>=Jg.SUS_N?'':Jg.SUS_OB[Jg.SUS_PLANO[s.p.length]][1]; };

/* perguntas: os jogos de Escolha certa dos assuntos de Política de Saúde, sem texto-base e sem os flashcards pessoais */
Jg.susPool=function(){ const out=[];
  try{ (Jg.lista('ter')||[]).forEach(s=>{ if(s.fc||s.txt) return; const a=s.a||''; if(Jg.impEixo(a)!=='pol') return; let L; try{ L=s.itens(); }catch(e){ return; }
      (L||[]).forEach(it=>{ if(!it||!it.q||!it.c||it.t||!Array.isArray(it.pool)) return; if(it.pool.filter(x=>x&&x!==it.c).length<2) return;
        out.push({q:it.q,c:it.c,pool:it.pool,ex:it.ex||'',a:a,sid:s.id,k:it.k!=null?it.k:String(it.q).slice(0,40),key:s.id+'|'+(it.k!=null?it.k:it.q)}); }); }); }catch(e){ console.error(e); }
  return out; };
Jg.susSets=function(){ const todas=Jg.susPool(), por={};
  todas.forEach(x=>{ (por[x.a]=por[x.a]||[]).push(x); });
  const nome=a=>{ try{ return findAssunto(a).a[1]; }catch(_){ return a; } };
  const nota='Base: os jogos de Escolha certa de Política de Saúde. Confira nas fontes do edital, em Ferramentas › Normas.';
  const L=Object.keys(por).filter(a=>por[a].length>=6).map(a=>({id:'su-'+a,nome:nome(a),desc:'Cada acerto ergue a próxima obra da cidade.',a:a,nota:nota,itens:()=>por[a]}));
  if(L.length>=2) L.push({id:'su-todos',nome:'Todos os assuntos',desc:'Perguntas misturadas de todos os assuntos de Política de Saúde.',a:'',nota:nota,itens:()=>todas});
  return L; };
Jg._lista6=Jg.lista; Jg.lista=function(t){ return t==='sus'?Jg.susSets():Jg._lista6(t); };
Jg._INI6=Jg.INI; Jg.INI=function(t,s){ if(t==='sus'){ try{ Jg.regIni(t,s); }catch(e){} return Jg.susIni(s); } return Jg._INI6(t,s); };
Jg._act6=Jg.act; Jg.act=function(a){ const p=String(a).split(':'), c=p[0]; if(c==='suv'){ Jg.susResp(+p[1]); return; } if(c==='sun'){ Jg.susNext(); return; } return Jg._act6.apply(Jg,arguments); };
Jg._recTxt6=Jg.recTxt; Jg.recTxt=function(t,id){ if(t==='sus'){ const r=Jg.est().rec[id]; return r?'Melhor: '+D.plural(r.v,'obra','obras'):'Ainda sem partidas'; } return Jg._recTxt6.apply(Jg,arguments); };
Object.assign(Jg.IC,{g_sus:'<path d="M4 21V9l8-5 8 5v12h-5v-6H9v6zM11 7h2v2h2v2h-2v2h-2v-2H9V9h2z"/>'});
Jg.GI.sus='g_sus'; Jg.GC.sus=['#7BE0A3','#2E9C68'];
Jg.susIni=function(s){ const cd=Jg.susCid(); if(cd.p.length>=Jg.SUS_N){ cd.c++; cd.p=[]; Store.save(); }
  const L=Jg.rod(s.id,s.itens(),8,x=>x.key);
  Jg.g={tipo:'sus',s:s,fila:L,i:0,n:L.length,ac:0,obras:0,c0:cd.c,err:[],antes:Jg.nivel(),fase:0,pick:-1,cur:null,novo:'',lock:false}; Jg.susPerg(); };
Jg.susPerg=function(){ const g=Jg.g; if(!g||g.tipo!=='sus') return; if(g.i>=g.n) return Jg.susFim(); const it=g.fila[g.i];
  const d=Jg.shuffle(Array.from(new Set(it.pool.filter(x=>x&&x!==it.c)))).slice(0,2), op=Jg.shuffle([it.c].concat(d));
  g.cur={it:it,op:op,ok:op.indexOf(it.c)}; g.fase=0; g.pick=-1; g.novo=''; Jg.susPinta(); };
Jg.susPinta=function(){ const g=Jg.g; if(!g||g.tipo!=='sus'||!g.cur) return; const c=g.cur, it=c.it, F=g.fase, E=s=>UI.esc(s);
  const ops=c.op.map((t,k)=>'<li><button type="button" class="jg-oi'+(F?(k===c.ok?' ok':(k===g.pick?' no':'')):'')+'"'+(F?' disabled':' data-jg="suv:'+k+'"')+(!F&&k===0?' data-foco':'')+'><span class="jg-on" aria-hidden="true">'+(k+1)+'</span><span class="jg-ot"><b>'+E(t)+'</b></span></button></li>').join('');
  let fim='';
  if(F){ const ok=g.pick===c.ok;
    fim='<p class="jg-dica '+(ok?'ok':'no')+'" role="status">'+(ok?'Obra erguida: '+E(Jg.SUS_OB[g.novo][1])+', que '+E(Jg.SUS_OB[g.novo][4])+'.':'Sem obra desta vez. O certo é: '+E(it.c)+'.')+'</p>'+(it.ex?'<p class="tb-ex">'+E(it.ex)+'</p>':'')+'<div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="sun">'+(g.i+1>=g.n?'Ver a cidade':'Próxima pergunta')+'</button></div>'; }
  Jg.tela('<div class="jg-hud"><span class="jg-chip">Pergunta '+(g.i+1)+' de '+g.n+'</span><span class="jg-chip">'+D.plural(g.obras,'obra nova','obras novas')+'</span>'+(Jg.susProx()?'<span class="jg-chip">Próxima: '+E(Jg.susProx())+'</span>':'')+'</div>'+Jg.susSvg(F&&g.pick===c.ok)+
    '<div class="jg-q"><small>Acerte para construir</small>'+E(it.q)+'</div><ul class="jg-ord">'+ops+'</ul>'+fim); };
Jg.susResp=function(k){ const g=Jg.g; if(!g||g.tipo!=='sus'||g.fase!==0||g.lock||!g.cur||g.cur.op[k]===undefined) return; const c=g.cur, it=c.it, ok=k===c.ok;
  g.pick=k; g.fase=1;
  if(ok){ g.ac++; g.obras++; g.novo=Jg.susAdd(it.a); Jg.som('ok'); }
  else{ g.err.push(it); Jg.som('no'); }
  Jg.susPinta(); };
Jg.susNext=function(){ const g=Jg.g; if(!g||g.tipo!=='sus'||g.fase!==1) return; g.i++; Jg.susPerg(); };
Jg.susFim=function(){ const g=Jg.g; if(!g||g.tipo!=='sus') return; const n=g.n, p=n?g.ac/n:0, est=p>=.85?3:p>=.6?2:1, xp=g.ac*4+(n&&g.ac===n?10:0), rec=Jg.grava(g.s.id,g.ac,false,xp), cd=Jg.susCid(), completa=cd.c>g.c0||cd.p.length>=Jg.SUS_N; Jg.g=null;
  const E=s=>UI.esc(s);
  Jg.fimTela({titulo:completa?'Cidade completa':est===3?'A cidade cresceu':est===2?'Boas obras':'A obra começou',est:est,xp:xp,rec:rec,antes:g.antes,de:'sus:'+g.s.id,nota:g.s.nota,reverT:g.err.length?'Para rever':'',
    stats:[['obras novas',g.obras],['erros',g.err.length]],
    rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+E(x.q)+'</b><span>'+E(x.c)+'</span></li>').join(''),
    extra:'<p class="jg-nota">Sua cidade: '+cd.p.length+' de '+Jg.SUS_N+' obras'+(cd.c?' · '+D.plural(cd.c,'cidade completa','cidades completas'):'')+'.</p>'+Jg.susSvg(false)});
  try{ g.err.forEach(x=>Jg.cartaoErro('jg_'+x.sid+'_'+x.k,x.q,x.c,x.a));
    if(g.err.length){ Store.save(); const el=document.querySelector('.jg-fim'); if(el) el.insertAdjacentHTML('afterbegin','<p class="jg-nota">Salvo na sua revisão: '+D.plural(g.err.length,'flashcard para revisar','flashcards para revisar')+'.</p>'); } }catch(e){ console.error(e); } };
Jg.susCard=function(){ const L=Jg.susSets(); if(!L.length) return ''; const cd=Jg.susCid();
  return UI.card({id:'jg-sus',title:'Construa o SUS',sum:cd.p.length+' de '+Jg.SUS_N+' obras na sua cidade',body:'<p class="sub">Cada acerto em Política de Saúde ergue a próxima obra da cidade, na ordem do SUS: primeiro a gestão e a prevenção, depois a atenção básica e, por fim, a rede de urgência e especializada. A cidade fica salva entre as partidas e os erros viram flashcards.</p>'+Jg.susSvg(false)+'<ul class="jg-l">'+
  L.map(s=>'<li class="jp-w"><button type="button" class="jp" data-jg="abrir:sus:'+s.id+'">'+Jg.gi('sus','sm')+'<span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('sus',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>'}); };
Jg._bosCard6=Jg.bosCard; Jg.bosCard=function(){ return Jg._bosCard6()+Jg.susCard(); };
{ const css=document.createElement('style'); css.textContent='.su-city{display:block;width:100%;max-width:460px;height:auto;margin:6px auto 14px;color:#fff}.su-next{animation:supulse 1.6s ease-in-out infinite}@keyframes supulse{50%{opacity:.45}}.su-new{transform-box:fill-box;transform-origin:50% 100%;animation:supop .6s ease-out}@keyframes supop{0%{transform:scale(.2);opacity:0}70%{transform:scale(1.15)}100%{transform:scale(1);opacity:1}}@media(prefers-reduced-motion:reduce){.su-new,.su-next{animation:none}}'; document.head.appendChild(css); }
/* ===== DESAFIOS COMPACTOS: Chefão, Tribunal, Impostor e Construa o SUS viram 4 botões lado a lado; o cartão completo só abre no botão tocado ===== */
Jg.dsDef=function(){ const cd=(()=>{ try{ return Jg.susCid().p.length; }catch(e){ return 0; } })(), nb=(()=>{ try{ return (Jg.bosSets()||[]).length; }catch(e){ return 0; } })();
  return [['bos','Chefão da semana','Seu ponto fraco vira um chefão',nb>0,()=>Jg._bosCard4()],
    ['tb','Tribunal da ética','Absolva ou condene',true,()=>Jg.tbCard()],
    ['imp','O impostor','Ache o que não pertence',(Jg.impSets()||[]).length>0,()=>Jg.impCard()],
    ['sus','Construa o SUS',cd+' de '+Jg.SUS_N+' obras',(Jg.susSets()||[]).length>0,()=>Jg.susCard()]].filter(x=>x[3]); };
Jg.dsToggle=function(id){ S.sel.jde=S.sel.jde===id?'':id; App.render(true); };
Jg.bosCard=function(){ const D0=Jg.dsDef(); if(!D0.length) return ''; const sel=D0.some(x=>x[0]===S.sel.jde)?S.sel.jde:'';
  const tiles='<div class="jd-g" role="group" aria-label="Desafios">'+D0.map(x=>'<button type="button" class="jd-t" data-hd="'+x[0]+'" aria-expanded="'+(x[0]===sel)+'">'+Jg.gi(x[0],'sm')+'<span><b>'+UI.esc(x[1])+'</b><small>'+UI.esc(x[2])+'</small></span></button>').join('')+'</div>';
  const d=sel&&D0.find(x=>x[0]===sel); let card=''; if(d){ try{ card=d[4](); }catch(e){ console.error(e); } }
  return tiles+card; };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest?e.target.closest('[data-hd]'):null; if(b) Jg.dsToggle(b.dataset.hd); });
{ const css=document.createElement('style'); css.textContent='.jd-g{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}@media(min-width:760px){.jd-g{grid-template-columns:repeat(4,1fr)}}'+
  '.jd-t{display:flex;align-items:center;gap:10px;min-height:64px;padding:10px 12px;border-radius:18px;border:1px solid var(--line);background:var(--card);color:inherit;font:inherit;text-align:left;cursor:pointer}'+
  '.jd-t[aria-expanded="true"]{border-color:#5F46E7;box-shadow:0 0 0 2px rgba(95,70,231,.28)}.jd-t span{min-width:0}.jd-t b{display:block;font-size:var(--fs-b);line-height:1.2}.jd-t small{display:block;margin-top:2px;font-size:var(--fs-s);line-height:1.25;opacity:.75}'; document.head.appendChild(css); }
/* espera também o HTML terminar de executar os scripts em sequência (plano-dia.js e outros), para a primeira tela já sair com o plano unificado */
const DOM_PRONTO=document.readyState==='loading'?new Promise(ok=>document.addEventListener('DOMContentLoaded',ok,{once:true})):Promise.resolve();
Promise.all([BANCO_PRONTO,DOM_PRONTO]).then(()=>{ App.init(); App.tmRestore(); A11y.liga(); Sync.start(); });

