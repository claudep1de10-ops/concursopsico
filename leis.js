/* Treino de Lei: piloto com a Lei 10.216/2001. [[ ]] marca as palavras decisivas. */
(function(){
const B=[
{t:'Quem é protegido (arts. 1º e 2º)',
m:['Proteção sem qualquer discriminação','Vale para todo atendimento em saúde mental','Ciência dos direitos é formal'],
q:'Num ambulatório, a equipe avisa só de boca, e só ao paciente, quais são os direitos dele. Está de acordo com a lei?',o:['Sim','Não'],c:1,
s:'Pessoa e familiares ou responsáveis devem ser cientificados formalmente, em atendimentos de qualquer natureza.',
l:['Art. 1o Os direitos e a proteção das pessoas acometidas de transtorno mental, de que trata esta Lei, são assegurados [[sem qualquer forma de discriminação]] quanto à raça, cor, sexo, orientação sexual, religião, opção política, nacionalidade, idade, família, recursos econômicos e ao grau de gravidade ou tempo de evolução de seu transtorno, ou qualquer outra.','Art. 2o Nos atendimentos em saúde mental, [[de qualquer natureza]], a pessoa e [[seus familiares ou responsáveis]] serão [[formalmente]] cientificados dos direitos enumerados no parágrafo único deste artigo.'],
e:'Nos atendimentos em saúde mental em regime de internação, a pessoa e seus familiares serão formalmente cientificados de seus direitos.',er:'“Em regime de internação” restringe. A lei diz “de qualquer natureza”.'},
{t:'Direitos da pessoa (art. 2º, parágrafo único)',
m:['Meios menos invasivos possíveis','Preferência por serviços comunitários','Médico a qualquer tempo na internação involuntária'],
q:'Uma paciente internada contra a vontade pede um médico à noite para saber se precisa mesmo ficar. Ela tem esse direito?',o:['Sim','Só em horário de visita'],c:0,
s:'A presença médica é garantida em qualquer tempo para esclarecer a necessidade da hospitalização involuntária.',
l:['I - ter acesso ao melhor tratamento do sistema de saúde, consentâneo às suas necessidades;','II - ser tratada com humanidade e respeito e no [[interesse exclusivo]] de beneficiar sua saúde, visando alcançar sua recuperação pela inserção na [[família, no trabalho e na comunidade]];','III - ser protegida contra qualquer forma de abuso e exploração;','IV - ter garantia de sigilo nas informações prestadas;','V - ter direito à presença médica, [[em qualquer tempo]], para esclarecer a necessidade ou não de sua hospitalização [[involuntária]];','VI - ter livre acesso aos meios de comunicação disponíveis;','VII - receber o maior número de informações a respeito de sua doença e de seu tratamento;','VIII - ser tratada em ambiente terapêutico pelos meios [[menos invasivos]] possíveis;','IX - ser tratada, [[preferencialmente]], em serviços comunitários de saúde mental.'],
e:'É direito da pessoa ser tratada exclusivamente em serviços comunitários de saúde mental.',er:'O correto é “preferencialmente”.'},
{t:'Internação como último recurso (arts. 3º a 5º)',
m:['Só quando o extra-hospitalar não basta','Finalidade permanente: reinserção social','Proibida instituição asilar'],
q:'Há vaga em hospital psiquiátrico e o CAPS ainda não foi tentado, embora possa atender o caso. Pode indicar internação?',o:['Pode','Não pode'],c:1,
s:'A internação só é indicada quando os recursos fora do hospital forem insuficientes. O Estado é responsável pela política, com participação da sociedade e da família.',
l:['Art. 3o É responsabilidade do [[Estado]] o desenvolvimento da política de saúde mental, a assistência e a promoção de ações de saúde aos portadores de transtornos mentais, com a devida participação da [[sociedade e da família]], a qual será prestada em estabelecimento de saúde mental, assim entendidas as instituições ou unidades que ofereçam assistência em saúde aos portadores de transtornos mentais.','Art. 4o A internação, [[em qualquer de suas modalidades]], só será indicada quando os recursos [[extra-hospitalares]] se mostrarem insuficientes.','§ 1o O tratamento visará, como finalidade permanente, a [[reinserção social]] do paciente em seu meio.','§ 3o É [[vedada]] a internação de pacientes portadores de transtornos mentais em instituições com características asilares, ou seja, aquelas desprovidas dos recursos mencionados no § 2o e que não assegurem aos pacientes os direitos enumerados no parágrafo único do art. 2o.','Art. 5o O paciente há longo tempo hospitalizado ou para o qual se caracterize situação de grave dependência institucional, decorrente de seu quadro clínico ou de ausência de suporte social, será objeto de política específica de [[alta planejada e reabilitação psicossocial assistida]], sob responsabilidade da autoridade sanitária competente e supervisão de instância a ser definida pelo Poder Executivo, assegurada a continuidade do tratamento, quando necessário.'],
e:'O tratamento visará, como finalidade permanente, a remissão dos sintomas do paciente.',er:'A finalidade permanente é a reinserção social.'},
{t:'Tipos e internação voluntária (arts. 6º e 7º)',
m:['Sempre com laudo médico circunstanciado','Voluntária, involuntária, compulsória','Voluntária exige declaração assinada'],
q:'A família pede a internação de um adulto que recusa. Que tipo é?',o:['Voluntária','Involuntária','Compulsória'],c:1,
s:'Sem consentimento e a pedido de terceiro é involuntária. Compulsória é a determinada pela Justiça.',
l:['Art. 6o A internação psiquiátrica somente será realizada mediante [[laudo médico circunstanciado]] que caracterize os seus motivos.','I - internação voluntária: aquela que se dá [[com o consentimento]] do usuário;','II - internação involuntária: aquela que se dá [[sem o consentimento]] do usuário e a pedido de terceiro; e','III - internação compulsória: aquela determinada pela [[Justiça]].','Art. 7o A pessoa que solicita voluntariamente sua internação, ou que a consente, deve assinar, [[no momento da admissão]], uma declaração de que optou por esse regime de tratamento.','Parágrafo único. O término da internação voluntária dar-se-á por [[solicitação escrita do paciente]] ou por [[determinação do médico assistente]].'],
e:'A internação compulsória é aquela que se dá sem o consentimento do usuário e a pedido de terceiro.',er:'Essa é a involuntária. A compulsória é determinada pela Justiça.'},
{t:'Involuntária e compulsória (arts. 8º e 9º)',
m:['Comunicar ao MP Estadual em 72 horas','Também comunicar a alta','Compulsória: juiz competente'],
q:'Numa internação involuntária, o responsável técnico comunicou a entrada ao Ministério Público, mas não a alta. Está certo?',o:['Sim','Não'],c:1,
s:'A comunicação vale para a internação e para a alta.',
l:['Art. 8o A internação voluntária ou involuntária somente será autorizada por [[médico]] devidamente registrado no Conselho Regional de Medicina - CRM do Estado onde se localize o estabelecimento.','§ 1o A internação psiquiátrica involuntária deverá, no prazo de [[setenta e duas horas]], ser comunicada ao [[Ministério Público Estadual]] pelo responsável técnico do estabelecimento no qual tenha ocorrido, devendo esse mesmo procedimento ser adotado quando da respectiva [[alta]].','§ 2o O término da internação involuntária dar-se-á por solicitação escrita do [[familiar, ou responsável legal]], ou quando estabelecido pelo especialista responsável pelo tratamento.','Art. 9o A internação compulsória é determinada, de acordo com a legislação vigente, pelo [[juiz competente]], que levará em conta as condições de segurança do estabelecimento, quanto à salvaguarda do paciente, dos demais internados e funcionários.'],
e:'A internação involuntária deverá ser comunicada ao Ministério Público Estadual no prazo de vinte e quatro horas.',er:'São 72 horas. O prazo de 24 horas é o do art. 10.'},
{t:'Ocorrências e pesquisa (arts. 10 a 13)',
m:['Ocorrências: 24 horas','Avisar família e autoridade sanitária','Pesquisa exige consentimento expresso'],
q:'Um paciente é transferido. Em quanto tempo a família precisa ser avisada, no máximo?',o:['24 horas','48 horas','72 horas'],c:0,
s:'Evasão, transferência, acidente, intercorrência grave e falecimento: até 24 horas.',
l:['Art. 10. Evasão, transferência, acidente, intercorrência clínica grave e falecimento serão comunicados pela direção do estabelecimento de saúde mental aos familiares, ou ao representante legal do paciente, bem como à [[autoridade sanitária]] responsável, no prazo máximo de [[vinte e quatro horas]] da data da ocorrência.','Art. 11. Pesquisas científicas para fins diagnósticos ou terapêuticos não poderão ser realizadas [[sem o consentimento expresso]] do paciente, ou de seu representante legal, e sem a devida comunicação aos conselhos profissionais competentes e ao [[Conselho Nacional de Saúde]].','Art. 12. O Conselho Nacional de Saúde, no âmbito de sua atuação, criará [[comissão nacional]] para acompanhar a implementação desta Lei.','Art. 13. Esta Lei entra em vigor na data de sua publicação.'],
e:'Falecimentos serão comunicados pela direção ao Ministério Público no prazo de vinte e quatro horas.',er:'O art. 10 fala em familiares ou representante legal e autoridade sanitária.'}];
const K='estudo:leis', DIA=864e5;
const ler=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}};
const hoje=()=>{const d=new Date();d.setHours(0,0,0,0);return +d};
let d,i,p,ok;
function janela(){ if(d)return d;
 const s=document.createElement('style');
 s.textContent='#tl{width:min(640px,94vw);max-height:88vh;border:1px solid var(--line);border-radius:24px;padding:20px;background:var(--card);color:var(--txt);overflow:auto}#tl::backdrop{background:rgba(0,0,0,.55)}#tl h2{margin:8px 0;font-size:19px}#tl button{display:block;width:100%;min-height:48px;margin:8px 0;padding:10px 14px;border:1px solid var(--line);border-radius:14px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}#tl .ir{background:#4A35D0;color:#fff;text-align:center;font-weight:700}#tl mark{background:#D4F25A;color:#0E0E0E;border-radius:4px;padding:0 3px}#tl mark.x{background:#8B78F5;color:transparent;cursor:pointer;user-select:none}';
 document.head.appendChild(s); d=document.createElement('dialog'); d.id='tl'; document.body.appendChild(d);
 d.addEventListener('click',clique); return d; }
