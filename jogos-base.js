"use strict";
/* Código dos jogos, movido do app.js sem mudanças. */
/* =========================================================
   JOGOS — Memória e Triagem
   Todo o conteúdo vem do que já está no arquivo (normas, assuntos do edital e obras do guia, seção 15). Nada foi inventado.
   Visual: manchas de tinta simétricas (como no teste de Rorschach) são o fio condutor.
   ========================================================= */
const Jg = {
  SETS:{
    mem:[
      {id:'m-abord',nome:'Autor e abordagem',desc:'Quem está ligado a qual abordagem do edital.',nota:'Fonte: Do guia, autores sugeridos por abordagem.',pares:[
        ['Rogers','Centrada na pessoa'],['Freud','Psicanalítica'],['Beck','Cognitivo-comportamental'],['May e Frankl','Existencialista'],['Jung','Analítica'],
        ['Perls','Gestáltica'],['Moreno','Psicodramática'],['Reich e Lowen','Corporal'],['Mello Filho','Psicossomática']]},
      {id:'m-psico',nome:'Termo e definição em psicopatologia',desc:'Alterações das funções psíquicas.',nota:'Definições clássicas de psicopatologia. Confira em Dalgalarrondo.',pares:[['Alucinação','Percepção sem objeto real presente'],['Ilusão','Percepção deformada de um objeto real'],['Delírio','Alteração do juízo: convicção falsa e irremovível'],['Obnubilação','Rebaixamento leve a moderado da consciência'],['Anterógrada','Amnésia para fatos posteriores ao evento'],['Retrógrada','Amnésia para fatos anteriores ao evento'],['Anedonia','Perda da capacidade de sentir prazer'],['Ecolalia','Repetição das palavras ou frases do outro'],['Abulia','Ausência ou grande redução da vontade']]},
      {id:'m-etica',nome:'Situação e regra ética',desc:'Código de Ética (Resolução CFP 010/2005).',nota:'Resumo do Código de Ética: confira o texto vigente.',pares:[['Sigilo','Proteger a intimidade de pessoas e grupos atendidos'],['Quebra de sigilo','Só em conflito ético, buscando o menor prejuízo'],['Depoimento em juízo','Prestar apenas as informações necessárias'],['Atendimento de criança','Comunicar aos responsáveis só o essencial'],['Equipe multiprofissional','Compartilhar só o relevante para qualificar o serviço']]},
      {id:'m-norma',nome:'Norma e o que regula',desc:'Cada norma citada no edital com o seu assunto.',nota:'Confira o texto vigente de cada norma em Ferramentas › Normas.',pares:[
        ['Constituição Federal, arts. 196 a 200','Saúde como direito de todos e dever do Estado'],['Lei 8.080/1990','Lei Orgânica da Saúde'],
        ['Lei 8.142/1990','Participação da comunidade e transferências entre os entes'],['Decreto 7.508/2011','Regulamenta a Lei 8.080: regiões de saúde e articulação interfederativa'],
        ['Portaria de Consolidação GM/MS 3/2017','Consolida as normas sobre as Redes de Atenção à Saúde'],['Lei 10.216/2001','Direitos das pessoas com transtornos mentais'],
        ['Portaria 336/2002','Define os CAPS e suas modalidades'],['Portaria 3.088/2011','Institui a Rede de Atenção Psicossocial (RAPS)'],
        ['Lei 14.831/2024','Certificado Empresa Promotora da Saúde Mental'],['Lei 10.741/2003','Estatuto da Pessoa Idosa'],
        ['Lei 8.069/1990','Estatuto da Criança e do Adolescente (ECA)'],['Resolução CFP 010/2005','Código de Ética Profissional do Psicólogo']]},
      {id:'m-geral',nome:'Pesquisa e método',desc:'Método, estatística básica e ética em pesquisa.',nota:'Base: guia, seção sobre Psicologia geral e pesquisa. Confira em Cozby e na Resolução CNS 466/2012.',pares:[['Hipótese','Resposta provisória que a pesquisa se propõe a testar'],['Variável independente','Fator que o pesquisador manipula no experimento'],['Variável dependente','Resultado que é medido no experimento'],['Correlação','Relação entre variáveis que, sozinha, não prova causa'],['Experimento','Manipula a variável independente e controla as demais'],['Estudo de caso','Análise aprofundada de um caso ou de poucos casos'],['Levantamento','Coleta de dados de uma amostra, por exemplo por questionário'],['Amostra','Parte da população que de fato é estudada'],['TCLE','Termo de Consentimento Livre e Esclarecido, exigido em pesquisa com pessoas'],['Grupo controle','Grupo que não recebe a manipulação e serve de comparação'],['Randomização','Distribuição dos participantes entre os grupos ao acaso'],['Variável de confusão','Fator não controlado que varia junto com a variável independente e distorce a conclusão'],['Observação naturalística','Observação do comportamento no ambiente natural, sem intervenção'],['Média','Soma dos valores dividida pelo número de casos'],['Mediana','Valor central dos dados ordenados'],['Moda','Valor que mais se repete'],['Desvio padrão','Medida de quanto os valores se espalham em torno da média'],['Comitê de Ética em Pesquisa','Instância que analisa e aprova antes pesquisas com seres humanos'],['Resolução CNS 466/2012','Diretrizes e normas para pesquisas envolvendo seres humanos']]},
      {id:'m-pol1',nome:'Reforma Sanitária e SUS',desc:'Origem do SUS, conceito ampliado de saúde, princípios e diretrizes.',nota:'Base: roteiro da Semana 1 (Política de Saúde). Confira na Constituição, nas Leis 8.080 e 8.142 e em Ferramentas › Normas.',pares:[['Reforma Sanitária','Movimento pela saúde como direito de todos, que deu origem ao SUS'],['8ª Conferência Nacional de Saúde','Marco de 1986 da Reforma Sanitária, que propôs as bases do SUS'],['Arouca','Sérgio Arouca, sanitarista que presidiu a 8ª Conferência Nacional de Saúde'],['Constituição','A de 1988 criou o SUS e fez da saúde direito de todos e dever do Estado'],['SUS','Conjunto de ações e serviços públicos de saúde das três esferas de governo'],['Conceito ampliado de saúde','Saúde como resultado das condições de vida, e não só ausência de doença'],['Determinantes sociais','Moradia, renda, trabalho, educação e saneamento, que influenciam a saúde'],['Universalidade','Acesso às ações e serviços de saúde para todas as pessoas'],['Integralidade','Conjunto articulado e contínuo de ações preventivas e curativas, em todos os níveis de complexidade'],['Equidade','Atender conforme a necessidade, para reduzir desigualdades'],['Descentralização','Direção única em cada esfera de governo, com ênfase nos municípios'],['Conselhos','Instâncias de controle social do SUS, com participação da comunidade'],['Cidadania','Ideia de saúde como direito de todos, central na Reforma Sanitária']]},
      {id:'m-pol2',nome:'Lei 8.080/1990: organização do SUS',desc:'Direção, princípios e campo de atuação do SUS.',nota:'Base: roteiro da Semana 2 (Política de Saúde). Confira o texto vigente da Lei 8.080/1990 em Ferramentas › Normas.',pares:[['Direção única','Em cada esfera de governo, a direção do SUS é exercida por um único órgão'],['Ministério da Saúde','Direção do SUS no âmbito da União'],['Secretaria Estadual','Direção do SUS no âmbito dos estados'],['Secretaria Municipal','Direção do SUS no âmbito dos municípios'],['Autonomia','Princípio de preservação da autonomia das pessoas na defesa de sua integridade física e moral'],['Igualdade','Princípio de assistência sem preconceitos ou privilégios de qualquer espécie'],['Informação','Direito das pessoas assistidas a informações sobre a sua saúde'],['Epidemiologia','Usada para estabelecer prioridades, alocar recursos e orientar programas'],['Vigilância sanitária','Ações para eliminar, diminuir ou prevenir riscos à saúde em produtos, serviços e ambiente'],['Vigilância epidemiológica','Detecção e prevenção de mudanças nos fatores determinantes de doenças e agravos'],['Saúde do trabalhador','Ações de promoção, proteção e recuperação da saúde de quem trabalha, no campo do SUS'],['Comunidade','Participação da comunidade como princípio do SUS'],['Duplicidade','Os serviços devem se organizar para evitar duplicidade de meios para fins idênticos']]},
      {id:'m-pol3',nome:'Participação social e regiões de saúde',desc:'Lei 8.142/1990 e Decreto 7.508/2011.',nota:'Base: roteiro da Semana 3 (Política de Saúde). Confira a Lei 8.142/1990 e o Decreto 7.508/2011 em Ferramentas › Normas.',pares:[['Conferência','Reunião a cada quatro anos para avaliar a situação de saúde e propor diretrizes'],['Conselho de Saúde','Colegiado permanente e deliberativo, com governo, prestadores, profissionais e usuários'],['Paridade','Os usuários ocupam metade das vagas do Conselho de Saúde'],['Fundo a fundo','Repasse regular e automático de recursos entre os fundos de saúde'],['Região de Saúde','Espaço contínuo de municípios limítrofes, para integrar as ações e serviços'],['Portas de entrada','Atenção primária, urgência e emergência, atenção psicossocial e serviços especiais de acesso aberto'],['COAP','Contrato Organizativo da Ação Pública da Saúde, acordo entre os entes na região'],['RENASES','Relação Nacional de Ações e Serviços de Saúde'],['RENAME','Relação Nacional de Medicamentos Essenciais'],['CIT','Comissão Intergestores Tripartite: pactuação entre União, estados e municípios'],['CIB','Comissão Intergestores Bipartite: pactuação entre estado e municípios'],['Mapa da Saúde','Descrição geográfica da distribuição de recursos humanos e de ações e serviços de saúde']]},
      {id:'m-pol4',nome:'Atenção primária: PNAB, ESF e eMulti',desc:'Território, equipe e cuidado na atenção primária.',nota:'Base: roteiro da Semana 4 (Política de Saúde). Confira a PNAB e a portaria das eMulti vigentes em Ferramentas › Normas.',pares:[['Atenção primária','Porta de entrada preferencial do SUS e ordenadora do cuidado na rede'],['PNAB','Política que organiza a atenção básica, com a Saúde da Família como estratégia prioritária'],['Saúde da Família','Estratégia prioritária de expansão e consolidação da atenção básica'],['Território','Área de responsabilidade da equipe, base para o planejamento das ações'],['População adscrita','Pessoas cadastradas e acompanhadas por uma equipe de saúde'],['Longitudinalidade','Acompanhamento da pessoa ao longo do tempo, com vínculo com a equipe'],['Coordenação do cuidado','Articulação da atenção primária com os demais pontos da rede'],['Agente comunitário','Profissional que liga a equipe às famílias do território'],['eMulti','Equipes multiprofissionais que apoiam as equipes da atenção primária'],['NASF','Núcleo de apoio que as eMulti substituíram'],['Resolutividade','Capacidade da equipe de resolver a maior parte dos problemas de saúde da população'],['Saúde bucal','Equipe com dentista e auxiliar ou técnico, que pode integrar a Saúde da Família']]},
      {id:'m-pol5',nome:'Redes de Atenção à Saúde',desc:'Pontos de atenção, apoio, logística e linhas de cuidado.',nota:'Base: roteiro da Semana 5 (Política de Saúde). Confira a Portaria de Consolidação GM/MS 3/2017 em Ferramentas › Normas.',pares:[['Rede de Atenção','Serviços de diferentes densidades tecnológicas, integrados para garantir a integralidade do cuidado'],['Centro de comunicação','Papel da atenção primária, que ordena o cuidado na rede'],['Pontos de atenção','Locais que oferecem serviços de saúde, como UBS, CAPS, hospitais e pronto-atendimento'],['Sistemas de apoio','Diagnóstico e terapêutico, assistência farmacêutica e informação em saúde'],['Sistemas logísticos','Cartão SUS, prontuário, regulação e transporte sanitário'],['Governança','Organiza os arranjos de gestão e a relação entre os pontos da rede'],['Linha de cuidado','Percurso da pessoa por uma condição, ao longo de toda a rede'],['Regulação','Organiza o acesso da população aos serviços conforme a necessidade'],['Urgência e Emergência','Rede temática que articula serviços como SAMU e UPA'],['Rede temática','Rede organizada em torno de um cuidado específico, como urgência ou atenção psicossocial'],['Integralidade','Cuidado articulado e contínuo, preventivo e curativo, em todos os níveis de complexidade'],['SAMU','Serviço de Atendimento Móvel de Urgência, componente da rede de urgência e emergência'],['Prontuário','Registro clínico da pessoa, parte dos sistemas logísticos da rede'],['Hospital','Ponto de atenção de maior densidade tecnológica, para casos de maior complexidade']]},
      {id:'m-pol6',nome:'Vigilância em saúde e epidemiologia',desc:'Conceitos de epidemiologia e componentes da vigilância.',nota:'Base: roteiro da Semana 6 (Política de Saúde). Confira a PNVS (Resolução CNS 588/2018) em Ferramentas › Normas.',pares:[['Vigilância em saúde','Análise permanente da situação de saúde para planejar e executar ações de proteção e prevenção'],['Incidência','Casos novos de uma doença em um período'],['Prevalência','Total de casos existentes, novos e antigos, em um momento ou período'],['Mortalidade','Óbitos em relação à população total'],['Letalidade','Proporção de óbitos entre as pessoas que adoeceram'],['Endemia','Ocorrência habitual de uma doença em determinado local'],['Epidemia','Aumento acima do esperado de casos em uma região'],['Surto','Epidemia restrita a um local, como uma escola ou um bairro'],['Pandemia','Epidemia que se espalha por vários países ou continentes'],['Notificação compulsória','Comunicação obrigatória de doenças e agravos às autoridades de saúde'],['Mortalidade infantil','Óbitos de menores de um ano para cada mil nascidos vivos'],['Saúde do trabalhador','Vigilância que detecta e controla riscos e agravos relacionados ao trabalho']]},
      {id:'m-pol7',nome:'Promoção da saúde e intersetorialidade',desc:'Promoção, prevenção, equidade e populações específicas.',nota:'Base: roteiro da Semana 7 (Política de Saúde). Confira a Política Nacional de Promoção da Saúde em Ferramentas › Normas.',pares:[['Promoção da saúde','Ações sobre os determinantes sociais para melhorar as condições de vida'],['Prevenção primária','Evita o aparecimento da doença, como a vacinação'],['Prevenção secundária','Detecta cedo a doença para tratar logo, como no rastreamento'],['Prevenção terciária','Reduz as sequelas e reabilita a pessoa que já adoeceu'],['Intersetorialidade','Articulação entre setores, como saúde, educação e assistência social'],['Ottawa','Carta de 1986 que definiu a promoção da saúde'],['Alma-Ata','Declaração de 1978 que defendeu a atenção primária e saúde para todos'],['Empoderamento','Ampliação da capacidade das pessoas de decidir sobre a própria saúde'],['PNPS','Política Nacional de Promoção da Saúde, que tem a intersetorialidade entre seus princípios'],['Populações específicas','Grupos com políticas próprias de saúde, como a população negra e a indígena'],['Equidade','Cuidado conforme a necessidade, com atenção a quem vive em maior vulnerabilidade'],['Rastreamento','Busca de doença em pessoas sem sintomas, exemplo de prevenção secundária'],['Vacinação','Exemplo clássico de prevenção primária'],['Reabilitação','Ação típica da prevenção terciária, para reduzir sequelas']]},
      {id:'m-pol8',nome:'Saúde digital, qualidade e humanização',desc:'Telessaúde, segurança do paciente, humanização e público-privado.',nota:'Base: roteiro da Semana 8 (Política de Saúde). Confira a legislação de telessaúde e a Política Nacional de Humanização na fonte.',pares:[['Telessaúde','Uso de tecnologias de informação e comunicação para ações de saúde à distância'],['Teleconsulta','Consulta realizada à distância, mediada por tecnologia'],['RNDS','Rede Nacional de Dados em Saúde, para troca de informações entre serviços'],['Segurança do paciente','Reduzir ao mínimo aceitável o risco de dano desnecessário durante o cuidado'],['Evento adverso','Incidente que resulta em dano ao paciente'],['Núcleo de Segurança','Instância do serviço que promove e acompanha as ações de segurança do paciente'],['Humanização','Política do SUS que valoriza usuários, trabalhadores e gestores'],['Acolhimento','Escuta qualificada e responsabilização pela necessidade de quem procura o serviço'],['Clínica ampliada','Cuidado que considera a pessoa, o contexto e a equipe, e não só a doença'],['Saúde suplementar','Setor privado de planos e seguros de saúde, regulado pela ANS'],['Participação complementar','Serviços privados integram o SUS por contrato ou convênio, com preferência aos filantrópicos']]},
      {id:'m-pol9',nome:'Ética, bioética e justiça distributiva',desc:'Princípios da bioética e teorias de justiça na saúde.',nota:'Base: roteiro da Semana 9 (Política de Saúde). Confira em Beauchamp e Childress e em um texto de bioética e justiça sanitária.',pares:[['Bioética','Reflexão ética sobre a vida e o cuidado com a saúde'],['Autonomia','Respeito à decisão da pessoa sobre o próprio cuidado'],['Beneficência','Agir em favor do bem do paciente'],['Não maleficência','Evitar causar dano ao paciente'],['Justiça','Distribuir benefícios e ônus de modo justo'],['Justiça distributiva','Distribuição justa dos recursos e dos serviços de saúde entre as pessoas'],['Utilitarismo','Prioriza a ação que traz o maior benefício para o maior número de pessoas'],['Rawls','Justiça como equidade: a desigualdade só se justifica se beneficiar os menos favorecidos'],['Libertarismo','Defende a liberdade individual e o mercado, com pouca intervenção do Estado'],['Igualitarismo','Defende acesso igual para todos, independentemente da condição'],['Judicialização','Busca de medicamentos e serviços por meio de ações na Justiça'],['Reserva do possível','Argumento de que o Estado só atende o que os recursos permitem']]},
      {id:'m-psicoter',nome:'Psicoterapia e ludoterapia',desc:'Modalidades, enquadre e autores sugeridos no guia.',nota:'Fonte: Do guia, autores sugeridos por abordagem. Confira o conceito na obra de cada autor.',pares:[['Psicoterapia individual','Atendimento de uma pessoa por vez'],['Psicoterapia de grupo','O processo grupal é o recurso terapêutico'],['Atendimento familiar','A família é a unidade atendida'],['Ludoterapia','Usa o brincar como forma de expressão da criança'],['Enquadre','Condições do atendimento: horário, duração, honorários e sigilo'],['Vínculo','Relação de confiança entre terapeuta e paciente'],['Yalom e Leszcz','Psicoterapia de grupo: teoria e prática'],['Zimerman','Fundamentos básicos das grupoterapias'],['Axline','Ludoterapia: a dinâmica interior da criança']]},
      {id:'m-diag',nome:'Psicodiagnóstico e avaliação',desc:'Etapas, instrumentos e normas da avaliação psicológica.',nota:'Fonte: edital e guia. Confira a Resolução CFP 31/2022 e o SATEPSI.',pares:[['Psicodiagnóstico','Processo que integra entrevistas, observação e testes'],['Entrevista','Coleta da queixa e da história, base do processo'],['Observação lúdica','Observação do brincar, muito usada com crianças'],['Teste projetivo','Material pouco estruturado, interpretado pelas respostas da pessoa'],['Teste psicomotor','Avalia habilidades motoras e coordenação'],['Teste de inteligência','Avalia o nível intelectual'],['SATEPSI','Sistema do CFP que informa se um teste está aprovado para uso profissional'],['Devolutiva','Retorno dos resultados à pessoa avaliada ou ao responsável'],['Validade','O teste mede aquilo a que se propõe'],['Precisão','Consistência dos resultados do teste em medidas repetidas']]},
      {id:'m-port',nome:'Português: texto e gramática',desc:'Conceitos de interpretação, semântica e gramática do edital.',nota:'Base: temas de Português do roteiro. Confira numa gramática de referência.',pares:[['Sinônimo','Palavra de sentido semelhante'],['Antônimo','Palavra de sentido oposto'],['Sentido figurado','Uso da palavra fora do seu significado literal'],['Pressuposto','Informação implícita que o enunciado assume como verdadeira'],['Subentendido','Ideia que o leitor infere, sem que esteja dita'],['Concordância verbal','Ajuste do verbo ao sujeito, em número e pessoa'],['Regência verbal','Relação do verbo com o seu complemento, com ou sem preposição'],['Colocação pronominal','Posição do pronome oblíquo átono: próclise, ênclise ou mesóclise'],['Crase','Fusão da preposição a com o artigo a ou com certos pronomes']]},
      {id:'m-ptexto',nome:'Interpretação e sentido',desc:'Sentido das palavras e leitura do texto.',nota:'Base: temas de Português das semanas 1 e 2. Confira numa gramática de referência.',pares:[['Denotação','Sentido literal, o de dicionário'],['Conotação','Sentido figurado, que depende do contexto'],['Polissemia','Presença de vários sentidos numa mesma palavra'],['Homonímia','Palavras de mesma forma e sentidos sem relação entre si'],['Paronímia','Palavras de forma parecida e sentidos diferentes'],['Ambiguidade','Trecho que admite mais de uma interpretação'],['Tese','Ideia central que o autor defende'],['Argumento','Razão apresentada para sustentar a ideia central'],['Ironia','Dizer o contrário do que se pensa, com intenção crítica'],['Metáfora','Comparação implícita, sem conectivo comparativo']]},
      {id:'m-ppont',nome:'Pontuação',desc:'Para que serve cada sinal.',nota:'Base: temas de Português das semana 3. Confira numa gramática de referência.',pares:[['Vírgula','Separa itens de uma enumeração e isola o aposto'],['Ponto e vírgula','Pausa intermediária, usada para separar itens longos de uma lista'],['Dois-pontos','Introduzem enumeração, explicação ou citação'],['Travessão','Marca a fala em diálogos ou isola uma explicação'],['Aspas','Marcam citação, estrangeirismo ou ironia'],['Parênteses','Isolam uma informação acessória'],['Reticências','Indicam interrupção ou suspensão do pensamento'],['Aposto','Termo que explica outro e vem separado por vírgulas'],['Vocativo','Termo que chama o interlocutor e vem separado por vírgulas']]},
      {id:'m-pclasses',nome:'Classes de palavras',desc:'Função de cada classe gramatical.',nota:'Base: temas de Português das semanas 4 e 5. Confira numa gramática de referência.',pares:[['Substantivo','Nomeia seres, lugares, sentimentos e ideias'],['Adjetivo','Caracteriza o substantivo'],['Numeral','Indica quantidade ou posição em uma série'],['Artigo','Determina o substantivo de forma definida ou indefinida'],['Pronome','Substitui o substantivo ou o acompanha'],['Verbo','Indica ação, estado ou fenômeno e se flexiona em tempo e modo'],['Advérbio','Indica circunstância (lugar, tempo, modo) e modifica verbo, adjetivo ou palavra da mesma classe'],['Preposição','Palavra invariável que liga termos e estabelece relação entre eles'],['Conjunção','Palavra invariável que liga orações ou termos de mesma função']]},
      {id:'m-pconc',nome:'Concordância',desc:'Regras de concordância verbal e nominal.',nota:'Base: temas de Português das semana 6. Confira numa gramática de referência.',pares:[['Sujeito composto','Em regra, leva o verbo ao plural'],['Haver (existir)','No sentido de existir, o verbo fica sempre no singular'],['Fazer (tempo)','Indicando tempo decorrido, o verbo fica no singular'],['Concordância nominal','Artigo, adjetivo, pronome e numeral ajustam-se ao substantivo'],['Pronome de tratamento','Leva o verbo para a terceira pessoa'],['Se apassivador','O verbo concorda com o sujeito, que é o paciente da ação'],['Índice de indeterminação','Com verbo sem objeto direto, deixa o verbo no singular'],['Obrigado','Concorda com o gênero de quem agradece'],['Meio (advérbio)','Invariável: não flexiona em gênero nem em número']]},
      {id:'m-preg',nome:'Regência verbal',desc:'Qual preposição cada verbo pede.',nota:'Base: temas de Português das semana 7. Confira numa gramática de referência.',pares:[['Assistir (ver)','Pede a preposição a: o complemento é o que se vê'],['Aspirar (desejar)','Pede a preposição a: o complemento é o objetivo'],['Aspirar (respirar)','Não pede preposição: o complemento é o ar ou o cheiro'],['Preferir','Pede a preposição a para o termo preterido'],['Chegar','Pede a preposição a para o destino'],['Implicar (acarretar)','Não pede preposição: é transitivo direto'],['Informar','Aceita duas construções: o fato a alguém, ou alguém do fato'],['Obedecer','Pede a preposição a: o complemento é a ordem ou quem manda']]},
      {id:'m-pcrase',nome:'Crase e colocação pronominal',desc:'Quando há crase e onde fica o pronome.',nota:'Base: temas de Português das semana 8. Confira numa gramática de referência.',pares:[['Crase','Fusão da preposição a com o artigo a'],['Antes de verbo','Não ocorre crase'],['Antes de masculino','Em regra, não ocorre crase'],['Horas','Ocorre crase quando a hora é determinada'],['Pronome pessoal','Não ocorre crase antes dele'],['Próclise','Pronome antes do verbo'],['Ênclise','Pronome depois do verbo'],['Mesóclise','Pronome no meio do verbo, usada no futuro'],['Palavra negativa','Atrai o pronome para antes do verbo'],['Início de frase','Não se começa com pronome oblíquo átono']]}
    ],
    tri:[
      {id:'t-raps',nome:'Componentes da RAPS',desc:'Em que componente fica cada ponto de atenção.',nota:'Fonte: Portaria 3.088/2011, hoje na Consolidação GM/MS 3/2017.',
        bins:()=>[{id:'ab',t:'Atenção básica'},{id:'es',t:'Especializada'},{id:'rt',t:'Residencial transitório'},{id:'de',t:'Desinstitucionalização'}],
        itens:()=>[['Unidade Básica de Saúde','ab'],['Consultório na Rua','ab'],['Centro de Convivência','ab'],['CAPS I','es'],['CAPS III','es'],['CAPS AD','es'],['CAPS infantojuvenil','es'],['Unidade de Acolhimento adulto','rt'],['Unidade de Acolhimento infantojuvenil','rt'],['Comunidade terapêutica','rt'],['Serviço Residencial Terapêutico','de'],['Programa de Volta para Casa','de']].map(x=>({t:x[0],b:x[1]}))},
      {id:'t-interna',nome:'Tipos de internação',desc:'Voluntária, involuntária ou compulsória.',nota:'Fonte: Lei 10.216/2001, arts. 6º a 9º.',
        bins:()=>[{id:'v',t:'Voluntária'},{id:'i',t:'Involuntária'},{id:'c',t:'Compulsória'}],
        itens:()=>[['Com o consentimento do usuário','v'],['Paciente assina que optou pelo tratamento','v'],['Alta a pedido escrito do próprio paciente','v'],['Sem consentimento, a pedido de terceiro','i'],['Comunicação ao Ministério Público em 72 horas','i'],['Término por pedido escrito do familiar ou responsável','i'],['Determinada pela Justiça','c'],['Juiz considera a segurança do estabelecimento','c']].map(x=>({t:x[0],b:x[1]}))},
      {id:'t-eca',nome:'Medidas do ECA',desc:'Protetiva ou socioeducativa.',nota:'Fonte: ECA, arts. 101 e 112.',
        bins:()=>[{id:'p',t:'Protetiva (art. 101)'},{id:'s',t:'Socioeducativa (art. 112)'}],
        itens:()=>[['Encaminhamento aos pais com termo de responsabilidade','p'],['Orientação e apoio temporários','p'],['Matrícula e frequência obrigatórias','p'],['Acolhimento institucional','p'],['Colocação em família substituta','p'],['Advertência','s'],['Obrigação de reparar o dano','s'],['Prestação de serviços à comunidade','s'],['Liberdade assistida','s'],['Semiliberdade','s'],['Internação','s']].map(x=>({t:x[0],b:x[1]}))},
      {id:'t-testes',nome:'Tipos de teste psicológico',desc:'Projetivo, de inteligência ou psicomotor.',nota:'Confira a classificação de cada instrumento no SATEPSI.',
        bins:()=>[{id:'pj',t:'Projetivo'},{id:'in',t:'Nível intelectual'},{id:'pm',t:'Psicomotor'}],
        itens:()=>[['Rorschach','pj'],['TAT','pj'],['HTP (Casa-Árvore-Pessoa)','pj'],['Pirâmides Coloridas de Pfister','pj'],['WISC','in'],['WAIS','in'],['Matrizes Progressivas de Raven','in'],['Bateria Psicomotora de Fonseca','pm'],['Escala de Desenvolvimento Motor','pm'],['Teste de Oseretsky','pm']].map(x=>({t:x[0],b:x[1]}))},
      {id:'t-metodos',nome:'Métodos de pesquisa',desc:'Experimental ou não experimental?',nota:'Confira em Cozby, Métodos de pesquisa em ciências do comportamento.',
        bins:()=>[{id:'ex',t:'Experimental'},{id:'ne',t:'Não experimental'}],
        itens:()=>[['Experimento de laboratório','ex'],['Grupos com randomização e grupo controle','ex'],['Manipulação da variável independente','ex'],['Estudo de caso','ne'],['Levantamento por questionário','ne'],['Observação naturalística','ne'],['Estudo correlacional','ne'],['Análise de prontuários','ne']].map(x=>({t:x[0],b:x[1]}))},
      {id:'t-sentido',nome:'Sentido próprio ou figurado',desc:'Em cada frase, a palavra está no sentido próprio ou no figurado?',nota:'Confira numa gramática de referência.',
        bins:()=>[{id:'pr',t:'Sentido próprio'},{id:'fi',t:'Sentido figurado'}],
        itens:()=>[['Ele tem um coração de pedra','fi'],['A pedra caiu no rio','pr'],['Estou morrendo de fome','fi'],['O paciente morreu na UTI','pr'],['Chovia canivetes','fi'],['Choveu forte ontem','pr'],['Ela é uma raposa nos negócios','fi'],['A raposa foi vista na mata','pr']].map(x=>({t:x[0],b:x[1]}))}
    ]
  },
  g:null, prev:null, _to:null, _iv:null, _iv2:null, ac:null,
  COR:['#8C7BFF','#5BE3F0','#FFC857','#FF9BD2'], LIME:'#D4F25A', CORAL:'#FF6B6B',
  IC:{
    heart:'<path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.4 3 5 6.300 5c2 0 3.500 1.100 5.700 3.400C14.200 6.100 15.700 5 17.700 5 21 5 22.800 8.400 21.500 11.800 19.500 16.400 12 21 12 21z"/>',
    flame:'<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.500 2-4.500.2 1.500 1 2.500 2 2.500C10.500 8.500 10.500 5 12 2z"/>',
    star:'<path d="M12 2.500l2.900 6.200 6.800.8-5 4.700 1.300 6.700L12 17.500 6 20.900l1.300-6.700-5-4.700 6.800-.8z"/>',
    play:'<path d="M8 5.500v13l11-6.500z"/>', check:'<path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  svg(n,cls){ return '<svg class="jg-i '+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">'+Jg.IC[n]+'</svg>'; },
  achar(tipo,id){ return Jg.lista(tipo).find(x=>x.id===id); },
  shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const t=a[i]; a[i]=a[j]; a[j]=t; } return a; },
  est(){ const d=Store.data, j=d.jogos=(d.jogos&&typeof d.jogos==='object'&&!Array.isArray(d.jogos))?d.jogos:{};
    if(typeof j.xp!=='number') j.xp=0; if(typeof j.n!=='number') j.n=0;
    if(!j.dias||typeof j.dias!=='object') j.dias={}; if(!j.rec||typeof j.rec!=='object') j.rec={}; return j; },
  nivel(){ const xp=Jg.est().xp; return {n:Math.floor(xp/200)+1, r:xp%200}; },
  seq(){ const dias=Jg.est().dias, t=D.today(), d=new Date(t.getFullYear(),t.getMonth(),t.getDate()); if(!dias[D.iso(d)]) d.setDate(d.getDate()-1);
    let n=0; while(dias[D.iso(d)]&&n<1000){ n++; d.setDate(d.getDate()-1); } return n; },
  grava(id,valor,menor,xp){ const j=Jg.est(), h=D.iso(D.today()); j.xp+=xp; j.n++; j.dias[h]=(j.dias[h]||0)+1;
    const r=j.rec[id]; const novo=!r||(menor?valor<r.v:valor>r.v); if(novo) j.rec[id]={v:valor,menor:!!menor}; Store.save(); return novo&&!!r; },
  recTxt(tipo,id){ if(tipo==='duelo') return Jg.dueTxt(id); const r=Jg.est().rec[id]; if(!r) return 'Ainda sem partidas'; return 'Melhor: '+(tipo==='tri'||tipo==='ter'||tipo==='for'||tipo==='des'||tipo==='qso'?D.plural(r.v,'acerto','acertos'):D.plural(r.v,'erro','erros')); },

  /* mancha de tinta: metade esquerda sorteada e espelhada */
  mancha(seed,fill,op,at){ let s=(seed*7919+13)%233280||1; const r=()=>{ s=(s*9301+49297)%233280; return s/233280; }, n=7, pts=[];
    for(let i=0;i<n;i++) pts.push([50-(5+r()*40), 8+i*(84/(n-1))+(r()-.5)*7]);
    let d='M50 '+(pts[0][1]-5).toFixed(1)+' L'+pts[0][0].toFixed(1)+' '+pts[0][1].toFixed(1);
    for(let i=1;i<n;i++) d+=' Q'+pts[i-1][0].toFixed(1)+' '+pts[i-1][1].toFixed(1)+' '+((pts[i-1][0]+pts[i][0])/2).toFixed(1)+' '+((pts[i-1][1]+pts[i][1])/2).toFixed(1);
    d+=' L'+pts[n-1][0].toFixed(1)+' '+pts[n-1][1].toFixed(1)+' L50 '+(pts[n-1][1]+5).toFixed(1)+'Z';
    let sp=''; for(let i=0;i<3;i++){ const cx=(6+r()*16).toFixed(1), cy=(10+r()*80).toFixed(1), rr=(1.5+r()*3).toFixed(1); sp+='<circle cx="'+cx+'" cy="'+cy+'" r="'+rr+'"/><circle cx="'+(100-cx).toFixed(1)+'" cy="'+cy+'" r="'+rr+'"/>'; }
    return '<svg viewBox="0 0 100 100" aria-hidden="true" '+(at||'')+'><g fill="'+fill+'" opacity="'+op+'"><path d="'+d+'"/><path d="'+d+'" transform="translate(100 0) scale(-1 1)"/>'+sp+'</g></svg>'; },
  som(t){ if(Store.data.config.sons===false) return; try{ if(!Jg.ac){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; Jg.ac=new AC(); } const a=Jg.ac; if(a.resume) a.resume();
      const sq={ok:[[660,0],[990,.09]],no:[[196,0],[147,.1]],fim:[[523,0],[659,.1],[784,.2],[1047,.3]],tick:[[440,0]],vai:[[880,0]]}[t]||[];
      sq.forEach(([f,d])=>{ const o=a.createOscillator(), g=a.createGain(), st=a.currentTime+d; o.type=t==='no'?'sawtooth':'sine'; o.frequency.value=f;
        g.gain.setValueAtTime(.0001,st); g.gain.exponentialRampToValueAtTime(.07,st+.01); g.gain.exponentialRampToValueAtTime(.0001,st+.2); o.connect(g); g.connect(a.destination); o.start(st); o.stop(st+.22); }); }catch(e){} },
  burst(el,n){ const o=document.getElementById('jogo'); if(!o||!el) return; const r=el.getBoundingClientRect(), cs=[Jg.LIME,'#8C7BFF','#5BE3F0','#FFC857','#FFFFFF'];
    for(let i=0;i<(n||14);i++){ const s=document.createElement('i'), a=Math.random()*6.283, d=45+Math.random()*80; s.className='jg-p';
      s.style.cssText='left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px;--dx:'+Math.round(Math.cos(a)*d)+'px;--dy:'+Math.round(Math.sin(a)*d)+'px;background:'+cs[i%cs.length]+';animation-delay:'+Math.round(Math.random()*70)+'ms';
      o.appendChild(s); setTimeout(()=>s.remove(),950); } },

  /* ---------- entrada (dentro das abas) ---------- */
  artMem(){ return '<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><g transform="rotate(-11 112 78)"><rect x="70" y="22" width="84" height="110" rx="14" fill="#5F46E7" stroke="rgba(255,255,255,.35)" stroke-width="2"/>'+Jg.mancha(5,'#fff',.92,'x="82" y="48" width="60" height="60"')+'</g>'+
      '<g><rect x="118" y="12" width="84" height="110" rx="14" fill="#fff"/><rect x="132" y="34" width="46" height="8" rx="4" fill="#140D3F"/><rect x="132" y="52" width="56" height="6" rx="3" fill="#C9C2F5"/><rect x="132" y="66" width="40" height="6" rx="3" fill="#C9C2F5"/></g>'+
      '<g transform="rotate(11 208 80)"><rect x="168" y="26" width="84" height="110" rx="14" fill="#D4F25A"/><path d="M194 80l11 11 22-24" fill="none" stroke="#140D3F" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g></svg>'; },
  artTri(){ const t=(x,y,w,c)=>'<rect x="'+x+'" y="'+(y-34)+'" width="3" height="30" rx="1.500" fill="'+c+'" opacity=".35"/><rect x="'+(x+w-3)+'" y="'+(y-34)+'" width="3" height="30" rx="1.500" fill="'+c+'" opacity=".35"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="26" rx="9" fill="#fff"/><rect x="'+(x+10)+'" y="'+(y+9)+'" width="'+(w-28)+'" height="7" rx="3.500" fill="#140D3F"/>';
    return '<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice">'+t(40,44,78,'#8C7BFF')+t(138,70,84,'#5BE3F0')+t(236,38,64,'#FFC857')+
      '<path d="M18 150v-26a10 10 0 0 1 10-10h74a10 10 0 0 1 10 10v26z" fill="#8C7BFF"/><path d="M118 150v-26a10 10 0 0 1 10-10h74a10 10 0 0 1 10 10v26z" fill="#5BE3F0"/><path d="M218 150v-26a10 10 0 0 1 10-10h74a10 10 0 0 1 10 10v26z" fill="#FFC857"/></svg>'; },
  hero(){ const nv=Jg.nivel(), sq=Jg.seq(), C=2*Math.PI*44, falta=200-nv.r;
    return '<section class="jh"><div class="jh-art" aria-hidden="true">'+Jg.mancha(11,'#fff',.1)+'</div><div class="jh-ring" role="img" aria-label="Nível '+nv.n+', '+nv.r+' de 200 XP"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="b"/><circle cx="50" cy="50" r="44" class="f" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-nv.r/200)).toFixed(1)+'"/></svg><b>'+nv.n+'</b></div>'+
      '<div class="jh-t"><h2>Nível '+nv.n+'</h2><p>Faltam '+falta+' XP para o nível '+(nv.n+1)+'.</p></div>'+
      '<div class="jh-s">'+Jg.svg('flame','jh-fl'+(sq?' on':''))+'<div><b>'+sq+'</b><span>'+(sq===1?'dia seguido':'dias seguidos')+'</span></div></div></section>'; },
  tile(tipo){ const mem=tipo==='mem';
    return '<section class="jt jt-'+tipo+'"><div class="jt-art" aria-hidden="true">'+(mem?Jg.artMem():Jg.artTri())+'</div><div class="jt-b"><h3>'+(mem?'Memória':'Triagem')+'</h3>'+
      '<p>'+(mem?'Vire as cartas e junte cada termo à sua definição. Menos erros, mais XP.':'Os termos caem e você os joga na caixa certa. A cada acerto, mais rápido.')+'</p><ul>'+
      Jg.SETS[tipo].map(s=>'<li><button type="button" class="jp" data-jg="abrir:'+tipo+':'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt(tipo,s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul></div></section>'; },

  /* ---------- sobreposição do jogo ---------- */
  abre(titulo,sub){ Jg.fecha(true); Jg.prev=document.activeElement; const o=document.createElement('div'); o.id='jogo'; o.className='jg'; o.setAttribute('role','dialog'); o.setAttribute('aria-modal','true'); o.setAttribute('aria-label',titulo+': '+sub);
    o.innerHTML='<div class="jg-h"><div class="jg-ht"><h2>'+UI.esc(titulo)+'</h2><span>'+UI.esc(sub)+'</span></div><span class="jg-xp" id="jg-xp"></span><button type="button" class="jg-p" id="jg-pb" data-jg="pausa" aria-label="Pausar o jogo">'+Jg.svg('pause')+'Pausar</button><button type="button" class="jg-x" data-jg="x">Sair</button></div><div class="jg-b" id="jg-b"></div>';
    document.body.appendChild(o); document.body.style.overflow='hidden'; Jg.xpTxt(); },
  xpTxt(){ const e=document.getElementById('jg-xp'); if(e) e.textContent=Jg.est().xp+' XP'; },
  tela(html,fixo){ const b=document.getElementById('jg-b'); if(!b) return; b.className='jg-b'+(fixo?' jg-fix':''); b.innerHTML=html; b.scrollTop=0; const f=b.querySelector('[data-foco]'); if(f) f.focus(); },
  fecha(silencio){ const g=Jg.g; if(g&&g.raf) cancelAnimationFrame(g.raf); clearTimeout(Jg._to); clearInterval(Jg._iv); clearInterval(Jg._iv2); Jg.g=null; const o=document.getElementById('jogo'); if(o) o.remove(); document.body.style.overflow='';
    if(!silencio){ if(Jg.prev&&Jg.prev.focus&&document.contains(Jg.prev)) Jg.prev.focus(); if(S.tab==='jogos') App.render(true); } },
  act(a){ const p=a.split(':'), c=p[0];
    if(c==='abrir'){ const s=Jg.achar(p[1],p[2]); if(!s) return; Jg.som('tick'); Jg.abre(Jg.NOME[p[1]],s.nome); Jg.INI(p[1],s); }
    else if(c==='ini'){ const s=Jg.achar(p[1],p[2]); if(!s) return; Jg.abre(Jg.NOME[p[1]],s.nome); Jg.INI(p[1],s); }
    else if(c==='x') Jg.fecha(); else if(c==='pausa') Jg.pausa(); else if(c==='retoma') Jg.retoma();
    else if(c==='c') Jg.memVira(+p[1]);
    else if(c==='mc') Jg.memSegue();
    else if(c==='b') Jg.triEscolhe(+p[1]);
    else if(c==='o') Jg.ordToca(+p[1]); else if(c==='conf') Jg.ordConfere(); else if(c==='nota') Jg.ordNota(); else if(c==='t') Jg.terResp(+p[1]); else if(c==='cartao') Jg.terCartoes(); else if(c==='tcont') Jg.terSegue();
    else if(c==='p') Jg.quaPick(+p[1]); else if(c==='s') Jg.quaSlot(+p[1]); else if(c==='qc') Jg.quaConfere(); else if(c==='qf') Jg.quaCartoes(); else if(c==='irq') App.go('ferramentas','quadros'); else if(c==='l') Jg.forTecla(p[1]); else if(c==='ff') Jg.forCartoes(); else if(c==='dsort') Jg.dueSorteio(); else if(c==='kc') Jg.cacCel(+p[1]); else if(c==='kd') Jg.cacDica(); else if(c==='cc') Jg.cacCartoes(); else if(c==='d') Jg.desResp(+p[1]); else if(c==='qso') Jg.qsoResp(+p[1]); else if(c==='qsm') Jg.qsoMais(); else if(c==='qsc') Jg.qsoSegue(); else if(c==='fav') Jg.favTroca(p[1],p[2]); },
  /* tela final comum: estrelas, XP animado, barra de nível, o que rever */
  fimTela(o){ try{ const j=Jg.est(), k=String(o.de).split(':')[1]; j.est=j.est||{}; if(k&&(j.est[k]||0)<o.est){ j.est[k]=o.est; Store.save(); } }catch(e){} const nvD=Jg.nivel(), A=o.antes, mesmo=A.n===nvD.n; Jg.som('fim');
    Jg.tela('<div class="jg-fim"><div class="jg-est" role="img" aria-label="'+o.est+' de 3 estrelas">'+[1,2,3].map(n=>'<span class="'+(n<=o.est?'on':'')+'" style="--d:'+(n*240)+'ms">'+Jg.svg('star')+'</span>').join('')+'</div>'+
      '<h3 class="jg-ft">'+UI.esc(o.titulo)+'</h3>'+(o.rec?'<span class="jg-rec">Novo recorde</span>':'')+
      '<div class="jg-xpn"><span>+</span><b id="jg-xn">0</b><span>XP</span></div>'+
      '<div class="jg-lv"><div class="jg-lvh"><span>Nível '+nvD.n+'</span><span>'+nvD.r+' de 200 XP</span></div><div class="jg-barra"><i id="jg-lb" style="width:'+(mesmo?A.r/2:0)+'%"></i></div>'+(mesmo?'':'<p class="jg-up">Você subiu para o nível '+nvD.n+'.</p>')+'</div>'+
      '<ul class="jg-sts">'+o.stats.map(x=>'<li><b>'+x[1]+'</b><span>'+x[0]+'</span></li>').join('')+'</ul>'+
      (o.rever?'<h4 class="jg-rt">'+UI.esc(o.reverT)+'</h4><ul class="jg-rv">'+o.rever+'</ul>':'')+
      '<p class="jg-nota">'+UI.esc(o.nota)+'</p><div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="ini:'+o.de+'">Jogar de novo</button>'+(o.extra||'')+'<button type="button" class="jg-btn g" data-jg="x">Voltar aos jogos</button></div></div>');
    Jg.xpTxt(); setTimeout(()=>{ const b=document.getElementById('jg-lb'); if(b) b.style.width=(nvD.r/2)+'%'; },80);
    let v=0; const el=document.getElementById('jg-xn'); clearInterval(Jg._iv2); Jg._iv2=setInterval(()=>{ v=Math.min(o.xp,v+Math.max(1,Math.round(o.xp/22))); if(el) el.textContent=v; if(v>=o.xp) clearInterval(Jg._iv2); },35);
    const es=document.querySelector('.jg-est'); if(es) Jg.burst(es,18); },
  /* ---------- TRIAGEM ---------- */
  triIni(s){ const bins=s.bins(), itens=Jg.rod(s.id,s.itens(),20,x=>x.t), cols=bins.length>3?(window.innerWidth>=600?bins.length:2):bins.length;
    Jg.g={tipo:'tri',s:s,bins:bins,fila:itens,i:0,vidas:3,ac:0,seq:0,mseq:0,err:[],dur:11000,p:0,pausa:true,last:null,raf:0,antes:Jg.nivel()};
    Jg.tela('<div class="jg-hud"><span class="jg-vd" id="jg-v" role="img"></span><span class="jg-cb" id="jg-cb" hidden></span><span class="jg-chip" id="jg-n"></span></div>'+
      '<p class="jg-dica" id="jg-m" role="status" aria-live="polite"></p>'+
      '<div class="jg-campo" id="jg-campo" style="--n:'+cols+'"><div class="jg-item" id="jg-it"></div><div class="jg-cd" id="jg-cd" aria-hidden="true"></div></div>'+
      '<div class="jg-bins" style="--n:'+cols+'">'+bins.map((b,k)=>'<button type="button" class="jg-bin" id="jg-bin'+k+'" data-jg="b:'+k+'" style="--c:'+Jg.COR[k%4]+'"><kbd aria-hidden="true">'+(k+1)+'</kbd><span>'+UI.esc(b.t)+'</span></button>').join('')+'</div>',true);
    Jg.triHud(); Jg.triItem(); Jg.contagem(['3','2','1','Vai'],0); },
  contagem(a,i){ const g=Jg.g, e=document.getElementById('jg-cd'); if(!g||g.tipo!=='tri'||!e) return;
    if(i>=a.length){ e.textContent=''; g.pausa=false; g.last=null; g.raf=requestAnimationFrame(Jg.triLoop); return; }
    e.textContent=a[i]; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); Jg.som(i<3?'tick':'vai'); Jg._to=Jg.to(()=>Jg.contagem(a,i+1),i<3?700:450); },
  triHud(){ const g=Jg.g; document.getElementById('jg-v').innerHTML=[0,1,2].map(k=>Jg.svg('heart',k<g.vidas?'':'x')).join(''); document.getElementById('jg-v').setAttribute('aria-label',D.plural(g.vidas,'vida','vidas'));
    document.getElementById('jg-n').textContent=g.i>=g.fila.length?'Termo '+(g.nb||g.fila.length)+' de '+(g.nb||g.fila.length):Jg.posTxt(g,'Termo');
    const cb=document.getElementById('jg-cb'); if(g.seq>=2){ cb.hidden=false; cb.innerHTML=Jg.svg('flame')+'Sequência x'+g.seq; cb.classList.remove('pop'); void cb.offsetWidth; cb.classList.add('pop'); } else cb.hidden=true; },
  triItem(){ const g=Jg.g, e=document.getElementById('jg-it'); e.textContent=g.fila[g.i].t; e.className='jg-item'; void e.offsetWidth; e.className='jg-item pop'; g.p=0; g.extra=Math.min(3500,Math.max(0,g.fila[g.i].t.length-15)*70); e.style.visibility=''; Jg.triMove(); },
  triMove(){ const g=Jg.g, c=document.getElementById('jg-campo'), e=document.getElementById('jg-it'); if(!c||!e) return; e.style.transform='translateY('+Math.round(g.p*Math.max(0,c.clientHeight-e.offsetHeight-6))+'px)'; e.classList.toggle('urg',g.p>.72); },
  triLoop(ts){ const g=Jg.g; if(!g||g.tipo!=='tri') return; if(Jg.pz){ g.last=null; g.raf=requestAnimationFrame(Jg.triLoop); return; } if(g.last==null) g.last=ts; const dt=Math.min(100,ts-g.last); g.last=ts;
    if(!g.pausa){ g.p+=dt/(g.dur+(g.extra||0)); if(g.p>=1){ Jg.triErra(-1); } else Jg.triMove(); } if(Jg.g===g) g.raf=requestAnimationFrame(Jg.triLoop); },
  triEscolhe(k){ const g=Jg.g; if(!g||g.tipo!=='tri'||g.pausa||Jg.pz||!g.bins[k]) return; const it=g.fila[g.i], bin=document.getElementById('jg-bin'+k);
    if(it.b===g.bins[k].id){ if(!it.re) g.ac++; g.seq++; g.mseq=Math.max(g.mseq,g.seq); g.dur=Math.max(4500,g.dur*0.95); const m=document.getElementById('jg-m'); m.className='jg-dica ok'; m.innerHTML=Jg.svg('check','jg-ck')+'<span>'+UI.esc(it.t)+' → <b>'+UI.esc(g.bins[k].t)+'</b></span>';
      Jg.som('ok'); Jg.burst(bin,12); bin.classList.remove('hit'); void bin.offsetWidth; bin.classList.add('hit'); g.pausa=true; document.getElementById('jg-it').style.visibility='hidden'; Jg.triHud(); Jg._to=Jg.to(()=>Jg.triSegue(g),900); }
    else Jg.triErra(k); },
  triErra(k){ const g=Jg.g, it=g.fila[g.i], certo=g.bins.findIndex(b=>b.id===it.b); g.pausa=true; g.vidas--; g.seq=0; g.ne=(g.ne||0)+1; if(!it.re) g.err.push(it); const vol=g.vidas>0&&Jg.retorna(g,it); Jg.triHud(); Jg.som('no');
    const m=document.getElementById('jg-m'); m.className='jg-dica no'; m.style.flexWrap='wrap'; m.innerHTML='<span style="flex:1 1 200px">'+(k<0?'Tempo esgotado. ':'Errou. ')+UI.esc(it.t)+' → <b>'+UI.esc(g.bins[certo].t)+'</b>'+''+'</span>';
    const e=document.getElementById('jg-bin'+certo), st=document.getElementById('jg-campo'); if(e) e.classList.add('certo'); if(st){ st.classList.remove('sk'); void st.offsetWidth; st.classList.add('sk'); }
    document.getElementById('jg-it').style.visibility='hidden';
    Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; m.className='jg-dica'; m.textContent=''; if(e) e.classList.remove('certo'); if(g.vidas<=0) return Jg.triFim(); Jg.triSegue(g); },3000); },
  triSegue(g){ if(Jg.g!==g) return; if(++g.i>=g.fila.length){ Jg.triHud(); return Jg.triFim(); } g.pausa=false; g.last=null; Jg.triHud(); Jg.triItem(); },
  triFim(){ const g=Jg.g; if(!g) return; cancelAnimationFrame(g.raf); const xp=g.ac*3+Math.min(10,g.mseq)+(g.vidas>0?10:0), pct=g.ac/(g.nb||g.fila.length), est=g.vidas>0&&pct>=.85?3:pct>=.6?2:1, rec=Jg.grava(g.s.id,g.ac,false,xp); Jg.g=null;
    const bins=g.s.bins();
    Jg.fimTela({titulo:g.vidas>0?(est===3?'Triagem perfeita':'Rodada completa'):'Fim das vidas',est:est,xp:xp,rec:rec,antes:g.antes,de:'tri:'+g.s.id,nota:g.s.nota,reverT:g.err.length?'Para rever':'',
      stats:[['acertos',g.ac],['erros',g.ne||0],['maior sequência','x'+g.mseq]],
      rever:g.err.map(it=>{ const bi=bins.findIndex(b=>b.id===it.b); return '<li style="--c:'+Jg.COR[bi%4]+'"><b>'+UI.esc(it.t)+'</b><span>'+UI.esc(bins[bi].t)+'</span></li>'; }).join('')}); }
};
/* ===== ORDEM CERTA: toque em dois itens para trocá-los; o que está no lugar fica travado ===== */
Jg.NOME={mem:'Memória',tri:'Triagem',ord:'Ordem certa',ter:'Escolha certa',qua:'Quebra-cabeça',for:'Forca do edital',cac:'Caça-palavras',duelo:'Duelo'};
Jg.lista=function(t){ return t==='duelo'?Jg.dueSets():t==='cac'?Jg.cacSets():t==='ord'?Jg.ordSets():t==='ter'?Jg.terSets():t==='qua'?Jg.quaSets():t==='for'?Jg.forSets():Jg.SETS[t]; };
/* rodízio: sorteia primeiro o que apareceu menos vezes, para o conteúdo não se repetir antes da hora */
Jg.rod=function(id,itens,n,chave){ const j=Jg.est(); j.vis=j.vis||{}; const V=j.vis[id]=j.vis[id]||{};
  const L=Jg.shuffle(itens.slice()).sort((a,b)=>(V[chave(a)]||0)-(V[chave(b)]||0)).slice(0,n);
  L.forEach(x=>{ V[chave(x)]=(V[chave(x)]||0)+1; }); Store.save(); return Jg.shuffle(L); };
