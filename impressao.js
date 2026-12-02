/* Montagem das folhas impressas (A4). Cada etapa vira uma ou mais <section class="pg">. */
(function () {
  'use strict';
  var PC = window.PC, esc = PC.esc, DD = DADOS, num = Calc.num, MESES = DD.MESES, AVISO = DD.AVISO;
  var V = function (v) { return esc(v == null ? '' : Calc.numIn(v)).replace(/\n/g, '<br>'); };
  var fi = function (n) { return Calc.fmt(n, 0); }, f1 = function (n) { return Calc.fmt(n, 1); }, f2 = function (n) { return Calc.fmt(n, 2); };
  var lin = function (n) { var s = ''; for (var i = 0; i < n; i++) s += '<span class="linha"></span>'; return s; };
  function sec(titulo, corpo, o) {
    o = o || {};
    return '<section class="pg' + (o.land ? ' land' : '') + (o.cls ? ' ' + o.cls : '') + '">' + (titulo ? '<h1>' + titulo + '</h1>' : '') + corpo + '</section>';
  }
  function tb(heads, rows, o) {
    o = o || {};
    return '<table' + (o.cls ? ' class="' + o.cls + '"' : '') + '><thead><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c) { return typeof c === 'object' ? '<td class="' + c.c + '">' + c.h + '</td>' : '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>' +
      (o.foot ? '<tfoot><tr>' + o.foot + '</tr></tfoot>' : '') + '</table>';
  }
  function pad(rows, n, vazio) { var r = rows.slice(); while (r.length < n) r.push(vazio); return r; }
  function vazias(n, cols) { var r = []; for (var i = 0; i < n; i++) { var l = []; for (var j = 0; j < cols; j++) l.push('&nbsp;'); r.push(l); } return r; }
  function assin(a) { return '<div class="assin">' + a.map(function (x) { return '<div>' + x + '</div>'; }).join('') + '</div>'; }
  function campoI(rot, v, br, n) { return '<div class="campo-imp"><b>' + rot + '</b>' + (br ? lin(n || 2) : (V(v) || '&nbsp;')) + '</div>'; }
  function ul(arr, br, n) { if (br) return lin(n || 4); var a = (arr || []).filter(function (x) { return String(x || '').trim(); }); return a.length ? '<ul>' + a.map(function (x) { return '<li>' + V(x) + '</li>'; }).join('') + '</ul>' : '<p>&nbsp;</p>'; }
  var cel = function (v, br, h) { return br ? (h || '&nbsp;') : (V(v) || '&nbsp;'); };

  /* 1 */
  PC.IMP.cadastro = function (d, br) {
    var c = d.cadastro, ficha = function (a, tall) {
      return tb(['Item', 'Informação'], a.map(function (x) { return ['<b>' + x[0] + '</b>', br ? (tall ? '<br><br><br>' : '&nbsp;') : (V(x[1]) || '&nbsp;')]; }), { cls: br ? 'bl' : '' });
    };
    return sec('1. Cadastro e Pré-Dados',
      '<h2>Informações básicas</h2>' + ficha([['Nome do produtor', c.produtor], ['Nome da propriedade', c.propriedade], ['CPF ou CNPJ', c.doc], ['Município / UF', (c.municipio || '') + (c.uf ? ' / ' + c.uf : '')],
        ['Tempo de atividade', c.tempo], ['Ramo de atividade', c.ramo], ['Pessoas que trabalham', c.pessoas], ['Telefone / WhatsApp', c.telefone], ['E-mail', c.email], ['Perfil do produtor', c.perfil]]) +
      '<h2>Situação atual</h2>' + ficha([['Descrição da propriedade', c.descricao, 1], ['Principais desafios', c.desafios, 1], ['Planejamento estruturado (Sim, Parcialmente, Não)', c.planejamento], ['Metas atuais', c.metasAtuais, 1],
        ['Áreas mais organizadas', c.areasOrg, 1], ['Áreas que precisam de atenção', c.areasAtencao, 1], ['Controles básicos (Sim, Parcialmente, Não)', c.controles], ['Quem faz o quê', c.quemFazOQue, 1]], true) +
      '<h2>Expectativas</h2>' + ficha([['O que motivou a consultoria', c.motivo, 1], ['Resultados esperados', c.resultados, 1], ['Metas para os próximos meses', c.metasMeses, 1], ['Dúvidas', c.duvidas, 1], ['Equipe preparada (Sim, Parcialmente, Não)', c.equipe]], true));
  };
  /* 2 */
  PC.IMP.quem = function (d, br) {
    var q = d.quem;
    return sec('2. Quem somos', campoI('Nome da propriedade', d.cadastro.propriedade, br, 1) + campoI('Missão (por que a propriedade existe)', q.missao, br, 3) +
      campoI('Visão de futuro' + (q.visaoAno ? ' (' + esc(q.visaoAno) + ')' : ' (com ano: ______)'), q.visao, br, 3) +
      '<div class="campo-imp"><b>Valores (de 4 a 6)</b>' + (br ? lin(6) : '<ol>' + (q.valores || []).filter(Boolean).map(function (x) { return '<li>' + V(x) + '</li>'; }).join('') + '</ol>') + '</div>' +
      campoI('Foco da produção', q.foco, br, 2));
  };
  /* 3 */
  PC.IMP.swot = function (d, br) {
    var s = d.swot, h = '<div class="duas">';
    PC.QUADS.forEach(function (q) {
      h += '<div class="caixa"><h3>' + q[1] + ' <span class="nota">' + q[2] + '</span></h3>' + ul(s[q[0]], br, 5) + '<p><b>Estratégia cruzada:</b> ' + (br ? lin(3) : (V(s.estr[q[0]]) || '&nbsp;')) + '</p></div>';
    });
    h += '</div><p class="nota">' + AVISO + '</p>';
    h += '<h2>As 3 perguntas-chave</h2>' + tb(['Pergunta', 'Resposta'], [['Que oportunidade aproveitar agora?', cel(s.perg.aproveitar, br, '<br><br>')], ['Que fraqueza corrigir primeiro?', cel(s.perg.corrigir, br, '<br><br>')], ['Que ameaça precisa de plano B?', cel(s.perg.planoB, br, '<br><br>')]]);
    h += '<h2>Prioridades escolhidas (de 3 a 5)</h2>' + (br ? lin(5) : (cheios(s.prioridades) ? '<ol>' + s.prioridades.filter(Boolean).map(function (x) { return '<li>' + V(x) + '</li>'; }).join('') + '</ol>' : '<p>&nbsp;</p>'));
    var p = s.pestal;
    if (br || p.clima || p.maoDeObra || p.regras || p.tecnologia) h += '<h2>PESTAL (opcional)</h2>' + tb(['Fator', 'Anotações'], [['Clima', cel(p.clima, br, '<br>')], ['Mão de obra', cel(p.maoDeObra, br, '<br>')], ['Regras ambientais e trabalhistas', cel(p.regras, br, '<br>')], ['Tecnologia de colheita', cel(p.tecnologia, br, '<br>')]]);
    return sec('3. Análise SWOT (FOFA)', h);
  };
  function cheios(a) { return (a || []).filter(function (x) { return String(x || '').trim(); }).length; }
  /* 4 */
  PC.IMP.parque = function (d, br) {
    var p = d.parque, rows = br ? pad([], 8, null) : p;
    var A = rows.map(function (t) {
      if (!t) return vazias(1, 12)[0];
      var ref = Calc.refSP(t.prodAnt), tp = Calc.totalPlantas(t);
      return [V(t.id), V(t.cultivar), V(t.ano), { c: 'n', h: V(t.area) }, { c: 'n', h: V(t.entreLinha) }, { c: 'n', h: V(t.entrePlanta) }, { c: 'n', h: fi(Calc.pph(t)) }, { c: 'n', h: fi(Math.round(tp)) },
        { c: 'n', h: V(t.estande) }, { c: 'n', h: V(t.prodAnt) }, { c: 'n', h: f1(Calc.prod(t, 'prodAnt')) }, ref.t];
    });
    var B = rows.map(function (t) {
      if (!t) return vazias(1, 10)[0];
      return [V(t.id), { c: 'n', h: V(t.a1) }, { c: 'n', h: f1(Calc.prod(t, 'a1')) }, V(t.acao1), { c: 'n', h: V(t.a2) }, { c: 'n', h: f1(Calc.prod(t, 'a2')) }, V(t.acao2), { c: 'n', h: V(t.a3) }, { c: 'n', h: f1(Calc.prod(t, 'a3')) }, V(t.acao3)];
    });
    var n = function (h) { return '<td class="n">' + h + '</td>'; };
    var fA = br ? '' : '<td colspan="3">Total / média</td>' + n(f1(Calc.areaTotal(p))) + '<td></td><td></td><td></td>' + n(fi(Math.round(Calc.plantasTotais(p)))) + n(f1(Calc.estandeMedio(p))) + n(f2(Calc.prodMedia(p))) + n(f1(Calc.somaProd(p, 'prodAnt'))) + '<td></td>';
    var fB = br ? '' : '<td>Total (sacas)</td><td></td>' + n(f1(Calc.somaProd(p, 'a1'))) + '<td></td><td></td>' + n(f1(Calc.somaProd(p, 'a2'))) + '<td></td><td></td>' + n(f1(Calc.somaProd(p, 'a3'))) + '<td></td>';
    return sec('4. Parque cafeeiro',
      '<p class="nota">Referência: em São Paulo, a média fica entre 30 e 35 sacas por hectare. ▼ abaixo da média · ● na média · ▲ acima. Plantas por hectare = 10.000 ÷ (entre linha × entre planta).</p>' +
      '<h2>A. Os talhões</h2>' + tb(['ID', 'Cultivar', 'Plantio', 'Área (ha)', 'Entre linha (m)', 'Entre planta (m)', 'Plantas/ha', 'Total de plantas', 'Estande (%)', 'Produtiv. safra anterior (sc/ha)', 'Produção safra anterior (sacas)', 'Referência SP'], A, { foot: fA, cls: br ? 'bl' : '' }) +
      '<h2>B. Produção planejada para 3 anos</h2>' + tb(['Talhão', 'Ano 1 sc/ha', 'Ano 1 sacas', 'Ação ano 1', 'Ano 2 sc/ha', 'Ano 2 sacas', 'Ação ano 2', 'Ano 3 sc/ha', 'Ano 3 sacas', 'Ação ano 3'], B, { foot: fB, cls: br ? 'bl' : '' }) +
      (br ? '' : '<p><b>Produtividade média da propriedade (ponderada pela área): ' + f2(Calc.prodMedia(p)) + ' sc/ha.</b> Amplitude da bienalidade: ' + Calc.pct(Calc.amplitude(p)) + '.</p>'), { land: true });
  };
  /* 5 */
  PC.IMP.caderno = function (d, br, modo) {
    var rows = br ? [] : d.caderno, heads = ['Data', 'Talhão', 'Atividade', 'Insumo ou produto', 'Dosagem (por ha ou total)', 'Equipe', 'Carência (dias)', 'Observações técnicas e clima', 'Visto ou responsável'];
    var R = rows.map(function (r) { return [Calc.data(r.data), V(r.talhao), V(r.atividade), V(r.insumo), V(r.dosagem), V(r.equipe), V(r.carencia), V(r.obs), V(r.visto)]; });
    R = pad(R, br ? 30 : Math.max(15, R.length), vazias(1, 9)[0]);
    return sec('5. Caderno de campo: registro das operações', '<p class="nota">Anote a cada operação: data, talhão, produto, dose e quem fez. Atividades: adubação de solo, adubação foliar, tratamento fitossanitário, roçada ecológica, desbrota, poda, monitoramento de broca, colheita, outra.' + (br ? '' : ' ' + AVISO + ' (produtos e doses do exemplo)') + '</p>' +
      tb(heads, R, { cls: 'bl' }), { land: true });
  };
  /* 6 */
  PC.IMP.crono = function (d, br) {
    var rows = d.crono.map(function (l) { return [V(l.nome), V(l.resp), V(l.obs)].concat(l.m.map(function (m) { return { c: 'c', h: m ? '■' : '&nbsp;' }; })); });
    rows = pad(rows, rows.length + 3, vazias(1, 15)[0]);
    return sec('6. Cronograma anual (setembro a agosto)', tb(['Macroetapa', 'Responsável', 'Observação'].concat(MESES), rows, { cls: 'bl' }) + '<p class="nota">■ = mês em que a atividade acontece.</p>', { land: true });
  };
  /* 7 */
  PC.IMP.safra = function (d, br) {
    var p = d.parque, af = br ? [] : d.safra.afora;
    var A = af.map(function (a) { var r = Calc.afora(a, p); return [V(a.talhao), { c: 'n', h: fi(r.plantas) }, { c: 'n', h: V(a.litros) }, { c: 'n', h: V(a.lPorSaca) }, { c: 'n', h: fi(r.vol) }, { c: 'n', h: f1(r.sacas) }, V(a.epoca), V(a.proc), V(a.meta)]; });
    A = pad(A, br ? 6 : A.length + 1, vazias(1, 9)[0]);
    var tv = 0, ts = 0; af.forEach(function (a) { var r = Calc.afora(a, p); if (!isNaN(r.vol)) tv += r.vol; if (!isNaN(r.sacas)) ts += r.sacas; });
    var G = (br ? d.safra.gargalos : d.safra.gargalos).map(function (g) {
      var u = V(g.unid);
      return [V(g.recurso), { c: 'n', h: g.capNum === '' ? '&nbsp;' : fi(num(g.capNum)) + ' ' + u }, { c: 'n', h: g.demNum === '' ? '&nbsp;' : fi(num(g.demNum)) + ' ' + u }, g.status ? DD.SIMB_GARGALO[g.status] : '&nbsp;', V(g.acao)];
    });
    G = pad(G, br ? 8 : G.length, vazias(1, 5)[0]);
    return sec('7. Planejamento de safra',
      '<h2>A. Aforamento (estimativa da safra por talhão)</h2>' + tb(['Talhão', 'Plantas produtivas', 'Litros por planta', 'Litros por saca', 'Volume total (litros)', 'Previsão (sacas)', 'Época de maturação', 'Processamento previsto', 'Meta de qualidade'], A,
        { cls: 'bl', foot: br ? '' : '<td>Total</td><td></td><td></td><td></td><td class="n">' + fi(tv) + '</td><td class="n">' + f1(ts) + '</td><td></td><td></td><td></td>' }) +
      '<h2>B. Gargalos físicos</h2>' + tb(['Recurso', 'Capacidade atual', 'Demanda no pico', 'Status', 'Ação para ajustar'], G, { cls: 'bl' }) +
      '<p class="nota">Status: ● Adequado (demanda até a capacidade) · ▲ Atenção (até 20% acima) · ■ Crítico (mais de 20% acima).</p>', { land: true });
  };
  /* 8 */
  PC.IMP.agro = function (d, br) {
    var R = d.agro.map(function (f) { return ['<b>' + V(f.fase) + '</b><br>' + V(f.meses), V(f.objetivo) || '<br><br><br>', V(f.praticas) || '&nbsp;', V(f.cuidados) || '&nbsp;', V(f.indicador) || '&nbsp;']; });
    return sec('8. Plano agronômico por fase', (br ? '' : '<p class="nota"><b>' + AVISO + '</b></p>') + tb(['Fase e meses', 'Objetivo técnico', 'Práticas planejadas', 'Cuidados com qualidade e ambiente', 'Indicador de sucesso'], R, { cls: br ? 'bl' : '' }), { land: true });
  };
  /* 9 */
  PC.IMP.smart = function (d, br) {
    var m = br ? [{}, {}, {}, {}] : d.smart, h = '';
    m.forEach(function (x, i) {
      h += '<div class="caixa" style="margin-bottom:6px"><h3>Meta ' + (i + 1) + '</h3>' + tb(['Letra', 'Pergunta', 'Resposta'], [
        ['<b>S</b>', 'Específica: o que vamos fazer?', cel(x.oque, br, '<br>')], ['<b>M</b>', 'Mensurável: de quanto para quanto?', cel(x.medida, br, '<br>')], ['<b>A</b>', 'Atingível: como vamos conseguir?', cel(x.como, br, '<br>')],
        ['<b>R</b>', 'Relevante: por que importa?', cel(x.rel, br, '<br>')], ['<b>T</b>', 'Temporal: até quando?', cel(x.prazo, br)]]) +
        '<p><b>Meta em uma frase:</b> ' + (br ? lin(2) : (V(Calc.smartFrase(x)) || '&nbsp;')) + '</p></div>';
    });
    return sec('9. Metas SMART', h);
  };
  /* 10 */
  PC.IMP.kpi = function (d, br) {
    var p = d.parque, R = DD.KPIS.map(function (k, i) {
      var r = d.kpi[i], at = r.atual;
      if (!br && k.auto === 'prod') at = f2(Calc.prodMedia(p)) + ' sc/ha'; if (!br && k.auto === 'amp') at = Calc.pct(Calc.amplitude(p)); if (!br && k.auto === 'exe') at = Calc.pct(Calc.execucao(d.plano));
      return ['<b>' + (i + 1) + '. ' + k.nome + '</b>', k.como, k.unid, cel(at, br), cel(r.m1, br), cel(r.m2, br), cel(r.m3, br)];
    });
    return sec('10. Indicadores e metas', tb(['Indicador', 'Como se calcula', 'Unidade', 'Situação atual', 'Meta safra 1', 'Meta safra 2', 'Meta de 3 a 5 anos'], R, { cls: 'bl' }), { land: true });
  };
  /* 11 */
  function linhasPlano(plano, br, max) {
    var ord = Calc.ordenarPlano(plano).slice(0, max || 99);
    return ord.map(function (a, i) { return [{ c: 'c', h: String(i + 1) }, V(a.o), V(a.por), V(a.onde), V(a.quem), Calc.data(a.quando), V(a.como), { c: 'n', h: a.custo === '' ? '&nbsp;' : Calc.moeda(Calc.n0(a.custo)) }, V(a.prio), V(a.status)]; });
  }
  PC.IMP.plano = function (d, br) {
    var L = br ? [] : linhasPlano(d.plano, br);
    L = pad(L, br ? 8 : L.length, vazias(1, 10)[0]);
    var total = d.plano.reduce(function (s, a) { return s + Calc.n0(a.custo); }, 0);
    var rev = d.revisoes.map(function (r) { return [Calc.data(r.data) || '&nbsp;', V(r.conferir) || '<br>', V(r.decidimos) || '<br>']; });
    return sec('11. Plano de ação (5W2H) com PDCA',
      tb(['Nº', 'O que fazer', 'Por que', 'Onde', 'Quem', 'Quando', 'Como', 'Quanto custa', 'Prioridade', 'Status'], L, { cls: 'bl', foot: br ? '' : '<td colspan="7">Total estimado</td><td class="n">' + Calc.moeda(total) + '</td><td></td><td></td>' }) +
      '<p class="nota">De 4 a 10 ações é o ideal. Ordem: prioridade (Crítica, Alta, Média, Baixa) e depois data. PDCA: Planejar (SWOT e 5W2H) · Fazer (executar e anotar) · Conferir (revisão a cada 3 meses) · Agir (corrigir e ajustar).</p>' +
      '<h2 style="break-before:page">Revisões a cada 3 meses (PDCA)</h2>' + tb(['Data', 'O que conferir', 'O que decidimos'], rev, { cls: 'bl' }) + assin(['Assinatura do produtor', 'Assinatura do consultor']), { land: true });
  };
  /* 12 */
  PC.IMP.relatorio = function (d, br) {
    var r = d.relatorio, c = d.cadastro;
    var diag = DD.PERGUNTAS12.map(function (q, i) { var x = r.diag[i]; return [{ c: 'c', h: String(i + 1) }, q, br ? '&nbsp;' : (x.r || '&nbsp;'), cel(x.obs, br)]; });
    var chk = DD.CHECKLIST17.map(function (it, i) {
      var x = r.check[i];
      return [{ c: 'c', h: it[1] ? '☐' : (!br && x.ok ? '☑' : '☐') }, it[0] + (it[1] ? ' <b>(Não aplicado, premissa do programa)</b>' : ''), it[1] ? '&nbsp;' : cel(x.obs, br)];
    });
    var corpo =
      '<h2>1.1 Identificação da consultoria</h2>' + tb(['Item', 'Descrição'], [['Nome da consultoria', 'Alcance melhores resultados com Planejamento Estratégico (OS 189)'], ['Nº do agendamento', cel(r.agendamento, br)], ['Consultor(a)', cel(r.consultor, br)], ['Data do atendimento', br ? '&nbsp;' : (Calc.data(r.dataAtend) || '&nbsp;')]]) +
      '<h2>1.2 Identificação do cliente</h2>' + tb(['Item', 'Descrição'], [['Nome do(a) empresário(a)', cel(c.produtor, br)], ['Razão social', cel(r.razao, br)], ['Nome fantasia', cel(c.propriedade, br)], ['CNPJ / CPF', cel(c.doc, br)], ['Telefone', cel(c.telefone, br)], ['E-mail', cel(c.email, br)]]) +
      '<h2>Quadro 1: Apontamentos do cliente</h2><div class="caixa">' + (br ? lin(5) : (V(r.q1) || '&nbsp;')) + '</div>' +
      '<h2>Quadro 2: Diagnóstico do consultor</h2>' + tb(['#', 'Aspecto observado', 'Sim, Parcialmente ou Não', 'Observação'], diag, { cls: br ? 'bl' : '' }) +
      '<h2>Quadro 3: Resumo dos assuntos discutidos</h2>' + tb(['', 'Tema ou atividade', 'Conclusões'], chk, { cls: br ? 'bl' : '' }) +
      '<h2>Quadro 4: Encaminhamentos e recomendações</h2><div class="caixa">' + (br ? lin(5) : (V(r.q4) || '&nbsp;')) + '</div>' +
      '<p style="margin-top:14px">' + (br ? '____________________, ____ de ______________ de ________' : esc(r.local || '____________________') + ', ' + (r.dataRel ? Calc.data(r.dataRel) : '____ de ______________ de ________')) + '</p>' +
      assin(['Assinatura do consultor']) + '<p class="nota" style="margin-top:10px">Declaro ter recebido nesta data o Relatório Final, visando a aprimorar a gestão da propriedade, estando ciente do encerramento desta consultoria.</p>' +
      assin(['Nome legível do representante', 'Assinatura do representante']);
    return sec('12. Relatório final da consultoria (Sebrae-SP, OS 189)', corpo);
  };
  /* 13 */
  PC.IMP.produtor = function (d, br) {
    var c = d.cadastro, q = d.quem, p = d.parque, s = d.swot;
    var cab = '<p class="nota"><b>' + esc(c.propriedade || 'Propriedade') + '</b> · Produtor: ' + esc(c.produtor || '—') + (c.municipio ? ' · ' + esc(c.municipio) + (c.uf ? '/' + esc(c.uf) : '') : '') + '</p>';
    var abaixo = p.filter(function (t) { var v = num(t.prodAnt); return !isNaN(v) && v > 0 && v < 30; }).map(function (t) { return esc(t.id) + ' (' + V(t.prodAnt) + ' sc/ha)'; });
    var lav = tb(['Talhão', 'Cultivar', 'Área (ha)', 'Plantas', 'Colheita passada (sacas)'], p.map(function (t) { return [V(t.id), V(t.cultivar), { c: 'n', h: V(t.area) }, { c: 'n', h: fi(Math.round(Calc.totalPlantas(t))) }, { c: 'n', h: f1(Calc.prod(t, 'prodAnt')) }]; }),
      { foot: '<td colspan="2">Total</td><td class="n">' + f1(Calc.areaTotal(p)) + '</td><td class="n">' + fi(Math.round(Calc.plantasTotais(p))) + '</td><td class="n">' + f1(Calc.somaProd(p, 'prodAnt')) + '</td>' });
    var A = '<p>' + cab.replace('<p class="nota">', '').replace('</p>', '') + '</p>' +
      '<h2>1. Quem somos</h2>' + (q.missao ? '<p><b>Nossa missão:</b> ' + V(q.missao) + '</p>' : '') + (q.visao ? '<p><b>Nossa visão' + (q.visaoAno ? ' para ' + esc(q.visaoAno) : '') + ':</b> ' + V(q.visao) + '</p>' : '') +
      (cheios(q.valores) ? '<p><b>Nossos valores:</b> ' + q.valores.filter(Boolean).map(V).join(' · ') + '</p>' : '') + (q.foco ? '<p><b>Foco da produção:</b> ' + V(q.foco) + '</p>' : '') +
      '<h2>2. Nossa lavoura</h2>' + lav + '<p><b>Produtividade média: ' + f2(Calc.prodMedia(p)) + ' sacas por hectare.</b> Em São Paulo a média fica entre 30 e 35.' + (abaixo.length ? ' Talhões abaixo da referência: ' + abaixo.join(', ') + '.' : '') + '</p>' +
      '<h2>3. O que temos de bom e o que atrapalha</h2><div class="duas"><div class="caixa"><h3>Dentro da porteira: o que temos de bom</h3>' + ul(s.forcas) + '</div><div class="caixa"><h3>Dentro da porteira: o que atrapalha</h3>' + ul(s.fraquezas) + '</div>' +
      '<div class="caixa"><h3>Fora da porteira: o que pode ajudar</h3>' + ul(s.oportunidades) + '</div><div class="caixa"><h3>Fora da porteira: o que pode prejudicar</h3>' + ul(s.ameacas) + '</div></div>' +
      '';
    var M = '<h2>4. Metas da safra</h2>' + (d.smart.some(function (m) { return Calc.smartFrase(m); }) ? '<ol>' + d.smart.map(function (m) { return Calc.smartFrase(m); }).filter(Boolean).map(function (x) { return '<li>' + V(x) + '</li>'; }).join('') + '</ol>' : '<p>&nbsp;</p>') +
      '<p><b>Produção planejada para o ano 1: ' + fi(Calc.somaProd(p, 'a1')) + ' sacas</b> (' + f1(Calc.prodMedia(p, 'a1')) + ' sc/ha).</p>';
    var top = Calc.ordenarPlano(d.plano).slice(0, 10), total = top.reduce(function (s2, a) { return s2 + Calc.n0(a.custo); }, 0);
    var B = M + '<h2>5. Plano de ação (as ações mais importantes)</h2>' + tb(['Nº', 'O que fazer', 'Quem', 'Quando', 'Como', 'Quanto custa', 'Situação'],
      pad(top.map(function (a, i) { return [{ c: 'c', h: String(i + 1) }, V(a.o), V(a.quem), Calc.data(a.quando), V(a.como), { c: 'n', h: a.custo === '' ? '&nbsp;' : Calc.moeda(Calc.n0(a.custo)) }, V(a.status)]; }), 4, vazias(1, 7)[0]),
      { cls: 'bl', foot: '<td colspan="5">Total estimado</td><td class="n">' + Calc.moeda(total) + '</td><td></td>' }) + '<p class="nota">' + AVISO + ' (práticas citadas nas ações de exemplo)</p>';
    var cron = tb(['O que fazer na lavoura'].concat(MESES), d.crono.map(function (l) { return [V(l.nome)].concat(l.m.map(function (m) { return { c: 'c', h: m ? '■' : '&nbsp;' }; })); }));
    var rev = tb(['Quando', 'O que conferir', 'O que decidimos'], d.revisoes.map(function (r) { return [Calc.data(r.data) || '&nbsp;', V(r.conferir) || '<br>', V(r.decidimos) || '<br>']; }), { cls: 'bl' });
    var C = '<h2>6. O ano da lavoura</h2>' + cron + '<h2>7. Como vamos acompanhar</h2><p>A cada 3 meses a família senta e confere: <b>planejou, fez, conferiu e corrigiu</b>.</p>' + rev;
    var cad = tb(['Data', 'Talhão', 'Atividade', 'Produto', 'Dose', 'Equipe', 'Carência', 'Observações', 'Visto'], vazias(8, 9), { cls: 'bl' });
    var E = '<h2>8. Caderno de campo (anote aqui)</h2>' + tb(['Data', 'Talhão', 'Atividade', 'Produto', 'Dose', 'Equipe', 'Carência', 'Observações', 'Visto'], vazias(8, 9), { cls: 'bl' }) +
      '<h2>9. Nossos compromissos</h2><p>Nós nos comprometemos a cumprir as ações deste plano, anotar o que fazemos em cada talhão e rever o plano a cada 3 meses.</p>' + assin(['Produtor', 'Familiar ou sucessor', 'Consultor Paulo Henrique Furlan (Sebrae-SP)']);
    return sec('Plano de Ação do Produtor', A, { cls: 'grande' }) + sec('', B, { land: true, cls: 'grande' }) + sec('', C, { land: true, cls: 'grande' }) + sec('', E, { land: true, cls: 'grande' });
  };

  /* capa e montagem */
  function capaHTML(c, br) {
    var cad = br ? {} : c.d.cadastro, hoje = new Date().toLocaleDateString('pt-BR');
    return '<section class="pg capa"><p class="grande-txt">Sebrae-SP · Consultoria OS 189</p><h1>Planejamento Estratégico da Propriedade Cafeeira</h1><p class="grande-txt">Alcance melhores resultados com Planejamento Estratégico</p><br><br>' +
      '<p class="grande-txt"><b>Propriedade:</b> ' + (br ? '______________________________' : esc(cad.propriedade || '—')) + '</p><p class="grande-txt"><b>Produtor:</b> ' + (br ? '______________________________' : esc(cad.produtor || '—')) + '</p>' +
      '<p class="grande-txt"><b>Município:</b> ' + (br ? '______________________' : esc((cad.municipio || '—') + (cad.uf ? '/' + cad.uf : ''))) + '</p><p class="grande-txt"><b>Data:</b> ' + (br ? '____/____/________' : hoje) + '</p><br><br>' +
      '<p class="grande-txt">Consultor: <b>Paulo Henrique Furlan</b> (Sebrae-SP)</p></section>';
  }
  function cssStr(s) { return String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' '); }
  PC.montarImpressao = function (idxs, modo, capa) {
    var c = PC.cli(), br = modo === 'branco', d = br ? DD.dadosVazios(true) : c.d, h = '';
    if (capa) h += capaHTML(c, br);
    idxs.forEach(function (i) { h += PC.IMP[PC.ETAPAS[i].id](d, br, modo); });
    if (c.exemplo && !br) h += '<div class="marca-exemplo">EXEMPLO</div>';
    document.getElementById('impressao').innerHTML = h;
    var cad = c.d.cadastro, hoje = new Date().toLocaleDateString('pt-BR');
    var cab = br ? 'Propriedade: ____________________   Produtor: ____________________   Data: ____/____/________' : 'Propriedade: ' + (cad.propriedade || '—') + '  ·  Produtor: ' + (cad.produtor || '—') + '  ·  ' + hoje;
    var st = document.getElementById('pgstyle');
    if (!st) { st = document.createElement('style'); st.id = 'pgstyle'; document.head.appendChild(st); }
    st.textContent = '@page { @top-center { content: "' + cssStr(cab) + '"; font: 9pt Arial, sans-serif; color: #333; } @bottom-center { content: "Sebrae-SP · Planejamento Estratégico · página " counter(page) " de " counter(pages); font: 9pt Arial, sans-serif; color: #333; } }';
  };
  PC.imprimir = function (idxs, modo, capa) {
    PC.montarImpressao(idxs, modo, capa);
    setTimeout(function () { window.print(); }, 120);
  };
  window.addEventListener('afterprint', function () { if (!document.body.classList.contains('previa-impr')) document.getElementById('impressao').innerHTML = ''; });
})();