const bt=(a,t,c)=>'<button type="button" data-a="'+a+'" class="'+(c||'')+'">'+t+'</button>';
const lei=(b,x)=>b.l.map(t=>'<p>'+t.replace(/\[\[(.+?)\]\]/g,'<mark class="'+x+'">$1</mark>')+'</p>').join('');
function tela(h){ janela().innerHTML=bt('sair','Fechar')+h; d.scrollTop=0; if(!d.open)d.showModal(); }
function lista(){ const g=ler(); tela('<h2>Treino de Lei: 10.216/2001</h2><p>Um bloco novo por dia, mais os que voltarem para revisão.</p>'+B.map((b,n)=>{const r=g[n];return bt('b'+n,(n+1)+'. '+b.t+'<br><small>'+(!r?'Novo':r.v<=hoje()?'Revisar hoje':'Volta em '+new Date(r.v).toLocaleDateString('pt-BR'))+'</small>')}).join('')); }
function passo(){ const b=B[i]; let h='<small>'+b.t+' · passo '+(p+1)+' de 5</small>';
 if(p==0)h+='<h2>Guarde estas 3 coisas</h2><ul>'+b.m.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
 if(p==1)h+='<h2>Chute antes de ler</h2><p>'+b.q+'</p>'+b.o.map((o,n)=>bt('q'+n,o)).join('');
 if(p==2)h+='<h2>Na lei</h2><p><b>'+b.s+'</b></p>'+lei(b,'');
 if(p==3)h+='<h2>Complete a lei</h2><p>Pense na palavra e toque na tarja para conferir.</p>'+lei(b,'x');
 if(p==4)h+='<h2>Caça ao erro</h2><p>“'+b.e+'”</p>'+bt('e1','Está certo')+bt('e0','Tem erro');
 if(p!=1&&p!=4)h+=bt('prox','Continuar','ir'); tela(h+'<div id="tlr"></div>'); }