Jg.INI=function(t,s){ return ({mem:Jg.memIni,tri:Jg.triIni,ord:Jg.ordIni,ter:Jg.terIni,qua:Jg.quaIni,for:Jg.forIni,cac:Jg.cacIni,duelo:Jg.dueIni})[t](s); };
Jg.ORD=[
  {id:'o-socio',nome:'Medidas socioeducativas',desc:'Na ordem em que aparecem no art. 112 do ECA, da advertência à internação.',nota:'Fonte: ECA, art. 112, I a VI.',a:'esp-eca',itens:()=>['Advertência','Obrigação de reparar o dano','Prestação de serviços à comunidade','Liberdade assistida','Semiliberdade','Internação'].map((t,i)=>({t:t,d:'',rev:'Inciso '+['I','II','III','IV','V','VI'][i]}))},
  {id:'o-piaget',nome:'Estágios de Piaget',desc:'Do nascimento à adolescência.',nota:'Idades aproximadas.',a:'esp-desenvolvimento',itens:()=>[['Sensório-motor','0 a 2 anos'],['Pré-operatório','2 a 7 anos'],['Operatório concreto','7 a 11 anos'],['Operatório formal','a partir dos 11 ou 12 anos']].map(e=>({t:e[0],d:'',rev:e[1]}))},
  {id:'o-marcos',nome:'Marcos legais, em ordem cronológica',desc:'Da Constituição à consolidação das normas de rede.',nota:'As datas de publicação não vêm do guia: confira cada uma no texto vigente, em Ferramentas › Normas.',a:'pol-marcos',
    itens:()=>[['Constituição Federal','05/10/1988'],['Lei 8.080/1990','19/09/1990'],['Lei 8.142/1990','28/12/1990'],['Lei 10.216/2001','06/04/2001'],['Portaria 336/2002','19/02/2002'],['Decreto 7.508/2011','28/06/2011'],['Portaria 3.088/2011','23/12/2011'],['Portaria de Consolidação GM/MS 3/2017','28/09/2017']].map(x=>({t:x[0],d:'',rev:x[1]}))}
];
/* anotações com lista numerada (3 a 8 passos) viram rodadas */
Jg.ordSets=function(){ const u=[]; try{ Object.entries(Store.data.anotacoes||{}).forEach(([id,n])=>{ if(!n||typeof n.t!=='string'||/^\s*Ordem certa:/i.test(n.t)) return;
      const it=[]; let tit=''; n.t.split(/\r?\n/).forEach(l=>{ const m=l.match(/^\s*(\d{1,2})[.)]\s+(.+?)\s*$/); if(m) it.push({t:m[2],d:''}); else if(!it.length&&!tit&&l.trim()) tit=l.trim(); });
      if(it.length>=3){ const L=it.slice(0,8); u.push({id:'o-n'+id,nome:(tit||Nt.nome(n.a)||'Minha lista').slice(0,60),desc:'Vem de uma anotação sua: '+L.length+' passos.',nota:'Vem de uma anotação sua. Para mudar a lista, edite a anotação em Ferramentas › Anotações.',a:n.a||'',user:true,itens:()=>L}); } }); }catch(e){}
  return Jg.ORD.concat(u); };
Jg.tileOrd=function(){ const art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><g transform="translate(-12 0)"><rect x="60" y="16" width="210" height="32" rx="12" fill="#D4F25A"/><circle cx="80" cy="32" r="10" fill="#140D3F"/><rect x="100" y="28" width="96" height="8" rx="4" fill="#140D3F" opacity=".7"/></g><g transform="translate(16 0)"><rect x="60" y="59" width="210" height="32" rx="12" fill="#fff"/><circle cx="80" cy="75" r="10" fill="#8C7BFF"/><rect x="100" y="71" width="110" height="8" rx="4" fill="#140D3F" opacity=".7"/></g><g transform="translate(-4 0)"><rect x="60" y="102" width="210" height="32" rx="12" fill="#5BE3F0"/><circle cx="80" cy="118" r="10" fill="#140D3F"/><rect x="100" y="114" width="80" height="8" rx="4" fill="#140D3F" opacity=".7"/></g></svg>';
  return '<section class="jt jt-ord"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Ordem certa</h3><p>Toque num item e depois na posição dele até a sequência ficar certa. Listas numeradas das suas anotações viram rodadas aqui.</p><ul>'+
    Jg.ordSets().map(s=>'<li><button type="button" class="jp" data-jg="abrir:ord:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('ord',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul></div></section>'; };
Jg.ordIni=function(s){ const o=s.itens().map((x,i)=>({t:x.t,d:x.d||'',rev:x.rev||'',k:i})); let n=0; do{ Jg.shuffle(o); n++; }while(n<20&&o.every((x,i)=>x.k===i));
  Jg.g={tipo:'ord',s:s,o:o,sel:-1,tent:0,antes:Jg.nivel()};
  Jg.tela('<div class="jg-hud"><span class="jg-chip" id="jg-t">0 conferências</span></div><p class="oc-crit">'+(s.user?'<b>Ordem da sua anotação:</b> '+UI.esc(s.nome):'<b>Critério:</b> '+UI.esc(s.desc))+'</p><p class="jg-dica" id="jg-m" role="status" aria-live="polite"></p><ol class="jg-ord" id="jg-ord"></ol><div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="conf">Conferir a ordem</button></div>');
  Jg.ordPinta(); };
Jg.ordPinta=function(){ const g=Jg.g, e=document.getElementById('jg-ord'); if(!g||g.tipo!=='ord'||!e) return;
  e.innerHTML=g.o.map((x,i)=>'<li><button type="button" class="jg-oi'+(x.ok?' ok':'')+(g.sel===i?' sel':'')+(x.mal?' no':'')+'" data-jg="o:'+i+'"'+(x.ok?' disabled':'')+' aria-label="Posição '+(i+1)+': '+UI.esc(x.t)+(x.ok?', no lugar certo'+(x.rev?'. '+UI.esc(x.rev):''):g.sel===i?', selecionado':x.mal?', fora do lugar':'')+'"><span class="jg-on" aria-hidden="true">'+(i+1)+'</span><span class="jg-ot"><b>'+UI.esc(x.t)+'</b>'+(x.d?'<small>'+UI.esc(x.d)+'</small>':'')+(x.ok&&x.rev?'<small class="oc-rev">'+UI.esc(x.rev)+'</small>':'')+'</span></button></li>').join(''); };
Jg.ordToca=function(i){ const g=Jg.g; if(!g||g.tipo!=='ord'||!g.o[i]||g.o[i].ok) return; g.o.forEach(x=>{ x.mal=false; });
  if(g.sel<0||g.o[g.sel]===undefined) g.sel=i; else if(g.sel===i) g.sel=-1; else{ const pos=g.o.map((x,j)=>x.ok?-1:j).filter(j=>j>=0), livres=pos.map(j=>g.o[j]); livres.splice(pos.indexOf(i),0,livres.splice(pos.indexOf(g.sel),1)[0]); pos.forEach((j,n)=>{ g.o[j]=livres[n]; }); g.sel=-1; }
  Jg.som('tick'); Jg.ordPinta(); };
Jg.ordConfere=function(){ const g=Jg.g; if(!g||g.tipo!=='ord') return; g.tent++; let c=0; g.o.forEach((x,i)=>{ if(x.k===i){ x.ok=true; x.mal=false; c++; } else x.mal=true; }); g.sel=-1;
  if(g.tent===1&&c<g.o.length){ try{ Jg.ordCartao(g); }catch(e){ console.error(e); } }
  document.getElementById('jg-t').textContent=D.plural(g.tent,'conferência','conferências'); const m=document.getElementById('jg-m'); Jg.ordPinta();
  if(c===g.o.length){ m.className='jg-dica ok'; m.innerHTML=Jg.svg('check','jg-ck')+'<span>Tudo no lugar.</span>'; Jg.som('ok'); Jg.burst(document.getElementById('jg-ord'),14); clearTimeout(Jg._to); Jg._to=Jg.to(Jg.ordFim,1000); return; }
  m.className='jg-dica no'; m.textContent=c+' de '+g.o.length+' no lugar. Mova os marcados com ✕.'; Jg.som('no'); };
/* errou na primeira conferência: a sequência certa vira (ou volta a ser) um flashcard para revisar */
Jg.ordCartao=function(g){ const cor=g.o.slice().sort((a,b)=>a.k-b.k).map(x=>x.t);
  Jg.cartaoErro('jg_'+g.s.id+'_seq','Coloque em ordem ('+g.s.nome+'): '+cor.slice().sort((a,b)=>a.localeCompare(b,'pt-BR')).join('; '),cor.map((t,i)=>(i+1)+'. '+t).join(' → '),g.s.a||''); g.cartao=true; Store.save(); };
Jg.ordFim=function(){ const g=Jg.g; if(!g||g.tipo!=='ord') return; const erros=g.tent-1, xp=15+Math.max(0,25-8*erros)+(erros===0?10:0), est=erros===0?3:erros<=2?2:1, rec=Jg.grava(g.s.id,erros,true,xp), cor=g.o.slice().sort((a,b)=>a.k-b.k); Jg.ult=g.s; Jg.g=null;
  Jg.fimTela({titulo:est===3?'Ordem perfeita':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'ord:'+g.s.id,nota:g.s.nota,reverT:'A ordem certa',
    stats:[['erros',erros],['conferências',g.tent]],
    rever:cor.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+(i+1)+'. '+UI.esc(x.t)+'</b>'+((x.rev||x.d)?'<span>'+UI.esc(x.rev||x.d)+'</span>':'')+'</li>').join(''),
    extra:g.s.user?'':'<button type="button" class="jg-btn g" id="jg-nota" data-jg="nota">Guardar nas minhas anotações</button>'});
  const f=document.querySelector('.jg-fim'); if(f&&g.cartao) f.insertAdjacentHTML('afterbegin','<p class="jg-nota">Salvo na sua revisão: 1 flashcard com a sequência certa.</p>'); };
Jg.ordNota=function(){ const s=Jg.ult, b=document.getElementById('jg-nota'); if(!s||!b||b.disabled) return; const A=Store.data.anotacoes=Store.data.anotacoes||{},
    t='Ordem certa: '+s.nome+'\n'+s.itens().map((x,i)=>(i+1)+'. '+x.t+(x.rev?' ('+x.rev+')':'')).join('\n');
  if(!Object.values(A).some(n=>n&&n.t===t)) Store.setp(['anotacoes','n'+Date.now().toString(36)],{t:t,a:s.a||'',tipo:'nota',d:D.iso(D.today())},true);
  b.disabled=true; b.textContent='Guardada em Ferramentas › Anotações'; };
