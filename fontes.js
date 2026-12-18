/* Várias fontes (título + link) no mesmo quadro. Cada uma continua salva como um bloco "fonte" do caderno, no formato de sempre. */
(function(){
'use strict';
if(typeof RegF==='undefined'||typeof Cad==='undefined') return;
const E=s=>UI.esc(s);
const inp=(id,ph,v,url)=>'<input type="text"'+(url?' inputmode="url"':'')+' id="'+id+'" value="'+E(v||'')+'" placeholder="'+ph+'" aria-label="'+ph+'"'+(url?' autocapitalize="off" autocorrect="off"':'')+'>';
/* linha i do formulário; p = prefixo do id */
const linha=(p,i,v)=>{ const s=i||'';
  return '<div class="fv-l"><span class="fv-n">'+(i+1)+'</span><div>'+inp(p+'-x'+s,'Título',v[p+'-x'+s])+inp(p+'-url'+s,'Link (https://…)',v[p+'-url'+s],1)+'</div></div>'; };
const g=id=>((document.getElementById(id)||{}).value||'').trim();
function colhe(p){ const out=[]; for(let i=0;document.getElementById(p+'-x'+(i||''));i++){ const x=g(p+'-x'+(i||'')), url=g(p+'-url'+(i||'')); if(x||url) out.push({x,url}); } return out; }
function grava(a,tipo,itens,nota){ const l=Cad.blocos(a), d=D.iso(D.today());
  itens.forEach(f=>l.push({t:'fonte',h:tipo,x:f.x,url:f.url,d:d}));
  if(nota) l.push({t:'texto',h:'Anotações: '+(itens[0].x||tipo),x:nota});
  Store.setp(['cadernos',a],l,true); Store.save(); UI.toast(D.plural(itens.length,'fonte salva','fontes salvas')+' no caderno'); }
const TIPOS=['Videoaula','Artigo','Livro','Outro'];
const abre=u=>/^https?:\/\//.test(u||'')?'<a class="lnk" target="_blank" rel="noopener" href="'+E(u)+'">Abrir link</a>':'';

/* ---------- tela Hoje ---------- */
RegF.card=function(tem){ const v=RegF.d, n=v.n||1, hoje=RegF.hoje();
  const salvas=hoje.map(([a,b])=>'<li><div class="fv-t"><b>'+E(b.x||b.url)+'</b><small>'+E(b.h)+' · '+E(findAssunto(a).a[1])+'</small></div>'+abre(b.url)+'</li>').join('');
  return UI.card({id:'h-fonte',title:'Registrar fontes',collapsed:!Object.keys(v).length,sum:hoje.length?D.plural(hoje.length,'fonte salva hoje','fontes salvas hoje')+'.':'Toque para salvar links e anotações.',body:
    UI.field('Assunto','<select id="rf-a">'+Err.opcoes(v['rf-a']||RegF.padrao())+'</select>')+
    UI.field('Tipo','<select id="rf-tipo">'+TIPOS.map(x=>'<option'+(v['rf-tipo']===x?' selected':'')+'>'+x+'</option>').join('')+'</select>')+
    '<div id="fv-rf">'+Array.from({length:n},(_,i)=>linha('rf',i,v)).join('')+'</div>'+
    '<button type="button" class="btn btn-secondary sm" data-fv="rf">+ Outra fonte</button>'+
    UI.field('O que aprendi ou minhas dúvidas','<textarea id="rf-n" rows="3">'+E(v['rf-n']||'')+'</textarea>')+
    '<div class="row-btns">'+UI.btn({label:'Salvar no assunto',act:'reg-fonte',style:'primary'})+UI.btn({label:tem?'Ver registro do dia':'Tempo e humor do dia',act:'reg-hoje',style:'sec'})+'</div>'+
    (salvas?'<p class="sub" style="margin-top:14px"><b>Salvas hoje</b></p><ul class="fv-s">'+salvas+'</ul>':'')}); };
RegF.salva=function(){ const a=g('rf-a'), itens=colhe('rf');
  if(!findAssunto(a)) return UI.toast('Escolha o assunto.'); if(!itens.length) return UI.toast('Informe o título ou o link.');
  grava(a,g('rf-tipo'),itens,g('rf-n')); RegF.d={}; App.render(true); };

/* ---------- caderno do assunto: um quadro só com todas as fontes ---------- */
const tela0=Cad.tela;
Cad.tela=function(id){ const html=tela0.apply(Cad,arguments), marca='Fontes (vídeos, artigos, livros)</h3>', i=html.indexOf(marca); if(i<0) return html;
  const ini=i+marca.length, k=html.indexOf('<details style="margin-top:16px"',ini), fim=k<0?html.length:k;
  const itens=Cad.blocos(id).map((b,n)=>[b,n]).filter(x=>x[0].t==='fonte').map(([b,n])=>'<li><div class="fv-t"><b>'+E(b.x||b.url||'Sem título')+'</b><small>'+E(b.h||'Fonte')+'</small></div>'+abre(b.url)+
    Cad.bt('Editar','bl:'+id+':'+n)+Cad.bt('Mais','mais:'+id+':'+n)+'</li>').join('');
  const quadro='<div class="blk cad" style="border-left:5px solid '+Cad.cor[findAssunto(id).eixo]+'">'+(itens?'<ul class="fv-s">'+itens+'</ul>':'<p class="sub">Nenhuma fonte salva ainda.</p>')+
    '<button type="button" class="btn btn-secondary sm" data-fvn="'+id+'">+ Adicionar fontes</button></div>';
  return html.slice(0,ini)+quadro+html.slice(fim); };

document.addEventListener('click',e=>{ const x=s=>e.target.closest('['+s+']'), mais=x('data-fv'), nova=x('data-fvn'), salva=x('data-fvs');
  if(mais){ const p=mais.dataset.fv, box=document.getElementById('fv-'+p), i=box.children.length; box.insertAdjacentHTML('beforeend',linha(p,i,{})); if(p==='rf') RegF.d.n=i+1; document.getElementById(p+'-x'+i).focus(); }
  if(nova) UI.sheet({title:'Adicionar fontes',body:UI.field('Tipo','<select id="nf-tipo">'+TIPOS.map(t=>'<option>'+t+'</option>').join('')+'</select>')+
    '<div id="fv-nf">'+linha('nf',0,{})+linha('nf',1,{})+'</div><button type="button" class="btn btn-secondary sm" data-fv="nf">+ Outra fonte</button>'+
    '<div class="row-btns">'+UI.btn({label:'Cancelar',act:'close'})+'<button type="button" class="btn btn-primary" data-fvs="'+nova.dataset.fvn+'">Salvar</button></div>'});
  if(salva){ const itens=colhe('nf'); if(!itens.length) return UI.toast('Informe o título ou o link.'); grava(salva.dataset.fvs,g('nf-tipo'),itens,''); UI.close(); App.render(true); } });

const css=document.createElement('style'); css.textContent=
'.fv-l{display:flex;gap:10px;margin:0 0 12px}.fv-l>div{flex:1;min-width:0;display:grid;gap:6px}.fv-l input{width:100%}.fv-n{flex:none;width:28px;height:28px;margin-top:10px;border-radius:50%;background:var(--pri-soft);display:grid;place-items:center;font-size:var(--fs-b);font-weight:800}'+
'[data-fv]{margin:0 0 16px}.fv-s{list-style:none;margin:0 0 12px;padding:0}.fv-s li{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--line)}.fv-t{flex:1 1 180px;min-width:0;display:grid;overflow-wrap:anywhere}.fv-t b{font-size:var(--fs-b)}.fv-t small{font-size:var(--fs-s);color:var(--txt2d)}';
document.head.appendChild(css);
})();
