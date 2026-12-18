"use strict";
/* =========================================================
   MÓDULO Data — dados fixos (separados da lógica)
   Só entra aqui o que está no guia ou no pedido. Nada inventado.
   ========================================================= */
const Data = {
  /* ícones em SVG inline (traço) */
  icons:{
    eraser:'<path d="M7 20h11"/><path d="M5 14.5l8.5-8.5a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L11 19.5H8z"/><path d="M9 10.5l5 5"/>',
    undo:'<path d="M9 7L4.5 11.5 9 16"/><path d="M5 11.5h8.5a5 5 0 0 1 0 9H11"/>', redo:'<path d="M15 7l4.5 4.5L15 16"/><path d="M19 11.5h-8.5a5 5 0 0 0 0 9H13"/>',
    expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    hoje:'<rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M8 2.5v4M16 2.5v4M3 10h18M9 15l2 2 4-4"/>',
    roteiro:'<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
    edital:'<path d="M3 5.5C5 4.5 8.5 4.5 12 6.5c3.5-2 7-2 9-1V19c-2-1-5.5-1-9 1-3.5-2-7-2-9-1z"/><path d="M12 6.5V20"/>',
    revisar:'<path d="M20 11a8 8 0 0 0-14.5-4.2L3 9.5"/><path d="M3 4.5v5h5"/><path d="M4 13a8 8 0 0 0 14.5 4.2L21 14.5"/><path d="M21 19.5v-5h-5"/>',
    treinar:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5M12 2.5v3.5"/>',
    ferramentas:'<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    biblioteca:'<path d="M4 4v16M9 4v16M14 5l4.5 15M3 20h18"/>',
    notebook:'<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    folder:'<path d="M3.5 7a2 2 0 0 1 2-2H10l2 2.5h6.5a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    notes:'<path d="M6 3.5h9l4 4V20a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 20z"/><path d="M14.5 3.5V8H19M9 13h6M9 16.5h4"/>',
    leaf:'<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/><path d="M5 19c2-4 5-7 9-9"/>',
    target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
    link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    cards:'<rect x="3.5" y="6.5" width="12" height="13" rx="2"/><path d="M8.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 19.5 5v10a1.5 1.5 0 0 1-1.5 1.5h-2.5"/>',
    pencil:'<path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>',
    trend:'<path d="M3.5 17l5-5 4 3 7-8"/><path d="M14.5 7h5v5"/>',
    puzzle:'<path d="M10 4.5a2 2 0 0 1 4 0V7h3.5v3.5H20a2 2 0 0 1 0 4h-2.5V18H14v-2.5a2 2 0 0 0-4 0V18H6.5v-3.5H4a2 2 0 0 1 0-4h2.5V7H10z"/>',
    clipboard:'<rect x="5" y="4.5" width="14" height="16" rx="2.5"/><path d="M9 4.5h6v3H9zM9 12h6M9 16h4"/>',
    refresh:'<path d="M20 11a8 8 0 0 0-14.5-4M4 4v4h4M4 13a8 8 0 0 0 14.5 4M20 20v-4h-4"/>',
    mais:'<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3"/>',
    back:'<path d="M15 5l-7 7 7 7"/>', search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>',
    plus:'<path d="M12 5v14M5 12h14"/>', chev:'<path d="M6 9l6 6 6-6"/>', go:'<path d="M9 5l7 7-7 7"/>',
    pause:'<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    play:'<path d="M8 5l11 7-11 7z"/>', check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    up:'<path d="M12 19V5M6 11l6-6 6 6"/>', down:'<path d="M12 5v14M6 13l6 6 6-6"/>', trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    jogos:'<rect x="3" y="7" width="18" height="11" rx="4"/><path d="M8 10v5M5.5 12.5h5M15.5 11.5h.01M18 13.5h.01"/>',
    warn:'<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.5h.01"/>', ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
  },
  /* sete abas e suas sub-abas (seção 13.1 do pedido) */
  tabs:[
    {id:'hoje',label:'Hoje',subs:[['plano','Plano'],['revisoes','Revisões'],['ritmo','Ritmo'],['prazos','Prazos']],
      help:['Aqui você vê o que estudar hoje, por quanto tempo e em que ordem.','Marque cada bloco ao terminar; o tempo soma sozinho.','Primeiro passo: toque em “Iniciar” no primeiro bloco.']},
    {id:'roteiro',label:'Roteiro',subs:[['semanas','Semanas'],['ajustes','Ajustes'],['fechamento','Fechamento']],
      help:['O roteiro mostra as 10 semanas, com datas e entrega de cada uma.','Se perder um dia, use “Perdi um dia”: o dia fica pendente e o resto do plano não muda.','Primeiro passo: abra a semana atual e marque o dia.']},
    {id:'edital',label:'Edital',subs:[['esp','Específicos'],['pol','Política de Saúde'],['por','Português'],['lacunas','Lacunas']],
      help:['Aqui ficam todos os assuntos do edital, por eixo, com a sua nota de domínio.','A sub-aba Lacunas mostra, em cores, onde você está mais fraca.','Primeiro passo: abra um assunto e toque em “Marcar estudado hoje”.']},
    {id:'revisar',label:'Revisar',subs:[['fila','Fila de revisão'],['cards','Flashcards'],['erros','Erros']],
      help:['Aqui você revisa na hora certa e guarda seus erros.','Responda “Errei”, “Com dúvida” ou “Acertei”: cada resposta define quando o item volta.','Primeiro passo: registre o primeiro erro em “Erros”.']},
    {id:'treinar',label:'Treinar',subs:[['questoes','Questões'],['treino','Treino'],['simulado','Simulado'],['resultados','Resultados']],
      help:['Aqui você treina com questões suas e faz simulados cronometrados.','Sem questões suas, o simulado vira uma folha de respostas com cronômetro.','Primeiro passo: escolha um simulado e toque em “Iniciar”.']},
    {id:'ferramentas',label:'Ferramentas',subs:[['menu','Início'],['fichas','Modelo de ficha'],['quadros','Quadros'],['normas','Normas'],['cron','Cronômetros'],['notas','Anotações'],['checks','Checklists'],['diario','Diário de estudo']],
      help:['Modelo de ficha, quadros, normas, cronômetros, anotações, checklists e diário de estudo ficam aqui.','Tudo é salvo sozinho enquanto você escreve.','Primeiro passo: abra “Checklists” e veja a Preparação do dia 1.']},
    {id:'biblioteca',label:'Biblioteca',subs:[['fontes','Fontes'],['livros','Livros'],['prova','Prova e prazos']],
      help:['Links, livros e regras da prova ficam aqui. O backup fica no Perfil (toque no avatar).','Todo link mostra se está “confirmado” ou “não testado”.','Primeiro passo: confira a Retificação nº 05 e toque em “Marcar Retificação nº 05 como conferida”.']},
    {id:'jogos',label:'Jogos',subs:[['inicio','Jogar'],['trilha','Trilha'],['placar','Placar']],
      help:['Jogos curtos para fixar o conteúdo do edital e do guia.','Recuperar erros vale mais XP; estudar ou jogar em dias seguidos aumenta a sequência.','Primeiro passo: abra a Trilha e comece pela fase 1.']}
  ],
  eixos:{
    esp:{nome:'Conhecimentos Específicos',curto:'Específicos',q:25,meta:18,cls:'esp',assuntos:[
      ['esp-abordagens','Abordagens e teorias psicológicas','Alta'],['esp-psicopatologia','Psicopatologia e nosologia','Alta'],
      ['esp-psicodiagnostico','Psicodiagnóstico e avaliação','Alta'],['esp-saude-mental','Saúde mental, Reforma Psiquiátrica e rede','Alta'],
      ['esp-desenvolvimento','Desenvolvimento humano','Alta'],['esp-etica','Ética profissional','Alta'],
      ['esp-psicoterapia','Psicoterapia individual, em grupo e ludoterapia','Média'],['esp-geral','Psicologia geral, experimental e pesquisa','Média'],
      ['esp-equipe','Equipe multiprofissional e família','Média'],['esp-eca','ECA e Estatuto da Pessoa Idosa','Média']]},
    pol:{nome:'Política de Saúde',curto:'Política de Saúde',q:10,meta:7,cls:'pol',assuntos:[
      ['pol-reforma','Reforma Sanitária, conceito ampliado de saúde e SUS','Alta'],['pol-marcos','Marcos legais do SUS','Alta'],
      ['pol-aps','Atenção Primária','Alta'],['pol-redes','Redes de Atenção, linhas de cuidado e regulação','Alta'],
      ['pol-vigilancia','Vigilância e epidemiologia','Média'],['pol-promocao','Promoção da saúde e equidade','Média'],
      ['pol-digital','Saúde digital, qualidade e relação público-privada','Média'],['pol-bioetica','Ética, bioética e justiça distributiva','Média']]},
    por:{nome:'Língua Portuguesa',curto:'Português',q:15,meta:10,cls:'por',assuntos:[
      ['por-interpretacao','Interpretação de textos','Alta'],['por-concordancia','Concordância, regência, colocação pronominal e crase','Alta'],
      ['por-pontuacao','Pontuação e classes de palavras','Média'],['por-semantica','Semântica e vocabulário','Média']]}
  },
  /* seção 4 do guia: datas das semanas e feriados */
  semanas:[['14 a 19/12',''],['21 a 26/12','Natal: sex 25'],['28/12 a 02/01','Ano Novo: sex 01'],['04 a 09/01',''],['11 a 16/01',''],
    ['18 a 23/01',''],['25 a 30/01','1º mini-simulado: sáb 30/01'],['01 a 06/02','2º mini-simulado: sáb 06/02'],
    ['08 a 13/02','Carnaval: 08 e 09 · 3º mini-simulado: sáb 13/02'],['15 a 20/02','Simulados completos: seg 15 e qui 18']],
  dias:['Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],
  /* seção 3 do guia: blocos do dia (240 min) */
  blocos:[["Estudo de fonte",110,"Leitura de livro, artigo, norma ou aula selecionada, sempre da disciplina do dia."],["Síntese e recuperação",30,"Ficha própria e explicação sem consultar o material."],["Questões",45,"Questões de provas anteriores da disciplina do dia; registrar a origem de cada uma."],["Correção",25,"Analisar o raciocínio, inclusive nas questões acertadas por acaso."],["Revisão",30,"Revisão espaçada de tópicos anteriores (qualquer disciplina) e caderno de erros."]],
  /* seção 2 do guia: seis etapas */
  etapas:[['Localizar','Abrir a fonte indicada e confirmar autoria, instituição, edição e pertinência.','Você sabe dizer de onde veio a informação.'],
    ['Estudar','Ler o trecho ou assistir à aula selecionada, sem tentar copiar tudo.','Você explica as ideias centrais sem reproduzir frases.'],
    ['Sintetizar','Registrar definições, distinções, autores, normas e dúvidas.','Uma ficha curta, feita por você.'],
    ['Recuperar','Fechar o material e responder perguntas de memória.','Você reconstrói o conteúdo sem consulta.'],
    ['Aplicar','Resolver questões e justificar cada alternativa.','Você explica por que a correta está certa e as demais, erradas.'],
    ['Revisar','Retomar erros e conteúdos esquecidos em intervalos planejados.','O desempenho melhora em nova tentativa.']],
  /* seção 9 do guia: quatro níveis de domínio */
  niveis:[['Recordar','Explique o assunto sem olhar.'],['Diferenciar','Compare com um conceito semelhante.'],['Aplicar','Resolva um caso ou questão nova.'],['Transferir','Responda a um enunciado formulado de outro modo.']],
  escala:['0 = não consigo','1 = consigo com consulta','2 = consigo sem consulta, mas com hesitação','3 = consigo explicar e aplicar'],
  /* seção 11 do guia: tipos de erro */
  erros:[['Não sabia o conteúdo','Lacuna de conhecimento.','Voltar à fonte e reconstruir a síntese.'],
    ['Confundi conceitos','Conhecimento próximo, mas sem distinção firme.','Criar quadro comparativo e questão própria.'],
    ['Interpretei mal o enunciado','Leitura apressada ou falha de inferência.','Marcar comando, restrições e palavras absolutas.'],
    ['Errei por desatenção','Falha de procedimento ou foco.','Criar rotina de leitura e conferência.'],
    ['Acertei por chute','Resultado correto sem domínio demonstrado.','Registrar como erro para fins de revisão.']],
  /* seção 4 do guia: regras de ajuste */
  ajustes:[['Perdeu um dia?','Não comprima. Corte a trilha daquele dia e registre o que ficou como “pendente” na ficha do assunto.'],
    ['Semanas com feriado','Semanas 2, 3 e 9 têm feriado ou recesso. Planeje menos páginas por sessão e proteja os blocos de questões e de revisão.'],
    ['Um eixo não fechou na semana?','O excedente entra nas revisões diárias. Só reabra a fonte se o simulado mostrar lacuna.'],
    ['Dez semanas são pouco tempo','Dez semanas são pouco tempo para todo o programa de Específicos. Por isso o diagnóstico do dia 1 serve para reduzir leitura nos eixos que você já domina. O nível “intermediário” é autodeclarado.'],
    ['Fim da semana 10','No fim da semana 10 não se estuda conteúdo novo. A véspera é só para revisão leve, documento, caneta e descanso.']],
  /* seção 16 do guia: controle semanal */
  fechamento:['Quais assuntos estudei efetivamente?','Quais fontes consultei e quais trechos?','Quantas horas estudei (meta: 24 h)?','Quantas questões resolvi? Quantas acertei?',
    'Quais foram os três erros mais importantes?','O que consigo explicar sem consulta?','Qual assunto precisa de nova fonte ou esclarecimento?','O que ficou pendente (dias perdidos)?','O que vou priorizar na próxima semana?'],
  /* seção 1 do guia: prazos oficiais (Anexo IV) */
  prazos:[['insc','Inscrições pela internet','16/11/2026 (10h) a 04/01/2027 (23h59) · taxa de R$ 115,00',[2027,1,4]],
    ['boleto','Boleto','Gerar até 04/01/2027 (23h59) · vence em 05/01/2027; sem pagamento, a inscrição é cancelada',[2027,1,5]],
    ['cond','Condição especial de prova e nome social','Até 04/01/2027',[2027,1,4]],
    ['prova','Prova objetiva','21/02/2027, à tarde · horário, local e sala saem no Edital de Convocação',[2027,2,21]],
    ['gab','Gabarito preliminar','24/02/2027',[2027,2,24]],
    ['rec','Recurso contra o gabarito','25 e 26/02/2027',[2027,2,26]]],
  /* seção 6.D do guia: normas (a PNAB e a PNVS aparecem juntas no guia; aqui em linhas separadas) */
  normas:[
    ["Constituição Federal, arts. 196 a 200",'pol',"Saúde como direito de todos e dever do Estado; base constitucional do SUS. (Base do eixo; não é citada com número no edital.)"],
    ["Lei 8.080/1990",'pol',"Lei Orgânica da Saúde: condições para promoção, proteção e recuperação da saúde, organização e funcionamento dos serviços."],
    ["Lei 8.142/1990",'pol',"Participação da comunidade na gestão do SUS (conselhos e conferências) e transferências de recursos financeiros entre os entes."],
    ["Decreto 7.508/2011",'pol',"Regulamenta a Lei 8.080: organização do SUS, planejamento, assistência à saúde e articulação interfederativa (regiões de saúde)."],
    ["Portaria de Consolidação GM/MS 3/2017",'pol',"Consolida as normas sobre as redes do SUS (Redes de Atenção à Saúde)."],
    ["PNAB (Política Nacional de Atenção Básica)",'pol',"Citadas pelo nome, sem número, no edital. Estude a versão vigente de cada uma.",'No guia, esta norma aparece na mesma linha da outra: “PNAB e Política Nacional de Vigilância em Saúde”.'],
    ["PNVS (Política Nacional de Vigilância em Saúde)",'pol',"Citadas pelo nome, sem número, no edital. Estude a versão vigente de cada uma.",'No guia, esta norma aparece na mesma linha da outra: “PNAB e Política Nacional de Vigilância em Saúde”.'],
    ["Lei 10.216/2001",'esp',"Direitos das pessoas com transtornos mentais e redirecionamento do modelo assistencial em saúde mental."],
    ["Portaria 336/2002",'esp',"Define e regulamenta os Centros de Atenção Psicossocial (CAPS) e suas modalidades. Confira o texto vigente."],
    ["Portaria 3.088/2011",'esp',"Institui a Rede de Atenção Psicossocial (RAPS). Confira o texto consolidado."],
    ["Lei 14.831/2024",'esp',"Institui o Certificado Empresa Promotora da Saúde Mental. O edital a inclui na Política Nacional de Saúde Mental. Leia o texto no Planalto."],
    ["Lei 10.741/2003",'esp',"Estatuto da Pessoa Idosa."],
    ["Lei 8.069/1990",'esp',"Estatuto da Criança e do Adolescente (ECA)."],
    ["Resolução CFP 010/2005",'esp',"Código de Ética Profissional do Psicólogo. É a norma que o edital cita; confira no CFP se há substituição e, se houver, registre a novidade sem abandonar a norma citada."]],
  /* seção 7 do guia: campos do quadro comparativo */
  campos:[['Concepção de sujeito','Como essa teoria compreende a pessoa e seu desenvolvimento?'],['Objeto de estudo','Que fenômenos procura explicar?'],
    ['Concepção de sofrimento','Como compreende o conflito, o sintoma ou a dificuldade?'],['Processo de mudança','O que favorece desenvolvimento, aprendizagem ou mudança clínica?'],
    ['Papel do profissional','Qual é a posição do psicólogo ou pesquisador?'],['Conceitos-chave','Quais 3 a 6 conceitos são indispensáveis?'],
    ['Limites e críticas','Quais limites, debates ou críticas aparecem na literatura?']],
  modelos:['As 9 abordagens','Piaget × Vygotsky × Wallon','Spitz e Gesell'],
  /* seção 10 do guia: campos da ficha */
  ficha:['Assunto do edital','Fonte principal (autor, título, edição, capítulo/páginas)','Fonte complementar','Conceitos que preciso dominar','Autores / normas associados',
    'O que consigo explicar sem consulta?','O que ainda confundo?','Questões resolvidas / acertos','Erros e motivo do erro'],
  /* seções 5 e 13 do guia + preparação do dia 1 (pedido) */
  checks:{
    prep:['Conferir a Retificação nº 05 na página oficial e comparar com o Anexo II, o Anexo IV e o capítulo 6.','Testar os links da Biblioteca.','Imprimir ou assinalar o guia.'],
    fonte:['Consigo identificar autor, instituição ou editora?','A fonte é primária, acadêmica ou apenas um resumo comercial?','A edição ou a norma está atualizada?',
      'O conteúdo responde diretamente a um item do edital?','Há divergência entre fontes? Se sim, registrei a divergência em vez de escolher arbitrariamente?','A questão que estou usando é oficial ou autoral? Registrei essa condição?'],
    prova:['Conferi data, horário, local e sala no Edital de Convocação (site da Prefeitura e da VUNESP).',
      'Levo documento de identificação em uma das formas aceitas (item 7.3), inclusive carteira de conselho de classe, ou o documento digital no aplicativo oficial, com bateria carregada.',
      'Levo caneta esferográfica de tinta preta. A folha de respostas deve ser preenchida com tinta preta; outra cor pode causar problema na leitura.',
      'Chego antes do fechamento dos portões. Não há entrada após o fechamento nem segunda chamada, seja qual for o motivo.',
      'Sei que celulares e equipamentos eletrônicos de comunicação são proibidos na prova e que sair da sala antes de 2 horas não é permitido.',
      'Irei sem acompanhante: acompanhantes, inclusive crianças, não podem permanecer no local.','Na véspera: nada de conteúdo novo, só revisão leve, e sono.']
  },
  /* seção 12 do pedido: calendário dos simulados */
  simulados:[['Seg 14/12','Diagnóstico (25 questões)'],['Sáb 30/01','Mini-simulado'],['Sáb 06/02','Mini-simulado'],['Sáb 13/02','Mini-simulado'],['Seg 15/02','Simulado completo'],['Qui 18/02','Simulado completo']],
  modos:[['mini','Mini','25 questões em 90 min','10 Específicos · 8 Português · 7 Política de Saúde'],['diag','Diagnóstico','25 questões','10 Específicos · 10 Português · 5 Política de Saúde'],['comp','Completo','50 questões em 3 h','25 Específicos · 15 Português · 10 Política de Saúde']],
  tourPassos:[['ferramentas','Barra de abas','As 8 abas ficam sempre embaixo (no iPad deitado, à esquerda). A aba aberta fica destacada.'],
    ['folder','Sub-abas','No topo de cada aba há sub-abas. A sublinhada é a que está aberta.'],
    ['target','Botão principal','Cada tela tem no máximo um botão escuro e arredondado. É a ação mais comum ali.'],
    ['pencil','Onde registrar','Erros, notas e questões novas são criados pelo botão principal da tela, marcado com “+”.'],
    ['copy','Backup','Em Perfil › Dados e backup você copia seus dados. Copie uma vez por semana.']],
  frasesVazio:{}
};

/* =========================================================
   DADOS DO GUIA · bloco 1 — a prova em números (seção 1) e capa
   Texto copiado do guia, sem resumir.
   ========================================================= */
Data.prova={
  capa:{"titulo": "GUIA DE ESTUDO AUTÔNOMO", "cargo": "Concurso Público — Psicólogo", "linha": "Prefeitura de Jandira/SP  |  Concurso Público nº 1/2026  |  VUNESP — código PJAN2601", "versao": "Versão revisada e conferida com o Edital de Abertura em 13/12/2026. Prova: 21/02/2027. Fontes gratuitas por eixo ampliadas em 13/12/2026.", "intro": "Um roteiro para localizar fontes, priorizar conteúdos, montar a rotina e verificar a própria aprendizagem. Não é apostila nem aula pronta: indica o que estudar, onde procurar, o que extrair de cada leitura e como testar se o conteúdo foi aprendido."},
  partida:[
  ["Disponibilidade", "4 horas por dia, 6 dias por semana (24 h/semana), com 1 dia de descanso"],
  ["Nível declarado", "Intermediário (a ser confirmado no simulado diagnóstico do dia 1)"],
  ["Prazo", "10 semanas: de 14/12/2026 (segunda) a 20/02/2027 (sábado). Prova no domingo, 21/02/2027, à tarde"],
  ["Prova", "50 questões objetivas: 25 Conhecimentos Específicos, 15 Língua Portuguesa e 10 Política de Saúde"],
  ["Foco do guia", "Autonomia para selecionar fontes, identificar prioridades e avaliar a própria aprendizagem"]],
  aviso:["IMPORTANTE — controle de versão (faça isto primeiro)", "Este guia foi conferido contra o Edital de Abertura (73 páginas). A página da Prefeitura lista uma publicação chamada “Retificação nº 05”, de 09/12/2026, cujo conteúdo não foi conferido aqui.", "Primeira tarefa (dia 1): abra a publicação mais recente na página oficial e compare com o Anexo II (conteúdo programático), o Anexo IV (cronograma) e o capítulo 6 (provas). Se algo mudou, atualize este guia antes de seguir o plano. Este documento não substitui o edital."],
  numeros:[
  ["Cargo e vagas", "Psicólogo: 25 vagas (24 de ampla concorrência e 1 para pessoa com deficiência). Exige curso superior em Psicologia e registro no CRP. Jornada de 30 h semanais.", "Cap. 1, item 1.2"],
  ["Etapas", "Somente prova objetiva, de caráter eliminatório e classificatório. O cargo não tem prova prática.", "Cap. 6"],
  ["Questões", "50 questões: 25 de Conhecimentos Específicos, 15 de Língua Portuguesa e 10 de Política de Saúde.", "Cap. 6"],
  ["Alternativas", "5 alternativas por questão, apenas 1 correta.", "6.1.1.1"],
  ["Duração", "3 horas. Só se pode sair da sala depois de 2 horas. Média de 3 min 36 s por questão.", "6.1.1.3 e 6.1.1.3.1"],
  ["Cálculo da nota", "Escala de 0 a 100: NP = acertos × 100 ÷ 50. Cada questão vale 2 pontos.", "8.1.1 e 8.1.2"],
  ["Nota mínima", "50 pontos = 25 acertos, na prova como um todo. O edital não fixa nota mínima por disciplina. Ausentes e não habilitados são eliminados.", "8.1.3 e 8.1.4"],
  ["Nota final", "É a própria nota da prova objetiva. A classificação é por ordem decrescente de pontos.", "Cap. 9"],
  ["Desempate", "Sucessivamente: (1) idade igual ou superior a 60 anos; (2) mais acertos em Conhecimentos Específicos; (3) mais acertos em Língua Portuguesa; (4) mais acertos em Política de Saúde; (5) ter exercido a função de jurado (Lei 11.689/2008); (6) maior idade entre os candidatos com menos de 60 anos. Persistindo o empate, pode haver sorteio.", "10.1.3 e 10.2"]],
  calendario:[
  ["16/11/2026 (10h) a 04/01/2027 (23h59)", "Inscrições pela internet, em www.vunesp.com.br. Taxa para cargos de nível superior: R$ 115,00. O boleto deve ser gerado até as 23h59 de 04/01/2027."],
  ["05/01/2027", "Vencimento do boleto. Sem pagamento, a inscrição é cancelada."],
  ["16/11/2026 a 04/01/2027", "Prazo para pedir condição especial de prova, uso do nome social e outros pedidos que dependem da inscrição."],
  ["21/02/2027 (tarde)", "Prova objetiva. Horário, local e sala saem no Edital de Convocação (site da Prefeitura e da VUNESP)."],
  ["24/02/2027", "Divulgação do gabarito preliminar."],
  ["25 e 26/02/2027", "Prazo de recurso contra o gabarito."]],
  distribuicao:{cab:["ÁREA", "QUESTÕES", "PONTOS", "DECISÃO DE ESTUDO"],linhas:[
    ["Conhecimentos Específicos", "25", "50 (50%)", "Maior bloco de estudo. É também o primeiro critério técnico de desempate."],
    ["Língua Portuguesa", "15", "30 (30%)", "Estudo contínuo, desde a primeira semana. É a área em que a prática diária mais rende."],
    ["Política de Saúde", "10", "20 (20%)", "Estudo sistemático de legislação e organização do SUS, também desde a primeira semana."]],
    nota:"O edital não atribui pesos diferentes: as porcentagens acima são apenas a proporção de questões. A prioridade de tempo deve considerar também o seu desempenho real nos simulados. Peso alto não significa ignorar uma disciplina em que você esteja errando muito."},
  metas:{cab:["ÁREA", "QUESTÕES", "MÍNIMO PARA HABILITAR", "META DE SEGURANÇA (sugestão do guia)"],linhas:[
    ["Conhecimentos Específicos", "25", "—", "18 acertos"],
    ["Língua Portuguesa", "15", "—", "10 acertos"],
    ["Política de Saúde", "10", "—", "7 acertos"],
    ["Total", "50", "25 acertos (50 pontos)", "35 acertos (70 pontos)"]],
    nota:"O mínimo de 25 acertos vem do edital. A meta de segurança é só uma sugestão para dar margem de erro; ajuste-a depois do simulado diagnóstico e conforme a concorrência. A nota de corte real depende dos demais candidatos e só se conhece depois da prova."}
};

/* =========================================================
   DADOS DO GUIA · bloco 2 — rotina de quatro horas (seções 2 e 3)
   ========================================================= */
Data.rotina={
  etapasIntro:"A fonte indicada deve ser consultada diretamente. Os resumos, fichas e exemplos devem ser seus: é o ato de produzi-los que fixa o conteúdo. Cada assunto passa por seis etapas.",
  blocosCab:["BLOCO", "TEMPO", "TAREFA"],
  blocosNota:"Faça pausas curtas entre os blocos. Se um texto acadêmico for denso, reduza a quantidade de páginas e preserve o tempo de recuperação e de questões. Não compense dificuldade aumentando a leitura passiva.",
  diasCab:["DIA", "DISCIPLINA", "OBSERVAÇÃO"],
  dias:[
  ["Segunda", "Conhecimentos Específicos", "Tema da semana (ver o Roteiro)."],
  ["Terça", "Língua Portuguesa", "Estudo de fonte e questões 100% de Português."],
  ["Quarta", "Conhecimentos Específicos", "Continuação do tema da semana."],
  ["Quinta", "Política de Saúde", "Estudo de fonte e questões 100% de Política de Saúde."],
  ["Sexta", "Conhecimentos Específicos", "Fechamento do tema: quadro comparativo ou mapa da semana."],
  ["Sábado", "Português e Política de Saúde", "Estudo de fonte dividido em 55 min de cada. Questões e revisão semanal ampliada. A partir da semana 7, o sábado vira dia de mini-simulado (ver abaixo)."],
  ["Domingo", "Descanso", "Sem estudo novo."]],
  mini:"Mini-simulado de sábado (semanas 7, 8 e 9): 25 questões (10 Específicos, 8 Português, 7 Política de Saúde) em 90 min, no lugar dos blocos de estudo de fonte e de questões. Corrija em 65 min. Os blocos de síntese e de revisão continuam como de costume.",
  divisao:"Divisão de tempo resultante: Específicos 3 dias por semana (cerca de 50%), Português 1,5 dia e Política de Saúde 1,5 dia (1 dia cada nas semanas 7 a 9, por causa do mini-simulado). Português e Política de Saúde nunca ficam para o fim: têm trilha própria desde a semana 1."
};

/* =========================================================
   DADOS DO GUIA · bloco 3 — roteiro de dez semanas (seção 4)
   Cada célula da tabela do guia é uma lista de parágrafos.
   ========================================================= */
Data.roteiro={
  cab:["SEMANA", "ESPECÍFICOS (seg, qua, sex)", "POLÍTICA DE SAÚDE (qui + sáb)", "PORTUGUÊS (ter + sáb)", "ENTREGA"],
  intro:"Seis dias de estudo por semana (segunda a sábado) e domingo de descanso. As trilhas de Política de Saúde e de Português correm em paralelo ao tema de Específicos. O roteiro é uma sequência de trabalho, não uma garantia de que todos os temas caibam no mesmo número de horas. Nas semanas 7 a 9 o sábado é de mini-simulado, então Português e Política de Saúde ficam só com terça e quinta. Na semana 1, a segunda-feira é do diagnóstico e Específicos tem só dois dias.",
  semanas:[
  {n:1,datas:"14 a 19/12",feriado:"",
    esp:["Seg 14/12: simulado diagnóstico, conferência da inscrição e da Retificação nº 05.", "Psicologia geral, experimental e pesquisa (metodologia, ética, estatística)."],
    pol:["Reforma Sanitária, conceito ampliado de saúde, direito à saúde e criação do SUS."],
    por:["Método de interpretação de texto. Semântica: sinônimos, antônimos, sentido próprio e figurado."],
    entrega:["Mapa de lacunas do diagnóstico. Quadro de métodos de pesquisa."]},
  {n:2,datas:"21 a 26/12",feriado:"(Natal: sex 25)",
    esp:["Desenvolvimento: Spitz, Piaget, Vygotsky, Wallon e Escala de Gesell."],
    pol:["Lei 8.080/1990: princípios, diretrizes, competências e organização."],
    por:["Interpretação: inferência, pressupostos, implícitos, finalidade e efeitos de sentido."],
    entrega:["Quadro comparativo dos autores."]},
  {n:3,datas:"28/12 a 02/01",feriado:"(Ano Novo: sex 01)",
    esp:["Abordagens I: centrada no cliente, psicanalítica, cognitivo-comportamental e existencialista."],
    pol:["Lei 8.142/1990 (participação social) e Decreto 7.508/2011 (regiões de saúde, articulação interfederativa)."],
    por:["Pontuação."],
    entrega:["Matriz comparativa de 4 abordagens."]},
  {n:4,datas:"04 a 09/01",feriado:"",
    esp:["Abordagens II: analítica, gestáltica, psicodramática, corporal e psicossomática."],
    pol:["Atenção Primária: PNAB, Estratégia Saúde da Família e equipes multiprofissionais (eMulti)."],
    por:["Classes de palavras I: substantivo, adjetivo, numeral, artigo e pronome."],
    entrega:["Matriz com as 9 abordagens, nos mesmos campos."]},
  {n:5,datas:"11 a 16/01",feriado:"",
    esp:["Psicoterapia individual e de grupo, ludoterapia e atendimento familiar."],
    pol:["Redes de Atenção: Portaria de Consolidação 3/2017, linhas de cuidado e regulação."],
    por:["Classes de palavras II: verbo, advérbio, preposição e conjunção (emprego e sentido)."],
    entrega:["Quadro de modalidades: indicação, enquadre, limites."]},
  {n:6,datas:"18 a 23/01",feriado:"",
    esp:["Psicodiagnóstico, entrevistas, observação lúdica, bateria psicométrica (projetivos, psicomotores, nível intelectual), conduta e encaminhamento."],
    pol:["Vigilância em saúde e emergências sanitárias (PNVS). Epidemiologia e indicadores."],
    por:["Concordância verbal e nominal."],
    entrega:["Mapa do processo de avaliação. Consulta ao SATEPSI."]},
  {n:7,datas:"25 a 30/01",feriado:"",
    esp:["Psicopatologia, nosologia, tratamentos biológicos e psicológicos. Equipe multiprofissional e equipe psiquiátrica (papéis e responsabilidades)."],
    pol:["Promoção da saúde, intersetorialidade, equidade e populações específicas."],
    por:["Regência verbal e nominal."],
    entrega:["Glossário e quadro de diferenciação. 1º mini-simulado (sáb 30/01)."]},
  {n:8,datas:"01 a 06/02",feriado:"",
    esp:["Reforma Psiquiátrica e legislação de saúde mental (Lei 10.216, Portarias 336 e 3.088, Lei 14.831). Oficinas, centros de convivência, programas comunitários e assistência domiciliar."],
    pol:["Saúde digital e telessaúde. Qualidade, segurança do paciente, humanização. Relação público-privada."],
    por:["Colocação pronominal e crase."],
    entrega:["Linha do tempo e mapa dos serviços. 2º mini-simulado (sáb 06/02)."]},
  {n:9,datas:"08 a 13/02",feriado:"(Carnaval: 08 e 09)",
    esp:["Ética profissional (Res. CFP 010/2005), sigilo e documentos. ECA e Estatuto da Pessoa Idosa. Refazer os eixos de pior desempenho."],
    pol:["Ética, bioética e justiça distributiva. Revisão do mapa normativo."],
    por:["Revisão gramatical integrada, com textos da VUNESP."],
    entrega:["Mapa normativo. 3º mini-simulado (sáb 13/02)."]},
  {n:10,datas:"15 a 20/02",feriado:"",
    esp:["Fechamento. Seg 15 e qui 18: simulados completos de 50 questões em 3 h, com correção no dia seguinte. Demais dias: revisão dos pontos fracos."],
    pol:["Revisão integrada dos erros de Política de Saúde."],
    por:["Revisão integrada dos erros de Português."],
    entrega:["Plano de véspera. Sáb 20/02: revisão leve (máx. 2 h) e descanso."]}],
  ajustes:["Perdeu um dia? Não comprima. Corte a trilha daquele dia e registre o que ficou como “pendente” na ficha do assunto.", "Semanas 2, 3 e 9 têm feriado ou recesso. Planeje menos páginas por sessão e proteja os blocos de questões e de revisão.", "Um eixo não fechou na semana? O excedente entra nas revisões diárias. Só reabra a fonte se o simulado mostrar lacuna.", "Dez semanas são pouco tempo para todo o programa de Específicos. Por isso o diagnóstico do dia 1 serve para reduzir leitura nos eixos que você já domina. O nível “intermediário” é autodeclarado.", "No fim da semana 10 não se estuda conteúdo novo. A véspera é só para revisão leve, documento, caneta e descanso."]
};
/* Datas que o plano precisa conhecer (todas citadas no guia, seção 4, e no pedido). Formato AAAA-MM-DD. */
Data.datas={
  inicio:'2026-12-14', fim:'2027-02-20', prova:'2027-02-21',
  feriados:[['2026-12-25','Natal'],['2027-01-01','Ano Novo'],['2027-02-08','Carnaval'],['2027-02-09','Carnaval']],
  diagnostico:'2026-12-14',
  mini:['2027-01-30','2027-02-06','2027-02-13'],
  completos:['2027-02-15','2027-02-18'],
  revisaoLeve:'2027-02-20'
};

/* =========================================================
   DADOS DO GUIA · bloco 4 — Conhecimentos Específicos (seção 6.A) · 25 questões
   edital = texto do edital entre aspas, como no guia; complemento = o que o guia acrescenta.
   ========================================================= */
/* ETAPA 5: semana(s) do roteiro em que cada assunto é estudado, lidas na tabela da seção 4 do guia.
   Serve só para a regra do D+30 (conteúdos das semanas 1 a 5). Vale a ÚLTIMA semana da lista. */
Data.semAssunto={
  'esp-geral':[1],'esp-desenvolvimento':[2],'esp-abordagens':[3,4],'esp-psicoterapia':[5],'esp-psicodiagnostico':[6],
  'esp-psicopatologia':[7],'esp-equipe':[5,7],'esp-saude-mental':[8],'esp-etica':[9],'esp-eca':[9],
  'pol-reforma':[1],'pol-marcos':[2,3],'pol-aps':[4],'pol-redes':[5],'pol-vigilancia':[6],'pol-promocao':[7],'pol-digital':[8],'pol-bioetica':[9],
  'por-interpretacao':[1,2],'por-semantica':[1],'por-pontuacao':[3,4,5],'por-concordancia':[6,7,8]
};
Data.conteudo={};
Data.conteudo["esp-abordagens"]={edital:["“Teorias da Personalidade e Teoria Psicoterápica: abordagem centrada no cliente, corporal, psicanalítica, cognitivo-comportamental, existencialista, analítica, gestáltica, psicodramática e psicossomática.”"],complemento:"",
  fontes:"Livros de teorias da personalidade e de abordagens clínicas; textos originais ou introdutórios de Rogers, Freud, Beck, Jung, Perls, Moreno, Reich e autores das demais abordagens (ver “Como estudar sem comprar”).",
  fazer:"Para cada abordagem: concepção de sujeito, sofrimento, mudança, relação terapêutica, papel do profissional e técnicas. Comparar sem reduzir uma teoria à caricatura."};
Data.conteudo["esp-psicopatologia"]={edital:["“Noções de Psicopatologia. Noções de nosologia psiquiátrica. Transtornos psiquiátricos e suas manifestações sintomáticas. Modalidades de tratamentos biológicos e psicológicos atuais: indicações, limitações, antagonismos, sinergismos.”"],complemento:"sinal, sintoma e síndrome; diagnóstico diferencial.",
  fontes:"Dalgalarrondo, Psicopatologia e semiologia dos transtornos mentais; manual de classificação (CID e DSM) e livro de psiquiatria para tratamentos e psicofarmacologia básica.",
  fazer:"Distinguir sinal, sintoma e síndrome; reconhecer quadros e diagnósticos diferenciais; explicar indicações e limites de tratamentos biológicos e psicológicos; reconhecer os limites de atuação do psicólogo."};
Data.conteudo["esp-psicodiagnostico"]={edital:["“Psicodiagnóstico. Entrevistas. Bateria psicométrica (testes projetivos, psicomotores e de nível intelectual). Observação lúdica. Conduta e encaminhamento.”"],complemento:"avaliação psicológica, integração de dados, devolutiva.",
  fontes:"Resolução CFP 31/2022 e SATEPSI; documentos técnicos do CFP; livros de psicodiagnóstico e de avaliação psicológica.",
  fazer:"Diferenciar avaliação psicológica de aplicação isolada de teste; identificar fontes fundamentais e complementares; compreender validade, precisão, uso profissional e devolutiva."};
Data.conteudo["esp-saude-mental"]={edital:["“Psicologia nas diversas modalidades de atendimento. Oficina abrigada, centros de convivência, programas comunitários e assistência domiciliar: métodos, objetivos, indicações e limitações. Reforma Psiquiátrica. Legislação em saúde mental. Política Nacional de Saúde Mental (Lei 10.216/2001, Portaria 336/2002, Portaria 3.088/2011, Lei 14.831/2024).”"],complemento:"",
  fontes:"Textos legais no Planalto e no Ministério da Saúde; Amarante, Saúde mental e atenção psicossocial; materiais históricos e técnicos da Fiocruz. Conferir se há versão consolidada das portarias.",
  fazer:"Relacionar Reforma Psiquiátrica, cuidado em liberdade, território, rede e projeto terapêutico; diferenciar modalidades e serviços; saber o que cada norma regula."};
Data.conteudo["esp-desenvolvimento"]={edital:["“Psicologia do Desenvolvimento (René Spitz, Jean Piaget, Lev Vygotsky e Henri Wallon). Escala de Gesell.”"],complemento:"aspectos cognitivo, afetivo, social e motor.",
  fontes:"Obras dos autores; La Taille, Oliveira e Dantas (Piaget, Vygotsky, Wallon: teorias psicogenéticas em discussão); Gesell, A criança dos 0 aos 5 anos.",
  fazer:"Comparar concepções de desenvolvimento; reconhecer conceitos centrais de cada autor; não misturar Piaget, Vygotsky e Wallon; conhecer finalidade e limites da escala de Gesell."};
Data.conteudo["esp-etica"]={edital:["“Ética dos profissionais de saúde mental. Responsabilidades, atribuições, sigilo e compromisso com atualização do conhecimento. Ética e Legislação Profissional (Resolução CFP nº 010/2005).”"],complemento:"documentos psicológicos (Res. CFP 06/2019 e alterações).",
  fontes:"Código de Ética Profissional do Psicólogo (Res. CFP 010/2005); site do CFP para resoluções vigentes e orientações.",
  fazer:"Identificar deveres, exceções e limites do sigilo; diferenciar tipos de documentos; reconhecer responsabilidade técnica. Conferir no CFP se houve mudança de norma."};
Data.conteudo["esp-psicoterapia"]={edital:["“Psicoterapia individual. Psicoterapia de grupo. Ludoterapia.”"],complemento:"indicações, enquadre, vínculo, processos grupais, recursos lúdicos.",
  fontes:"Livros acadêmicos de psicoterapia e de psicoterapia de grupo; bibliografia específica de ludoterapia (ver “Como estudar sem comprar”).",
  fazer:"Distinguir modalidades; reconhecer objetivos e limites; relacionar intervenção, demanda, faixa etária e contexto."};
Data.conteudo["esp-geral"]={edital:["“Psicologia geral. Psicologia experimental. Pesquisa em psicologia (metodologia, ética e noções de estatística).”"],complemento:"objeto e história da Psicologia; processos psicológicos.",
  fontes:"Bock, Furtado e Teixeira; OpenStax Psychology 2e (capítulos de pesquisa); Resoluções CNS 466/2012 e 510/2016 para ética em pesquisa.",
  fazer:"Definir método científico; distinguir hipótese, teoria e evidência; comparar estudo de caso, levantamento, correlação e experimento; variável independente e dependente; limites da causalidade."};
Data.conteudo["esp-equipe"]={edital:["“Equipe multiprofissional. Atendimento familiar.” “Psicologia na equipe psiquiátrica multiprofissional: definições de papéis, atribuições e responsabilidades.”"],complemento:"",
  fontes:"Materiais do Ministério da Saúde e da Fiocruz; livros de Psicologia da Saúde e Comunitária.",
  fazer:"Explicar atribuições, limites profissionais, corresponsabilização, referência e contrarreferência."};
Data.conteudo["esp-eca"]={edital:["“Estatuto da Pessoa Idosa (Lei 10.741/2003). Estatuto da Criança e do Adolescente – ECA (Lei 8.069/1990).”"],complemento:"",
  fontes:"Textos legais no Planalto. Evite estudar apenas por resumos.",
  fazer:"Identificar finalidade, público protegido, direitos e responsabilidades; reconhecer o papel do psicólogo nesses contextos.",nota:"estudo curto"};

/* =========================================================
   DADOS DO GUIA · bloco 5 — Política de Saúde (seção 6.B) · 10 questões
   ========================================================= */
Data.conteudo["pol-reforma"]={edital:["“Fundamentos do direito à saúde (Reforma Sanitária Brasileira, conceitos ampliados de saúde e criação do SUS).”"],complemento:"",
  fontes:"Constituição Federal, arts. 196 a 200; materiais históricos da Fiocruz; Paim, O que é o SUS.",
  fazer:"Explicar saúde como direito e os princípios do SUS: universalidade, integralidade, equidade, descentralização, regionalização e participação social."};
Data.conteudo["pol-marcos"]={edital:["“Fundamentos, diretrizes e marcos legais do SUS (Lei nº 8.080/1990, Lei nº 8.142/1990, Decreto Federal nº 7.508/2011).”"],complemento:"",
  fontes:"Textos atualizados no Planalto; Ministério da Saúde.",
  fazer:"Localizar dispositivos centrais e resolver situações sobre competências, conselhos, conferências, financiamento e organização regional."};
Data.conteudo["pol-aps"]={edital:["“Atenção Primária à Saúde (Política Nacional de Atenção Básica, Estratégia Saúde da Família e Equipes Multiprofissionais na APS).”"],complemento:"",
  fontes:"PNAB vigente e atos normativos do Ministério da Saúde; materiais sobre eMulti.",
  fazer:"Distinguir APS, ESF e eMulti; compreender território, vínculo, coordenação do cuidado e longitudinalidade."};
Data.conteudo["pol-redes"]={edital:["“Redes de Atenção à Saúde (Portaria de Consolidação GM/MS nº 3/2017, linhas de cuidado e regulação assistencial).”"],complemento:"",
  fontes:"Portaria de Consolidação 3/2017 e atualizações oficiais; publicações do Ministério da Saúde.",
  fazer:"Explicar organização em rede, fluxos, referência, contrarreferência e continuidade do cuidado."};
Data.conteudo["pol-vigilancia"]={edital:["“Vigilância em saúde e emergências sanitárias (Política Nacional de Vigilância em Saúde). Epidemiologia e indicadores em saúde.”"],complemento:"",
  fontes:"Ministério da Saúde (Guia de Vigilância em Saúde); materiais introdutórios de epidemiologia da Fiocruz.",
  fazer:"Distinguir tipos de vigilância; interpretar incidência, prevalência e indicadores básicos."};
Data.conteudo["pol-promocao"]={edital:["“Promoção da saúde e políticas intersetoriais. Políticas de equidade e atenção a populações específicas.”"],complemento:"",
  fontes:"Política Nacional de Promoção da Saúde; políticas específicas do Ministério da Saúde; Fiocruz.",
  fazer:"Diferenciar promoção, prevenção e assistência; analisar desigualdades e barreiras de acesso."};
Data.conteudo["pol-digital"]={edital:["“Saúde digital, telessaúde e inovação no SUS. Qualidade, segurança do paciente e humanização. Relação público-privada no SUS.”"],complemento:"",
  fontes:"Ministério da Saúde; legislação federal pertinente; Política Nacional de Humanização; normas de segurança do paciente.",
  fazer:"Reconhecer objetivos, limites, riscos éticos, proteção de dados e integração do cuidado."};
Data.conteudo["pol-bioetica"]={edital:["“Ética, bioética e justiça distributiva em saúde pública.”"],complemento:"",
  fontes:"Referências acadêmicas de bioética e documentos oficiais de saúde pública.",
  fazer:"Aplicar princípios a situações-problema sem reduzir a bioética a uma lista de palavras."};

/* =========================================================
   DADOS DO GUIA · bloco 6 — Língua Portuguesa (seção 6.C) · 15 questões
   ========================================================= */
Data.conteudo["por-interpretacao"]={edital:["“Leitura e interpretação de diversos tipos de textos (literários e não literários).”"],complemento:"tema, tese, inferência, pressupostos, implícitos, finalidade e efeitos de sentido.",
  fontes:"Curso de Português com exercícios; provas anteriores da VUNESP. Use textos integrais e enunciados oficiais.",
  fazer:"Identificar informação explícita e inferida; distinguir fato, opinião, tese e argumento; justificar alternativas com trecho do texto."};
Data.conteudo["por-concordancia"]={edital:["“Concordância verbal e nominal. Regência verbal e nominal. Colocação pronominal. Crase.”"],complemento:"",
  fontes:"Gramática normativa; aulas de regra + exceção + aplicação; provas da VUNESP.",
  fazer:"Identificar a regra aplicável, justificar a forma correta e reconhecer casos facultativos ou proibidos."};
Data.conteudo["por-pontuacao"]={edital:["“Pontuação. Classes de palavras: substantivo, adjetivo, numeral, artigo, pronome, verbo, advérbio, preposição e conjunção – emprego e sentido que imprimem às relações que estabelecem.”"],complemento:"",
  fontes:"Gramática de referência e materiais de Língua Portuguesa; exercícios de banca.",
  fazer:"Reconhecer a função da palavra no contexto e explicar os efeitos da pontuação."};
Data.conteudo["por-semantica"]={edital:["“Sinônimos e antônimos. Sentido próprio e figurado das palavras.”"],complemento:"",
  fontes:"Dicionários confiáveis e exercícios contextualizados da VUNESP.",
  fazer:"Interpretar palavras conforme o contexto, sem assumir equivalência perfeita entre sinônimos."};

/* =========================================================
   DADOS DO GUIA · bloco 7 — textos e tabelas de apoio (seções 5 a 13, 16 e 17)
   As seções 14 (fontes) e 15 (bibliografia) entram nas etapas 8 e 14.
   ========================================================= */
Data.apoio={
  hierarquia:{cab:["TIPO DE CONTEÚDO", "PRIMEIRA ESCOLHA", "USO DE FONTES SECUNDÁRIAS"],linhas:[
    ["Edital, retificações e regras", "Prefeitura de Jandira e VUNESP.", "Sites de concursos servem apenas para localizar documentos; confirme no original."],
    ["Legislação", "Planalto, Diário Oficial e Ministério da Saúde.", "Resumos ajudam na revisão, mas confira o texto vigente."],
    ["Normas profissionais", "Conselho Federal de Psicologia (Código de Ética, Res. CFP 010/2005, citada no edital) e SATEPSI.", "Apostilas não substituem resoluções e notas técnicas."],
    ["Teorias psicológicas", "Obras dos autores e livros acadêmicos reconhecidos.", "Videoaulas introduzem ou esclarecem; não substituem a leitura-base."],
    ["Psicopatologia", "Livro-texto de referência e classificações diagnósticas vigentes (CID e DSM).", "Evite listas simplificadas, sem contexto clínico."],
    ["Questões", "Provas e gabaritos oficiais da VUNESP.", "Bancos de questões são úteis; confira o enunciado e a resposta no contexto."]]},
  mapaIntro:["Em cada linha, o texto do edital aparece entre aspas, e o que o guia acrescenta aparece como complemento. Assim você enxerga o que é cobrança literal do edital e o que é apoio pedagógico.", "Prioridade: “Alta” indica muitos itens nominais no edital (autores, normas) ou base para outros itens. “Média” indica conteúdo mais curto ou mais difuso. É uma proposta de organização, não uma previsão do que a banca vai cobrar."],
  normasCab:["NORMA", "O QUE REGULA (resumo)", "EIXO"],
  normasIntro:"Resumo de orientação para saber o que cada norma regula antes de abrir o texto oficial. Confira sempre a versão vigente.",
  s7:{intro:"Para cada autor ou abordagem, produza uma tabela comparativa com os mesmos campos. Isso evita fichamentos longos e facilita a recuperação ativa.",nota:"Não tente comparar todos os autores em uma única sessão. Estude um autor por vez e só depois compare dois ou três. Para Piaget, Vygotsky e Wallon, compare concepção de desenvolvimento, papel do meio, linguagem, afetividade e aprendizagem. Spitz e Gesell entram no mesmo quadro, com ênfase em: Spitz, organizadores do psiquismo e hospitalismo; Gesell, finalidade da escala e áreas de comportamento avaliadas (confirme na fonte)."},
  s8:{intro:"Memorize com prioridade o que precisa ser recuperado com precisão para resolver questões. Compreenda em profundidade o que exige interpretação. Não transforme todo parágrafo de um livro em item de memorização.",cab:["TIPO DE CONTEÚDO", "AÇÃO RECOMENDADA"],linhas:[
    ["Definições e distinções", "Memorizar a formulação central e conseguir explicá-la com palavras próprias."],
    ["Autores e conceitos", "Associar autor, conceito, significado e diferença em relação a teorias próximas."],
    ["Leis e normas", "Memorizar finalidade, estrutura, princípios, competências e dispositivos destacados no edital (use o quadro 6.D); consultar o texto oficial."],
    ["Processos e modelos", "Reconstruir etapas, relações e consequências sem olhar o material."],
    ["Listas extensas", "Entender a lógica de organização; memorizar itens apenas quando o edital ou a cobrança justificar."],
    ["Exemplos", "Criar exemplos próprios; não decorar os exemplos da fonte."]]},
  s9:{cab:["NÍVEL", "TESTE", "CRITÉRIO DE DOMÍNIO"],linhas:[
    ["1. Recordar", "Explique o assunto sem olhar.", "Consegue apresentar definição e elementos centrais."],
    ["2. Diferenciar", "Compare com um conceito semelhante.", "Não confunde termos próximos."],
    ["3. Aplicar", "Resolva um caso ou questão nova.", "Identifica qual conceito se aplica e por quê."],
    ["4. Transferir", "Responda a um enunciado formulado de outro modo.", "Reconhece o conceito sem depender das mesmas palavras da aula."]],escala:"Use a escala: 0 = não consigo; 1 = consigo com consulta; 2 = consigo sem consulta, mas com hesitação; 3 = consigo explicar e aplicar. Só marque 3 quando conseguir justificar, não apenas reconhecer a resposta."},
  s10:{cab:["CAMPO", "PREENCHIMENTO"],linhas:[
    ["Assunto do edital", "________________________________________________"],
    ["Fonte principal (autor, título, edição, capítulo/páginas)", "________________________________________________"],
    ["Fonte complementar", "________________________________________________"],
    ["Conceitos que preciso dominar", "________________________________________________ ________________________________________________"],
    ["Autores / normas associados", "________________________________________________"],
    ["O que consigo explicar sem consulta?", "________________________________________________ ________________________________________________"],
    ["O que ainda confundo?", "________________________________________________"],
    ["Questões resolvidas / acertos", "________________________________________________"],
    ["Erros e motivo do erro", "________________________________________________ ________________________________________________"],
    ["Nota de domínio (0 a 3)", "Recordar: ___   Diferenciar: ___   Aplicar: ___   Transferir: ___"],
    ["Próxima revisão", "D+1: __________   D+7: __________   D+30: __________"]],d30:"Atenção ao D+30: como a prova é em 21/02/2027, a revisão de 30 dias só cabe para conteúdos das semanas 1 a 5. Para os demais, use D+1, D+7 e a revisão integrada da semana 10."},
  s11:{modeloCab:["DATA", "QUESTÃO (origem)", "ASSUNTO DO EDITAL", "TIPO DE ERRO", "O QUE CORRIGIR", "REVISADO?"]},
  s12:["Priorize provas anteriores da VUNESP para cargos de Psicólogo e, depois, provas da mesma banca para áreas próximas.", "Registre ano, cargo, banca, número da questão e link ou arquivo de origem.", "Antes de ler o gabarito, responda e escreva uma justificativa curta.", "Depois de conferir o gabarito oficial, analise todas as alternativas, não apenas a correta.", "Se uma questão usar nomenclatura antiga ou norma revogada, registre a data da prova e confira a legislação vigente.", "Não use questões autorais como evidência de que a banca cobra determinado tema.", "Política de Saúde: o programa atual inclui temas recentes (saúde digital, telessaúde, eMulti). Provas antigas podem não cobri-los; complemente com normas do Ministério da Saúde.", "Simulado completo: 50 questões em 3 horas, sem pausa e sem consulta, com a caneta e a folha de respostas que você usará na prova. Treine a gestão de tempo (média de 3 min 36 s por questão) e defina de antemão a ordem das áreas.", "Diagnóstico do dia 1: se não houver prova anterior com o mesmo desenho, monte 25 questões (10 Específicos, 10 Português e 5 Política de Saúde) e use o resultado para decidir onde reduzir ou reforçar a leitura."],
  s13:{nota:"Antes de usar este checklist, releia o Capítulo 7 do edital e a Retificação nº 05 para ver se algo mudou."},
  s16:{cab:["PERGUNTA DE FECHAMENTO", "REGISTRO"]},
  s17:["Este guia não substitui o edital, suas retificações, a legislação vigente nem a leitura das obras indicadas. A lista de assuntos segue o Anexo II do Edital de Abertura; a Retificação nº 05 precisa ser conferida no documento oficial. Normas profissionais e sanitárias podem mudar: consulte sempre a versão vigente.", "A aprovação não depende de acumular páginas lidas, mas de conseguir recuperar, diferenciar e aplicar o conhecimento exigido. A leitura, as sínteses e a demonstração de domínio são suas; o guia serve para localizar fontes, organizar prioridades, medir o progresso e decidir o que fazer com cada erro.", "Documento de orientação. Confira sempre as publicações oficiais da VUNESP e da Prefeitura de Jandira."]
};

Data.guia={"1": [[["ITEM", "O QUE DIZ O EDITAL", "REFERÊNCIA"], ["Cargo e vagas", "Psicólogo: 25 vagas (24 de ampla concorrência e 1 para pessoa com deficiência). Exige curso superior em Psicologia e registro no CRP. Jornada de 30 h semanais.", "Cap. 1, item 1.2"], ["Etapas", "Somente prova objetiva, de caráter eliminatório e classificatório. O cargo não tem prova prática.", "Cap. 6"], ["Questões", "50 questões: 25 de Conhecimentos Específicos, 15 de Língua Portuguesa e 10 de Política de Saúde.", "Cap. 6"], ["Alternativas", "5 alternativas por questão, apenas 1 correta.", "6.1.1.1"], ["Duração", "3 horas. Só se pode sair da sala depois de 2 horas. Média de 3 min 36 s por questão.", "6.1.1.3 e 6.1.1.3.1"], ["Cálculo da nota", "Escala de 0 a 100: NP = acertos × 100 ÷ 50. Cada questão vale 2 pontos.", "8.1.1 e 8.1.2"], ["Nota mínima", "50 pontos = 25 acertos, na prova como um todo. O edital não fixa nota mínima por disciplina. Ausentes e não habilitados são eliminados.", "8.1.3 e 8.1.4"], ["Nota final", "É a própria nota da prova objetiva. A classificação é por ordem decrescente de pontos.", "Cap. 9"], ["Desempate", "Sucessivamente: (1) idade igual ou superior a 60 anos; (2) mais acertos em Conhecimentos Específicos; (3) mais acertos em Língua Portuguesa; (4) mais acertos em Política de Saúde; (5) ter exercido a função de jurado (Lei 11.689/2008); (6) maior idade entre os candidatos com menos de 60 anos. Persistindo o empate, pode haver sorteio.", "10.1.3 e 10.2"]], "Calendário oficial (Anexo IV do edital)", [["DATA", "EVENTO"], ["16/11/2026 (10h) a 04/01/2027 (23h59)", "Inscrições pela internet, em www.vunesp.com.br. Taxa para cargos de nível superior: R$ 115,00. O boleto deve ser gerado até as 23h59 de 04/01/2027."], ["05/01/2027", "Vencimento do boleto. Sem pagamento, a inscrição é cancelada."], ["16/11/2026 a 04/01/2027", "Prazo para pedir condição especial de prova, uso do nome social e outros pedidos que dependem da inscrição."], ["21/02/2027 (tarde)", "Prova objetiva. Horário, local e sala saem no Edital de Convocação (site da Prefeitura e da VUNESP)."], ["24/02/2027", "Divulgação do gabarito preliminar."], ["25 e 26/02/2027", "Prazo de recurso contra o gabarito."]], "Distribuição da prova e consequência para o estudo", [["ÁREA", "QUESTÕES", "PONTOS", "DECISÃO DE ESTUDO"], ["Conhecimentos Específicos", "25", "50 (50%)", "Maior bloco de estudo. É também o primeiro critério técnico de desempate."], ["Língua Portuguesa", "15", "30 (30%)", "Estudo contínuo, desde a primeira semana. É a área em que a prática diária mais rende."], ["Política de Saúde", "10", "20 (20%)", "Estudo sistemático de legislação e organização do SUS, também desde a primeira semana."]], "O edital não atribui pesos diferentes: as porcentagens acima são apenas a proporção de questões. A prioridade de tempo deve considerar também o seu desempenho real nos simulados. Peso alto não significa ignorar uma disciplina em que você esteja errando muito.", "Metas de acertos", [["ÁREA", "QUESTÕES", "MÍNIMO PARA HABILITAR", "META DE SEGURANÇA (sugestão do guia)"], ["Conhecimentos Específicos", "25", "—", "18 acertos"], ["Língua Portuguesa", "15", "—", "10 acertos"], ["Política de Saúde", "10", "—", "7 acertos"], ["Total", "50", "25 acertos (50 pontos)", "35 acertos (70 pontos)"]], "O mínimo de 25 acertos vem do edital. A meta de segurança é só uma sugestão para dar margem de erro; ajuste-a depois do simulado diagnóstico e conforme a concorrência. A nota de corte real depende dos demais candidatos e só se conhece depois da prova."], "5": ["Hierarquia recomendada", [["TIPO DE CONTEÚDO", "PRIMEIRA ESCOLHA", "USO DE FONTES SECUNDÁRIAS"], ["Edital, retificações e regras", "Prefeitura de Jandira e VUNESP.", "Sites de concursos servem apenas para localizar documentos; confirme no original."], ["Legislação", "Planalto, Diário Oficial e Ministério da Saúde.", "Resumos ajudam na revisão, mas confira o texto vigente."], ["Normas profissionais", "Conselho Federal de Psicologia (Código de Ética, Res. CFP 010/2005, citada no edital) e SATEPSI.", "Apostilas não substituem resoluções e notas técnicas."], ["Teorias psicológicas", "Obras dos autores e livros acadêmicos reconhecidos.", "Videoaulas introduzem ou esclarecem; não substituem a leitura-base."], ["Psicopatologia", "Livro-texto de referência e classificações diagnósticas vigentes (CID e DSM).", "Evite listas simplificadas, sem contexto clínico."], ["Questões", "Provas e gabaritos oficiais da VUNESP.", "Bancos de questões são úteis; confira o enunciado e a resposta no contexto."]], "Checklist de confiabilidade", "☐  Consigo identificar autor, instituição ou editora?", "☐  A fonte é primária, acadêmica ou apenas um resumo comercial?", "☐  A edição ou a norma está atualizada?", "☐  O conteúdo responde diretamente a um item do edital?", "☐  Há divergência entre fontes? Se sim, registrei a divergência em vez de escolher arbitrariamente?", "☐  A questão que estou usando é oficial ou autoral? Registrei essa condição?"], "14": ["Os links abaixo vieram do guia original e não foram testados nesta revisão. Se algum não abrir, procure pelo nome do documento no portal oficial.", "14.1 Conferência de 13/12/2026: o que mudou ou não pôde ser confirmado", "Esta conferência foi feita por busca na internet. O que foi visto aparece como “confirmado”; o que não foi lido ou aberto está dito claramente.", [["ITEM", "O QUE A CONFERÊNCIA ENCONTROU", "O QUE FAZER"], ["Retificação nº 05", "Na página oficial do concurso (portal.jandira.sp.gov.br/concurso/60), a versão que consegui ler listava o edital e as retificações nº 01 a nº 04 (a nº 04 é de 01/12/2026). Não consegui abrir nem ler a nº 05 (09/12/2026).", "No dia 1, baixe a nº 05 e compare com o Anexo II, o Anexo IV e o cap. 6, como pede o quadro de controle de versão do início."], ["eMulti (equipes multiprofissionais na APS)", "A Portaria GM/MS nº 9.584, de 22/12/2025 alterou as Portarias de Consolidação nº 2, 5 e 6. Deixou de existir a composição fixa de categorias por modalidade, prevista na Portaria 635/2023. Entraram novas categorias elegíveis, o Programa de Atenção Domiciliar à Pessoa Idosa (Padi Brasil) e um incentivo adicional para ações mediadas por tecnologias digitais (telessaúde). Fonte: Nota Técnica Conjunta nº 77/2026 (SAPS/MS), confirmada.", "Estude eMulti pela NT 77/2026 e pelo texto da Portaria 9.584/2025, e não só pela 635/2023. Combina com os itens “Equipes Multiprofissionais na APS” e “telessaúde” do edital."], ["PNAB", "A base continua sendo a Portaria 2.436/2017, e a NT 77/2026 trata o Padi Brasil como parte da PNAB. O edital cita a PNAB sem número.", "Leia o texto vigente (Portaria 2.436/2017, na versão consolidada do Ministério da Saúde) e registre as alterações posteriores."], ["Código de Ética do Psicólogo", "O site do CFP segue apresentando como atualizado o Código da Resolução CFP 010/2005. O planejamento do CFP para 2026–2028 fala em atualizar o Código, mas não encontrei resolução nova publicada.", "Mantenha a 010/2005 (a norma citada no edital) e consulte o site do CFP de novo na semana 10."], ["Links da seção 14", "Por busca, confirmei que existem: a página do concurso na Prefeitura, o site do CFP (com SATEPSI, resoluções e CREPOP no menu) e o texto da Portaria 2.436/2017 na BVS. Os demais links da tabela continuam não testados.", "Teste cada link no dia 1. Se algum falhar, procure o nome do documento no portal oficial."]], "14.2 Fontes gratuitas por eixo do edital", "Critério: a fonte é gratuita (ou tem acesso aberto), é oficial ou acadêmica e responde a um item do edital. Na coluna STATUS, “confirmada” quer dizer que vi a página ou o documento em 13/12/2026; “não testada” é indicação conhecida, mas sem teste. Aplique o checklist da seção 5 a tudo.", "A. Conhecimentos Específicos", [["EIXO", "FONTE GRATUITA", "O QUE EXTRAIR", "STATUS"], ["Abordagens e teorias", "Artigos de revisão no SciELO Brasil (scielo.br), no PePSIC e na BVS-Psi (bvs-psi.org.br). Busque o nome da abordagem + “revisão” ou “fundamentos”. As obras dos próprios autores costumam ser comerciais: para elas, veja a subseção 14.3.", "Concepção de sujeito, sofrimento, mudança, papel do profissional e conceitos-chave (quadro da seção 7).", "BVS-Psi: confirmada (menu do CFP). SciELO e PePSIC: não testadas."], ["Desenvolvimento humano", "Artigos de revisão sobre Spitz, Piaget, Vygotsky, Wallon e Gesell no SciELO e no PePSIC.", "Comparação entre autores: meio, linguagem, afetividade, aprendizagem. Finalidade e limites da escala de Gesell.", "Não testada."], ["Psicopatologia e nosologia", "CID-11 (navegador gratuito da OMS, icd.who.int) e CID-10 em português (DATASUS). O DSM é pago: use artigos de revisão e, para Dalgalarrondo, o empréstimo em biblioteca.", "Sinal, sintoma e síndrome; quadros e diagnóstico diferencial; limites do psicólogo.", "Não testada."], ["Psicodiagnóstico e avaliação", "SATEPSI (satepsi.cfp.org.br); resoluções do CFP em atosoficiais.com.br/cfp (Res. CFP 31/2022 e 06/2019); Referências Técnicas do CREPOP (site.cfp.org.br/publicacoes/referencias-tecnicas-crepop/).", "Avaliação psicológica x aplicação de teste; uso profissional; documentos psicológicos; devolutiva.", "Links no menu do site do CFP: confirmados. Texto das resoluções: não testado."], ["Saúde mental, Reforma Psiquiátrica e RAPS", "Lei 10.216/2001 (Planalto, seção 14). Portarias 336/2002 e 3.088/2011 na BVS Legislação do Ministério da Saúde (bvsms.saude.gov.br/bvs/saudelegis/). Livros abertos no repositório ARCA da Fiocruz (arca.fiocruz.br), como Amarante, “Ensaios: subjetividade, saúde mental, sociedade”. O livro “Saúde mental e atenção psicossocial”, do mesmo autor, aparece em acesso comercial no SciELO Livros.", "Reforma, território, rede, projeto terapêutico; o que cada norma regula (quadro 6.D).", "ARCA: confirmada. Portarias: não testadas."], ["Ética profissional", "Código de Ética (Res. CFP 010/2005) em PDF: site.cfp.org.br/wp-content/uploads/2012/07/codigo-de-etica-psicologia-1.pdf. Res. CFP 06/2019 (documentos) em atosoficiais.com.br/cfp.", "Deveres, sigilo e suas exceções, tipos de documento, responsabilidade técnica.", "Código: confirmado. Res. 06/2019: não testada."], ["Pesquisa, método e estatística", "OpenStax Psychology 2e (gratuito, em inglês), capítulos de método e de análise de dados. Resoluções CNS 466/2012 e 510/2016 no site do Conselho Nacional de Saúde (gov.br/conselho-nacional-de-saude).", "Hipótese, variáveis, correlação x causalidade, ética em pesquisa.", "Site do CNS: confirmado. OpenStax e textos das resoluções: não testados."], ["Psicoterapias, grupo, ludoterapia e família", "Artigos de revisão no SciELO e no PePSIC; Referências Técnicas do CREPOP sobre atuação na saúde e no SUS.", "Modalidades, enquadre, indicações e limites.", "Não testada."], ["Equipe multiprofissional, ECA e Estatuto da Pessoa Idosa", "Página das eMulti no Ministério da Saúde (gov.br/saude/pt-br/composicao/saps/acoes-interprofissionais/emulti) e suas notas técnicas. ECA e Estatuto da Pessoa Idosa no Planalto (seção 14).", "Papéis e responsabilidades; público protegido, direitos e deveres.", "Página das eMulti: confirmada."]], "B. Política de Saúde", [["EIXO", "FONTE GRATUITA", "O QUE EXTRAIR", "STATUS"], ["Reforma Sanitária, direito à saúde, marcos legais", "Constituição (arts. 196 a 200), Leis 8.080/1990 e 8.142/1990 e Decreto 7.508/2011 no Planalto (links na seção 14). Textos históricos e cursos abertos da Fiocruz (campusvirtual.fiocruz.br).", "Princípios do SUS, competências, conselhos e conferências, regiões de saúde.", "Campus Virtual: confirmado. Planalto: não testado."], ["Atenção Primária (PNAB, ESF, eMulti)", "Portaria 2.436/2017: bvsms.saude.gov.br/bvs/saudelegis/gm/2017/prt2436_22_09_2017.html. Portaria 9.584/2025: bvsms.saude.gov.br/bvs/saudelegis/gm/2025/prt9584_23_12_2025.html. Nota Técnica Conjunta nº 77/2026 no site do Ministério da Saúde.", "Diferença entre APS, ESF e eMulti; território, vínculo, coordenação do cuidado; mudanças de 2025.", "Confirmada."], ["Redes de Atenção, linhas de cuidado e regulação", "Portaria de Consolidação GM/MS 3/2017 na BVS Legislação. Livro “As redes de atenção à saúde” (Mendes, OPAS, 2011): bvsms.saude.gov.br/bvs/publicacoes/redes_de_atencao_saude.pdf.", "Organização em rede, fluxos, referência e contrarreferência.", "Link do livro citado em bibliografia universitária; não testado."], ["Vigilância e epidemiologia", "Guia de Vigilância em Saúde e materiais da Secretaria de Vigilância em Saúde (gov.br/saude). Política Nacional de Vigilância em Saúde (Resolução CNS 588/2018).", "Tipos de vigilância; incidência, prevalência e indicadores.", "Não testada."], ["Promoção, equidade, humanização, segurança do paciente, saúde digital", "Políticas nacionais no site do Ministério da Saúde e na BVS. Cursos gratuitos no AVASUS (avasus.ufrn.br) e na UNA-SUS (unasus.gov.br).", "Diferença entre promoção, prevenção e assistência; telessaúde, proteção de dados, relação público-privada.", "AVASUS e UNA-SUS: existência confirmada."], ["Curso gratuito de apoio", "Aperfeiçoamento em Saúde Mental e Atenção Psicossocial de Adolescentes e Jovens (Fiocruz MS e UNICEF, na plataforma UNA-SUS): 180 h, certificado digital, inscrições anunciadas até 11/04/2027. Catálogo de cursos gratuitos do Campus Virtual Fiocruz.", "Só como complemento. Antes de gastar horas, confira se o conteúdo responde a um item do edital.", "Confirmado (notícia de 08/12/2026)."]], "C. Língua Portuguesa e questões", [["EIXO", "FONTE GRATUITA", "O QUE EXTRAIR", "STATUS"], ["Provas anteriores da VUNESP", "Página de cada concurso no site da VUNESP. Acervo gratuito em estudegratis.com.br, que lista provas da VUNESP para download com gabarito e edital.", "Estilo de enunciado, pegadinhas recorrentes, tempo por questão. Registre a origem de cada questão (seção 12).", "Acervo: confirmado. Site da VUNESP: não testado."], ["Provas de Psicólogo da VUNESP", "Exemplo confirmado no acervo: Fundação CASA 2010, Analista Técnico – Psicólogo. Procure também provas de Psicólogo da VUNESP em outras prefeituras paulistas.", "Treino de Específicos. Provas antigas podem citar norma revogada: confira a data (seção 12).", "Exemplo confirmado."], ["Gramática e interpretação", "Curso gratuito de Língua Portuguesa do Gran Cursos (cadastro, vídeos e PDFs, acesso por 30 dias). Cursos curtos gratuitos de Português para concursos na plataforma Cursa. Videoaulas abertas no YouTube.", "Regra, exceção e aplicação em concordância, regência, colocação pronominal, crase, pontuação e classes de palavras.", "Gran e Cursa: confirmados. A qualidade varia: aplique o checklist da seção 5."]], "14.3 Livros da seção 15: como estudar sem comprar", "A maioria das obras da seção 15 é comercial. Não indico cópias ilegais. Os caminhos gratuitos e legais são estes:", "Biblioteca: empréstimo em bibliotecas universitárias e públicas, inclusive para Dalgalarrondo, Bock, Hall, Lindzey e Campbell, Piaget, Vygotsky e Wallon.", "Artigos de revisão: SciELO, PePSIC e BVS-Psi cobrem boa parte das abordagens (seção 7), com texto completo gratuito.", "Repositórios abertos: ARCA da Fiocruz e SciELO Livros. Confira, na página de cada título, se o acesso é aberto ou comercial (o livro de Amarante sobre atenção psicossocial aparece como comercial).", "Livros abertos do Ministério da Saúde: na BVS (bvsms.saude.gov.br), como o de Mendes sobre redes de atenção.", "Gratuito e confirmado como indicação: OpenStax Psychology 2e (em inglês); Mendes/OPAS sobre redes de atenção; Amarante, “Ensaios: subjetividade, saúde mental, sociedade” (ARCA); Yasui, “Rupturas e encontros: desafios da reforma psiquiátrica brasileira” (Editora Fiocruz, SciELO Livros; confirme o selo de acesso aberto).", "Sem versão gratuita confirmada: gramática normativa (Cegalla, Bechara), Psicodiagnóstico-V, Yalom e Leszcz, Zimerman, Axline, Aberastury, Freud, Rogers, Beck, Perls e demais clássicos das abordagens. Substitua por artigos de revisão do mesmo tema e use o livro por empréstimo quando houver.", "14.4 Kit mínimo gratuito (se o orçamento for zero)", "Edital completo, Retificações nº 01 a 05 e Anexo II, no site da Prefeitura e da VUNESP.", "Provas anteriores da VUNESP com gabarito (acervo gratuito), em volume suficiente para os simulados das semanas 7 a 10.", "Textos legais no Planalto e na BVS Legislação: CF arts. 196 a 200, Leis 8.080, 8.142, 10.216, 8.069, 10.741 e 14.831, Decreto 7.508, Portarias 336, 3.088, 2.436 e 9.584 e Portaria de Consolidação 3/2017.", "Normas do CFP: Código de Ética (010/2005), Res. 06/2019, Res. 31/2022 e consulta ao SATEPSI.", "Nota Técnica Conjunta nº 77/2026 sobre as eMulti e a página das eMulti no Ministério da Saúde.", "Artigos de revisão no SciELO, PePSIC e BVS-Psi, um por abordagem e um por autor do desenvolvimento.", "OpenStax Psychology 2e (pesquisa e método) e Mendes/OPAS (redes de atenção).", "Um curso gratuito de Português e as questões da VUNESP; cursos UNA-SUS e Fiocruz só como complemento.", "14.5 O que este guia ainda não garante", "Retificação nº 05: não foi lida. Até você conferi-la, o guia pode estar desatualizado em algum ponto do Anexo II, do cronograma ou das regras de prova.", "Links: os não marcados como confirmados precisam ser testados por você.", "Obras clássicas e gramática: sem versão gratuita confirmada (14.3). A qualidade dos cursos gratuitos de Português varia.", "Cobertura: o guia segue o conteúdo do edital, mas nenhum guia garante que o conteúdo cobrado esteja 100% coberto. O diagnóstico do dia 1 e os simulados mostram onde estão as lacunas."], "15": ["As obras abaixo são sugestões de estudo, não uma bibliografia oficial da banca (o edital não traz bibliografia). Confirme edição, sumário e pertinência antes de comprar ou selecionar capítulos. Os itens marcados com ★ preenchem pontos que o guia original deixava sem fonte.", "Psicologia geral, pesquisa e estatística", "BOCK, A. M. B.; FURTADO, O.; TEIXEIRA, M. L. T. Psicologias: uma introdução ao estudo de Psicologia.", "★ COZBY, P. C. Métodos de pesquisa em ciências do comportamento.", "★ DANCEY, C. P.; REIDY, J. Estatística sem matemática para psicologia.", "Desenvolvimento", "SPITZ, R. A. O primeiro ano de vida.", "PIAGET, J. Seis estudos de psicologia (ou outra obra introdutória), com manual acadêmico para sistematizar estágios.", "VYGOTSKY, L. S. A formação social da mente.", "WALLON, H. A evolução psicológica da criança.", "★ LA TAILLE, Y.; OLIVEIRA, M. K.; DANTAS, H. Piaget, Vygotsky, Wallon: teorias psicogenéticas em discussão.", "★ GESELL, A. A criança dos 0 aos 5 anos.", "Teorias da personalidade e abordagens", "★ HALL, C. S.; LINDZEY, G.; CAMPBELL, J. B. Teorias da personalidade (visão geral).", "ROGERS, C. Tornar-se pessoa (centrada na pessoa).", "★ FREUD, S. Cinco lições de psicanálise (psicanalítica).", "BECK, J. S. Terapia cognitivo-comportamental: teoria e prática.", "★ MAY, R. A descoberta do ser; FRANKL, V. Em busca de sentido (existencialista).", "★ JUNG, C. G. O homem e seus símbolos (analítica).", "★ PERLS, F.; HEFFERLINE, R.; GOODMAN, P. Gestalt-terapia (gestáltica).", "MORENO, J. L. Psicodrama; ★ GONÇALVES, C. S.; WOLFF, J. R.; ALMEIDA, W. C. Lições de psicodrama (psicodramática).", "★ REICH, W. Análise do caráter; LOWEN, A. Bioenergética (corporal).", "★ MELLO FILHO, J. (org.). Psicossomática hoje (psicossomática).", "Psicoterapia, grupo e ludoterapia", "★ ZIMERMAN, D. E. Fundamentos básicos das grupoterapias.", "★ YALOM, I.; LESZCZ, M. Psicoterapia de grupo: teoria e prática.", "★ AXLINE, V. Ludoterapia: a dinâmica interior da criança.", "★ ABERASTURY, A. Psicanálise da criança: teoria e técnica.", "Psicodiagnóstico e avaliação", "★ CUNHA, J. A. (org.). Psicodiagnóstico-V.", "★ BLEGER, J. Temas de psicologia: entrevista e grupos.", "★ HUTZ, C. S. et al. (orgs.). Psicometria.", "Psicopatologia e saúde mental", "DALGALARRONDO, P. Psicopatologia e semiologia dos transtornos mentais.", "★ Manual de classificação diagnóstica (CID e DSM), na edição vigente, e um livro de psiquiatria para tratamentos e psicofarmacologia básica (por exemplo, KAPLAN; SADOCK, Compêndio de psiquiatria).", "★ AMARANTE, P. Saúde mental e atenção psicossocial.", "Política de Saúde", "★ PAIM, J. S. O que é o SUS.", "★ GIOVANELLA, L. et al. (orgs.). Políticas e sistema de saúde no Brasil.", "★ CAMPOS, G. W. S. et al. (orgs.). Tratado de saúde coletiva.", "Língua Portuguesa", "★ Uma gramática normativa de referência (por exemplo, CEGALLA, Novíssima gramática da língua portuguesa, ou BECHARA, Moderna gramática portuguesa) e um curso de interpretação de textos com questões da VUNESP."]};
Data.links=[["Concurso — VUNESP, código PJAN2601", "https://www.vunesp.com.br/PJAN2601", false], ["Prefeitura de Jandira — edital e publicações", "https://portal.jandira.sp.gov.br/concurso/60", false], ["Constituição Federal — Planalto", "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm", false], ["Lei 8.080/1990 — Planalto", "https://www.planalto.gov.br/ccivil_03/leis/l8080.htm", false], ["Lei 8.142/1990 — Planalto", "https://www.planalto.gov.br/ccivil_03/leis/l8142.htm", false], ["Decreto 7.508/2011 — Planalto", "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/decreto/d7508.htm", false], ["Lei 10.216/2001 — Planalto", "https://www.planalto.gov.br/ccivil_03/leis/leis_2001/l10216.htm", false], ["ECA — Lei 8.069/1990", "https://www.planalto.gov.br/ccivil_03/leis/l8069.htm", false], ["Estatuto da Pessoa Idosa — Lei 10.741/2003", "https://www.planalto.gov.br/ccivil_03/leis/2003/l10.741.htm", false], ["Lei 14.831/2024", "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14831.htm", false], ["Conselho Federal de Psicologia", "https://site.cfp.org.br/", true], ["SATEPSI — Sistema de Avaliação de Testes Psicológicos", "https://satepsi.cfp.org.br/", false], ["Fiocruz — Campus Virtual", "https://campusvirtual.fiocruz.br/portal/", true], ["SciELO Brasil", "https://www.scielo.br/", false], ["OpenStax — Psychology 2e (livro aberto, em inglês)", "https://openstax.org/details/books/psychology-2e", false], ["Biblioteca Virtual em Saúde", "https://bvsalud.org/", false]];
Data.frases=['Um bloco de cada vez.','Comece pelo menor passo.','Ler com atenção já é estudar.','A pausa também faz parte do plano.','Hoje basta fazer bem o que está na lista.',
  'Anotou a dúvida? Siga em frente e volte a ela depois.','Devagar e com atenção rende mais.','Explicar com as suas palavras é lembrar de verdade.','Um erro mostra onde olhar.','Respire fundo e volte ao texto.',
  'O que estudar hoje já está decidido.','Cada revisão deixa o assunto mais firme.','Estudar um pouco hoje já ajuda.','Silencie as notificações durante o bloco.','Escrever à mão ajuda a fixar.',
  'Entender primeiro, memorizar depois.','Ao corrigir uma questão, leia a justificativa até o fim.','Água, boa luz e postura ajudam a render.','Perdeu o fio? Volte ao último ponto que entendeu.','Releia o enunciado com calma.',
  'O caderno é o seu espaço para pensar.','A cada bloco concluído, o edital fica mais coberto.','Dormir bem ajuda a fixar o que você estudou.','Ter dúvida faz parte de aprender.','Se não estiver rendendo, faça uma pausa curta e volte.',
  'Perdeu um dia? Use “Perdi um dia” no Roteiro.','Marque o bloco só quando terminar de verdade.','Revisar é reencontrar o que você já sabe.','Levante e alongue entre um bloco e outro.','Bloco concluído. Respire antes do próximo.'];