/* ===== TERMO CERTO: uma definição, dois termos parecidos, 9 segundos ===== */
Jg.TERA={'m-ptexto':'por-interpretacao','m-ppont':'por-pontuacao','m-pclasses':'por-pontuacao','m-pconc':'por-concordancia','m-preg':'por-concordancia','m-pcrase':'por-concordancia','m-port':'por-semantica','m-geral':'esp-geral','m-pol1':'pol-reforma','m-pol2':'pol-marcos','m-pol3':'pol-marcos','m-pol4':'pol-aps','m-pol5':'pol-redes','m-pol6':'pol-vigilancia','m-pol7':'pol-promocao','m-psicoter':'esp-psicoterapia','m-diag':'esp-psicodiagnostico','m-abord':'esp-abordagens','m-psico':'esp-psicopatologia','m-etica':'esp-etica','m-norma':'pol-marcos'};
/* jogos de 15, 16 e 17/12 */
[["m-d-int", "Interpretação: conceitos", "por-interpretacao", [["Tema", "O assunto de que o texto trata"], ["Ideia principal", "A afirmação central sobre o assunto"], ["Ideia secundária", "Exemplo ou detalhe que sustenta o central"], ["Comando", "Parte que diz o que a questão pede"], ["Leitura global", "Primeiro contato com o texto inteiro"], ["Alternativas", "Opções a confrontar com o texto"]]], ["m-d-beh", "Condicionamento: termos", "esp-geral", [["Pavlov", "Associação entre estímulos (clássico)"], ["Skinner", "Consequências e frequência (operante)"], ["Watson", "Behaviorismo metodológico"], ["Reforçamento", "Consequência que aumenta a resposta"], ["Punição", "Consequência que reduz a resposta"], ["Extinção", "Queda ao cessar o reforço ou o pareamento"]]], ["m-d-pro", "Processos psicológicos", "esp-geral", [["Atenção", "Seleciona e mantém o foco em estímulos"], ["Percepção", "Organiza e interpreta informações sensoriais"], ["Memória", "Codifica, armazena e recupera"], ["Emoção", "Reação com vivência, corpo e conduta"], ["Habituação", "Resposta diminui com a repetição"], ["Sensibilização", "Resposta fica mais intensa"]]]].forEach(m=>Jg.SETS.mem.push({id:m[0],nome:m[1],desc:"Ligue cada termo à definição.",nota:"Base: tópicos do roteiro de estudos; conceitos padrão escritos para a plataforma.",pares:m[3]}));
[["m-d-int", "por-interpretacao"], ["m-d-beh", "esp-geral"], ["m-d-pro", "esp-geral"]].forEach(x=>{Jg.TERA[x[0]]=x[1];});
[{"id": "t-d-lit", "nome": "Literário ou não literário", "a": "por-interpretacao", "bins": ["Literário", "Não literário"], "itens": [["Romance", 0], ["Conto", 0], ["Poema", 0], ["Bula de remédio", 1], ["Edital de concurso", 1], ["Artigo científico", 1]]}, {"id": "t-d-fig", "nome": "Metáfora, metonímia ou comparação", "a": "por-semantica", "bins": ["Metáfora", "Metonímia", "Comparação"], "itens": [["Seus olhos são duas estrelas", 0], ["O tempo é um ladrão", 0], ["Bebi um copo inteiro", 1], ["Vive do seu suor", 1], ["Forte como um touro", 2], ["Falava tal qual um professor", 2]]}, {"id": "t-d-con", "nome": "Reforço ou punição", "a": "esp-geral", "bins": ["Reforço positivo", "Reforço negativo", "Punição positiva", "Punição negativa"], "itens": [["Bônus faz a meta ser batida mais vezes", 0], ["Figurinha aumenta a participação", 0], ["Colocar o cinto cessa o apito e o hábito cresce", 1], ["Abrir o guarda-chuva evita se molhar e o hábito cresce", 1], ["Bronca reduz as interrupções", 2], ["Tarefa extra reduz os atrasos", 2], ["Multa (perda de dinheiro) reduz a infração", 3], ["Perder o recreio reduz as brigas", 3]]}, {"id": "t-d-apr", "nome": "Que tipo de aprendizagem?", "a": "esp-geral", "bins": ["Clássico", "Operante", "Habituação", "Sensibilização"], "itens": [["Música do dentista passa a causar ansiedade", 0], ["Cheiro ligado a um enjoo passa a enjoar", 0], ["Rato pressiona mais a barra ao ganhar comida", 1], ["Aluno pergunta mais após ser elogiado", 1], ["Deixa de notar o ruído do ventilador", 2], ["Reage cada vez menos ao mesmo toque leve", 2], ["Após um susto, sobressalta-se com sons fracos", 3], ["Dor forte aumenta a reação a toques leves", 3]]}].forEach(t=>Jg.SETS.tri.push({id:t.id,nome:t.nome,a:t.a,desc:"Coloque cada exemplo na categoria certa.",nota:"Base: tópicos do roteiro de estudos; conceitos padrão escritos para a plataforma.",bins:()=>t.bins.map((n,i)=>({id:"b"+i,t:n})),itens:()=>t.itens.map(x=>({t:x[0],b:"b"+x[1]}))}));
[["o-d-met", "Método de interpretação", "por-interpretacao", ["Ler o comando", "Fazer a leitura global", "Identificar tema e ideias", "Confrontar alternativas com o texto"], "Sequência sugerida de estudo; a ordem entre comando e leitura pode variar."], ["o-d-cla", "Condicionamento clássico", "esp-geral", ["Estímulo neutro não provoca salivação", "Som é pareado repetidamente com comida", "Som sozinho provoca salivação", "Som repetido sem comida: resposta diminui"], "Modelo de Pavlov: aquisição e extinção."]].forEach(o=>Jg.ORD.push({id:o[0],nome:o[1],a:o[2],desc:"Coloque as etapas na ordem.",nota:o[4],itens:()=>o[3].map(t=>({t:t,d:"",rev:""}))}));
{
/* jogos de Psicologia Geral, Experimental, Pesquisa e Política de Saúde (17/12) */
const NN=[["m-n-hist", "Psicologia Geral · Pioneiros e marcos", "esp-geral", [["Wundt", "Fundou o laboratório de Psicologia experimental em Leipzig, em 1879"], ["Titchener", "Estruturalismo: analisar a consciência em elementos por introspecção"], ["William James", "Funcionalismo: a consciência a serviço da adaptação"], ["Watson", "Manifesto behaviorista de 1913: estudar o comportamento observável"], ["Wertheimer", "Fundador da Gestalt, com estudos sobre o movimento aparente"], ["Freud", "Criador da psicanálise e do conceito de inconsciente dinâmico"], ["Fechner", "Psicofísica: relação entre estímulo físico e sensação"], ["Ebbinghaus", "Estudo experimental da memória e curva do esquecimento"], ["Galton", "Diferenças individuais, hereditariedade e métodos estatísticos"], ["Binet", "Primeira escala de inteligência, com Simon, em 1905"], ["Rogers e Maslow", "Psicologia humanista, a terceira força"]]], ["m-n-esc", "Psicologia Geral · Escolas e objeto de estudo", "esp-geral", [["Estruturalismo", "Consciência decomposta em elementos"], ["Funcionalismo", "Função da mente na adaptação ao ambiente"], ["Behaviorismo", "Comportamento observável e suas relações com o ambiente"], ["Gestalt", "Percepção e organização do todo"], ["Psicanálise", "Inconsciente e conflitos psíquicos"], ["Humanismo", "Experiência subjetiva, liberdade e crescimento da pessoa"], ["Cognitivismo", "Processamento de informação: atenção, memória e pensamento"], ["Psicofísica", "Medida da relação entre estímulo e sensação"], ["Introspecção", "Observação sistemática da própria experiência consciente"]]], ["m-n-exp", "Psicologia Experimental · Método científico", "esp-geral", [["Método científico", "Observar, formular hipóteses, testar com dados e concluir"], ["Hipótese nula", "Afirma que não há efeito nem diferença"], ["Hipótese alternativa", "Afirma que há efeito ou diferença"], ["Falseabilidade", "A hipótese precisa poder ser refutada pelos dados"], ["Replicação", "Repetir o estudo para ver se o resultado se mantém"], ["Operacionalização", "Definir a variável por procedimentos observáveis e mensuráveis"], ["Placebo", "Tratamento sem efeito ativo, usado para controlar a expectativa"], ["Duplo-cego", "Nem participante nem avaliador sabem quem recebeu o tratamento"], ["Efeito Hawthorne", "Mudança de comportamento por saber que está sendo observado"], ["Efeito de expectativa", "O que o pesquisador espera influencia o resultado, sem intenção"]]], ["m-n-var", "Psicologia Experimental · Variáveis, grupos e delineamentos", "esp-geral", [["Variável estranha", "Fator que não é a VI, mas pode afetar a VD"], ["Grupo experimental", "Recebe a manipulação da variável independente"], ["Entre grupos", "Cada participante fica em uma única condição"], ["Intra-sujeitos", "Os mesmos participantes passam por todas as condições"], ["Efeito de ordem", "Prática ou fadiga que distorce condições repetidas"], ["Contrabalanceamento", "Variar a ordem das condições entre os participantes"], ["Quase-experimento", "Compara grupos sem distribuição aleatória"], ["Validade interna", "Segurança de que a VI causou a mudança na VD"], ["Validade externa", "Possibilidade de generalizar os resultados"], ["Emparelhamento", "Igualar os grupos em uma característica relevante"], ["Grupo de espera", "Controle que recebe a intervenção só depois do estudo"]]], ["m-n-tip", "Pesquisa em Psicologia · Tipos de pesquisa", "esp-geral", [["Qualitativa", "Busca sentidos e significados, com dados não numéricos"], ["Quantitativa", "Mede e analisa dados numéricos com estatística"], ["Exploratória", "Aproxima o pesquisador de um tema pouco conhecido"], ["Descritiva", "Descreve características de uma população ou fenômeno"], ["Explicativa", "Procura os fatores que determinam o fenômeno"], ["Pesquisa-ação", "Pesquisador e participantes intervêm juntos num problema"], ["Transversal", "Coleta de dados em um único momento"], ["Longitudinal", "Acompanha os mesmos participantes ao longo do tempo"], ["Bibliográfica", "Levantamento em material já publicado"], ["Etnografia", "Imersão prolongada para descrever a cultura de um grupo"], ["Amostra por conveniência", "Participantes escolhidos pela facilidade de acesso"], ["Amostra estratificada", "Sorteio dentro de cada subgrupo da população"]]], ["m-n-etica", "Pesquisa em Psicologia · Ética em pesquisa", "esp-geral", [["Resolução CNS 466/2012", "Diretrizes para pesquisa com seres humanos"], ["Resolução CNS 510/2016", "Pesquisas em Ciências Humanas e Sociais"], ["CEP", "Comitê de Ética em Pesquisa: avalia o projeto antes da coleta"], ["CONEP", "Comissão Nacional de Ética em Pesquisa, instância nacional do sistema"], ["TALE", "Termo de Assentimento Livre e Esclarecido, para crianças e adolescentes"], ["Confidencialidade", "Proteção da identidade e dos dados dos participantes"], ["Desistência", "O participante pode sair a qualquer momento, sem prejuízo"], ["Risco e benefício", "Os benefícios esperados devem justificar os riscos"], ["Código de Nuremberg", "Pós-guerra: consentimento voluntário é essencial"], ["Declaração de Helsinque", "Princípios éticos para pesquisa médica com seres humanos"], ["Relatório Belmont", "Respeito às pessoas, beneficência e justiça"]]], ["m-n-est", "Pesquisa em Psicologia · Estatística", "esp-geral", [["Estatística descritiva", "Resume e organiza os dados da amostra"], ["Estatística inferencial", "Generaliza da amostra para a população"], ["Variância", "Média dos quadrados dos desvios em relação à média"], ["Desvio-padrão", "Raiz quadrada da variância"], ["Amplitude", "Diferença entre o maior e o menor valor"], ["Valor-p", "Probabilidade de um resultado tão extremo se a hipótese nula for verdadeira"], ["Nível de significância", "Limite, em geral 0,05, para rejeitar a hipótese nula"], ["Erro tipo I", "Rejeitar uma hipótese nula verdadeira"], ["Erro tipo II", "Não rejeitar uma hipótese nula falsa"], ["Teste t", "Compara as médias de dois grupos"], ["ANOVA", "Compara as médias de três ou mais grupos"], ["Distribuição normal", "Curva em sino, simétrica em torno da média"]]], ["m-n-cor", "Pesquisa em Psicologia · Correlação e causalidade", "esp-geral", [["Coeficiente r", "Varia de −1 a +1 e indica sentido e força da relação"], ["Correlação positiva", "As duas variáveis aumentam e diminuem juntas"], ["Correlação negativa", "Quando uma aumenta, a outra tende a diminuir"], ["r igual a zero", "Ausência de relação linear"], ["Correlação espúria", "Relação aparente, criada por uma terceira variável"], ["Terceira variável", "Fator não medido que pode explicar a relação"], ["Direção ambígua", "Não se sabe qual variável causa a outra"], ["Precedência temporal", "A causa vem antes do efeito"], ["Covariação", "Causa e efeito variam juntos"], ["Pearson", "Coeficiente para duas variáveis quantitativas"], ["r ao quadrado", "Proporção da variação compartilhada entre as variáveis"], ["Causalidade", "Exige covariação, precedência e exclusão de explicações alternativas"]]], ["m-n-ant", "Política de Saúde · Antecedentes do SUS", "pol-reforma", [["Sanitarismo campanhista", "Início do século XX: campanhas coletivas e coercitivas contra epidemias"], ["Oswaldo Cruz", "Sanitarista das campanhas contra febre amarela e varíola"], ["Revolta da Vacina", "Reação popular à vacinação obrigatória contra varíola, em 1904"], ["Lei Eloy Chaves", "Criou as Caixas de Aposentadorias e Pensões, em 1923"], ["IAPs", "Institutos de Aposentadorias e Pensões, por categoria profissional"], ["INPS", "Unificou os institutos previdenciários, em 1966"], ["INAMPS", "Assistência médica aos trabalhadores segurados da Previdência"], ["Medicina previdenciária", "Acesso à assistência ligado à contribuição previdenciária"], ["Alma-Ata", "Conferência de 1978: cuidados primários e saúde para todos"], ["CEBES", "Centro Brasileiro de Estudos de Saúde, espaço do movimento sanitário"], ["SUDS", "Sistema Unificado e Descentralizado de Saúde, transição para o SUS"]]], ["m-n-dir", "Política de Saúde · Conceito e direito à saúde", "pol-reforma", [["Conceito da OMS", "Completo bem-estar físico, mental e social, não só ausência de doença"], ["Art. 196", "Saúde é direito de todos e dever do Estado"], ["Art. 194", "Define a seguridade social: saúde, previdência e assistência"], ["Art. 197", "Ações e serviços de saúde são de relevância pública"], ["Art. 198", "Rede regionalizada e hierarquizada, com as diretrizes do SUS"], ["Art. 199", "Assistência livre à iniciativa privada; participação complementar no SUS"], ["Art. 200", "Competências do SUS, como vigilância sanitária e epidemiológica"], ["Art. 3º da Lei 8.080", "Determinantes e condicionantes: alimentação, moradia, saneamento, trabalho, renda"], ["Saúde não contributiva", "Acesso ao SUS sem contribuição prévia, ao contrário da previdência"]]]];
NN.forEach(m=>{ if(!Jg.SETS.mem.some(x=>x.id===m[0])){ Jg.SETS.mem.push({id:m[0],nome:m[1],desc:'Ligue cada termo à definição.',nota:"Base: tópicos do roteiro de estudos; conceitos padrão escritos para a plataforma. Confira nas fontes do edital.",pares:m[3]}); } Jg.TERA[m[0]]=m[2]; });
const NT=[["t-n-hist", "Raízes filosóficas ou Psicologia científica", "esp-geral", ["Raízes filosóficas", "Psicologia científica"], [["Aristóteles: a alma como princípio da vida", 0], ["Descartes: dualismo entre mente e corpo", 0], ["Locke: a mente como tábula rasa", 0], ["Laboratório de Wundt, em Leipzig", 1], ["Medidas de limiar sensorial, de Fechner", 1], ["Memória com sílabas sem sentido, de Ebbinghaus", 1]]], ["t-n-var", "Variável independente, dependente ou controlada", "esp-geral", ["Independente", "Dependente", "Controlada"], [["Dose de cafeína sorteada para cada participante", 0], ["Método de estudo usado por cada turma", 0], ["Horas de sono definidas pelo pesquisador", 0], ["Nota na prova de memória", 1], ["Tempo de reação em milissegundos", 1], ["Número de erros na tarefa", 1], ["Mesma sala e mesmo horário para todos", 2], ["Mesmas instruções lidas a todos os participantes", 2]]], ["t-n-grp", "Grupo experimental ou grupo controle", "esp-geral", ["Experimental", "Controle"], [["Recebe o novo tratamento", 0], ["Passa pelo treino de memória em estudo", 0], ["Sofre a manipulação da variável independente", 0], ["Recebe placebo", 1], ["Fica na lista de espera", 1], ["Sem intervenção, serve de comparação", 1]]], ["t-n-esc", "Escala de medida", "esp-geral", ["Nominal", "Ordinal", "Intervalo ou razão"], [["Estado civil", 0], ["Cidade de residência", 0], ["Grau de escolaridade", 1], ["Posição na classificação do concurso", 1], ["Satisfação: pouca, média ou muita", 1], ["Idade em anos", 2], ["Altura em centímetros", 2], ["Número de acertos no teste", 2]]], ["t-n-etica", "Permitido ou contrário à ética em pesquisa", "esp-geral", ["Permitido", "Contraria a ética"], [["Explicar riscos e benefícios no TCLE", 0], ["Garantir o sigilo dos dados", 0], ["Permitir a desistência sem prejuízo", 0], ["Colher o assentimento da criança além da autorização dos pais", 0], ["Coletar dados antes da aprovação do CEP", 1], ["Pressionar o participante a continuar", 1], ["Divulgar o nome do participante sem autorização", 1], ["Omitir riscos sérios para aumentar a adesão", 1]]], ["t-n-cor", "Só correlação ou apoio causal", "esp-geral", ["Só correlação", "Apoia relação causal"], [["Quem dorme menos tem notas menores, em levantamento", 0], ["Sorvete e afogamentos aumentam juntos no verão", 0], ["Mais redes sociais e mais ansiedade, em questionário", 0], ["Grupo sorteado para dormir pouco rende menos que o controle", 1], ["Com sorteio e grupo controle, a terapia reduziu os sintomas", 1], ["Variar só a dose do remédio, com sorteio, altera a resposta", 1]]], ["t-n-mod", "Modelo anterior ou SUS", "pol-reforma", ["Modelo anterior a 1988", "Com o SUS"], [["Assistência ligada à carteira assinada", 0], ["Não segurados dependiam de Santas Casas e filantropia", 0], ["INAMPS centralizava a assistência médica", 0], ["Campanhas coercitivas contra epidemias", 0], ["Saúde como direito de todos", 1], ["Acesso universal e igualitário", 1], ["Direção única em cada esfera de governo", 1], ["Participação da comunidade na gestão", 1]]], ["t-n-seg", "Saúde, previdência ou assistência social", "pol-reforma", ["Saúde", "Previdência social", "Assistência social"], [["Consulta na unidade básica de saúde", 0], ["Vacinação pelo SUS", 0], ["Aposentadoria por tempo de contribuição", 1], ["Pensão por morte", 1], ["Auxílio por incapacidade temporária, com contribuição", 1], ["Benefício de Prestação Continuada, o BPC", 2], ["Atendimento no CRAS a família vulnerável", 2], ["Transferência de renda a famílias em pobreza", 2]]]];
NT.forEach(t=>{ if(!Jg.SETS.tri.some(x=>x.id===t[0])) Jg.SETS.tri.push({id:t[0],nome:t[1],a:t[2],desc:'Coloque cada item na categoria certa.',nota:"Base: tópicos do roteiro de estudos; conceitos padrão escritos para a plataforma. Confira nas fontes do edital.",bins:()=>t[3].map((n,i)=>({id:'b'+i,t:n})),itens:()=>t[4].map(x=>({t:x[0],b:'b'+x[1]}))}); });
const NO=[["o-n-hist", "Marcos da história da Psicologia", "esp-geral", [["Laboratório de Wundt em Leipzig", "1879"], ["Princípios de Psicologia, de James", "1890"], ["A Interpretação dos Sonhos, de Freud", "1899/1900"], ["Gestalt: estudo do movimento aparente", "1912"], ["Manifesto behaviorista de Watson", "1913"], ["Lei 4.119, da profissão no Brasil", "1962"]], "Datas aproximadas dos marcos; confira na obra de história da Psicologia."], ["o-n-met", "Etapas do método científico", "esp-geral", [["Observar o fenômeno e formular o problema", ""], ["Formular a hipótese", ""], ["Definir as variáveis e planejar o estudo", ""], ["Coletar os dados", ""], ["Analisar os dados", ""], ["Concluir e divulgar para replicação", ""]], "Sequência didática; a redação das etapas varia conforme o autor."], ["o-n-sus", "Do campanhismo ao SUS", "pol-reforma", [["Lei Eloy Chaves", "1923"], ["Criação do INPS", "1966"], ["Criação do INAMPS", "1977"], ["Conferência de Alma-Ata", "1978"], ["8ª Conferência Nacional de Saúde", "1986"], ["Constituição Federal", "1988"], ["Leis 8.080 e 8.142", "1990"]], "Confira as datas nos textos oficiais e em Ferramentas › Normas."]];
NO.forEach(o=>{ if(!Jg.ORD.some(x=>x.id===o[0])) Jg.ORD.push({id:o[0],nome:o[1],a:o[2],desc:'Coloque as etapas na ordem.',nota:o[4],itens:()=>o[3].map(x=>({t:x[0],d:'',rev:x[1]}))}); });
}
Jg.terSets=function(){ const L=Jg.SETS.mem.map(s=>({id:'q-'+s.id,nome:s.nome,desc:'Dois termos parecidos para cada definição. Base: '+s.nome.toLowerCase()+'.',nota:s.nota,a:Jg.TERA[s.id]||'',itens:()=>s.pares.map((p,k)=>({q:p[1],c:p[0],k:k,pool:s.pares.map(x=>x[0])}))}));
  try{ const F=Fc.todos().filter(c=>c.f&&c.v&&c.f.length<=140&&c.v.length<=70);
    if(F.length>=4) L.push({id:'q-fc',nome:'Meus flashcards',desc:'A frente do cartão, com o verso certo e um parecido. Os erros voltam para Revisar.',nota:'',a:'',fc:true,itens:()=>F.map((c,k)=>({q:c.f,c:c.v,k:k,fid:c.id,pool:F.filter(x=>x.id!==c.id).sort((a,b)=>(b.a===c.a)-(a.a===c.a)).map(x=>x.v)}))}); }catch(e){}
  try{ ((window.CONTEUDO_EXTRA||{}).termos||[]).forEach(s=>{ if(!s||!s.id||!Array.isArray(s.itens)) return; L.push({id:s.id,nome:s.nome,desc:s.desc,nota:s.nota||'',a:s.a||'',seg:s.seg||9,itens:()=>s.itens.map((p,k)=>({q:p[0],c:p[1],k:s.id+':'+k,pool:p[2],ex:p[3]}))}); }); }catch(e){}
  try{ Jg.terBancoSets().forEach(x=>L.push(x)); }catch(e){}
  try{ Jg.terTextoSets().forEach(x=>L.push(x)); }catch(e){}
  return L; };
Jg.tileTer=function(){ const art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><rect x="70" y="14" width="180" height="40" rx="14" fill="#fff" opacity=".95"/><rect x="88" y="30" width="110" height="8" rx="4" fill="#140D3F" opacity=".7"/><g transform="rotate(-4 100 100)"><rect x="34" y="78" width="120" height="44" rx="14" fill="#D4F25A"/><path d="M52 100l8 8 14-16" fill="none" stroke="#140D3F" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="rotate(4 220 100)"><rect x="166" y="78" width="120" height="44" rx="14" fill="#8C7BFF"/><rect x="184" y="96" width="70" height="8" rx="4" fill="#fff" opacity=".8"/></g></svg>';
  return '<section class="jt jt-ter"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Escolha certa</h3><p>Uma pergunta, definição ou frase aparece e você escolhe entre duas opções, com tempo curto. Seus flashcards curtos entram aqui, e há questões de provas anteriores por assunto.</p><ul>'+
    Jg.terSets().filter(s=>!s.banco).map(s=>'<li><button type="button" class="jp" data-jg="abrir:ter:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('ter',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>'+Jg.terBanco()+'</div></section>'; };
Jg.terIni=function(s){ const fila=Jg.comErros(s.itens(),Jg.rod(s.id,s.itens(),10,x=>x.k||x.q)); Jg.g={tipo:'ter',s:s,fila:fila,i:0,ac:0,err:[],antes:Jg.nivel(),rest:0,lock:false}; Jg.terPerg(); };
Jg.terPerg=function(){ const g=Jg.g; if(!g||g.tipo!=='ter') return; if(g.i>=g.fila.length) return Jg.terFim(); const it=g.fila[g.i], cand=it.pool.filter(x=>x!==it.c);
  if(!cand.length){ g.i++; return Jg.terPerg(); }
  const d=cand[Math.floor(Math.random()*Math.min(cand.length,g.s.fc?3:cand.length))], op=Jg.shuffle([it.c,d]); g.cur={it:it,op:op,ok:op.indexOf(it.c)}; g.lock=false; g.esp=false; g.tot=g.rest=(it.t?Math.min(180,25+Math.ceil((it.t.length+it.q.length+it.c.length+d.length)/14)):g.s.banco?Math.min(60,Math.max(9,8+Math.ceil((it.q.length+it.c.length+d.length)/20))):g.s.seg?g.s.seg:Math.min(25,Math.max(9,7+Math.ceil((it.q.length+it.c.length+d.length)/14))))*1000;
  Jg.tela('<div class="jg-hud"><span class="jg-chip" id="jg-n">'+Jg.posTxt(g,'Pergunta')+'</span><span class="jg-chip" id="jg-a">'+D.plural(g.ac,'acerto','acertos')+'</span></div>'+
    (it.t?'<div class="jg-tx"><b>'+UI.esc(it.tt||'')+'</b>'+UI.esc(it.t)+'</div>':'')+'<div class="jg-eq'+(it.q.length>110?' lg':'')+'"><p>'+UI.esc(it.q)+'</p><div class="jg-tb" aria-hidden="true"><i id="jg-tb"></i></div></div>'+
    '<ul class="jg-esc">'+op.map((t,k)=>'<li><button type="button" class="jg-oi" id="jg-op'+k+'" data-jg="t:'+k+'"><span class="jg-ot"><b>'+UI.esc(t)+'</b></span></button></li>').join('')+'</ul><p class="jg-dica" id="jg-m" role="status" aria-live="polite"></p>');
  clearInterval(Jg._iv); Jg._iv=setInterval(()=>{ const q=Jg.g; if(!q||q.tipo!=='ter'||q.lock||Jg.pz) return; q.rest-=100; const b=document.getElementById('jg-tb'); if(b) b.style.width=Math.max(0,q.rest/(q.tot/100))+'%'; if(q.rest<=0) Jg.terResp(-1); },100); };
Jg.terResp=function(k){ const g=Jg.g; if(!g||g.tipo!=='ter'||g.lock) return; g.lock=true; clearInterval(Jg._iv); const c=g.cur, ok=k===c.ok, m=document.getElementById('jg-m');
  [0,1].forEach(j=>{ const e=document.getElementById('jg-op'+j); if(!e) return; e.disabled=true; if(j===c.ok) e.classList.add('ok'); else if(j===k) e.classList.add('no'); });
  if(ok){ if(!c.it.re) g.ac++; m.className='jg-dica ok'; m.innerHTML=Jg.svg('check','jg-ck')+'<span>Certo.'+(c.it.ex?' '+UI.esc(c.it.ex):'')+'</span>'; Jg.som('ok'); Jg.burst(document.getElementById('jg-op'+k),10); document.getElementById('jg-a').textContent=D.plural(g.ac,'acerto','acertos'); }
  else{ if(!c.it.re) g.err.push(Object.assign({},c.it,{sua:k<0?'':c.op[k]})); const outra=(k>=0&&!g.s.banco&&!g.s.seg&&!c.it.t)?g.s.itens().find(x=>x.c===c.op[k]):null; const vol=Jg.retorna(g,c.it); m.className='jg-dica no'; m.textContent=(k<0?'Tempo esgotado. ':'Não é essa. ')+'O certo é: '+c.it.c+(c.it.ex?'. '+c.it.ex:'')+''; m.innerHTML='<span>'+UI.esc(m.textContent)+'</span>'+(outra?'<span class="jg-par">A sua opção, <b>'+UI.esc(outra.c)+'</b>, corresponde a: '+UI.esc(outra.q)+'</span>':'')+'<button type="button" class="jg-btn" data-jg="tcont" id="jg-tc">Continuar</button>'; g.esp=true; Jg.som('no');
    if(g.s.fc&&!c.it.re){ const cd=(Store.data.flashcards||{})[c.it.fid]; if(cd){ cd.feita=''; Fc.responder(cd,'errei'); Store.save(); } } }
  if(m.scrollIntoView) m.scrollIntoView({block:'nearest'});
  if(!ok){ const bt=document.getElementById('jg-tc'); if(bt) bt.focus({preventScroll:true}); return; }
  clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; g.i++; Jg.terPerg(); },c.it.ex?3500:900); };
Jg.terSegue=function(){ const g=Jg.g; if(!g||g.tipo!=='ter'||!g.esp||Jg.pz) return; g.esp=false; g.i++; Jg.terPerg(); };
Jg.terFim=function(){ const g=Jg.g; if(!g||g.tipo!=='ter') return; clearInterval(Jg._iv); const n=g.nb||g.fila.length, xp=g.ac*3+(n&&g.ac===n?10:0), p=n?g.ac/n:0, est=p>=.85?3:p>=.6?2:1, rec=Jg.grava(g.s.id,g.ac,false,xp); Jg.ultT={s:g.s,err:g.err}; Jg.g=null;
  const nota=g.s.fc?(g.err.length?'Os cartões que você errou voltaram para a fila de Revisar.':'Você acertou todos: a fila de Revisar não mudou.'):g.s.nota;
  Jg.fimTela({titulo:est===3?'Termo na ponta da língua':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'ter:'+g.s.id,nota:nota,reverT:g.err.length?'Para rever':'',
    stats:[['acertos',g.ac],['erros',g.err.length]],
    rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.q)+'</b><span>'+UI.esc(x.c)+'</span><small class="jg-sua">'+(x.sua?'Você marcou: '+UI.esc(x.sua):'Tempo esgotado')+'</small></li>').join(''),
    extra:(g.s.banco&&!g.s.txt&&g.err.length)?'<button type="button" class="jg-btn g" id="jg-cartao" data-jg="cartao">Criar flashcards com o que errei</button>':''}); };
Jg.terCartoes=function(){ const u=Jg.ultT, b=document.getElementById('jg-cartao'); if(!u||!b||b.disabled) return; Store.data.flashcards=Store.data.flashcards||{};
  u.err.forEach(x=>{ const qb=x.k&&(Store.data.questoes||{})[x.k], i=qb?Qz.L.indexOf(qb.g):-1, J=qb&&qb.j; Fc.cria('jg_'+u.s.id+'_'+x.k,x.q,(qb&&i>=0?'Gabarito: '+qb.g+') ':'')+x.c+(J?'\n\nPor quê: '+J:''),u.s.a||''); }); Store.save(); b.disabled=true; b.textContent='Cartões criados em Revisar › Flashcards'; };
/* temas prontos do banco de questões: cada assunto vira um tema da Escolha certa (a pergunta e duas opções: a certa e uma errada da própria questão) */
/* enunciados negativos fora do Escolha certa e do Deslize (\b não funciona depois de letra acentuada) */
Jg.NEG2=/n[aã]o\s+(?:é|s[aã]o|est[aá]|est[aã]o|h[aá]|tem|t[eê]m|se|ocorre|pode|deve|apresenta|estabelece|mant[eé]m|corresponde|possui|constitui|faz(?:em)? parte|condiz|representa|integra|compete|cabe|consta|contempla|configura|caracteriza)(?![a-zà-ú])/i;
Jg.terBancoSets=function(){ const B=window.BANCO_QUESTOES, out=[]; if(!B||!Array.isArray(B.questoes)||!Data.eixos) return out; const por={},
    dep=/\b(texto|trecho|par[aá]grafo|figura|tira|charge|tirinha|cartum|gr[aá]fico|tabela|imagem|abaixo|acima|destacad[oa]s?|sublinhad[oa]s?|colchetes)\b/i,
    ref=/(anteriores|nenhuma das|todas as alternativas|alternativas? [a-e]\b)|^(?:[IVX]+(?:,| e)?\s*)+(?:apenas)?\.?$/i;
  B.questoes.forEach(x=>{ if(!x||x.tb||!x.a||!Array.isArray(x.alt)||x.alt.length<3||typeof x.e!=='string'||x.e.length>700||dep.test(x.e)||Jg.DES_NEG.test(x.e)||Jg.NEG2.test(x.e)) return;
    const gi='ABCDE'.indexOf(x.g), c=x.alt[gi]; if(gi<0||typeof c!=='string'||!c||c.length>200||ref.test(c)) return;
    const pool=x.alt.filter((a,i)=>i!==gi&&typeof a==='string'&&a&&a.length<=200&&a!==c&&!ref.test(a)); if(!pool.length) return;
    (por[x.a]=por[x.a]||[]).push({q:x.e,c:c,k:x.id,pool:pool}); });
  ['esp','pol','por'].forEach(e=>{ if(!Data.eixos[e]) return; Data.eixos[e].assuntos.forEach(a=>{ const it=por[a[0]]; if(it&&it.length>=4)
    out.push({id:'q-b-'+a[0],nome:a[1],desc:D.plural(it.length,'questão','questões')+' de provas anteriores. Escolha entre a resposta certa e uma errada.',nota:'Vem do banco de questões da plataforma. O gabarito é o do banco: em caso de dúvida, confira na prova original.',a:a[0],banco:true,eixo:e,itens:()=>it,n:it.length}); }); });
  return out; };
/* jogos de leitura: questões de interpretação e semântica com o texto-base na tela */
Jg.terTextoSets=function(){ const B=window.BANCO_QUESTOES, out=[]; if(!B||!Array.isArray(B.questoes)||!B.textos) return out; const g={},
    dep=/\b(sublinhad[oa]s?|destacad[oa]s?|colchetes|figura|par[aá]grafos?|linhas?|lacunas?|numerad[oa]s?)\b|\(\d\)/i,
    ref=/(anteriores|nenhuma das|todas as alternativas|alternativas? [a-e]\b)|^(?:[IVX]+(?:,| e)?\s*)+(?:apenas)?\.?$/i;
  B.questoes.forEach(x=>{ if(!x||!x.tb||!/^por-(interpretacao|semantica)$/.test(x.a||'')||!Array.isArray(x.alt)||typeof x.e!=='string'||x.e.length>700||dep.test(x.e)||Jg.DES_NEG.test(x.e)||Jg.NEG2.test(x.e)) return;
    const t=B.textos[x.tb]; if(!t||t.img||typeof t.txt!=='string'||t.txt.length>2800) return;
    const gi='ABCDE'.indexOf(x.g), c=x.alt[gi]; if(gi<0||typeof c!=='string'||!c||c.length>400||ref.test(c)) return;
    const pool=x.alt.filter((a,i)=>i!==gi&&typeof a==='string'&&a&&a.length<=400&&a!==c&&!ref.test(a)); if(!pool.length) return;
    (g[x.a]=g[x.a]||[]).push({q:x.e,tt:t.titulo||'',t:t.txt,c:c,k:x.id,pool:pool}); });
  [['por-interpretacao','q-pt-texto-int','Leitura: interpretação com texto'],['por-semantica','q-pt-texto-sem','Leitura: sentido e semântica no texto']].forEach(d=>{ const it=g[d[0]]; if(it&&it.length>=4)
    out.push({id:d[1],nome:d[2],desc:D.plural(it.length,'questão','questões')+' de provas anteriores, com o texto na tela. Escolha entre a resposta certa e uma errada.',nota:'Vem do banco de questões da plataforma. O gabarito é o do banco: em caso de dúvida, confira na prova original.',a:d[0],seg:9,txt:true,itens:()=>it,n:it.length}); });
  return out; };
Jg.terBanco=function(){ const L=Jg.terSets().filter(s=>s.banco); if(!L.length) return ''; const g={}; L.forEach(s=>{ (g[s.eixo]=g[s.eixo]||[]).push(s); });
  return '<details class="jd-bq"><summary>Questões do banco, por assunto ('+L.length+' temas)</summary>'+Object.keys(g).map(k=>'<h4>'+UI.esc(Data.eixos[k].curto)+'</h4><ul>'+g[k].map(s=>'<li><button type="button" class="jp" data-jg="abrir:ter:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('ter',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>').join('')+'</details>'; };
/* ===== TRILHA: fases em sequência; concluir uma (qualquer nota, mínimo 1 estrela) libera a próxima ===== */
Jg.IC.lock='<rect x="5" y="11" width="14" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/>';
/* pergunta errada volta mais adiante na mesma partida (até 2 vezes). A volta não conta como acerto nem como novo erro. */
Jg.retorna=function(g,it){ if(!g||!g.fila||!it) return false; const n=it.re||0; if(n>=2) return false;
  if(!g.nb) g.nb=g.fila.length; const c=Object.assign({},it,{re:n+1}); if(Array.isArray(c.op)) c.op=Jg.shuffle(c.op.slice());
  g.fila.splice(Math.min(g.fila.length,g.i+1+3),0,c); return true; };
Jg.posTxt=function(g,rot){ const it=g.fila[g.i]; if(it&&it.re) return it.re>1?'Última chance':'Mais uma chance'; return rot+' '+g.fila.slice(0,g.i+1).filter(x=>!x.re).length+' de '+(g.nb||g.fila.length); };
Jg.CAPS=[
  {n:'Semana 1 · Pesquisa, SUS e sentido das palavras',d:'Método, estatística e ética em pesquisa; Reforma Sanitária e SUS; interpretação e semântica.',ids:[['mem','m-geral'],['ter','q-m-geral'],['for','f-m-geral'],['cac','c-m-geral'],['tri','t-metodos'],['mem','m-pol1'],['ter','q-m-pol1'],['for','f-m-pol1'],['cac','c-m-pol1'],['mem','m-ptexto'],['ter','q-m-ptexto'],['for','f-m-ptexto'],['cac','c-m-ptexto'],['tri','t-sentido']]},
  {n:'Semana 2 · Desenvolvimento e Lei 8.080',d:'Estágios de Piaget na ordem certa; organização e princípios do SUS.',ids:[['ord','o-piaget'],['mem','m-pol2'],['ter','q-m-pol2'],['for','f-m-pol2'],['cac','c-m-pol2']]},
  {n:'Semanas 3 e 4 · Abordagens e rede de saúde',d:'Do autor ao conceito; participação social, regiões de saúde e atenção primária.',ids:[['mem','m-abord'],['ter','q-m-abord'],['for','f-m-abord'],['cac','c-m-abord'],['mem','m-pol3'],['ter','q-m-pol3'],['for','f-m-pol3'],['cac','c-m-pol3'],['mem','m-pol4'],['ter','q-m-pol4'],['for','f-m-pol4'],['cac','c-m-pol4']]},
  {n:'Semana 5 · Psicoterapia e redes de atenção',d:'Modalidades, enquadre e autores; redes de atenção à saúde.',ids:[['mem','m-psicoter'],['ter','q-m-psicoter'],['for','f-m-psicoter'],['cac','c-m-psicoter'],['mem','m-pol5'],['ter','q-m-pol5'],['for','f-m-pol5'],['cac','c-m-pol5']]},
  {n:'Semana 6 · Psicodiagnóstico e vigilância',d:'Etapas, testes e normas da avaliação; vigilância e epidemiologia.',ids:[['mem','m-diag'],['tri','t-testes'],['ter','q-m-diag'],['for','f-m-diag'],['cac','c-m-diag'],['mem','m-pol6'],['ter','q-m-pol6'],['for','f-m-pol6'],['cac','c-m-pol6']]},
  {n:'Semana 7 · Psicopatologia e promoção da saúde',d:'Termos e definições; promoção da saúde e intersetorialidade.',ids:[['mem','m-psico'],['ter','q-m-psico'],['for','f-m-psico'],['cac','c-m-psico'],['mem','m-pol7'],['ter','q-m-pol7'],['for','f-m-pol7'],['cac','c-m-pol7']]},
  {n:'Semana 8 · Reforma psiquiátrica, rede e saúde digital',d:'RAPS, internações, normas e marcos legais; telessaúde, segurança e humanização.',ids:[['tri','t-raps'],['tri','t-interna'],['mem','m-norma'],['ter','q-m-norma'],['for','f-m-norma'],['ord','o-marcos'],['mem','m-pol8'],['ter','q-m-pol8'],['for','f-m-pol8'],['cac','c-m-pol8']]},
  {n:'Semana 9 · Ética, ECA e bioética',d:'Regras éticas, medidas do ECA e socioeducativas; bioética e justiça distributiva.',ids:[['mem','m-etica'],['ter','q-m-etica'],['for','f-m-etica'],['tri','t-eca'],['ord','o-socio'],['mem','m-pol9'],['ter','q-m-pol9'],['for','f-m-pol9'],['cac','c-m-pol9']]},
  {n:'Português · Conceitos gerais',d:'Visão geral de semântica e gramática do edital.',ids:[['mem','m-port'],['ter','q-m-port'],['for','f-m-port'],['cac','c-m-port']]},
  {n:'Português · Pontuação e classes de palavras',d:'Semanas 3 a 5.',ids:[['mem','m-ppont'],['ter','q-m-ppont'],['for','f-m-ppont'],['cac','c-m-ppont'],['mem','m-pclasses'],['ter','q-m-pclasses'],['for','f-m-pclasses'],['cac','c-m-pclasses']]},
  {n:'Português · Concordância, regência e crase',d:'Semanas 6 a 8.',ids:[['mem','m-pconc'],['ter','q-m-pconc'],['for','f-m-pconc'],['cac','c-m-pconc'],['mem','m-preg'],['ter','q-m-preg'],['for','f-m-preg'],['cac','c-m-preg'],['mem','m-pcrase'],['ter','q-m-pcrase'],['for','f-m-pcrase'],['cac','c-m-pcrase']]},
  {n:'Psicologia Geral · História da Psicologia',d:'Pioneiros, escolas e marcos.',ids:[['mem', 'm-n-hist'], ['ter', 'q-m-n-hist'], ['for', 'f-m-n-hist'], ['cac', 'c-m-n-hist'], ['mem', 'm-n-esc'], ['ter', 'q-m-n-esc'], ['for', 'f-m-n-esc'], ['cac', 'c-m-n-esc'], ['tri', 't-n-hist'], ['ord', 'o-n-hist'], ['ter', 'q-n-hist']]},
  {n:'Psicologia Experimental · Método e controle',d:'Método científico, variáveis, grupos e hipóteses.',ids:[['mem', 'm-n-exp'], ['ter', 'q-m-n-exp'], ['for', 'f-m-n-exp'], ['cac', 'c-m-n-exp'], ['mem', 'm-n-var'], ['ter', 'q-m-n-var'], ['for', 'f-m-n-var'], ['cac', 'c-m-n-var'], ['tri', 't-n-var'], ['tri', 't-n-grp'], ['ord', 'o-n-met'], ['ter', 'q-n-exp']]},
  {n:'Pesquisa em Psicologia · Métodos, ética e estatística',d:'Tipos de pesquisa, ética, estatística, correlação e causalidade.',ids:[['mem', 'm-n-tip'], ['ter', 'q-m-n-tip'], ['for', 'f-m-n-tip'], ['cac', 'c-m-n-tip'], ['mem', 'm-n-etica'], ['ter', 'q-m-n-etica'], ['for', 'f-m-n-etica'], ['cac', 'c-m-n-etica'], ['mem', 'm-n-est'], ['ter', 'q-m-n-est'], ['for', 'f-m-n-est'], ['cac', 'c-m-n-est'], ['mem', 'm-n-cor'], ['ter', 'q-m-n-cor'], ['for', 'f-m-n-cor'], ['cac', 'c-m-n-cor'], ['tri', 't-n-esc'], ['tri', 't-n-etica'], ['tri', 't-n-cor'], ['ter', 'q-n-pesq']]},
  {n:'Política de Saúde · Antecedentes e criação do SUS',d:'Antes do SUS, conceito de saúde, direito à saúde e criação do SUS.',ids:[['mem', 'm-n-ant'], ['ter', 'q-m-n-ant'], ['for', 'f-m-n-ant'], ['cac', 'c-m-n-ant'], ['mem', 'm-n-dir'], ['ter', 'q-m-n-dir'], ['for', 'f-m-n-dir'], ['cac', 'c-m-n-dir'], ['tri', 't-n-mod'], ['tri', 't-n-seg'], ['ord', 'o-n-sus'], ['ter', 'q-n-sus']]},
  {n:'Desafio final',d:'Enfrente o seu recorde.',ids:[]}
];
/* capítulos na ordem das semanas do roteiro; em cada um, da base ao desafio (memória, escolha, forca, caça-palavras); só entram conjuntos que existem */
Jg.fases=function(){ const out=[], usado={}, ult=Jg.CAPS.length-1;
  const add=(t,s,c)=>{ const k=t+':'+s.id; if(usado[k]) return; usado[k]=1; out.push({t:t,s:s,cap:c}); };
  /* a Memória fecha cada tema: vai para depois dos outros jogos do mesmo tema (q-, f-, c- + o mesmo nome) */
  const tema=id=>String(id).replace(/^[qfc]-/,'');
  Jg.CAPS.forEach((c,ci)=>{ const ids=c.ids.slice();
    for(let i=0;i<ids.length;i++){ if(ids[i][0]!=='mem') continue; let ult2=i;
      for(let j=i+1;j<ids.length;j++) if(ids[j][0]!=='mem'&&tema(ids[j][1])===ids[i][1]) ult2=j;
      if(ult2>i){ const m=ids.splice(i,1)[0]; ids.splice(ult2,0,m); i--; } }
    ids.forEach(x=>{ const s=Jg.achar(x[0],x[1]); if(s) add(x[0],s,ci); }); });
  ['tri'].forEach(t=>Jg.SETS[t].forEach(s=>{ if(/^[mt]-(abord|psico|etica|norma|raps|interna|eca)$/.test(s.id)) add(t,s,ult); }));
  const dt=Jg.achar('tri','t-raps'); if(dt) add('duelo',Jg.dueSet('tri',dt,true),ult);
  Jg.SETS.mem.forEach(s=>{ if(/^m-(abord|psico|etica|norma|raps|interna|eca)$/.test(s.id)) add('mem',s,ult); });
  return out; };
Jg.bonus=function(){ return Jg.ordSets().filter(s=>s.user).map(s=>({t:'ord',s:s})).concat(Jg.terSets().filter(s=>s.fc).map(s=>({t:'ter',s:s}))).concat(Jg.quaSets().map(s=>({t:'qua',s:s}))).concat(Jg.forSets().filter(s=>s.fc).map(s=>({t:'for',s:s}))).concat(Jg.cacSets().filter(s=>s.fc).map(s=>({t:'cac',s:s}))).concat(Jg.dueSets().filter(s=>s.user&&!s.fixo).map(s=>({t:'duelo',s:s}))); };
Jg.trilhaTela=function(){ const E=Jg.est().est||{}, F=Jg.fases(), B=Jg.bonus(), feitas=F.filter(f=>E[f.s.id]>=1).length, prox=F.findIndex(f=>!(E[f.s.id]>=1));
  const li=(f,n,st)=>{ const e=E[f.s.id]||0, on=st!=='lock';
    return '<li class="jtf '+st+'"><span class="jtf-n" aria-hidden="true">'+(st==='done'?Jg.svg('check'):st==='lock'?Jg.svg('lock'):n)+'</span><button type="button" class="jp" '+(on?'data-jg="abrir:'+f.t+':'+f.s.id+'"':'disabled')+'><span class="jp-t"><b>'+UI.esc(f.s.nome)+'</b><small>'+(f.t==='duelo'?'Duelo · '+Jg.NOME[f.s.t]:Jg.NOME[f.t])+(st==='lock'?' · conclua a fase anterior':'')+'</small><em class="jtf-s" role="img" aria-label="'+e+' de 3 estrelas">'+[1,2,3].map(k=>'<span style="color:'+(k<=e?'#F5B800':'#CFC9EE')+'">'+Jg.svg('star')+'</span>').join('')+'</em></span>'+(on?'<span class="jp-go">'+Jg.svg('play')+'</span>':'')+'</button></li>'; };
  const cabe=(f,i)=>{ if(i&&F[i-1].cap===f.cap) return ''; const c=Jg.CAPS[f.cap]||{n:'Mais desafios',d:''}, tot=F.filter(x=>x.cap===f.cap), ok=tot.filter(x=>E[x.s.id]>=1).length; return '<li class="jtc"><b>'+UI.esc(c.n)+'</b><span>'+ok+'/'+tot.length+'</span>'+(c.d?'<small>'+UI.esc(c.d)+'</small>':'')+'</li>'; };
  const pct=F.length?Math.round(feitas*100/F.length):0;
  return {body:Jg.hero()+'<section class="jtr-h"><h3>Trilha do edital</h3><p>'+(feitas>=F.length&&F.length?'Trilha completa. Jogue de novo para buscar mais estrelas.':D.plural(feitas,'fase concluída','fases concluídas')+' de '+F.length+'. Os capítulos seguem as semanas do roteiro. Terminar uma fase, com qualquer nota, libera a próxima. Rejogue para buscar mais estrelas.')+'</p><div class="jtr-bar" role="img" aria-label="'+pct+'% da trilha"><i style="width:'+pct+'%"></i></div></section>'+
    '<ol class="jtr">'+F.map((f,i)=>cabe(f,i)+li(f,i+1,E[f.s.id]>=1?'done':i===prox?'next':'lock')).join('')+'</ol>'+
    (B.length?'<h3 class="jtr-t">Bônus das suas anotações e cartões</h3><p class="jtr-d">Sempre liberadas. Aparecem quando você cria listas numeradas nas notas ou flashcards curtos.</p><ol class="jtr">'+B.map((f,i)=>li(f,i+1,E[f.s.id]>=1?'done':'next')).join('')+'</ol>':'')}; };
/* ===== QUEBRA-CABEÇA DE QUADRO: as células preenchidas dos seus quadros viram lacunas ===== */
Jg.quaSets=function(){ const L=[]; try{ Object.entries(Store.data.quadros||{}).forEach(([qid,q])=>{ if(!q||!Array.isArray(q.cols)) return; const cel=[];
      Qd.L(q).forEach((f,r)=>q.cols.forEach(c=>{ const t=String((q.cel||{})[c.k+'_'+r]||'').trim(); if(t.length>=3&&t.length<=180) cel.push({t:t,lab:f[0]+' · '+(c.n||'coluna'),lin:f[0],col:c.n||'coluna',key:c.k+'_'+r}); }));
      if(cel.length>=4) L.push({id:'qq-'+qid,nome:q.nome||'Meu quadro',desc:cel.length+' células preenchidas. Cada rodada tira até 6 e você devolve cada trecho ao lugar.',nota:'Vem do seu quadro. Para mudar o conteúdo, edite em Ferramentas › Quadros.',qid:qid,qn:q.nome||'Quadro',itens:()=>cel}); }); }catch(e){}
  return L; };
Jg.tileQua=function(){ const art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><rect x="40" y="20" width="110" height="46" rx="10" fill="#fff"/><rect x="170" y="20" width="110" height="46" rx="10" fill="#fff" opacity=".9"/><rect x="40" y="82" width="110" height="46" rx="10" fill="none" stroke="#D4F25A" stroke-width="3" stroke-dasharray="7 6"/><g transform="rotate(-6 225 105)"><rect x="170" y="82" width="110" height="46" rx="10" fill="#D4F25A"/><rect x="186" y="101" width="70" height="8" rx="4" fill="#140D3F" opacity=".7"/></g></svg>', L=Jg.quaSets();
  return '<section class="jt jt-qua"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Quebra-cabeça de quadro</h3><p>Trechos tirados dos seus quadros comparativos voltam para a célula certa: toque no trecho e depois na lacuna.</p>'+
    (L.length?'<ul>'+L.map(s=>'<li><button type="button" class="jp" data-jg="abrir:qua:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('qua',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>':
      '<ul><li><button type="button" class="jp" data-jg="irq"><span class="jp-t"><b>Preencha um quadro primeiro</b><small>Com pelo menos 4 células escritas em Ferramentas › Quadros, ele aparece aqui.</small></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li></ul>')+'</div></section>'; };
Jg.quaIni=function(s){ const vis={}, pool=Jg.rod(s.id,s.itens().filter(c=>vis[c.t]?false:(vis[c.t]=1)),6,c=>c.key);
  Jg.g={tipo:'qua',s:s,slots:pool.map(c=>({lab:c.lab,lin:c.lin,col:c.col,t:c.t,key:c.key,put:-1,ok:false,mal:false,errou:false})),bank:Jg.shuffle(pool.map(c=>({t:c.t,used:false}))),sel:-1,erros:0,antes:Jg.nivel()};
  Jg.tela('<div class="jg-hud"><span class="jg-chip" id="jg-t">0 erros</span></div><div class="qc-pg"><span id="qc-n"></span><i><b id="qc-b"></b></i></div><p class="jg-dica" id="jg-m" role="status" aria-live="polite">Toque num trecho e depois na lacuna onde ele vai.</p><div class="qc-bd" id="jg-ord"></div><div class="qc-bj"><h3 class="jg-st">Peças</h3><ul class="jg-ord" id="jg-bank"></ul><div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="qc">Conferir</button></div></div>');
  Jg.quaPinta(); };
Jg.quaPinta=function(){ const g=Jg.g, e=document.getElementById('jg-ord'), b=document.getElementById('jg-bank'); if(!g||g.tipo!=='qua'||!e||!b) return;
  const n=g.slots.length, p=g.slots.filter(x=>x.put>=0).length, sx=b.scrollLeft, sy=b.scrollTop;
  document.getElementById('qc-n').textContent=p+' de '+n+' peças encaixadas'; document.getElementById('qc-b').style.width=(100*p/n)+'%';
  e.innerHTML=Array.from(new Set(g.slots.map(x=>x.lin))).map(l=>'<section><h4>'+UI.esc(l)+'</h4>'+g.slots.map((x,i)=>x.lin!==l?'':'<button type="button" class="qc-sl'+(x.ok?' ok':'')+(x.mal?' no':'')+(x.put<0?' vz':'')+'" data-jg="s:'+i+'"'+(x.ok?' disabled':'')+' aria-label="'+UI.esc(x.lab)+': '+(x.put>=0?UI.esc(g.bank[x.put].t)+(x.ok?', certo':x.mal?', errado':''):'vazio')+'"><small>'+UI.esc(x.col)+'</small><span>'+(x.put>=0?UI.esc(g.bank[x.put].t):'Encaixe aqui')+'</span></button>').join('')+'</section>').join('');
  b.innerHTML=g.bank.map((x,k)=>x.used?'':'<li><button type="button" class="jg-oi'+(g.sel===k?' sel':'')+'" data-jg="p:'+k+'"><span class="jg-ot"><b>'+UI.esc(x.t)+'</b></span></button></li>').join('')||'<li><p class="jg-dica">Todos os trechos estão nas lacunas. Toque em Conferir.</p></li>'; b.scrollLeft=sx; b.scrollTop=sy; };
Jg.quaPick=function(k){ const g=Jg.g; if(!g||g.tipo!=='qua'||!g.bank[k]||g.bank[k].used) return; g.slots.forEach(x=>{ x.mal=false; }); g.sel=g.sel===k?-1:k; Jg.som('tick'); Jg.quaPinta(); };
Jg.quaSlot=function(i){ const g=Jg.g, x=g&&g.slots[i]; if(!g||g.tipo!=='qua'||!x||x.ok) return; g.slots.forEach(y=>{ y.mal=false; });
  if(g.sel>=0){ if(x.put>=0) g.bank[x.put].used=false; x.put=g.sel; g.bank[g.sel].used=true; g.sel=-1; } else if(x.put>=0){ g.bank[x.put].used=false; x.put=-1; }
  Jg.som('tick'); Jg.quaPinta(); };
Jg.quaConfere=function(){ const g=Jg.g; if(!g||g.tipo!=='qua') return; const m=document.getElementById('jg-m');
  if(g.slots.some(x=>x.put<0)){ m.className='jg-dica no'; m.textContent='Coloque todos os trechos antes de conferir.'; Jg.som('no'); return; }
  let c=0; g.slots.forEach(x=>{ if(x.ok){ c++; return; } if(g.bank[x.put].t===x.t){ x.ok=true; x.mal=false; c++; } else{ x.mal=true; x.errou=true; g.erros++; } });
  document.getElementById('jg-t').textContent=D.plural(g.erros,'erro','erros'); Jg.quaPinta();
  if(c===g.slots.length){ m.className='jg-dica ok'; m.innerHTML=Jg.svg('check','jg-ck')+'<span>Tudo no lugar.</span>'; Jg.som('ok'); Jg.burst(document.getElementById('jg-ord'),14); clearTimeout(Jg._to); Jg._to=Jg.to(Jg.quaFim,1000); return; }
  m.className='jg-dica no'; m.textContent=c+' de '+g.slots.length+' no lugar. Toque nos vermelhos para tirar o trecho e tente outro.'; Jg.som('no'); };
Jg.quaFim=function(){ const g=Jg.g; if(!g||g.tipo!=='qua') return; const n=g.slots.length, er=g.erros, xp=10+n*4+Math.max(0,15-3*er), est=er===0?3:er<=3?2:1, rec=Jg.grava(g.s.id,er,true,xp); Jg.ultQ={s:g.s,err:g.slots.filter(x=>x.errou)}; Jg.g=null;
  Jg.fimTela({titulo:est===3?'Quadro na ponta da língua':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'qua:'+g.s.id,nota:g.s.nota,reverT:'O quadro certo',stats:[['erros',er],['células',n]],
    rever:g.slots.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.lab)+'</b><span>'+UI.esc(x.t)+'</span></li>').join(''),
    extra:Jg.ultQ.err.length?'<button type="button" class="jg-btn g" id="jg-qf" data-jg="qf">Criar flashcards com o que errei</button>':''}); };
