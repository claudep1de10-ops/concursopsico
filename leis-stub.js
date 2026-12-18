/* Treino de Lei sob demanda: o botão aparece no menu de Ferramentas e o leis.js (~260 KB) só é baixado ao tocar nele. */
(function(){
'use strict';
if(typeof Screens==='undefined'||!Screens.ferramentas||window.TreinoLei) return;
let carregando=null;
const carrega=()=>carregando||(carregando=new Promise((ok,erro)=>{ const s=document.createElement('script'); s.src='leis.js?v=20261218g'; s.onload=ok; s.onerror=()=>{ carregando=null; erro(); }; document.head.appendChild(s); }));
window.TreinoLei={abrir(){ const stub=window.TreinoLei;
  carrega().then(()=>{ if(window.TreinoLei&&window.TreinoLei!==stub) window.TreinoLei.abrir(); })
  .catch(()=>{ try{ UI.toast('Não consegui carregar o Treino de Lei. Confira a conexão e tente de novo.'); }catch(e){} }); }};
const antes=Screens.ferramentas.menu;
Screens.ferramentas.menu=function(){ const r=antes.apply(this,arguments); r.body+='<div class="fer-grade" style="margin-top:12px"><button type="button" class="fer" onclick="TreinoLei.abrir()"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5a2 2 0 012-2h12v15H7a2 2 0 00-2 2zM5 20a1 1 0 001 1h13M14 7.5c-.6-.9-3.5-.8-3.5.8 0 1.5 3.5 1.4 3.5 2.9s-2.9 1.8-3.6.8"/></svg><span>Treino de Lei</span></button></div>'; return r; };
})();
