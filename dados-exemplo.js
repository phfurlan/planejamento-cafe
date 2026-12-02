/* Listas padrão, bancos de exemplos e o cliente de exemplo. */
var DADOS = (function () {
  'use strict';
  var D = {};

  D.MESES = ['Set', 'Out', 'Nov', 'Dez', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago'];
  D.SPN = ['Sim', 'Parcialmente', 'Não'];
  D.PERFIS = ['A - Organizado (tem anotações e controles)', 'B - Anota um pouco', 'C - Faz tudo de cabeça'];
  D.ATIVIDADES = ['Adubação de solo', 'Adubação foliar', 'Tratamento fitossanitário', 'Roçada ecológica', 'Desbrota', 'Poda', 'Monitoramento de broca', 'Colheita', 'Outra'];
  D.PRIORIDADES = ['Crítica', 'Alta', 'Média', 'Baixa'];
  D.STATUS_ACAO = ['Não iniciado', 'Programado', 'Em andamento', 'Concluído'];
  D.STATUS_GARGALO = ['Adequado', 'Atenção', 'Crítico'];
  D.SIMB_GARGALO = { 'Adequado': '● Adequado', 'Atenção': '▲ Atenção', 'Crítico': '■ Crítico' };
  D.AVISO = 'Exemplo. Valide com o técnico do produtor ou da cooperativa.';

  D.MACRO = [
    ['Preparo e plantio de novas lavouras', 'Preparo de solo, sulcamento, adubação de plantio e plantio das mudas.'],
    ['Controle do mato', 'Roçadas nas entrelinhas e controle do mato.'],
    ['Adubação de solo', 'Parcelamento da adubação conforme a recomendação do técnico.'],
    ['Adubação foliar', 'Aplicações na pré e na pós-florada.'],
    ['Pragas e doenças', 'Monitoramento e controle de broca e ferrugem.'],
    ['Preparar infraestrutura (terreiro, secador, tulha, máquinas)', 'Limpeza dos terreiros e revisão de secadores, tulhas e máquinas.'],
    ['Colheita', 'Colheita por talhão, manual ou com máquina.'],
    ['Secagem', 'Operação nos terreiros, suspensos e secadores.'],
    ['Beneficiamento e armazenamento', 'Preparo dos lotes e guarda na tulha.'],
    ['Podas e esqueletamento', 'Intervenções depois da colheita para equilibrar as safras.']
  ];
  D.RECURSOS = ['Equipe de derriça', 'Terreiro de concreto', 'Terreiro suspenso', 'Secador', 'Tulha'];

  D.FASES = [
    { fase: '1. Repouso e pré-florada', meses: 'Ago a Set', objetivo: 'Recuperar as plantas depois da colheita e preparar as gemas das flores.', praticas: 'Análise de solo, calagem, gessagem, podas programadas e adubação foliar de pré-florada (boro e zinco).', cuidados: 'Manter a palha na linha e preservar as abelhas e outros polinizadores.', indicador: 'Podas concluídas até 15/09; 100% dos talhões com análise de solo.' },
    { fase: '2. Florada e chumbinho', meses: 'Set a Out', objetivo: 'Garantir o pegamento da flor e a sanidade inicial do fruto.', praticas: 'Adubação foliar de pós-florada (cálcio, boro e zinco) e monitoramento de bicho-mineiro e ácaros.', cuidados: 'Não aplicar inseticidas nocivos durante a abertura plena das flores.', indicador: 'Bom pegamento do chumbinho e pouca queda de frutos.' },
    { fase: '3. Expansão dos frutos', meses: 'Nov a Dez', objetivo: 'Crescimento rápido do fruto e formação dos ramos novos.', praticas: '1ª e 2ª parcelas da adubação de solo, desbrota das lavouras podadas e roçada ecológica.', cuidados: 'Roçada alternada nas entrelinhas, jogando o mato na linha.', indicador: 'Crescimento forte (mais de 4 pares de folhas novas).' },
    { fase: '4. Granação (enchimento)', meses: 'Jan a Mar', objetivo: 'Encher o grão, garantir o peso da peneira e proteger as folhas.', praticas: '3ª parcela da adubação de solo e controle preventivo de ferrugem, cercospora e broca.', cuidados: 'Monitorar os talhões no ponto de trânsito da broca (meta: menos de 2% de frutos furados).', indicador: 'Folhas no terço superior da planta e grão cheio, sem chochamento.' },
    { fase: '5. Maturação e pré-colheita', meses: 'Abr a Mai', objetivo: 'Maturação uniforme e infraestrutura pronta para a colheita.', praticas: 'Arruação, revisão das derriçadeiras e limpeza rigorosa de terreiros, secadores e tulhas.', cuidados: 'Treinar a equipe em colheita seletiva e higiene depois da colheita (boas práticas).', indicador: 'Terreiro, secador, tulha e máquinas revisados 15 dias antes da derriça.' },
    { fase: '6. Colheita e pós-colheita', meses: 'Mai a Ago', objetivo: 'Preservar a qualidade do grão e evitar fermentação.', praticas: 'Colheita por talhão, separação de verde, cereja e boia, secagem lenta até 11% de umidade.', cuidados: 'Identificar cada lote (ficha) e dar destino correto à água.', indicador: 'Pelo menos 85% de frutos maduros na colheita; nenhuma fermentação indesejada.' }
  ];

  D.KPIS = [
    { chave: 'prod', nome: 'Produtividade média da lavoura', como: 'Soma das sacas dividida pela soma dos hectares (média ponderada). Vem do parque cafeeiro.', unid: 'sc/ha', auto: 'prod' },
    { chave: 'amp', nome: 'Amplitude da bienalidade', como: '(maior safra - menor safra) ÷ maior safra, nos anos 1, 2 e 3 do parque.', unid: '% de variação', auto: 'amp' },
    { chave: 'rend', nome: 'Rendimento de roça', como: 'Litros colhidos ÷ sacas beneficiadas.', unid: 'litros/saca', auto: '' },
    { chave: 'pen', nome: '% de peneira 16 acima', como: 'Sacas de peneira 16 acima ÷ total beneficiado.', unid: '% da produção', auto: '' },
    { chave: 'poda', nome: 'Taxa de poda ou renovação', como: 'Área podada ou renovada ÷ área total.', unid: '% da área por ano', auto: '' },
    { chave: 'mad', nome: '% de frutos maduros na colheita', como: 'Frutos maduros ÷ total de frutos da amostra.', unid: '% dos frutos', auto: '' },
    { chave: 'exe', nome: 'Execução do plano de ação', como: 'Ações concluídas ÷ total de ações.', unid: '% concluído', auto: 'exe' }
  ];

  D.PERGUNTAS12 = [
    'A propriedade tem missão, visão e valores definidos e usados no dia a dia?',
    'Existem metas e indicadores acompanhados de tempos em tempos?',
    'Os processos e procedimentos da lavoura estão formalizados e padronizados?',
    'Há clareza sobre a responsabilidade de cada pessoa da equipe?',
    'A equipe está preparada e comprometida com os objetivos?',
    'O produtor tem visão de futuro e disposição para envolver a equipe no planejamento?',
    'O produtor já aplicou ou conhece ferramentas como a Matriz SWOT e a Análise PESTAL?',
    'As forças e oportunidades estão sendo bem aproveitadas e acompanhadas?',
    'As fraquezas e ameaças são tratadas com planos de ação específicos?',
    'A propriedade analisa tendências e inovações do setor (clima, tecnologia de colheita)?',
    'O produtor projeta metas realistas e acompanha o planejado contra o executado?',
    'Existe disposição para revisar e melhorar o planejamento continuamente?'
  ];
  // na = true: não aplicado, premissa do programa
  D.CHECKLIST17 = [
    ['Diagnóstico e alinhamento inicial com o produtor', 0], ['Levantamento das informações do documento de Pré-Dados', 0],
    ['Definição dos objetivos e expectativas da consultoria', 0], ['Análise da estrutura da propriedade e distribuição de funções', 0],
    ['Identificação de gargalos e oportunidades de melhoria nos processos', 0], ['Aplicação da ferramenta SWOT (forças, fraquezas, oportunidades e ameaças)', 0],
    ['Aplicação da ferramenta PESTAL (ambiente e tendências externas)', 0], ['Revisão ou construção da Missão, Visão e Valores', 0],
    ['Definição de objetivos estratégicos e metas SMART', 0], ['Análise do portfólio de produtos/serviços por meio da Matriz BCG', 1],
    ['Avaliação da competitividade do setor com as 5 Forças de Porter', 1], ['Estruturação do Plano de Ação (5W2H) com prazos, responsáveis e custos', 0],
    ['Implantação do sistema de monitoramento PDCA', 0], ['Aplicação da Análise 360° de Oportunidades de Negócio', 1],
    ['Revisão final do Planejamento Estratégico e das metas estabelecidas', 0], ['Orientações sobre o acompanhamento e a revisão periódica do planejamento', 0],
    ['Consolidação das recomendações e entrega do relatório final', 0]
  ];

  /* Bancos de exemplos (botão 💡). Texto simples ou {t, f} com a fonte. */
  var E = D.EXEMPLOS = {
    'cadastro.descricao': ['Sítio de 20 hectares de café, tocado pela família há 25 anos, com 5 talhões e 2 ajudantes fixos.', 'Pequena lavoura de café em área de montanha, com duas gerações trabalhando juntas e colheita feita por equipe contratada.'],
    'cadastro.desafios': ['Falta de gente na colheita, terreiro pequeno e lavoura velha precisando de poda.', 'Chuva na hora de secar o café e dificuldade de anotar o que se faz em cada talhão.'],
    'cadastro.metasAtuais': ['Chegar a 35 sacas por hectare e arrumar o terreiro.', 'Ainda não tenho metas escritas, só a ideia de colher mais e com mais cuidado.'],
    'cadastro.areasOrg': ['A colheita e a secagem, que a família já conhece bem.', 'A adubação, que segue a recomendação do técnico da cooperativa.'],
    'cadastro.areasAtencao': ['Anotação do que é feito em cada talhão e controle das despesas.', 'Planejamento da safra e preparo do terreiro antes da colheita.'],
    'cadastro.quemFazOQue': ['O pai cuida da lavoura, a esposa da secagem e o filho das máquinas e do trator.', 'Eu decido tudo e a equipe executa; falta dividir melhor as tarefas.'],
    'cadastro.motivo': ['Quero organizar a lavoura e saber por onde começar a melhorar.', 'Meu filho vai assumir a propriedade e queremos um plano escrito para os próximos anos.'],
    'cadastro.resultados': ['Um plano simples, com metas e ações que a família consiga cumprir.', 'Saber o que fazer em cada mês e em cada talhão.'],
    'cadastro.metasMeses': ['Fazer a análise de solo e a poda dos talhões velhos até setembro.', 'Preparar o terreiro e a tulha 15 dias antes da colheita.'],
    'cadastro.duvidas': ['Como organizar a colheita para não faltar espaço no terreiro?', 'Quanto da área devo podar por ano?'],
    'quem.missao': ['Produzir café de qualidade, com cuidado com a terra, para sustentar nossa família e preservar o ambiente.', 'Cuidar da lavoura com capricho, ano após ano, garantindo o futuro dos filhos e netos.', 'Plantar e colher café de forma limpa e organizada, valorizando quem trabalha na propriedade.'],
    'quem.visao': ['Ser referência na nossa região em café de montanha bem cuidado, com 38 sacas por hectare de média.', 'Ter uma lavoura renovada, organizada e sem safra muito baixa, passando bem para a próxima geração.'],
    'quem.foco': ['Melhorar a qualidade e a produtividade da lavoura.', 'Equilibrar a produção entre os anos e cuidar melhor da colheita e da secagem.', 'Renovar a lavoura velha sem perder a safra da propriedade.'],
    'quem.valores': ['Qualidade e capricho', 'Respeito à terra', 'Trabalho em família', 'Honestidade e transparência', 'Cuidado com a água e o solo', 'Compromisso com a equipe'],
    'swot.forcas': ['Altitude elevada e clima bom para café', 'Família unida e dedicada à lavoura', 'Solo bem corrigido e adubado', 'Colheita feita com cuidado', 'Boa relação com a cooperativa'],
    'swot.fraquezas': ['Terreiro pequeno para o pico da colheita', 'Lavouras antigas precisando de poda', 'Falta de anotação por talhão', 'Pouca gente para a colheita', 'Máquinas velhas'],
    'swot.oportunidades': [
      { t: 'Planejar a janela de colheita reduz o tempo parado de máquinas e terreiros', f: 'CNA, Campo Futuro, 2025' },
      { t: 'Solo sempre coberto, plantas de cobertura e matéria orgânica ajudam a lavoura a aguentar o clima', f: 'Notícias Agrícolas, jul/2026' },
      'Assistência técnica da cooperativa e do Sebrae'],
    'swot.ameacas': [
      { t: 'Seca com calor na florada e no começo do enchimento dos frutos reduz as floradas e deixa a maturação desigual', f: 'Notícias Agrícolas, jul/2026' },
      { t: 'El Niño pode trazer seca e atraso das chuvas; calor em fevereiro e março reduz tamanho e peso do grão', f: 'Estado de Minas, jul/2026' },
      { t: 'Chuva na colheita atrasa a secagem, e inverno úmido atrasa a colheita', f: 'Notícias Agrícolas, jul/2026' },
      { t: 'Revoada da broca-do-café e doenças com chuva exigem monitoramento', f: 'Revista Cultivar, nov/2026' },
      { t: 'Falta de mão de obra na colheita', f: 'CNA, Campo Futuro, 2025' }],
    'swot.estr.forcas': ['Usar a altitude e o clima para produzir lotes de mais qualidade e mais uniformes.', 'Aproveitar a união da família para dividir melhor as tarefas por talhão.'],
    'swot.estr.fraquezas': ['Programar a poda de cerca de 20% da área por ano e ampliar a área de secagem.', 'Colocar placa e caderno de campo em cada talhão para saber o que foi feito.'],
    'swot.estr.oportunidades': ['Escalonar a colheita por talhão e manter o solo coberto para guardar umidade.', 'Buscar apoio do técnico da cooperativa para o plano de cada talhão.'],
    'swot.estr.ameacas': ['Manter cobertura de solo para segurar umidade e usar derriçadeira portátil para ganhar tempo na colheita.', 'Ter plano B de secagem (meia-seca e secador) para os dias de chuva.'],
    'swot.perg.aproveitar': ['Planejar a colheita por talhão, do mais precoce ao mais tardio.', 'Manter o solo coberto para segurar a umidade.'],
    'swot.perg.corrigir': ['A falta de anotação por talhão e o terreiro pequeno.', 'As lavouras velhas, que precisam de poda programada.'],
    'swot.perg.planoB': ['Chuva na colheita: meia-seca no terreiro e terminar no secador.', 'Falta de gente: escalonar a colheita e usar derriçadeira portátil.'],
    'swot.prioridades': ['Fazer a análise de solo e a poda programada', 'Resolver o gargalo do terreiro e da secagem', 'Anotar tudo por talhão no caderno de campo', 'Monitorar a broca por amostragem', 'Treinar a equipe de colheita'],
    'swot.pestal.clima': ['Verões com veranico e invernos mais úmidos; atenção à florada e à secagem.', 'Risco de geada nos meses mais frios.'],
    'swot.pestal.maoDeObra': ['Falta de gente para a colheita; combinar equipe com antecedência.', 'Famílias da região saindo do campo; precisamos treinar e valorizar a equipe.'],
    'swot.pestal.regras': ['Cumprir as regras de segurança e registro de trabalhadores e a lei ambiental (APP e reserva).', 'Guardar o receituário e respeitar a carência dos produtos.'],
    'swot.pestal.tecnologia': ['Derriçadeira portátil e colhedoras para ganhar tempo na colheita.', 'Aplicativos simples de anotação e previsão do tempo.'],
    'smart.oque': ['Elevar a produtividade do talhão T01', 'Reduzir a infestação de broca nos talhões', 'Ampliar a área de secagem em terreiro suspenso'],
    'smart.medida': ['de 30 para 35 sacas por hectare', 'para menos de 2% de frutos furados', 'em 200 m²'],
    'smart.prazo': ['na safra 2027', 'até 30/03/2027', 'até a próxima colheita'],
    'smart.como': ['com adubação parcelada e controle de broca', 'com monitoramento por amostragem a cada 15 dias', 'construindo as bancadas com ajuda de marceneiro'],
    'smart.rel': ['Para chegar à média de 38 sacas por hectare até 2030.', 'Para evitar perda de peso e de qualidade do grão.'],
    'relatorio.q1': ['O produtor buscou a consultoria para organizar a lavoura e definir metas e ações para as próximas safras.']
  };

  D.BANCO_ACOES = [
    { o: 'Colocar placa em cada talhão', por: 'Saber o que tem em cada talhão e manter o histórico', onde: 'Todos os talhões', quem: 'Produtor', como: 'Fazer placas com nome, cultivar, área e ano de plantio.' },
    { o: 'Anotar as operações no caderno de campo', por: 'Ter o histórico de tudo que é feito em cada talhão', onde: 'Todos os talhões', quem: 'Produtor e equipe', como: 'Anotar data, talhão, atividade, produto, dose e responsável a cada operação.' },
    { o: 'Fazer análise de solo nos talhões', por: 'Adubar e corrigir o solo com base em dados', onde: 'Todos os talhões', quem: 'Produtor e técnico', como: 'Coletar amostras por talhão e levar ao laboratório. Interpretar com o técnico.' },
    { o: 'Programar poda ou esqueletamento por talhão', por: 'Equilibrar as safras e renovar a lavoura (cerca de 20% da área por ano)', onde: 'Talhões mais velhos', quem: 'Produtor e operador', como: 'Escolher os talhões do ano e fazer a poda depois da colheita.' },
    { o: 'Fazer a desbrota dos talhões podados', por: 'Conduzir bem os brotos e dar aeração à planta', onde: 'Talhões podados', quem: 'Equipe de campo', como: 'Deixar as hastes mais fortes e eliminar o excesso de brotos.' },
    { o: 'Monitorar broca e ferrugem por amostragem', por: 'Agir antes de o problema crescer (meta de broca abaixo de 2%)', onde: 'Todos os talhões', quem: 'Produtor e técnico', como: 'Amostrar plantas em cada talhão e anotar a porcentagem de frutos atacados.' },
    { o: 'Revisar terreiro, secador, tulha e máquinas', por: 'Chegar à colheita com tudo pronto', onde: 'Terreiro, secador, tulha e galpão', quem: 'Produtor e sucessor', como: 'Limpar, consertar e testar tudo até 15 dias antes da colheita.' },
    { o: 'Treinar a equipe em colheita seletiva e higiene', por: 'Colher frutos maduros e evitar contaminação do café', onde: 'Lavoura e terreiro', quem: 'Produtor e técnico', como: 'Reunião curta antes da colheita, com demonstração no talhão.' },
    { o: 'Escalonar o início da colheita pelos talhões mais precoces', por: 'Não deixar o café passar do ponto nem lotar o terreiro', onde: 'Talhões', quem: 'Produtor', como: 'Listar os talhões do mais precoce ao mais tardio e fixar a ordem de colheita.' },
    { o: 'Calcular a falta de área de secagem e decidir entre ampliar, meia-seca ou escalonar', por: 'Evitar café parado esperando secar', onde: 'Terreiro e secador', quem: 'Produtor e técnico', como: 'Comparar a capacidade do terreiro com o volume previsto do pico, na tela de planejamento da safra.' },
    { o: 'Fazer o aforamento (medir litros por planta) antes da colheita', por: 'Saber quanto vai colher e quanto espaço será preciso', onde: 'Talhões em produção', quem: 'Produtor e técnico', como: 'Colher algumas plantas representativas por talhão e medir os litros de cada uma.' },
    { o: 'Etiquetar cada lote do terreiro até a tulha', por: 'Não misturar talhões e saber a origem de cada lote', onde: 'Terreiro e tulha', quem: 'Sucessor ou esposa', como: 'Etiquetar cada lote com talhão, data de colheita e tipo de secagem.' }
  ];

  D.vazioTalhao = function () { return { id: '', cultivar: '', ano: '', area: '', entreLinha: '', entrePlanta: '', estande: '', prodAnt: '', a1: '', acao1: '', a2: '', acao2: '', a3: '', acao3: '' }; };
  D.vazioAfora = function () { return { talhao: '', plantas: '', litros: '', lPorSaca: '', epoca: '', proc: '', meta: '' }; };
  D.vazioGargalo = function (r) { return { recurso: r || '', capNum: '', demNum: '', unid: '', status: '', manual: false, acao: '' }; };
  D.vazioCaderno = function () { return { data: '', talhao: '', atividade: '', insumo: '', dosagem: '', equipe: '', carencia: '', obs: '', visto: '' }; };
  D.vazioCrono = function (n) { return { nome: n || '', resp: '', obs: '', m: [false, false, false, false, false, false, false, false, false, false, false, false] }; };
  D.vazioMeta = function () { return { oque: '', medida: '', prazo: '', como: '', rel: '' }; };
  D.vazioAcao = function () { return { o: '', por: '', onde: '', quem: '', quando: '', como: '', custo: '', prio: '', status: 'Não iniciado' }; };

  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };

  // Cliente em branco. semExemplos = true quando é para imprimir folha em branco.
  D.dadosVazios = function (semExemplos) {
    var d = {
      cadastro: { produtor: '', propriedade: '', doc: '', municipio: '', uf: '', tempo: '', ramo: 'Café', pessoas: '', telefone: '', email: '', perfil: '',
        descricao: '', desafios: '', planejamento: '', metasAtuais: '', areasOrg: '', areasAtencao: '', controles: '', quemFazOQue: '',
        motivo: '', resultados: '', metasMeses: '', duvidas: '', equipe: '' },
      quem: { missao: '', visao: '', visaoAno: '', valores: ['', '', '', ''], foco: '' },
      swot: { forcas: ['', '', ''], fraquezas: ['', '', ''], oportunidades: ['', '', ''], ameacas: ['', '', ''],
        estr: { forcas: '', fraquezas: '', oportunidades: '', ameacas: '' },
        perg: { aproveitar: '', corrigir: '', planoB: '' }, prioridades: ['', '', ''],
        pestal: { clima: '', maoDeObra: '', regras: '', tecnologia: '' } },
      parque: [D.vazioTalhao()],
      caderno: [],
      crono: D.MACRO.map(function (m) { var l = D.vazioCrono(m[0]); l.obs = m[1]; return l; }),
      safra: { afora: [], gargalos: D.RECURSOS.map(function (r) { return D.vazioGargalo(r); }) },
      agro: D.FASES.map(function (f) { return semExemplos ? { fase: f.fase, meses: f.meses, objetivo: '', praticas: '', cuidados: '', indicador: '' } : clone(f); }),
      smart: [D.vazioMeta(), D.vazioMeta(), D.vazioMeta()],
      kpi: D.KPIS.map(function (k) { return { chave: k.chave, atual: '', m1: '', m2: '', m3: '' }; }),
      plano: [],
      revisoes: [0, 1, 2, 3].map(function () { return { data: '', conferir: '', decidimos: '' }; }),
      relatorio: { agendamento: '', consultor: 'Paulo Henrique Furlan', dataAtend: '', razao: '', q1: '', diag: D.PERGUNTAS12.map(function () { return { r: '', obs: '' }; }),
        check: D.CHECKLIST17.map(function () { return { ok: false, obs: '' }; }), q4: '', local: '', dataRel: '' },
      visitou: {}
    };
    return d;
  };

  // Cliente de exemplo: Sítio Boa Vista, Família Silva
  D.clienteExemplo = function () {
    var d = D.dadosVazios(false);
    Object.assign(d.cadastro, {
      produtor: 'José Carlos Silva', propriedade: 'Sítio Boa Vista, Família Silva', doc: '000.000.000-00', municipio: 'Caconde', uf: 'SP', tempo: '25 anos',
      ramo: 'Café', pessoas: '6', telefone: '(19) 90000-0000', email: 'boavista@exemplo.com.br', perfil: D.PERFIS[1],
      descricao: 'Sítio de 20 hectares de café em área de montanha, a 1.100 m de altitude, tocado pela família há 25 anos, com 5 talhões.',
      desafios: 'Terreiro pequeno para o pico da colheita, lavouras antigas precisando de poda, falta de gente na colheita e falta de anotação por talhão.',
      planejamento: 'Parcialmente', metasAtuais: 'Chegar a 38 sacas por hectare até 2030 e arrumar o terreiro.',
      areasOrg: 'Colheita e adubação, que seguem a orientação do técnico.', areasAtencao: 'Anotação por talhão, preparo do terreiro e divisão das tarefas.',
      controles: 'Parcialmente', quemFazOQue: 'O Sr. José cuida da lavoura, a esposa da secagem, a Mariana das anotações e o filho das máquinas.',
      motivo: 'Organizar a lavoura e preparar a passagem da propriedade para a próxima geração.', resultados: 'Um plano simples, com metas e ações que a família consiga cumprir.',
      metasMeses: 'Fazer o aforamento até dezembro e construir o terreiro suspenso até março.', duvidas: 'Quanto da área devo podar por ano e como escalonar a colheita?', equipe: 'Parcialmente'
    });
    Object.assign(d.quem, {
      missao: 'Produzir café de qualidade, de forma sustentável, gerando valor para a nossa família e preservando o meio ambiente da região.',
      visao: 'Ser referência em Caconde em café de montanha bem cuidado, chegando a 38 sacas por hectare de média.', visaoAno: '2030',
      valores: ['Qualidade e capricho', 'Respeito à terra', 'Trabalho em família', 'Transparência e parceria com a cooperativa e a equipe'],
      foco: 'Melhorar a qualidade e a produtividade da lavoura e equilibrar as safras.'
    });
    d.swot.forcas = ['Altitude elevada (1.100 m) e clima bom para café', 'Solo equilibrado', 'Dedicação integral da família'];
    d.swot.fraquezas = ['Terreiro com tamanho limitado', 'Lavouras antigas precisando de poda', 'Falta de rastreio por talhão'];
    d.swot.oportunidades = ['Planejar a janela de colheita reduz o tempo parado de máquinas e terreiros', 'Solo sempre coberto e plantas de cobertura ajudam a lavoura a aguentar o clima', 'Assistência técnica da cooperativa e do Sebrae'];
    d.swot.ameacas = ['Seca com calor na florada reduz as floradas e deixa a maturação desigual', 'Chuva na colheita atrasa a secagem', 'Falta de mão de obra na colheita', 'Revoada da broca-do-café exige monitoramento'];
    d.swot.estr = {
      forcas: 'Usar a altitude e o clima para produzir lotes de mais qualidade e mais uniformes.',
      fraquezas: 'Programar poda de cerca de 20% da área por ano e ampliar o terreiro suspenso.',
      oportunidades: 'Escalonar a colheita por talhão e manter o solo coberto para guardar umidade.',
      ameacas: 'Manter cobertura de solo (guarda umidade) e usar derriçadeira portátil para ganhar tempo na colheita.'
    };
    d.swot.perg = { aproveitar: 'Planejar a colheita por talhão, do mais precoce ao mais tardio.', corrigir: 'A falta de anotação por talhão e o terreiro pequeno.', planoB: 'Chuva na colheita: meia-seca no terreiro e terminar no secador.' };
    d.swot.prioridades = ['Resolver o gargalo do terreiro e da secagem', 'Anotar tudo por talhão no caderno de campo', 'Programar a poda dos talhões velhos', 'Monitorar a broca por amostragem'];
    d.swot.pestal = { clima: 'Veranico na granação e inverno mais úmido na colheita; atenção à secagem.', maoDeObra: 'Falta de gente para a colheita; combinar a equipe com antecedência.', regras: 'Cumprir as regras de trabalho e ambientais (APP e reserva).', tecnologia: 'Derriçadeira portátil para ganhar tempo na colheita.' };

    var T = function (id, cult, ano, area, el, ep, est, pa, a1, c1, a2, c2, a3, c3) {
      return { id: id, cultivar: cult, ano: ano, area: area, entreLinha: el, entrePlanta: ep, estande: est, prodAnt: pa, a1: a1, acao1: c1, a2: a2, acao2: c2, a3: a3, acao3: c3 };
    };
    d.parque = [
      T('T01', 'Catuaí Vermelho 144', 2015, 6, 3.5, 0.7, 95, 30, 45, 'Colheita plena', 18, 'Safra baixa', 42, 'Safra alta'),
      T('T02', 'Mundo Novo', 2008, 4, 3.8, 0.8, 82, 38, 32, 'Depois da colheita: esqueletar', 0, 'Safra zero (poda)', 48, '1ª safra depois da poda'),
      T('T03', 'Arara', 2022, 5, 3.5, 0.6, 98, 12, 28, '1ª safra comercial', 38, '2ª safra (subindo)', 25, 'Safra baixa'),
      T('T04', 'Bourbon Amarelo', 2018, 3, 3.5, 0.7, 94, 35, 15, 'Foco na qualidade da colheita', 40, 'Safra alta', 0, 'Esqueletamento'),
      T('T05', 'Paraíso 2', 2025, 2, 3.5, 0.6, 100, 0, 0, 'Formação e desbrota', 15, '1ª safra', 35, '2ª safra')
    ];
    var C = function (data, t, at, ins, dos, eq, car, obs, vis) { return { data: data, talhao: t, atividade: at, insumo: ins, dosagem: dos, equipe: eq, carencia: car, obs: obs, visto: vis }; };
    d.caderno = [
      C('2026-10-15', 'T01', 'Adubação de solo', 'NPK 20-05-20', '450 kg/ha', 'Operador João + trator', '-', 'Solo úmido depois de chuva de 15 mm', 'Sr. José'),
      C('2026-10-18', 'T03', 'Tratamento fitossanitário', 'Fungicida + inseticida sistêmico', '1,5 L/ha', 'Equipe terceirizada (manual)', '30', 'Aplicação com vento calmo, foco em ferrugem e broca', 'Técnico Lucas'),
      C('2026-10-22', 'T02', 'Roçada ecológica', '-', '-', 'Operador Pedro + trinchadeira', '-', 'Mato cortado e mantido na linha de projeção', 'Sr. José'),
      C('2026-11-05', 'T04', 'Desbrota', '-', '-', 'Família (3 pessoas)', '-', 'Condução depois da poda, deixando 2 hastes por planta', 'Mariana Silva'),
      C('2026-11-12', 'T01', 'Monitoramento de broca', '-', 'Amostragem', 'Consultor Sebrae', '-', 'Infestação média de 0,8%. Abaixo do nível de controle', 'Paulo Furlan')
    ];
    var meses = [[0, 1, 2, 3], [0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 4], [0, 1, 5], [3, 4, 5], [7, 8], [8, 9, 10, 11], [8, 9, 10, 11], [9, 10, 11, 0], [10, 11]];
    var resp = ['Produtor e equipe', 'Equipe de campo', 'Operador + trator', 'Tratorista / costal', 'Técnico Lucas', 'Produtor e sucessor', 'Equipe e temporários', 'Esposa / Mariana', 'Família e cooperativa', 'Operador de trator'];
    d.crono.forEach(function (l, i) { meses[i].forEach(function (m) { l.m[m] = true; }); l.resp = resp[i]; });
    d.safra.afora = [
      { talhao: 'T01', plantas: '', litros: 5.5, lPorSaca: 480, epoca: 'Junho (meio)', proc: 'Natural no terreiro de concreto', meta: 'Bebida limpa, sem defeitos' },
      { talhao: 'T02', plantas: '', litros: 5.8, lPorSaca: 500, epoca: 'Maio (precoce)', proc: 'Natural no secador rotativo', meta: 'Lote padrão da propriedade' },
      { talhao: 'T03', plantas: '', litros: 3, lPorSaca: 460, epoca: 'Julho (tardio)', proc: 'Natural no terreiro suspenso', meta: 'Acima de 84 pontos na prova de xícara' },
      { talhao: 'T04', plantas: '', litros: 2, lPorSaca: 450, epoca: 'Maio/Junho', proc: 'Cereja descascado', meta: 'Bebida limpa e doce, acima de 86 pontos' }
    ];
    d.safra.gargalos = [
      { recurso: 'Equipe de derriça (8 pessoas, com derriçadeira)', capNum: 4800, demNum: 5500, unid: 'L/dia', status: 'Atenção', manual: false, acao: 'Escalonar o início da colheita pelos talhões T04 e T02, em maio' },
      { recurso: 'Terreiro de concreto (1.200 m²)', capNum: 48000, demNum: 75000, unid: 'L no pico de junho', status: 'Crítico', manual: false, acao: 'Meia-seca no terreiro (7 dias) e terminar no secador' },
      { recurso: 'Terreiro suspenso (150 m²)', capNum: 4500, demNum: 12000, unid: 'L por ciclo de 15 dias', status: 'Crítico', manual: false, acao: 'Ampliar com mais 200 m² de terreiro suspenso antes de abril' },
      { recurso: 'Secador rotativo', capNum: 30000, demNum: 25000, unid: 'L por ciclo', status: 'Adequado', manual: false, acao: 'Revisar o secador 15 dias antes da colheita' },
      { recurso: 'Tulha de descanso', capNum: 400, demNum: 594, unid: 'sacas', status: 'Adequado', manual: true, acao: 'Beneficiar os lotes logo depois do descanso' }
    ];
    d.smart = [
      { oque: 'Elevar a produtividade do talhão T01', medida: 'de 30 para 35 sacas por hectare', prazo: 'na safra 2027', como: 'com adubação parcelada e controle de broca', rel: 'Para chegar à média de 38 sacas por hectare até 2030.' },
      { oque: 'Reduzir a infestação de broca nos talhões', medida: 'para menos de 2% de frutos furados', prazo: 'até a safra 2027', como: 'com monitoramento por amostragem a cada 15 dias', rel: 'Para evitar perda de peso e de qualidade do grão.' },
      { oque: 'Ampliar a área de secagem em terreiro suspenso', medida: 'em 200 m²', prazo: 'até 30/03/2027', como: 'construindo as bancadas com ajuda de marceneiro', rel: 'Para tirar o gargalo da secagem no pico da safra.' },
      { oque: 'Colher com mais frutos maduros', medida: 'de 70% para 85% de frutos maduros', prazo: 'na colheita de 2027', como: 'com equipe treinada e colheita por talhão', rel: 'Para melhorar a qualidade e o rendimento do café.' }
    ];
    var K = { prod: ['', '30', '32', '38 sc/ha (média de 2 anos)'], amp: ['', '25', '20', 'abaixo de 20% (safras equilibradas)'], rend: ['530', '490', '470', 'abaixo de 460 L/saca'],
      pen: ['52', '62', '68', 'acima de 70%'], poda: ['0', '20', '15', '15% a 20% ao ano'], mad: ['70', '75', '80', '85%'], exe: ['', '80', '90', 'acima de 90%'] };
    d.kpi.forEach(function (k) { var v = K[k.chave]; k.atual = v[0]; k.m1 = v[1]; k.m2 = v[2]; k.m3 = v[3]; });
    var A = function (o, por, onde, quem, quando, como, custo, prio, st) { return { o: o, por: por, onde: onde, quem: quem, quando: quando, como: como, custo: custo, prio: prio, status: st }; };
    d.plano = [
      A('Colocar placa em cada um dos 5 talhões', 'Ter rastreio de campo e histórico técnico', 'Todos os talhões', 'Produtor (Sr. José)', '2026-11-30', 'Fazer placas com nome, cultivar, área e ano de plantio.', 300, 'Alta', 'Concluído'),
      A('Fazer o 1º aforamento da safra por amostragem', 'Saber o volume da colheita e o espaço de terreiro necessário', 'T01, T02, T03 e T04', 'Produtor e técnico', '2026-12-15', 'Colher 5 plantas representativas por talhão e medir os litros por planta. (' + D.AVISO + ')', 0, 'Alta', 'Em andamento'),
      A('Fazer a desbrota nos talhões podados', 'Conduzir bem os brotos e dar aeração à planta', 'T02 e T05', 'Equipe de campo', '2027-01-20', 'Escolher 2 hastes fortes por tronco e tirar o excesso. (' + D.AVISO + ')', 1200, 'Alta', 'Não iniciado'),
      A('Construir 200 m² de terreiro suspenso', 'Tirar o gargalo de secagem dos lotes de maior cuidado', 'Setor de pós-colheita', 'Produtor e marceneiro', '2027-03-30', 'Montar as bancadas com sombrite a 80 cm do chão, em local ventilado.', 18000, 'Crítica', 'Não iniciado'),
      A('Colocar ficha de identificação em cada lote', 'Separar os cafés por talhão, data de colheita e tipo de secagem', 'Terreiro e tulha', 'Sucessor e esposa', '2027-05-01', 'Etiquetar cada lote desde a chegada da roça até o ensaque.', 150, 'Média', 'Não iniciado'),
      A('Programar o esqueletamento depois da colheita', 'Começar a equilibrar as safras da propriedade', 'Talhão T02 (4 ha)', 'Operador de trator', '2027-08-25', 'Cortar os ramos a 30-40 cm logo depois da colheita. (' + D.AVISO + ')', 2500, 'Alta', 'Programado')
    ];
    d.revisoes = [
      { data: '2027-03-02', conferir: 'Aforamento feito? Desbrota concluída? Terreiro suspenso iniciado?', decidimos: '' },
      { data: '2027-06-01', conferir: 'Colheita escalonada? Gargalos da secagem? Broca abaixo de 2%?', decidimos: '' },
      { data: '2027-09-01', conferir: 'Resultado da safra e esqueletamento programado.', decidimos: '' },
      { data: '2027-12-01', conferir: 'Metas da safra cumpridas? Novo SWOT e novo plano.', decidimos: '' }
    ];
    var r = d.relatorio;
    r.agendamento = 'EXEMPLO-0001'; r.dataAtend = '2026-12-02'; r.razao = 'José Carlos Silva (produtor rural)';
    r.q1 = 'O produtor buscou a consultoria para organizar a lavoura e preparar a passagem da propriedade para a próxima geração. Espera sair com um plano simples, com metas e ações que a família consiga cumprir.';
    var resp12 = [['Parcialmente', 'Missão e visão foram escritas na consultoria.'], ['Parcialmente', 'Acompanha a produtividade por memória.'], ['Não', 'Sem anotação por talhão ainda.'], ['Parcialmente', 'A família divide as tarefas de modo informal.'], ['Parcialmente', 'Equipe de colheita sem treinamento formal.'], ['Sim', 'Quer envolver o filho e a esposa.'], ['Não', 'Primeira vez com SWOT.'], ['Parcialmente', 'Aproveita a altitude, mas sem plano.'], ['Não', 'Passou a ter plano com a consultoria.'], ['Parcialmente', 'Acompanha o clima e a broca.'], ['Parcialmente', 'Metas SMART definidas na consultoria.'], ['Sim', 'Aceitou revisões a cada 3 meses.']];
    r.diag = resp12.map(function (x) { return { r: x[0], obs: x[1] }; });
    D.CHECKLIST17.forEach(function (c, i) { if (!c[1]) r.check[i].ok = true; });
    r.q4 = 'O plano de ação e o planejamento estratégico foram validados com o produtor. Recomenda-se revisão a cada 3 meses, com SWOT, PDCA e 5W2H. O produtor foi orientado a considerar as consultorias seguintes de Gestão Financeira e ESG.';
    r.local = 'Caconde'; r.dataRel = '2026-12-02';
    d.visitou = { caderno: true, agro: true, produtor: true, relatorio: true };
    return d;
  };

  return D;
})();
if (typeof module !== 'undefined' && module.exports) module.exports = DADOS;