Jg.quaCartoes=function(){ const u=Jg.ultQ, b=document.getElementById('jg-qf'); if(!u||!b||b.disabled) return; Store.data.flashcards=Store.data.flashcards||{};
  u.err.forEach(x=>Fc.cria('jq_'+u.s.qid+'_'+x.key,u.s.qn+' — '+x.lab,x.t,'')); Store.save(); b.disabled=true; b.textContent='Cartões criados em Revisar › Flashcards'; };
/* ===== FORCA DO EDITAL: adivinhe o termo pela definição, letra a letra ===== */
Jg.forNorm=function(c){ return String(c).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase(); };
Jg.forOk=function(t){ if(!Jg.semCitacao(t)) return false; const n=Jg.forNorm(t).replace(/[^A-Z]/g,'').length; return n>=4&&n<=18&&String(t).length<=28; };
Jg.forSets=function(){ const L=Jg.SETS.mem.map(s=>{ const it=[]; s.pares.forEach((p,i)=>[[p[0],p[1]],[p[1],p[0]]].forEach((x,d)=>{ if(Jg.forOk(x[0])&&x[1].length<=160&&x[0]!==x[1]) it.push({t:x[0],h:x[1],k:i*2+d}); }));
    return {id:'f-'+s.id,nome:s.nome,desc:'Descubra o termo pela dica, letra a letra. Base: '+s.nome.toLowerCase()+'.',nota:s.nota,a:Jg.TERA[s.id]||'',itens:()=>it,n:it.length}; }).filter(s=>s.n>=5);
  try{ const F=Fc.todos().filter(c=>c.f&&c.v&&c.f.length<=160&&Jg.forOk(c.v)); if(F.length>=5) L.push({id:'f-fc',nome:'Meus flashcards',desc:'O verso do cartão é a palavra; a frente é a dica. Os erros voltam para Revisar.',nota:'',a:'',fc:true,n:F.length,itens:()=>F.map((c,k)=>({t:c.v,h:c.f,k:k,fid:c.id}))}); }catch(e){}
  return L; };
Jg.tileFor=function(){ const art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M40 120h38M59 120V30h60v16" opacity=".9"/></g><circle cx="119" cy="58" r="11" fill="none" stroke="#FF9BD2" stroke-width="5"/><g><rect x="160" y="100" width="26" height="6" rx="3" fill="#fff"/><rect x="194" y="100" width="26" height="6" rx="3" fill="#fff"/><rect x="228" y="100" width="26" height="6" rx="3" fill="#fff"/><rect x="262" y="100" width="26" height="6" rx="3" fill="#fff"/><text x="207" y="92" font-size="28" font-weight="800" text-anchor="middle" fill="#D4F25A" font-family="Inter,sans-serif">E</text></g></svg>', L=Jg.forSets();
  return '<section class="jt jt-for"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Forca do edital</h3><p>Uma dica aparece e você descobre o termo escolhendo letras. Seis erros encerram a palavra. Seus flashcards curtos também entram.</p><ul>'+
    L.map(s=>'<li><button type="button" class="jp" data-jg="abrir:for:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('for',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul></div></section>'; };
Jg.forIni=function(s){ const fila=Jg.rod(s.id,s.itens(),5,x=>x.k||x.t); Jg.g={tipo:'for',s:s,fila:fila,i:0,ac:0,xp:0,et:0,err:[],antes:Jg.nivel(),w:null}; Jg.forPerg(); };
Jg.forPerg=function(){ const g=Jg.g; if(!g||g.tipo!=='for') return; if(g.i>=g.fila.length) return Jg.forFim(); const it=g.fila[g.i]; g.w={it:it,ns:Jg.forNorm(it.t),u:{},erros:0,fim:false};
  const tec='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l=>'<button type="button" class="jg-k" id="jg-k'+l+'" data-jg="l:'+l+'">'+l+'</button>').join('');
  Jg.tela('<div class="jg-hud"><span class="jg-chip" id="jg-n">'+Jg.posTxt(g,'Palavra')+'</span><span class="jg-chip" id="jg-e">Erros 0 de 6</span></div><div class="jg-q"><small>Dica</small>'+UI.esc(it.h)+'</div><p class="jg-dica" id="jg-m" role="status" aria-live="polite"></p><div class="jg-pal" id="jg-pal" role="img"></div><div class="jg-kb">'+tec+'</div>');
  Jg.forPinta(); };
Jg.forPinta=function(){ const g=Jg.g, w=g&&g.w, e=document.getElementById('jg-pal'); if(!w||!e) return; const L=Array.from(w.it.t), N=Array.from(w.ns); let aria='';
  e.innerHTML=L.map((ch,i)=>{ const n=N[i]||ch; if(/[A-Z]/.test(n)){ const v=w.u[n]||w.fim; aria+=v?ch.toUpperCase():' _ '; return '<span class="jg-lt'+(w.fim&&!w.u[n]?' no':'')+'">'+(v?UI.esc(ch.toUpperCase()):'')+'</span>'; } if(ch===' '){ aria+=' '; return '<span class="jg-lt sp"></span>'; } aria+=ch; return '<span class="jg-lt fx">'+UI.esc(ch)+'</span>'; }).join('');
  e.setAttribute('aria-label','Palavra: '+aria); };
Jg.forTecla=function(l){ const g=Jg.g, w=g&&g.w; if(!g||g.tipo!=='for'||!w||w.fim||w.u[l]||!/^[A-Z]$/.test(l)) return; w.u[l]=1; const k=document.getElementById('jg-k'+l), acerto=w.ns.indexOf(l)>=0; if(k){ k.disabled=true; k.classList.add(acerto?'ok':'no'); }
  if(!acerto){ w.erros++; g.et++; Jg.som('no'); document.getElementById('jg-e').textContent='Erros '+w.erros+' de 6'; } else Jg.som('tick');
  const ganhou=Array.from(w.ns).every(c=>!/[A-Z]/.test(c)||w.u[c]), perdeu=!ganhou&&w.erros>=6, m=document.getElementById('jg-m'); Jg.forPinta(); if(!ganhou&&!perdeu) return;
  w.fim=true; document.querySelectorAll('.jg-k').forEach(b=>{ b.disabled=true; });
  if(ganhou){ if(!w.it.re) g.ac++; g.xp+=6+(6-w.erros); m.className='jg-dica ok'; m.innerHTML=Jg.svg('check','jg-ck')+'<span>Isso: '+UI.esc(w.it.t)+'</span>'; Jg.som('ok'); Jg.burst(document.getElementById('jg-pal'),12); }
  else{ if(!w.it.re) g.err.push(w.it); const vol=Jg.retorna(g,w.it); m.className='jg-dica no'; m.textContent='Acabaram as tentativas. Era: '+w.it.t+''; Jg.forPinta();
    if(g.s.fc&&!w.it.re){ const cd=(Store.data.flashcards||{})[w.it.fid]; if(cd){ cd.feita=''; Fc.responder(cd,'errei'); Store.save(); } } }
  clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; g.i++; Jg.forPerg(); },ganhou?1000:2000); };
Jg.forFim=function(){ const g=Jg.g; if(!g||g.tipo!=='for') return; const n=g.nb||g.fila.length, xp=g.xp+(n&&g.ac===n?10:0), est=g.ac===n&&g.et<=5?3:g.ac/n>=.6?2:1, rec=Jg.grava(g.s.id,g.ac,false,xp); Jg.ultF={s:g.s,err:g.err}; Jg.g=null;
  const nota=g.s.fc?(g.err.length?'Os cartões que você errou voltaram para a fila de Revisar.':'Você acertou todas: a fila de Revisar não mudou.'):g.s.nota;
  Jg.fimTela({titulo:est===3?'Palavras na ponta da língua':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'for:'+g.s.id,nota:nota,reverT:g.err.length?'Para rever':'',stats:[['acertos',g.ac],['erros de letra',g.et]],
    rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.t)+'</b><span>'+UI.esc(x.h)+'</span></li>').join(''),
    extra:(!g.s.fc&&g.err.length)?'<button type="button" class="jg-btn g" id="jg-ff" data-jg="ff">Criar flashcards com o que errei</button>':''}); };
Jg.forCartoes=function(){ const u=Jg.ultF, b=document.getElementById('jg-ff'); if(!u||!b||b.disabled) return; Store.data.flashcards=Store.data.flashcards||{};
  u.err.forEach(x=>Fc.cria('jf_'+u.s.id+'_'+x.k,x.h,x.t,u.s.a||'')); Store.save(); b.disabled=true; b.textContent='Cartões criados em Revisar › Flashcards'; };
/* ===== CAÇA-PALAVRAS TEMÁTICO: ache no quadro os termos de um assunto, guiada pelas dicas ===== */
Jg.CACD=[[0,1],[1,0],[1,1],[-1,1]];
Jg.cacNorm=function(t){ return Jg.forNorm(t).replace(/[^A-Z0-9]/g,''); };
Jg.semCitacao=function(t){ const s=String(t).trim(); return !(/[0-9§º°]/.test(s)||/^(art\b|arts\b|lei\b|cf\b|decreto\b|portaria\b|resolu)/i.test(s)); };
Jg.cacOk=function(t){ if(!Jg.semCitacao(t)) return false; const n=Jg.cacNorm(t).length; return n>=4&&n<=12&&String(t).length<=28; };
Jg.cacSets=function(){ const L=Jg.SETS.mem.map(s=>{ const it=[]; s.pares.forEach((p,i)=>[[p[0],p[1]],[p[1],p[0]]].forEach((x,d)=>{ if(Jg.cacOk(x[0])&&x[1].length<=160&&x[0]!==x[1]) it.push({t:x[0],h:x[1],k:i*2+d,par:i}); }));
    return {id:'c-'+s.id,nome:s.nome,desc:'Ache no quadro os termos pelas dicas. Base: '+s.nome.toLowerCase()+'.',nota:s.nota,a:Jg.TERA[s.id]||'',itens:()=>it,n:it.length}; }).filter(s=>s.n>=5);
  try{ const F=Fc.todos().filter(c=>c.f&&c.v&&c.f.length<=160&&Jg.cacOk(c.v)); if(F.length>=5) L.push({id:'c-fc',nome:'Meus flashcards',desc:'O verso do cartão é o termo escondido; a frente é a dica. Os cartões que pedirem dica voltam para Revisar.',nota:'',a:'',fc:true,n:F.length,itens:()=>F.map((c,k)=>({t:c.v,h:c.f,k:k,par:k,fid:c.id}))}); }catch(e){}
  return L; };
/* monta o quadro: até 6 termos, 4 direções (sem palavras de trás para frente), cruzando letras iguais */
Jg.cacGera=function(pool){ let melhor=null;
  for(let t=0;t<40;t++){ const esc=[], usados=[];
    Jg.shuffle(pool.slice()).forEach(it=>{ const w=Jg.cacNorm(it.t), h=Jg.cacNorm(it.h); if(esc.length>=6||esc.some(e=>e.it.par===it.par||Jg.cacNorm(e.it.h)===w||e.w===h)||usados.some(u=>u.indexOf(w)>=0||w.indexOf(u)>=0)) return; usados.push(w); esc.push({it:it,w:w}); });
    if(esc.length<4) return null;
    const n=Math.min(12,Math.max(9,esc.reduce((m,x)=>Math.max(m,x.w.length),0))), G=Array.from({length:n},()=>Array(n).fill('')), ws=[];
    esc.slice().sort((a,b)=>b.w.length-a.w.length).forEach(x=>{ const L=x.w.length;
      for(let k=0;k<150;k++){ const d=Jg.CACD[Math.floor(Math.random()*4)], dr=d[0], dc=d[1];
        const r0=dr===0?Math.floor(Math.random()*n):dr===1?Math.floor(Math.random()*(n-L+1)):L-1+Math.floor(Math.random()*(n-L+1)), c0=Math.floor(Math.random()*(n-L+1)), cells=[]; let ok=true;
        for(let i=0;i<L&&ok;i++){ const r=r0+dr*i, c=c0+dc*i, v=G[r][c]; if(v&&v!==x.w[i]) ok=false; else cells.push(r*n+c); }
        if(ok){ cells.forEach((q,i)=>{ G[Math.floor(q/n)][q%n]=x.w[i]; }); ws.push({it:x.it,w:x.w,sol:cells,ok:false,dica:false}); return; } } });
    if(!melhor||ws.length>melhor.ws.length) melhor={n:n,G:G,ws:ws};
    if(ws.length===esc.length) break; }
  if(!melhor||melhor.ws.length<4) return null;
  const dig=melhor.ws.some(x=>/\d/.test(x.w)), AB='AAAAEEEEIIIOOOUUSSRRTTNNLLCCDDMMPPVBGFHQJXZ'+(dig?'0123456789':'');
  melhor.G=melhor.G.map(l=>l.map(v=>v||AB[Math.floor(Math.random()*AB.length)])); Jg.shuffle(melhor.ws); return melhor; };
Jg.tileCac=function(){ const art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><g font-family="Inter,sans-serif" font-weight="800" font-size="20" fill="#fff" opacity=".9" text-anchor="middle">'+
    [0,1,2,3,4,5].map(c=>[0,1,2,3].map(r=>'<text x="'+(70+c*36)+'" y="'+(40+r*30)+'">'+'ASRTEOMNLPCDBIUG'[(c*5+r*3)%16]+'</text>').join('')).join('')+'</g><rect x="52" y="52" width="216" height="26" rx="13" fill="#D4F25A" opacity=".55" transform="rotate(0)"/></svg>', L=Jg.cacSets();
  return '<section class="jt jt-cac"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Caça-palavras temático</h3><p>Leia a dica e ache o termo no quadro, na horizontal, na vertical ou na diagonal: toque na primeira letra e depois na última. Seus flashcards curtos também entram.</p><ul>'+
    L.map(s=>'<li><button type="button" class="jp" data-jg="abrir:cac:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('cac',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul></div></section>'; };
Jg.cacIni=function(s){ const R=Jg.cacGera(s.itens());
  if(!R){ Jg.tela('<p class="jg-dica no">Há poucos termos neste assunto para montar o quadro.</p><div class="jg-bt"><button type="button" class="jg-btn g" data-foco data-jg="x">Voltar aos jogos</button></div>'); return; }
  Jg.g={tipo:'cac',s:s,n:R.n,G:R.G,ws:R.ws,sel:-1,erros:0,ach:0,cor:{},mal:null,trava:false,t0:Date.now(),antes:Jg.nivel()};
  Jg.tela('<div class="jg-hud"><span class="jg-chip" id="jg-t">0 erros</span><span class="jg-chip" id="jg-a"></span><span class="jg-chip" id="jg-tm">0:00</span></div>'+
    '<p class="jg-dica" id="jg-m" role="status" aria-live="polite"></p>'+
    '<div class="jg-cp" id="jg-cp" style="--n:'+R.n+'" role="group" aria-label="Quadro de letras"></div>'+
    '<div class="jg-bt"><button type="button" class="jg-btn g" data-jg="kd">Dica: marcar uma inicial (conta como um erro)</button></div>'+
    '<h3 class="jg-st">Termos para achar</h3><ul class="jg-rv" id="jg-cl"></ul>');
  clearInterval(Jg._iv); Jg._iv=setInterval(()=>{ const g=Jg.g, e=document.getElementById('jg-tm'); if(!g||g.tipo!=='cac'||!e) return; const q=Math.floor((Date.now()-g.t0)/1000); e.textContent=Jg.dueTempo(q); },1000);
  Jg.cacPinta(); };
Jg.cacPinta=function(){ const g=Jg.g, e=document.getElementById('jg-cp'), l=document.getElementById('jg-cl'); if(!g||g.tipo!=='cac'||!e||!l) return; const n=g.n, dc={};
  g.ws.forEach(w=>{ if(w.dica&&!w.ok) dc[w.sol[0]]=1; });
  e.innerHTML=g.G.map((lin,r)=>lin.map((ch,c)=>{ const i=r*n+c, ok=g.cor[i]!==undefined, mal=g.mal&&g.mal.indexOf(i)>=0;
    return '<button type="button" class="jg-ce'+(ok?' ok':'')+(g.sel===i?' sel':'')+(mal?' no':'')+(dc[i]?' dc':'')+'" data-jg="kc:'+i+'"'+(ok?' style="--c:'+g.cor[i]+'"':'')+' aria-label="Linha '+(r+1)+', coluna '+(c+1)+', '+ch+(ok?', parte de um termo achado':g.sel===i?', início selecionado':dc[i]?', inicial de um termo, dica':'')+'">'+ch+'</button>'; }).join('')).join('');
  l.innerHTML=g.ws.map((w,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(w.ok?w.it.t:w.it.h)+'</b><span>'+(w.ok?UI.esc(w.it.h):w.w.length+(/\d/.test(w.w)?' caracteres':' letras'))+(w.ok?'':(w.dica?' · inicial marcada':''))+'</span></li>').join('');
  document.getElementById('jg-t').textContent=D.plural(g.erros,'erro','erros'); document.getElementById('jg-a').textContent=g.ach+' de '+g.ws.length+' achados'; };
Jg.cacCel=function(i){ const g=Jg.g; if(!g||g.tipo!=='cac'||g.trava||i<0||i>=g.n*g.n) return; const n=g.n;
  if(g.sel<0){ g.sel=i; Jg.som('tick'); return Jg.cacPinta(); }
  if(g.sel===i){ g.sel=-1; return Jg.cacPinta(); }
  const r0=Math.floor(g.sel/n), c0=g.sel%n, dr=Math.floor(i/n)-r0, dc=i%n-c0;
  if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc))){ g.sel=i; Jg.som('tick'); return Jg.cacPinta(); }
  const L=Math.max(Math.abs(dr),Math.abs(dc))+1, sr=Math.sign(dr), sc=Math.sign(dc), cel=[]; let t='';
  for(let k=0;k<L;k++){ const q=(r0+sr*k)*n+(c0+sc*k); cel.push(q); t+=g.G[Math.floor(q/n)][q%n]; }
  const rv=t.split('').reverse().join(''), w=g.ws.find(x=>!x.ok&&(x.w===t||x.w===rv)), m=document.getElementById('jg-m'); g.sel=-1;
  if(w){ w.ok=true; g.ach++; const cor=Jg.COR[g.ws.indexOf(w)%4]; cel.forEach(q=>{ g.cor[q]=cor; }); Jg.cacPinta();
    m.className='jg-dica ok'; m.innerHTML=Jg.svg('check','jg-ck')+'<span><b>'+UI.esc(w.it.t)+'</b> = '+UI.esc(w.it.h)+'</span>'; Jg.som('ok'); Jg.burst(document.querySelector('.jg-ce[data-jg="kc:'+i+'"]'),10);
    if(g.ach===g.ws.length) Jg._to=Jg.to(Jg.cacFim,1100); return; }
  g.erros++; g.mal=cel; g.trava=true; Jg.cacPinta(); m.className='jg-dica no'; m.textContent='Essas letras não formam nenhum dos termos. Tente de novo.'; Jg.som('no');
  clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; g.mal=null; g.trava=false; Jg.cacPinta(); },800); };
Jg.cacDica=function(){ const g=Jg.g; if(!g||g.tipo!=='cac'||g.trava) return; const R=g.ws.filter(x=>!x.ok), w=Jg.shuffle(R.filter(x=>!x.dica))[0]||R[0]; if(!w) return; const m=document.getElementById('jg-m');
  if(!w.dica){ w.dica=true; g.erros++; if(g.s.fc){ const cd=(Store.data.flashcards||{})[w.it.fid]; if(cd){ cd.feita=''; Fc.responder(cd,'errei'); Store.save(); } } }
  g.sel=-1; Jg.cacPinta(); m.className='jg-dica'; m.textContent='A primeira letra do termo desta dica está marcada em amarelo: '+w.it.h; Jg.som('tick'); };
Jg.cacFim=function(){ const g=Jg.g; if(!g||g.tipo!=='cac') return; clearInterval(Jg._iv); const n=g.ws.length, er=g.erros, xp=10+n*5+Math.max(0,15-3*er), est=er===0?3:er<=3?2:1, rec=Jg.grava(g.s.id,er,true,xp), seg=Math.round((Date.now()-g.t0)/1000), err=g.ws.filter(x=>x.dica).map(x=>x.it);
  Jg.ultC={s:g.s,err:err}; Jg.g=null; const nota=g.s.fc?(err.length?'Os cartões em que você pediu dica voltaram para a fila de Revisar.':'Você não precisou de dicas: a fila de Revisar não mudou.'):g.s.nota;
  Jg.fimTela({titulo:est===3?'Olhar afiado':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'cac:'+g.s.id,nota:nota,reverT:'Os termos do quadro',stats:[['erros',er],['termos',n],['tempo',Jg.dueTempo(seg)]],
    rever:g.ws.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.it.t)+'</b><span>'+UI.esc(x.it.h)+'</span></li>').join(''),
    extra:(!g.s.fc&&err.length)?'<button type="button" class="jg-btn g" id="jg-cc" data-jg="cc">Criar flashcards com o que errei</button>':''}); };
Jg.cacCartoes=function(){ const u=Jg.ultC, b=document.getElementById('jg-cc'); if(!u||!b||b.disabled) return; Store.data.flashcards=Store.data.flashcards||{};
  u.err.forEach(x=>Fc.cria('jc_'+u.s.id+'_'+x.k,x.h,x.t,u.s.a||'')); Store.save(); b.disabled=true; b.textContent='Cartões criados em Revisar › Flashcards'; };
