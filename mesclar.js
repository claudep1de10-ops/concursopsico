/* Junta as mudanças do site de Estudos e do site de Jogos em vez de obrigar a escolher um lado. */
(function(){
'use strict';
const BASE='estudo:base', ANTES='estudo:antes-mesclar';
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v), S_=v=>JSON.stringify(v), eq=(a,b)=>S_(a)===S_(b);
/* contadores somam o que cada lado acrescentou */
const soma=p=>p[0]==='jogos'&&/^(xp|n|dias|resp)$/.test(p[1]||'');
function mescla(b,l,r,localNovo,p){ p=p||[];
  if(eq(l,r)||eq(r,b)) return l; if(eq(l,b)) return r;
  if(obj(l)&&obj(r)){ const o={}, bb=obj(b)?b:{};
    new Set(Object.keys(l).concat(Object.keys(r))).forEach(k=>{ const v=mescla(bb[k],l[k],r[k],localNovo,p.concat(k)); if(v!==undefined) o[k]=v; }); return o; }
  /* acertos dos jogos [certas,total]: soma posição por posição */
  if(Array.isArray(l)&&Array.isArray(r)&&soma(p)) return l.map((x,i)=>x+r[i]-((b&&b[i])||0));
  if(Array.isArray(l)&&Array.isArray(r)){ const bb=Array.isArray(b)?b:[], tem=new Set(bb.map(S_)), L=new Set(l.map(S_)), R=new Set(r.map(S_));
    /* listas: mantém o que os dois têm, soma o novo de cada um e respeita o que um deles apagou */
    if(/^(hist|meus)$/.test(p[p.length-1]||'')||p[0]==='meus') return l.filter(x=>R.has(S_(x))||!tem.has(S_(x))).concat(r.filter(x=>!L.has(S_(x))&&!tem.has(S_(x)))); }
  if(typeof l==='number'&&typeof r==='number'&&soma(p)) return l+r-(typeof b==='number'?b:0);
  if(l===undefined) return r; if(r===undefined) return l;
  return localNovo?l:r; }
window.mescla=mescla;
if(typeof Sync==='undefined') return;
const lerBase=()=>{ try{ return JSON.parse(localStorage.getItem(BASE)); }catch(e){ return null; } };
const poeBase=t=>{ try{ localStorage.setItem(BASE,t); }catch(e){ try{ localStorage.removeItem(BASE); }catch(_){} } };
const vazio=o=>['dias','semanas','revisoes','erros','flashcards','questoes','simulados','anotacoes','fichas','quadros'].every(k=>!Object.keys(o[k]||{}).length)&&!((o.jogos||{}).n);
const agenda=Sync.agenda; Sync.agenda=function(){ const v=this.v; agenda.call(this); if(this.v!==v){ this.s.mod=Date.now(); this.salva(); } };
const envia=Sync.envia; Sync.envia=async function(base){ const j=Store.serX(); await envia.call(this,base); if(!this.rem&&!this.aplicando&&this.s&&this.s.base!==base) poeBase(j); };
const aplica=Sync.aplica; Sync.aplica=function(rem){ const j=S_(rem.data); aplica.call(this,rem); if(this.aplicando) poeBase(j); };
const sync=Sync.sync; Sync.sync=async function(){ await sync.call(this); if(this.ativo()&&!this.s.sujo&&!this.erro&&!this.rem&&!lerBase()) poeBase(Store.serX()); };
const conflito=Sync.conflito; Sync.conflito=function(rem){
  const loc=JSON.parse(Store.serX()), b=lerBase();
  if(!b){ if(!this.s.base&&vazio(loc)) return this.aplica(rem); return conflito.call(this,rem); }
  try{ localStorage.setItem(ANTES,S_(loc)); }catch(e){}
  const m=mescla(b,loc,rem.data,(this.s.mod||0)>Date.parse(rem.updated_at)), L=m.leis; delete m.leis;
  Store.leisPoe(L); clearTimeout(Store._t); Store._t=null; clearTimeout(this._t);
  try{ localStorage.setItem(Store.KEY,S_(Store.migrate(m))); }catch(e){ return conflito.call(this,rem); }
  poeBase(S_(rem.data)); this.s.base=rem.updated_at; this.s.sujo=true; this.salva(); this.aplicando=true; Store.write=function(){}; location.reload(); };
/* duas abas abertas no mesmo navegador: a que ficou para trás recarrega, sem gravar por cima */
window.addEventListener('storage',e=>{ if(e.key!==Store.KEY||!e.newValue) return; clearTimeout(Store._t); Store._t=null; Store.write=function(){}; location.reload(); });
})();
