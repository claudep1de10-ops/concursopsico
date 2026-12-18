/* Treino de Lei: 10.216/2001, 8.142/1990 e 8.080/1990, CF 196 a 200 e 14.831/2024. [[ ]] marca as palavras decisivas. */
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
const B8142=[
{t:'Instâncias e Conferência (art. 1º)',
m:['Duas instâncias: Conferência e Conselho','Existem em cada esfera de governo','Conferência: a cada 4 anos'],
q:'De quanto em quanto tempo a Conferência de Saúde se reúne?',o:['2 anos','4 anos','5 anos'],c:1,
s:'A cada quatro anos, convocada pelo Poder Executivo ou, extraordinariamente, por ela própria ou pelo Conselho. Avalia a situação de saúde e propõe diretrizes.',
l:['Art. 1° O Sistema Único de Saúde (SUS), de que trata a Lei n° 8.080, de 19 de setembro de 1990, contará, [[em cada esfera de governo]], sem prejuízo das funções do Poder Legislativo, com as seguintes instâncias colegiadas:','I - a [[Conferência de Saúde]]; e','II - o [[Conselho de Saúde]].','§ 1° A Conferência de Saúde reunir-se-á [[a cada quatro anos]] com a representação dos vários segmentos sociais, para [[avaliar]] a situação de saúde e [[propor as diretrizes]] para a formulação da política de saúde nos níveis correspondentes, convocada pelo [[Poder Executivo]] ou, extraordinariamente, por esta ou pelo Conselho de Saúde.'],
e:'A Conferência de Saúde atua no controle da execução da política de saúde, em caráter permanente.',er:'Isso é o Conselho. A Conferência avalia e propõe diretrizes.'},
{t:'Conselho de Saúde (art. 1º, §§ 2º a 5º)',
m:['Permanente e deliberativo','Usuários são paritários com os demais juntos','Decisões homologadas pelo chefe do poder'],
q:'Num Conselho com 16 membros, quantos devem ser usuários?',o:['4','8','12'],c:1,
s:'A representação dos usuários é paritária em relação ao conjunto dos demais segmentos: metade.',
l:['§ 2° O Conselho de Saúde, em caráter [[permanente e deliberativo]], órgão colegiado composto por representantes do [[governo, prestadores de serviço, profissionais de saúde e usuários]], atua na [[formulação de estratégias]] e no [[controle da execução]] da política de saúde na instância correspondente, inclusive nos aspectos econômicos e financeiros, cujas decisões serão homologadas pelo [[chefe do poder]] legalmente constituído em cada esfera do governo.','§ 3° O Conselho Nacional de Secretários de Saúde ([[Conass]]) e o Conselho Nacional de Secretários Municipais de Saúde ([[Conasems]]) terão representação no Conselho Nacional de Saúde.','§ 4° A representação dos usuários nos Conselhos de Saúde e Conferências será [[paritária]] em relação ao [[conjunto dos demais segmentos]].','§ 5° As Conferências de Saúde e os Conselhos de Saúde terão sua organização e normas de funcionamento definidas em [[regimento próprio]], aprovadas pelo respectivo conselho.'],
e:'O Conselho de Saúde é um órgão permanente e consultivo.',er:'É permanente e deliberativo.'},
{t:'Recursos e repasses (arts. 2º e 3º)',
m:['Repasse regular e automático','Pelo menos 70% aos Municípios','Municípios podem formar consórcio'],
q:'Dos recursos repassados para cobertura de ações e serviços, qual a parte mínima dos Municípios?',o:['50%','60%','70%'],c:2,
s:'Pelo menos setenta por cento aos Municípios; o restante vai para os Estados.',
l:['Art. 2° Os recursos do Fundo Nacional de Saúde (FNS) serão alocados como:','I - despesas de [[custeio e de capital]] do Ministério da Saúde, seus órgãos e entidades, da administração direta e indireta;','II - investimentos previstos em lei orçamentária, de iniciativa do Poder Legislativo e aprovados pelo Congresso Nacional;','III - investimentos previstos no Plano Qüinqüenal do Ministério da Saúde;','IV - [[cobertura das ações e serviços de saúde]] a serem implementados pelos Municípios, Estados e Distrito Federal.','Art. 3° Os recursos referidos no inciso IV do art. 2° desta lei serão repassados de forma [[regular e automática]] para os Municípios, Estados e Distrito Federal, de acordo com os critérios previstos no art. 35 da Lei n° 8.080, de 19 de setembro de 1990.','§ 2° Os recursos referidos neste artigo serão destinados, pelo menos [[setenta por cento]], aos [[Municípios]], afetando-se o restante aos Estados.','§ 3° Os Municípios poderão estabelecer [[consórcio]] para execução de ações e serviços de saúde, remanejando, entre si, parcelas de recursos previstos no inciso IV do art. 2° desta lei.'],
e:'Os recursos serão repassados aos Municípios mediante convênio, de forma eventual.',er:'O repasse é regular e automático.'},
{t:'Requisitos para receber (arts. 4º a 7º)',
m:['Fundo, Conselho e plano de saúde','Relatórios de gestão e contrapartida','Comissão do plano de carreira (PCCS)'],
q:'Um Município não tem Conselho de Saúde. Quem passa a administrar os recursos dele?',o:['O Estado','O próprio Município','O Conselho Nacional'],c:0,
s:'Sem os requisitos, os recursos do Município são administrados pelo Estado; os do Estado, pela União.',
l:['Art. 4° Para receberem os recursos, de que trata o art. 3° desta lei, os Municípios, os Estados e o Distrito Federal deverão contar com:','I - [[Fundo de Saúde]];','II - [[Conselho de Saúde]], com composição paritária de acordo com o Decreto n° 99.438, de 7 de agosto de 1990;','III - [[plano de saúde]];','IV - [[relatórios de gestão]] que permitam o controle de que trata o § 4° do art. 33 da Lei n° 8.080, de 19 de setembro de 1990;','V - [[contrapartida de recursos]] para a saúde no respectivo orçamento;','VI - Comissão de elaboração do Plano de Carreira, Cargos e Salários (PCCS), previsto o prazo de [[dois anos]] para sua implantação.','Parágrafo único. O não atendimento pelos Municípios, ou pelos Estados, ou pelo Distrito Federal, dos requisitos estabelecidos neste artigo, implicará em que os recursos concernentes sejam administrados, respectivamente, [[pelos Estados ou pela União]].','Art. 5° É o [[Ministério da Saúde]], mediante portaria do Ministro de Estado, autorizado a estabelecer condições para aplicação desta lei.'],
e:'Para receber os recursos, o Município deve contar com Conferência de Saúde anual.',er:'A lei não pede isso. Pede Fundo, Conselho, plano, relatórios, contrapartida e comissão do PCCS.'}];
const B8080=[
{t:'Saúde como direito (arts. 1º a 3º)',
m:['Saúde é direito fundamental','Dever do Estado não exclui o das pessoas e da sociedade','Determinantes incluem atividade física'],
q:'Se a saúde é dever do Estado, a família fica sem dever nenhum?',o:['Fica','Não fica'],c:1,
s:'O dever do Estado não exclui o das pessoas, da família, das empresas e da sociedade.',
l:['Art. 2º A saúde é um [[direito fundamental]] do ser humano, devendo o Estado prover as condições indispensáveis ao seu pleno exercício.','§ 2º O dever do Estado [[não exclui]] o das pessoas, da família, das empresas e da sociedade.','Art. 3º Os níveis de saúde expressam a organização social e econômica do País, tendo a saúde como determinantes e condicionantes, entre outros, a [[alimentação, a moradia, o saneamento básico]], o meio ambiente, o [[trabalho, a renda, a educação]], a atividade física, o transporte, o lazer e o acesso aos bens e serviços essenciais.'],
e:'O dever do Estado de garantir a saúde exclui o das empresas e da sociedade.',er:'A lei diz “não exclui”.'},
{t:'O que é o SUS e objetivos (arts. 4º e 5º)',
m:['Ações e serviços públicos das três esferas','Iniciativa privada é complementar','Três objetivos no art. 5º'],
q:'Um hospital privado participa do SUS. Em que caráter?',o:['Principal','Complementar','Substitutivo'],c:1,s:'A iniciativa privada participa em caráter complementar.',
l:['Art. 4º O conjunto de ações e serviços de saúde, prestados por órgãos e instituições públicas [[federais, estaduais e municipais]], da Administração direta e indireta e das fundações mantidas pelo Poder Público, constitui o Sistema Único de Saúde (SUS).','§ 2º A iniciativa privada poderá participar do Sistema Único de Saúde (SUS), em caráter [[complementar]].','Art. 5º I - a identificação e divulgação dos fatores [[condicionantes e determinantes]] da saúde;','II - a formulação de política de saúde destinada a promover, nos campos [[econômico e social]], a observância do disposto no § 1º do art. 2º desta lei;','III – a assistência às pessoas por intermédio de ações de [[promoção, proteção e recuperação]] da saúde, com a realização integrada das ações assistenciais e das atividades preventivas e com o estímulo ao [[autocuidado responsável]].'],
e:'A iniciativa privada poderá participar do SUS em caráter suplementar.',er:'No art. 4º, o termo é “complementar”.'},
{t:'Campo de atuação e vigilâncias (art. 6º)',
m:['Sanitária: riscos, bens e serviços','Epidemiológica: conhecer, detectar, prevenir mudanças','Inclui saúde do trabalhador'],
q:'“Detectar mudanças nos fatores determinantes da saúde e recomendar medidas de controle das doenças” é vigilância:',o:['Sanitária','Epidemiológica','Nutricional'],c:1,s:'É a definição de vigilância epidemiológica.',
l:['§ 1º Entende-se por vigilância sanitária um conjunto de ações capaz de [[eliminar, diminuir ou prevenir riscos]] à saúde e de intervir nos problemas sanitários decorrentes do meio ambiente, da [[produção e circulação de bens]] e da [[prestação de serviços]] de interesse da saúde, abrangendo:','§ 2º Entende-se por vigilância epidemiológica um conjunto de ações que proporcionam o [[conhecimento, a detecção ou prevenção]] de qualquer mudança nos fatores determinantes e condicionantes de saúde individual ou coletiva, com a finalidade de recomendar e adotar as medidas de prevenção e controle das [[doenças ou agravos]].'],
e:'A vigilância epidemiológica é capaz de intervir nos problemas decorrentes da produção e circulação de bens.',er:'Essa é a sanitária.'},
{t:'Princípios (art. 7º)',
m:['Universalidade, integralidade, igualdade','Descentralização com direção única','Autonomia, informação, participação'],
q:'Ações preventivas e curativas, individuais e coletivas, articuladas em todos os níveis. Qual princípio?',o:['Universalidade','Integralidade','Igualdade'],c:1,s:'É a integralidade de assistência.',
l:['I - [[universalidade]] de acesso aos serviços de saúde em todos os níveis de assistência;','II - [[integralidade]] de assistência, entendida como conjunto articulado e contínuo das ações e serviços preventivos e curativos, individuais e coletivos, exigidos para cada caso em todos os níveis de complexidade do sistema;','III - preservação da [[autonomia]] das pessoas na defesa de sua integridade física e moral;','IV - [[igualdade]] da assistência à saúde, sem preconceitos ou privilégios de qualquer espécie;','VII - utilização da [[epidemiologia]] para o estabelecimento de prioridades, a alocação de recursos e a orientação programática;','VIII - [[participação da comunidade]];','IX - descentralização político-administrativa, com [[direção única]] em cada esfera de governo:','XVI – atenção [[humanizada]].'],
e:'A integralidade é o acesso aos serviços de saúde em todos os níveis de assistência.',er:'Isso é universalidade.'},
{t:'Direção e organização (arts. 8º a 10 e 14-A)',
m:['Regionalizada e hierarquizada','Direção única em cada esfera','CIB e CIT: negociação e pactuação'],
q:'Quem exerce a direção do SUS no âmbito do Município?',o:['Conselho Municipal','Secretaria de Saúde ou órgão equivalente','Prefeito'],c:1,s:'No Município, a Secretaria de Saúde ou órgão equivalente.',
l:['Art. 8º As ações e serviços de saúde, executados pelo Sistema Único de Saúde (SUS), seja diretamente ou mediante participação complementar da iniciativa privada, serão organizados de forma [[regionalizada e hierarquizada]] em níveis de complexidade [[crescente]].','I - no âmbito da União, pelo [[Ministério da Saúde]];','III - no âmbito dos Municípios, pela respectiva [[Secretaria de Saúde]] ou órgão equivalente.','Art. 10. Os municípios poderão constituir [[consórcios]] para desenvolver em conjunto as ações e os serviços de saúde que lhes correspondam.','Art. 14-A. As Comissões Intergestores Bipartite e Tripartite são reconhecidas como foros de [[negociação e pactuação]] entre gestores, quanto aos aspectos operacionais do Sistema Único de Saúde (SUS).'],
e:'As ações do SUS são organizadas em níveis de complexidade decrescente.',er:'A complexidade é crescente.'},
{t:'Competências (arts. 15 a 19)',
m:['União: define e coordena','Estado: apoia e executa supletivamente','Município: gere e executa'],
q:'“Prestar apoio técnico e financeiro aos Municípios e executar supletivamente ações” cabe à direção:',o:['Nacional','Estadual','Municipal'],c:1,s:'É competência da direção estadual (art. 17, III).',
l:['III - [[definir e coordenar]] os sistemas: (art. 16, direção nacional)','XV - promover a [[descentralização]] para as Unidades Federadas e para os Municípios, dos serviços e ações de saúde, respectivamente, de abrangência estadual e municipal; (art. 16)','III - prestar [[apoio técnico e financeiro]] aos Municípios e executar [[supletivamente]] ações e serviços de saúde; (art. 17, direção estadual)','I - planejar, organizar, controlar e avaliar as ações e os serviços de saúde e [[gerir e executar]] os serviços públicos de saúde; (art. 18, direção municipal)','Art. 19. Ao Distrito Federal competem as atribuições reservadas aos [[Estados e aos Municípios]].'],
e:'Ao Distrito Federal competem apenas as atribuições reservadas aos Estados.',er:'Competem as dos Estados e as dos Municípios.'}];
const BCF=[
{t:'Direito e relevância pública (arts. 196 e 197)',
m:['Direito de todos, dever do Estado','Acesso universal e igualitário','Ações de relevância pública'],
q:'A execução de ações de saúde pode ser feita por terceiros e por pessoa jurídica de direito privado?',o:['Pode','Não pode'],c:0,
s:'A execução pode ser direta ou por terceiros. Regulamentar, fiscalizar e controlar cabe ao Poder Público.',
l:['Art. 196. A saúde é [[direito de todos e dever do Estado]], garantido mediante políticas [[sociais e econômicas]] que visem à redução do risco de doença e de outros agravos e ao acesso [[universal e igualitário]] às ações e serviços para sua promoção, proteção e recuperação.','Art. 197. São de [[relevância pública]] as ações e serviços de saúde, cabendo ao Poder Público dispor, nos termos da lei, sobre sua [[regulamentação, fiscalização e controle]], devendo sua execução ser feita diretamente ou através de terceiros e, também, por pessoa física ou jurídica de direito privado.'],
e:'São de interesse privado as ações e serviços de saúde.',er:'São de relevância pública.'},
{t:'Diretrizes e financiamento (art. 198)',
m:['Descentralização, atendimento integral, participação','Prioridade para a prevenção','União: mínimo de 15% da receita corrente líquida'],
q:'No atendimento integral, a prioridade é para:',o:['Serviços assistenciais','Atividades preventivas','Alta complexidade'],c:1,
s:'Prioridade para as atividades preventivas, sem prejuízo dos serviços assistenciais.',
l:['I - [[descentralização]], com direção única em cada esfera de governo;','II - [[atendimento integral]], com prioridade para as atividades [[preventivas]], sem prejuízo dos serviços assistenciais;','III - [[participação da comunidade]].','§ 1º. O sistema único de saúde será financiado, nos termos do art. 195, com recursos do orçamento da [[seguridade social]], da União, dos Estados, do Distrito Federal e dos Municípios, além de outras fontes.','I - no caso da União, a receita corrente líquida do respectivo exercício financeiro, não podendo ser inferior a [[15% (quinze por cento)]]; (§ 2º)'],
e:'O atendimento integral dá prioridade aos serviços assistenciais, sem prejuízo das atividades preventivas.',er:'A ordem foi invertida: a prioridade é preventiva.'},
{t:'Agentes de saúde e endemias (art. 198, IV e §§)',
m:['Atuação obrigatória e permanente','Vedada contratação temporária ou terceirizada, salvo emergência','Vencimento mínimo: 2 salários mínimos'],
q:'É possível contratar temporariamente um agente comunitário de saúde?',o:['Sim, sempre','Só em emergência em saúde pública','Nunca'],c:1,
s:'A regra é a vedação; a exceção é emergência em saúde pública, na forma da lei.',
l:['IV - atuação [[obrigatória e permanente]] de agentes comunitários de saúde e de agentes de combate às endemias, cuja atividade é essencial ao sistema único de saúde e [[exclusiva de Estado]].','§ 4º-A. É [[vedada]] a contratação temporária ou terceirizada de agentes comunitários de saúde e de agentes de combate às endemias, salvo a hipótese de [[emergência em saúde pública]], na forma da lei.','§ 9º O vencimento dos agentes comunitários de saúde e dos agentes de combate às endemias não será inferior a [[2 (dois) salários mínimos]], repassados pela União aos Municípios, aos Estados e ao Distrito Federal.'],
e:'O vencimento dos agentes não será inferior a 1 salário mínimo.',er:'São 2 salários mínimos.'},
{t:'Iniciativa privada (art. 199)',
m:['Livre à iniciativa privada','No SUS: complementar','Filantrópicas e sem fins lucrativos têm preferência'],
q:'Uma clínica com fins lucrativos pode receber subvenção pública?',o:['Pode','Não pode'],c:1,
s:'É vedado destinar recursos públicos para auxílios ou subvenções a instituições privadas com fins lucrativos.',
l:['Art. 199. A assistência à saúde é [[livre]] à iniciativa privada.','§ 1º - As instituições privadas poderão participar de forma [[complementar]] do sistema único de saúde, segundo diretrizes deste, mediante [[contrato de direito público ou convênio]], tendo preferência as entidades [[filantrópicas e as sem fins lucrativos]].','§ 2º É [[vedada]] a destinação de recursos públicos para auxílios ou subvenções às instituições privadas com fins lucrativos.','§ 4º A lei disporá sobre as condições e os requisitos que facilitem a remoção de órgãos, tecidos e substâncias humanas para fins de transplante, pesquisa e tratamento, bem como a coleta, processamento e transfusão de sangue e seus derivados, sendo vedado [[todo tipo de comercialização]].'],
e:'As instituições privadas participam do SUS tendo preferência as que têm fins lucrativos.',er:'A preferência é das filantrópicas e sem fins lucrativos.'},
{t:'Competências do SUS (art. 200)',
m:['Vigilâncias e saúde do trabalhador','Ordenar a formação de RH','Saneamento: participa'],
q:'Quanto à formação de recursos humanos na área de saúde, o SUS deve:',o:['Ordenar','Apenas colaborar','Fiscalizar'],c:0,
s:'Compete ao SUS ordenar a formação de recursos humanos.',
l:['I - [[controlar e fiscalizar]] procedimentos, produtos e substâncias de interesse para a saúde e participar da produção de medicamentos, equipamentos, imunobiológicos, hemoderivados e outros insumos;','II - [[executar]] as ações de vigilância sanitária e epidemiológica, bem como as de saúde do trabalhador;','III - [[ordenar]] a formação de recursos humanos na área de saúde;','IV - [[participar]] da formulação da política e da execução das ações de saneamento básico;','V - [[incrementar]], em sua área de atuação, o desenvolvimento científico e tecnológico e a inovação;','VI - fiscalizar e inspecionar [[alimentos]], compreendido o controle de seu teor nutricional, bem como bebidas e águas para consumo humano;','VIII - [[colaborar]] na proteção do meio ambiente, nele compreendido o do trabalho.'],
e:'Compete ao SUS executar com exclusividade a política de saneamento básico.',er:'O SUS participa da formulação e da execução.'}];
const B14831=[
{t:'O certificado (arts. 1º, 2º e 4º)',
m:['Certificado Empresa Promotora da Saúde Mental','Concedido pelo governo federal','Quem avalia: comissão certificadora'],
q:'Quem afere se as práticas da empresa seguem as diretrizes?',o:['Conselho Federal de Psicologia','Comissão certificadora nomeada pelo governo federal','Ministério Público do Trabalho'],c:1,
s:'É a comissão certificadora nomeada pelo governo federal, nos termos de regulamento.',
l:['Art. 2º É instituído o Certificado Empresa Promotora da Saúde Mental, em âmbito [[nacional]], a ser concedido pelo [[governo federal]] às empresas que atenderem aos critérios de promoção da saúde mental e do bem-estar de seus trabalhadores estabelecidos nesta Lei.','Art. 4º A concessão do Certificado Empresa Promotora da Saúde Mental será realizada por [[comissão certificadora]] nomeada pelo governo federal, nos termos de regulamento, que terá a atribuição de aferir a conformidade das práticas desenvolvidas pela empresa para a promoção da saúde mental de seus trabalhadores com as diretrizes estabelecidas no art. 3º desta Lei.'],
e:'O certificado é concedido pelos governos municipais.',er:'É concedido pelo governo federal.'},
{t:'Diretrizes (art. 3º)',
m:['Promoção da saúde mental','Bem-estar dos trabalhadores','Transparência e prestação de contas'],
q:'“Incentivo ao equilíbrio entre a vida pessoal e a profissional” pertence a qual grupo?',o:['Promoção da saúde mental','Bem-estar dos trabalhadores','Transparência'],c:1,s:'Está no inciso II, bem-estar dos trabalhadores.',
l:['I - promoção da saúde mental:','b) oferta de acesso a recursos de [[apoio psicológico e psiquiátrico]] para seus trabalhadores;','d) promoção da conscientização direcionada à saúde mental da [[mulher]];','e) capacitação de [[lideranças]];','g) combate à [[discriminação e ao assédio]] em todas as suas formas;','II - [[bem-estar]] dos trabalhadores:','b) incentivo ao [[equilíbrio entre a vida pessoal e a profissional]];','III - [[transparência e prestação de contas]]:','b) manutenção de canal para recebimento de [[sugestões e de avaliações]];'],
e:'A lei prevê conscientização direcionada à saúde mental do idoso.',er:'A alínea d fala em saúde mental da mulher.'},
{t:'Validade e revogação (arts. 5º a 8º)',
m:['Validade de 2 anos','Renovação exige nova avaliação','Descumprir pode revogar'],
q:'Por quanto tempo vale o certificado?',o:['1 ano','2 anos','5 anos'],c:1,s:'Dois anos; depois há nova avaliação para renovar.',
l:['Art. 5º O Certificado Empresa Promotora da Saúde Mental terá validade de [[2 (dois) anos]], após os quais a empresa deverá passar por [[nova avaliação]] para sua renovação.','Art. 6º As empresas que obtiverem o Certificado Empresa Promotora da Saúde Mental são autorizadas a utilizar o certificado em sua [[comunicação e em materiais promocionais]], a fim de destacar seu compromisso com a saúde mental e com o bem-estar de seus trabalhadores.','Art. 7º O descumprimento das diretrizes estabelecidas nesta Lei poderá resultar na [[revogação]] do Certificado Empresa Promotora da Saúde Mental.','Art. 8º Os procedimentos para a concessão, a revisão e a renovação do Certificado Empresa Promotora da Saúde Mental serão fixados em [[regulamento]].'],
e:'O certificado tem validade de 2 anos e é renovado automaticamente.',er:'A renovação exige nova avaliação.'}];
[
['Comissões (arts. 11 a 14-B)',['Intersetoriais: subordinadas ao CNS','Permanentes: ensino e serviço','Conass e Conasems representam os gestores'],
'As comissões intersetoriais são subordinadas a quem?',['Ministério da Saúde','Conselho Nacional de Saúde'],1,'Ao Conselho Nacional de Saúde.',
['Art. 12. Serão criadas comissões intersetoriais de âmbito nacional, subordinadas ao [[Conselho Nacional de Saúde]], integradas pelos Ministérios e órgãos competentes e por entidades representativas da sociedade civil.','Art. 14. Deverão ser criadas Comissões Permanentes de integração entre os serviços de saúde e as instituições de [[ensino profissional e superior]].'],
'As comissões intersetoriais articulam apenas áreas compreendidas no SUS.','Articulam áreas não compreendidas no âmbito do SUS.'],
['Saúde indígena (arts. 19-A a 19-H)',['Subsistema componente do SUS','União financia','Base: Distritos Sanitários Especiais Indígenas'],
'Quem financia o Subsistema com recursos próprios?',['União','Estados','Municípios'],0,'Cabe à União.',
['Art. 19-C. Caberá à [[União]], com seus recursos próprios, financiar o Subsistema de Atenção à Saúde Indígena.','Art. 19-G. O Subsistema de Atenção à Saúde Indígena deverá ser, como o SUS, [[descentralizado, hierarquizado e regionalizado]].','§ 1o O Subsistema de que trata o caput deste artigo terá como base os [[Distritos Sanitários Especiais Indígenas]].'],
'O Subsistema indígena é centralizado na União.','É descentralizado, hierarquizado e regionalizado.'],
['Domicílio e acompanhante (arts. 19-I e 19-J)',['Domiciliar: indicação médica e concordância','Inclui procedimentos psicológicos','Mulher: acompanhante maior de idade'],
'A internação domiciliar pode ser feita sem a concordância da família?',['Pode','Não pode'],1,'Exige indicação médica e concordância do paciente e da família.',
['§ 3o O atendimento e a internação domiciliares só poderão ser realizados por [[indicação médica]], com expressa concordância [[do paciente e de sua família]].','Art. 19-J. Em consultas, exames e procedimentos realizados em unidades de saúde [[públicas ou privadas]], toda mulher tem o direito de fazer-se acompanhar por pessoa [[maior de idade]], durante todo o período do atendimento, [[independentemente de notificação prévia]].'],
'O direito a acompanhante vale somente para o parto.','Vale para consultas, exames e procedimentos.'],
['Assistência terapêutica (arts. 19-M a 19-U)',['Protocolo clínico orienta a dispensação','Incorporação: Ministério da Saúde com a Conitec','Sem registro na Anvisa: vedado, com exceções'],
'Qual o prazo para concluir o processo de incorporação de tecnologia?',['90 dias','180 dias, prorrogáveis por 90','1 ano'],1,'Até 180 dias, com prorrogação de 90 quando necessário.',
['Art. 19-Q. A incorporação, a exclusão ou a alteração pelo SUS de novos medicamentos, produtos e procedimentos, bem como a constituição ou a alteração de protocolo clínico ou de diretriz terapêutica, são atribuições do [[Ministério da Saúde]], assessorado pela [[Comissão Nacional de Incorporação de Tecnologias no SUS]].','Art. 19-R. A incorporação, a exclusão e a alteração a que se refere o art. 19-Q serão efetuadas mediante a instauração de processo administrativo, a ser concluído em prazo não superior a [[180 (cento e oitenta) dias]], contado da data em que foi protocolado o pedido, admitida a sua prorrogação por [[90 (noventa) dias]] corridos, quando as circunstâncias exigirem.'],
'A incorporação de medicamentos é atribuição do Conselho Nacional de Saúde.','É do Ministério da Saúde, assessorado pela Conitec.'],
['Serviços privados (arts. 20 a 26)',['Participação complementar','Contrato ou convênio','Preferência: filantrópicas e sem fins lucrativos'],
'Quando o SUS pode recorrer à iniciativa privada?',['Sempre que for mais barato','Quando suas disponibilidades forem insuficientes'],1,'Quando insuficientes para a cobertura de uma área.',
['Art. 24. Quando as suas disponibilidades forem [[insuficientes]] para garantir a cobertura assistencial à população de uma determinada área, o Sistema Único de Saúde (SUS) poderá recorrer aos serviços ofertados pela iniciativa privada.','Parágrafo único. A participação complementar dos serviços privados será formalizada mediante [[contrato ou convênio]], observadas, a respeito, as normas de direito público.','§ 4° Aos proprietários, administradores e dirigentes de entidades ou serviços contratados é [[vedado]] exercer cargo de chefia ou função de confiança no Sistema Único de Saúde (SUS). (art. 26)'],
'Dirigentes de entidades contratadas podem exercer cargo de chefia no SUS.','É vedado.'],
['Telessaúde (arts. 26-A a 26-H)',['Consentimento e direito de recusa','Profissional decide se usa','Dispensa inscrição secundária'],
'O paciente recusa o atendimento remoto. O que a lei garante?',['Atendimento presencial','Nada'],0,'Direito de recusa, com presencial sempre que solicitado.',
['III - direito de [[recusa]] ao atendimento na modalidade telessaúde, com a garantia do atendimento [[presencial]] sempre que solicitado;','Art. 26-H. É [[dispensada]] a inscrição secundária ou complementar do profissional de saúde que exercer a profissão em outra jurisdição [[exclusivamente]] por meio da modalidade telessaúde.'],
'Quem atende só por telessaúde em outra jurisdição precisa de inscrição secundária.','É dispensada.'],
['Recursos humanos (arts. 27 a 30)',['SUS é campo de ensino e pesquisa','Chefia: tempo integral','Especialização em serviço sob supervisão'],
'Cargos de direção no SUS podem ser exercidos em meio período?',['Sim','Não'],1,'Só em tempo integral.',
['Art. 28. Os cargos e funções de chefia, direção e assessoramento, no âmbito do Sistema Único de Saúde (SUS), só poderão ser exercidas em regime de [[tempo integral]].','Parágrafo único. Os serviços públicos que integram o Sistema Único de Saúde (SUS) constituem campo de prática para [[ensino e pesquisa]], mediante normas específicas, elaboradas conjuntamente com o sistema educacional. (art. 27)'],
'Chefias no SUS admitem tempo parcial.','Exigem tempo integral.'],
['Financiamento (arts. 31 a 35)',['Orçamento da seguridade social','Conta especial fiscalizada pelo Conselho','Critérios de repasse no art. 35'],
'Quem fiscaliza a movimentação dos recursos do SUS?',['Conselhos de Saúde','Conferências de Saúde'],0,'Os respectivos Conselhos de Saúde.',
['Art. 33. Os recursos financeiros do Sistema Único de Saúde (SUS) serão depositados em [[conta especial]], em cada esfera de sua atuação, e movimentados sob fiscalização dos respectivos [[Conselhos de Saúde]].','I - perfil [[demográfico]] da região;','II - perfil [[epidemiológico]] da população a ser coberta; (art. 35)'],
'Na esfera federal, os recursos são administrados pelo Conselho Nacional de Saúde.','São administrados pelo Ministério da Saúde, através do Fundo Nacional de Saúde.'],
['Planejamento e finais (arts. 36 a 55)',['Planejamento ascendente','Só financia o que está no plano','Sem subvenção a quem tem fins lucrativos'],
'O planejamento do SUS começa em que nível?',['Federal','Local'],1,'É ascendente: do local ao federal.',
['Art. 36. O processo de planejamento e orçamento do Sistema Único de Saúde (SUS) será [[ascendente]], do nível local até o federal, ouvidos seus órgãos deliberativos, compatibilizando-se as necessidades da política de saúde com a disponibilidade de recursos em planos de saúde dos Municípios, dos Estados, do Distrito Federal e da União.','§ 2º É [[vedada]] a transferência de recursos para o financiamento de ações não previstas nos planos de saúde, exceto em situações [[emergenciais ou de calamidade pública]], na área de saúde.','Art. 38. Não será permitida a destinação de subvenções e auxílios a instituições prestadoras de serviços de saúde com [[finalidade lucrativa]].'],
'O planejamento do SUS é descendente.','É ascendente.']
].forEach(x=>B8080.push({t:x[0],m:x[1],q:x[2],o:x[3],c:x[4],s:x[5],l:x[6],e:x[7],er:x[8]}));
const LEIS=[
{id:'',n:'Lei nº 10.216, de 6 de abril de 2001',em:'Dispõe sobre a proteção e os direitos das pessoas portadoras de transtornos mentais e redireciona o modelo assistencial em saúde mental.',b:B},
{id:'8142-',n:'Lei nº 8.142, de 28 de dezembro de 1990',em:'Dispõe sobre a participação da comunidade na gestão do Sistema Único de Saúde (SUS) e sobre as transferências intergovernamentais de recursos financeiros na área da saúde e dá outras providências.',b:B8142},
{id:'8080-',n:'Lei nº 8.080, de 19 de setembro de 1990',em:'Dispõe sobre as condições para a promoção, proteção e recuperação da saúde, a organização e o funcionamento dos serviços correspondentes e dá outras providências.',b:B8080},
{id:'cf-',n:'Constituição Federal, arts. 196 a 200',em:'Seção II: Da Saúde.',b:BCF},
{id:'14831-',n:'Lei nº 14.831, de 27 de março de 2024',em:'Institui o Certificado Empresa Promotora da Saúde Mental e estabelece os requisitos para a concessão da certificação.',b:B14831}];
let L=null;
const K='estudo:leis', DIA=864e5;
const ler=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}};
const hoje=()=>{const d=new Date();d.setHours(0,0,0,0);return +d};
let d,i,p,ok;
function janela(){ if(d)return d;
 const s=document.createElement('style');
 s.textContent='#tl{width:min(640px,94vw);max-height:88vh;border:1px solid var(--line);border-radius:24px;padding:0 20px 20px;background:var(--card);color:var(--txt);overflow:auto}#tl::backdrop{background:rgba(0,0,0,.55)}#tl header{position:sticky;top:0;z-index:1;display:flex;gap:12px;align-items:flex-start;margin:0 -20px 8px;padding:14px 20px 12px;background:var(--card);border-bottom:1px solid var(--line)}#tl header small{display:block;font-size:12px;line-height:1.4;color:var(--txt2)}#tl header button{width:auto;min-height:44px;margin:0;flex:none}#tl h2{margin:8px 0;font-size:19px}#tl button{display:block;width:100%;min-height:48px;margin:8px 0;padding:10px 14px;border:1px solid var(--line);border-radius:14px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}#tl .ir{background:#4A35D0;color:#fff;text-align:center;font-weight:700}#tl mark{background:#D4F25A;color:#0E0E0E;border-radius:4px;padding:0 3px}#tl mark.x{background:#8B78F5;color:transparent;cursor:pointer;user-select:none}';
 document.head.appendChild(s); d=document.createElement('dialog'); d.id='tl'; document.body.appendChild(d);
 d.addEventListener('click',clique); return d; }