/* ===== DUELO CONTRA SI MESMA: enfrenta o recorde de qualquer jogo, com o fantasma do ritmo da última partida ===== */
Jg.DUE_TIPOS=['mem','tri','ord','ter','qua','for','cac'];
Jg.DUE_MENOR={mem:1,ord:1,qua:1,cac:1};
Jg.dueVt=function(men,v){ return men?D.plural(v,'erro','erros'):D.plural(v,'acerto','acertos'); };
Jg.dueTempo=function(s){ s=Math.round(s); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
Jg.dueSet=function(t,b,fixo){ return {id:'du-'+t+'-'+b.id,nome:b.nome,desc:'Enfrente o seu recorde em '+Jg.NOME[t]+'.',nota:b.nota||'',t:t,base:b,user:!!(b.user||b.fc||b.qid),fixo:!!fixo}; };
Jg.dueSets=function(){ const j=Jg.est(), rit=j.rit||{}, L=[];
  Jg.DUE_TIPOS.forEach(t=>{ (Jg.lista(t)||[]).forEach(b=>{ const fx=t==='tri'&&b.id==='t-raps'; if(j.rec[b.id]||fx) L.push(Jg.dueSet(t,b,fx)); }); });
  return L.sort((a,b)=>((rit[b.base.id]||{}).em||0)-((rit[a.base.id]||{}).em||0)); };
Jg.dueTxt=function(id){ const j=Jg.est(), r=j.rec[id.slice(7)], p=((j.duelo||{}).por||{})[id], U={ven:'vitória',emp:'empate',der:'derrota',ini:'primeiro recorde'};
  return (r?'Recorde a vencer: '+Jg.dueVt(r.menor,r.v):'Sem recorde: esta partida será o primeiro')+(p&&U[p.u]?' · último duelo: '+U[p.u]:''); };
Jg.dueComRec=function(){ const r=Jg.est().rec; return Jg.dueSets().filter(s=>r[s.base.id]); };
Jg.dueSorteio=function(){ const L=Jg.dueComRec(); if(L.length) Jg.act('abrir:duelo:'+L[Math.floor(Math.random()*L.length)].id); };
Jg.dueIni=function(s){ const j=Jg.est(), r=j.rec[s.base.id], f=(j.rit||{})[s.base.id];
  Jg.duelo={id:s.id,t:s.t,bid:s.base.id,alvo:r?{v:r.v,menor:!!r.menor}:null,fan:(f&&Array.isArray(f.p)&&f.p.length>1)?{t:f.t,v:f.v,p:f.p}:null};
  Jg.INI(s.t,s.base); };
/* estado comum dos jogos: progresso (0 a 1) e pontuação na mesma unidade do recorde */
Jg.dueEstado=function(){ const g=Jg.g; if(!g) return null; let p=0, v=0;
  if(g.tipo==='mem'){ p=g.feitas/g.pares.length; v=Math.max(0,g.tent-g.feitas); }
  else if(g.tipo==='tri'){ p=g.i/g.fila.length; v=g.ac; }
  else if(g.tipo==='ord'){ const k=g.o.filter(x=>x.ok).length; p=k/g.o.length; v=Math.max(0,g.tent-(k===g.o.length?1:0)); }
  else if(g.tipo==='ter'){ p=g.i/g.fila.length; v=g.ac; }
  else if(g.tipo==='qua'){ p=g.slots.filter(x=>x.ok).length/g.slots.length; v=g.erros; }
  else if(g.tipo==='for'){ p=(g.i+(g.w&&g.w.fim?1:0))/g.fila.length; v=g.ac; }
  else if(g.tipo==='cac'){ p=g.ach/g.ws.length; v=g.erros; }
  else return null;
  return {p:Math.min(1,Math.max(0,p)),v:v}; };
Jg.fanEm=function(f,s){ const P=f.p; if(s>=f.t) return {p:100,v:f.v}; let a=P[0], b=P[P.length-1];
  for(let i=0;i<P.length;i++){ if(P[i][0]<=s) a=P[i]; else{ b=P[i]; break; } }
  const d=b[0]-a[0], k=d>0?Math.min(1,(s-a[0])/d):0; return {p:a[1]+(b[1]-a[1])*k,v:a[2]}; };
/* gravação do ritmo: toda partida grava, para virar o fantasma da próxima */
Jg.recIni=function(t,s){ clearInterval(Jg._ivR); Jg.recG={bid:s.id,t:t,t0:Date.now(),pts:[[0,0,0]],k:1,n:0}; Jg.duePainel(); Jg._ivR=setInterval(Jg.recTick,500); };
Jg.recTick=function(){ const R=Jg.recG, g=Jg.g; if(!R||!g||g.tipo!==R.t||Jg.pz) return; const e=Jg.dueEstado(); if(!e) return; const sg=(Date.now()-R.t0)/1000; R.n++;
  if(R.n%(2*R.k)===0){ R.pts.push([Math.round(sg),Math.round(e.p*100),e.v]); if(R.pts.length>240){ R.pts=R.pts.filter((x,i)=>i%2===0); R.k*=2; } }
  Jg.dueDesenha(sg,e); };
Jg.duePainel=function(){ const d=Jg.duelo, o=document.getElementById('jogo'); if(!d||!o||document.getElementById('jd')) return; const A=d.alvo, F=d.fan, men=!!Jg.DUE_MENOR[d.t];
  const meta=(A?'Recorde a vencer: '+Jg.dueVt(A.menor,A.v)+'.':'Sem recorde ainda: esta partida será o primeiro.')+(F?' Fantasma: '+Jg.dueTempo(F.t)+'.':' Sem fantasma ainda: esta partida grava o ritmo para o próximo duelo.');
  const h=document.createElement('div'); h.id='jd'; h.className='jd';
  h.innerHTML='<p class="jd-meta">'+UI.esc(meta)+'</p><div class="jd-r"><span class="jd-l">Você</span><div class="jd-bar" aria-hidden="true"><i id="jd-v"></i></div><b id="jd-vv" aria-hidden="true">'+Jg.dueVt(men,0)+'</b></div>'+
    (F?'<div class="jd-r g"><span class="jd-l">Fantasma</span><div class="jd-bar" aria-hidden="true"><i id="jd-g"></i></div><b id="jd-gv" aria-hidden="true">'+Jg.dueVt(men,0)+'</b></div>':'')+'<p class="jd-st" id="jd-st" role="status" aria-live="polite"></p>';
  const hd=o.querySelector('.jg-h'); if(hd) hd.insertAdjacentElement('afterend',h); };
Jg.dueDesenha=function(sg,e){ const d=Jg.duelo, bv=document.getElementById('jd-v'); if(!d||!bv) return; const men=!!Jg.DUE_MENOR[d.t];
  bv.style.width=(e.p*100).toFixed(1)+'%'; document.getElementById('jd-vv').textContent=Jg.dueVt(men,e.v); if(!d.fan) return;
  const f=Jg.fanEm(d.fan,sg), bg=document.getElementById('jd-g'); if(!bg) return; bg.style.width=f.p.toFixed(1)+'%'; document.getElementById('jd-gv').textContent=Jg.dueVt(men,f.v);
  const dp=e.p*100-f.p, k=dp>3?'a':dp<-3?'b':'e', st=document.getElementById('jd-st'); if(st&&st.dataset.k!==k){ st.dataset.k=k; st.textContent=k==='a'?'Você está à frente do fantasma.':k==='b'?'O fantasma está à frente.':'Vocês estão emparelhados.'; } };
(function(){
  const I0=Jg.INI; Jg.INI=function(t,s){ if(t==='duelo') return I0(t,s); const r=I0(t,s); Jg.recIni(t,s); return r; };
  const F0=Jg.fecha; Jg.fecha=function(sil){ clearInterval(Jg._ivR); Jg.recG=null; Jg.duelo=null; return F0.call(Jg,sil); };
  const G0=Jg.grava; Jg.grava=function(id,valor,menor,xp){ Jg._ult={id:id,valor:valor,menor:!!menor}; return G0.apply(Jg,arguments); };
  const T0=Jg.fimTela; Jg.fimTela=function(o){ let r=null; try{ r=Jg.dueFecha(o); }catch(e){ r=null; } T0.call(Jg,o); try{ Jg.dueMostra(r); }catch(e){} };
})();
/* fim da partida: grava o ritmo (novo fantasma) e, se for duelo, decide o resultado */
Jg.dueFecha=function(o){ clearInterval(Jg._ivR); const R=Jg.recG, U=Jg._ult, k=String(o.de).split(':')[1], d=Jg.duelo; Jg.recG=null; Jg._ult=null;
  if(!R||!U||R.bid!==k||U.id!==k) return null;
  const j=Jg.est(), T=Math.round((Date.now()-R.t0)/1000), pts=(R.pts[R.pts.length-1][0]>=T?R.pts.slice(0,-1):R.pts).concat([[T,100,U.valor]]), duelo=!!(d&&d.bid===k), fan=duelo?d.fan:null, alvo=duelo?d.alvo:null; let r=null;
  if(duelo){ const men=!!U.menor; let u, est, bonus, df=0, rap=null;
    if(!alvo){ u='ini'; est=2; bonus=5; }
    else{ df=men?alvo.v-U.valor:U.valor-alvo.v; rap=fan?T<fan.t:null;
      if(df>0||(df===0&&rap)){ u='ven'; est=3; bonus=15; } else if(df===0){ u='emp'; est=2; bonus=5; } else{ u='der'; est=1; bonus=0; } }
    const du=j.duelo=(j.duelo&&typeof j.duelo==='object'&&!Array.isArray(j.duelo))?j.duelo:{}; du.v=du.v||0; du.e=du.e||0; du.d=du.d||0; du.seq=du.seq||0; du.ms=du.ms||0; du.por=du.por||{};
    const pi=du.por[d.id]=du.por[d.id]||{n:0,v:0}; pi.n++; pi.u=u;
    if(u==='ven'){ du.v++; pi.v++; du.seq++; du.ms=Math.max(du.ms,du.seq); } else if(u==='emp'){ du.e++; du.seq=0; } else if(u==='der'){ du.d++; du.seq=0; }
    j.est=j.est||{}; if((j.est[d.id]||0)<est) j.est[d.id]=est;
    j.xp+=bonus; o.xp+=bonus;
    r={u:u,df:df,rap:rap,alvo:alvo,fan:fan,men:men,valor:U.valor,T:T,pts:pts,bonus:bonus,id:d.id}; }
  j.rit=(j.rit&&typeof j.rit==='object'&&!Array.isArray(j.rit))?j.rit:{}; j.rit[k]={t:T,v:U.valor,p:pts,em:Date.now()}; Store.save(); return r; };
Jg.dueMostra=function(r){ if(!r) return; const fim=document.querySelector('.jg-fim'); if(!fim) return; const men=r.men, f=r.fan;
  const TI={ven:'Vitória no duelo',emp:'Empate com o recorde',der:'O recorde ganhou desta vez',ini:'Primeiro recorde registrado'};
  const PQ=r.u==='ini'?'Você ainda não tinha recorde neste jogo: esta partida passa a ser o primeiro.':r.u==='ven'?(r.df>0?'Você superou o recorde.':'Você igualou o recorde e terminou antes do fantasma.'):r.u==='emp'?(f?'Você igualou o recorde, mas não terminou antes do fantasma.':'Você igualou o recorde. Sem fantasma, o empate não se desfaz.'):'Ficou abaixo do recorde. Tente de novo: o ritmo desta partida será o novo fantasma.';
  const L1=r.alvo?'Recorde: '+Jg.dueVt(men,r.alvo.v)+' · Você: '+Jg.dueVt(men,r.valor):'Você: '+Jg.dueVt(men,r.valor);
  const L2=f?'Fantasma: '+Jg.dueTempo(f.t)+' · Você: '+Jg.dueTempo(r.T)+' ('+(r.T<f.t?(f.t-r.T)+' s mais rápido':r.T>f.t?(r.T-f.t)+' s mais lento':'mesmo tempo')+')':'Sem fantasma nesta partida. O ritmo dela ficou gravado para o próximo duelo.';
  const TT=Math.max(r.T,f?f.t:0,1), pl=a=>a.map(q=>(q[0]/TT*300).toFixed(1)+','+(62-q[1]/100*56).toFixed(1)).join(' ');
  const sv='<svg class="jd-sp" viewBox="0 0 300 68" role="img" aria-label="Seu ritmo comparado ao do fantasma, do início ao fim da partida">'+(f?'<polyline class="g" points="'+pl(f.p)+'"/>':'')+'<polyline class="v" points="'+pl(r.pts)+'"/></svg>';
  const h='<section class="jd-fim '+r.u+'" aria-label="Resultado do duelo"><p class="ln">'+UI.esc(PQ)+'</p><p>'+UI.esc(L1)+'</p><p>'+UI.esc(L2)+'</p>'+sv+'<p class="jd-lg"><span>Você</span>'+(f?'<span class="g">Fantasma</span>':'')+'</p>'+(r.bonus?'<p>+'+r.bonus+' XP de bônus do duelo.</p>':'')+'</section>';
  const t=fim.querySelector('.jg-ft'); if(t) t.textContent=TI[r.u]; const st=fim.querySelector('.jg-sts'); if(st) st.insertAdjacentHTML('beforebegin',h);
  const b=fim.querySelector('[data-foco]'); if(b){ b.dataset.jg='ini:duelo:'+r.id; b.textContent='Novo duelo'; } };
/* cartão da aba Jogar e bloco do Placar */
Jg.tileDuelo=function(){ const L=Jg.dueComRec(), art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><rect x="30" y="36" width="260" height="22" rx="11" fill="#fff" opacity=".16"/><rect x="30" y="36" width="168" height="22" rx="11" fill="#fff" opacity=".5"/><circle cx="198" cy="47" r="14" fill="#fff" opacity=".8"/><rect x="30" y="92" width="260" height="22" rx="11" fill="#fff" opacity=".16"/><rect x="30" y="92" width="212" height="22" rx="11" fill="#D4F25A"/><circle cx="242" cy="103" r="14" fill="#D4F25A" stroke="#140D3F" stroke-width="3"/></svg>';
  return '<section class="jt jt-duelo"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Duelo contra si mesma</h3><p>Escolha um jogo que você já jogou e enfrente o seu recorde, com um fantasma que repete o ritmo da última partida. Vence quem fizer melhor; no empate, quem terminar antes.</p>'+
    (L.length?'<button type="button" class="jd-sort" data-jg="dsort">Sortear um duelo</button><ul>'+L.slice(0,8).map(s=>'<li><button type="button" class="jp" data-jg="abrir:duelo:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(Jg.NOME[s.t])+'</small><em>'+UI.esc(Jg.dueTxt(s.id))+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>'+(L.length>8?'<p class="jd-mais">Mostrando os 8 jogos mais recentes, de '+L.length+'.</p>':''):
      '<p class="jd-vz">Jogue qualquer jogo uma vez. O recorde dele passa a aparecer aqui para você enfrentar.</p>')+'</div></section>'; };
Jg.duePlacar=function(){ const du=Jg.est().duelo||{}, por=du.por||{}; let L=[]; try{ L=Jg.dueSets().filter(s=>por[s.id]&&por[s.id].n); }catch(e){}
  return '<section class="jr"><h3>Duelos</h3>'+(L.length?'<ul>'+L.map((s,i)=>'<li><span class="jr-m" aria-hidden="true">'+Jg.mancha(i*17+5,'#5F46E7',.9)+'</span><span class="jr-t"><b>'+UI.esc(s.nome)+'</b><small>Duelo · '+UI.esc(Jg.NOME[s.t])+'</small></span><em>'+D.plural(por[s.id].v||0,'vitória','vitórias')+' em '+D.plural(por[s.id].n,'duelo','duelos')+'</em></li>').join('')+'</ul>'+
    '<p class="jr-n">'+D.plural(du.v||0,'vitória','vitórias')+', '+D.plural(du.e||0,'empate','empates')+' e '+D.plural(du.d||0,'derrota','derrotas')+'. Sequência de vitórias: '+(du.seq||0)+' (maior: '+(du.ms||0)+').</p>':
    '<p class="jr-v">Nenhum duelo ainda. Na aba Jogar, escolha um jogo e enfrente o seu recorde.</p>')+'</section>'; };

/* ===== DESLIZE: uma afirmação tirada das alternativas do banco; direita = verdadeira, esquerda = falsa ===== */
Jg.NOME.des='Deslize';
Jg._lista0=Jg.lista; Jg.lista=function(t){ return t==='des'?Jg.desSets():Jg._lista0(t); };
Jg._INI0=Jg.INI; Jg.INI=function(t,s){ return t==='des'?Jg.desIni(s):Jg._INI0(t,s); };
Jg.DES_NEG=/incorret|exceto|falsa|falha|n[aã]o (?:é|est[aá]|se|ocorre|pode|deve|apresenta|estabelece|mant[eé]m|corresponde|h[aá]|tem|possui)\b/i;
Jg.desBase=function(){ return Jg.terBancoSets().filter(s=>s.banco); };
/* sorteia os cartões em rodízio entre os temas (nunca dois seguidos do mesmo tema, se houver mais de um), dando preferência aos menos vistos */
Jg.desRod=function(L,n){ const V=Jg.est().dv||{}, F=Jg.shuffle(L.map(s=>Jg.shuffle(s.itens().filter(x=>x.q.length<=450&&!Jg.DES_NEG.test(x.q)&&!Jg.NEG2.test(x.q))).sort((a,b)=>(V[a.k]||0)-(V[b.k]||0)))), out=[];
  for(let r=0;out.length<n;r++){ let any=false; F.forEach(f=>{ if(out.length<n&&f[r]){ out.push(f[r]); any=true; } }); if(!any) break; } return out; };
Jg.desSets=function(){ const B=Jg.desBase(); if(!B.length) return []; const nota='Vem do banco de questões da plataforma. O gabarito é o do banco: em caso de dúvida, confira na prova original.', L=[
    {id:'d-mix',nome:'Mistura de assuntos',desc:'Um assunto diferente a cada cartão, de todos os eixos.',nota:nota,sets:()=>Jg.desBase()}];
  ['esp','pol','por'].forEach(e=>{ if(Data.eixos[e]&&B.filter(x=>x.eixo===e).length>1) L.push({id:'d-e-'+e,nome:Data.eixos[e].curto,desc:'Assuntos misturados deste eixo.',nota:nota,sets:()=>Jg.desBase().filter(x=>x.eixo===e)}); });
  B.forEach(x=>L.push({id:'d-'+x.a,nome:x.nome,desc:x.desc.replace(/ Escolha.*$/,''),nota:nota,sets:()=>[x],banco:true,eixo:x.eixo})); return L; };
Jg.desItem=function(s){ return '<li><button type="button" class="jp" data-jg="abrir:des:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('des',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>'; };
Jg.tileDes=function(){ const L=Jg.desSets(); if(!L.length) return ''; const art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><g transform="rotate(-9 160 80)"><rect x="96" y="22" width="128" height="104" rx="16" fill="#fff" opacity=".35"/></g><g transform="rotate(7 160 80)"><rect x="96" y="22" width="128" height="104" rx="16" fill="#fff" opacity=".95"/><rect x="114" y="46" width="92" height="8" rx="4" fill="#140D3F" opacity=".7"/><rect x="114" y="64" width="70" height="8" rx="4" fill="#140D3F" opacity=".4"/></g><path d="M44 78h36m-12-12l12 12-12 12" fill="none" stroke="#D4F25A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" transform="translate(196 0)"/><path d="M80 78H44m12-12L44 78l12 12" fill="none" stroke="#FF8FB1" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>', g={}, B=L.filter(s=>s.banco);
  B.forEach(s=>{ (g[s.eixo]=g[s.eixo]||[]).push(s); });
  return '<section class="jt jt-des"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Deslize</h3><p>Um cartão com uma afirmação tirada das alternativas das questões: deslize para a direita se for verdadeira e para a esquerda se for falsa. Cada rodada alterna os assuntos.</p><ul>'+L.filter(s=>!s.banco).map(Jg.desItem).join('')+'</ul>'+
    (B.length?'<details class="jd-bq"><summary>Por assunto ('+B.length+' temas)</summary>'+Object.keys(g).map(k=>'<h4>'+UI.esc(Data.eixos[k].curto)+'</h4><ul>'+g[k].map(Jg.desItem).join('')+'</ul>').join('')+'</details>':'')+'</div></section>'; };
Jg.desIni=function(s){ const base=Jg.desRod(s.sets(),12);
  if(base.length<4){ Jg.tela('<p class="jg-dica">Ainda não há questões suficientes neste tema.</p>'); return; }
  const v=Jg.shuffle(base.map((_,i)=>i<Math.ceil(base.length/2))), fila=base.map((it,i)=>({q:it.q,k:it.k,c:it.c,ok:v[i],t:v[i]?it.c:it.pool[Math.floor(Math.random()*it.pool.length)]}));
  Jg.g={tipo:'des',s:s,fila:fila,i:0,ac:0,err:[],antes:Jg.nivel(),lock:false}; Jg.desPerg(); };
Jg.desPerg=function(){ const g=Jg.g; if(!g||g.tipo!=='des') return; if(g.i>=g.fila.length) return Jg.desFim(); const it=g.fila[g.i]; g.cur=it; g.lock=false;
  Jg.tela('<div class="jg-hud"><span class="jg-chip">'+Jg.posTxt(g,'Cartão')+'</span><span class="jg-chip" id="jg-a">'+D.plural(g.ac,'acerto','acertos')+'</span></div>'+
    '<div class="ds-ar" aria-hidden="true"><span>← Falsa</span><span>Verdadeira →</span></div>'+
    '<div class="ds-card" id="ds-card"><div class="ds-q"><small>Questão</small><p class="ds-e">'+UI.esc(it.q)+'</p></div><small>Afirmação</small><p class="ds-t">'+UI.esc(it.t)+'</p><i class="ds-l f" aria-hidden="true">FALSA</i><i class="ds-l v" aria-hidden="true">VERDADEIRA</i></div>'+
    '<div class="ds-pe"><p class="jg-dica" id="jg-m" role="status" aria-live="polite">Deslize o cartão ou use os botões.</p>'+
    '<div class="ds-bt"><button type="button" class="jg-btn g" id="ds-b0" data-jg="d:0">Falsa</button><button type="button" class="jg-btn" id="ds-b1" data-jg="d:1">Verdadeira</button></div></div>');
  const c=document.getElementById('ds-card'); if(!c) return; let x0=null, dx=0;
  c.addEventListener('pointerdown',e=>{ if(g.lock) return; x0=e.clientX; dx=0; try{ c.setPointerCapture(e.pointerId); }catch(_){} c.style.transition='none'; });
  c.addEventListener('pointermove',e=>{ if(x0===null) return; dx=e.clientX-x0; c.style.transform='translateX('+dx+'px) rotate('+(dx/18)+'deg)'; c.style.setProperty('--v',Math.min(1,Math.max(0,dx/90))); c.style.setProperty('--f',Math.min(1,Math.max(0,-dx/90))); });
  const solta=()=>{ if(x0===null) return; const d=dx; x0=null; c.style.transition=''; c.style.transform=''; c.style.removeProperty('--v'); c.style.removeProperty('--f'); if(Math.abs(d)>=90) Jg.desResp(d>0?1:0); };
  c.addEventListener('pointerup',solta); c.addEventListener('pointercancel',()=>{ dx=0; solta(); }); };
Jg.desResp=function(v){ const g=Jg.g; if(!g||g.tipo!=='des'||g.lock) return; g.lock=true; const it=g.cur, ok=(v===1)===it.ok, m=document.getElementById('jg-m'), c=document.getElementById('ds-card');
  const j=Jg.est(); (j.dv=j.dv||{})[it.k]=Date.now();
  [0,1].forEach(k=>{ const b=document.getElementById('ds-b'+k); if(b) b.disabled=true; }); if(c){ c.classList.add(ok?'ok':'no',v===1?'rv':'rf'); }
  if(ok){ if(!it.re) g.ac++; m.className='jg-dica ok'; m.innerHTML='<strong>'+Jg.svg('check','jg-ck')+'Certo!</strong><span>Era '+(it.ok?'verdadeira':'falsa')+'.</span>'+(it.ok?'':'<span class="ds-c"><small>O certo era</small>'+UI.esc(it.c)+'</span>'); Jg.som('ok'); if(c) Jg.burst(c,10); const a=document.getElementById('jg-a'); if(a) a.textContent=D.plural(g.ac,'acerto','acertos'); }
  else{ if(!it.re) g.err.push(it); const vol=Jg.retorna(g,it); m.className='jg-dica no'; m.innerHTML='<strong>Não foi dessa vez</strong><span>Era '+(it.ok?'verdadeira':'falsa')+'.'+''+'</span>'+(it.ok?'':'<span class="ds-c"><small>O certo era</small>'+UI.esc(it.c)+'</span>')+Jg.desPq(it.k); Jg.som('no'); }
  clearTimeout(Jg._to); g.esp=false;
  const segue=()=>{ if(Jg.g!==g) return; g.esp=false; if(c) c.classList.add('sai'); Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; g.i++; Jg.desPerg(); },220); };
  if(ok){ Jg._to=Jg.to(segue,it.ok?900:Math.min(6000,2400+it.c.length*30)); return; }
  const bt=document.querySelector('#jogo .ds-bt'); if(!bt){ Jg._to=Jg.to(segue,6000); return; }
  g.esp=true; g.segue=()=>{ if(!g.esp) return; g.esp=false; segue(); };
  bt.innerHTML='<button type="button" class="jg-btn ds-ct" id="ds-ct">Continuar</button>'; const k=document.getElementById('ds-ct'); k.onclick=g.segue; try{ k.focus({preventScroll:true}); }catch(_){} };
/* justificativa da questão, quando houver */
Jg.desPq=function(k){ let q=(Store.data.questoes||{})[k]; if(!q||!q.j){ const B=window.BANCO_QUESTOES; q=B&&Array.isArray(B.questoes)&&B.questoes.find(x=>x&&x.id===k); }
  return q&&q.j?'<span class="ds-c"><small>Por quê</small>'+UI.esc(q.j)+'</span>':''; };
/* flashcards dos erros que não entram no caderno */
Jg.desCartoes=function(g){ const fim=document.querySelector('.jg-fim'), Q=Store.data.questoes||{}, L=g.err.filter(x=>!Q[x.k]); if(!fim||!L.length) return;
  const b=document.createElement('button'); b.type='button'; b.className='jg-btn g ds-fc'; b.textContent='Criar '+D.plural(L.length,'flashcard','flashcards')+' dos erros';
  b.onclick=()=>{ L.forEach(x=>Jg.cartaoErro('jg_'+g.s.id+'_'+x.k,'Verdadeiro ou falso? '+x.t+' (Questão: '+x.q+')',x.ok?'Verdadeiro.':'Falso. O certo é: '+x.c,g.s.a||'')); Store.save(); b.disabled=true; b.textContent='Flashcards salvos'; };
  fim.appendChild(b); };
/* teclado: ← falsa, → verdadeira, Enter continua */
document.addEventListener('keydown',e=>{ const g=Jg.g; if(!document.getElementById('jogo')||!g||g.tipo!=='des'||Jg.pz||e.repeat||e.metaKey||e.ctrlKey||e.altKey) return;
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!g.lock){ e.preventDefault(); Jg.desResp(e.key==='ArrowRight'?1:0); }
  else if(e.key==='Enter'&&g.esp&&e.target.tagName!=='BUTTON'){ e.preventDefault(); g.segue(); } });
Jg.desFim=function(){ const g=Jg.g; if(!g||g.tipo!=='des') return; const n=g.nb||g.fila.length, xp=g.ac*3+(n&&g.ac===n?10:0), p=n?g.ac/n:0, est=p>=.85?3:p>=.6?2:1, rec=Jg.grava(g.s.id,g.ac,false,xp); Jg.g=null;
  Jg.fimTela({titulo:est===3?'Olho clínico':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'des:'+g.s.id,nota:g.s.nota,reverT:g.err.length?'Para rever':'',
    stats:[['acertos',g.ac],['erros',g.err.length]],
    rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.t)+'</b><span>'+(x.ok?'Era verdadeira':'Era falsa · certo: '+UI.esc(x.c))+'</span></li>').join(''),extra:''}); Jg.desCartoes(g); };

/* ===== QUEM SOU EU: as pistas vêm da mais difícil para a mais fácil; quanto antes acertar, mais XP ===== */
Jg.NOME.qso='Quem sou eu';
Jg._lista1=Jg.lista; Jg.lista=function(t){ return t==='qso'?Jg.qsoSets():Jg._lista1(t); };
Jg._INI1=Jg.INI; Jg.INI=function(t,s){ return t==='qso'?Jg.qsoIni(s):Jg._INI1(t,s); };
Jg.QSO_ORD=[6,2,3,4,1,0,5]; /* campos do quadro, do mais difícil (limites e críticas) ao mais fácil (conceitos-chave) */ 
Jg.qsoComPool=function(L){ const nomes=L.map(x=>x.r); return L.map(x=>({r:x.r,cl:x.cl,pool:nomes.filter(n=>n!==x.r)})); };
Jg.qsoAut=function(){ const m=Jg.SETS.mem.find(x=>x.id==='m-psico'); if(!m) return [];
  return Jg.qsoComPool(m.pares.map(p=>({r:p[0],cl:['Minha definição: '+p[1]+'.',p[0].trim().includes(' ')?'Meu nome tem '+p[0].trim().split(/\s+/).length+' palavras.':'Meu nome é uma palavra de '+p[0].trim().length+' letras.','Começo com \"'+p[0][0]+'\".']}))); };
Jg.qsoNor=function(){ const n=Jg.SETS.mem.find(s=>s.id==='m-norma'); if(!n) return [];
  return Jg.qsoComPool(n.pares.map(p=>{ const t=p[0], tp=t.split(/[ ,]/)[0], an=(t.match(/(?:19|20)\d\d/g)||[]).pop(), nu=tp==='Constituição'?'':(t.match(/\d[\d.]*(?:\/\d{4})?/)||[''])[0];
    return {r:t,cl:['Eu regulo: '+p[1]+'.','Sou do tipo "'+tp+'"'+(an?', de '+an:'')+'.',nu?(d=>d.length>2?'Meu número termina em \"'+d.slice(-2)+'\".':'Meu número tem '+D.plural(d.length,'algarismo','algarismos')+'.')(nu.split('/')[0].replace(/\D/g,'')):'Meu nome começa com "'+t[0]+'".']}; })); };
Jg.qsoQuad=function(){ const out=[]; try{ Object.entries(Store.data.quadros||{}).forEach(([qid,q])=>{ if(!q||!Array.isArray(q.cols)) return; const it=[];
    q.cols.forEach(c=>{ const nm=String(c.n||'').trim(); if(!nm) return; const re=new RegExp(nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'), cl=[];
      Qd.ord(q).forEach(r=>{ const t=String((q.cel||{})[c.k+'_'+r]||'').trim(); if(t.length>=3&&t.length<=180&&cl.length<5) cl.push(Qd.L(q)[r][0]+': '+t.replace(re,'___')); });
      if(cl.length>=3) it.push({r:nm,cl:cl}); });
    if(it.length>=4) out.push({id:'qs-'+qid,nome:q.nome||'Meu quadro',desc:(Array.isArray(q.linhas)?D.plural(it.length,'item','itens'):D.plural(it.length,'abordagem','abordagens'))+' com pistas tiradas do seu quadro.',nota:'Vem do seu quadro. Para mudar o conteúdo, edite em Ferramentas › Quadros.',itens:()=>Jg.qsoComPool(it)}); }); }catch(e){}
  return out; };
Jg.qsoSets=function(){ const A=Jg.qsoAut(), N=Jg.qsoNor(), L=[];
  if(A.length>=4) L.push({id:'qs-aut',nome:'Psicopatologia',desc:'Pistas sobre uma alteração: adivinhe o termo.',nota:'Confira as definições em Dalgalarrondo.',itens:()=>A});
  if(N.length>=4) L.push({id:'qs-nor',nome:'Normas',desc:'O que a norma regula, tipo e ano: adivinhe qual é.',nota:'Confira o texto vigente de cada norma em Ferramentas › Normas.',itens:()=>N});
  Jg.qsoQuad().forEach(x=>L.push(x));
  if(L.length>1) L.unshift({id:'qs-mix',nome:'Mistura',desc:'Psicopatologia, normas e abordagens dos seus quadros, em rodízio.',nota:'',mix:true,itens:()=>[]});
  return L; };
Jg.tileQso=function(){ const L=Jg.qsoSets(); if(!L.length) return ''; const art='<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><circle cx="160" cy="62" r="30" fill="#fff" opacity=".95"/><path d="M100 128c4-30 26-44 60-44s56 14 60 44z" fill="#fff" opacity=".95"/><text x="160" y="76" text-anchor="middle" font-size="40" font-weight="900" fill="#140D3F">?</text><rect x="40" y="36" width="52" height="10" rx="5" fill="#D4F25A"/><rect x="40" y="56" width="38" height="10" rx="5" fill="#fff" opacity=".6"/><rect x="40" y="76" width="24" height="10" rx="5" fill="#fff" opacity=".35"/></svg>';
  return '<section class="jt jt-qso"><div class="jt-art" aria-hidden="true">'+art+'</div><div class="jt-b"><h3>Quem sou eu</h3><p>As pistas aparecem uma a uma, da mais difícil para a mais fácil. Acerte o autor, a norma ou a abordagem antes de todas aparecerem: quanto antes, mais XP.</p><ul>'+
    L.map(s=>'<li><button type="button" class="jp" data-jg="abrir:qso:'+s.id+'"><span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('qso',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul></div></section>'; };
/* sorteia em rodízio entre os temas (nunca dois seguidos do mesmo tema, havendo mais de um), os menos vistos primeiro */
Jg.qsoRod=function(L,n){ const V=Jg.est().qv||{}, F=Jg.shuffle(L.map(s=>Jg.shuffle(s.itens().slice()).sort((a,b)=>(V[a.r]||0)-(V[b.r]||0)))), out=[];
  for(let r=0;out.length<n;r++){ let any=false; F.forEach(f=>{ if(out.length<n&&f[r]){ out.push(f[r]); any=true; } }); if(!any) break; } return out; };
Jg.qsoIni=function(s){ const base=Jg.qsoRod(s.mix?Jg.qsoSets().filter(x=>!x.mix):[s],8);
  if(base.length<3){ Jg.tela('<p class="jg-dica">Ainda não há conteúdo suficiente neste tema.</p>'); return; }
  Jg.g={tipo:'qso',s:s,fila:base.map(it=>({r:it.r,cl:it.cl,op:Jg.shuffle([it.r].concat(Jg.shuffle(it.pool.slice()).slice(0,3)))})),i:0,ac:0,xp:0,err:[],antes:Jg.nivel(),lock:false}; Jg.qsoPerg(); };
Jg.qsoPerg=function(){ const g=Jg.g; if(!g||g.tipo!=='qso') return; if(g.i>=g.fila.length) return Jg.qsoFim(); g.cur=g.fila[g.i]; g.k=1; g.off=[]; g.lock=false; g.res=null; g.esp=false; Jg.qsoPinta(); const j=document.getElementById('jogo'); if(j) j.scrollTop=0; };
Jg.qsoPinta=function(){ const g=Jg.g; if(!g||g.tipo!=='qso') return; const it=g.cur, T=it.cl.length, pts=Math.max(1,6-g.k), R=g.res;
  const v=R?(R.ok?pts:0):pts;
  Jg.tela('<div class="jg-hud"><span class="jg-chip">'+Jg.posTxt(g,'Pergunta')+'</span><span class="jg-chip" id="jg-a">'+D.plural(g.ac,'acerto','acertos')+'</span></div>'+
    '<div class="qs-card'+(R?(R.ok?' ok':' no'):'')+'"><span class="qs-av" aria-hidden="true">'+(R?(R.ok?'✓':'!'):'?')+'</span><div class="qs-id"><b>'+(R?UI.esc(it.r):'Quem sou eu?')+'</b>'+
    '<span class="qs-xp"><span aria-hidden="true">'+[1,2,3,4,5].map(n=>'<i'+(n<=v?' class="on"':'')+'></i>').join('')+'</span>'+''+'</span></div></div>'+
    '<ol class="qs-t">'+it.cl.slice(0,g.k).map((t,j)=>'<li class="qs-p'+(j===g.k-1?' n':'')+'"><b aria-hidden="true">'+(j+1)+'</b><span><small>Pista '+(j+1)+' de '+T+'</small>'+UI.esc(t)+'</span></li>').join('')+'</ol>'+
    '<div class="qs-pe"><p class="jg-dica'+(R?(R.ok?' ok':' no'):'')+'" id="jg-m" role="status" aria-live="polite">'+(R?'<strong>'+(R.ok?'✓ Certo!':'✕ Não foi dessa vez')+'</strong><span>'+(R.ok?'':'Era: ')+UI.esc(it.r)+''+'</span>':(g.off.length?'Errou uma. Resta 1 tentativa. ':'')+'')+'</p>'+
    (g.esp?'<button type="button" class="jg-btn g qs-mais" data-jg="qsc">Continuar</button>':'<ul class="jg-ord">'+it.op.map((t,k)=>'<li><button type="button" class="jg-oi'+(R&&t===it.r?' ok':(g.off.indexOf(k)>=0?' no':''))+'" id="qso-op'+k+'" data-jg="qso:'+k+'"'+((R||g.off.indexOf(k)>=0)?' disabled':'')+'><span class="jg-on" aria-hidden="true">'+(k+1)+'</span><span class="jg-ot"><b>'+UI.esc(t)+'</b></span></button></li>').join('')+'</ul>')+
    (R?'':'<button type="button" class="jg-btn g qs-mais" data-jg="qsm"'+(g.k>=T?' disabled':'')+'>Mais uma pista</button>')+'</div>');
  if(!R&&g.k>1) requestAnimationFrame(()=>{ const n=document.querySelector('#jogo .qs-p.n'), pe=document.querySelector('#jogo .qs-pe'); if(n&&pe){ n.style.scrollMarginBottom=pe.offsetHeight+'px'; n.scrollIntoView({block:'nearest'}); } }); };
Jg.qsoMais=function(){ const g=Jg.g; if(!g||g.tipo!=='qso'||g.lock||g.k>=g.cur.cl.length) return; g.k++; Jg.qsoPinta(); };
Jg.qsoResp=function(k){ const g=Jg.g; if(!g||g.tipo!=='qso'||g.lock||g.off.indexOf(k)>=0) return; const it=g.cur, ok=it.op[k]===it.r, pts=Math.max(1,6-g.k);
  const fecha=r=>{ g.lock=true; g.res=r; g.esp=!r.ok; const e=Jg.est(); (e.qv=e.qv||{})[it.r]=Date.now(); if(!r.ok) g.k=it.cl.length; Jg.qsoPinta(); clearTimeout(Jg._to); if(r.ok) Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; g.i++; Jg.qsoPerg(); },1300); };
  if(ok){ if(!it.re) g.ac++; g.xp+=pts; Jg.som('ok'); fecha({ok:true,txt:'Certo: '+it.r+'. +'+pts+' XP.'}); const e=document.getElementById('qso-op'+k); if(e) Jg.burst(e,10); }
  else{ Jg.som('no'); g.off.push(k); if(g.off.length<2){ if(g.k<it.cl.length) g.k++; Jg.qsoPinta(); } else{ if(!it.re) g.err.push(it); const vol=Jg.retorna(g,it); fecha({ok:false,txt:'Era: '+it.r+'.'+''}); } } };
Jg.qsoSegue=function(){ const g=Jg.g; if(!g||g.tipo!=='qso'||!g.esp) return; g.esp=false; g.i++; Jg.qsoPerg(); };
document.addEventListener('keydown',e=>{ const g=Jg.g; if(!document.getElementById('jogo')||!g||g.tipo!=='qso'||Jg.pz||e.repeat||e.metaKey||e.ctrlKey||e.altKey) return;
  if(/^[1-4]$/.test(e.key)){ if(+e.key<=g.cur.op.length) Jg.qsoResp(+e.key-1); }
  else if((e.key===' '||e.key==='Enter')&&e.target.tagName!=='BUTTON'){ if(e.key===' '&&!g.lock){ e.preventDefault(); Jg.qsoMais(); } else if(e.key==='Enter'&&g.esp){ e.preventDefault(); Jg.qsoSegue(); } } });
Jg.qsoFim=function(){ const g=Jg.g; if(!g||g.tipo!=='qso') return; const n=g.nb||g.fila.length, xp=g.xp+(n&&g.ac===n?10:0), p=n?g.ac/n:0, est=p>=.85?3:p>=.6?2:1, rec=Jg.grava(g.s.id,g.ac,false,xp); Jg.g=null;
  Jg.fimTela({titulo:est===3?'Sem pista nenhuma':est===2?'Bom trabalho':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'qso:'+g.s.id,nota:g.s.nota||'',reverT:g.err.length?'Para rever':'',
    stats:[['acertos',g.ac],['erros',g.err.length]],
    rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.r)+'</b><span>'+UI.esc(x.cl[0])+'</span></li>').join(''),extra:''}); };