function responde(acertou,msg){ d.querySelectorAll('[data-a^=q],[data-a^=e]').forEach(x=>x.disabled=true); if(!acertou)ok=false;
 d.querySelector('#tlr').innerHTML='<p><b>'+(acertou?'Acertou. ':'Não foi dessa vez. ')+'</b>'+msg+'</p>'+bt(p==4?'fim':'prox','Continuar','ir'); }
function clique(ev){ const m=ev.target.closest('mark.x'); if(m){m.classList.remove('x');return}
 const t=ev.target.closest('[data-a]'); if(!t)return; const a=t.dataset.a, b=B[i];
 if(a=='sair')d.close();
 else if(a=='lista')lista();
 else if(a=='prox'){p++;passo()}
 else if(a[0]=='b'){i=+a.slice(1);p=0;ok=true;passo()}
 else if(a[0]=='q')responde(+a.slice(1)==b.c,b.s);
 else if(a[0]=='e')responde(a=='e0',b.er);
 else if(a=='fim'){ const g=ler(), r=g[i]||{n:0}; const n=ok?r.n+1:0, dias=ok?[1,3,7,14][Math.min(n-1,3)]:1;
  g[i]={n:n,v:hoje()+dias*DIA}; try{localStorage.setItem(K,JSON.stringify(g))}catch(e){}
  tela('<h2>Bloco concluído</h2><p>Ele volta em '+dias+(dias>1?' dias.':' dia.')+'</p>'+bt('lista','Ver os blocos','ir')); } }
window.TreinoLei={abrir:lista};
const antes=Screens.ferramentas.menu;
Screens.ferramentas.menu=function(){ const r=antes.apply(this,arguments); r.body+='<div class="fer-grade" style="margin-top:12px"><button type="button" class="fer" onclick="TreinoLei.abrir()"><span>Treino de Lei</span></button></div>'; return r; };
})();