const bt=(a,t,c)=>'<button type="button" data-a="'+a+'" class="'+(c||'')+'">'+t+'</button>';
const lei=(b,x)=>b.l.map(t=>'<p>'+t.replace(/\[\[(.+?)\]\]/g,'<mark class="'+x+'">$1</mark>')+'</p>').join('');
function tela(h){ const x=LEIS[L]; janela().innerHTML='<header><div><b>'+(x?x.n:'Treino de Lei')+'</b><small>'+(x?x.em:'Escolha a lei.')+'</small></div>'+'<button type="button" data-a="sair" aria-label="Fechar" style="font-size:24px;text-align:center;width:48px">×</button>'+'</header>'+h; d.scrollTop=0; if(!d.open)d.showModal(); }
const chave=n=>LEIS[L].id+n;
function inicio(){ L=null; tela(LEIS.map((x,n)=>bt('L'+n,x.n)).join('')); }
function lista(){ const g=ler(); tela('<p>Um bloco novo por dia, mais os que voltarem para revisão.</p>'+LEIS[L].b.map((b,n)=>{const r=g[chave(n)];return bt('b'+n,(n+1)+'. '+b.t+'<br><small>'+(!r?'Novo':r.v<=hoje()?'Revisar hoje':'Volta em '+new Date(r.v).toLocaleDateString('pt-BR'))+'</small>')}).join('')+bt('ini','Outras leis')); }
function passo(){ const b=LEIS[L].b[i]; let h='<small>'+b.t+' · passo '+(p+1)+' de 5</small>';
 if(p==0)h+='<h2>Guarde estas 3 coisas</h2><ul>'+b.m.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
 if(p==1)h+='<h2>Chute antes de ler</h2><p>'+b.q+'</p>'+b.o.map((o,n)=>bt('q'+n,o)).join('');
 if(p==2)h+='<h2>Na lei</h2><p><b>'+b.s+'</b></p>'+lei(b,'');
 if(p==3)h+='<h2>Complete a lei</h2><p>Pense na palavra e toque na tarja para conferir.</p>'+lei(b,'x');
 if(p==4)h+='<h2>Caça ao erro</h2><p>“'+b.e+'”</p>'+bt('e1','Está certo')+bt('e0','Tem erro');
 if(p!=1&&p!=4)h+=bt('prox','Continuar','ir'); tela(h+'<div id="tlr"></div>'); }