/* ===== PAINEL DOS JOGOS no estilo do app: para hoje, metas, favoritos, recentes, conquistas e catálogo ===== */
Object.assign(Jg.IC,{
  starO:'<path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  bolt:'<path d="M13 2L5 13.5h6L10 22l9-12h-6z"/>',
  trophy:'<path d="M7 3h10v6a5 5 0 0 1-10 0z"/><path d="M7 5H3.5v2A3.5 3.5 0 0 0 7 10.5M17 5h3.5v2a3.5 3.5 0 0 1-3.5 3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11 14h2v4h-2zM8 20h8v2H8z"/>',
  target:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="1.8"/>',
  g_mem:'<rect x="3" y="7" width="11" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="10" y="3" width="11" height="14" rx="2.5"/>',
  g_tri:'<path d="M3.5 4.5h17L14 12.5V19l-4 2v-8.5z"/>',
  g_ord:'<path d="M4 6h16M4 12h11M4 18h6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M19 13v7m0 0l-2.5-2.5M19 20l2.5-2.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  g_ter:'<rect x="3" y="4" width="18" height="7" rx="3.5"/><rect x="3" y="13" width="18" height="7" rx="3.5" fill="none" stroke="currentColor" stroke-width="2.2"/>',
  g_des:'<rect x="7.5" y="4" width="9" height="16" rx="2.5"/><path d="M2.5 12h3m-3 0l1.8-1.8M2.5 12l1.8 1.8M21.5 12h-3m3 0l-1.8-1.8m1.8 1.8l-1.8 1.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  g_qso:'<circle cx="12" cy="8" r="4.2"/><path d="M3.5 21c.8-5 4-7.5 8.5-7.5s7.7 2.5 8.5 7.5z"/>',
  g_qua:'<path d="M4 4h6a2 2 0 1 1 4 0h6v6a2 2 0 1 0 0 4v6H4z"/>',
  g_for:'<path d="M7 16.5l5-12 5 12M8.8 12.5h6.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 21h4M10 21h4M16 21h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  g_cac:'<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5L21 21" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>'});
Object.assign(Jg.IC,{
  g_mem:'<rect x="2" y="6" width="11" height="14" rx="2.5" transform="rotate(-12 7.5 13)" opacity=".5"/><rect x="9" y="4" width="12" height="15" rx="2.5" transform="rotate(8 15 11.5)"/><path d="M15 8.2L15.82 10.47L18.23 10.55L16.33 12.03L17 14.35L15 13L13 14.35L13.67 12.03L11.77 10.55L14.18 10.47Z" transform="rotate(8 15 11.5)" style="fill:var(--c2,#4A35D0)"/>',
  g_tri:'<circle cx="12" cy="5.4" r="3.4"/><path d="M3.5 3.5l2 1.2M20.5 3.5l-2 1.2M3 7.5h2.2M21 7.5h-2.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="3" y="12.5" width="8" height="8.5" rx="2.5"/><rect x="13" y="12.5" width="8" height="8.5" rx="2.5" opacity=".5"/>',
  g_ord:'<path d="M12 1.4L12.65 3.11L14.47 3.2L13.05 4.34L13.53 6.1L12 5.1L10.47 6.1L10.95 4.34L9.53 3.2L11.35 3.11Z"/><rect x="2.5" y="12" width="5.5" height="9" rx="1.6" opacity=".5"/><rect x="9.25" y="7.5" width="5.5" height="13.5" rx="1.6"/><rect x="16" y="15" width="5.5" height="6" rx="1.6" opacity=".5"/>',
  g_ter:'<rect x="3" y="3" width="18" height="8" rx="4"/><path d="M7 7.2l2 2 3.6-3.8" fill="none" style="stroke:var(--c1,#D4F25A)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="3" y="13.5" width="18" height="7.5" rx="3.75" opacity=".4"/>',
  g_des:'<rect x="6.5" y="3.5" width="11" height="17" rx="3.2" transform="rotate(-8 12 12)"/><circle cx="10.4" cy="10" r="1.1" style="fill:var(--c2,#4A35D0)"/><circle cx="14" cy="9.4" r="1.1" style="fill:var(--c2,#4A35D0)"/><path d="M10 13.2q2.2 2.2 4.4.2" fill="none" style="stroke:var(--c2,#4A35D0)" stroke-width="1.6" stroke-linecap="round"/><path d="M2.5 12h2.6M2.5 12l1.6-1.6M2.5 12l1.6 1.6M21.5 12h-2.6M21.5 12l-1.6-1.6M21.5 12l-1.6 1.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  g_qso:'<circle cx="12" cy="9" r="5.4"/><path d="M4 21.5c.7-4.4 3.8-6.2 8-6.2s7.3 1.8 8 6.2z"/><path d="M10.4 7.3a1.7 1.7 0 1 1 2.5 1.5c-.6.4-.9.7-.9 1.4" fill="none" style="stroke:var(--c2,#4A35D0)" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="12" r=".95" style="fill:var(--c2,#4A35D0)"/>',
  g_qua:'<path d="M9.5 3.5a2 2 0 0 1 4 0V6H18a1.5 1.5 0 0 1 1.5 1.5V11h-1.8a2.2 2.2 0 1 0 0 4.4h1.8V19A1.5 1.5 0 0 1 18 20.5H14v-1.8a2.2 2.2 0 1 0-4.4 0v1.8H6A1.5 1.5 0 0 1 4.5 19V15h1.8a2.2 2.2 0 1 1 0-4.4H4.5V7.5A1.5 1.5 0 0 1 6 6h3.5z"/>',
  g_for:'<rect x="3" y="3" width="11" height="11" rx="3"/><path d="M5.8 11.6l2.2-5.8 2.2 5.8M6.6 9.7h2.8" fill="none" style="stroke:var(--c2,#4A35D0)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.5 13s-4-2.4-4-5.1a2.2 2.2 0 0 1 4-1.2 2.2 2.2 0 0 1 4 1.2c0 2.7-4 5.1-4 5.1z"/><path d="M3.5 19.5h4.5M9.75 19.5h4.5M16 19.5h4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  g_cac:'<circle cx="10" cy="10" r="6.6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 15l6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M7.6 12.6L10 7l2.4 5.6M8.5 10.9h3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 1.6l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z"/>',
  g_duelo:'<path d="M5 21V11a7 7 0 0 1 14 0v10l-2.33-1.9L14.33 21 12 19.1 9.67 21 7.33 19.1z"/><circle cx="9.4" cy="10.6" r="1.35" style="fill:var(--c2,#B02A5B)"/><circle cx="14.6" cy="10.6" r="1.35" style="fill:var(--c2,#B02A5B)"/><path d="M10.2 14.2q1.8 1.5 3.6 0" fill="none" style="stroke:var(--c2,#B02A5B)" stroke-width="1.5" stroke-linecap="round"/>'});
Jg.GI={mem:'g_mem',tri:'g_tri',ord:'g_ord',ter:'g_ter',des:'g_des',qso:'g_qso',qua:'g_qua',for:'g_for',cac:'g_cac',duelo:'g_duelo'};
Jg.GC={mem:['#8C7BFF','#4A35D0'],tri:['#FFD166','#F08A00'],ord:['#5BE3F0','#2A9DB0'],ter:['#D4F25A','#8FB515','#140D3F'],des:['#FF9BD2','#E0457B'],qso:['#FFB36B','#E8703A'],qua:['#A592FF','#5F46E7'],for:['#5BE3F0','#4A35D0'],cac:['#7BE0A3','#2E9C68'],duelo:['#FF7A7A','#B02A5B']};
Jg.giv=function(ic,c,cl){ return '<span class="gi'+(cl?' '+cl:'')+'" style="--c1:'+c[0]+';--c2:'+c[1]+';--ic:'+(c[2]||'#fff')+'" aria-hidden="true">'+Jg.svg(ic)+'</span>'; };
Jg.gi=function(t,cl){ return Jg.giv(Jg.GI[t],Jg.GC[t]||['#7C66FF','#4A35D0'],cl); };
/* registros do que foi jogado: último jogo, recentes, tipos do dia e XP do dia */
Jg._INI2=Jg.INI; Jg.INI=function(t,s){ try{ Jg.regIni(t,s); }catch(e){} return Jg._INI2(t,s); };
Jg.regIni=function(t,s){ const j=Jg.est(), iso=D.iso(D.today()); j.ult={t:t,id:s.id}; j.rc=(j.rc||[]).filter(x=>!(x.t===t&&x.id===s.id)); j.rc.unshift({t:t,id:s.id}); j.rc=j.rc.slice(0,8);
  (j.tp=j.tp||{})[t]=1; j.td=j.td||{}; (j.td[iso]=j.td[iso]||{})[t]=1; const ks=Object.keys(j.td).sort(); if(ks.length>30) ks.slice(0,ks.length-30).forEach(k=>delete j.td[k]); Store.save(); };
Jg._grava2=Jg.grava; Jg.grava=function(id,valor,menor,xp){ const r=Jg._grava2.call(Jg,id,valor,menor,xp);
  try{ const j=Jg.est(), iso=D.iso(D.today()); j.xpd=j.xpd||{}; j.xpd[iso]=(j.xpd[iso]||0)+(xp||0); const ks=Object.keys(j.xpd).sort(); if(ks.length>30) ks.slice(0,ks.length-30).forEach(k=>delete j.xpd[k]); Store.save(); }catch(e){} return r; };
Jg.favBtn=function(t,id,f){ const on=!!(f||{})[t+':'+id]; return '<button type="button" class="jp-fav'+(on?' on':'')+'" data-jg="fav:'+t+':'+id+'" aria-pressed="'+on+'" aria-label="'+(on?'Tirar dos favoritos':'Favoritar')+'">'+Jg.svg(on?'star':'starO')+'</button>'; };
Jg.favTroca=function(t,id){ const j=Jg.est(); j.fav=j.fav||{}; const k=t+':'+id; if(j.fav[k]) delete j.fav[k]; else j.fav[k]=1; Store.save(); App.render(true); };
Jg.jrow=function(t,s,f){ return '<li class="jp-w"><button type="button" class="jp" data-jg="abrir:'+t+':'+s.id+'">'+Jg.gi(t,'sm')+'<span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(Jg.NOME[t])+'</small><em>'+Jg.recTxt(t,s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button>'+Jg.favBtn(t,s.id,f)+'</li>'; };
/* jogo do dia: o tipo muda a cada dia e o tema, a cada volta completa; nunca repete o último jogado */
Jg.dia=function(){ const T=['ord','ter','des','qso','qua','for','cac','mem','tri'], hj=D.today(), n=Math.floor(Date.UTC(hj.getFullYear(),hj.getMonth(),hj.getDate())/864e5), u=Jg.est().ult||{};
  for(let k=0;k<T.length;k++){ const t=T[(n+k)%T.length], L=(Jg.lista(t)||[]).filter(s=>!s.banco); if(!L.length) continue; const s=L[Math.floor(n/T.length)%L.length]; if(u.t===t&&u.id===s.id&&k<T.length-1) continue; return {t:t,s:s}; } return null; };
Jg.metas=function(){ const j=Jg.est(), iso=D.iso(D.today()); return [{n:'Jogar 3 partidas',v:(j.dias||{})[iso]||0,m:3,ic:'play',c:['#7C66FF','#4A35D0']},{n:'Ganhar 30 XP',v:(j.xpd||{})[iso]||0,m:30,ic:'bolt',c:['#FFC857','#F08A00']},{n:'Jogar 2 tipos de jogo',v:Object.keys((j.td||{})[iso]||{}).length,m:2,ic:'g_cac',c:['#7BE0A3','#2E9C68']}]; };
Jg.CQ=[['c1','Primeira partida','Jogue 1 partida','play',['#7C66FF','#4A35D0'],(j)=>j.n>=1],['c2','Dez partidas','Jogue 10 partidas','star',['#FFC857','#F08A00'],(j)=>j.n>=10],['c3','Cinquenta partidas','Jogue 50 partidas','trophy',['#FFC857','#F08A00'],(j)=>j.n>=50],
  ['c4','Três dias seguidos','Sequência de 3 dias','flame',['#FFB36B','#E8703A'],()=>Jg.seq()>=3],['c5','Uma semana','Sequência de 7 dias','flame',['#FF6B6B','#B02A5B'],()=>Jg.seq()>=7],
  ['c6','Nível 3','Chegue ao nível 3','bolt',['#5BE3F0','#2A9DB0'],()=>Jg.nivel().n>=3],['c7','Nível 5','Chegue ao nível 5','bolt',['#8C7BFF','#5F46E7'],()=>Jg.nivel().n>=5],
  ['c8','Três estrelas','Tire 3 estrelas em um jogo','star',['#FF8FB1','#E0457B'],(j)=>Object.values(j.est||{}).some(v=>v>=3)],['c9','Meta do dia','Cumpra todas as metas de um dia','target',['#D4F25A','#9CC21B','#140D3F'],()=>Jg.metas().every(m=>m.v>=m.m)],
  ['c10','Explorador','Jogue 6 tipos de jogo diferentes','g_cac',['#7BE0A3','#2E9C68'],(j)=>Object.keys(j.tp||{}).length>=6]];
Jg.conq=function(){ const j=Jg.est(), ini=!j.cq, novos=[]; j.cq=j.cq||{};
  const L=Jg.CQ.map(c=>{ if(!j.cq[c[0]]){ let ok=false; try{ ok=!!c[5](j); }catch(e){} if(ok){ j.cq[c[0]]=Date.now(); if(!ini) novos.push(c[1]); } } return {id:c[0],n:c[1],d:c[2],ic:c[3],c:c[4],ok:!!j.cq[c[0]]}; });
  if(ini||novos.length) Store.save(); if(novos.length) setTimeout(()=>{ try{ UI.toast('Conquista: '+novos[0]); }catch(e){} },500); return L; };
Jg.pDia=function(){ const j=Jg.est(), d=Jg.dia(), u=j.ult&&Jg.achar(j.ult.t,j.ult.id), bt=(t,id,rot)=>'<button type="button" class="btn btn-primary" data-jg="abrir:'+t+':'+id+'">'+Jg.svg('play')+rot+'</button>'; let b='';
  if(d) b+='<div class="gd">'+Jg.gi(d.t)+'<div class="gd-t"><span class="tag ok">Jogo do dia</span><h3>'+UI.esc(d.s.nome)+'</h3><p>'+UI.esc(Jg.NOME[d.t])+' · '+UI.esc(d.s.desc)+'</p></div>'+bt(d.t,d.s.id,'Jogar')+'</div>';
  if(u) b+='<div class="gd">'+Jg.gi(j.ult.t,'sm')+'<div class="gd-t"><span class="tag nt">Continuar de onde parei</span><h3>'+UI.esc(u.nome)+'</h3><p>'+UI.esc(Jg.NOME[j.ult.t])+' · '+Jg.recTxt(j.ult.t,u.id)+'</p></div>'+bt(j.ult.t,u.id,'Jogar de novo')+'</div>';
  return b?UI.card({id:'jg-dia',title:'Para hoje',body:b,accent:'esp'}):''; };
Jg.pMetas=function(){ const M=Jg.metas(), n=M.filter(m=>m.v>=m.m).length;
  return UI.card({id:'jg-metas',title:'Metas do dia',body:'<p class="sub">'+(n===M.length?'Todas as metas de hoje foram cumpridas.':D.plural(n,'meta cumprida','metas cumpridas')+' de '+M.length+' hoje.')+'</p>'+
    M.map(m=>{ const ok=m.v>=m.m; return '<div class="mt'+(ok?' ok':'')+'">'+Jg.giv(m.ic,m.c,'sm')+'<div><b>'+UI.esc(m.n)+'</b><div class="mt-b" role="img" aria-label="'+Math.min(m.v,m.m)+' de '+m.m+'"><i style="width:'+Math.min(100,Math.round(m.v/m.m*100))+'%"></i></div></div><span class="mt-n">'+(ok?'Feita':Math.min(m.v,m.m)+' de '+m.m)+'</span></div>'; }).join('')}); };
Jg.pFav=function(){ const j=Jg.est(), f=j.fav||{}, L=Object.keys(f).map(k=>{ const i=k.indexOf(':'), t=k.slice(0,i), s=Jg.achar(t,k.slice(i+1)); return s?[t,s]:null; }).filter(Boolean);
  return UI.card({id:'jg-fav',title:'Favoritos',body:L.length?'<ul class="jg-l">'+L.map(x=>Jg.jrow(x[0],x[1],f)).join('')+'</ul>':'<p class="note">Toque na estrela ao lado de um jogo, mais abaixo, para guardá-lo aqui.</p>'}); };
Jg.pRec=function(){ const j=Jg.est(), f=j.fav||{}, L=(j.rc||[]).map(x=>{ const s=Jg.achar(x.t,x.id); return s?[x.t,s]:null; }).filter(Boolean).slice(0,5);
  return L.length?UI.card({id:'jg-rec',title:'Jogados recentemente',body:'<ul class="jg-l">'+L.map(x=>Jg.jrow(x[0],x[1],f)).join('')+'</ul>'}):''; };
Jg.pConq=function(){ const L=Jg.conq(), n=L.filter(c=>c.ok).length;
  return UI.card({id:'jg-conq',title:'Conquistas · '+n+' de '+L.length,collapsed:true,body:'<ul class="cq">'+L.map(c=>'<li class="cq-i'+(c.ok?'':' off')+'">'+Jg.giv(c.ic,c.c)+'<b>'+UI.esc(c.n)+'</b><small>'+UI.esc(c.d)+'</small></li>').join('')+'</ul>'}); };
Jg.painel=function(){ return Jg.pDia()+Jg.pMetas()+Jg.pFav()+Jg.pRec()+Jg.pConq(); };
/* catálogo: os cartões de cada jogo, com ícone no lugar da ilustração e estrela de favorito em cada tema */
Jg.catalogo=function(){ const f=Jg.est().fav||{}, H={mem:()=>Jg.tile('mem'),tri:()=>Jg.tile('tri'),ord:()=>Jg.tileOrd(),ter:()=>Jg.tileTer(),des:()=>Jg.tileDes(),qso:()=>Jg.tileQso(),qua:()=>Jg.tileQua(),for:()=>Jg.tileFor(),cac:()=>Jg.tileCac(),duelo:()=>Jg.tileDuelo()};
  return ['mem','tri','ord','ter','des','qso','qua','for','cac','duelo'].map(t=>{ let s=String(H[t]()||''); if(!s) return '';
    s=s.replace(/<div class="jt-art"[\s\S]*?<\/div><div class="jt-b">/,Jg.gi(t)+'<div class="jt-b">');
    return s.replace(/<li><button type="button" class="jp" data-jg="abrir:([a-z]+):([^"]+)">([\s\S]*?)<\/button><\/li>/g,(m,tt,id,inn)=>'<li class="jp-w"><button type="button" class="jp" data-jg="abrir:'+tt+':'+id+'">'+inn+'</button>'+Jg.favBtn(tt,id,f)+'</li>'); }).join(''); };
/* cada jogo começa fechado, só com ícone e nome; ao tocar, abrem os subtemas (um por vez) */
Jg._catalogo0=Jg.catalogo;
Jg.catalogo=function(){ return String(Jg._catalogo0()||'').replace(/<section class="(jt jt-([a-z]+))">([\s\S]*?)<div class="jt-b"><h3>([\s\S]*?)<\/h3>([\s\S]*?)<\/div><\/section>/g,
  (m,cl,t,gi,nome,resto)=>'<details class="'+cl+' jt-d" data-jt="'+t+'"'+(Jg._ab===t?' open':'')+'><summary>'+gi+'<h3>'+nome+'</h3></summary><div class="jt-b">'+resto+'</div></details>'); };
document.addEventListener('toggle',e=>{ const d=e.target; if(!d||!d.classList||!d.classList.contains('jt-d')) return; const t=d.dataset.jt;
  if(d.open){ Jg._ab=t; document.querySelectorAll('details.jt-d[open]').forEach(o=>{ if(o!==d) o.open=false; }); } else if(Jg._ab===t) Jg._ab=''; },true);
document.addEventListener('click',e=>{ const el=e.target.closest('[data-jg]'); if(el) Jg.act(el.dataset.jg); });
document.addEventListener('keydown',e=>{ if(!document.getElementById('jogo')) return; if(e.key==='Escape'){ Jg.fecha(); return; }
  if(Jg.g&&Jg.g.tipo==='tri'&&/^[1-9]$/.test(e.key)) Jg.triEscolhe(+e.key-1);
  const g=Jg.g; if(g&&g.tipo==='ter'&&!Jg.pz&&!e.repeat){ if((e.key==='1'||e.key==='2')&&!g.lock) Jg.terResp(+e.key-1); else if(e.key==='Enter'&&g.esp&&e.target.tagName!=='BUTTON'){ e.preventDefault(); Jg.terSegue(); } } });
/* ===== ERROS DOS JOGOS entram na revisão: questão do banco vai ao caderno de erros; o resto vira flashcard ===== */
Jg.cartaoErro=function(id,f,v,a){ const fl=Store.data.flashcards=Store.data.flashcards||{}, c=fl[id]; if(c){ c.feita=''; Fc.responder(c,'errei'); } else Fc.cria(id,f,v,a||''); };
Jg.revisaErros=function(g){ let ne=0, nc=0; const hoje=D.iso(D.today()), Q=Store.data.questoes||{};
  g.err.forEach(x=>{ const q=x.k&&Q[x.k];
    if(q){ if(Err.auto({id:'jg_'+x.k+'_'+hoje,fonte:'jogo',origem:Qz.origem(q)||'Questão autoral',a:q.a,eixo:Qz.eixo(q),gab:q.g,qid:x.k,snap:Qz.snap(q)})) ne++; return; }
    if(g.tipo==='ter'){ if(!g.s.banco&&!g.s.txt&&!g.s.fc){ Jg.cartaoErro('jg_'+g.s.id+'_'+x.k,x.q,x.c,g.s.a||''); nc++; } }
    else if(g.tipo==='qso'){ Jg.cartaoErro('jq_qso_'+x.r,x.cl.join(' '),x.r,''); nc++; }
    else if(g.tipo==='tri'){ const b=g.bins.find(z=>z.id===x.b); if(b){ Jg.cartaoErro('jg_'+g.s.id+'_'+x.t,'Onde se encaixa: '+x.t+'?',b.t,''); nc++; } } });
  Store.save(); const t=[]; if(ne) t.push(D.plural(ne,'erro novo no caderno','erros novos no caderno')); if(nc) t.push(D.plural(nc,'flashcard para revisar','flashcards para revisar'));
  const el=document.querySelector('.jg-fim'); if(el&&t.length) el.insertAdjacentHTML('afterbegin','<p class="jg-nota">Salvo na sua revisão: '+t.join(' e ')+'.</p>'); };
['desFim','terFim','qsoFim','triFim'].forEach(n=>{ const F=Jg[n]; Jg[n]=function(){ const g=Jg.g; F.apply(Jg,arguments);
  if(g&&!Jg.g&&g.err&&g.err.length&&!(g.tipo==='ter'&&g.s.fc)){ try{ Jg.revisaErros(g); }catch(e){ console.error(e); } } }; });
/* ===== PONTO FRACO DO DIA e metas de aprendizado ===== */
Jg.errosQ=function(){ return new Set(Object.values(Store.data.erros||{}).map(e=>e.qid).filter(Boolean)); };
/* o Teste traz até 3 questões que já estão no caderno de erros e ainda não foram recuperadas hoje */
Jg.comErros=function(todas,fila){ const E=Jg.errosQ(), feitas=(Jg.est().recu||{})[D.iso(D.today())]||{};
  const er=Jg.shuffle(todas.filter(x=>E.has(x.k)&&!feitas[x.k])).slice(0,3); return Jg.shuffle(er.concat(fila.filter(x=>!er.some(y=>y.k===x.k))).slice(0,fila.length)); };
/* escolhe o assunto uma vez por dia: revisões vencidas pesam 2, erros dos últimos 14 dias pesam 1 */
Jg.foco=function(){ const j=Jg.est(), hoje=D.iso(D.today()); if(j.foco&&j.foco.d===hoje&&Jg.achar(j.foco.t,j.foco.id)) return j.foco;
  const B=Jg.desBase(); if(!B.length) return null; const P={}, lim=D.iso(new Date(D.today().getTime()-14*864e5));
  Object.values(Store.data.revisoes||{}).forEach(r=>{ if(!r.feita&&r.prox&&r.prox<=hoje) P[r.a]=(P[r.a]||0)+2; });
  Object.values(Store.data.erros||{}).forEach(e=>{ if(e.a&&e.data>=lim) P[e.a]=(P[e.a]||0)+1; });
  const n=Math.floor(D.today().getTime()/864e5), com=B.filter(x=>P[x.a]).sort((a,b)=>P[b.a]-P[a.a]), x=com[0]||B[n%B.length];
  let t=n%2?'des':'ter', id=(t==='des'?'d-':'q-b-')+x.a; if(!Jg.achar(t,id)){ t='ter'; id='q-b-'+x.a; }
  j.foco={d:hoje,t:t,id:id,a:x.a,fraco:!!com[0],ok:false}; Store.save(); return j.foco; };
Jg._dia0=Jg.dia; Jg.dia=function(){ const f=Jg.foco(), s=f&&Jg.achar(f.t,f.id); if(!s) return Jg._dia0();
  return {t:f.t,s:Object.assign({},s,{desc:f.fraco?'Seu ponto fraco hoje: revisões vencidas e erros recentes.':'Ainda sem erros neste período: tema em rodízio.'})}; };
Jg._grava3=Jg.grava; Jg.grava=function(id){ const r=Jg._grava3.apply(Jg,arguments), f=Jg.foco(); if(f&&f.id===id){ f.ok=true; Store.save(); } return r; };
/* erro recuperado: acertar num jogo uma questão que está no caderno de erros */
['desFim','terFim'].forEach(n=>{ const F=Jg[n]; Jg[n]=function(){ const g=Jg.g;
  if(g&&g.fila){ const E=Jg.errosQ(), ruim=new Set(g.err.map(x=>x.k)), j=Jg.est(), h=D.iso(D.today()); j.recu=j.recu||{}; const R=j.recu[h]=j.recu[h]||{};
    g.fila.forEach(x=>{ if(E.has(x.k)&&!ruim.has(x.k)) R[x.k]=1; }); Store.save(); }
  F.apply(Jg,arguments); }; });
Jg.metas=function(){ const j=Jg.est(), hoje=D.iso(D.today()), R=Object.values(Store.data.revisoes||{}), f=Jg.foco();
  const feitas=R.filter(r=>(r.hist||[]).some(h=>h.d===hoje)).length, pend=R.filter(r=>!r.feita&&r.prox&&r.prox<=hoje&&!(r.hist||[]).some(h=>h.d===hoje)).length;
  const rec=Object.keys((j.recu||{})[hoje]||{}).length, ne=Jg.errosQ().size;
  return [...(feitas+pend?[{n:'Fazer as revisões do dia',v:feitas,m:feitas+pend,ic:'play',c:['#7C66FF','#4A35D0']}]:[]),
    {n:'Jogar o ponto fraco do dia',v:f&&f.ok?1:0,m:1,ic:'bolt',c:['#FFC857','#F08A00']},
    ne?{n:'Recuperar erros (acertar no Teste ou Deslize)',v:rec,m:Math.min(5,ne),ic:'g_cac',c:['#7BE0A3','#2E9C68']}:{n:'Jogar 2 tipos de jogo',v:Object.keys((j.td||{})[hoje]||{}).length,m:2,ic:'g_cac',c:['#7BE0A3','#2E9C68']}]; };
/* ===== XP, trilha, sequência e domínio ===== */
/* 3ª partida do mesmo jogo no dia em diante vale metade; cada erro recuperado soma 5 XP */
Jg._grava4=Jg.grava; Jg.grava=function(id,valor,menor,xp){ const j=Jg.est(), h=D.iso(D.today()); j.rep=j.rep&&j.rep.d===h?j.rep:{d:h,n:{}};
  const n=j.rep.n[id]=(j.rep.n[id]||0)+1, novo=(n>2?Math.round(xp/2):xp)+(Jg._bonus||0); Jg._adj=novo-xp; Jg._bonus=0; return Jg._grava4.call(Jg,id,valor,menor,novo); };
Jg._fim4=Jg.fimTela; Jg.fimTela=function(o){ o.xp+=Jg._adj||0; Jg._adj=0; return Jg._fim4.call(Jg,o); };
['desFim','terFim'].forEach(n=>{ const F=Jg[n]; Jg[n]=function(){ const h=D.iso(D.today()), antes=Object.keys((Jg.est().recu||{})[h]||{}).length, g=Jg.g;
  if(g&&g.fila){ const E=Jg.errosQ(), ruim=new Set(g.err.map(x=>x.k)), R=(Jg.est().recu||{})[h]||{}; Jg._bonus=5*g.fila.filter(x=>E.has(x.k)&&!ruim.has(x.k)&&!R[x.k]).length; }
  F.apply(Jg,arguments); }; });
/* sequência: conta dias com jogo, revisão, flashcard ou questão respondida */
Jg.seq=function(){ const dias=new Set(Object.keys(Jg.est().dias));
  [Store.data.revisoes,Store.data.flashcards,Store.data.questoes].forEach(o=>Object.values(o||{}).forEach(x=>(x.hist||[]).forEach(h=>dias.add(h.d))));
  const t=D.today(), d=new Date(t.getFullYear(),t.getMonth(),t.getDate()); if(!dias.has(D.iso(d))) d.setDate(d.getDate()-1);
  let n=0; while(dias.has(D.iso(d))&&n<1000){ n++; d.setDate(d.getDate()-1); } return n; };
/* domínio por assunto: acertos em questões, últimos 14 dias contra antes */
Jg.dominio=function(){ const lim=D.iso(new Date(D.today().getTime()-14*864e5)), M={};
  Object.values(Store.data.questoes||{}).forEach(q=>(q.hist||[]).forEach(h=>{ const m=M[q.a]||(M[q.a]=[0,0,0,0]), i=h.d>=lim?0:2; m[i+1]++; if(h.ok) m[i]++; }));
  const pc=(a,n)=>Math.round(a*100/n), L=Object.keys(M).filter(a=>findAssunto(a)).map(a=>{ const m=M[a]; return {nome:findAssunto(a).a[1],p:pc(m[0]+m[2],m[1]+m[3]),n:m[1]+m[3],ev:m[1]&&m[3]?pc(m[0],m[1])-pc(m[2],m[3]):null}; }).sort((a,b)=>a.p-b.p);
  return '<section class="jr"><h3>Domínio por assunto</h3>'+(L.length?'<ul>'+L.map(x=>'<li><span class="jr-t"><b>'+UI.esc(x.nome)+'</b><small>'+x.p+'% de acerto em '+D.plural(x.n,'resposta','respostas')+(x.ev===null?'':' · '+(x.ev>0?'subiu '+x.ev:x.ev<0?'caiu '+(-x.ev):'estável, 0')+' pontos em 14 dias')+'</small></span></li>').join('')+'</ul>':'<p class="jr-v">Responda questões no treino para ver seu domínio aqui.</p>')+'</section>'; };
Screens.jogos={
  inicio(){ return {body:Jg.hero()+'<h3 class="jg-sec">Todos os jogos</h3><div class="jt-grade">'+Jg.catalogo()+'</div>'+Jg.painel()}; },
  trilha(){ return Jg.trilhaTela(); },
  placar(){ const j=Jg.est(), tem=Object.keys(j.rec).length;
    return {body:Jg.hero()+'<section class="jr"><h3>Recordes</h3>'+(tem?'<ul>'+['mem','tri','ord','ter','des','qso','qua','for','cac'].reduce((a,t)=>a.concat(Jg.lista(t).filter(s=>!s.banco||Jg.est().rec[s.id]).map(s=>[t,s])),[]).map(([t,s],i)=>'<li><span class="jr-m" aria-hidden="true">'+Jg.mancha(i*13+3,'#5F46E7',.9)+'</span><span class="jr-t"><b>'+UI.esc(s.nome)+'</b><small>'+Jg.NOME[t]+'</small></span><em>'+Jg.recTxt(t,s.id).replace('Melhor: ','').replace('Ainda sem partidas','Sem partidas')+'</em></li>').join('')+'</ul>':
        '<p class="jr-v">Nenhuma partida ainda. Jogue uma rodada para registrar o primeiro recorde.</p>')+'<p class="jr-n">'+D.plural(j.n,'partida jogada','partidas jogadas')+' no total.</p></section>'+Jg.duePlacar()+Jg.dominio()}; }
};

/* ===== Pausa nos jogos ===== */
Jg.IC.pause='<rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/>';
Jg.pz=false;
Jg.to=function(fn,ms){ const o={fn:fn,ms:ms,t:Date.now()}; o.id=setTimeout(()=>{ if(Jg._tp===o) Jg._tp=null; fn(); },ms); Jg._tp=o; return o.id; };
{ const ct=window.clearTimeout; window.clearTimeout=function(id){ if(Jg._tp&&Jg._tp.id===id) Jg._tp=null; return ct.call(window,id); }; }
Jg.pausa=function(){ const g=Jg.g, o=document.getElementById('jogo'); if(!g||!o||Jg.pz||o.querySelector('.jg-fim')) return;
  Jg.pz=true; Jg._p0=Date.now(); const t=Jg._tp; Jg._pt=null;
  if(t&&t.id===Jg._to){ clearTimeout(t.id); t.rem=Math.max(0,t.ms-(Date.now()-t.t)); Jg._pt=t; }
  const d=document.createElement('div'); d.id='jg-pz'; d.className='jg-pz'; d.setAttribute('role','alertdialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','Jogo pausado');
  d.innerHTML='<div class="jg-pzi">'+Jg.svg('pause')+'<h3>Jogo pausado</h3><p>O tempo está parado. Seu jogo continua exatamente do ponto em que você parou.</p><button type="button" class="jg-btn" data-jg="retoma" id="jg-pc">Continuar</button><button type="button" class="jg-btn g" data-jg="x">Sair do jogo</button></div>';
  o.appendChild(d); ['.jg-h','#jg-b'].forEach(q=>{ const x=o.querySelector(q); if(x) x.inert=true; }); const c=document.getElementById('jg-pc'); if(c) c.focus(); };
Jg.retoma=function(){ if(!Jg.pz) return; const d=Date.now()-Jg._p0, g=Jg.g; Jg.pz=false; if(g&&g.t0) g.t0+=d; if(Jg.recG&&Jg.recG.t0) Jg.recG.t0+=d;
  const t=Jg._pt; Jg._pt=null; if(t&&g){ t.t=Date.now(); t.ms=t.rem; t.id=setTimeout(()=>{ if(Jg._tp===t) Jg._tp=null; t.fn(); },t.rem); Jg._tp=t; Jg._to=t.id; }
  const o=document.getElementById('jogo'); if(o) ['.jg-h','#jg-b'].forEach(q=>{ const x=o.querySelector(q); if(x) x.inert=false; }); const e=document.getElementById('jg-pz'); if(e) e.remove(); };
{ const F1=Jg.fecha; Jg.fecha=function(sil){ Jg.pz=false; Jg._pt=null; return F1.call(Jg,sil); }; }
{ const T0=Jg.tela; Jg.tela=function(){ const r=T0.apply(Jg,arguments); const b=document.getElementById('jg-pb'); if(b) b.hidden=!!document.querySelector('#jg-b .jg-fim'); return r; }; }
document.addEventListener('visibilitychange',()=>{ if(document.hidden) Jg.pausa(); });

/* ===== Modo noturno ===== */
/* jogos de Diferenciar: no fim da partida, soma as respostas do assunto (a partida de flashcards pessoais já conta em Recordar) */
Jg.regResp=function(k,a,n,ac){ if(!a||!findAssunto(a)||!(n>0)) return; const j=Jg.est(); j.resp=j.resp||{}; const o=j.resp[a]=j.resp[a]||{}, t=o[k]=o[k]||[0,0]; t[0]+=n; t[1]+=ac; Store.save(); Auto.dom([a]); };
[['terFim','ter'],['forFim','for'],['ordFim','ord']].forEach(([f,k])=>{ const F=Jg[f]; Jg[f]=function(){ const g=Jg.g; let reg=null;
  try{ if(g&&g.tipo===k&&g.s&&!g.s.fc&&g.s.a){ if(k==='ord'){ const n=g.o.length; reg=[g.s.a,n,Math.max(0,n-Math.max(0,g.tent-1))]; } else reg=[g.s.a,g.nb||g.fila.length,g.ac]; } }catch(e){}
  const r=F.apply(this,arguments); try{ if(reg) Jg.regResp(k,reg[0],reg[1],reg[2]); }catch(e){} return r; }; });
/* ===== CHEFÃO DA SEMANA: o assunto mais fraco vira um chefão em 3 fases; cada acerto o fere, cada erro faz ele contra-atacar (5 energias) ===== */
Jg.NOME.bos='Chefão';
Jg._lista3=Jg.lista; Jg.lista=function(t){ return t==='bos'?Jg.bosSets():Jg._lista3(t); };
Jg._INI3=Jg.INI; Jg.INI=function(t,s){ if(t==='bos'){ try{ Jg.regIni(t,s); }catch(e){} return Jg.bosIni(s); } return Jg._INI3(t,s); };
Jg._act3=Jg.act; Jg.act=function(a){ const c=String(a).split(':')[0]; if(c==='bs'){ Jg.bosResp(+String(a).split(':')[1]); return; } if(c==='bsn'){ Jg.bosNext(); return; } if(c==='bsv'){ Jg.bosCont(); return; } return Jg._act3.apply(Jg,arguments); };
Jg._recTxt3=Jg.recTxt; Jg.recTxt=function(t,id){ if(t==='bos'){ const r=Jg.est().rec[id]; return r?'Melhor: '+D.plural(r.v,'acerto','acertos'):'Ainda sem partidas'; } return Jg._recTxt3.apply(Jg,arguments); };
Object.assign(Jg.IC,{g_bos:'<path d="M5.5 10L4 3.5l5 3.2zM18.5 10L20 3.5l-5 3.2z"/><path d="M3 15c-.8-6.500 3.500-10.500 9-10.500S20.800 8.500 21 15c0 3.500-2.500 5.500-5.500 5.500h-7C5.500 20.500 3 18.500 3 15z"/><circle cx="8.700" cy="12.500" r="2.200" style="fill:var(--c2,#B02A5B)"/><circle cx="15.300" cy="12.500" r="2.200" style="fill:var(--c2,#B02A5B)"/><path d="M8.500 17.200q3.500 2 7 0" fill="none" style="stroke:var(--c2,#B02A5B)" stroke-width="1.700" stroke-linecap="round"/>'});
Jg.GI.bos='g_bos'; Jg.GC.bos=['#FF7A7A','#B02A5B'];
/* questões do banco que cabem no jogo: sem figura, sem "exceto/incorreta" e com texto-base curto, quando houver */
Jg.bosPool=function(a){ const B=window.BANCO_QUESTOES; if(!B||!Array.isArray(B.questoes)) return []; Jg._bosP=Jg._bosP||{}; if(Jg._bosP[a]) return Jg._bosP[a];
  const dep=/\b(texto|trecho|par[aá]grafo|figura|tira|charge|tirinha|cartum|gr[aá]fico|tabela|imagem|abaixo|acima|destacad[oa]s?|sublinhad[oa]s?|colchetes)\b/i, ref=/(anteriores|nenhuma das|todas as alternativas|alternativas? [a-e]\b)|^(?:[IVX]+(?:,| e)?\s*)+(?:apenas)?\.?$/i;
  return Jg._bosP[a]=B.questoes.filter(x=>{ if(!x||x.a!==a||!Array.isArray(x.alt)||x.alt.length<4||typeof x.e!=='string'||x.e.length>700||Jg.DES_NEG.test(x.e)) return false;
    const gi='ABCDE'.indexOf(x.g); if(gi<0||gi>=x.alt.length||!x.alt.every(t=>typeof t==='string'&&t&&t.length<=300&&!ref.test(t))) return false;
    if(x.tb){ const t=B.textos&&B.textos[x.tb]; return !!t&&!t.img&&typeof t.txt==='string'&&t.txt.length<=2800; } return !dep.test(x.e); }); };
Jg.bosAlvos=function(){ const st={}, L=[]; Object.values(Store.data.questoes||{}).forEach(q=>{ if(!q||!q.a) return; const g=st[q.a]=st[q.a]||{n:0,ac:0}; (q.hist||[]).forEach(h=>{ if(h&&h.d){ g.n++; if(h.ok) g.ac++; } }); });
  ['esp','por','pol'].forEach(k=>{ const E=Data.eixos[k]; if(!E) return; const mp=E.meta*100/E.q; E.assuntos.forEach(a=>{ const P=Jg.bosPool(a[0]); if(P.length<8) return; const g=st[a[0]]||{n:0,ac:0};
      L.push({id:a[0],nome:a[1],k:k,prio:a[2],n:g.n,ac:g.ac,p:g.n?Math.round(g.ac*100/g.n):null,mp:Math.round(mp),perda:g.n>=5?g.n*mp/100-g.ac:0,pool:P}); }); }); return L; };
Jg.bosEscolhe=function(L){ const f=L.filter(c=>c.n>=5).sort((a,b)=>b.perda-a.perda||a.p-b.p);
  if(f.length){ const c=f[0]; return {c:c,why:c.ac+' de '+c.n+' acertos ('+c.p+'%), meta '+c.mp+'%'}; }
  const s=L.slice().sort((a,b)=>a.n-b.n||(a.prio==='Alta'?0:1)-(b.prio==='Alta'?0:1))[0]; return s?{c:s,why:'ainda com poucos dados: o menos treinado'}:null; };
Jg.bosSets=function(){ const L=Jg.bosAlvos(), out=[], vis={}; if(!L.length) return out;
  const mk=(id,rot,sel)=>{ const r=Jg.bosEscolhe(sel); if(!r||vis[r.c.id]) return; vis[r.c.id]=1; const c=r.c;
    out.push({id:id,nome:'Chefão: '+c.nome,desc:rot+' · '+r.why+'.',nota:'Vem do banco de questões da plataforma. O gabarito é o do banco: em caso de dúvida, confira na prova original.',a:c.id,k:c.k,c:c,itens:()=>c.pool}); };
  mk('bs-geral','Seu ponto mais fraco',L); ['esp','por','pol'].forEach(k=>mk('bs-'+k,Data.eixos[k].curto,L.filter(c=>c.k===k))); return out; };
/* ---- mecânica: 5 energias; o chefão tem 1 segmento de vida por questão (8 a 10); só acerto tira vida; erro = contra-ataque (-1 energia) e a questão volta; 4 acertos seguidos devolvem 1 energia ---- */
Jg.BOS_MAX=5;
Jg.bosCor=function(k){ return {esp:'#7C66FF',pol:'#2FB38A',por:'#E8703A'}[k]||'#7C66FF'; };
Jg.bosFase=function(g){ const r=(g.n-g.hit)/g.n; return g.hit>=g.n?'v':r>2/3?'1':r>1/3?'2':'3'; };
Jg.bosSvg=function(k){ const c=Jg.bosCor(k), d='#140D3F', S='stroke="'+d+'" stroke-linecap="round" fill="none"';
  return '<svg class="bs-svg" viewBox="0 0 200 176" aria-hidden="true">'+
    '<path class="a1 a2" d="M142 52l16-40-36 24z" fill="'+c+'"/><path class="a3 av" d="M142 52l8-18-22 10z" fill="'+c+'"/><path class="g3" d="M168 26l8 10-11 3z" fill="'+c+'"/><path d="M58 52L42 12l36 24z" fill="'+c+'"/>'+
    '<path d="M28 118C20 62 54 32 100 32s80 30 72 86c-3 18-18 30-38 30H66c-20 0-35-12-38-30z" fill="'+c+'"/><ellipse cx="100" cy="76" rx="56" ry="32" fill="#fff" opacity=".12"/>'+
    '<g class="g2" '+S+' stroke-width="2.6"><path d="M96 34l-6 16 10 8-8 14"/></g><g class="g3" '+S+' stroke-width="2.6"><path d="M142 52l-10 14 12 6M58 62l12 10-6 12"/></g>'+
    '<circle class="g3" cx="140" cy="104" r="9" fill="'+d+'" opacity=".25"/><g class="g3"><rect x="72" y="38" width="42" height="11" rx="3" transform="rotate(-12 93 43)" fill="#F4E4C1"/><path d="M86 41v6M96 39v6M106 37v6" stroke="#C9B58A" stroke-width="1.6"/></g>'+
    /* olhos */
    '<g class="a1"><circle cx="70" cy="84" r="17" fill="#fff"/><circle cx="130" cy="84" r="17" fill="#fff"/><circle cx="73" cy="87" r="8" fill="'+d+'"/><circle cx="127" cy="87" r="8" fill="'+d+'"/><path d="M46 62l36 12M154 62l-36 12" '+S+' stroke-width="7"/></g>'+
    '<g class="a2"><circle cx="70" cy="84" r="17" fill="#fff"/><circle cx="130" cy="84" r="17" fill="#fff"/><circle cx="72" cy="88" r="7" fill="'+d+'"/><circle cx="128" cy="92" r="6" fill="'+d+'"/><path d="M113 84a17 17 0 0134 0z" fill="'+c+'"/><path d="M46 62l36 12M120 74l32-8" '+S+' stroke-width="7"/></g>'+
    '<g class="a3"><circle cx="70" cy="84" r="17" fill="#fff"/><circle cx="130" cy="84" r="17" fill="#fff"/><g '+S+' stroke-width="2.4"><circle cx="70" cy="84" r="11"/><circle cx="70" cy="84" r="5.5"/><circle cx="130" cy="84" r="11"/><circle cx="130" cy="84" r="5.5"/></g><path d="M50 70q18-8 32 2M118 72q14-10 32-2" '+S+' stroke-width="5"/></g>'+
    '<g class="av"><circle cx="70" cy="84" r="17" fill="#fff"/><circle cx="130" cy="84" r="17" fill="#fff"/><path d="M60 74l20 20M80 74l-20 20M120 74l20 20M140 74l-20 20" '+S+' stroke-width="5"/></g>'+
    /* boca */
    '<g class="a1"><path d="M52 112q48 38 96 0z" fill="'+d+'"/><path d="M62 114l7 12 7-10M92 120l8 11 8-11M122 116l7 10 7-12" fill="#fff"/></g>'+
    '<g class="a2"><path d="M62 120h76" '+S+' stroke-width="6"/><path d="M74 114v12M88 114v12M102 114v12M116 114v12M130 114v12" '+S+' stroke-width="2.4" opacity=".7"/></g>'+
    '<g class="a3"><path d="M64 122q9-9 18 0t18 0 18 0 18 0" '+S+' stroke-width="5"/></g>'+
    '<g class="av"><path d="M74 118q26 12 52 0z" fill="'+d+'"/><ellipse cx="100" cy="128" rx="9" ry="8" fill="#FF8FB1"/></g>'+
    /* suor, estrelas, bandeira */
    '<path class="g2" d="M170 58q9 13 0 20-9-7 0-20z" fill="#8EE0FF"/><path class="g3" d="M30 74q9 13 0 20-9-7 0-20z" fill="#8EE0FF"/>'+
    '<g class="g3 bs-sts" fill="#D4F25A" font-size="16" text-anchor="middle"><text x="52" y="26">★</text><text x="100" y="14">★</text><text x="148" y="26">★</text></g>'+
    '<g class="av"><path d="M178 160V104" '+S+' stroke-width="3"/><path d="M178 104h-24l7 8-7 8h24z" fill="#fff"/></g></svg>'; };
Jg.bosVidas=function(v,m){ m=m||Jg.BOS_MAX; return Array.from({length:m},(_,i)=>'<span class="'+(i+1<=v?'':'off')+'">'+Jg.svg('heart')+'</span>').join(''); };
Jg.bosSeg=function(g){ return Array.from({length:g.n},(_,i)=>'<i class="'+(i<g.n-g.hit?'':'off')+'"></i>').join(''); };
Jg.bosFaseNome=function(f){ return {'1':'Confiante','2':'Abalado','3':'Cambaleando','v':'Derrotado'}[f]; };
Jg.BOS_FALA={ini:['Quer me enfrentar em <b>%</b>? Vamos ver o que você sabe.','Eu sou a sua maior dúvida em <b>%</b>!'],
  h1:['Hmpf! Foi só um arranhão.','Boa... mas ainda estou de pé.','Você estudou, hein?'],
  h2:['Ai! Isso doeu de verdade!','Minhas rachaduras! Como você sabe isso?','Não... de novo não!'],
  h3:['Tô vendo estrelas...','Mais um golpe e eu caio!','Para... por favor!'],
  f2:['Fase 2! Você me irritou... e me machucou.'],f3:['Fase 3! Estou cambaleando, mas não desisto!'],
  e:['Ha! Errou! Toma essa!','Sinto meu poder voltando!','Mais um passo para mim!','Essa doeu em você, não em mim!'],
  r:['Sequência! Você recuperou 1 de energia.'],v:['Impossível... você venceu...']};
Jg.bosFala=function(k,s){ const L=Jg.BOS_FALA[k]; return L[Math.floor(Math.random()*L.length)].replace('%',s||''); };
Jg.bosSom=function(t){ if(Store.data.config.sons===false) return; try{ if(!Jg.ac){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; Jg.ac=new AC(); } const a=Jg.ac; if(a.resume) a.resume();
    const S={hit:[[392,0,'square'],[587,.07,'square'],[880,.14,'triangle']],hurt:[[170,0,'sawtooth'],[120,.1,'sawtooth'],[85,.22,'sawtooth']],heal:[[523,0,'sine'],[784,.1,'sine'],[1047,.2,'sine']],
      ph:[[300,0,'square'],[450,.08,'square'],[300,.16,'square']],win:[[523,0,'triangle'],[659,.12,'triangle'],[784,.24,'triangle'],[1047,.38,'triangle'],[784,.56,'triangle'],[1047,.68,'triangle'],[1319,.82,'triangle']],lose:[[392,0,'sawtooth'],[330,.2,'sawtooth'],[262,.4,'sawtooth'],[196,.66,'sawtooth']]}[t]||[];
    S.forEach(([f,d,ty])=>{ const o=a.createOscillator(), g=a.createGain(), st=a.currentTime+d; o.type=ty; o.frequency.value=f; g.gain.setValueAtTime(.0001,st); g.gain.exponentialRampToValueAtTime(.16,st+.02); g.gain.exponentialRampToValueAtTime(.0001,st+.2); o.connect(g); g.connect(a.destination); o.start(st); o.stop(st+.22); }); }catch(e){} };
Jg.bosIni=function(s){ const c=s.c, Q=Store.data.questoes||{}, tx=(window.BANCO_QUESTOES||{}).textos||{}, pr={};
  c.pool.forEach(x=>{ const h=((Q[x.id]||{}).hist||[]).filter(z=>z&&z.d), u=h[h.length-1]; pr[x.id]=(!u?1:u.ok?0:2)+Math.random()*.9; });
  const fila=Jg.shuffle(c.pool.slice().sort((a,b)=>pr[b.id]-pr[a.id]).slice(0,10)).map(x=>{ const t=x.tb&&tx[x.tb], q=Q[x.id]||{};
    return {k:x.id,q:x.e,alt:x.alt.slice(),ok:'ABCDE'.indexOf(x.g),j:String(q.j||x.j||''),tt:t?(t.titulo||''):'',t:t?t.txt:'',re:0}; });
  Jg.g={tipo:'bos',s:s,fila:fila,i:0,n:fila.length,hit:0,vidas:Jg.BOS_MAX,seq:0,melhor:0,err:[],erk:{},fala:Jg.bosFala('ini',s.nome.replace(/^Chefão: /,'')),antes:Jg.nivel(),lock:false}; Jg.bosPerg(); };
Jg.bosArena=function(g,fim){ const f=Jg.bosFase(g), nm=g.s.nome.replace(/^Chefão: /,'');
  return '<div class="bs-arena'+(fim?' bs-end':'')+'" id="bs-ar" data-f="'+f+'"><div class="bs-say" id="bs-say" aria-live="polite"><span>'+g.fala+'</span></div>'+
    '<div class="bs-boss" id="bs-boss">'+Jg.bosSvg(g.s.c.k)+'</div>'+
    '<div class="bs-nm">'+UI.esc(nm)+' <small id="bs-fn">'+Jg.bosFaseNome(f)+'</small></div>'+
    '<div class="bs-hp" id="bs-hp" role="img" aria-label="Vida do chefão: '+(g.n-g.hit)+' de '+g.n+'">'+Jg.bosSeg(g)+'</div>'+
    '<div class="bs-me"><span>Sua energia</span><span class="bs-hr" id="bs-v" role="img" aria-label="'+D.plural(g.vidas,'energia','energias')+'">'+Jg.bosVidas(g.vidas)+'</span></div></div>'; };
Jg.bosPerg=function(){ const g=Jg.g; if(!g||g.tipo!=='bos') return; if(g.vidas<=0) return Jg.bosFim(false); if(g.hit>=g.n||g.i>=g.fila.length) return Jg.bosFim(g.hit>=g.n); g.cur=g.fila[g.i]; g.lock=false; const it=g.cur;
  Jg.tela('<div class="jg-hud"><span class="jg-chip" id="jg-n">'+(it.re?'Mais uma chance':'Golpe '+Math.min(g.hit+1,g.n)+' de '+g.n)+'</span>'+(g.seq>=2?'<span class="jg-chip" id="bs-sq">Sequência ×'+g.seq+'</span>':'')+'</div>'+Jg.bosArena(g)+
    (it.t?'<div class="jg-tx"><b>'+UI.esc(it.tt||'')+'</b>'+UI.esc(it.t)+'</div>':'')+'<div class="jg-q"><small>Acerte para ferir o chefão</small>'+UI.esc(it.q)+'</div><p class="jg-dica" id="jg-m" role="status" aria-live="polite">Escolha a alternativa certa. Erro = contra-ataque.</p><div id="bs-nx"></div>'+
    '<ul class="jg-ord">'+it.alt.map((t,k)=>'<li><button type="button" class="jg-oi" id="bs-op'+k+'" data-jg="bs:'+k+'"><span class="jg-on" aria-hidden="true">'+'ABCDE'[k]+'</span><span class="jg-ot"><b>'+UI.esc(t)+'</b></span></button></li>').join('')+'</ul>'); const bb=document.getElementById('jg-b'); if(bb) bb.classList.add('bs-b'); };
Jg.bosPop=function(txt,cor,alvo){ const ar=document.getElementById('bs-ar'), al=document.getElementById(alvo||'bs-boss'); if(!ar||!al) return; const e=document.createElement('b'), r=al.getBoundingClientRect(), q=ar.getBoundingClientRect();
  e.className='bs-pop'; e.textContent=txt; e.style.cssText='left:'+Math.round(r.left-q.left+r.width/2-14)+'px;top:'+Math.round(r.top-q.top+(alvo?0:r.height*.3))+'px;color:'+cor; ar.appendChild(e); setTimeout(()=>{ if(e.parentNode) e.parentNode.removeChild(e); },1000); };
Jg.bosAnim=function(c){ const ar=document.getElementById('bs-ar'); if(!ar) return; ar.classList.remove('hit','atk','ph'); void ar.offsetWidth; ar.classList.add(c); };
Jg.bosDiz=function(txt){ const e=document.getElementById('bs-say'); if(e) e.innerHTML='<span>'+txt+'</span>'; };
Jg.bosResp=function(k){ const g=Jg.g; if(!g||g.tipo!=='bos'||g.lock) return; g.lock=true; const it=g.cur, ok=k===it.ok, m=document.getElementById('jg-m');
  it.alt.forEach((x,j)=>{ const e=document.getElementById('bs-op'+j); if(!e) return; e.disabled=true; if(j===it.ok) e.classList.add('ok'); else if(j===k) e.classList.add('no'); });
  const ar=document.getElementById('bs-ar'), f0=Jg.bosFase(g);
  if(ok){ g.hit++; g.seq++; g.melhor=Math.max(g.melhor,g.seq); const f=Jg.bosFase(g), segs=document.querySelectorAll('#bs-hp i'); if(segs[g.n-g.hit]) segs[g.n-g.hit].classList.add('off');
    const hp=document.getElementById('bs-hp'); if(hp) hp.setAttribute('aria-label','Vida do chefão: '+(g.n-g.hit)+' de '+g.n); if(ar) ar.dataset.f=f; const fn=document.getElementById('bs-fn'); if(fn) fn.textContent=Jg.bosFaseNome(f);
    Jg.bosAnim('hit'); Jg.bosPop('-1','#FFD166'); Jg.burst(document.getElementById('bs-boss'),10);
    if(g.hit>=g.n){ Jg.bosSom('hit'); Jg.bosDiz(Jg.bosFala('v')); if(m){ m.className='jg-dica ok'; m.textContent='Golpe final!'; } clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g===g) Jg.bosFim(true); },1300); return; }
    let fala=Jg.bosFala('h'+f);
    if(f!==f0){ Jg.bosSom('ph'); Jg.bosAnim('ph'); fala=Jg.bosFala('f'+f); } else Jg.bosSom('hit');
    let extra=''; if(g.seq>=4&&g.seq%4===0&&g.vidas<Jg.BOS_MAX){ g.vidas++; const v=document.getElementById('bs-v'); if(v){ v.innerHTML=Jg.bosVidas(g.vidas); v.setAttribute('aria-label',D.plural(g.vidas,'energia','energias')); } Jg.bosPop('+1','#7BE0A3','bs-v'); Jg.bosSom('heal'); extra=' '+Jg.bosFala('r'); }
    Jg.bosDiz(fala); if(m){ m.className='jg-dica ok'; m.textContent='Acertou! O chefão perde 1 de vida.'+extra; }
    clearTimeout(Jg._to); Jg._to=Jg.to(()=>{ if(Jg.g!==g) return; g.i++; Jg.bosPerg(); },f!==f0?1800:1400); return; }
  g.vidas--; g.seq=0; Jg.bosSom('hurt'); Jg.bosAnim('atk'); Jg.bosPop('-1','#FF6B6B','bs-v'); const v=document.getElementById('bs-v'); if(v){ v.innerHTML=Jg.bosVidas(g.vidas); v.setAttribute('aria-label',D.plural(g.vidas,'energia','energias')); }
  if(!g.erk[it.k]){ g.erk[it.k]=1; g.err.push(it); } if(g.vidas>0) g.fila.push(Object.assign({},it,{re:(it.re||0)+1}));
  Jg.bosDiz(g.vidas>0?Jg.bosFala('e'):'Acabou a sua energia!');
  if(m){ m.className='jg-dica no'; m.textContent='Contra-ataque! Você perdeu 1 de energia'+(g.vidas>0?' e esta pergunta volta no fim. ':'. ')+'O certo é '+'ABCDE'[it.ok]+') '+it.alt[it.ok]+(it.j?' · '+(it.j.length>240?it.j.slice(0,240)+'…':it.j):''); }
  const nx=document.getElementById('bs-nx'); if(nx) nx.innerHTML='<div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="bsn">'+(g.vidas>0?'Continuar':'Ver resultado')+'</button></div>'; const b=nx&&nx.querySelector('button'); if(b) b.focus({preventScroll:true}); const bj=document.getElementById('jg-b'); if(bj) bj.scrollTop=0; };
Jg.bosNext=function(){ const g=Jg.g; if(!g||g.tipo!=='bos'||!g.lock) return; g.i++; Jg.bosPerg(); };
/* fim: primeiro a cena (vitória ou derrota), depois o resultado de sempre */
Jg.bosFim=function(win){ const g=Jg.g; if(!g||g.tipo!=='bos') return; clearTimeout(Jg._to); win=!!win&&g.hit>=g.n;
  const est=win?(g.vidas>=4?3:g.vidas>=2?2:1):1, xp=g.hit*4+(win?15:0)+g.vidas*3, rec=Jg.grava(g.s.id,g.hit,false,xp);
  g.fala=win?Jg.bosFala('v'):'Ha! Eu venci. Estude e volte!'; Jg._bsF={g:g,win:win,est:est,xp:xp,rec:rec}; Jg.g=null;
  const nm=g.s.nome.replace(/^Chefão: /,''), faltam=g.n-g.hit, titulo=win?(est===3?'Domínio total':est===2?'Vitória sólida':'Vitória suada'):'O chefão venceu desta vez';
  const estrelas=win?'<div class="bs-m" role="img" aria-label="'+est+' de 3 estrelas">'+[1,2,3].map(n=>'<span class="'+(n<=est?'on':'')+'" style="--d:'+(600+n*260)+'ms">'+Jg.svg('star')+'</span>').join('')+'</div>':'';
  const sts='<ul class="bs-st"><li><b>'+g.hit+' de '+g.n+'</b><span>golpes certeiros</span></li><li><b>'+g.vidas+' de '+Jg.BOS_MAX+'</b><span>energia restante</span></li><li><b>'+g.melhor+'</b><span>melhor sequência</span></li></ul>';
  const msg=win?'Você derrubou o chefão de <b>'+UI.esc(nm)+'</b>. Cada golpe foi uma questão que você acertou: o chefão caiu porque você aprendeu.':'O chefão de <b>'+UI.esc(nm)+'</b> ainda tem '+D.plural(faltam,'segmento de vida','segmentos de vida')+'. Os seus erros viram revisão: volte mais forte.';
  Jg.tela('<div class="bs-vit">'+Jg.bosArena(Object.assign({},g,{hit:win?g.n:g.hit}),true).replace('class="bs-arena bs-end"','class="bs-arena bs-end '+(win?'bs-ko':'bs-lose')+'"')+
    '<h2 class="bs-ban '+(win?'w':'l')+'">'+(win?'Chefão derrotado!':'Você caiu!')+'</h2><p class="bs-tt">'+titulo+'</p>'+estrelas+sts+'<p class="bs-msg">'+msg+'</p>'+
    '<div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="'+(win?'bsv':'ini:bos:'+g.s.id)+'">'+(win?'Ver resultado e XP':'Tentar de novo')+'</button>'+(win?'':'<button type="button" class="jg-btn g" data-jg="bsv">Ver o que errei</button>')+'</div></div>');
  Jg.bosSom(win?'win':'lose'); if(win){ const mm=()=>document.querySelector('.bs-m')||document.getElementById('bs-boss'); [200,900,1700].forEach(d=>setTimeout(()=>{ if(Jg._bsF&&document.querySelector('.bs-vit')) Jg.burst(mm(),18); },d)); } };
Jg.bosCont=function(){ const F=Jg._bsF; if(!F) return; Jg._bsF=null; const g=F.g, win=F.win;
  Jg.fimTela({titulo:win?'Chefão derrotado':'O chefão venceu desta vez',est:F.est,xp:F.xp,rec:F.rec,antes:g.antes,de:'bos:'+g.s.id,nota:g.s.nota||'',reverT:g.err.length?'Para rever':'',
    stats:[['acertos',g.hit],['energia',g.vidas],['melhor sequência',g.melhor]],rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.q.length>140?x.q.slice(0,140)+'…':x.q)+'</b><span>'+UI.esc('ABCDE'[x.ok]+') '+x.alt[x.ok])+'</span></li>').join(''),extra:''});
  if(g.err.length){ try{ Jg.revisaErros(g); }catch(e){ console.error(e); } } };
