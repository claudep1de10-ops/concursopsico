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

/* Quem sou eu e Deslize: aviso logo abaixo do placar. Chefão em pé compacto */
{ const st=document.createElement('style'), B='html body #jogo.ar-mem #jg-b';
st.textContent=`
B>:is(.qs-pe,.ds-pe){display:contents!important}
B>:is(.qs-pe,.ds-pe)>#jg-m.jg-dica{order:-2}
B>.ds-pe>:is(.jg-ord,.ds-bt){margin-top:auto}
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
html body #jogo:is([data-jogo=for],[data-jogo=qso])>.jx-st .jx-ch{width:88px;height:88px}
html body #jogo[data-jogo=for]>.jx-st,html body #jogo[data-jogo=qso]>.jx-st{height:auto;min-height:104px}
html body #jogo[data-jogo=cac] #jg-b .jg-hud>*{display:flex;align-items:center;justify-content:center;text-align:center;margin:0}`; document.head.appendChild(st); }
{ const st=document.createElement('style'); st.textContent='html body #jogo #jg-a{white-space:nowrap}'; document.head.appendChild(st); }
