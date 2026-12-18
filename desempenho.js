/* Dados de Desempenho: somente leitura. Lê Store.data e não grava nada.
   Usa os componentes e as variáveis visuais do restante da plataforma (UI.card, .kpi, .hero, .bar, .tag, .li, chips). */
(function(){
'use strict';
const MIN=5,      /* respostas mínimas para avaliar um assunto */
      MIN_B=10,   /* respostas mínimas para uma barra do gráfico ser "firme" */
      EX=['esp','por','pol'];
const E=s=>UI.esc(s), pc=(a,n)=>n?Math.round(a*100/n):null, tx=p=>p==null?'—':p+'%';
const dt=i=>D.mk(D.parse(i)), dd=(a,b)=>D.diff(dt(a),dt(b)), fd=i=>i.slice(8)+'/'+i.slice(5,7);
const shift=(i,n)=>{ const d=dt(i); d.setDate(d.getDate()+n); return D.iso(d); };
const sel=(k,d)=>S.sel[k]!=null&&S.sel[k]!==''?S.sel[k]:d;
const plural=(n,a,b)=>D.plural(n,a,b);
const no=(d,[a,b])=>(!a||d>=a)&&(!b||d<=b);
const mpE=k=>Data.eixos[k].meta*100/Data.eixos[k].q;                       /* meta de cada eixo, em % */
const mpT=()=>EX.reduce((a,k)=>a+Data.eixos[k].meta,0)*100/EX.reduce((a,k)=>a+Data.eixos[k].q,0); /* 35 de 50 = 70% */
const W=r=>r.w==null?(r.ok?1:0):r.w;   /* peso da resposta: acerto com dúvida em simulado vale 0,5, como na nota de domínio */
const fa=x=>(Math.round(x*10)/10).toString().replace('.',',');
const pl2=(n,a,b)=>fa(n)+' '+(n===1?a:b);
const eixoDe=a=>{ const f=a&&findAssunto(a); return f?f.eixo:''; };

/* ---------- dados brutos: uma linha por resposta (treino + simulados finalizados com gabarito) ---------- */
function respostas(){ const L=[];
  Object.values(Store.data.questoes||{}).forEach(q=>(q.hist||[]).forEach(h=>{ if(h&&h.d) L.push({d:h.d,ok:!!h.ok,a:q.a||'',k:Qz.eixo(q),seg:h.seg||0}); }));
  Sim.feitos().filter(x=>Sim.Q[x.modo]).forEach(x=>Sim.areas(x.modo).forEach(([k,a,b])=>{ for(let n=a;n<=b;n++){ if(!(x.g&&x.g[n])) continue;
    const q=x.qs&&Sim.bq(x.qs[n]); { const ok=!!(x.r&&x.r[n]===x.g[n]); L.push({d:x.data,ok:ok,w:ok?((x.m&&x.m[n])?0.5:1):0,a:(q&&q.a)||'',k,seg:0}); } } }));
  return L.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0); }

/* ---------- filtros, janela de datas e período anterior ---------- */
function modelo(){
  let per=sel('dpper','30'); if(['7','30','90','all','custom'].indexOf(per)<0) per='30';
  const disc=EX.indexOf(sel('dpdisc',''))>=0?sel('dpdisc',''):'', hoje=D.iso(D.today());
  let ass=sel('dpass',''); if(ass&&(!findAssunto(ass)||(disc&&eixoDe(ass)!==disc))) ass='';
  let win=['',''], prev=null, rotulo='Todo o histórico';
  if(per==='custom'){ const v=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&D.parse(s)?s:'';
    let a=v(sel('dpde','')), b=v(sel('dpate','')); if(a&&b&&a>b){ const t=a; a=b; b=t; } win=[a,b];
    rotulo=(a||b)?(a?fd(a):'início')+' a '+(b?fd(b):'hoje'):'Datas livres';
    if(a&&b){ const n=dd(a,b)+1; prev=[shift(a,-n),shift(a,-1)]; } }
  else if(per!=='all'){ const n=+per; win=[shift(hoje,1-n),hoje]; prev=[shift(win[0],-n),shift(win[0],-1)]; rotulo='Últimos '+n+' dias'; }
  const ALL=respostas(), fl=r=>(!disc||r.k===disc)&&(!ass||r.a===ass), F=ALL.filter(fl);
  return {per,disc,ass,win,prev,rotulo,hoje,ALL,F,L:F.filter(r=>no(r.d,win)),P:prev?F.filter(r=>no(r.d,prev)):null}; }
const st=L=>{ const n=L.length, ac=Math.round(L.reduce((s,r)=>s+W(r),0)*10)/10; return {n,ac,er:n-ac,p:pc(ac,n)}; };
const dias=L=>new Set(L.map(r=>r.d)).size;
const tempoFmt=s=>s>=60?Math.floor(s/60)+' min '+(s%60)+' s':s+' s';

/* projeção na prova: aproveitamento de cada eixo x peso do eixo (25, 15 e 10), na mesma conta de Sim.calc */
function projecao(L){ let sm=0,w=0,c=0,peq=false;
  EX.forEach(k=>{ const Lk=L.filter(r=>r.k===k); if(!Lk.length) return; const q=Data.eixos[k].q; sm+=Lk.reduce((s,r)=>s+W(r),0)/Lk.length*q; w+=q; c++; if(Lk.length<MIN_B) peq=true; });
  return w?{eq:Math.round(sm*50/w),c,peq}:null; }

/* estatística por assunto do edital; "perda" = acertos que faltam para atingir a meta do eixo naquele volume de questões */
function assuntos(L,disc){ const G={}; L.forEach(r=>{ if(r.a&&findAssunto(r.a)){ const g=G[r.a]=G[r.a]||{n:0,ac:0}; g.n++; g.ac+=W(r); } });
  const out=[]; Object.keys(Data.eixos).filter(k=>!disc||k===disc).forEach(k=>Data.eixos[k].assuntos.forEach(a=>{
    const g=G[a[0]]||{n:0,ac:0}, mp=mpE(k), p=g.n?Math.round(g.ac*100/g.n):null, mr=Math.round(mp);
    out.push({id:a[0],k,nome:a[1],prio:a[2],n:g.n,ac:g.ac,er:g.n-g.ac,p,mp:mr,perda:g.n?g.n*mp/100-g.ac:0,
      s:g.n<MIN?'poucos':p>=mr?'forte':p>=mr-15?'atencao':'reforcar'}); }));
  return out; }
const ST={reforcar:['alta','Reforçar'],atencao:['warn','Atenção'],forte:['ok','Forte'],poucos:['nt','Poucos dados']};

/* ---------- peças visuais (mesmas classes do restante da plataforma) ---------- */
const barra=(p,k,meta)=>'<div class="dp-bm">'+UI.bar(p||0,k)+(meta!=null?'<em style="left:'+meta+'%" title="meta '+meta+'%"></em>':'')+'</div>';
const kpi=(v,l,s)=>'<div class="kpi"><b>'+v+'</b><span>'+l+'</span>'+(s?'<small>'+s+'</small>':'')+'</div>';
const strip=h=>'<div class="strip info">'+UI.ic('help')+'<div class="strip-b">'+h+'</div></div>';
const li=(t,s,r)=>'<li><div class="li"><div class="grow"><div class="t">'+t+'</div>'+(s?'<div class="s">'+s+'</div>':'')+'</div>'+(r||'')+'</div></li>';
const delta=(a,b,u)=>{ if(a==null||b==null) return UI.tag('nt','sem base'); const d=a-b; return UI.tag(d>0?'ok':d<0?'alta':'nt',d===0?'igual':(d>0?'+':'')+d+(u||'')); };
const linhaAss=a=>'<li><button type="button" class="li dp-li" data-act="open-edital" data-arg="'+a.k+'|'+a.id+'"><div class="grow">'+
  '<div class="dp-rt"><span class="t">'+E(a.nome)+'</span><b>'+tx(a.p)+'</b></div>'+barra(a.p,a.k,a.mp)+
  '<div class="s">'+fa(a.ac)+' de '+a.n+' · '+pl2(a.er,'erro','erros')+' · Prioridade '+E(a.prio)+'</div>'+
  '<div class="dp-tg">'+UI.eixoTag(a.k)+UI.tag(ST[a.s][0],ST[a.s][1])+'</div></div>'+UI.ic('chev','go')+'</button></li>';

function filtros(m){
  const grupos=Object.keys(Data.eixos).filter(k=>!m.disc||k===m.disc).map(k=>'<optgroup label="'+E(Data.eixos[k].curto)+'">'+Data.eixos[k].assuntos.map(a=>'<option value="'+a[0]+'"'+(a[0]===m.ass?' selected':'')+'>'+E(a[1])+'</option>').join('')+'</optgroup>').join('');
  const dsel='<option value="">Todas as disciplinas</option>'+EX.map(k=>'<option value="'+k+'"'+(k===m.disc?' selected':'')+'>'+E(Data.eixos[k].curto)+'</option>').join('');
  return UI.card({id:'dp-f',title:'Filtros',sum:m.rotulo+' · '+(m.disc?Data.eixos[m.disc].curto:'todas as disciplinas')+(m.ass?' · '+findAssunto(m.ass).a[1]:''),
    body:'<p class="sub" style="margin:0 0 8px">Período</p>'+UI.chips('dpper',[['7','7 dias'],['30','30 dias'],['90','90 dias'],['all','Tudo'],['custom','Datas']],'30')+
    (m.per==='custom'?'<div class="two" style="margin-top:12px">'+UI.field('De','<input type="date" data-sel="dpde" value="'+E(sel('dpde',''))+'">')+UI.field('Até','<input type="date" data-sel="dpate" value="'+E(sel('dpate',''))+'">')+'</div>':'')+
    '<div style="margin-top:14px">'+UI.field('Disciplina','<select data-sel="dpdisc">'+dsel+'</select>')+UI.field('Assunto','<select data-sel="dpass"><option value="">Todos os assuntos</option>'+grupos+'</select>')+'</div>'}); }

function vazio(m){
  if(!m.ALL.length) return UI.card({id:'dp-v',title:'Seus dados',body:UI.empty({em:'trend',text:'Ainda não há questões respondidas. Treine ou faça um simulado e os números aparecem aqui.',label:'Ir para Treinar',act:'goto',arg:'treinar/questoes'})});
  if(!m.F.length) return filtros(m)+UI.card({id:'dp-v',title:'Sem respostas neste filtro',body:UI.empty({em:'search',text:'Não há respostas para esta disciplina ou assunto. Troque o filtro acima.'})});
  if(!m.L.length) return filtros(m)+UI.card({id:'dp-v',title:'Sem respostas neste período',body:UI.empty({em:'search',text:'Você não respondeu questões nestas datas.'})+'<div class="row-btns" style="margin-top:12px"><button type="button" class="btn btn-secondary" data-act="chip" data-g="dpper" data-v="all">Ver todo o histórico</button></div>'});
  return ''; }

/* ---------- RESUMO ---------- */
function resumo(){ const m=modelo(), v=vazio(m); if(v) return {body:v};
  const s=st(m.L), pj=(!m.disc&&!m.ass)?projecao(m.L):null; let h=filtros(m);
  if(pj){ const eq=pj.eq, txt=eq>=35?'Acima da meta de segurança (35)':eq>=25?'Habilitada · faltam '+(35-eq)+' para a meta de 35':'Faltam '+(25-eq)+' para o mínimo de 25';
    h+='<div class="hero"><div class="hi">Se a prova fosse hoje · '+E(m.rotulo)+'</div><div class="big"><b>'+eq+'</b><span>de 50 acertos</span></div><span class="wk">'+txt+'</span>'+
      '<div class="dp-esc" role="img" aria-label="Projeção de '+eq+' em 50; mínimo 25, meta 35"><i style="width:'+eq*2+'%"></i><em style="left:50%"></em><em style="left:70%"></em><u style="left:50%">mín. 25</u><u style="left:70%">meta 35</u></div>'+
      '<p class="dp-n">Aproveitamento de cada disciplina x o peso dela na prova (25, 15 e 10 questões)'+(pj.c<3?'. Calculada só com '+pj.c+' de 3 disciplinas, as que têm respostas':'')+(pj.peq?'. Há disciplina com menos de '+MIN_B+' respostas: o número ainda oscila':'')+'.</p></div>'; }
  else { const mp=m.ass?Math.round(mpE(eixoDe(m.ass))):m.disc?Math.round(mpE(m.disc)):null;
    h+='<div class="hero"><div class="hi">Aproveitamento · '+E(m.rotulo)+'</div><div class="big"><b>'+tx(s.p)+'</b><span>'+fa(s.ac)+' de '+s.n+'</span></div>'+(mp!=null?'<span class="wk">'+(s.p>=mp?'Na meta de ':'Meta de ')+mp+'%</span>':'')+(s.n<MIN_B?'<p class="dp-n">Menos de '+MIN_B+' respostas: o número ainda oscila muito.</p>':'')+'</div>'; }
  const tm=m.L.filter(r=>r.seg>0), tmed=tm.length?Math.round(tm.reduce((a,r)=>a+r.seg,0)/tm.length):null;
  h+='<div class="dp-g">'+kpi(s.n,'questões respondidas')+kpi(tx(s.p),'aproveitamento',fa(s.ac)+' acertos e '+fa(s.er)+' erros')+kpi(dias(m.L),'dias com questões')+
    kpi(tmed==null?'—':tempoFmt(tmed),'tempo médio por questão',tmed==null?'só o treino registra tempo':'treino, '+tm.length+' respostas · prova: 3 min 36 s')+'</div>';
  /* por disciplina, com a meta do guia e o que falta */
  if(!m.ass){ const rows=EX.filter(k=>!m.disc||k===m.disc).map(k=>{ const Lk=m.L.filter(r=>r.k===k), a=st(Lk), q=Data.eixos[k].q, meta=Data.eixos[k].meta, mr=Math.round(mpE(k)), proj=a.n?a.ac/a.n*q:null; return {k,a,q,meta,mr,proj,falta:proj==null||a.n<MIN?0:Math.max(0,meta-proj)}; });
    const foco=rows.slice().sort((x,y)=>y.falta-x.falta)[0];
    h+=(!m.disc&&foco&&foco.falta>=.5?strip('<b>Priorize '+E(Data.eixos[foco.k].curto)+'.</b> No ritmo atual faltam cerca de '+Math.ceil(foco.falta)+' acertos para a meta desta disciplina.'):'')+
      UI.card({id:'dp-d',title:'Por disciplina',body:rows.map(r=>'<div class="dp-d"><div class="dp-rt"><span>'+UI.eixoTag(r.k)+(r.a.n&&r.a.n<MIN_B?' '+UI.tag('nt','Poucos dados'):'')+'</span><b>'+tx(r.a.p)+'</b></div>'+barra(r.a.p,r.k,r.mr)+
        '<div class="s">'+(r.a.n?fa(r.a.ac)+' de '+r.a.n+' · na prova: cerca de '+Math.round(r.proj)+' de '+r.q+' · meta '+r.meta+' ('+r.mr+'%)':'Sem respostas neste período · meta '+r.meta+' de '+r.q)+'</div></div>').join('')+'<p class="note">O traço na barra é a meta de segurança sugerida pelo guia.</p>'}); }
  /* prioridades */
  const A=assuntos(m.L,m.disc).filter(a=>(!m.ass||a.id===m.ass)&&a.n>=MIN&&a.perda>0).sort((x,y)=>y.perda-x.perda||(x.prio==='Alta'?0:1)-(y.prio==='Alta'?0:1)).slice(0,3);
  if(!m.ass) h+=UI.card({id:'dp-p',title:'Onde você mais perde pontos',body:A.length?'<ul class="list">'+A.map(linhaAss).join('')+'</ul><div class="row-btns" style="margin-top:12px">'+UI.btn({label:'Ver todos os assuntos',act:'sub',arg:'assuntos',cls:'sm'})+'</div>'+
    '<p class="note" style="margin-top:8px">Ordenados pelos acertos que faltam para a meta do eixo, considerando quantas questões você fez em cada assunto. Só entram assuntos com '+MIN+' ou mais respostas.</p>':
    UI.empty({em:'trend',text:'Nenhum assunto com '+MIN+' ou mais respostas abaixo da meta neste período. Quando houver, os de maior perda aparecem aqui.'})});
  /* comparação com o período anterior, do mesmo tamanho */
  if(m.P){ const a=st(m.L), b=st(m.P), ok=(x,y)=>x.n>=MIN&&y.n>=MIN, row=(t,cur,ant,dl)=>li(t,ant,'<span class="dp-v"><b>'+cur+'</b>'+dl+'</span>');
    const ant=(x,extra)=>x.n?'antes: '+tx(x.p)+' em '+plural(x.n,'questão','questões'):'Sem respostas no período anterior';
    let r=row('Aproveitamento',tx(a.p),ant(b),delta(ok(a,b)?a.p:null,ok(a,b)?b.p:null,' pts'));
    if(!m.disc&&!m.ass) EX.forEach(k=>{ const x=st(m.L.filter(q=>q.k===k)), y=st(m.P.filter(q=>q.k===k)); r+=row(E(Data.eixos[k].curto),tx(x.p),ant(y),delta(ok(x,y)?x.p:null,ok(x,y)?y.p:null,' pts')); });
    r+=row('Questões respondidas',a.n,'antes: '+b.n,delta(a.n,b.n))+row('Dias com questões',dias(m.L),'antes: '+dias(m.P),delta(dias(m.L),dias(m.P)));
    h+=UI.card({id:'dp-c',title:'Comparação com o período anterior',sum:'Os mesmos '+(m.win[1]?dd(m.win[0],m.win[1])+1:'')+' dias, logo antes.',body:'<ul class="list">'+r+'</ul><p class="note">Período anterior: '+fd(m.prev[0])+' a '+fd(m.prev[1])+'. A variação em pontos só aparece com '+MIN+' ou mais respostas dos dois lados.</p>'}); }
  return {body:h}; }

/* ---------- EVOLUÇÃO ---------- */
function baldes(L,modo){
  if(modo==='volume'){ const n=L.length, B=n>=400?100:n>=160?50:n>=60?20:10, o=[]; for(let i=0;i<n;i+=B){ const x=L.slice(i,i+B); o.push({rot:(i+1)+'–'+(i+x.length),n:x.length,ac:x.reduce((s,r)=>s+W(r),0)}); } return {o,un:'faixa de '+B+' questões'}; }
  const span=dd(L[0].d,L[L.length-1].d), un=span<=14?'dia':span<=98?'semana':'mês', G={};
  L.forEach(r=>{ let k=r.d; if(un==='semana'){ const d=dt(k); d.setDate(d.getDate()-(d.getDay()+6)%7); k=D.iso(d); } else if(un==='mês') k=k.slice(0,7);
    const g=G[k]=G[k]||{n:0,ac:0}; g.n++; g.ac+=W(r); });
  return {o:Object.keys(G).sort().map(k=>({rot:un==='mês'?k.slice(5)+'/'+k.slice(2,4):fd(k),n:G[k].n,ac:G[k].ac})),un}; }
function grafico(B,meta){ const W=Math.max(300,B.length*50+44), Y=p=>140-p*1.2; let s='';
  [0,50,100].forEach(v=>{ s+='<line x1="38" x2="'+(W-4)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text x="32" y="'+(Y(v)+4)+'" text-anchor="end">'+v+'%</text>'; });
  s+='<line class="m" x1="38" x2="'+(W-4)+'" y1="'+Y(meta)+'" y2="'+Y(meta)+'"/>';
  B.forEach((b,i)=>{ const p=b.ac*100/b.n, x=42+i*50, h=p*1.2;
    s+='<rect class="b'+(b.n<MIN_B?' lo':'')+'" x="'+x+'" y="'+(140-h)+'" width="30" height="'+h+'" rx="6"/><text class="v" x="'+(x+15)+'" y="'+(134-h)+'" text-anchor="middle">'+Math.round(p)+'%</text><text x="'+(x+15)+'" y="158" text-anchor="middle">'+b.rot+'</text><text x="'+(x+15)+'" y="174" text-anchor="middle">'+b.n+' q.</text>'; });
  return '<div class="dp-sc"><svg class="dp-svg" width="'+W+'" height="184" viewBox="0 0 '+W+' 184" role="img" aria-label="Aproveitamento: '+B.map(b=>b.rot+' '+Math.round(b.ac*100/b.n)+'% em '+b.n+' questões').join('; ')+'">'+s+'</svg></div>'; }
function constancia(m){ const A=[...new Set(m.L.map(r=>r.d))].sort(), SA=new Set(A);
  const ini=m.win[0]||A[0], fim=(m.win[1]&&m.win[1]<m.hoje)?m.win[1]:m.hoje, dom=i=>dt(i).getDay()===0;
  let total=0; for(let d=ini,k=0;d<=fim&&k<800;d=shift(d,1),k++) if(!dom(d)||SA.has(d)) total++;
  const folga=(a,b)=>{ let n=0; for(let d=shift(a,1),k=0;d<b&&k<800;d=shift(d,1),k++) if(!dom(d)) n++; return n; };
  let pausa=0, prev=shift(ini,-1); A.forEach(d=>{ pausa=Math.max(pausa,folga(prev,d)); prev=d; }); pausa=Math.max(pausa,folga(prev,shift(fim,1)));
  const SF=new Set(m.F.map(r=>r.d)); let seq=0, c=m.hoje; if(!SF.has(c)) c=shift(c,-1);
  for(let k=0;k<800;k++){ if(SF.has(c)){ seq++; } else if(!dom(c)) break; c=shift(c,-1); }
  return {ativos:A.length,total:Math.max(total,A.length),pausa,seq,porDia:Math.round(m.L.length/A.length)}; }

function evolucao(){ const m=modelo(), v=vazio(m); if(v) return {body:v}; let h=filtros(m);
  const vis=sel('dpvis','tempo'), bd=baldes(m.L,vis), B=bd.o.slice(-10), meta=Math.round(m.ass?mpE(eixoDe(m.ass)):m.disc?mpE(m.disc):mpT());
  let corpo;
  if(B.length<2) corpo=UI.empty({em:'trend',text:vis==='volume'?'Com mais respostas o gráfico por volume aparece aqui.':'A evolução aparece quando houver respostas em mais de um '+(bd.un==='dia'?'dia':bd.un)+'.'});
  else { const f=B.filter(b=>b.n>=MIN_B), u=f.length>1?f[f.length-1]:null, w=u?f[f.length-2]:null;
    corpo=grafico(B,meta)+'<p class="note" style="margin-top:8px">'+(vis==='volume'?'Cada barra é uma '+bd.un+', em ordem cronológica.':'Cada barra é '+(bd.un==='semana'?'uma semana (começa na segunda)':bd.un==='mês'?'um mês':'um dia')+'.')+' Linha tracejada: meta de '+meta+'%. Barras claras têm menos de '+MIN_B+' respostas.'+(bd.o.length>10?' Mostrando as últimas 10.':'')+'</p>'+
      (u?'<p style="margin-top:8px">Na última barra firme você fez <b>'+Math.round(u.ac*100/u.n)+'%</b>, '+(()=>{ const d=Math.round(u.ac*100/u.n)-Math.round(w.ac*100/w.n); return d===0?'igual à anterior.':(d>0?'<b>+':'<b>')+d+' pontos</b> em relação à anterior.'; })()+'</p>':''); }
  h+=UI.card({id:'dp-e',title:'Aproveitamento ao longo do tempo',body:UI.chips('dpvis',[['tempo','Por período'],['volume','Por volume']],'tempo')+'<div style="margin-top:12px">'+corpo+'</div>'});
  /* constância */
  const c=constancia(m), sem={}; m.L.forEach(r=>{ const d=dt(r.d); d.setDate(d.getDate()-(d.getDay()+6)%7); const k=D.iso(d), g=sem[k]=sem[k]||{n:0,ac:0}; g.n++; g.ac+=W(r); });
  const sp=Object.values(sem).filter(g=>g.n>=MIN_B).map(g=>Math.round(g.ac*100/g.n));
  h+=UI.card({id:'dp-k',title:'Constância',body:'<div class="dp-g">'+kpi(c.ativos+' de '+c.total,'dias com questões','domingo sem questões não conta como falta')+kpi(c.porDia,'questões por dia de estudo')+kpi(c.seq,'dias seguidos até agora','a sequência pula domingos')+kpi(c.pausa,'maior pausa no período','dias úteis sem questões')+'</div>'+
    (sp.length>=3?'<p>Entre as semanas com '+MIN_B+' ou mais respostas, o aproveitamento foi de <b>'+Math.min(...sp)+'%</b> a <b>'+Math.max(...sp)+'%</b>, uma variação de <b>'+(Math.max(...sp)-Math.min(...sp))+' pontos</b>.</p>':'<p class="note">A oscilação entre semanas aparece com 3 semanas de '+MIN_B+' ou mais respostas.</p>')});
  /* simulados e estudo: só no filtro geral */
  if(!m.disc&&!m.ass){ const S_=Sim.feitos().filter(x=>Sim.Q[x.modo]&&no(x.data,m.win)).reverse();
    h+=UI.card({id:'dp-s',title:'Simulados',body:S_.length?'<ul class="list">'+S_.map(x=>{ const k=Sim.calc(x), t=k.eq>=35?['ok','Na meta']:k.eq>=25?['warn','Habilitada']:['alta','Abaixo do mínimo'];
      return li(E(Sim.nome(x.modo))+' · '+Sim.dia(x.data),k.ac+' de '+Sim.total(x.modo)+' · projeção '+k.eq+' de 50','<span class="dp-v"><b>'+k.eq+'/50</b>'+UI.tag(t[0],t[1])+'</span>'); }).join('')+'</ul><p class="note">Mínimo de 25 acertos pelo edital; meta de segurança de 35.</p>':
      UI.empty({em:'trend',text:'Nenhum simulado finalizado neste período.'})}); }
  /* estudo e revisão */
  const fc=[], rv=[], f=l=>l.filter(r=>no(r.d,m.win)&&(!m.disc||r.k===m.disc)&&(!m.ass||r.a===m.ass));
  Object.values(Store.data.flashcards||{}).forEach(c=>(c.hist||[]).forEach(x=>fc.push({d:x.d,ok:x.r==='acertei',a:c.a,k:eixoDe(c.a)})));
  Object.values(Store.data.revisoes||{}).forEach(c=>(c.hist||[]).forEach(x=>rv.push({d:x.d,ok:x.r==='acertei',a:c.a,k:eixoDe(c.a)})));
  const R=st(f(rv)), C=st(f(fc)), ln=(t,x)=>li(t,x.n?x.ac+' de '+x.n+' marcados “Acertei”':'Sem registros neste filtro','<span class="dp-v"><b>'+tx(x.p)+'</b></span>');
  const er=Object.values(Store.data.erros||{}).filter(e=>e&&typeof e==='object'&&no(e.data||'',m.win)&&(!m.ass||e.a===m.ass)&&(!m.disc||(eixoDe(e.a)||e.eixo)===m.disc)).length;
  let ex=ln('Revisões',R)+ln('Flashcards',C)+li('Erros no caderno','Registrados com data neste filtro','<span class="dp-v"><b>'+er+'</b></span>');
  if(!m.disc&&!m.ass){ const hm=Object.keys(Store.data.dias||{}).filter(d=>no(d,m.win)).reduce((a,d)=>a+D.horasDia(d),0); ex=li('Horas nos blocos concluídos','Soma dos blocos marcados no plano do dia','<span class="dp-v"><b>'+D.hh(hm)+' h</b></span>')+ex; }
  const jg=Object.entries((Store.data.jogos||{}).resp||{}).filter(([a])=>findAssunto(a)&&(!m.disc||eixoDe(a)===m.disc)&&(!m.ass||a===m.ass));
  if(m.per==='all'&&jg.length){ let n=0,k=0; jg.forEach(([a,o])=>Object.values(o).forEach(t=>{ n+=t[0]; k+=t[1]; })); ex+=li('Jogos','Ficam à parte dos totais: não guardam a data','<span class="dp-v"><b>'+tx(pc(k,n))+'</b></span>'); }
  h+=UI.card({id:'dp-x',title:'Estudo e revisão',collapsed:true,sum:'Horas, revisões, flashcards e caderno de erros.',body:'<ul class="list">'+ex+'</ul>'});
  return {body:h}; }

/* ---------- ASSUNTOS ---------- */
function assuntosTela(){ const m=modelo(), v=vazio(m); if(v) return {body:v}; let h=filtros(m);
  const A=assuntos(m.L,m.disc).filter(a=>!m.ass||a.id===m.ass), com=A.filter(a=>a.n>0), sem=A.length-com.length, fil=sel('dpaf','todos'), ord=sel('dpord','perda');
  const firme=com.filter(a=>a.n>=MIN), pouco=com.filter(a=>a.n<MIN).sort((x,y)=>y.n-x.n);
  const alta=a=>a.prio==='Alta'?0:1;
  firme.sort(ord==='taxa'?(a,b)=>a.p-b.p||b.n-a.n:(a,b)=>b.perda-a.perda||alta(a)-alta(b)||a.p-b.p);
  const lista=(fil==='todos'?firme.concat(pouco):firme.filter(a=>a.s===fil)), nc=n=>firme.filter(a=>a.s===n).length;
  h+=UI.card({id:'dp-a',title:'Assuntos',sum:com.length+' de '+A.length+' com respostas.',body:
    '<div class="dp-g">'+kpi(nc('reforcar'),'para reforçar')+kpi(nc('atencao'),'em atenção')+kpi(nc('forte'),'fortes')+kpi(sem,'sem respostas','do edital, neste filtro')+'</div>'+
    UI.chips('dpaf',[['todos','Todos'],['reforcar','Reforçar'],['atencao','Atenção'],['forte','Fortes']],'todos')+
    '<p class="sub" style="margin:14px 0 8px">Ordenar por</p>'+UI.chips('dpord',[['perda','Mais pontos perdidos'],['taxa','Menor aproveitamento']],'perda')+
    '<div style="margin-top:12px">'+(lista.length?'<ul class="list">'+lista.map(linhaAss).join('')+'</ul>':UI.empty({em:'search',text:'Nenhum assunto nesta categoria.'}))+'</div>'+
    '<p class="note" style="margin-top:8px">“Pontos perdidos” são os acertos que faltam para a meta do eixo, no volume de questões que você fez no assunto. Reforçar: 16 pontos ou mais abaixo da meta. Atenção: até 15 abaixo. Fortes: na meta ou acima. Assuntos com menos de '+MIN+' respostas ficam como “Poucos dados”, no fim da lista. Respostas de simulados sem questão do banco entram nos totais, mas não aqui, por não terem assunto.</p>'});
  /* por que você erra: tipos do caderno de erros */
  const er=Object.values(Store.data.erros||{}).filter(e=>e&&typeof e==='object'&&no(e.data||'',m.win)&&(!m.ass||e.a===m.ass)&&(!m.disc||(eixoDe(e.a)||e.eixo)===m.disc));
  const cl=er.filter(Err.cl), por=Data.erros.map((t,i)=>({t:t[0],c:t[2],n:cl.filter(e=>+e.tipo===i).length}));
  if(er.length){ const top=por.slice().sort((a,b)=>b.n-a.n)[0];
    h+=UI.card({id:'dp-t',title:'Por que você erra',body:(cl.length?por.map((x,i)=>'<div class="dp-d"><div class="dp-rt"><span class="t">T'+(i+1)+' · '+E(x.t)+'</span><b>'+x.n+'</b></div>'+UI.bar(pc(x.n,cl.length),'viol')+'</div>').join('')+
      (top.n?strip('<b>Mais frequente: '+E(top.t)+'.</b> Corrigir: '+E(top.c)):''):'')+
      '<p class="note">'+(cl.length?plural(cl.length,'erro classificado','erros classificados')+' do caderno.':'')+(er.length>cl.length?' '+plural(er.length-cl.length,'erro ainda','erros ainda')+' a classificar no caderno.':'')+'</p>'}); }
  return {body:h}; }

/* ---------- registro da aba ---------- */
const i=Data.tabs.findIndex(t=>t.id==='treinar');
Data.tabs.splice(i+1,0,{id:'desempenho',label:'Dados',subs:[['resumo','Resumo'],['evolucao','Evolução'],['assuntos','Assuntos']],
  help:['Aqui você vê se está evoluindo e onde perde pontos.','Resumo: projeção na prova, disciplinas e prioridades. Evolução: gráficos e constância. Assuntos: o que reforçar.','Os filtros de período, disciplina e assunto valem para as três abas. Esta tela só mostra dados; nada é alterado.']});
Data.icons.desempenho='<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>';
S.sub.desempenho='resumo'; Screens.desempenho={resumo,evolucao,assuntos:assuntosTela};

const css=document.createElement('style'); css.textContent=
'.dp-g{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));margin:0 0 16px}.card-b .dp-g{margin:0 0 14px}'+
'.dp-g .kpi{min-width:0}.dp-g .kpi small{display:block;font-size:var(--fs-s);line-height:1.35;color:var(--txt2d);margin-top:2px}'+
'.hero .dp-n{font-size:var(--fs-s);line-height:1.45;opacity:.88;margin:12px 0 0}'+
'.dp-esc{position:relative;height:10px;border-radius:6px;background:rgba(255,255,255,.2);margin:18px 0 24px}.dp-esc i{display:block;height:100%;max-width:100%;border-radius:6px;background:var(--acc)}'+
'.dp-esc em{position:absolute;top:-5px;bottom:-5px;width:2px;margin-left:-1px;background:#fff;border-radius:1px}.dp-esc u{position:absolute;top:18px;transform:translateX(-50%);font-size:var(--fs-s);text-decoration:none;opacity:.9;white-space:nowrap}'+
'.dp-bm{position:relative;margin:6px 0 4px}.dp-bm .bar{margin:0}.dp-bm em{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:var(--txt);border-radius:1px}'+
'.dp-rt{display:flex;justify-content:space-between;align-items:baseline;gap:12px;min-width:0}.dp-rt .t{min-width:0}.dp-rt b{font-variant-numeric:tabular-nums;flex:none}'+
'.dp-d{margin:0 0 16px}.dp-d .s{font-size:var(--fs-s);color:var(--txt2d)}'+
'.dp-tg{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.dp-li{align-items:flex-start;padding:12px 0}.dp-li .go{transform:rotate(-90deg);margin-top:2px}'+
'.dp-v{display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex:none;text-align:right}.dp-v b{font-size:var(--fs-t);font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}'+
'.dp-sc{overflow-x:auto;direction:rtl;-webkit-overflow-scrolling:touch}.dp-sc>.dp-svg{direction:ltr;display:block;margin:0 auto;max-width:none}'+
'.dp-svg text{font-size:var(--fs-s);fill:var(--txt2d)}.dp-svg .v{font-weight:700;fill:var(--txt)}.dp-svg line{stroke:var(--line)}.dp-svg line.m{stroke:var(--pri);stroke-dasharray:4 4}.dp-svg .b{fill:var(--pri)}.dp-svg .b.lo{opacity:.35}';
document.head.appendChild(css);
})();