/* cartão no topo de Jogar */
Jg.bosCard=function(){ const L=Jg.bosSets(); if(!L.length) return '';
  return UI.card({id:'jg-bos',title:'Chefão da semana',sum:'Seu ponto fraco vira um chefão',body:'<p class="sub">Cada acerto fere o chefão e o enfraquece em 3 fases; cada erro faz ele contra-atacar e custa 1 das suas 5 energias. Acertou todas, ele cai. As questões são do banco, as que você mais errou vêm primeiro.</p><ul class="jg-l">'+
    L.map(s=>'<li class="jp-w"><button type="button" class="jp" data-jg="abrir:bos:'+s.id+'">'+Jg.gi('bos','sm')+'<span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('bos',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>'}); };
{ const css=document.createElement('style'); css.textContent=
'.bs-b>*{flex-shrink:0}.bs-hr{display:inline-flex;gap:4px;align-items:center}.bs-hr svg{width:20px;height:20px;color:#FF6B6B}.bs-hr .off{opacity:.22}'+
'.bs-arena{position:relative;border-radius:20px;padding:10px 14px 14px;background:radial-gradient(120% 90% at 50% 0%,#3A2A8C,#150F3A);color:#fff;overflow:hidden;margin:6px 0 14px}'+
'.bs-arena::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,transparent 45%,rgba(255,40,40,.6));opacity:0}'+
'.bs-say{min-height:40px;display:flex;justify-content:center;align-items:flex-end}.bs-say span{background:#fff;color:#140D3F;font-weight:700;font-size:var(--fs-s);padding:7px 12px;border-radius:14px;max-width:94%;text-align:center;position:relative;line-height:1.25}.bs-say span::after{content:"";position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#fff}'+
'.bs-boss{display:flex;justify-content:center;margin:12px 0 4px}.bs-svg{width:min(210px,58vw);height:auto;transform-origin:50% 90%;transition:scale .7s,rotate .7s,filter .7s;animation:bsf 3s ease-in-out infinite}'+
'.bs-svg .a1,.bs-svg .a2,.bs-svg .a3,.bs-svg .av,.bs-svg .g2,.bs-svg .g3{display:none}'+
'[data-f="1"] .a1,[data-f="2"] .a2,[data-f="2"] .g2,[data-f="3"] .a3,[data-f="3"] .g2,[data-f="3"] .g3,[data-f="v"] .av,[data-f="v"] .g2,[data-f="v"] .g3{display:inline}'+
'[data-f="2"] .bs-svg{scale:.94;filter:saturate(.85)}[data-f="3"] .bs-svg{scale:.86;rotate:-5deg;filter:saturate(.6) brightness(.95)}[data-f="v"] .bs-svg{scale:.8;filter:saturate(.4) brightness(.9)}'+
'[data-f="v"] .bs-sts,.bs-sts{animation:bsbl 1s steps(2) infinite}'+
'.bs-nm{text-align:center;font-weight:800;font-size:var(--fs-s)}.bs-nm small{display:inline-block;margin-left:6px;padding:2px 8px;border-radius:99px;background:rgba(255,255,255,.16);font-weight:700}'+
'.bs-hp{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:3px;margin:10px 0 8px}.bs-hp i{height:13px;border-radius:4px;background:#FF6B6B;transition:background .4s,transform .4s}.bs-hp i.off{background:rgba(255,255,255,.14);transform:scaleY(.55)}'+
'.bs-me{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:700;opacity:.95}'+
'.bs-pop{position:absolute;font-size:26px;font-weight:900;line-height:1;padding:4px 10px;border-radius:99px;background:rgba(20,13,63,.9);pointer-events:none;text-shadow:none;animation:bspop 1s ease-out forwards;z-index:3}'+
'.bs-arena.hit .bs-svg{animation:bsh .5s}.bs-arena.atk .bs-svg{animation:bsa .55s}.bs-arena.ph .bs-svg{animation:bsph .8s}.bs-arena.atk{animation:bssh .45s}.bs-arena.atk::after{animation:bsv .6s}.bs-arena.atk .bs-hr{animation:bssh .45s}'+
'.bs-end .bs-svg{animation:none}.bs-ko .bs-svg{animation:bsko 1.3s ease-in forwards}.bs-lose .bs-svg{animation:bsf 2s ease-in-out infinite}.bs-ko::before{content:"";position:absolute;left:50%;top:-30%;width:150%;aspect-ratio:1;margin-left:-75%;background:repeating-conic-gradient(rgba(212,242,90,.20) 0 9deg,transparent 9deg 18deg);animation:bsrot 16s linear infinite;pointer-events:none}'+
'.bs-vit{text-align:center}.bs-ban{margin:4px 0 0;font-size:28px;font-weight:900;animation:bspin .6s .4s both}.bs-ban.w{color:#9BB82E}.bs-ban.l{color:#E0457B}.bs-tt{margin:2px 0 8px;font-weight:700;opacity:.8}'+
'.bs-m{display:flex;justify-content:center;gap:8px;margin:6px 0 10px}.bs-m span{width:46px;height:46px;color:rgba(128,128,128,.28)}.bs-m span svg{width:100%;height:100%}.bs-m span.on{color:#FFC857;animation:bsstar .55s var(--d) both}'+
'.bs-st{list-style:none;padding:0;margin:8px 0;display:flex;gap:8px;justify-content:center}.bs-st li{flex:1;padding:8px 4px;border-radius:12px;background:rgba(124,102,255,.12);display:flex;flex-direction:column;gap:2px}.bs-st b{font-size:18px}.bs-st span{font-size:11px;opacity:.75}.bs-msg{margin:8px 4px 12px;line-height:1.4}'+
'@keyframes bsf{50%{translate:0 -5px}}@keyframes bsbl{50%{opacity:.25}}@keyframes bsh{20%{translate:-12px 0;filter:brightness(2.2)}50%{translate:9px 0}80%{translate:-4px 0}}@keyframes bsa{30%{scale:1.28;translate:0 16px;filter:drop-shadow(0 0 18px #ff3b3b)}}@keyframes bsph{40%{filter:brightness(2.4) saturate(2);scale:1.1}}'+
'@keyframes bssh{20%{translate:-7px 0}40%{translate:7px 0}60%{translate:-4px 0}80%{translate:3px 0}}@keyframes bsv{0%{opacity:0}30%{opacity:1}100%{opacity:0}}@keyframes bspop{0%{opacity:0;translate:0 10px}20%{opacity:1}100%{opacity:0;translate:0 -50px}}'+
'@keyframes bsko{0%{}40%{translate:0 -12px;rotate:-8deg}100%{translate:0 30px;rotate:78deg;scale:.8}}@keyframes bsrot{to{rotate:360deg}}@keyframes bspin{0%{scale:.3;opacity:0}70%{scale:1.15}100%{scale:1;opacity:1}}@keyframes bsstar{0%{scale:0;rotate:-90deg}70%{scale:1.35}100%{scale:1}}'+
'@media(prefers-reduced-motion:reduce){.bs-svg,.bs-arena,.bs-arena *,.bs-ko::before,.bs-ban,.bs-m span,.bs-sts{animation:none!important}}'; document.head.appendChild(css); }
/* ===== TRIBUNAL DA ÉTICA: um caso curto; você absolve ou condena e escolhe a regra do Código de Ética que justifica ===== */
Jg.NOME.tb='Tribunal da ética';
Jg.TB_R={r9:'Art. 9º · Sigilo e confidencialidade',r10:'Art. 10 · Quebra do sigilo só pelo menor prejuízo e com o estritamente necessário',r8:'Art. 8º · Autorização dos responsáveis para atender criança ou adolescente',r13:'Art. 13 · Aos responsáveis, só o estritamente essencial',r14:'Art. 14 · Informar o usuário sobre registro e observação',r15:'Art. 15 · Destino dos arquivos confidenciais',r12:'Art. 12 · Em equipe, registrar só o necessário',r16:'Art. 16 · Ética em estudos e pesquisas',r20:'Art. 20 · Regras para divulgar serviços',r6:'Art. 6º · Encaminhar o que foge ao campo e compartilhar só o relevante',r4:'Art. 4º · Valor informado antes do início',r2:'Art. 2º · Vedações ao psicólogo',r18:'Art. 18 · Instrumentos psicológicos não vão a leigos'};
/* [texto do caso, 1 = condena e 0 = absolve, regra certa, explicação, [duas regras erradas]] */
Jg.TB=[
 {id:'tb-sig',nome:'Sigilo, crianças e registros',desc:'Casos sobre sigilo, quebra, atendimento de criança, pesquisa e arquivos.',c:[
  ['O marido de uma paciente liga e pede à psicóloga que conte o que ela fala nas sessões. A psicóloga resume o conteúdo para tranquilizá-lo.',1,'r9','O sigilo protege a intimidade de quem é atendido. Informar terceiros, sem base ética ou legal, viola esse dever.',['r14','r4']],
  ['Um paciente descreve um plano concreto de ferir uma pessoa. O psicólogo avisa a autoridade e informa apenas o estritamente necessário.',0,'r10','Quando o sigilo entra em conflito com os princípios fundamentais, a quebra é possível, buscando o menor prejuízo e só o necessário.',['r14','r20']],
  ['Intimado a depor em juízo, o psicólogo entrega todo o prontuário e relata detalhes que nada têm a ver com o processo.',1,'r10','Mesmo havendo quebra, o psicólogo se restringe às informações estritamente necessárias.',['r16','r18']],
  ['Um adolescente de 15 anos inicia psicoterapia. O psicólogo o atende por meses sem pedir autorização a nenhum responsável.',1,'r8','Para atendimento não eventual de criança, adolescente ou interdito, é preciso autorização de ao menos um responsável.',['r15','r20']],
  ['A mãe de uma criança em atendimento pede relatos das sessões. A psicóloga comunica só o essencial para medidas em benefício da criança.',0,'r13','No atendimento de criança, adolescente ou interdito, comunica-se aos responsáveis apenas o estritamente essencial.',['r18','r4']],
  ['Uma pesquisadora publica os resultados sem identificar ninguém. Todos os participantes consentiram de forma livre e esclarecida.',0,'r16','Em pesquisa, garantem-se a participação voluntária com consentimento e o anonimato, salvo interesse manifesto dos participantes.',['r6','r15']],
  ['Ao encerrar o consultório, o psicólogo guarda os prontuários em local seguro e decide o destino dos arquivos confidenciais.',0,'r15','Na interrupção do trabalho, por qualquer motivo, o psicólogo zela pelo destino dos seus arquivos confidenciais.',['r12','r8']],
  ['Em equipe multiprofissional, o psicólogo registra no prontuário compartilhado só o que é necessário para os objetivos do trabalho.',0,'r12','Nos documentos de equipe multiprofissional, registram-se apenas as informações necessárias ao trabalho.',['r14','r6']],
  ['Um psicólogo grava as sessões em vídeo para estudo, sem avisar o paciente.',1,'r14','Meios de registro e observação da prática psicológica exigem informar o usuário desde o início.',['r10','r8']]]},
 {id:'tb-cond',nome:'Honorários, divulgação e conduta',desc:'Casos sobre divulgação, preço, encaminhamento, avaliação e vedações.',c:[
  ['Um psicólogo anuncia nas redes “cura garantida em cinco sessões” e destaca o preço promocional.',1,'r20','Na divulgação de serviços, não se faz previsão taxativa de resultados nem se usa o preço como publicidade.',['r4','r18']],
  ['Diante de um quadro que pede acompanhamento médico, a psicóloga encaminha a paciente ao psiquiatra e compartilha com ele só o relevante.',0,'r6','Demandas que extrapolam o campo são encaminhadas; entre profissionais, compartilha-se apenas o que qualifica o serviço.',['r2','r15']],
  ['O psicólogo só informa o valor da sessão no fim do primeiro mês e cobra mais do que o paciente imaginava.',1,'r4','O valor da remuneração deve ser comunicado antes do início do trabalho.',['r20','r16']],
  ['Uma psicóloga recebe um percentual de uma clínica a cada paciente que encaminha para lá.',1,'r2','É vedado receber ou pagar porcentagem por encaminhamento de serviços.',['r6','r4']],
  ['Convidado a avaliar um candidato que já é seu paciente, o psicólogo recusa, explicando que o vínculo comprometeria a avaliação.',0,'r2','É vedado atuar como perito ou avaliador quando vínculos pessoais ou profissionais afetem o trabalho. Recusar é a conduta correta.',['r10','r18']],
  ['Um psicólogo vende a um curso para leigos uma coleção de testes psicológicos.',1,'r18','Instrumentos e técnicas psicológicas não são cedidos nem vendidos a leigos.',['r20','r16']],
  ['Sem necessidade clínica, um psicólogo mantém o paciente em atendimento por meses a mais, só para garantir a renda.',1,'r2','É vedado prolongar desnecessariamente a prestação de serviços.',['r4','r12']],
  ['Em entrevista na TV, uma psicóloga divulga o diagnóstico de um cliente, sem citar o nome, mas com dados que o identificam.',1,'r2','É vedado divulgar diagnósticos ou resultados em meios de comunicação de modo a expor pessoas.',['r15','r8']]]}
];
Jg.tbSets=function(){ return Jg.TB.map(s=>({id:s.id,nome:s.nome,desc:s.desc,a:'esp-etica',nota:'Base: Código de Ética Profissional do Psicólogo (Resolução CFP 010/2005), escrito em casos fictícios para a plataforma. Confira o texto vigente em Ferramentas › Normas.',itens:()=>s.c})); };
Jg._lista4=Jg.lista; Jg.lista=function(t){ return t==='tb'?Jg.tbSets():Jg._lista4(t); };
Jg._INI4=Jg.INI; Jg.INI=function(t,s){ if(t==='tb'){ try{ Jg.regIni(t,s); }catch(e){} return Jg.tbIni(s); } return Jg._INI4(t,s); };
Jg._act4=Jg.act; Jg.act=function(a){ const p=String(a).split(':'), c=p[0]; if(c==='tbv'){ Jg.tbVeredito(+p[1]); return; } if(c==='tbr'){ Jg.tbRegra(p[1]); return; } if(c==='tbn'){ Jg.tbNext(); return; } return Jg._act4.apply(Jg,arguments); };
Jg._recTxt4=Jg.recTxt; Jg.recTxt=function(t,id){ if(t==='tb'){ const r=Jg.est().rec[id]; return r?'Melhor: '+D.plural(r.v,'caso certo','casos certos'):'Ainda sem partidas'; } return Jg._recTxt4.apply(Jg,arguments); };
Object.assign(Jg.IC,{g_tb:'<path d="M11 3h2v3.500h5v2h-.3l2.300 5.500a3 3 0 0 1-5.600 0l2.300-5.500H13v11h4v2H7v-2h4v-11H8.600l2.300 5.500a3 3 0 0 1-5.600 0l2.300-5.500H6v-2h5z"/>'});
Jg.GI.tb='g_tb'; Jg.GC.tb=['#FFD166','#B8651B','#140D3F'];
Jg.tbIni=function(s){ const V=Jg.est().tv=Jg.est().tv||{}, L=s.itens().map((c,k)=>({k:k,t:c[0],cond:c[1],r:c[2],ex:c[3],op:Jg.shuffle([c[2]].concat(c[4])),v:V[s.id+':'+k]||0}));
  const fila=Jg.shuffle(L.sort((a,b)=>a.v-b.v).slice(0,8));
  Jg.g={tipo:'tb',s:s,fila:fila,i:0,n:fila.length,pts:0,full:0,err:[],antes:Jg.nivel(),fase:0,lock:false}; Jg.tbPinta(); };
Jg.tbPinta=function(){ const g=Jg.g; if(!g||g.tipo!=='tb') return; if(g.i>=g.n) return Jg.tbFim(); const it=g.fila[g.i], F=g.fase;
  const ver=F>=1?'<p class="jg-dica '+(g.vOk?'ok':'no')+'" role="status">'+(g.vOk?'Veredito certo: ':'Veredito errado: ')+'era '+(it.cond?'condenar.':'absolver.')+'</p>':'';
  let corpo='';
  if(F===0) corpo='<p class="tb-p">Qual é o seu veredito?</p><ul class="jg-ord"><li><button type="button" class="jg-oi" data-foco data-jg="tbv:0"><span class="jg-on" aria-hidden="true">✓</span><span class="jg-ot"><b>Absolver</b><small>O psicólogo agiu de acordo com o Código</small></span></button></li><li><button type="button" class="jg-oi" data-jg="tbv:1"><span class="jg-on" aria-hidden="true">✗</span><span class="jg-ot"><b>Condenar</b><small>O psicólogo infringiu o Código</small></span></button></li></ul>';
  else if(F===1) corpo='<p class="tb-p">Qual regra justifica o veredito?</p><ul class="jg-ord">'+it.op.map((r,k)=>'<li><button type="button" class="jg-oi" id="tb-op'+k+'" data-jg="tbr:'+r+'"><span class="jg-on" aria-hidden="true">'+(k+1)+'</span><span class="jg-ot"><b>'+UI.esc(Jg.TB_R[r])+'</b></span></button></li>').join('')+'</ul>';
  else corpo='<p class="jg-dica '+(g.rOk?'ok':'no')+'" role="status">'+(g.rOk?'Regra certa: ':'A regra era: ')+UI.esc(Jg.TB_R[it.r])+'</p><p class="tb-ex">'+UI.esc(it.ex)+'</p><div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="tbn">'+(g.i+1>=g.n?'Ver resultado':'Próximo caso')+'</button></div>';
  Jg.tela('<div class="jg-hud"><span class="jg-chip">Caso '+(g.i+1)+' de '+g.n+'</span><span class="jg-chip">'+D.plural(g.full,'caso certo','casos certos')+'</span></div><div class="tb-c"><small>Caso '+(g.i+1)+'</small>'+UI.esc(it.t)+'</div>'+ver+corpo); };
Jg.tbVeredito=function(v){ const g=Jg.g; if(!g||g.tipo!=='tb'||g.fase!==0) return; const it=g.fila[g.i]; g.vOk=(v===it.cond); if(g.vOk) g.pts++; Jg.som(g.vOk?'ok':'no'); g.fase=1; Jg.tbPinta(); };
Jg.tbRegra=function(r){ const g=Jg.g; if(!g||g.tipo!=='tb'||g.fase!==1) return; const it=g.fila[g.i]; g.rOk=(r===it.r); if(g.rOk) g.pts++; Jg.som(g.rOk?'ok':'no');
  if(g.vOk&&g.rOk) g.full++; else g.err.push({it:it,v:g.vOk,r:g.rOk});
  const V=Jg.est().tv=Jg.est().tv||{}; V[g.s.id+':'+it.k]=Date.now(); g.fase=2; Jg.tbPinta(); };
Jg.tbNext=function(){ const g=Jg.g; if(!g||g.tipo!=='tb'||g.fase!==2) return; g.i++; g.fase=0; Jg.tbPinta(); };
Jg.tbFim=function(){ const g=Jg.g; if(!g||g.tipo!=='tb') return; const tot=g.n*2, p=tot?g.pts/tot:0, est=p>=.85?3:p>=.6?2:1, xp=g.pts*3+(g.full===g.n?10:0), rec=Jg.grava(g.s.id,g.full,false,xp); Jg.g=null;
  Jg.fimTela({titulo:est===3?'Justiça feita':est===2?'Bom julgamento':'Boa tentativa',est:est,xp:xp,rec:rec,antes:g.antes,de:'tb:'+g.s.id,nota:g.s.nota,reverT:g.err.length?'Para rever':'',
    stats:[['casos certos',g.full],['para rever',g.err.length]],
    rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+UI.esc(x.it.t.length>130?x.it.t.slice(0,130)+'…':x.it.t)+'</b><span>'+(x.it.cond?'Condenar':'Absolver')+' · '+UI.esc(Jg.TB_R[x.it.r])+'</span></li>').join(''),extra:''});
  try{ g.err.forEach(x=>Jg.cartaoErro('jg_tb_'+g.s.id+'_'+x.it.k,'Caso: '+x.it.t+' Absolver ou condenar? Qual regra do Código de Ética?',(x.it.cond?'Condenar':'Absolver')+' · '+Jg.TB_R[x.it.r]+'. '+x.it.ex,'esp-etica')); if(g.err.length){ Store.save(); const el=document.querySelector('.jg-fim'); if(el) el.insertAdjacentHTML('afterbegin','<p class="jg-nota">Salvo na sua revisão: '+D.plural(g.err.length,'flashcard para revisar','flashcards para revisar')+'.</p>'); } }catch(e){ console.error(e); } };