function responde(acertou,msg){ d.querySelectorAll('[data-a^=q],[data-a^=e]').forEach(x=>x.disabled=true); if(!acertou)ok=false;
 d.querySelector('#tlr').innerHTML='<p><b>'+(acertou?'Acertou. ':'Não foi dessa vez. ')+'</b>'+msg+'</p>'+bt(p==4?'fim':'prox','Continuar','ir'); }
function clique(ev){ const m=ev.target.closest('mark.x'); if(m){m.classList.remove('x');return}
 const t=ev.target.closest('[data-a]'); if(!t)return; const a=t.dataset.a, b=L===null?null:LEIS[L].b[i];
 if(a=='sair')d.close();
 else if(a=='lista')lista();
 else if(a=='ini')inicio();
 else if(a[0]=='L'){L=+a.slice(1);lista()}
 else if(a=='prox'){p++;passo()}
 else if(a[0]=='b'){i=+a.slice(1);p=0;ok=true;passo()}
 else if(a[0]=='q')responde(+a.slice(1)==b.c,b.s);
 else if(a[0]=='e')responde(a=='e0',b.er);
 else if(a=='fim'){ const g=ler(), r=g[chave(i)]||{n:0}; const n=ok?r.n+1:0, dias=ok?[1,3,7,14][Math.min(n-1,3)]:1;
  g[chave(i)]={n:n,v:hoje()+dias*DIA}; try{localStorage.setItem(K,JSON.stringify(g))}catch(e){}
  tela('<h2>Bloco concluído</h2><p>Ele volta em '+dias+(dias>1?' dias.':' dia.')+'</p>'+bt('lista','Ver os blocos','ir')); } }
window.TreinoLei={abrir:inicio};
const antes=Screens.ferramentas.menu;
Screens.ferramentas.menu=function(){ const r=antes.apply(this,arguments); r.body+='<div class="fer-grade" style="margin-top:12px"><button type="button" class="fer" onclick="TreinoLei.abrir()"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5a2 2 0 012-2h12v15H7a2 2 0 00-2 2zM5 20a1 1 0 001 1h13M14 7.5c-.6-.9-3.5-.8-3.5.8 0 1.5 3.5 1.4 3.5 2.9s-2.9 1.8-3.6.8"/></svg><span>Treino de Lei</span></button></div>'; return r; };
})();
