/* Dados de Desempenho: somente leitura dos registros em Store.data; não grava nada */
(function(){
const F={per:'all',de:'',ate:'',disc:'',ass:''}, N={esp:'Específicos',por:'Português',pol:'Política de Saúde'};
const E=s=>UI.esc(s), pc=(a,n)=>n?Math.round(a*100/n):null, tx=p=>p==null?'—':p+'%';
const shift=(iso,n)=>{ const d=D.mk(D.parse(iso)); d.setDate(d.getDate()+n); return D.iso(d); };
const nomeA=a=>{ const f=a&&findAssunto(a); return f?f.a[1]:''; };
/* uma linha por resposta: treino (histórico da questão) e simulados finalizados com gabarito */
function respostas(){ const L=[];
  Object.values(Store.data.questoes||{}).forEach(q=>(q.hist||[]).forEach(h=>L.push({d:h.d,ok:!!h.ok,a:q.a||'',k:Qz.eixo(q),seg:h.seg})));
  sims().forEach(x=>Sim.areas(x.modo).forEach(([k,a,b])=>{ for(let n=a;n<=b;n++){ if(!(x.g&&x.g[n])) continue; const q=x.qs&&Sim.bq(x.qs[n]); L.push({d:x.data,ok:!!(x.r&&x.r[n]===x.g[n]),a:(q&&q.a)||'',k}); } }));
  return L; }
function sims(){ return Sim.feitos().filter(x=>Sim.Q[x.modo]); }
function janela(){ const h=D.iso(D.today()); if(F.per==='all') return ['',''];
  if(F.per==='custom') return [F.de,F.ate]; return [shift(h,1-F.per),h]; }
const no=(d,[a,b])=>(!a||d>=a)&&(!b||d<=b);
const filtro=r=>(!F.disc||r.k===F.disc)&&(!F.ass||r.a===F.ass);
const kpi=(v,l,c)=>'<div class="dp-k '+(c||'')+'"><b>'+v+'</b><span>'+l+'</span></div>';
const card=(t,b)=>'<section class="dp-c"><h3>'+t+'</h3>'+b+'</section>';
const barra=(nome,L,cor,meta)=>{ const ac=L.filter(r=>r.ok).length, p=pc(ac,L.length);
  return '<div class="dp-l"><div><span>'+E(nome)+'</span><b>'+tx(p)+'</b></div><div class="dp-b"><i style="width:'+(p||0)+'%;background:'+cor+'"></i>'+(meta?'<em style="left:'+meta+'%"></em>':'')+'</div><small>'+ac+' de '+L.length+(meta?' · meta '+meta+'%':'')+'</small></div>'; };
function evolucao(L){
  const dias=[...new Set(L.map(r=>r.d))].sort(), span=D.diff(D.mk(D.parse(dias[0])),D.mk(D.parse(dias[dias.length-1])));
  const modo=span<=14?'dia':span<=98?'semana':'mês', G={};
  L.forEach(r=>{ let k=r.d; if(modo==='semana'){ const d=D.mk(D.parse(k)); d.setDate(d.getDate()-(d.getDay()+6)%7); k=D.iso(d); } if(modo==='mês') k=k.slice(0,7);
    const g=G[k]=G[k]||[0,0]; g[0]++; if(r.ok) g[1]++; });
  const K=Object.keys(G).sort(), max=Math.max(...K.map(k=>G[k][0])), W=Math.max(320,K.length*44);
  const rot=k=>modo==='mês'?k.slice(5)+'/'+k.slice(2,4):k.slice(8)+'/'+k.slice(5,7);
  let s='';
  K.forEach((k,i)=>{ const [n,ac]=G[k], x=i*44+10, h=n*120/max, ha=ac*120/max;
    s+='<rect x="'+x+'" y="'+(160-h)+'" width="26" height="'+(h-ha)+'" fill="#E5484D"/><rect x="'+x+'" y="'+(160-ha)+'" width="26" height="'+ha+'" fill="#16A34A"/><text x="'+(x+13)+'" y="'+(154-h)+'">'+pc(ac,n)+'%</text><text x="'+(x+13)+'" y="176">'+rot(k)+'</text><text x="'+(x+13)+'" y="190">'+n+' q.</text>'; });
  return card('Evolução por '+modo,'<div class="dp-scroll"><svg width="'+W+'" height="196" viewBox="0 0 '+W+' 196" role="img" aria-label="'+K.map(k=>rot(k)+': '+G[k][1]+' de '+G[k][0]).join('; ')+'">'+s+'</svg></div><p class="dp-leg"><i style="background:#16A34A"></i>acertos <i style="background:#E5484D"></i>erros</p>'); }
function tela(){
  const todas=respostas(), j=janela(), L=todas.filter(r=>no(r.d,j)&&filtro(r)), ac=L.filter(r=>r.ok).length, p=pc(ac,L.length);
  const opt=(v,l,s)=>'<option value="'+v+'"'+(v===s?' selected':'')+'>'+E(l)+'</option>';
  const assuntos=Object.keys(Data.eixos).filter(k=>!F.disc||k===F.disc).flatMap(k=>Data.eixos[k].assuntos);
  const sel=(k,l,o)=>'<label>'+l+'<select data-dp="'+k+'">'+o+'</select></label>';
  let h='<div class="dp"><div class="dp-f">'+
    sel('per','Período',[['all','Todo o histórico'],['7','Últimos 7 dias'],['30','Últimos 30 dias'],['90','Últimos 90 dias'],['custom','Escolher datas']].map(x=>opt(x[0],x[1],F.per)).join(''))+
    sel('disc','Disciplina',opt('','Todas',F.disc)+Object.entries(N).map(x=>opt(x[0],x[1],F.disc)).join(''))+
    sel('ass','Assunto',opt('','Todos',F.ass)+assuntos.map(a=>opt(a[0],a[1],F.ass)).join(''))+
    (F.per==='custom'?['de','ate'].map(k=>'<label>'+(k==='de'?'De':'Até')+'<input type="date" data-dp="'+k+'" value="'+F[k]+'"></label>').join(''):'')+'</div>';
  const segs=L.filter(r=>r.seg>0), tm=segs.length?Math.round(segs.reduce((a,r)=>a+r.seg,0)/segs.length):null;
  h+='<div class="dp-g">'+kpi(L.length,'questões respondidas','a')+kpi(ac,'acertos','v')+kpi(L.length-ac,'erros','r')+kpi(tx(p),'aproveitamento','y')+
    kpi(new Set(L.map(r=>r.d)).size,'dias com questões')+kpi(tm==null?'—':tm+' s','tempo médio no treino')+'</div>';
  if(j[0]&&F.per!=='custom'){ const n=+F.per, ant=todas.filter(r=>no(r.d,[shift(j[0],-n),shift(j[0],-1)])&&filtro(r)), pa=pc(ant.filter(r=>r.ok).length,ant.length);
    h+=card('Comparação com os '+n+' dias anteriores',barra('Período atual',L,'#5F46E7')+barra('Período anterior',ant,'#94A3B8')+(p!=null&&pa!=null?'<p><b>'+(p>pa?'+':'')+(p-pa)+' pontos</b> de aproveitamento e '+(L.length>=ant.length?'+':'')+(L.length-ant.length)+' questões.</p>':'<p>Falta registro em um dos períodos para comparar.</p>')); }
  if(!L.length) h+=card('Sem respostas neste filtro','<p>Responda questões no Treinar ou amplie o período.</p>');
  else{
    const cor={esp:'#5F46E7',por:'#0D9488',pol:'#D97706'};
    h+=evolucao(L)+card('Por disciplina',Object.keys(N).filter(k=>L.some(r=>r.k===k)).map(k=>barra(N[k],L.filter(r=>r.k===k),cor[k],Math.round(Data.eixos[k].meta*100/Data.eixos[k].q))).join(''));
    const G={}; L.forEach(r=>(G[nomeA(r.a)?r.a:'']=G[nomeA(r.a)?r.a:'']||[]).push(r));
    h+=card('Por assunto, do menor para o maior aproveitamento',Object.keys(G).sort((a,b)=>pc(G[a].filter(r=>r.ok).length,G[a].length)-pc(G[b].filter(r=>r.ok).length,G[b].length)).map(a=>{ const q=pc(G[a].filter(r=>r.ok).length,G[a].length); return barra(nomeA(a)||'Sem assunto identificado',G[a],q<50?'#E5484D':q<70?'#D97706':'#16A34A'); }).join(''));
  }
  const fc=[]; Object.values(Store.data.flashcards||{}).forEach(c=>{ const k=(findAssunto(c.a)||{}).eixo; (c.hist||[]).forEach(x=>fc.push({d:x.d,ok:x.r==='acertei',a:c.a,k})); });
  const rv=[]; Object.values(Store.data.revisoes||{}).forEach(c=>{ const k=(findAssunto(c.a)||{}).eixo; (c.hist||[]).forEach(x=>rv.push({d:x.d,ok:x.r==='acertei',a:c.a,k})); });
  const f=l=>l.filter(r=>no(r.d,j)&&filtro(r));
  const er=Object.values(Store.data.erros||{}).filter(e=>e&&no(e.data||'',j)&&(!F.ass||e.a===F.ass)&&(!F.disc||(e.eixo||(findAssunto(e.a)||{}).eixo)===F.disc)).length;
  h+=card('Revisões e flashcards',barra('Revisões marcadas “Acertei”',f(rv),'#0284C7')+barra('Flashcards marcados “Acertei”',f(fc),'#DB2777')+'<p>Erros registrados no caderno: <b>'+er+'</b></p>');
  if(!F.disc&&!F.ass){
    const dias=Object.keys(Store.data.dias||{}).filter(d=>no(d,j)), min=dias.reduce((a,d)=>a+D.horasDia(d),0), S_=sims().filter(x=>no(x.data,j));
    h+=card('Estudo e simulados','<p>Horas nos blocos concluídos: <b>'+D.hh(min)+' h</b></p>'+(S_.length?'<ul>'+S_.map(x=>{ const c=Sim.calc(x); return '<li><span>'+E(Sim.nome(x.modo))+' · '+Sim.dia(x.data)+'</span><b>'+c.ac+' de '+Sim.total(x.modo)+' · projeção '+c.eq+'/50</b></li>'; }).join('')+'</ul>':'<p>Nenhum simulado finalizado no período.</p>')); }
  const jg=Object.entries((Store.data.jogos||{}).resp||{}).filter(([a])=>findAssunto(a)&&filtro({a,k:findAssunto(a).eixo}));
  if(F.per==='all'&&jg.length){ let n=0,c=0; jg.forEach(([a,o])=>Object.values(o).forEach(t=>{ n+=t[0]; c+=t[1]; })); h+=card('Jogos (à parte dos totais)','<p><b>'+c+' de '+n+'</b> acertos ('+tx(pc(c,n))+'). Os jogos não guardam a data, por isso aparecem só em “Todo o histórico”.</p>'); }
  return {body:h+'</div>'};
}
const i=Data.tabs.findIndex(t=>t.id==='treinar');
Data.tabs.splice(i+1,0,{id:'desempenho',label:'Dados',subs:[['painel','Dados de Desempenho']],help:['Painel com tudo o que você já registrou.','Use os filtros de período, disciplina e assunto.','Esta aba só mostra dados; nada é alterado.']});
Data.icons.desempenho='<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>';
S.sub.desempenho='painel'; Screens.desempenho={painel:tela};
document.addEventListener('change',ev=>{ const k=ev.target.dataset&&ev.target.dataset.dp; if(!k) return; F[k]=ev.target.value; if(k==='disc') F.ass=''; App.render(true); });
const st=document.createElement('style'); st.textContent=
'.dp,.dp-c{display:grid;gap:14px;min-width:0}.dp{grid-template-columns:minmax(0,1fr)}.dp-f,.dp-g{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}'+
'.dp label{display:grid;gap:4px;font-size:13px;font-weight:700;min-width:0}.dp select,.dp input{width:100%;min-width:0;min-height:44px;font:inherit;font-size:16px;padding:0 10px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--txt)}'+
'.dp-c,.dp-k{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px}.dp h3,.dp p{margin:0}.dp h3{font-size:16px}'+
'.dp-k b{display:block;font-size:28px}.dp-k span,.dp small{font-size:13px;opacity:.75}.dp-k.a{border-top:5px solid #5F46E7}.dp-k.v{border-top:5px solid #16A34A}.dp-k.r{border-top:5px solid #E5484D}.dp-k.y{border-top:5px solid #D97706}'+
'.dp-l>div:first-child,.dp li{display:flex;justify-content:space-between;gap:10px}.dp-b{position:relative;height:12px;border-radius:6px;background:var(--line);margin:4px 0}.dp-b i{display:block;height:100%;border-radius:6px}.dp-b em{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--txt)}'+
'.dp ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}.dp-scroll{overflow-x:auto}.dp svg text{font-size:11px;fill:var(--txt);text-anchor:middle}.dp-leg i{display:inline-block;width:10px;height:10px;margin:0 4px 0 8px}'+
'@media (max-width:600px){.nav button{min-width:0;font-size:9.5px;letter-spacing:-.02em;padding-left:0;padding-right:0}}';
document.head.appendChild(st);
})();
