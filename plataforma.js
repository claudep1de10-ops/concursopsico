/* Plataforma dos Jogos (visual arcade): página inicial, catálogo e barra própria.
   Só muda a apresentação: regras dos jogos, progresso e nuvem continuam os mesmos. */
(function(){
'use strict';
const E=UI.esc;
/* sempre escuro aqui, sem gravar em estudo:tema (que também vale para os Estudos) */
Tema.get=()=>'noite'; Tema.alterna=()=>{}; Tema.aplica();

const tab=Data.tabs.find(t=>t.id==='jogos');
tab.subs=[['inicio','Início'],['jogos','Jogos'],['trilha','Trilha'],['placar','Conquistas']];

const CATS=[['Cartas e raciocínio',['jandira','mem','tri','ord','qua']],['Palavras',['for','cac','qso']],
  ['Perguntas',['ter','duelo','des']],['Ação',['nav','chu','cor']],['Desafios',['bos','tb','imp','sus']]];
const TOTAL=CATS.reduce((n,c)=>n+c[1].length,0);
const icone=t=>'<img class="gi ar-ic" src="ic-'+t+'.webp" alt="" width="92" height="92">';
const nome=t=>t==='jandira'?'Jandira':Jg.NOME[t];
/* o Quebra-cabeça só aparece quando há quadro preenchido */
const visivel=t=>t!=='qua'||((Jg.quaSets&&Jg.quaSets())||[]).length>0;
const tile=t=>{ const dentro=icone(t)+'<small>'+E(nome(t))+'</small>';
  return t==='jandira'?'<a class="ar-tl" href="Jandira.html">'+dentro+'</a>':'<button type="button" class="ar-tl" data-ar="jogo:'+t+'">'+dentro+'</button>'; };
const titulo=(t,x)=>'<h3 class="ar-h">'+t+(x?'<span>'+x+'</span>':'')+'</h3>';
const linha=(t,id,rot,sub)=>'<button type="button" class="ar-row" data-jg="abrir:'+t+':'+id+'">'+icone(t)+'<span><b>'+E(rot)+'</b><small>'+E(sub)+'</small></span><i class="ar-play">'+Jg.svg('play')+'</i></button>';

/* listas de temas e demais telas usam o mesmo ícone do catálogo (o desenho antigo fica só em "Minha conta") */
const giAntigo=Jg.gi;
Jg.gi=function(t,cls){ return CATS.some(c=>c[1].includes(t))?'<img class="gi ar-ic'+(cls?' '+cls:'')+'" src="ic-'+t+'.webp" alt="">':giAntigo.apply(this,arguments); };

/* tela de assuntos (a antiga aba Jogar), sem o destaque e os desafios, que agora ficam no Início */
const antiga=Screens.jogos.inicio;
function porAssunto(){ S.sel.jde=''; const d=document.createElement('div'); d.innerHTML=antiga.apply(Screens.jogos,[]).body;
  d.querySelectorAll('.jx-hoje,.jd-g').forEach(x=>x.remove()); return d.innerHTML; }

Screens.jogos.inicio=function(){
  const j=Jg.est(), nv=Jg.nivel(), d=Jg.dia(), u=j.ult&&Jg.achar(j.ult.t,j.ult.id);
  let h='<p class="ar-nv">Nível '+nv.n+' · '+j.xp+' XP</p>';
  if(d) h+='<section class="ar-hero"><span>Jogo do dia</span><h2>'+E(d.s.nome)+'</h2><p>'+E(nome(d.t))+'</p><div><button type="button" class="ar-go" data-jg="abrir:'+d.t+':'+d.s.id+'">'+Jg.svg('play')+'Jogar</button><button type="button" class="ar-tr" data-ht="1">Trocar</button></div></section>';
  if(u) h+=titulo('Continuar jogando')+linha(j.ult.t,j.ult.id,u.nome,nome(j.ult.t));
  h+=titulo('Em destaque')+'<a class="ar-row ar-dest" href="Jandira.html">'+icone('jandira')+'<span><b>Jandira</b><small>Jogo de cartas estilo pife sobre teorias da psicologia.</small></span></a>';
  h+=titulo('Desafios')+'<div class="ar-gr">'+CATS[4][1].map(tile).join('')+'</div>';
  h+='<p class="ar-pe"><a href="../concursopsico/">Abrir o site de Estudos</a></p>';
  return {body:h};
};

Screens.jogos.jogos=function(){
  const t=S.sel.arj, modo=S.sel.arm||'jogo';
  if(t){ const L=Jg.lista(t)||[], fav=Jg.est().fav;
    return {body:'<button type="button" class="ar-tr ar-volta" data-ar="jogo:">← Todos os jogos</button><div class="ar-cab">'+icone(t)+'<div><h2>'+E(nome(t))+'</h2><p>Escolha um tema</p></div></div>'+
      (L.length?'<ul class="jg-l">'+L.map(s=>Jg.jrow(t,s,fav)).join('')+'</ul>':'<p class="sub">Ainda não há temas disponíveis para este jogo.'+(t==='qua'?' O Quebra-cabeça usa os seus quadros, preenchidos no site de Estudos.':'')+'</p>')}; }
  const seg='<div class="ar-seg">'+[['jogo','Por jogo'],['assunto','Por assunto']].map(o=>'<button type="button" data-ar="modo:'+o[0]+'" aria-pressed="'+(modo===o[0])+'">'+o[1]+'</button>').join('')+'</div>';
  return {body:seg+(modo==='assunto'?porAssunto():CATS.map(c=>titulo(c[0],c[1].filter(visivel).length+' jogos')+'<div class="ar-gr">'+c[1].filter(visivel).map(tile).join('')+'</div>').join('')+'<p class="ar-pe">'+CATS.reduce((n,c)=>n+c[1].filter(visivel).length,0)+' jogos</p>')};
};

const placar=Screens.jogos.placar;
Screens.jogos.placar=function(){ const r=placar.apply(this,arguments);
  r.body+='<button type="button" class="ar-row" data-ar="conta:">'+giAntigo.call(Jg,'qso')+'<span><b>Minha conta</b><small>Entrar, sincronizar e backup</small></span></button>'; return r; };

const BARRA={inicio:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',jogos:'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  trilha:'<path d="M6 3a3 3 0 0 1 1 5.800V12h10a1 1 0 0 1 1 1v2.200a3 3 0 1 1-2 0V14H7v1.200a3 3 0 1 1-2 0V8.800A3 3 0 0 1 6 3z"/>',placar:'<path d="M7 3h10v2h4v3a4 4 0 0 1-4.300 4A5 5 0 0 1 13 14.900V18h4v3H7v-3h4v-3.100A5 5 0 0 1 7.300 12 4 4 0 0 1 3 8V5h4z"/>'};
const barra=document.createElement('nav'); barra.id='ar-bar'; barra.setAttribute('aria-label','Abas principais');
barra.innerHTML=tab.subs.map(s=>'<button type="button" data-ar="aba:'+s[0]+'"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+BARRA[s[0]]+'</svg>'+s[1]+'</button>').join('');
document.body.appendChild(barra);
const marca=()=>{ barra.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',String(S.tab==='jogos'&&b.dataset.ar==='aba:'+S.sub.jogos))); };
const desenha=App.render; App.render=function(){ const r=desenha.apply(this,arguments); marca(); return r; };

document.addEventListener('click',ev=>{ const b=ev.target.closest&&ev.target.closest('[data-ar]'); if(!b) return;
  const [c,v]=b.dataset.ar.split(':');
  if(c==='jogo'){ S.sel.arj=v; App.go('jogos','jogos'); window.scrollTo(0,0); }
  else if(c==='modo'){ S.sel.arm=v; App.render(true); }
  else if(c==='aba'){ if(v==='jogos') S.sel.arj=''; App.go('jogos',v); window.scrollTo(0,0); }
  else if(c==='conta'){ App.go('perfil','dados'); window.scrollTo(0,0); } });

/* antes da partida: como jogar e começar (um grupo de jogos por vez). "Começar" usa a mesma ação do "Jogar de novo". */
const COMO={
  mem:['Vire um termo e uma definição e ache os pares.','Só conta erro quando a carta certa já tinha aparecido.','3 estrelas com até 1 erro.'],
  tri:['Toque na caixa certa antes de o tempo acabar.','Você tem 3 vidas e o ritmo acelera com os acertos.','3 estrelas: terminar com vida e acertar 85% ou mais.'],
  ord:['Toque num item e depois na posição para onde ele vai.','Use "Conferir a ordem" quando terminar.','3 estrelas acertando na primeira conferência.']};
const age=Jg.act;
Jg.act=function(a){ const [c,t,id]=String(a).split(':');
  if(c==='go') return age.call(this,'abrir:'+t+':'+id);
  if(c!=='abrir'||!Jg.NOME[t]) return age.apply(this,arguments);
  let x; try{ x=Jg.achar(t,id); }catch(e){}
  const t1=x||{id:id,nome:Jg.NOME[t]};
  Jg.som('tick'); Jg.abre(Jg.NOME[t],t1.nome); telaIni(t,t1); };

const css=document.createElement('style'); css.textContent=`
html[data-tema=noite]{--bg:#0F0B24;--card:#1C1640;--line:#2E2663;--txt:#F4F2FF;--txt2:#A9A2D6;--txt2d:#C3BDEB;--pri:#8B78F5;--pri-soft:#2A2158;--seg-bg:#1C1640;--seg-on:#34286E}
html body #nav .sec,html body #nav .mais,html body #nav .mais-pop,html body #nav .brand,html[data-area=jogos] body .subtabs{display:none!important}
@media(max-width:899px){html body #nav{display:none!important}}
@media(min-width:900px){html body #nav{display:none!important}html body main{margin-left:0!important}}
#ar-bar{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;justify-content:center;background:#0F0B24;border-top:1px solid #2E2663;padding:6px 6px calc(6px + env(safe-area-inset-bottom))}
#ar-bar button{flex:1;max-width:160px;min-height:52px;border:0;background:none;color:#A9A2D6;font:600 12px/1.2 inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
#ar-bar svg{width:24px;height:24px}#ar-bar button[aria-current=true]{color:#D4F25A}
[data-act="tema"]{display:none!important}
.ar-nv{display:inline-block;margin:0 0 12px;padding:7px 14px;border-radius:99px;background:var(--card);border:1px solid var(--line);font-weight:700;font-size:13px}
.ar-hero{border-radius:24px;padding:20px;color:#fff;background:linear-gradient(135deg,#1D1260,#5F46E7)}.ar-hero>span{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#D4F25A}
.ar-hero h2{margin:6px 0 4px;font-size:22px;color:#fff}.ar-hero p{margin:0;opacity:.85}.ar-hero div{display:flex;gap:10px;margin-top:16px}
.ar-go{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;border:0;border-radius:99px;background:#D4F25A;color:#140D3F;font:800 16px inherit}.ar-go svg{width:18px;height:18px}
.ar-tr{min-height:44px;padding:0 18px;border-radius:99px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:inherit;font:700 14px inherit}
.ar-h{display:flex;justify-content:space-between;align-items:baseline;margin:22px 0 12px;font-size:16px}.ar-h span{font-size:12px;font-weight:500;color:var(--txt2)}
.ar-row{display:flex;align-items:center;gap:14px;width:100%;min-height:72px;margin:0 0 10px;padding:12px;border-radius:18px;border:1px solid var(--line);background:var(--card);color:var(--txt);font:inherit;text-align:left;text-decoration:none}
.ar-row>span:not(.gi){flex:1;min-width:0}.ar-row b,.ar-row small{display:block}.ar-row small{margin-top:3px;color:var(--txt2);font-size:13px}.ar-dest{border:2px solid #D4F25A}
.ar-play{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#D4F25A;color:#140D3F;flex:none}.ar-play svg{width:18px;height:18px}
.ar-gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:18px 8px}
.ar-tl{display:flex;flex-direction:column;align-items:center;gap:8px;padding:0;border:0;background:none;color:var(--txt);font:inherit;text-align:center;text-decoration:none}.ar-tl small{font-size:13px;line-height:1.25}
.ar-tl .gi,.ar-row .gi,.ar-cab .gi{display:grid;place-items:center;width:92px;height:92px;border-radius:26px;flex:none;box-shadow:0 0 20px -2px color-mix(in srgb,var(--c1) 50%,transparent)}
.ar-row .gi{width:68px;height:68px;border-radius:20px}.ar-tl .gi svg,.ar-row .gi svg,.ar-cab .gi svg{width:58%;height:58%}
.ar-tl img.gi,.ar-row img.gi,.ar-cab img.gi{object-fit:cover;box-shadow:none}
.ar-seg{display:flex;gap:4px;padding:4px;margin:0 0 6px;border-radius:99px;background:var(--seg-bg)}.ar-seg button{flex:1;min-height:42px;border:0;border-radius:99px;background:none;color:var(--txt2);font:700 14px inherit}.ar-seg button[aria-pressed=true]{background:var(--seg-on);color:#D4F25A}
.ar-volta{border-color:var(--line);background:var(--card)}.ar-cab{display:flex;align-items:center;gap:14px;margin:16px 0}.ar-cab h2,.ar-cab p{margin:0}.ar-cab p{color:var(--txt2)}
.ar-pe{text-align:center;margin:24px 0 0;font-size:13px;color:var(--txt2)}.ar-pe a{color:#D4F25A;font-weight:700}
.ar-como{max-width:460px;margin:0 auto;text-align:center}.ar-como img.gi{display:block;margin:0 auto;width:92px;height:92px;border-radius:26px}.ar-como ul{list-style:none;padding:0;margin:0 0 14px;text-align:left}.ar-como li{margin:0 0 8px;padding:12px 14px;border-radius:16px;border:1px solid var(--line);background:var(--card);line-height:1.4}.ar-como p{color:var(--txt2)}
html body img.gi.ar-ic{object-fit:cover;background:none;box-shadow:none}html body img.gi.ar-ic.sm{width:52px;height:52px;border-radius:15px;flex:none}
/* partidas de Triagem e Ordem certa: mesmo estilo dos ícones; só aparência (a Memória tem bloco próprio no fim) */
html body #jogo .jg-bin{border-radius:22px;border:0;color:#140D3F;font-weight:800;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 55%,#fff),var(--c));box-shadow:0 0 20px -4px var(--c)}
html body #jogo .jg-item{border-radius:20px;border:2px solid #8B78F5;background:#1C1640;color:#F4F2FF;box-shadow:0 0 22px -4px #8B78F5}
html body #jogo .jg-oi{border-radius:18px;border-width:2px}
html body #jogo .jg-btn:not(.g){border:0;border-radius:99px;background:#D4F25A;color:#140D3F;font-weight:800}
@media(min-width:700px) and (min-height:600px){
html body #jogo .jg-dica,html body #jogo .oc-crit{font-size:18px}
html body #jogo .jg-bin{min-height:120px;font-size:20px}
html body #jogo .jg-item{font-size:22px}
html body #jogo .jg-ord{max-width:720px;margin-left:auto;margin-right:auto}
html body #jogo .jg-oi{min-height:64px;font-size:18px}
}`;
document.head.appendChild(css);

/* personagens em imagem no lugar dos desenhos: mascotes, chefão e nave */
/* expressões: feliz, triste e preocupado de cada mascote */
const AR_EXP=['mente','lila','aqua','pipo','bolt'];
Jg.jxChar=function(k,m,cls){ const c=['mente','bolt','aqua','pipo','lila'].includes(k)?k:'mente';
  const img=(e)=>'<img class="ar-mc '+(e?'ar-'+e:'ar-normal')+'" src="m-'+c+(e?'-'+e:'')+'.webp" alt="">';
  return '<span class="jx-ch'+(cls?' '+cls:'')+'"'+(AR_EXP.includes(c)?' data-exp':'')+' data-m="'+(m||'idle')+'">'+img('')+(AR_EXP.includes(c)?['feliz','triste','preocupado'].map(img).join(''):'')+'</span>'; };
Jg.bosSvg=function(){ return '<span class="bs-svg ar-bs" aria-hidden="true">'+['1','2','3','v'].map(f=>'<img class="f'+f+'" src="chefao-'+f+'.webp" alt="">').join('')+'</span>'; };
/* Construa o SUS: a cidade com os prédios em imagem (obra ainda não erguida continua tracejada, com o número) */
Jg.susSvg=function(novo){ const s=Jg.susCid(), N=Jg.SUS_N, H=118; let g='';
  const txt=(x,y,t,extra)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor"'+(extra||'')+'>'+t+'</text>';
  for(let r=0;r<3;r++) g+='<text x="6" y="'+(r*H+13)+'" font-size="10" font-weight="700" letter-spacing=".9" fill="currentColor" opacity=".85">'+Jg.SUS_FAIXAS[r].toUpperCase()+'</text>';
  for(let i=0;i<N;i++){ const cx=(i%4)*90+45, y0=Math.floor(i/4)*H, o=s.p[i], d=Jg.SUS_OB[o||Jg.SUS_PLANO[i]], prox=i===s.p.length;
    if(o) g+='<g'+(novo&&i===s.p.length-1?' class="su-new"':'')+'><image href="sus-'+o+'.webp" x="'+(cx-43)+'" y="'+(y0+16)+'" width="86" height="86"/></g>'+txt(cx,y0+113,d[3]);
    else g+='<g'+(prox?' class="su-next"':'')+'><rect x="'+(cx-32)+'" y="'+(y0+55)+'" width="64" height="44" rx="10" fill="none" stroke="'+(prox?'#D4F25A':'currentColor')+'" stroke-width="2" stroke-dasharray="5 4" opacity="'+(prox?1:.35)+'"/>'+txt(cx,y0+82,i+1,' opacity="'+(prox?1:.75)+'"')+'</g>'+txt(cx,y0+113,d[3],' opacity="'+(prox?1:.75)+'"'); }
  return '<svg class="su-city" viewBox="0 0 360 '+(H*3)+'" role="img" aria-label="Cidade com '+s.p.length+' de '+N+' obras">'+g+'</svg>'; };

const cssP=document.createElement('style'); cssP.textContent=`
.jx-ch .ar-mc{display:block;width:100%;height:100%;object-fit:contain;transform-origin:50% 100%;animation:arBoia 2.6s ease-in-out infinite}
.jx-ch .ar-feliz,.jx-ch .ar-triste,.jx-ch .ar-preocupado{display:none}
.jx-ch .ar-mc:not(.ar-normal){width:125%;height:125%;max-width:none;margin:-12.5%}
.jx-ch[data-exp]:is([data-m=happy],[data-m=cheer],[data-m=sad],[data-m=think],[data-m=worry]) .ar-normal{display:none}
.jx-ch:is([data-m=happy],[data-m=cheer]) .ar-feliz,.jx-ch[data-m=think] .ar-triste,.jx-ch:is([data-m=sad],[data-m=worry]) .ar-preocupado{display:block}
.jx-ch[data-m=happy] .ar-mc{animation:arPula .75s ease}
.jx-ch[data-m=cheer] .ar-mc{animation:arDanca .8s ease-in-out infinite}
.jx-ch[data-m=sad] .ar-mc{animation:arMurcha .7s ease forwards}
.jx-ch[data-m=worry] .ar-mc{animation:arTreme .22s linear infinite}
.jx-ch[data-m=sleep] .ar-mc{animation:arBoia 4s ease-in-out infinite;filter:brightness(.7)}
@keyframes arBoia{50%{transform:translateY(-4px)}}
@keyframes arPula{35%{transform:translateY(-14px) scale(.96,1.06)}70%{transform:scale(1.08,.92)}}
@keyframes arDanca{25%{transform:rotate(-10deg) translateY(-6px)}75%{transform:rotate(10deg) translateY(-6px)}}
@keyframes arMurcha{to{transform:scale(1.04,.86)}}
@keyframes arTreme{25%{transform:translateX(-2px)}75%{transform:translateX(2px)}}
.ar-bs{display:block;aspect-ratio:1}html body .bs-arena .ar-bs{filter:none}
.ar-bs img{display:none;width:100%;height:100%;object-fit:contain}.ar-bs .f1{display:block}
[data-f="2"] .ar-bs .f1,[data-f="3"] .ar-bs .f1,[data-f="v"] .ar-bs .f1{display:none}
[data-f="2"] .ar-bs .f2,[data-f="3"] .ar-bs .f3,[data-f="v"] .ar-bs .fv{display:block}
html body #nv-ship svg{display:none}
html body #nv-ship::after{content:"";position:absolute;left:0;top:-10px;width:56px;height:76px;background:url(nave.webp) center/contain no-repeat;animation:arBoia 1.2s ease-in-out infinite}
html body #jogo svg.su-city{display:block;flex:none;width:100%;max-width:460px;height:auto;min-height:250px;margin:6px auto 14px}
@media(prefers-reduced-motion:reduce){.ar-mc,#nv-ship::after{animation:none!important}}`;
document.head.appendChild(cssP);

/* ===== MEMÓRIA: tela inicial e partida (só apresentação; regras, XP e recordes seguem no jogos-base.js) ===== */
const mmEstrelas=n=>'<span class="mm-st" aria-hidden="true">'+[1,2,3].map(i=>'<i class="'+(i<=n?'on':'')+'">'+Jg.svg('star')+'</i>').join('')+'</span>';

const REGRAS={
  tri:[['Escolha a caixa','Toque na caixa certa antes de o tempo acabar.'],['Três vidas','O ritmo acelera com os acertos.'],['Três estrelas','Termine com vida e acerte 85% ou mais.']],
  ord:[['Monte a sequência','Toque num item e depois na posição dele.'],['Confira','Use "Conferir a ordem" quando terminar.'],['Três estrelas','Acerte na primeira conferência.']],
  qua:[['Complete o quadro','Toque num trecho e depois na lacuna onde ele vai.']],
  for:[['Descubra o termo','Leia a dica e escolha as letras.'],['Atenção aos erros','São no máximo 6.']],
  cac:[['Ache no quadro','Leia a dica e procure o termo.'],['Marque','Toque na primeira letra e depois na última.']],
  qso:[['Quem é?','Acerte o autor, a norma ou a abordagem.'],['Quanto antes, melhor','Menos pistas valem mais XP.']],
  ter:[['Escolha','Entre a resposta certa e uma errada.']],
  duelo:[['Desafie seu recorde','O fantasma repete o ritmo da sua última partida.']],
  des:[['Decida','Deslize o cartão ou use os botões.']],
  nav:[['Mova a nave','Toque na arena e ela vai para aquela coluna.'],['Atire','CERTO no que está bom, ERRADO no que está ruim.']],
  chu:[['Separe os termos','Arraste cada um para a caixa certa antes de tocar o chão.']],
  cor:[['Corra pelas leis','Pegue as frases verdadeiras e desvie das falsas.'],['Mude de pista','Toque ou arraste para a pista que quiser.']],
  bos:[['Ataque','Escolha a alternativa certa.'],['Cuidado','Erro dá contra-ataque.']],
  tb:[['Julgue o caso','Leia a situação e escolha a resposta.']],
  imp:[['Ache o impostor','Toque no item que não pertence ao grupo.']],
  sus:[['Construa','Cada acerto ajuda a erguer a cidade.']]};
const ESTRELAS={"mem": ["até 1 erro", "2 ou 3 erros", "4 ou mais"], "tri": ["com vida e 85%", "60% ou mais", "menos de 60%"], "nav": ["com vida e 85%", "60% ou mais", "menos de 60%"], "chu": ["com vida e 85%", "60% ou mais", "menos de 60%"], "cor": ["com vida e 85%", "60% ou mais", "menos de 60%"], "ord": ["nenhum erro", "1 ou 2 erros", "3 ou mais"], "qua": ["nenhum erro", "até 3 erros", "4 ou mais"], "cac": ["nenhum erro", "até 3 erros", "4 ou mais"], "for": ["tudo certo, até 5 erros", "60% ou mais", "menos de 60%"], "bos": ["vencer com 4+ vidas", "vencer com 2 ou 3", "os outros casos"], "ter": ["85% ou mais", "60% ou mais", "menos de 60%"], "des": ["85% ou mais", "60% ou mais", "menos de 60%"], "qso": ["85% ou mais", "60% ou mais", "menos de 60%"], "tb": ["85% ou mais", "60% ou mais", "menos de 60%"], "imp": ["85% ou mais", "60% ou mais", "menos de 60%"], "sus": ["85% ou mais", "60% ou mais", "menos de 60%"]};
function telaIni(t,s){
  const e=ESTRELAS[t];
  const mem=t==='mem';
  const j=Jg.est(), nv=Jg.nivel(), pares=mem?Math.min(6,s.pares.length):0, tenho=(j.est||{})[s.id]||0;
  /* a partir da 3ª partida do mesmo tema no dia, o XP vale metade (mesma regra do Jg.grava) */
  const hoje=D.iso(D.today()), metade=!!(j.rep&&j.rep.d===hoje&&(j.rep.n[s.id]||0)>=2);
  const passo=(t,x)=>'<li><b>'+t+'</b><p>'+x+'</p></li>';
  const faixa=(n,x)=>'<li>'+mmEstrelas(n)+'<span class="mm-sr">'+n+(n===1?' estrela: ':' estrelas: ')+'</span><small>'+x+'</small></li>';
  Jg.tela('<div class="mm-start">'+
    '<section class="mm-hero">'+icone(t)+
      '<div><span class="mm-eye">'+(mem?pares+' pares · '+(pares*2)+' cartas':E(Jg.NOME[t]))+'</span><h3>'+E(s.nome)+'</h3>'+(s.desc?'<p>'+E(s.desc)+'</p>':'')+'</div></section>'+
    '<section class="mm-box mm-xp" aria-label="Seu progresso">'+
      '<div class="mm-lv"><span class="mm-lvn"><small>Nível</small><b>'+nv.n+'</b></span>'+
        '<div><div class="mm-lvt"><b>'+j.xp+' XP</b><span>faltam '+(200-nv.r)+' para o nível '+(nv.n+1)+'</span></div>'+
        '<div class="mm-bar" role="img" aria-label="'+nv.r+' de 200 XP neste nível"><i style="width:'+(nv.r/2)+'%"></i></div></div></div>'+
      '<dl class="mm-dl"'+(mem?'':' style="grid-template-columns:1fr"')+'>'+(mem?'<div><dt>Vale nesta partida</dt><dd>até '+(metade?30:60)+' XP'+(metade?'<small>metade: tema já repetido hoje</small>':'')+'</dd></div>':'')+
        '<div><dt>Seu recorde</dt><dd>'+E(String(Jg.recTxt(t,s.id)||'Ainda sem partidas').replace('Melhor: ',''))+(tenho?mmEstrelas(tenho)+'<span class="mm-sr">'+tenho+' de 3 estrelas</span>':'')+'</dd></div></dl></section>'+
    '<section class="mm-box mm-how"><h4>Como jogar</h4><ul class="mm-pp">'+
      (mem?passo('Forme os pares','Vire um termo e uma definição que combinem.')+
      passo('Use a memória','Só conta erro quando a carta certa já tinha aparecido.')+
      passo('No seu ritmo','Você pode pausar a partida: o tempo para junto.'):(REGRAS[t]||[]).map(x=>passo(x[0],E(x[1]))).join(''))+'</ul></section>'+
    (e?'<section class="mm-box mm-goal"><h4>Estrelas</h4><ul>'+faixa(3,e[0])+faixa(2,e[1])+faixa(1,e[2])+'</ul></section>':'')+
    '<div class="mm-cta"><button type="button" class="jg-btn g" data-jg="x">Voltar</button>'+
      '<button type="button" class="jg-btn" data-foco data-jg="go:'+t+':'+s.id+'">'+Jg.svg('play')+'Começar</button></div></div>');
  const p=document.getElementById('jg-pb'); if(p) p.hidden=true; }

/* mesmo cabeçalho, botões e tela inicial em todos os jogos */
const abre0=Jg.abre; Jg.abre=function(titulo){ const r=abre0.apply(this,arguments); const o=document.getElementById('jogo'); if(o) o.classList.add('ar-mem'); return r; };
const mmPares=()=>{ const g=Jg.g, pp=document.getElementById('jg-pp'); if(g&&pp) pp.dataset.n=g.feitas+'/'+g.pares.length; };
const memIni0=Jg.memIni; Jg.memIni=function(){ const r=memIni0.apply(this,arguments);
  const o=document.getElementById('jogo'), b=document.getElementById('jg-b'), st=document.getElementById('jx-st');
  if(o) o.classList.add('ar-mem'); if(b){ b.classList.add('mm-play'); if(st) b.insertBefore(st,b.firstChild); } mmPares(); return r; };
const fim0=Jg.fimTela; Jg.fimTela=function(){ const r=fim0.apply(this,arguments); const b=document.querySelector('#jogo.ar-mem #jg-b'); if(b) b.scrollTop=0; return r; };
const memPinta0=Jg.memPinta; Jg.memPinta=function(){ const r=memPinta0.apply(this,arguments); mmPares(); return r; };

/* tela baixa: se algum texto ainda não couber, as cartas crescem por igual e o tabuleiro passa a rolar */
const memAj0=Jg.memAjusta; Jg.memAjusta=function(){ memAj0.apply(this,arguments); const e=document.querySelector('#jg-b .jg-mm'); if(!e||!e.children.length) return;
  /* um só tamanho em todas as cartas, calculado pela largura da carta, não pelo texto */
  const vs=[...e.querySelectorAll('.jg-v')], larga=()=>vs.some(v=>v.scrollWidth>v.clientWidth), corta=()=>larga()||vs.some(v=>v.scrollHeight>v.clientHeight);
  let f=Math.round(Math.max(12,Math.min(17,e.children[0].offsetWidth*.115))*2)/2;
  const poe=()=>vs.forEach(v=>{ v.style.fontSize=f+'px'; v.style.fontWeight=700; });
  vs.forEach(v=>v.style.overflowWrap=''); poe();
  while(f>12&&corta()){ f-=.5; poe(); }
  while(f>9&&larga()){ f-=.5; poe(); }
  if(larga()) vs.forEach(v=>v.style.overflowWrap='anywhere');
  let h=e.children[0].offsetHeight; const lin=e.style.gridTemplateRows;
  for(let i=0;i<30&&corta();i++){ h+=4; e.style.gridTemplateRows=lin.replace(/[\d.]+px/,h+'px'); } };

const M='html body #jogo.ar-mem';
const cssM=document.createElement('style'); cssM.textContent=`
/* medidas e cores únicas: raios 12/18/24, espaços em múltiplos de 4, uma sombra */
M{--r1:12px;--r2:18px;--r3:24px;--sh:0 6px 16px rgba(5,3,18,.38);--lime:#D4F25A;--teal:#5BE3F0;--lav:#A796FF;--bad:#FF8093;
  position:fixed;inset:0;display:flex;flex-direction:column;overflow:hidden;color:#F4F2FF;
  background:radial-gradient(90% 55% at 50% 0%,#211957 0%,rgba(33,25,87,0) 100%),#0F0B24}
M .jx-bg{display:none}
M .jg-i{width:1em;height:1em;flex:none}
M button:focus-visible{outline:3px solid var(--teal);outline-offset:2px}

/* cabeçalho */
M .jg-h{flex:none;display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;margin:0;padding:calc(10px + env(safe-area-inset-top,0px)) 16px 10px;background:rgba(15,11,36,.7);border:0;border-bottom:1px solid #2A2259}
M .jg-ht{flex:1;min-width:0}
M .jg-ht h2{margin:0;font-size:17px;font-weight:800;letter-spacing:-.01em;line-height:1.2;color:#fff}
M .jg-ht span{display:block;margin-top:1px;font-size:12px;color:#A9A2D6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
M .jg-xp{flex:none;padding:7px 12px;border-radius:99px;border:1px solid rgba(212,242,90,.35);background:rgba(212,242,90,.08);color:var(--lime);font-size:13px;font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}
M .jg-h button{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:44px;height:40px;margin:0;padding:0 14px;border-radius:var(--r1);border:1px solid #382E75;background:#1C1640;color:#F4F2FF;font:700 13px/1 inherit;font-family:inherit;box-shadow:none;cursor:pointer}
M .jg-h button[hidden]{display:none}
M .jg-h button .jg-i{width:16px;height:16px}
@media(max-width:480px){html body #jogo.ar-mem #jg-pb{font-size:0;padding:0;gap:0}html body #jogo.ar-mem .jg-h{padding-left:12px;padding-right:12px;gap:6px}}

M #jg-b{flex:1 1 auto;min-height:0;width:100%;max-width:none;margin:0;box-sizing:border-box;overflow-x:hidden;overflow-y:auto;padding:12px 16px calc(14px + env(safe-area-inset-bottom,0px))}

/* ---------- tela inicial ---------- */
M .mm-start{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);max-width:560px;margin:0 auto;text-align:left}
M .mm-start h3,M .mm-start h4,M .mm-start p,M .mm-start ul,M .mm-start dl,M .mm-start dd{margin:0;padding:0}
M .mm-start ul{list-style:none}
M .mm-box,M .mm-hero{box-sizing:border-box;border-radius:var(--r3);border:1px solid #2E2663;background:#1A143C;box-shadow:var(--sh);padding:16px}
M .mm-hero{display:flex;align-items:center;gap:18px;border-color:#43369A;background:linear-gradient(135deg,#2B1F78,#1B1547 70%)}
M .mm-hero h3{margin:4px 0;font-size:clamp(20px,5.6vw,28px);font-weight:800;line-height:1.15;letter-spacing:-.02em;color:#fff;text-wrap:balance}
M .mm-hero p{font-size:14px;line-height:1.45;color:#C9C3F0}
M .mm-eye{font-size:12px;font-weight:700;color:var(--lime)}
M .mm-hero img.gi{flex:none;width:92px;height:92px;border-radius:26px}
M .mm-lv{display:flex;align-items:center;gap:14px}
M .mm-lv>div{flex:1;min-width:0}
M .mm-lvn{flex:none;display:grid;place-content:center;width:56px;height:56px;border-radius:var(--r2);background:var(--lime);color:#140D3F;text-align:center;line-height:1}
M .mm-lvn small{font-size:11px;font-weight:700}
M .mm-lvn b{margin-top:3px;font-size:22px;font-weight:800}
M .mm-lvt{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 10px;margin-bottom:8px}
M .mm-lvt b{font-size:18px;font-weight:800;font-variant-numeric:tabular-nums}
M .mm-lvt span{font-size:12px;color:#A9A2D6}
M .mm-bar{height:8px;border-radius:99px;background:#0F0B24;overflow:hidden}
M .mm-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--teal),var(--lime));transform-origin:0 50%}
M .mm-dl{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
M .mm-dl>div{padding:10px 12px;border-radius:var(--r1);background:#130F31}
M .mm-dl dt{font-size:11px;color:#A9A2D6}
M .mm-dl dd{margin-top:3px;font-size:14px;font-weight:700;line-height:1.3}
M .mm-dl dd small{display:block;font-size:11px;font-weight:500;color:#A9A2D6}
M .mm-st{display:flex;justify-content:center;gap:2px;font-size:16px;color:#4A4186}
M .mm-st i{display:flex;font-style:normal}
M .mm-st i.on{color:#FFC857}
M .mm-dl .mm-st{justify-content:flex-start;margin-top:4px;font-size:13px}
M .mm-start h4{margin-bottom:12px;font-size:14px;font-weight:800;color:#fff}
M .mm-pp li{margin-top:12px}
M .mm-pp li:first-child{margin-top:0}
M .mm-pp b{display:block;font-size:14px;line-height:1.3}
M .mm-pp p{margin-top:2px;font-size:13px;line-height:1.45;color:#BDB6E8}
M .mm-goal ul{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
M .mm-goal li{padding:10px 4px;border-radius:var(--r1);background:#130F31;text-align:center}
M .mm-goal small{display:block;margin-top:5px;font-size:12px;color:#C9C3F0}
M .mm-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
M .mm-cta{position:sticky;bottom:calc(-14px - env(safe-area-inset-bottom,0px));z-index:2;display:grid;grid-template-columns:1fr 2fr;gap:10px;margin:0 -4px;padding:12px 4px calc(14px + env(safe-area-inset-bottom,0px));background:#0F0B24;border-top:1px solid #2A2259}
@media(min-width:820px) and (min-height:560px){
html body #jogo.ar-mem .mm-start{max-width:980px;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);grid-template-areas:"hero how" "xp goal" "cta cta";align-content:center;min-height:100%;gap:16px}
html body #jogo.ar-mem .mm-hero{grid-area:hero;padding:24px}html body #jogo.ar-mem .mm-xp{grid-area:xp;padding:20px}
html body #jogo.ar-mem .mm-how{grid-area:how;padding:20px}html body #jogo.ar-mem .mm-goal{grid-area:goal;padding:20px}
html body #jogo.ar-mem .mm-cta{grid-area:cta;grid-template-columns:160px 280px;justify-content:center}
html body #jogo.ar-mem .mm-start:not(:has(.mm-goal)){grid-template-areas:"hero how" "xp how" "cta cta"}}

/* botões */
M #jg-b .jg-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;margin:0;padding:0 22px;border-radius:99px;font:800 15px/1.2 inherit;font-family:inherit;box-shadow:none;cursor:pointer}
M #jg-b .jg-btn.g{border:1px solid #443A8A;background:#1C1640;color:#F4F2FF}
M #jg-b .jg-btn .jg-i{width:16px;height:16px}

/* ---------- partida ---------- */
M #jg-b.mm-play{display:grid;align-content:stretch;gap:10px;max-width:780px;margin:0 auto;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto minmax(0,1fr);grid-template-areas:"hud" "st" "dica" "mm"}
M .mm-play .jg-hud{grid-area:hud;display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:stretch;gap:8px;margin:0;padding:0;background:none;border:0;box-shadow:none}
M .mm-play .jg-pp{grid-column:1;grid-row:1;position:relative;display:flex;flex-wrap:nowrap;align-items:flex-end;gap:4px;min-width:0;height:46px;margin:0;padding:8px 12px 10px;box-sizing:border-box;border-radius:var(--r1);border:1px solid #2E2663;background:#1A143C}
M .mm-play .jg-pp::before{content:"Pares";position:absolute;left:12px;top:7px;font-size:11px;color:#A9A2D6}
M .mm-play .jg-pp::after{content:attr(data-n);position:absolute;right:12px;top:6px;font-size:13px;font-weight:800;font-variant-numeric:tabular-nums}
M .mm-play .jg-pp i{flex:1;width:auto;height:6px;margin:0;border:0;border-radius:99px;background:#352C6E;box-shadow:none}
M .mm-play .jg-pp i.f{background:var(--lime)}
M .mm-play .jg-chip{display:flex;align-items:center;justify-content:center;height:46px;margin:0;padding:0 12px;box-sizing:border-box;border-radius:var(--r1);border:1px solid #2E2663;background:#1A143C;color:#F4F2FF;font-size:13px;font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap;box-shadow:none}
M #jg-t{grid-column:2;grid-row:1}
M #jg-tm{grid-column:3;grid-row:1;min-width:64px;color:var(--teal);font-size:16px}
M .mm-play .jg-cb{grid-column:1;grid-row:1;align-self:start;justify-self:center;z-index:1;display:inline-flex;align-items:center;gap:4px;margin:-8px 0 0;padding:2px 8px;border-radius:99px;background:var(--lime);color:#140D3F;font-size:11px;font-weight:800;line-height:1.4;white-space:nowrap;box-shadow:none}
M .mm-play .jg-cb[hidden]{display:none}
M .mm-play .jx-sc{display:none}

M .mm-play .jx-st:not(.jx-off){grid-area:st;display:flex;align-items:center;gap:18px;min-width:0;height:76px;margin:0;padding:0 8px}
M .mm-play .jx-ch{width:60px;height:60px}
@media(max-height:700px){html body #jogo.ar-mem .mm-play .jx-st:not(.jx-off){height:54px}html body #jogo.ar-mem .mm-play .jx-ch{width:44px;height:44px}}
M .mm-play .jx-bub{max-width:min(66%,340px);padding:9px 14px;border-radius:var(--r2);border:1px solid #382E75;background:#1C1640;color:#F4F2FF;font-size:14px;box-shadow:none}
M .mm-play .jx-bub::before{border-color:#382E75}
@media(max-height:560px){html body #jogo.ar-mem .mm-play .jx-st:not(.jx-off){display:none}}

M .mm-play .jg-dica{grid-area:dica;display:flex;flex-wrap:nowrap;align-items:center;justify-content:center;gap:10px;height:76px;overflow-y:auto;margin:0;padding:6px 12px;box-sizing:border-box;border-radius:var(--r2);border:1px solid #2E2663;background:rgba(28,22,64,.75);color:#D8D3FA;font-size:15px;font-weight:500;line-height:1.35;text-align:center;box-shadow:none}
M .mm-play .jg-dica>span{min-width:0}
M .mm-play .jg-dica.ok{justify-content:flex-start;text-align:left;border-color:rgba(212,242,90,.55);background:rgba(212,242,90,.09);color:#F4F2FF}
M .mm-play .jg-dica.ok .jg-ck{width:20px;height:20px;color:var(--lime)}
M .mm-play .jg-dica.no{justify-content:space-between;text-align:left;border-color:rgba(255,128,147,.55);background:rgba(255,128,147,.1);color:#FFE3E8}
M .mm-play .jg-dica .jg-btn{flex:none;min-height:44px;padding:0 18px;font-size:14px}

@media(orientation:portrait) and (min-width:700px) and (min-height:900px){
html body #jogo.ar-mem #jg-b.mm-play{row-gap:16px;padding-top:20px}
html body #jogo.ar-mem .mm-play .jx-st:not(.jx-off){height:128px}
html body #jogo.ar-mem .mm-play .jx-ch{width:104px;height:104px}
html body #jogo.ar-mem .mm-play .jx-bub{font-size:17px}
html body #jogo.ar-mem .mm-play .jg-dica{height:80px;font-size:15px}}
@media(max-height:560px) and (orientation:landscape){
html body #jogo.ar-mem .jg-h{padding-top:calc(6px + env(safe-area-inset-top,0px));padding-bottom:6px}
html body #jogo.ar-mem .jg-h button{height:36px}
html body #jogo.ar-mem #jg-b.mm-play{max-width:none;padding-top:8px;gap:8px;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);grid-template-areas:"hud dica" "mm mm"}
html body #jogo.ar-mem .mm-play .jg-dica{height:54px;padding:2px 10px;font-size:15px}
html body #jogo.ar-mem #jg-m.jg-dica .jg-btn{min-height:40px;height:40px;padding-top:0;padding-bottom:0}}

/* tabuleiro e cartas */
M .mm-play .jg-mm{grid-area:mm;display:grid;align-content:safe center;justify-content:stretch;width:100%;max-width:none;min-height:0;margin:0;padding:0;animation:none}
M .jg-mm .jg-c{position:relative;display:block;width:100%;height:100%;min-width:0;min-height:0;margin:0;padding:0;border:0;border-radius:var(--r2);background:none;box-shadow:none;color:inherit;font:inherit;perspective:900px;container-type:size;cursor:pointer;-webkit-tap-highlight-color:transparent}
M .jg-mm .jg-c::before,M .jg-mm .jg-c::after{content:none}
M .jg-mm .jg-ci{position:absolute;inset:0;display:block;transform-style:preserve-3d;transition:transform .48s cubic-bezier(.35,.1,.2,1),translate .18s ease}
M .jg-mm .jg-c.on .jg-ci,M .jg-mm .jg-c.ok .jg-ci{transform:rotateY(180deg)}
M .jg-mm .jg-f,M .jg-mm .jg-v{position:absolute;inset:0;box-sizing:border-box;margin:0;border-radius:var(--r2);backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}
/* verso: termo em lilás, definição em verde-azulado */
M .jg-mm .jg-f{display:block;border:0;background:url(verso-t.webp) center/100% 100% no-repeat;border-radius:7.5% / 5.2%;box-shadow:none}
M .jg-mm .d .jg-f{display:block;border:0;background:url(verso-d.webp) center/100% 100% no-repeat;border-radius:7.5% / 5.2%;box-shadow:none}
/* frente */
M .jg-mm .jg-v{transform:rotateY(180deg);display:flex;flex-direction:column;align-items:center;justify-content:safe center;padding:17px 6px;border:4px solid #fff;background:#F1E4FB;color:#140D3F;box-shadow:inset 0 0 0 1.5px #8C7BFF,var(--sh);font-size:14px;font-size:clamp(13px,12.5cqw,21px);font-weight:700;line-height:1.25;text-align:center;overflow-wrap:normal}
M .jg-mm .jg-v.lg{font-size:12px;font-size:clamp(12px,10.5cqw,17px);font-weight:600}
M .jg-mm .d .jg-v{background:#DFF5F7;box-shadow:inset 0 0 0 1.5px #1F9BB0,var(--sh)}
M .jg-mm .jg-c{aspect-ratio:auto}
M #jg-m.jg-dica:empty{visibility:hidden}
@container (max-width:100px){.ar-mem .jg-mm .jg-v{padding-left:3px;padding-right:3px}}
M .jg-mm .jg-v::before,M .jg-mm .jg-v::after{content:none}
/* estados: só mudam as cores; o tamanho e o recuo do texto são sempre iguais */
M .jg-mm .jg-c.on .jg-v{border-color:var(--lime);box-shadow:inset 0 0 0 2px var(--lime),var(--sh)}
M .jg-mm .jg-c.mal .jg-v{border-color:var(--bad);box-shadow:inset 0 0 0 2px var(--bad),var(--sh)}
M .jg-mm .jg-c.mal .jg-v::after{content:none}
M .jg-mm .jg-c.mal .jg-v{padding-top:17px}
M .jg-mm .jg-c.ok{cursor:default}
M .jg-mm .jg-c.ok .jg-v{border-color:var(--lime);background:#1B2A3A;color:#EFFFD0;box-shadow:none}
M .jg-mm .jg-c.ok .jg-v::after{content:"✓ " attr(data-n);position:absolute;right:5px;top:3px;color:var(--lime);font-size:10px;font-weight:800;line-height:12px;white-space:nowrap}
@media(hover:hover){html body #jogo.ar-mem .jg-mm .jg-c:not(.on):not(.ok):hover .jg-ci{translate:0 -3px}}
@container (max-height:104px){.ar-mem .jg-mm .jg-f small{bottom:7px}.ar-mem .jg-mm .jg-v{padding:13px 4px 4px}}

/* tablet deitado e computador: painel ao lado e tabuleiro maior */
@media(min-width:860px) and (min-height:561px) and (orientation:landscape){
html body #jogo.ar-mem #jg-b.mm-play{max-width:1240px;column-gap:24px;row-gap:12px;padding:20px 24px;grid-template-columns:300px minmax(0,1fr);grid-template-rows:auto auto auto minmax(0,1fr);grid-template-areas:"st mm" "hud mm" "dica mm" ". mm"}
html body #jogo.ar-mem .mm-play .jx-st:not(.jx-off){flex-direction:column;justify-content:center;gap:24px;height:auto;padding:24px 12px 14px;border-radius:var(--r3);border:1px solid #2E2663;background:#171136;text-align:center}
html body #jogo.ar-mem .mm-play .jx-ch{width:128px;height:128px}
html body #jogo.ar-mem .mm-play .jx-bub{max-width:100%}
html body #jogo.ar-mem .mm-play .jx-bub::before{left:50%;top:-6px;margin:0 0 0 -6px;transform:rotate(135deg)}
html body #jogo.ar-mem .mm-play .jg-hud{grid-template-columns:1fr 1fr}
html body #jogo.ar-mem .mm-play .jg-pp{grid-column:1/-1}
html body #jogo.ar-mem #jg-t{grid-column:1;grid-row:2}html body #jogo.ar-mem #jg-tm{grid-column:2;grid-row:2}
html body #jogo.ar-mem .mm-play .jg-dica{height:148px;font-size:15px}
html body #jogo.ar-mem .mm-play .jg-dica.no{flex-direction:column;justify-content:center;text-align:center}}

/* ---------- fim da partida ---------- */
M .jg-fim{max-width:600px;margin:0 auto;text-align:center}
M .jg-fim .jx-fc .jx-bub{background:#1C1640;border-color:#382E75;color:#F4F2FF}
M .jg-fim .jg-est{display:flex;justify-content:center;align-items:flex-end;gap:8px;margin:4px 0}
M .jg-fim .jg-est span{display:flex;font-size:46px;color:#352C6E;filter:none}
M .jg-fim .jg-est span:nth-child(2){font-size:60px}
M .jg-fim .jg-est span.on{color:#FFC857}
M .jg-fim .jg-est svg{width:1em;height:1em}
M .jg-fim .jg-ft{margin:6px 0;font-size:26px;font-weight:800;letter-spacing:-.02em;color:#fff}
M .jg-fim .jg-rec{display:inline-block;padding:5px 12px;border-radius:99px;background:var(--lime);color:#140D3F;font-size:12px;font-weight:800;animation:none}
M .jg-fim .jg-xpn{display:flex;justify-content:center;gap:4px;margin:6px 0 10px;font-size:40px;font-weight:800;line-height:1;color:var(--lime);font-variant-numeric:tabular-nums}
M .jg-fim .jg-xpn span:last-child{margin-left:4px}
M .jg-fim .jg-xpn b{animation:none;text-shadow:none}
M .jg-fim .jg-lv{margin:0 0 12px;padding:14px 16px;border-radius:var(--r2);border:1px solid #2E2663;background:#1A143C}
M .jg-fim .jg-lvh{display:flex;justify-content:space-between;margin-bottom:8px;font-size:13px;font-weight:700}
M .jg-fim .jg-barra{height:8px;border-radius:99px;background:#0F0B24;overflow:hidden}
M .jg-fim .jg-barra i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--teal),var(--lime));transition:width .9s cubic-bezier(.2,.8,.2,1)}
M .jg-fim .jg-barra i::after{content:none}
M .jg-fim .jg-up{margin:8px 0 0;font-size:13px;color:var(--lime)}
M .jg-fim .jg-sts{list-style:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 16px;padding:0}
M .jg-fim .jg-sts li{margin:0;padding:12px 4px;border-radius:var(--r1);border:1px solid #2E2663;background:#1A143C;box-shadow:none}
M .jg-fim .jg-sts b{display:block;font-size:19px;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}
M .jg-fim .jg-sts span{display:block;margin-top:2px;font-size:11px;line-height:1.25;color:#A9A2D6}
M .jg-fim .jg-rt{margin:0 0 10px;font-size:14px;text-align:left;color:#fff}
M .jg-fim .jg-rv{list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:8px;margin:0 0 12px;padding:0;text-align:left}
M .jg-fim .jg-rv li{margin:0;padding:10px 12px;border-radius:var(--r1);border:1px solid #2E2663;border-left:3px solid var(--c);background:#171136;color:#F4F2FF;box-shadow:none}
M .jg-fim .jg-rv b{display:block;font-size:14px;line-height:1.3}
M .jg-fim .jg-rv span{display:block;margin-top:2px;font-size:13px;line-height:1.4;color:#BDB6E8}
M .jg-fim .jg-nota{margin:0 0 12px;font-size:12px;line-height:1.5;color:#A9A2D6}
M .jg-fim .jg-bt{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
M .jg-fim .jg-bt .jg-btn{flex:1 1 200px}

/* ---------- cartas e mascote: sem deformar ---------- */
M .jg-mm .jg-c,M .jg-mm .jg-c.ok{animation:none}
M .jg-mm .jg-c:active{scale:1}
M .jx-ch.tap{animation:none}
M .jx-ch[data-m=happy] .ar-mc{animation:mmSobe .75s ease}
M .jx-ch[data-m=sad] .ar-mc{animation:mmDesce .7s ease forwards}

/* ---------- pausa: mesmos botões das outras telas ---------- */
M .jg-pz{position:absolute;inset:0;z-index:5;display:flex;overflow-y:auto;padding:16px;box-sizing:border-box;background:rgba(15,11,36,.96)}
M .jg-pzi{box-sizing:border-box;display:flex;flex-direction:column;align-items:stretch;gap:10px;width:100%;max-width:360px;margin:auto;padding:28px 20px 20px;border-radius:var(--r3);border:1px solid #2E2663;background:#1A143C;box-shadow:var(--sh);color:#F4F2FF;text-align:center}
M .jg-pzi .jx-ch.big{align-self:center;flex:none;margin:0 auto 8px}
M .jg-pzi h3{margin:0;font-size:22px;color:#fff}
M .jg-pzi p{margin:0 0 6px;font-size:14px;line-height:1.45;color:#C9C3F0}
M .jg-pzi .jg-btn{display:flex;align-items:center;justify-content:center;min-height:50px;margin:0;padding:0 22px;border-radius:99px;font:800 15px/1.2 inherit;font-family:inherit;cursor:pointer}
M .jg-pzi .jg-btn.g{border:1px solid #443A8A;background:#1C1640;color:#F4F2FF}
M .jg-fim .jx-fc{gap:20px;padding:16px 0 6px}
@media(max-height:560px){html body #jogo.ar-mem .jg-pz{padding:8px}html body #jogo.ar-mem .jg-pzi{gap:6px;padding:12px 16px}
html body #jogo.ar-mem .jg-pzi .jx-ch.big{width:56px;height:56px;margin:0 auto}html body #jogo.ar-mem .jg-pzi p{margin:0;font-size:12px}
html body #jogo.ar-mem .jg-pzi .jg-btn{min-height:44px}}

/* ---------- microanimações ---------- */
@keyframes mmUp{from{opacity:0;translate:0 10px}to{opacity:1;translate:0 0}}
@keyframes mmAro{from{box-shadow:inset 0 0 0 5px rgba(212,242,90,.8)}to{box-shadow:inset 0 0 0 0 rgba(212,242,90,0)}}
@keyframes mmSobe{35%{transform:translateY(-8px)}}@keyframes mmDesce{to{transform:translateY(4px)}}
@keyframes mmNao{0%,100%{translate:0 0}25%{translate:-6px 0}50%{translate:5px 0}75%{translate:-3px 0}}
@keyframes mmEstrela{0%{opacity:0;scale:.3;rotate:-30deg}70%{opacity:1;scale:1.15}100%{scale:1;rotate:0deg}}
@keyframes mmCresce{from{scale:0 1}}
@media(prefers-reduced-motion:no-preference){
M .mm-start>section{animation:mmUp .4s ease-out backwards}
M .mm-start>section:nth-child(2){animation-delay:60ms}M .mm-start>section:nth-child(3){animation-delay:120ms}M .mm-start>section:nth-child(4){animation-delay:180ms}
M .mm-bar i{animation:mmCresce .8s .25s cubic-bezier(.2,.8,.2,1) backwards}
M .jg-mm .jg-c.ok .jg-v{animation:mmAro .8s .45s ease-out}
M .jg-mm .jg-c.mal{animation:mmNao .4s .4s ease-in-out}
M .mm-play .jg-pp i.f{transform-origin:0 50%;animation:mmCresce .45s ease-out}
M .jg-fim .jg-est span{animation:mmEstrela .55s var(--d) cubic-bezier(.3,1.4,.5,1) backwards}
M .jg-fim .jg-est span.on svg{animation:none}
}
@media(prefers-reduced-motion:reduce){M .jg-mm .jg-ci,M .jg-fim .jg-barra i{transition:none}}
`.replace(/^M(?=[ {])|(?<=[,}{])M(?= )/gm,M);
document.head.appendChild(cssM);
})();

/* ===== TRIAGEM: textos no padrão 17/15/15, caixas com letra única e área de queda que não se mexe no erro ===== */
{ const T='html body #jogo.ar-tri', st=document.createElement('style');
st.textContent=T+' .jg-ht h2{font-size:17px!important}'+T+' .jg-h .jg-x{font-size:15px!important;font-weight:800!important}'+
T+' .jg-bin{font-size:15px;overflow-wrap:normal;word-break:normal;hyphens:manual}'+
T+' #jg-m.jg-dica{flex:none;box-sizing:border-box;height:58px;overflow-y:auto;padding-top:6px;padding-bottom:6px;font-size:15px!important;line-height:1.35}'+
'@media(max-width:599px){'+T+' #jg-m.jg-dica{height:76px}}'+
'@media(max-width:380px){'+T+' #jg-m.jg-dica{height:96px}}'+
T+' #jg-campo{min-height:120px}'+
/* deitado: a mensagem fica por cima da área de queda, sem empurrar nada */
'@media(orientation:landscape) and (max-height:500px){'+T+' #jg-m.jg-dica:is(.ok,.no){position:relative;z-index:2;margin-bottom:-64px;background-color:#241a52}}'+
T+' #jg-campo #jg-ok{position:absolute;left:50%;top:50%;translate:-50% -50%;min-width:180px;min-height:48px;font-size:15px;font-weight:800}';
document.head.appendChild(st);
/* um só tamanho nas caixas: só diminui, em todas juntas, se uma palavra não couber na largura */
const ajusta=()=>{ const bs=[...document.querySelectorAll('#jogo.ar-tri .jg-bin')]; if(!bs.length) return; let f=15;
  const poe=()=>bs.forEach(b=>b.style.setProperty('font-size',f+'px','important'));
  bs.forEach(b=>{ b.style.overflowWrap='normal'; b.style.hyphens='manual'; }); poe();
  while(f>11&&bs.some(b=>b.scrollWidth>b.clientWidth)){ f-=.5; poe(); }
  bs.forEach(b=>{ if(b.scrollWidth>b.clientWidth) b.style.overflowWrap='anywhere'; }); };
addEventListener('resize',()=>requestAnimationFrame(ajusta));
const ini0=Jg.triIni; Jg.triIni=function(){ const o=document.getElementById('jogo'); if(o) o.classList.add('ar-tri'); const r=ini0.apply(this,arguments); ajusta(); if(document.fonts) document.fonts.ready.then(ajusta); return r; };
/* o botão Continuar vai para a área de queda, que fica vazia depois do erro */
const erra0=Jg.triErra; Jg.triErra=function(){ const r=erra0.apply(this,arguments); const ok=document.getElementById('jg-ok'), c=document.getElementById('jg-campo');
  if(ok&&c){ ok.className='jg-btn g'; ok.style.margin='0'; c.appendChild(ok); ok.focus({preventScroll:true}); } return r; };
}


