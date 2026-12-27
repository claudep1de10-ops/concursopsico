/* Service worker do app de estudos: abre sem internet e atualiza sozinho quando há rede.
   Aumente VERSAO para forçar limpeza do cache antigo. */
const VERSAO='estudo-v33', FIXOS=['index.html','estilo.css','dados.js','app.js','desempenho.js','plano-conteudo.js','plano-dia.js','fontes.js','visual.js','perfil.js','motion.js','raiox.js','mesclar.js','leis.js','banco-questoes.js','conteudo-extra.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
/* sempre tenta a rede primeiro (conteúdo que muda sem trocar o ?v=) */
const REDE_PRIMEIRO=/(^|\/)(index\.html|banco-questoes\.js|conteudo-extra\.js)(\?|$)|\/$/;
self.addEventListener('install',e=>{ e.waitUntil(caches.open(VERSAO).then(c=>Promise.allSettled(FIXOS.map(u=>c.add(new Request(u,{cache:'reload'}))))).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('estudo-v')&&k!==VERSAO).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
const guarda=(req,res)=>{ if(res&&res.ok&&res.type==='basic'){ const c=res.clone(); caches.open(VERSAO).then(x=>x.put(req,c)).catch(()=>{}); } return res; };
self.addEventListener('fetch',e=>{ const r=e.request; if(r.method!=='GET') return; const u=new URL(r.url); if(u.origin!==location.origin) return;
  if(r.mode==='navigate'||REDE_PRIMEIRO.test(u.pathname+u.search)){
    e.respondWith(fetch(r).then(res=>guarda(r,res)).catch(()=>caches.match(r,{ignoreSearch:true,cacheName:VERSAO}).then(m=>m||caches.match('index.html',{ignoreSearch:true,cacheName:VERSAO})))); return; }
  /* o resto: usa a cópia guardada na hora e atualiza em segundo plano (o ?v= novo vira entrada nova) */
  e.respondWith(caches.match(r,{cacheName:VERSAO}).then(m=>{ const rede=fetch(r).then(res=>guarda(r,res)); return m||rede.catch(()=>caches.match(r,{ignoreSearch:true,cacheName:VERSAO})); })); });
