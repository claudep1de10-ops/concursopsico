/* Base comum das telas de jogo: placar, avisos, botões e personagens */
/* ===== DENTRO DOS JOGOS: placar, aviso e espaçamento iguais aos da Memória ===== */
{ const B='html body #jogo.ar-mem #jg-b:not(.mm-play)', st=document.createElement('style');
st.textContent=`
B{box-sizing:border-box;width:100%;max-width:780px!important;margin:0 auto!important;gap:10px!important}
B .jg-hud{display:flex!important;flex-wrap:wrap;align-items:stretch;justify-content:center;gap:8px!important;margin:0!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;border-radius:0!important}
B .jg-hud>:is(.jg-chip,.jg-vd){flex:1 1 0;min-width:64px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;height:46px;margin:0!important;padding:0 12px;border-radius:12px!important;border:1px solid #2E2663!important;background:#1A143C!important;color:#F4F2FF;font-size:13px;font-weight:800}
B .jg-hud>.jg-chip[hidden]{display:none}
B .jg-dica{box-sizing:border-box;flex:none;justify-content:center;text-align:center;min-height:58px;margin:0!important;padding:8px 12px!important;border-radius:18px!important;border:1px solid #2E2663;background:rgba(28,22,64,.9);font-size:15px!important;line-height:1.35}
B .jg-dica.ok{border-color:rgba(212,242,90,.55);background:rgba(212,242,90,.09)}
B .jg-dica.no{border-color:rgba(255,128,147,.55);background:rgba(255,128,147,.1)}`.replace(/^B(?= )|^B(?=\{)/gm,B);
document.head.appendChild(st); }

/* mascote alinhado, aviso logo abaixo do placar e partidas sem rolagem */
{ const st=document.createElement('style'), B='html body #jogo.ar-mem #jg-b';
st.textContent=`
html body #jogo.ar-mem>.jx-st{box-sizing:border-box;width:100%;max-width:780px;margin:0 auto;padding-left:0;padding-right:0}
B:not(.mm-play)>.jg-hud{order:-3}
B:not(.mm-play)>#jg-m.jg-dica{order:-2}
B>.jg-cp{width:100%;max-width:max(280px,calc(100dvh - 330px));margin-left:auto;margin-right:auto;flex:none}
@media(orientation:landscape) and (min-width:900px){
B:is(:has(>.jg-cp),:has(>.bs-arena),:has(>.su-city)){display:grid!important;max-width:1100px!important;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);grid-auto-rows:min-content;align-content:start;column-gap:16px!important}
B:is(:has(>.jg-cp),:has(>.bs-arena),:has(>.su-city))>*{order:0!important;grid-column:2;min-width:0}
B:is(:has(>.jg-cp),:has(>.bs-arena),:has(>.su-city))>.jg-hud{grid-column:1/-1}
B>:is(.jg-cp,.bs-arena,.su-city){grid-column:1!important;grid-row:2/span 12;align-self:start}
B>.jg-cp{max-width:calc(100dvh - 190px)}
B>.su-city{height:calc(100dvh - 200px)!important;margin:0 auto!important}
B:has(>.jg-cp)>.jg-rv{max-height:calc(100dvh - 330px);overflow:auto}
B:has(>.su-city) .jg-q{margin:0}
B:has(>.jg-cp)>.jg-rv{max-height:calc(100dvh - 470px);min-height:90px}
B:has(>.bs-arena)>.jg-ord{display:grid!important;grid-template-columns:1fr 1fr;gap:8px;width:100%}
B:has(>.su-city) .jg-ord{gap:6px}B:has(>.su-city) .jg-ord button{min-height:44px;padding-top:6px;padding-bottom:6px;margin:0}}`.replace(/(^|[\n{}])B(?=[\s:>])/g,'$1'+B);
document.head.appendChild(st); }

/* Chefão menor e Caça-palavras em pé compacto */
{ const st=document.createElement('style'), B='html body #jogo.ar-mem #jg-b';
st.textContent=`
html body #jogo.ar-mem #jg-b .bs-arena .bs-svg{width:min(210px,15dvh)!important;height:auto}
@media(orientation:portrait){
B>.jg-cp{max-width:max(300px,calc(100dvh - 560px))}
B:has(>.jg-cp)>.jg-rv{display:grid!important;grid-template-columns:repeat(3,1fr);gap:6px;flex:0 1 auto;min-height:80px;overflow:auto}
B:has(>.jg-cp)>.jg-rv>*{margin:0;padding-top:4px;padding-bottom:4px}
B:has(>.bs-arena) .jg-ord{display:grid!important;grid-template-columns:1fr 1fr;gap:8px;width:100%}}`.replace(/(^|[\n{}])B(?=[\s:>])/g,'$1'+B);
document.head.appendChild(st); }

/* Chefão deitado: pergunta à esquerda, alternativas em uma coluna à direita */
{ const st=document.createElement('style'), B='html body #jogo.ar-mem #jg-b:has(>.bs-arena)';
st.textContent=`@media(orientation:landscape) and (min-width:900px){
B>.bs-arena{grid-area:2/1/3/2!important}
B>.jg-q{grid-area:3/1/4/2!important;margin:0}
B>#jg-m.jg-dica{grid-area:4/1/5/2!important}
B>#bs-nx{grid-area:5/1/6/2!important}
B>.jg-ord{grid-area:2/2/7/3!important;display:flex!important;flex-direction:column;gap:8px;margin:0}
B>.jg-ord button{min-height:44px;margin:0;padding:8px 12px;font-size:14px;line-height:1.3}}`.replace(/(^|[\n{}])B(?=[\s>])/g,'$1'+B);
document.head.appendChild(st); }

/* Chefão deitado com texto-base: o texto toma o lugar do chefão e rola dentro da própria caixa */
{ const st=document.createElement('style'), B='html body #jogo.ar-mem #jg-b:has(>.bs-arena)';
st.textContent=`@media(orientation:landscape) and (min-width:900px){
B:has(>.jg-tx)>.bs-arena{display:none}
B>.jg-tx{grid-area:2/1/3/2!important;box-sizing:border-box;max-height:calc(100dvh - 390px);overflow:auto;margin:0}
B>.jg-ord button{font-size:13px!important}}`.replace(/(^|[\n{}])B(?=[\s:>])/g,'$1'+B);
document.head.appendChild(st); }

/* Quem sou eu: aviso logo abaixo do placar. Chefão em pé compacto */
{ const st=document.createElement('style'), B='html body #jogo.ar-mem #jg-b';
st.textContent=`
B>.qs-pe{display:contents!important}
B>.qs-pe>#jg-m.jg-dica{order:-2}
B>.qs-pe>.jg-ord{margin-top:auto}
@media(orientation:portrait){
B:has(>.bs-arena){gap:8px!important}
B>.bs-arena{flex:none;padding:8px 12px}
B>.bs-arena :is(.bs-say,.bs-boss){margin:0}
B>.bs-arena .bs-say{display:none}
B>.bs-arena .bs-svg{width:min(120px,10dvh)!important}
B:has(>.bs-arena)>.jg-ord{display:flex!important;flex-direction:column;gap:6px;margin:0}
B:has(>.bs-arena)>.jg-ord button{min-height:44px;margin:0;padding:6px 12px;font-size:13px!important;line-height:1.3}
B:has(>.bs-arena)>.jg-q{padding-top:8px;padding-bottom:8px;margin:0}
B:has(>.bs-arena)>.jg-tx{flex:none;max-height:22dvh;overflow:auto;margin:0}}`.replace(/(^|[\n{}])B(?=[\s:>])/g,'$1'+B);
document.head.appendChild(st); }

/* pausa só com o símbolo (o nome continua no aria-label) */
{ const st=document.createElement('style');
st.textContent='html body #jogo #jg-pb.jg-p{font-size:0!important;gap:0!important;width:44px;min-width:44px;min-height:44px;padding:0!important;justify-content:center;align-items:center}html body #jogo #jg-pb.jg-p .jg-i{width:18px;height:18px;font-size:18px}html body #jogo #jg-pb[hidden]{display:none!important}';
document.head.appendChild(st); }

/* sem rolagem dentro de caixas pequenas: tudo aparece na própria tela */
{ const st=document.createElement('style'), B='html body #jogo.ar-mem #jg-b';
st.textContent=`
B>:is(.jg-rv,.jg-tx),B:has(>.jg-cp)>.jg-rv,B:has(>.bs-arena)>.jg-tx{max-height:none!important;min-height:0!important;height:auto!important;overflow:visible!important;flex:none!important}
B:has(>.jg-cp)>.jg-rv{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
B:has(>.jg-cp)>.jg-rv>*{margin:0;padding-top:4px;padding-bottom:4px}
@media(orientation:portrait){B:has(>.jg-cp)>.jg-rv{grid-template-columns:repeat(3,minmax(0,1fr))}}`.replace(/(^|[\n{},])B(?=[\s:>])/g,'$1'+B);
document.head.appendChild(st); }

/* personagens: onde aparecem e em que tamanho (pedido da revisão geral) */
const ini1=Jg.INI; Jg.INI=function(t,s){ const o=document.getElementById('jogo'); if(o) o.dataset.jogo=t; const r=ini1.apply(this,arguments); const p=document.getElementById('jogo'); if(p) p.dataset.jogo=t; return r; };
{ const st=document.createElement('style'); st.textContent=`
html body #jg-xp{display:none!important}
html body #jogo>.jx-st{padding-top:20px;padding-left:16px}
html body #jogo:is([data-jogo=ord],[data-jogo=bos])>.jx-st{display:none!important}
html body #jogo:is([data-jogo=tb],[data-jogo=imp])>.jx-st{height:auto;min-height:124px}
html body #jogo:is([data-jogo=tb],[data-jogo=imp])>.jx-st .jx-ch{width:112px;height:112px}`; document.head.appendChild(st); }

/* etapa 3: aviso vazio some; itens que caem, contadores e personagens */
{ const st=document.createElement('style'); st.textContent=`
html body #jogo #jg-b #jg-m.jg-dica:empty{display:none!important}
html body #jogo #jg-it.jg-item{background:#FFFCF4;color:#140D3F;border:2px solid #8C7BFF;border-radius:16px;padding:12px 18px;font-weight:600;font-size:17px;line-height:1.25;max-width:82%;text-align:center;box-shadow:0 6px 0 #4B3B9C,0 14px 24px rgba(0,0,0,.45)}
html body #jogo #jg-it.jg-item.urg{border-color:#FF6B6B;box-shadow:0 6px 0 #B3261E,0 14px 24px rgba(0,0,0,.45)}
html body #jogo:is([data-jogo=for],[data-jogo=qso],[data-jogo=des])>.jx-st .jx-ch{width:88px;height:88px}
html body #jogo:is([data-jogo=for],[data-jogo=qso],[data-jogo=des])>.jx-st{height:auto;min-height:104px}
html body #jogo[data-jogo=cac] #jg-b .jg-hud>*{display:flex;align-items:center;justify-content:center;text-align:center;margin:0}`; document.head.appendChild(st); }
{ const st=document.createElement('style'); st.textContent='html body #jogo #jg-a{white-space:nowrap}'; document.head.appendChild(st); }

/* etapa 4: Escolha certa e Deslize usam o mesmo cartão escuro da plataforma */
{ const st=document.createElement('style'), C='html body #jogo #jg-b .jg-eq', B='html body #jogo.ar-mem #jg-b:has(>.ds-card)';
st.textContent=`
C,B>.ds-card{background:linear-gradient(165deg,#3A2E86,#221A58);border:2px solid #8C7BFF;color:#F4F2FF;box-shadow:0 8px 0 -1px rgba(140,123,255,.28),0 18px 34px -18px #000}
html body #jogo:has(#jg-tb) #jg-b .jg-eq p{padding:22px 20px;font-size:clamp(20px,4.4vmin,32px)!important;line-height:1.35}
html body #jogo:has(#jg-tb) #jg-b .jg-eq.lg p{font-size:clamp(16px,2.8vmin,22px)!important;line-height:1.45}
C .jg-tb{background:rgba(255,255,255,.14)}
C .jg-tb i{background:#D4F25A}

B>.ds-card{box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;flex:1 0 auto;margin:4px 0 8px;padding:24px 20px;border-radius:24px}
B>.ds-card:is(.ok,.no){flex:none}
B>.ds-card.ok{border-color:#D4F25A}
B>.ds-card.no{border-color:#FF6B6B}
B>.ds-card .ds-q{margin:0 0 18px;padding:0 0 16px;background:none;border-radius:0;border-bottom:1px solid rgba(255,255,255,.2)}
B>.ds-card:is(.ok,.no) .ds-q{display:none}
B>.ds-card small{margin:0 0 6px;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:1;color:#B9AEFF}
B>.ds-card .ds-e{font-size:15px;line-height:1.45}
B>.ds-card .ds-t{font-size:clamp(18px,3.4vmin,26px);line-height:1.4}
B>.ds-card .ds-l{top:-15px}
B>#jg-m.jg-dica{order:0!important;flex-direction:column;gap:4px;max-height:none;overflow:visible}
B>#jg-m.jg-dica strong{display:flex;align-items:center;justify-content:center;gap:8px;font-size:18px;color:#D4F25A}
B>#jg-m.jg-dica.no strong{color:#FF9B9B}
B>.ds-pe{position:sticky;bottom:0;z-index:2;margin:auto 0 0!important;padding:12px 0 calc(16px + env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,rgba(13,9,40,.97) 14px)}
B>.ds-pe .ds-bt{margin:0;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr))}
B>.ds-pe .ds-bt .jg-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-width:0;min-height:60px;margin:0;padding-left:8px;padding-right:8px;border-radius:18px;font-size:17px;border:2px solid}
B>.ds-pe .ds-bt i{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;font-style:normal;font-size:15px}
B>.ds-pe .ds-bt .ds-f{background:#3A1D45;border-color:#FF6B6B;color:#FFD9DE;box-shadow:0 5px 0 #8E2F45}
B>.ds-pe .ds-bt .ds-f i{background:#FF6B6B;color:#140D3F}
B>.ds-pe .ds-bt .ds-v{background:#D4F25A;border-color:#D4F25A;color:#140D3F;box-shadow:0 5px 0 #7E9A1F}
B>.ds-pe .ds-bt .ds-v i{background:#140D3F;color:#D4F25A}
@media(orientation:landscape){
B:not(.mm-play){display:grid!important;flex:1 0 auto;height:auto!important;min-height:max-content;max-width:1100px!important;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);grid-template-rows:auto auto minmax(min-content,1fr);column-gap:18px!important;align-items:start}
B:not(.mm-play)>.jg-hud{grid-column:1/-1;grid-row:1}
B:not(.mm-play)>.ds-card{grid-column:1;grid-row:2/4;align-self:stretch;margin:4px 0 16px}
B:not(.mm-play)>.ds-pe{grid-column:2;grid-row:2;position:static;margin:0!important;padding:4px 0 6px;background:none}
B:not(.mm-play)>#jg-m.jg-dica{grid-column:2;grid-row:3}}
@media(orientation:landscape){
html body #jogo:has(#jg-tb) #jg-b .jg-esc{grid-template-columns:minmax(0,1fr);gap:10px}}
@media(max-width:360px){html body #jogo #jg-b>.ds-pe .ds-bt .jg-btn{font-size:15px;gap:6px}}
@media(orientation:portrait) and (max-height:640px){html body #jogo[data-jogo=des]>.jx-st{display:none!important}}`.replace(/(^|[\n{},])([BC])(?=[\s:>,{])/g,(m,a,x)=>a+(x==='B'?B:C));
document.head.appendChild(st); }

/* etapa 5: Nave, Chuva e Corredor com o mesmo placar e a mesma organização */
{ const st=document.createElement('style'), B='html body #jogo.ar-mem #jg-b:has(>:is(#nv-ar,#ch-ar,#co-ar))', H=B+'>.jg-hud.arc';
st.textContent=`
H{display:grid!important;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center}
H>.jg-vd{justify-self:start;justify-content:flex-start;background:none!important;border:0!important;padding:0;gap:5px}
H>.jg-vd .jg-i{width:28px;height:28px;font-size:28px}
H>.jg-chip{white-space:nowrap;padding:0 16px}
H>.arc-d{display:flex;justify-content:flex-end;align-items:center;gap:8px;min-width:0}
H .jg-cb{white-space:nowrap}
H .nv-mu{width:44px;height:44px;border-radius:12px;border:1px solid #2E2663;background:#1A143C;color:#F4F2FF;font-size:20px}
html body #jogo:is([data-jogo=nav],[data-jogo=cor])>.jx-st{display:none!important}
html body #jogo[data-jogo=chu]>.jx-st{height:auto;min-height:104px}
html body #jogo[data-jogo=chu]>.jx-st .jx-ch{width:88px;height:88px}
html body #jogo .jg-cd{-webkit-text-stroke:0;text-shadow:0 4px 0 #3A2E86,0 0 30px #8C7BFF}
B>:is(#nv-ar,#ch-ar,#co-ar){flex:1 1 0;min-height:200px}
html body #jogo #ch-ar>#nv-q{position:absolute;left:8px;right:8px;top:8px;z-index:4;pointer-events:none;margin:0;text-align:center}
html body #jogo #ch-ar>#nv-q[hidden]{display:none}

html body #jogo[data-jogo=cor] #jg-b{max-width:560px!important}
B>.co-q{margin:0;max-width:none}
B>.co-q:has(#co-t:empty){visibility:hidden}
B>#co-ar{max-width:none;animation:none;background:linear-gradient(90deg,transparent calc(33.333% - 1px),rgba(170,158,255,.28) 0 calc(33.333% + 1px),transparent 0 calc(66.666% - 1px),rgba(170,158,255,.28) 0 calc(66.666% + 1px),transparent 0),linear-gradient(#0B0822,#221A58)}
B>#co-ar::before{display:none}
B>#co-ar.bom{box-shadow:inset 0 0 0 4px #D4F25A}
B>#co-ar.ruim{box-shadow:inset 0 0 0 4px #FF6B6B}
B #co-g{color:#D4F25A}
B #co-g::before{border:2px solid #8C7BFF;background:linear-gradient(160deg,#3A2E86,#221A58);box-shadow:0 6px 0 rgba(140,123,255,.3),0 0 18px #8C7BFF}
B #co-p{bottom:10px;height:76px}
B #co-p::before{display:none}
B #co-p img{width:76px;height:76px;object-fit:contain;filter:drop-shadow(0 6px 10px rgba(0,0,0,.6))}
B .co-m.ok:not([hidden]){border-color:#D4F25A!important}
B .co-m.no:not([hidden]){border-color:#FF6B6B!important}

@media(max-width:360px){
H{gap:6px!important}
H>.jg-vd{gap:3px}
H>.jg-vd .jg-i{width:20px;height:20px;font-size:20px}
H>.jg-chip{padding:0 8px;font-size:12px}}
@media(orientation:landscape) and (max-height:600px){
B{display:grid!important;max-width:1100px!important;grid-template-columns:minmax(270px,.75fr) minmax(0,1.6fr);grid-template-rows:auto auto minmax(0,1fr);column-gap:14px!important;height:calc(100dvh - 62px);padding-bottom:8px}
B>*{grid-column:1;min-height:0;min-width:0}
H{grid-row:1}
H>.jg-chip{padding:0 8px}
H>.jg-vd{gap:3px}
H>.jg-vd .jg-i{width:18px;height:18px;font-size:18px}
B>:is(.nv-q,.co-q){grid-row:2;max-height:100%;overflow:auto}
B>.nv-bts{grid-row:3;align-self:end;margin:0;padding:0 0 5px}
B>:is(#nv-ar,#ch-ar,#co-ar){grid-column:2;grid-row:1/-1;height:100%;min-height:0}}
@media(orientation:portrait) and (max-height:640px){html body #jogo[data-jogo=chu]>.jx-st{display:none!important}}`.replace(/(^|[\n{},])([BH])(?=[\s:>,{.])/g,(m,a,x)=>a+(x==='B'?B:H));
document.head.appendChild(st); }

/* etapa 6: Chefão, Tribunal, Impostor e Construa o SUS */
{ const st=document.createElement('style'), B='html body #jogo.ar-mem #jg-b', J='html body #jogo';
st.textContent=`
/* Chefão maior, com uma reação para acerto e outra para erro */
B>.bs-arena .bs-svg.ar-bs{width:clamp(130px,24dvh,230px)!important;height:auto;transition:transform .25s,filter .25s}
B>.bs-arena[data-r] .ar-bs img{display:none!important}
B>.bs-arena[data-r=no] .ar-bs .f1,B>.bs-arena[data-r=ok] .ar-bs .f2,B>.bs-arena[data-r=ok][data-f="2"] .ar-bs .f3{display:block!important}
B>.bs-arena[data-r=ok][data-f="2"] .ar-bs .f2{display:none!important}
B>.bs-arena[data-r=no] .ar-bs{transform:scale(1.07);filter:drop-shadow(0 0 16px #FF6B6B)!important}
/* Tribunal */
J[data-jogo=tb] .tb-c{background:linear-gradient(165deg,#3A2E86,#221A58);border:2px solid #8C7BFF;box-shadow:0 8px 0 -1px rgba(140,123,255,.28)}
J .tb-vd{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:4px 0 0}
J .tb-vd .jg-oi{height:100%;flex-direction:column;justify-content:center;text-align:center;gap:10px;padding:18px 10px;border-width:2px}
J .tb-vd .jg-on{width:52px;height:52px;font-size:24px;color:#140D3F}
J .tb-vd .jg-ot b{display:block;font-size:20px}
J .tb-vd .abs{background:rgba(123,224,163,.16);border-color:#7BE0A3;box-shadow:0 6px 0 #2E8F5C}
J .tb-vd .abs .jg-on{background:#7BE0A3}
J .tb-vd .con{background:rgba(255,107,107,.16);border-color:#FF6B6B;box-shadow:0 6px 0 #A63A3A}
J .tb-vd .con .jg-on{background:#FF6B6B}
J .tb-vr{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 0 4px;text-align:center}
J .tb-vr b{display:inline-block;padding:6px 22px;border:4px double currentColor;border-radius:12px;font-size:26px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;transform:rotate(-4deg);animation:tbCarimbo .35s cubic-bezier(.2,1.5,.4,1)}
J .tb-vr span{font-size:14px;font-weight:700;color:#F4F2FF}
J .tb-vr.con{color:#FF6B6B}
J .tb-vr.abs{color:#7BE0A3}
@keyframes tbCarimbo{from{transform:rotate(-4deg) scale(2);opacity:0}}
J:is([data-jogo=tb],[data-jogo=imp])>.jx-st .jx-ch{width:150px;height:150px}
J:is([data-jogo=tb],[data-jogo=imp])>.jx-st{min-height:162px}
J:is([data-jogo=tb],[data-jogo=imp]):has(#jg-b .tb-ex,#jg-b .tb-vr)>.jx-st{min-height:104px}
J:is([data-jogo=tb],[data-jogo=imp]):has(#jg-b .tb-ex,#jg-b .tb-vr)>.jx-st .jx-ch{width:88px;height:88px}
/* Construa o SUS: tela cheia de informação, sem personagem */
J[data-jogo=sus]>.jx-st{display:none!important}
J[data-jogo=sus] #jg-b .jg-hud>.jg-chip{flex:1 1 auto!important;min-width:max-content!important;white-space:nowrap;padding:0 10px}
J[data-jogo=sus] #jg-b svg.su-city{width:100%;min-height:0;height:auto;max-height:34dvh;margin:0 auto}
@media(prefers-reduced-motion:reduce){J .tb-vr b{animation:none}}
@media(orientation:portrait) and (max-height:700px){
J:is([data-jogo=tb],[data-jogo=imp])>.jx-st .jx-ch{width:92px;height:92px}
J:is([data-jogo=tb],[data-jogo=imp])>.jx-st{min-height:104px}
B>.bs-arena .bs-svg.ar-bs{width:110px!important}}
@media(orientation:portrait) and (max-height:600px){J:is([data-jogo=tb],[data-jogo=imp])>.jx-st{display:none!important}}
@media(orientation:landscape) and (max-height:600px){
J:is([data-jogo=tb],[data-jogo=imp])>.jx-st{display:none!important}
B:has(>:is(.bs-arena,.tb-c,.su-city)){display:grid!important;max-width:1100px!important;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);grid-auto-rows:min-content;align-content:start;column-gap:14px!important}
B:has(>:is(.bs-arena,.tb-c,.su-city))>*{grid-area:auto!important;grid-column:2!important;min-width:0}
B:has(>:is(.bs-arena,.tb-c,.su-city))>.jg-hud{grid-column:1/-1!important}
B>:is(.bs-arena,.tb-c,.su-city){grid-column:1!important;grid-row:2/span 12!important;align-self:start;position:sticky;top:0}
B>.bs-arena{display:block!important}
B>.bs-arena .bs-say{display:none}
B>.bs-arena .bs-svg.ar-bs{width:min(150px,36dvh)!important}
J[data-jogo=sus] #jg-b svg.su-city{height:calc(100dvh - 140px)!important;max-height:none}}`.replace(/(^|[\n{},])([BJ])(?=[\s:>,{.\[])/g,(m,a,x)=>a+(x==='B'?B:J));
document.head.appendChild(st); }