Jg.tbCard=function(){ return UI.card({id:'jg-tb',title:'Tribunal da ética',sum:'Absolva ou condene e cite a regra',body:'<p class="sub">Um caso curto por vez: você decide se o psicólogo agiu bem e escolhe o artigo do Código de Ética que justifica. Os casos errados viram flashcards.</p><ul class="jg-l">'+
  Jg.tbSets().map(s=>'<li class="jp-w"><button type="button" class="jp" data-jg="abrir:tb:'+s.id+'">'+Jg.gi('tb','sm')+'<span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('tb',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>'}); };
Jg._bosCard4=Jg.bosCard; Jg.bosCard=function(){ return Jg._bosCard4()+Jg.tbCard(); };
{ const css=document.createElement('style'); css.textContent='.tb-c{padding:18px;border-radius:22px;background:rgba(255,255,255,.12);font-size:var(--fs-b);font-weight:700;line-height:1.4}.tb-c small{display:block;margin-bottom:6px;font-size:var(--fs-s);font-weight:800;letter-spacing:.06em;text-transform:uppercase;opacity:.7}.tb-p{margin:0;font-weight:800;font-size:var(--fs-b)}.tb-ex{margin:0;font-size:var(--fs-b);line-height:1.45}.jg-ot small{display:block;font-weight:500;opacity:.8;font-size:var(--fs-s)}'; document.head.appendChild(css); }
/* ===== IMPOSTOR: quatro itens, três vão juntos e um é o impostor; nas afirmações, o impostor é a que está errada ===== */
Jg.NOME.imp='Impostor';
/* conjuntos que não trazem o assunto: mesma ligação que a tela de jogos usa */
Jg.IMP_FIXO={'t-raps':'esp-saude-mental','t-interna':'esp-saude-mental','t-eca':'esp-eca','t-testes':'esp-psicodiagnostico','t-metodos':'esp-geral','t-sentido':'por-semantica','m-pol8':'pol-digital','m-pol9':'pol-bioetica'};
Jg.impA=function(s){ return s.a||Jg.TERA[s.id]||Jg.IMP_FIXO[s.id]||''; };
Jg.impEixo=function(a){ try{ const f=a&&findAssunto(a); return f?f.eixo:''; }catch(e){ return ''; } };
/* cada semente é um impostor possível: um item da Triagem fora do grupo dos outros, ou um par da Memória com a definição trocada */
Jg.impSementes=function(){ const out=[];
  try{ (Jg.lista('tri')||[]).forEach(s=>{ if(s.banco||typeof s.bins!=='function'||typeof s.itens!=='function') return;
      const bins=s.bins(), itens=s.itens(), por={}; if(!bins||bins.length<2) return;
      itens.forEach(x=>{ (por[x.b]=por[x.b]||[]).push(x); });
      const grandes=bins.filter(b=>(por[b.id]||[]).length>=3); if(!grandes.length) return;
      itens.forEach(x=>{ if(x&&x.t&&grandes.some(b=>b.id!==x.b)) out.push({key:'g|'+s.id+'|'+x.t,tipo:'g',s:s,a:Jg.impA(s),item:x}); }); }); }catch(e){ console.error(e); }
  try{ (Jg.SETS.mem||[]).forEach(s=>{ const P=typeof s.pares==='function'?s.pares():s.pares; if(!Array.isArray(P)||P.length<6) return;
      P.forEach((p,k)=>{ if(p&&p[0]&&p[1]) out.push({key:'a|'+s.id+'|'+p[0],tipo:'a',s:s,a:Jg.impA(s),k:k,P:P}); }); }); }catch(e){ console.error(e); }
  return out; };
Jg.impSets=function(){ const todas=Jg.impSementes(), por={};
  todas.forEach(x=>{ const e=Jg.impEixo(x.a); if(e) (por[e]=por[e]||[]).push(x); });
  const nomeEixo=e=>{ try{ return Data.eixos[e].curto||e; }catch(_){ return e; } };
  const L=Object.keys(por).filter(e=>por[e].length>=8).map(e=>({id:'im-'+e,nome:nomeEixo(e),desc:'Quatro itens de '+nomeEixo(e)+': ache o que não pertence.',a:'',
    nota:'Base: os jogos de Triagem e de Memória da plataforma. Confira nas fontes do edital.',itens:()=>por[e]}));
  if(L.length>=2) L.push({id:'im-todos',nome:'Tudo misturado',desc:'Itens de todos os eixos na mesma partida.',a:'',nota:'Base: os jogos de Triagem e de Memória da plataforma. Confira nas fontes do edital.',itens:()=>todas});
  return L; };
/* monta uma rodada a partir da semente; devolve null se o conjunto não der */
Jg.impRodada=function(sd){
  if(sd.tipo==='g'){ const s=sd.s, bins=s.bins(), itens=s.itens(), por={};
    itens.forEach(x=>{ (por[x.b]=por[x.b]||[]).push(x); });
    const cand=bins.filter(b=>b.id!==sd.item.b&&(por[b.id]||[]).length>=3); if(!cand.length) return null;
    const X=cand[Math.floor(Math.random()*cand.length)], Yb=bins.find(b=>b.id===sd.item.b), tres=Jg.shuffle(por[X.id].slice()).slice(0,3);
    const alt=Jg.shuffle(tres.map(x=>({t:x.t,imp:false})).concat([{t:sd.item.t,imp:true}]));
    return {sd:sd,q:'g',alt:alt,ok:alt.findIndex(x=>x.imp),grupo:X.t,outro:Yb?Yb.t:'',item:sd.item.t}; }
  const P=sd.P, falso=P[sd.k], resto=P.map((p,i)=>i).filter(i=>i!==sd.k&&P[i]&&P[i][0]&&P[i][1]);
  if(resto.length<5) return null;
  const tres=Jg.shuffle(resto.slice()).slice(0,3), fora=resto.filter(i=>tres.indexOf(i)<0&&P[i][1]!==falso[1]); if(!fora.length) return null;
  const troca=P[fora[Math.floor(Math.random()*fora.length)]][1];
  const alt=Jg.shuffle(tres.map(i=>({t:P[i][0],d:P[i][1],imp:false})).concat([{t:falso[0],d:troca,imp:true}]));
  return {sd:sd,q:'a',alt:alt,ok:alt.findIndex(x=>x.imp),termo:falso[0],certo:falso[1],errada:troca}; };
Jg._lista5=Jg.lista; Jg.lista=function(t){ return t==='imp'?Jg.impSets():Jg._lista5(t); };
Jg._INI5=Jg.INI; Jg.INI=function(t,s){ if(t==='imp'){ try{ Jg.regIni(t,s); }catch(e){} return Jg.impIni(s); } return Jg._INI5(t,s); };
Jg._act5=Jg.act; Jg.act=function(a){ const p=String(a).split(':'), c=p[0]; if(c==='imv'){ Jg.impResp(+p[1]); return; } if(c==='imn'){ Jg.impNext(); return; } return Jg._act5.apply(Jg,arguments); };
Jg._recTxt5=Jg.recTxt; Jg.recTxt=function(t,id){ if(t==='imp'){ const r=Jg.est().rec[id]; return r?'Melhor: '+D.plural(r.v,'acerto','acertos'):'Ainda sem partidas'; } return Jg._recTxt5.apply(Jg,arguments); };
Object.assign(Jg.IC,{g_imp:'<path d="M3 11h18l-2.500-6.500a1 1 0 0 0-.9-.6H6.400a1 1 0 0 0-.9.6zM7 13a2.800 2.800 0 1 0 0 5.600A2.800 2.800 0 0 0 7 13zm10 0a2.800 2.800 0 1 0 0 5.600A2.800 2.800 0 0 0 17 13zM9.800 15.300h4.400v1.400H9.800z"/>'});
Jg.GI.imp='g_imp'; Jg.GC.imp=['#FF7A7A','#5F46E7'];
Jg.impIni=function(s){ const L=Jg.rod(s.id,s.itens(),10,x=>x.key), fila=[];
  L.forEach(sd=>{ if(fila.length>=8) return; const r=Jg.impRodada(sd); if(r) fila.push(r); });
  if(fila.length<3){ Jg.tela('<p class="tb-p">Ainda não há itens suficientes para esta partida.</p>'); return; }
  Jg.g={tipo:'imp',s:s,fila:fila,i:0,n:fila.length,hit:0,err:[],antes:Jg.nivel(),fase:0,pick:-1,lock:false}; Jg.impPinta(); };
Jg.impPinta=function(){ const g=Jg.g; if(!g||g.tipo!=='imp') return; if(g.i>=g.n) return Jg.impFim(); const r=g.fila[g.i], F=g.fase, E=s=>UI.esc(s);
  const alt=r.alt.map((x,k)=>'<li><button type="button" class="jg-oi'+(F?(x.imp?' ok':(k===g.pick?' no':'')):'')+'"'+(F?' disabled':' data-jg="imv:'+k+'"')+(!F&&k===0?' data-foco':'')+'><span class="jg-on" aria-hidden="true">'+(k+1)+'</span><span class="jg-ot"><b>'+E(x.t)+'</b>'+(x.d?'<small>'+E(x.d)+'</small>':'')+'</span></button></li>').join('');
  let fim='';
  if(F){ const ex=r.q==='g'
      ?'Os três são de «'+r.grupo+'». «'+r.item+'» é de «'+r.outro+'».'
      :'«'+r.termo+'» não combina com «'+r.errada+'». O certo é: «'+r.certo+'».';
    fim='<p class="jg-dica '+(g.acertou?'ok':'no')+'" role="status">'+(g.acertou?'Achou o impostor.':'Não era esse.')+'</p><p class="tb-ex">'+E(ex)+'</p><div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="imn">'+(g.i+1>=g.n?'Ver resultado':'Próxima rodada')+'</button></div>'; }
  Jg.tela('<div class="jg-hud"><span class="jg-chip">Rodada '+(g.i+1)+' de '+g.n+'</span><span class="jg-chip">'+D.plural(g.hit,'acerto','acertos')+'</span></div>'+
    '<div class="tb-c"><small>'+E(r.sd.s.nome)+'</small>'+(r.q==='g'?'Três destes itens vão juntos. Qual é o impostor?':'Três destas afirmações estão certas. Qual está errada?')+'</div>'+
    '<ul class="jg-ord">'+alt+'</ul>'+fim);
  if(F&&g.acertou){ try{ Jg.burst(document.querySelector('.jg-oi.ok'),10); }catch(e){} } };
Jg.impResp=function(k){ const g=Jg.g; if(!g||g.tipo!=='imp'||g.fase!==0||g.lock) return; const r=g.fila[g.i]; if(!r.alt[k]) return;
  g.pick=k; g.acertou=!!r.alt[k].imp; if(g.acertou) g.hit++; else g.err.push(r); Jg.som(g.acertou?'ok':'no'); g.fase=1; Jg.impPinta(); };
Jg.impNext=function(){ const g=Jg.g; if(!g||g.tipo!=='imp'||g.fase!==1) return; g.i++; g.fase=0; g.pick=-1; Jg.impPinta(); };
Jg.impFim=function(){ const g=Jg.g; if(!g||g.tipo!=='imp') return; const p=g.n?g.hit/g.n:0, est=p>=.85?3:p>=.6?2:1, xp=g.hit*4+(g.hit===g.n?10:0), rec=Jg.grava(g.s.id,g.hit,false,xp); Jg.g=null;
  const E=s=>UI.esc(s);
  Jg.fimTela({titulo:est===3?'Impostor desmascarado':est===2?'Bom olho':'Os impostores escaparam',est:est,xp:xp,rec:rec,antes:g.antes,de:'imp:'+g.s.id,nota:g.s.nota,reverT:g.err.length?'Para rever':'',
    stats:[['acertos',g.hit],['para rever',g.err.length]],
    rever:g.err.map((r,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+E(r.q==='g'?r.item:r.termo)+'</b><span>'+E(r.q==='g'?'Era de «'+r.outro+'»; os outros eram de «'+r.grupo+'»':'O certo: '+r.certo)+'</span></li>').join(''),extra:''});
  try{ g.err.forEach(r=>{ if(r.q==='g') Jg.cartaoErro('jg_'+r.sd.s.id+'_'+r.item,'Onde se encaixa: '+r.item+'?',r.outro,r.sd.a);
      else Jg.cartaoErro('jg_im_'+r.sd.s.id+'_'+r.termo,'Em «'+r.sd.s.nome+'»: qual é o par certo de «'+r.termo+'»?',r.certo,r.sd.a); });
    if(g.err.length){ Store.save(); const el=document.querySelector('.jg-fim'); if(el) el.insertAdjacentHTML('afterbegin','<p class="jg-nota">Salvo na sua revisão: '+D.plural(g.err.length,'flashcard para revisar','flashcards para revisar')+'.</p>'); } }catch(e){ console.error(e); } };
Jg.impCard=function(){ const L=Jg.impSets(); if(!L.length) return '';
  return UI.card({id:'jg-imp',title:'O impostor',sum:'Ache o item que não pertence',body:'<p class="sub">Quatro itens por vez: três vão juntos e um é o impostor. Em algumas rodadas, o impostor é a afirmação errada. Os erros viram flashcards.</p><ul class="jg-l">'+
  L.map(s=>'<li class="jp-w"><button type="button" class="jp" data-jg="abrir:imp:'+s.id+'">'+Jg.gi('imp','sm')+'<span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('imp',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>'}); };
Jg._bosCard5=Jg.bosCard; Jg.bosCard=function(){ return Jg._bosCard5()+Jg.impCard(); };
/* ===== CONSTRUA O SUS: cada acerto em Política de Saúde ergue uma obra numa cidade de 12 terrenos; a cidade fica salva ===== */
Jg.NOME.sus='Construa o SUS';
/* obra: [sigla, nome completo, cor, rótulo curto, o que faz no SUS] */
Jg.SUS_OB={sec:['SMS','Secretaria de Saúde','#A592FF','Secretaria','comanda a saúde no município'],cons:['CONS','Conselho de Saúde','#FFC857','Conselho','controle social: a comunidade fiscaliza e propõe (Lei 8.142)'],visa:['VISA','Vigilância Sanitária','#7BE0A3','Vigilância','vigilância sanitária e epidemiológica (CF, art. 200)'],praca:['AS','Academia da Saúde','#D4F25A','Academia','promoção da saúde e modos de vida saudáveis'],ubs:['UBS','Unidade Básica de Saúde','#5BE3F0','UBS','porta de entrada preferencial e coordenadora do cuidado'],farm:['FARM','Farmácia','#9AD0FF','Farmácia','assistência farmacêutica: os medicamentos do SUS'],caps:['CAPS','CAPS','#FF9BD2','CAPS','cuidado em saúde mental, na RAPS'],upa:['UPA','UPA 24 horas','#FFB36B','UPA','urgência e emergência, 24 horas'],samu:['SAMU','SAMU','#FF6B6B','SAMU','atendimento móvel de urgência'],hosp:['H','Hospital','#8C7BFF','Hospital','atenção hospitalar, de maior complexidade']};
Jg.SUS_N=12;
/* a cidade é construída sempre nesta ordem, de cima para baixo: gestão e prevenção, atenção básica, rede de atenção */
Jg.SUS_PLANO=['sec','cons','visa','praca','ubs','ubs','ubs','farm','caps','upa','samu','hosp'];
Jg.SUS_FAIXAS=['Gestão e prevenção','Atenção básica','Rede de atenção'];
Jg.susObra=function(a,n){ return Jg.SUS_PLANO[Math.min(Math.max(n,0),Jg.SUS_N-1)]; };
Jg.susCid=function(){ const j=Jg.est(), s=j.sus=(j.sus&&typeof j.sus==='object')?j.sus:{}; if(!Array.isArray(s.p)) s.p=[]; if(typeof s.c!=='number') s.c=0; s.p=s.p.slice(0,Jg.SUS_N).map((_,i)=>Jg.SUS_PLANO[i]); return s; };
Jg.susAdd=function(a){ const s=Jg.susCid(); if(s.p.length>=Jg.SUS_N){ s.c++; s.p=[]; } const o=Jg.SUS_PLANO[s.p.length]; s.p.push(o); Store.save(); return o; };
/* símbolo de cada obra, desenhado em torno de (0,0) */
Jg.susGl=function(o,cor){ const k='#140D3F', F='fill="'+k+'"';
  return ({sec:'<path d="M-7 10V-10" stroke="'+k+'" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M-6 -10h14l-4 5 4 5H-6z" '+F+'/>',
    cons:'<circle cx="-8" cy="-4" r="3.3" '+F+'/><circle cx="0" cy="-4" r="3.3" '+F+'/><circle cx="8" cy="-4" r="3.3" '+F+'/><path d="M-12.5 8a4.5 4.5 0 019 0zM-4.5 8a4.5 4.5 0 019 0zM3.5 8a4.5 4.5 0 019 0z" '+F+'/>',
    visa:'<path d="M0-11l9.5 3.6v6.4c0 5.6-4 9.2-9.5 11.4-5.5-2.2-9.5-5.8-9.5-11.4v-6.4z" '+F+'/><path d="M-4 0l3 3.2L4.6-3" fill="none" stroke="'+cor+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    praca:'<path d="M0 10C-12 3-12-7-5.8-7 -2.6-7-1-5 0-3 1-5 2.6-7 5.8-7 12-7 12 3 0 10z" '+F+'/>',
    ubs:'<path d="M-3.5-10h7v6.5h6.5v7h-6.5V10h-7V3.5H-10v-7h6.5z" '+F+'/>',
    farm:'<g transform="rotate(-40)"><rect x="-11.5" y="-5.2" width="23" height="10.4" rx="5.2" '+F+'/><path d="M0-5.2v10.4" stroke="'+cor+'" stroke-width="1.8"/></g>',
    caps:'<circle r="10.5" fill="none" stroke="'+k+'" stroke-width="2.4"/><circle cx="-3.6" cy="-3" r="1.7" '+F+'/><circle cx="3.6" cy="-3" r="1.7" '+F+'/><path d="M-5.2 3.4q5.2 5 10.4 0" fill="none" stroke="'+k+'" stroke-width="2.2" stroke-linecap="round"/>',
    upa:'<text y="5" text-anchor="middle" font-size="14" font-weight="800" '+F+'>24h</text>',
    samu:'<path d="M-13 6V-6h14l6.5 5H13V6z" '+F+'/><circle cx="-6" cy="7" r="3" '+F+' stroke="'+cor+'" stroke-width="1.4"/><circle cx="7" cy="7" r="3" '+F+' stroke="'+cor+'" stroke-width="1.4"/><path d="M-8.2-2.2h1.8v-1.9h1.8v1.9h1.8v1.8h-1.8v1.9h-1.8v-1.9h-1.8z" fill="'+cor+'"/>',
    hosp:'<text y="8" text-anchor="middle" font-size="23" font-weight="800" '+F+'>H</text>'})[o]||''; };
Jg.susSvg=function(novo){ const s=Jg.susCid(), N=Jg.SUS_N; let g='';
  for(let r=0;r<3;r++){ const y0=r*108;
    g+='<text x="6" y="'+(y0+13)+'" font-size="10" font-weight="700" letter-spacing=".9" fill="currentColor" opacity=".85">'+Jg.SUS_FAIXAS[r].toUpperCase()+'</text>'; }
  for(let i=0;i<N;i++){ const r=Math.floor(i/4), cx=(i%4)*90+45, y0=r*108, o=s.p[i], d=Jg.SUS_OB[o||Jg.SUS_PLANO[i]], prox=i===s.p.length;
    g+='<rect x="'+(cx-38)+'" y="'+(y0+78)+'" width="76" height="4" rx="2" fill="currentColor" opacity=".14"/>';
    if(!o){ g+='<g'+(prox?' class="su-next"':'')+'><rect x="'+(cx-29)+'" y="'+(y0+44)+'" width="58" height="32" rx="5" fill="none" stroke="'+(prox?'#7C5CFF':'currentColor')+'" stroke-width="2" stroke-dasharray="5 4" opacity="'+(prox?1:.35)+'"/><text x="'+cx+'" y="'+(y0+65)+'" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor" opacity="'+(prox?1:.75)+'">'+(i+1)+'</text></g>'+
        '<text x="'+cx+'" y="'+(y0+98)+'" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor" opacity="'+(prox?1:.75)+'">'+d[3]+'</text>'; continue; }
    g+='<g'+(novo&&i===s.p.length-1?' class="su-new"':'')+'><polygon points="'+(cx-36)+','+(y0+44)+' '+cx+','+(y0+21)+' '+(cx+36)+','+(y0+44)+'" fill="'+d[2]+'"/><polygon points="'+(cx-36)+','+(y0+44)+' '+cx+','+(y0+21)+' '+(cx+36)+','+(y0+44)+'" fill="#140D3F" opacity=".22"/>'+
      '<rect x="'+(cx-29)+'" y="'+(y0+44)+'" width="58" height="34" rx="4" fill="'+d[2]+'"/><g transform="translate('+cx+','+(y0+61)+')">'+Jg.susGl(o,d[2])+'</g></g>'+
      '<text x="'+cx+'" y="'+(y0+98)+'" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">'+d[3]+'</text>'; }
  return '<svg class="su-city" viewBox="0 0 360 324" role="img" aria-label="Cidade com '+s.p.length+' de '+N+' obras">'+g+'</svg>'; };
Jg.susProx=function(){ const s=Jg.susCid(); return s.p.length>=Jg.SUS_N?'':Jg.SUS_OB[Jg.SUS_PLANO[s.p.length]][1]; };

/* perguntas: os jogos de Escolha certa dos assuntos de Política de Saúde, sem texto-base e sem os flashcards pessoais */
Jg.susPool=function(){ const out=[];
  try{ (Jg.lista('ter')||[]).forEach(s=>{ if(s.fc||s.txt) return; const a=s.a||''; if(Jg.impEixo(a)!=='pol') return; let L; try{ L=s.itens(); }catch(e){ return; }
      (L||[]).forEach(it=>{ if(!it||!it.q||!it.c||it.t||!Array.isArray(it.pool)) return; if(it.pool.filter(x=>x&&x!==it.c).length<2) return;
        out.push({q:it.q,c:it.c,pool:it.pool,ex:it.ex||'',a:a,sid:s.id,k:it.k!=null?it.k:String(it.q).slice(0,40),key:s.id+'|'+(it.k!=null?it.k:it.q)}); }); }); }catch(e){ console.error(e); }
  return out; };
Jg.susSets=function(){ const todas=Jg.susPool(), por={};
  todas.forEach(x=>{ (por[x.a]=por[x.a]||[]).push(x); });
  const nome=a=>{ try{ return findAssunto(a).a[1]; }catch(_){ return a; } };
  const nota='Base: os jogos de Escolha certa de Política de Saúde. Confira nas fontes do edital, em Ferramentas › Normas.';
  const L=Object.keys(por).filter(a=>por[a].length>=6).map(a=>({id:'su-'+a,nome:nome(a),desc:'Cada acerto ergue a próxima obra da cidade.',a:a,nota:nota,itens:()=>por[a]}));
  if(L.length>=2) L.push({id:'su-todos',nome:'Todos os assuntos',desc:'Perguntas misturadas de todos os assuntos de Política de Saúde.',a:'',nota:nota,itens:()=>todas});
  return L; };
Jg._lista6=Jg.lista; Jg.lista=function(t){ return t==='sus'?Jg.susSets():Jg._lista6(t); };
Jg._INI6=Jg.INI; Jg.INI=function(t,s){ if(t==='sus'){ try{ Jg.regIni(t,s); }catch(e){} return Jg.susIni(s); } return Jg._INI6(t,s); };
Jg._act6=Jg.act; Jg.act=function(a){ const p=String(a).split(':'), c=p[0]; if(c==='suv'){ Jg.susResp(+p[1]); return; } if(c==='sun'){ Jg.susNext(); return; } return Jg._act6.apply(Jg,arguments); };
Jg._recTxt6=Jg.recTxt; Jg.recTxt=function(t,id){ if(t==='sus'){ const r=Jg.est().rec[id]; return r?'Melhor: '+D.plural(r.v,'obra','obras'):'Ainda sem partidas'; } return Jg._recTxt6.apply(Jg,arguments); };
Object.assign(Jg.IC,{g_sus:'<path d="M4 21V9l8-5 8 5v12h-5v-6H9v6zM11 7h2v2h2v2h-2v2h-2v-2H9V9h2z"/>'});
Jg.GI.sus='g_sus'; Jg.GC.sus=['#7BE0A3','#2E9C68'];
Jg.susIni=function(s){ const cd=Jg.susCid(); if(cd.p.length>=Jg.SUS_N){ cd.c++; cd.p=[]; Store.save(); }
  const L=Jg.rod(s.id,s.itens(),8,x=>x.key);
  Jg.g={tipo:'sus',s:s,fila:L,i:0,n:L.length,ac:0,obras:0,c0:cd.c,err:[],antes:Jg.nivel(),fase:0,pick:-1,cur:null,novo:'',lock:false}; Jg.susPerg(); };
Jg.susPerg=function(){ const g=Jg.g; if(!g||g.tipo!=='sus') return; if(g.i>=g.n) return Jg.susFim(); const it=g.fila[g.i];
  const d=Jg.shuffle(Array.from(new Set(it.pool.filter(x=>x&&x!==it.c)))).slice(0,2), op=Jg.shuffle([it.c].concat(d));
  g.cur={it:it,op:op,ok:op.indexOf(it.c)}; g.fase=0; g.pick=-1; g.novo=''; Jg.susPinta(); };
Jg.susPinta=function(){ const g=Jg.g; if(!g||g.tipo!=='sus'||!g.cur) return; const c=g.cur, it=c.it, F=g.fase, E=s=>UI.esc(s);
  const ops=c.op.map((t,k)=>'<li><button type="button" class="jg-oi'+(F?(k===c.ok?' ok':(k===g.pick?' no':'')):'')+'"'+(F?' disabled':' data-jg="suv:'+k+'"')+(!F&&k===0?' data-foco':'')+'><span class="jg-on" aria-hidden="true">'+(k+1)+'</span><span class="jg-ot"><b>'+E(t)+'</b></span></button></li>').join('');
  let fim='';
  if(F){ const ok=g.pick===c.ok;
    fim='<p class="jg-dica '+(ok?'ok':'no')+'" role="status">'+(ok?'Obra erguida: '+E(Jg.SUS_OB[g.novo][1])+', que '+E(Jg.SUS_OB[g.novo][4])+'.':'Sem obra desta vez. O certo é: '+E(it.c)+'.')+'</p>'+(it.ex?'<p class="tb-ex">'+E(it.ex)+'</p>':'')+'<div class="jg-bt"><button type="button" class="jg-btn" data-foco data-jg="sun">'+(g.i+1>=g.n?'Ver a cidade':'Próxima pergunta')+'</button></div>'; }
  Jg.tela('<div class="jg-hud"><span class="jg-chip">Pergunta '+(g.i+1)+' de '+g.n+'</span><span class="jg-chip">'+D.plural(g.obras,'obra nova','obras novas')+'</span>'+(Jg.susProx()?'<span class="jg-chip">Próxima: '+E(Jg.susProx())+'</span>':'')+'</div>'+Jg.susSvg(F&&g.pick===c.ok)+
    '<div class="jg-q"><small>Acerte para construir</small>'+E(it.q)+'</div><ul class="jg-ord">'+ops+'</ul>'+fim); };
Jg.susResp=function(k){ const g=Jg.g; if(!g||g.tipo!=='sus'||g.fase!==0||g.lock||!g.cur||g.cur.op[k]===undefined) return; const c=g.cur, it=c.it, ok=k===c.ok;
  g.pick=k; g.fase=1;
  if(ok){ g.ac++; g.obras++; g.novo=Jg.susAdd(it.a); Jg.som('ok'); }
  else{ g.err.push(it); Jg.som('no'); }
  Jg.susPinta(); };
Jg.susNext=function(){ const g=Jg.g; if(!g||g.tipo!=='sus'||g.fase!==1) return; g.i++; Jg.susPerg(); };
Jg.susFim=function(){ const g=Jg.g; if(!g||g.tipo!=='sus') return; const n=g.n, p=n?g.ac/n:0, est=p>=.85?3:p>=.6?2:1, xp=g.ac*4+(n&&g.ac===n?10:0), rec=Jg.grava(g.s.id,g.ac,false,xp), cd=Jg.susCid(), completa=cd.c>g.c0||cd.p.length>=Jg.SUS_N; Jg.g=null;
  const E=s=>UI.esc(s);
  Jg.fimTela({titulo:completa?'Cidade completa':est===3?'A cidade cresceu':est===2?'Boas obras':'A obra começou',est:est,xp:xp,rec:rec,antes:g.antes,de:'sus:'+g.s.id,nota:g.s.nota,reverT:g.err.length?'Para rever':'',
    stats:[['obras novas',g.obras],['erros',g.err.length]],
    rever:g.err.map((x,i)=>'<li style="--c:'+Jg.COR[i%4]+'"><b>'+E(x.q)+'</b><span>'+E(x.c)+'</span></li>').join(''),
    extra:'<p class="jg-nota">Sua cidade: '+cd.p.length+' de '+Jg.SUS_N+' obras'+(cd.c?' · '+D.plural(cd.c,'cidade completa','cidades completas'):'')+'.</p>'+Jg.susSvg(false)});
  try{ g.err.forEach(x=>Jg.cartaoErro('jg_'+x.sid+'_'+x.k,x.q,x.c,x.a));
    if(g.err.length){ Store.save(); const el=document.querySelector('.jg-fim'); if(el) el.insertAdjacentHTML('afterbegin','<p class="jg-nota">Salvo na sua revisão: '+D.plural(g.err.length,'flashcard para revisar','flashcards para revisar')+'.</p>'); } }catch(e){ console.error(e); } };
Jg.susCard=function(){ const L=Jg.susSets(); if(!L.length) return ''; const cd=Jg.susCid();
  return UI.card({id:'jg-sus',title:'Construa o SUS',sum:cd.p.length+' de '+Jg.SUS_N+' obras na sua cidade',body:'<p class="sub">Cada acerto em Política de Saúde ergue a próxima obra da cidade, na ordem do SUS: primeiro a gestão e a prevenção, depois a atenção básica e, por fim, a rede de urgência e especializada. A cidade fica salva entre as partidas e os erros viram flashcards.</p>'+Jg.susSvg(false)+'<ul class="jg-l">'+
  L.map(s=>'<li class="jp-w"><button type="button" class="jp" data-jg="abrir:sus:'+s.id+'">'+Jg.gi('sus','sm')+'<span class="jp-t"><b>'+UI.esc(s.nome)+'</b><small>'+UI.esc(s.desc)+'</small><em>'+Jg.recTxt('sus',s.id)+'</em></span><span class="jp-go">'+Jg.svg('play')+'</span></button></li>').join('')+'</ul>'}); };
Jg._bosCard6=Jg.bosCard; Jg.bosCard=function(){ return Jg._bosCard6()+Jg.susCard(); };
{ const css=document.createElement('style'); css.textContent='.su-city{display:block;width:100%;max-width:460px;height:auto;margin:6px auto 14px;color:#fff}.su-next{animation:supulse 1.6s ease-in-out infinite}@keyframes supulse{50%{opacity:.45}}.su-new{transform-box:fill-box;transform-origin:50% 100%;animation:supop .6s ease-out}@keyframes supop{0%{transform:scale(.2);opacity:0}70%{transform:scale(1.15)}100%{transform:scale(1);opacity:1}}@media(prefers-reduced-motion:reduce){.su-new,.su-next{animation:none}}'; document.head.appendChild(css); }
/* ===== DESAFIOS COMPACTOS: Chefão, Tribunal, Impostor e Construa o SUS viram 4 botões lado a lado; o cartão completo só abre no botão tocado ===== */
Jg.dsDef=function(){ const cd=(()=>{ try{ return Jg.susCid().p.length; }catch(e){ return 0; } })(), nb=(()=>{ try{ return (Jg.bosSets()||[]).length; }catch(e){ return 0; } })();
  return [['bos','Chefão da semana','Seu ponto fraco vira um chefão',nb>0,()=>Jg._bosCard4()],
    ['tb','Tribunal da ética','Absolva ou condene',true,()=>Jg.tbCard()],
    ['imp','O impostor','Ache o que não pertence',(Jg.impSets()||[]).length>0,()=>Jg.impCard()],
    ['sus','Construa o SUS',cd+' de '+Jg.SUS_N+' obras',(Jg.susSets()||[]).length>0,()=>Jg.susCard()]].filter(x=>x[3]); };
Jg.dsToggle=function(id){ S.sel.jde=S.sel.jde===id?'':id; App.render(true); };
Jg.bosCard=function(){ const D0=Jg.dsDef(); if(!D0.length) return ''; const sel=D0.some(x=>x[0]===S.sel.jde)?S.sel.jde:'';
  const tiles='<div class="jd-g" role="group" aria-label="Desafios">'+D0.map(x=>'<button type="button" class="jd-t" data-hd="'+x[0]+'" aria-expanded="'+(x[0]===sel)+'">'+Jg.gi(x[0],'sm')+'<span><b>'+UI.esc(x[1])+'</b><small>'+UI.esc(x[2])+'</small></span></button>').join('')+'</div>';
  const d=sel&&D0.find(x=>x[0]===sel); let card=''; if(d){ try{ card=d[4](); }catch(e){ console.error(e); } }
  return tiles+card; };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest?e.target.closest('[data-hd]'):null; if(b) Jg.dsToggle(b.dataset.hd); });
{ const css=document.createElement('style'); css.textContent='.jd-g{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}@media(min-width:760px){.jd-g{grid-template-columns:repeat(4,1fr)}}'+
  '.jd-t{display:flex;align-items:center;gap:10px;min-height:64px;padding:10px 12px;border-radius:18px;border:1px solid var(--line);background:var(--card);color:inherit;font:inherit;text-align:left;cursor:pointer}'+
  '.jd-t[aria-expanded="true"]{border-color:#5F46E7;box-shadow:0 0 0 2px rgba(95,70,231,.28)}.jd-t span{min-width:0}.jd-t b{display:block;font-size:var(--fs-b);line-height:1.2}.jd-t small{display:block;margin-top:2px;font-size:var(--fs-s);line-height:1.25;opacity:.75}'; document.head.appendChild(css); }
