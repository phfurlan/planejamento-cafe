/* Telas, salvamento, clientes e backup. A impressão está em impressao.js */
(function () {
  'use strict';
  var PC = window.PC = { IMP: {} };
  var DD = DADOS, num = Calc.num;
  var MESES = DD.MESES, SPN = DD.SPN, PERFIS = DD.PERFIS, EXEMPLOS = DD.EXEMPLOS, AVISO = DD.AVISO;
  var LS = 'planejamento-cafe.v1';
  var S = { clientes: {}, ordem: [], apagados: [] };
  var atual = null, etapa = 0, filtroCad = '', semSalvar = false, precisaLogin = false, semNuvem = false, tPush = null, sincronizando = false, carregando = false;

  /* ---------- utilidades ---------- */
  var esc = PC.esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  function getP(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? undefined : a[k]; }, o); }
  function setP(o, p, v) {
    var ks = p.split('.'), a = o;
    for (var i = 0; i < ks.length - 1; i++) { if (a[ks[i]] == null) a[ks[i]] = /^\d+$/.test(ks[i + 1]) ? [] : {}; a = a[ks[i]]; }
    a[ks[ks.length - 1]] = v;
  }
  PC.getP = getP;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fi = function (n) { return Calc.fmt(n, 0); }, f1 = function (n) { return Calc.fmt(n, 1); }, f2 = function (n) { return Calc.fmt(n, 2); };
  function novoId() { return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function cliAtual() { return atual ? S.clientes[atual] : null; }
  function D() { var c = cliAtual(); return c ? c.d : null; }
  PC.cli = cliAtual; PC.D = D;
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- armazenamento ---------- */
  function normalizar(c) { // completa campos que faltam em dados antigos
    var base = DD.dadosVazios(false);
    Object.keys(base).forEach(function (k) { if (c.d[k] === undefined) c.d[k] = base[k]; });
    ['cadastro', 'quem', 'swot', 'relatorio'].forEach(function (k) {
      Object.keys(base[k]).forEach(function (kk) { if (c.d[k][kk] === undefined) c.d[k][kk] = base[k][kk]; });
    });
    return c;
  }
  function carregar() {
    try {
      var t = localStorage.getItem(LS);
      if (t) { var o = JSON.parse(t); if (o && o.clientes) { S = o; S.apagados = S.apagados || []; S.ordem = (S.ordem || Object.keys(S.clientes)).filter(function (id) { return S.clientes[id]; }); Object.keys(S.clientes).forEach(function (id) { normalizar(S.clientes[id]); }); } }
    } catch (e) { /* começa vazio */ }
  }
  var tSalvar = null, tFlash = null;
  function flash(txt, erro) {
    var el = $('#salvo'); el.textContent = txt; el.style.background = erro ? '#9b1c1c' : '';
    el.classList.add('vis'); clearTimeout(tFlash); tFlash = setTimeout(function () { el.classList.remove('vis'); }, erro ? 4000 : 1400);
  }
  function salvar(imediato) {
    if (semSalvar) return;
    clearTimeout(tSalvar);
    var f = function () {
      try { var c = cliAtual(); if (c) { c.atualizado = Date.now(); if (nv()) c.sujo = true; } localStorage.setItem(LS, JSON.stringify(S)); flash(nv() ? 'Salvo no aparelho ✓' : 'Salvo ✓'); agendaPush(); }
      catch (e) { flash('Não foi possível salvar neste navegador. Faça o backup!', true); }
    };
    if (imediato) f(); else tSalvar = setTimeout(f, 350);
  }

  /* ---------- nuvem (Supabase) ---------- */
  function nv() { return !!(PC.nuvem && PC.nuvem.ativa() && PC.nuvem.logado() && !semNuvem); }
  function gravaLocal() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { /* já avisado */ } }
  function limpo(c) { var o = Object.assign({}, c); delete o.sujo; return o; }
  function agendaPush(atraso) { if (!nv()) return; clearTimeout(tPush); tPush = setTimeout(enviarPendentes, atraso || 1500); }
  function ehProdutor() { return !!(nv() && PC.nuvem.produtor()); }
  function oculta(i) { return ehProdutor() && ETAPAS[i].id === 'relatorio'; } // o relatório é do consultor
  function visiveis() { return ETAPAS.map(function (e, i) { return i; }).filter(function (i) { return !oculta(i); }); }
  function enviarPendentes() {
    if (!nv()) return Promise.resolve();
    var p = Promise.resolve();
    if (ehProdutor()) S.apagados = [];
    S.apagados.slice().forEach(function (id) { p = p.then(function () { return PC.nuvem.remover(id); }).then(function () { S.apagados = S.apagados.filter(function (x) { return x !== id; }); }); });
    Object.keys(S.clientes).filter(function (id) { return S.clientes[id].sujo; }).forEach(function (id) {
      p = p.then(function () { var c = S.clientes[id], ts = c.atualizado; return PC.nuvem[ehProdutor() ? 'atualizar' : 'enviar'](limpo(c)).then(function () { if (c.atualizado === ts) c.sujo = false; }); });
    });
    return p.then(function () { gravaLocal(); flash('Salvo na nuvem ☁ ✓'); }).catch(function (e) { flash('Salvo no aparelho. Sem conexão com a nuvem agora; envio depois. (' + e.message + ')', true); agendaPush(30000); });
  }
  function sincronizar() {
    if (!nv() || sincronizando) return Promise.resolve();
    sincronizando = true;
    return PC.nuvem.listar().then(function (remotos) {
      if (ehProdutor()) { receberProdutor(remotos); return enviarPendentes(); }
      var rem = {};
      remotos.forEach(function (r) {
        var rc = r.dados; if (!rc || !rc.id) return; rem[rc.id] = 1;
        if (S.apagados.indexOf(rc.id) >= 0) return;
        var l = S.clientes[rc.id];
        if (!l) { S.clientes[rc.id] = normalizar(rc); S.ordem.push(rc.id); }
        else if (rc.atualizado > l.atualizado && !l.sujo && rc.id !== atual) S.clientes[rc.id] = normalizar(rc);
        else if (l.atualizado > rc.atualizado) l.sujo = true;
      });
      Object.keys(S.clientes).forEach(function (id) { if (!rem[id]) S.clientes[id].sujo = true; });
      return enviarPendentes();
    }).catch(function (e) { flash('Não consegui falar com a nuvem: ' + e.message, true); })
      .then(function () { sincronizando = false; carregando = false; gravaLocal(); if ((!atual || ehProdutor()) && !precisaLogin) render(true); });
  }
  // No aparelho do produtor fica só o que o banco liberou para ele.
  function receberProdutor(remotos) {
    var novo = { clientes: {}, ordem: [], apagados: [] };
    remotos.forEach(function (r) {
      var rc = r.dados; if (!rc || !rc.id) return;
      var l = S.clientes[rc.id];
      novo.clientes[rc.id] = (l && l.sujo && l.atualizado > rc.atualizado) ? l : normalizar(rc); novo.ordem.push(rc.id);
    });
    S = novo; if (!S.clientes[atual]) atual = null;
  }
  function marcaSujo(c) { if (nv()) c.sujo = true; }

  /* ---------- clientes ---------- */
  function criarCliente(exemplo) {
    var c = { id: novoId(), exemplo: !!exemplo, criado: Date.now(), atualizado: Date.now(), d: exemplo ? DD.clienteExemplo() : DD.dadosVazios(false) };
    marcaSujo(c); S.clientes[c.id] = c; S.ordem.unshift(c.id); salvar(true); return c;
  }
  function nomeCli(c) { return c.d.cadastro.propriedade || 'Produtor sem nome'; }

  /* ---------- progresso ---------- */
  function cheios(a) { return (a || []).filter(function (x) { return String(x || '').trim(); }).length; }
  var ETAPAS = PC.ETAPAS = [
    { id: 'cadastro', nome: 'Cadastro e Pré-Dados', tela: telaCadastro, feito: function (d) { return !!(d.cadastro.produtor && d.cadastro.propriedade && d.cadastro.municipio); } },
    { id: 'quem', nome: 'Quem somos', tela: telaQuem, feito: function (d) { return !!(d.quem.missao && d.quem.visao && cheios(d.quem.valores) >= 4); } },
    { id: 'swot', nome: 'Análise SWOT (FOFA)', tela: telaSwot, feito: function (d) { return ['forcas', 'fraquezas', 'oportunidades', 'ameacas'].every(function (q) { return cheios(d.swot[q]) >= 3; }); } },
    { id: 'parque', nome: 'Parque cafeeiro', land: true, tela: telaParque, feito: function (d) { return d.parque.some(function (t) { return t.id && !isNaN(num(t.area)) && !isNaN(Calc.pph(t)); }); } },
    { id: 'caderno', nome: 'Caderno de campo', land: true, tela: telaCaderno, feito: function (d) { return !!d.visitou.caderno; } },
    { id: 'crono', nome: 'Cronograma anual', land: true, tela: telaCrono, feito: function (d) { return d.crono.some(function (l) { return l.m.some(Boolean); }); } },
    { id: 'safra', nome: 'Planejamento de safra', land: true, tela: telaSafra, feito: function (d) { return d.safra.afora.some(function (a) { return !isNaN(num(a.litros)); }) && d.safra.gargalos.some(function (g) { return g.status; }); } },
    { id: 'agro', nome: 'Plano agronômico por fase', land: true, tela: telaAgro, feito: function (d) { return !!d.visitou.agro; } },
    { id: 'smart', nome: 'Metas SMART', tela: telaSmart, feito: function (d) { return d.smart.filter(function (m) { return m.oque && m.medida; }).length >= 3; } },
    { id: 'kpi', nome: 'Indicadores', land: true, tela: telaKpi, feito: function (d) { return d.kpi.some(function (k) { return k.m1; }); } },
    { id: 'plano', nome: 'Plano de ação 5W2H', land: true, tela: telaPlano, feito: function (d) { return d.plano.length >= 4; } },
    { id: 'relatorio', nome: 'Relatório final do Sebrae', tela: telaRelatorio, feito: function (d) { return !!(d.relatorio.q1 && d.relatorio.diag.some(function (x) { return x.r; })); } },
    { id: 'produtor', nome: 'Plano de Ação do Produtor', tela: telaProdutor, feito: function (d) { return !!d.visitou.produtor; } }
  ];

  /* ---------- peças de tela ---------- */
  function cartao(t, corpo, ajuda) { return '<section class="cartao"><h2 style="margin-top:0">' + t + '</h2>' + (ajuda ? '<p class="ajuda">' + ajuda + '</p>' : '') + corpo + '</section>'; }
  function grade(a) { return '<div class="grade">' + a.join('') + '</div>'; }
  function txtEx(x) { return typeof x === 'string' ? x : x.t; }
  function campo(p, rot, ajuda, o) {
    o = o || {}; var v = getP(D(), p); if (v == null) v = '';
    var ex = o.ex === undefined ? p : o.ex, banco = EXEMPLOS[ex];
    var ph = o.ph !== undefined ? o.ph : (banco ? 'Ex.: ' + txtEx(banco[0]) : '');
    var id = 'f_' + p.replace(/\./g, '_'), a = 'id="' + id + '" data-p="' + p + '"', ctrl;
    if (o.tipo === 'area') ctrl = '<textarea ' + a + ' rows="' + (o.rows || 3) + '" placeholder="' + esc(ph) + '">' + esc(v) + '</textarea>';
    else if (o.tipo === 'sel') ctrl = '<select ' + a + '><option value="">Escolha…</option>' + o.op.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>';
    else ctrl = '<input type="' + (o.tipo || 'text') + '" ' + a + ' value="' + esc(Calc.numIn(v)) + '" placeholder="' + esc(ph) + '"' + (o.im ? ' inputmode="' + o.im + '"' : '') + '>';
    var bt = (banco && o.tipo !== 'sel') ? '<button type="button" class="b-ex" data-acao="ex" data-p="' + p + '" data-ex="' + ex + '" data-modo="set">💡 Ver exemplo</button>' : '';
    return '<div class="campo"><label for="' + id + '">' + rot + '</label>' + (ajuda ? '<div class="ajuda">' + ajuda + '</div>' : '') + ctrl + bt + '</div>';
  }
  function listaItens(p, rot, ajuda, o) {
    o = o || {}; var arr = getP(D(), p) || [], max = o.max || 5, ex = o.ex || p, banco = EXEMPLOS[ex] || [];
    var h = '<div class="campo"><div class="rot">' + rot + '</div>' + (ajuda ? '<div class="ajuda">' + ajuda + '</div>' : '');
    arr.forEach(function (t, i) {
      var ph = banco.length ? 'Ex.: ' + txtEx(banco[i % banco.length]) : '';
      h += '<div class="item-lista"><input type="text" data-p="' + p + '.' + i + '" value="' + esc(t) + '" placeholder="' + esc(ph) + '" aria-label="' + esc(rot) + ' ' + (i + 1) + '"></div>';
    });
    if (arr.length < max) h += '<button type="button" class="b-add b-pequeno" data-acao="addItem" data-p="' + p + '" data-max="' + max + '">+ Mais um item</button>';
    if (banco.length) h += '<button type="button" class="b-ex" data-acao="ex" data-p="' + p + '" data-ex="' + ex + '" data-modo="add" data-max="' + max + '">💡 Ver exemplos</button>';
    return h + '</div>';
  }
  function cel(path, i, c, r) {
    var p = path + '.' + i + '.' + c.k, v = r[c.k], a = 'data-p="' + p + '" aria-label="' + esc(c.t) + ' linha ' + (i + 1) + '"';
    if (c.tipo === 'calc') return '<td class="calc"><span data-calc="' + c.calc + '" data-i="' + i + '"></span></td>';
    if (c.tipo === 'mes') { var on = r.m[c.m]; return '<td class="mes' + (on ? ' on' : '') + '" role="button" tabindex="0" aria-pressed="' + !!on + '" aria-label="' + esc(r.nome || 'linha') + ' em ' + c.t + '" data-acao="mes" data-i="' + i + '" data-m="' + c.m + '">' + (on ? '■' : '') + '</td>'; }
    if (c.tipo === 'sel') {
      var op = c.op === 'talhoes' ? D().parque.map(function (t) { return t.id; }).filter(Boolean) : c.op;
      if (v && op.indexOf(v) < 0) op = op.concat(v);
      var man = c.manual ? ' data-manual="' + path + '.' + i + '.manual"' : '';
      return '<td><select ' + a + man + '><option value=""></option>' + op.map(function (x) { return '<option value="' + esc(x) + '"' + (x === v ? ' selected' : '') + '>' + esc(c.lab ? c.lab[x] : x) + '</option>'; }).join('') + '</select></td>';
    }
    var ph = c.ph ? ' placeholder="' + esc(c.ph) + '"' : '';
    if (c.tipo === 'area') return '<td><textarea ' + a + ' rows="' + (c.rows || 2) + '"' + ph + '>' + esc(v) + '</textarea></td>';
    if (c.tipo === 'data') return '<td><input type="date" ' + a + ' value="' + esc(v) + '"></td>';
    var pc = c.phcalc ? ' data-phcalc="' + c.phcalc + '" data-i="' + i + '"' : '';
    return '<td><input type="text" ' + a + ' value="' + esc(Calc.numIn(v)) + '"' + ph + pc + (c.tipo === 'num' ? ' inputmode="decimal"' : '') + '></td>';
  }
  function tabela(path, cols, o) {
    o = o || {}; var rows = getP(D(), path) || [];
    var head = cols.map(function (c) { return '<th' + (c.tipo === 'mes' ? ' class="mes"' : '') + '>' + c.t + '</th>'; }).join('') + (o.fixa ? '' : '<th></th>');
    var body = rows.map(function (r, i) {
      return '<tr>' + cols.map(function (c) { return cel(path, i, c, r); }).join('') + (o.fixa ? '' : '<td><button type="button" class="b-pequeno b-perigo" data-acao="remLinha" data-p="' + path + '" data-i="' + i + '" aria-label="Remover linha ' + (i + 1) + '">Remover</button></td>') + '</tr>';
    }).join('');
    return '<div class="rolagem"><table class="ed"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody>' + (o.foot ? '<tfoot><tr>' + o.foot + '</tr></tfoot>' : '') + '</table></div>' +
      (o.fixa ? '' : '<button type="button" class="b-add" data-acao="addLinha" data-p="' + path + '" data-modelo="' + o.modelo + '">+ Adicionar linha</button>');
  }
  var cc = function (k) { return '<td><span data-calc="' + k + '"></span></td>'; };

  /* ---------- etapa 1: cadastro ---------- */
  function telaCadastro() {
    var C = function (p, r, a, o) { return campo('cadastro.' + p, r, a, o); };
    return cartao('Dados do produtor e da propriedade', grade([
      C('produtor', 'Nome do produtor', 'Nome completo de quem toca a lavoura.', { ph: 'José Carlos Silva' }),
      C('propriedade', 'Nome da propriedade', 'Como a propriedade é conhecida.', { ph: 'Sítio Boa Vista' }),
      C('doc', 'CPF ou CNPJ', 'Do produtor ou da propriedade.', { ph: '000.000.000-00' }),
      C('municipio', 'Município', 'Onde fica a lavoura.', { ph: 'Caconde' }),
      C('uf', 'UF', 'Sigla do estado.', { ph: 'SP' }),
      C('tempo', 'Tempo de atividade', 'Há quanto tempo planta café.', { ph: '25 anos' }),
      C('ramo', 'Ramo de atividade', 'Já vem como café.', { ph: 'Café' }),
      C('pessoas', 'Quantas pessoas trabalham', 'Conte a família e os ajudantes fixos.', { ph: '6', im: 'numeric' }),
      C('telefone', 'Telefone / WhatsApp', 'Com o DDD.', { ph: '(19) 90000-0000', tipo: 'tel' }),
      C('email', 'E-mail', 'Se não tiver, deixe em branco.', { ph: 'nome@email.com', tipo: 'email' }),
      C('perfil', 'Perfil do produtor', 'Como o produtor controla a lavoura hoje.', { tipo: 'sel', op: PERFIS })
    ])) + cartao('Situação atual da propriedade', grade([
      C('descricao', 'Como o senhor descreveria a propriedade hoje?', 'Conte em poucas palavras como está a lavoura.', { tipo: 'area' }),
      C('desafios', 'Principais desafios', 'O que mais atrapalha o trabalho.', { tipo: 'area' }),
      C('planejamento', 'Já tem planejamento estruturado?', 'Escolha uma opção.', { tipo: 'sel', op: SPN }),
      C('metasAtuais', 'Metas atuais', 'O que já quer alcançar, mesmo que não esteja escrito.', { tipo: 'area' }),
      C('areasOrg', 'Áreas mais organizadas', 'O que já funciona bem.', { tipo: 'area' }),
      C('areasAtencao', 'Áreas que precisam de atenção', 'O que está mais bagunçado.', { tipo: 'area' }),
      C('controles', 'Tem controles básicos?', 'Anotações de talhão, safra e despesas.', { tipo: 'sel', op: SPN }),
      C('quemFazOQue', 'Quem faz o quê', 'Divisão do trabalho entre família e equipe.', { tipo: 'area' })
    ])) + cartao('Expectativas com a consultoria', grade([
      C('motivo', 'O que motivou a consultoria?', 'Por que resolveu fazer agora.', { tipo: 'area' }),
      C('resultados', 'Resultados esperados', 'O que quer levar daqui.', { tipo: 'area' }),
      C('metasMeses', 'Metas para os próximos meses', 'O que precisa sair do papel logo.', { tipo: 'area' }),
      C('duvidas', 'Dúvidas', 'O que quer perguntar ao consultor.', { tipo: 'area' }),
      C('equipe', 'A equipe está preparada?', 'Escolha uma opção.', { tipo: 'sel', op: SPN })
    ]));
  }

  /* ---------- etapa 2: quem somos ---------- */
  function telaQuem() {
    return cartao('Identidade da propriedade',
      '<div class="pergunta">Pergunta para conversar: <b>Por que o senhor planta café, além do lucro?</b></div>' +
      campo('quem.missao', 'Missão: por que a propriedade existe', 'Qual o compromisso de todos os dias.', { tipo: 'area' }) +
      '<div class="pergunta">Pergunta para conversar: <b>Como o senhor quer ver a propriedade em 2030?</b></div>' +
      grade([campo('quem.visao', 'Visão: onde queremos chegar', 'Ambiciosa, mas possível de alcançar.', { tipo: 'area' }), campo('quem.visaoAno', 'Ano da visão', 'Até que ano.', { ph: '2030', im: 'numeric' })]) +
      '<div class="pergunta">Pergunta para conversar: <b>O que o senhor não abre mão no trabalho?</b></div>' +
      listaItens('quem.valores', 'Valores (de 4 a 6)', 'Os princípios que não se negociam.', { max: 6 }) +
      campo('quem.foco', 'Foco da produção', 'Onde a propriedade quer colocar mais atenção.', { tipo: 'area', rows: 2 }));
  }

  /* ---------- etapa 3: SWOT ---------- */
  var QUADS = [['forcas', 'Forças (+)', 'dentro da porteira: o que temos de bom', 'q-forcas'], ['fraquezas', 'Fraquezas (−)', 'dentro da porteira: o que atrapalha', 'q-fraquezas'],
    ['oportunidades', 'Oportunidades (+)', 'fora da porteira: o que pode ajudar', 'q-oportunidades'], ['ameacas', 'Ameaças (−)', 'fora da porteira: o que pode prejudicar', 'q-ameacas']];
  PC.QUADS = QUADS;
  function telaSwot() {
    var h = '<p class="ajuda">Escreva de 3 a 5 itens em cada quadro. As sugestões de fora da porteira vêm de notícias de 2026, com a fonte ao lado.</p><div class="quad">';
    QUADS.forEach(function (q) {
      h += '<section class="cartao ' + q[3] + '"><h3>' + q[1] + ' <small>' + q[2] + '</small></h3>' +
        listaItens('swot.' + q[0], 'Itens', '', { max: 5 }) +
        campo('swot.estr.' + q[0], 'Estratégia cruzada (vai para o plano de ação)', 'O que fazer com isso.', { tipo: 'area', rows: 2 }) + '</section>';
    });
    h += '</div><div class="aviso-agro">' + AVISO + ' (vale para as práticas citadas nas estratégias)</div>';
    h += cartao('As 3 perguntas-chave', grade([
      campo('swot.perg.aproveitar', 'Que oportunidade aproveitar agora?', 'Escolha a mais fácil e mais útil.', { tipo: 'area', rows: 2 }),
      campo('swot.perg.corrigir', 'Que fraqueza corrigir primeiro?', 'A que mais atrapalha.', { tipo: 'area', rows: 2 }),
      campo('swot.perg.planoB', 'Que ameaça precisa de plano B?', 'O que pode dar errado e como se proteger.', { tipo: 'area', rows: 2 })
    ])) + cartao('Prioridades (de 3 a 5)', listaItens('swot.prioridades', 'Prioridades escolhidas', 'O que vai entrar primeiro no plano de ação.', { max: 5 }));
    var p = D().swot.pestal, aberto = (p.clima || p.maoDeObra || p.regras || p.tecnologia) ? ' open' : '';
    h += '<details class="cartao"' + aberto + '><summary style="font-weight:700;cursor:pointer;min-height:48px;display:flex;align-items:center">PESTAL (opcional): o ambiente de fora</summary>' + grade([
      campo('swot.pestal.clima', 'Clima', 'Chuva, seca, geada, calor.', { tipo: 'area', rows: 2 }),
      campo('swot.pestal.maoDeObra', 'Mão de obra', 'Gente para a colheita e para o dia a dia.', { tipo: 'area', rows: 2 }),
      campo('swot.pestal.regras', 'Regras ambientais e trabalhistas', 'O que a lei pede.', { tipo: 'area', rows: 2 }),
      campo('swot.pestal.tecnologia', 'Tecnologia de colheita', 'Máquinas e ferramentas novas.', { tipo: 'area', rows: 2 })
    ]) + '</details>';
    return h;
  }

  /* ---------- etapa 4: parque cafeeiro ---------- */
  function telaParque() {
    var A = [{ k: 'id', t: 'ID do talhão', ph: 'T01' }, { k: 'cultivar', t: 'Cultivar', ph: 'Catuaí 144' }, { k: 'ano', t: 'Ano de plantio', tipo: 'num', ph: '2015' }, { k: 'area', t: 'Área (ha)', tipo: 'num', ph: '6' },
      { k: 'entreLinha', t: 'Entre linha (m)', tipo: 'num', ph: '3,5' }, { k: 'entrePlanta', t: 'Entre planta (m)', tipo: 'num', ph: '0,7' }, { t: 'Plantas por hectare', tipo: 'calc', calc: 'pph' },
      { t: 'Total de plantas', tipo: 'calc', calc: 'tpl' }, { k: 'estande', t: 'Estande (% de plantas vivas)', tipo: 'num', ph: '95' }, { k: 'prodAnt', t: 'Produtividade safra anterior (sc/ha)', tipo: 'num', ph: '30' },
      { t: 'Produção safra anterior (sacas)', tipo: 'calc', calc: 'sAnt' }, { t: 'Referência de SP', tipo: 'calc', calc: 'ref' }];
    var footA = '<td colspan="3">Total / média</td>' + cc('tArea') + '<td></td><td></td><td></td>' + cc('tPl') + cc('tEst') + cc('tProdMed') + cc('tSAnt') + '<td></td><td></td>';
    var B = [{ t: 'Talhão', tipo: 'calc', calc: 'idt' }, { k: 'a1', t: 'Ano 1: produtividade (sc/ha)', tipo: 'num' }, { t: 'Ano 1: produção (sacas)', tipo: 'calc', calc: 's1' }, { k: 'acao1', t: 'Ação no ano 1', ph: 'Colheita plena' },
      { k: 'a2', t: 'Ano 2: produtividade (sc/ha)', tipo: 'num' }, { t: 'Ano 2: produção (sacas)', tipo: 'calc', calc: 's2' }, { k: 'acao2', t: 'Ação no ano 2', ph: 'Safra baixa' },
      { k: 'a3', t: 'Ano 3: produtividade (sc/ha)', tipo: 'num' }, { t: 'Ano 3: produção (sacas)', tipo: 'calc', calc: 's3' }, { k: 'acao3', t: 'Ação no ano 3', ph: 'Safra alta' }];
    var footB = '<td>Total (sacas)</td><td></td>' + cc('tS1') + '<td></td><td></td>' + cc('tS2') + '<td></td><td></td>' + cc('tS3') + '<td></td>';
    return '<div class="resumo">Referência: em São Paulo, a média fica entre 30 e 35 sacas por hectare. Média do Brasil na safra 2026: 34,6 sc/ha (Conab, 3º levantamento, set/2026).</div>' +
      cartao('A. Os talhões', tabela('parque', A, { modelo: 'talhao', foot: footA }), 'Um talhão por linha. Role a tabela para o lado para ver todas as colunas. Os campos em negrito são calculados sozinhos.') +
      cartao('B. Quanto planejamos colher nos próximos 3 anos', tabela('parque', B, { fixa: true, foot: footB }), 'Os talhões vêm da tabela de cima. Pense na safra alta e na baixa de cada talhão.') +
      '<div class="resumo" data-calc="resumoParque"></div>';
  }

  /* ---------- etapa 5: caderno de campo ---------- */
  function telaCaderno() {
    var d = D(), cols = [{ k: 'data', t: 'Data', tipo: 'data' }, { k: 'talhao', t: 'Talhão', tipo: 'sel', op: 'talhoes' }, { k: 'atividade', t: 'Atividade', tipo: 'sel', op: DD.ATIVIDADES },
      { k: 'insumo', t: 'Insumo ou produto', ph: 'NPK 20-05-20' }, { k: 'dosagem', t: 'Dosagem', ph: '450 kg/ha' }, { k: 'equipe', t: 'Equipe', ph: 'João + trator' }, { k: 'carencia', t: 'Carência (dias)', tipo: 'num' },
      { k: 'obs', t: 'Observações e clima', tipo: 'area' }, { k: 'visto', t: 'Visto ou responsável' }];
    var rows = d.caderno, h = '<table class="ed" style="min-width:1100px"><thead><tr>' + cols.map(function (c) { return '<th>' + c.t + '</th>'; }).join('') + '<th></th></tr></thead><tbody>';
    rows.forEach(function (r, i) {
      if (filtroCad && r.talhao !== filtroCad) return;
      h += '<tr>' + cols.map(function (c) { return cel('caderno', i, c, r); }).join('') + '<td><button type="button" class="b-pequeno b-perigo" data-acao="remLinha" data-p="caderno" data-i="' + i + '">Remover</button></td></tr>';
    });
    h += '</tbody></table>';
    var opt = '<option value="">Todos os talhões</option>' + d.parque.map(function (t) { return t.id; }).filter(Boolean).map(function (id) { return '<option' + (id === filtroCad ? ' selected' : '') + '>' + esc(id) + '</option>'; }).join('');
    return '<div class="cartao"><p><b>O caderno de campo é uma entrega para o produtor.</b> Não precisa ser preenchido na visita: imprima em branco (30 linhas) e deixe com ele. Se quiser, preencha aqui as primeiras anotações.</p>' +
      '<div class="barra-imp"><button type="button" class="b-princ" data-acao="impCaderno" data-modo="branco">🖨 Imprimir em branco (30 linhas)</button><button type="button" data-acao="impCaderno" data-modo="preenchido">🖨 Imprimir preenchido</button></div></div>' +
      '<div class="campo" style="max-width:360px"><label for="filtro">Filtrar por talhão</label><select id="filtro" data-filtro="1">' + opt + '</select></div>' +
      '<div class="rolagem">' + h + '</div><button type="button" class="b-add" data-acao="addLinha" data-p="caderno" data-modelo="caderno">+ Adicionar linha</button>' +
      '<div class="aviso-agro">' + AVISO + ' (produtos e doses do caderno de exemplo)</div>';
  }

  /* ---------- etapa 6: cronograma ---------- */
  function telaCrono() {
    var cols = [{ k: 'nome', t: 'Macroetapa', ph: 'Colheita' }, { k: 'resp', t: 'Responsável', ph: 'Equipe' }, { k: 'obs', t: 'Observação' }];
    MESES.forEach(function (m, i) { cols.push({ tipo: 'mes', t: m, m: i }); });
    return cartao('O ano da lavoura, de setembro a agosto', tabela('crono', cols, { modelo: 'crono' }), 'Toque no mês para ligar ou desligar a marca ■. Você pode mudar o nome das linhas e criar outras.');
  }

  /* ---------- etapa 7: planejamento de safra ---------- */
  function telaSafra() {
    var A = [{ k: 'talhao', t: 'Talhão', tipo: 'sel', op: 'talhoes' }, { k: 'plantas', t: 'Plantas produtivas (do parque)', tipo: 'num', phcalc: 'afPl' }, { k: 'litros', t: 'Litros por planta (amostra)', tipo: 'num', ph: '5,5' },
      { k: 'lPorSaca', t: 'Litros por saca', tipo: 'num', ph: '480' }, { t: 'Volume total (litros)', tipo: 'calc', calc: 'afVol' }, { t: 'Previsão (sacas)', tipo: 'calc', calc: 'afSac' },
      { k: 'epoca', t: 'Época de maturação', ph: 'Junho (meio)' }, { k: 'proc', t: 'Processamento previsto', ph: 'Natural no terreiro' }, { k: 'meta', t: 'Meta de qualidade (texto livre)', ph: 'Bebida limpa, sem defeitos' }];
    var footA = '<td>Total</td><td></td><td></td><td></td>' + cc('tAfVol') + cc('tAfSac') + '<td></td><td></td><td></td><td></td>';
    var G = [{ k: 'recurso', t: 'Recurso', ph: 'Terreiro de concreto (1.200 m²)', tipo: 'area' }, { k: 'capNum', t: 'Capacidade atual (número)', tipo: 'num', ph: '48000' }, { k: 'demNum', t: 'Demanda no pico (número)', tipo: 'num', ph: '75000' },
      { k: 'unid', t: 'Unidade', ph: 'L no pico de junho' }, { k: 'status', t: 'Status (sugerido sozinho)', tipo: 'sel', op: DD.STATUS_GARGALO, lab: DD.SIMB_GARGALO, manual: true }, { k: 'acao', t: 'Ação para ajustar', tipo: 'area' }];
    return cartao('A. Aforamento: quanto vamos colher em cada talhão', tabela('safra.afora', A, { modelo: 'afora', foot: footA }),
      'Aforamento é a estimativa da safra: colhe-se algumas plantas, mede-se os litros de cada uma e multiplica-se pelas plantas do talhão.') +
      cartao('B. Gargalos físicos: o espaço e a gente dão conta do pico?', tabela('safra.gargalos', G, { modelo: 'gargalo' }),
        'Se a demanda for até a capacidade: Adequado. Até 20% acima: Atenção. Mais que isso: Crítico. O status aparece sozinho quando os dois números estão preenchidos, mas o produtor pode trocar.');
  }

  /* ---------- etapa 8: plano agronômico ---------- */
  function telaAgro() {
    var C = [{ k: 'fase', t: 'Fase', tipo: 'area', rows: 2 }, { k: 'meses', t: 'Meses' }, { k: 'objetivo', t: 'Objetivo técnico', tipo: 'area', rows: 4 }, { k: 'praticas', t: 'Práticas planejadas', tipo: 'area', rows: 5 },
      { k: 'cuidados', t: 'Cuidados com qualidade e ambiente', tipo: 'area', rows: 4 }, { k: 'indicador', t: 'Indicador de sucesso', tipo: 'area', rows: 4 }];
    return '<div class="aviso-agro">' + AVISO + '</div>' + cartao('As 6 fases da lavoura', tabela('agro', C, { fixa: true }), 'Vêm preenchidas como exemplo. Ajuste junto com o técnico do produtor.');
  }

  /* ---------- etapa 9: metas SMART ---------- */
  function telaSmart() {
    var d = D(), h = '<p class="ajuda">Monte de 3 a 5 metas. Responda as 5 perguntas e o site junta tudo numa frase.</p>';
    d.smart.forEach(function (m, i) {
      var P = 'smart.' + i + '.';
      h += '<section class="cartao"><h3 style="margin-top:0">Meta ' + (i + 1) + '</h3>' + grade([
        campo(P + 'oque', 'S, Específica: o que vamos fazer?', 'Diga a ação ou o resultado.', { tipo: 'area', rows: 2, ex: 'smart.oque' }),
        campo(P + 'medida', 'M, Mensurável: de quanto para quanto?', 'Um número que dê para conferir.', { tipo: 'area', rows: 2, ex: 'smart.medida' }),
        campo(P + 'como', 'A, Atingível: como vamos conseguir?', 'Com o que a propriedade já tem.', { tipo: 'area', rows: 2, ex: 'smart.como' }),
        campo(P + 'rel', 'R, Relevante: por que isso importa?', 'Ligação com a visão da propriedade.', { tipo: 'area', rows: 2, ex: 'smart.rel' }),
        campo(P + 'prazo', 'T, Temporal: até quando?', 'Safra, mês ou data.', { ex: 'smart.prazo' })
      ]) + '<div class="frase" data-calc="smartFrase" data-i="' + i + '" aria-live="polite"></div><p><button type="button" class="b-pequeno b-perigo" data-acao="remLinha" data-p="smart" data-i="' + i + '">Remover esta meta</button></p></section>';
    });
    if (d.smart.length < 5) h += '<button type="button" class="b-add" data-acao="addLinha" data-p="smart" data-modelo="meta">+ Adicionar meta</button>';
    return h;
  }

  /* ---------- etapa 10: indicadores ---------- */
  function telaKpi() {
    var d = D(), h = '<div class="rolagem"><table class="ed"><thead><tr><th>Indicador</th><th>Como se calcula</th><th>Unidade</th><th>Situação atual</th><th>Meta da safra 1</th><th>Meta da safra 2</th><th>Meta de 3 a 5 anos</th></tr></thead><tbody>';
    DD.KPIS.forEach(function (k, i) {
      var r = d.kpi[i], P = 'kpi.' + i + '.';
      h += '<tr><td><b>' + (i + 1) + '. ' + k.nome + '</b></td><td class="dica">' + k.como + '</td><td>' + k.unid + '</td><td>' +
        (k.auto ? '<span class="calc" data-calc="kpiAtual" data-i="' + i + '"></span><div class="dica">calculado</div>' : '<input type="text" data-p="' + P + 'atual" value="' + esc(r.atual) + '" aria-label="Situação atual de ' + esc(k.nome) + '" inputmode="decimal">') + '</td>' +
        ['m1', 'm2', 'm3'].map(function (m) { return '<td><input type="text" data-p="' + P + m + '" value="' + esc(r[m]) + '" aria-label="' + m + ' de ' + esc(k.nome) + '"></td>'; }).join('') + '</tr>';
    });
    return cartao('Painel de indicadores e metas', h + '</tbody></table></div>', 'Escreva só o número ou uma frase curta. A produtividade, a amplitude e a execução do plano se calculam sozinhas.');
  }

  /* ---------- etapa 11: plano 5W2H ---------- */
  function telaPlano() {
    var C = [{ t: 'Nº', tipo: 'calc', calc: 'planoNum' }, { k: 'o', t: 'O que fazer', tipo: 'area', ph: 'Construir terreiro suspenso' }, { k: 'por', t: 'Por que', tipo: 'area' }, { k: 'onde', t: 'Onde', ph: 'Terreiro' }, { k: 'quem', t: 'Quem', ph: 'Produtor' },
      { k: 'quando', t: 'Quando', tipo: 'data' }, { k: 'como', t: 'Como', tipo: 'area', rows: 3 }, { k: 'custo', t: 'Quanto custa (R$)', tipo: 'num', ph: '1500' },
      { k: 'prio', t: 'Prioridade', tipo: 'sel', op: DD.PRIORIDADES }, { k: 'status', t: 'Status', tipo: 'sel', op: DD.STATUS_ACAO }];
    var R = [{ k: 'data', t: 'Data da revisão', tipo: 'data' }, { k: 'conferir', t: 'O que conferir', tipo: 'area' }, { k: 'decidimos', t: 'O que decidimos', tipo: 'area' }];
    return '<div class="cartao"><p class="ajuda">De 4 a 10 ações é o ideal. Ações demais não saem do papel.</p>' +
      '<div class="barra-imp"><button type="button" class="b-princ" data-acao="sugestoes">💡 Adicionar sugestão</button><button type="button" data-acao="ordenar">Ordenar por prioridade e data</button></div>' +
      tabela('plano', C, { modelo: 'acao', foot: '<td colspan="7">Total estimado</td><td><span data-calc="custoTotal"></span></td><td></td><td></td><td></td>' }) +
      '<div class="resumo" data-calc="resumoPlano"></div></div>' +
      cartao('Como acompanhar: PDCA', '<p><b>P</b> Planejar: SWOT e plano 5W2H. <b>D</b> Fazer: executar e anotar no caderno de campo. <b>C</b> Conferir: revisar a cada 3 meses. <b>A</b> Agir: corrigir o que não deu certo e ajustar o plano.</p>' +
        tabela('revisoes', R, { fixa: true }), 'Quatro revisões, uma a cada 3 meses.');
  }

  /* ---------- etapa 12: relatório ---------- */
  function telaRelatorio() {
    var d = D(), r = d.relatorio, c = d.cadastro;
    var diag = '<div class="rolagem"><table class="ed"><thead><tr><th>#</th><th>Pergunta</th><th>Resposta</th><th>Observação</th></tr></thead><tbody>' +
      DD.PERGUNTAS12.map(function (q, i) {
        return '<tr><td>' + (i + 1) + '</td><td>' + q + '</td><td><select data-p="relatorio.diag.' + i + '.r" aria-label="Resposta da pergunta ' + (i + 1) + '"><option value=""></option>' +
          SPN.map(function (x) { return '<option' + (x === r.diag[i].r ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></td><td><input type="text" data-p="relatorio.diag.' + i + '.obs" value="' + esc(r.diag[i].obs) + '" aria-label="Observação da pergunta ' + (i + 1) + '"></td></tr>';
      }).join('') + '</tbody></table></div>';
    var chk = DD.CHECKLIST17.map(function (it, i) {
      var P = 'relatorio.check.' + i + '.';
      if (it[1]) return '<div class="chk" style="opacity:.8"><input type="checkbox" disabled aria-label="' + esc(it[0]) + '"> <span>' + it[0] + ' <b>(Não aplicado, premissa do programa)</b></span></div>';
      return '<div class="chk"><input type="checkbox" data-p="' + P + 'ok"' + (r.check[i].ok ? ' checked' : '') + ' id="ck' + i + '"><label for="ck' + i + '" style="flex:1">' + it[0] + '</label></div>' +
        '<input type="text" data-p="' + P + 'obs" value="' + esc(r.check[i].obs) + '" placeholder="Conclusão ou encaminhamento (opcional)" aria-label="Conclusão de ' + esc(it[0]) + '" style="margin:0 0 .4rem 2.6rem;width:calc(100% - 2.6rem)">';
    }).join('');
    return cartao('1. Identificação', grade([
      campo('relatorio.agendamento', 'Nº do agendamento', 'Número que consta no sistema do Sebrae.', { ph: '12345' }),
      campo('relatorio.consultor', 'Consultor', 'Quem aplicou a consultoria.', { ph: 'Paulo Henrique Furlan' }),
      campo('relatorio.dataAtend', 'Data do atendimento', 'Dia da visita.', { tipo: 'date', ph: '' }),
      campo('relatorio.razao', 'Razão social', 'Se o produtor não tiver, repita o nome dele.', { ph: 'José Carlos Silva' })
    ]) + '<div class="resumo">Dados do cliente (vêm da etapa 1): ' + esc(c.produtor || '—') + ' · ' + esc(c.propriedade || '—') + ' · ' + esc(c.doc || '—') + ' · ' + esc(c.telefone || '—') + ' · ' + esc(c.email || '—') + '</div>') +
      cartao('Quadro 1: Apontamentos do cliente', campo('relatorio.q1', 'Por que o produtor buscou a consultoria e o que espera', 'Pode usar o texto sugerido e ajustar.', { tipo: 'area', rows: 5 }) +
        '<button type="button" class="b-pequeno" data-acao="q1Gerar">Montar texto a partir do Pré-Dados</button>') +
      cartao('Quadro 2: Diagnóstico do consultor', diag) +
      cartao('Quadro 3: Resumo dos assuntos discutidos', '<button type="button" class="b-pequeno" data-acao="checkSug">Sugerir marcações com base no que foi preenchido</button><div style="margin-top:.5rem">' + chk + '</div>',
        'Marque o que foi tratado. Matriz BCG, 5 Forças de Porter e Análise 360° ficam sem marca por regra do programa.') +
      cartao('Quadro 4: Encaminhamentos e recomendações', campo('relatorio.q4', 'Orientações finais', 'Prazos e compromissos.', { tipo: 'area', rows: 5 }) +
        '<button type="button" class="b-pequeno" data-acao="q4Gerar">Usar texto sugerido</button>') +
      cartao('Fechamento', grade([campo('relatorio.local', 'Local', 'Cidade onde foi assinado.', { ph: 'Caconde' }), campo('relatorio.dataRel', 'Data do relatório', 'Dia da entrega.', { tipo: 'date', ph: '' })]), 'As linhas de assinatura saem na impressão.');
  }

  /* ---------- etapa 13: plano do produtor ---------- */
  function telaProdutor() {
    return '<div class="cartao"><p>Este é o documento que o produtor leva para casa. Ele é montado sozinho com tudo o que foi preenchido. Se algo estiver faltando, volte na etapa e complete.</p></div>' +
      '<div class="doc-previa">' + PC.IMP.produtor(D(), false) + '</div>';
  }

  /* ---------- cálculos na tela ---------- */
  var CALC = {
    pph: function (d, i) { return fi(Calc.pph(d.parque[i])); },
    tpl: function (d, i) { return fi(Math.round(Calc.totalPlantas(d.parque[i]))); },
    sAnt: function (d, i) { return f1(Calc.prod(d.parque[i], 'prodAnt')); },
    ref: function (d, i) { return Calc.refSP(d.parque[i].prodAnt).t; },
    idt: function (d, i) { return d.parque[i].id || '—'; },
    s1: function (d, i) { return f1(Calc.prod(d.parque[i], 'a1')); }, s2: function (d, i) { return f1(Calc.prod(d.parque[i], 'a2')); }, s3: function (d, i) { return f1(Calc.prod(d.parque[i], 'a3')); },
    tArea: function (d) { return f1(Calc.areaTotal(d.parque)); }, tPl: function (d) { return fi(Math.round(Calc.plantasTotais(d.parque))); },
    tEst: function (d) { var e = Calc.estandeMedio(d.parque); return isNaN(e) ? '—' : f1(e) + '%'; },
    tProdMed: function (d) { return f2(Calc.prodMedia(d.parque)) + ' sc/ha'; }, tSAnt: function (d) { return f1(Calc.somaProd(d.parque, 'prodAnt')); },
    tS1: function (d) { return f1(Calc.somaProd(d.parque, 'a1')); }, tS2: function (d) { return f1(Calc.somaProd(d.parque, 'a2')); }, tS3: function (d) { return f1(Calc.somaProd(d.parque, 'a3')); },
    resumoParque: function (d) {
      return 'Produtividade média da propriedade (média ponderada pela área): ' + f2(Calc.prodMedia(d.parque)) + ' sc/ha na safra anterior. Produção planejada: ano 1 = ' + fi(Calc.somaProd(d.parque, 'a1')) +
        ' sacas, ano 2 = ' + fi(Calc.somaProd(d.parque, 'a2')) + ', ano 3 = ' + fi(Calc.somaProd(d.parque, 'a3')) + '. Amplitude da bienalidade: ' + Calc.pct(Calc.amplitude(d.parque)) + '.';
    },
    afVol: function (d, i) { return fi(Calc.afora(d.safra.afora[i], d.parque).vol); }, afSac: function (d, i) { return f1(Calc.afora(d.safra.afora[i], d.parque).sacas); },
    tAfVol: function (d) { return fi(d.safra.afora.reduce(function (s, a) { var v = Calc.afora(a, d.parque).vol; return s + (isNaN(v) ? 0 : v); }, 0)); },
    tAfSac: function (d) { return f1(d.safra.afora.reduce(function (s, a) { var v = Calc.afora(a, d.parque).sacas; return s + (isNaN(v) ? 0 : v); }, 0)); },
    planoNum: function (d, i) { return String(i + 1); },
    custoTotal: function (d) { return Calc.moeda(d.plano.reduce(function (s, a) { return s + Calc.n0(a.custo); }, 0)); },
    resumoPlano: function (d) { var n = d.plano.length; return n + ' ação(ões) no plano. Executadas: ' + Calc.pct(Calc.execucao(d.plano)) + '. ' + (n < 4 ? 'O ideal é de 4 a 10 ações.' : n > 10 ? 'Atenção: são mais de 10 ações, escolha as principais.' : 'Quantidade dentro do ideal (4 a 10).'); },
    smartFrase: function (d, i) { return Calc.smartFrase(d.smart[i]) || 'A frase da meta aparece aqui quando você preencher os campos.'; },
    kpiAtual: function (d, i) {
      var k = DD.KPIS[i].auto;
      if (k === 'prod') return f2(Calc.prodMedia(d.parque)) + ' sc/ha';
      if (k === 'amp') return Calc.pct(Calc.amplitude(d.parque));
      return Calc.pct(Calc.execucao(d.plano));
    }
  };
  PC.CALC = CALC;
  function ajustaGargalos(d) {
    d.safra.gargalos.forEach(function (g, i) {
      if (g.manual) return;
      var s = Calc.statusGargalo(g.capNum, g.demNum);
      if (s && g.status !== s) { g.status = s; var sel = $('[data-p="safra.gargalos.' + i + '.status"]'); if (sel) sel.value = s; }
    });
  }
  function alertasEtapa(id, d) {
    var L = [], n = function (t, i) { return t.id || ('da linha ' + (i + 1)); };
    if (id === 'cadastro') { if (!d.cadastro.produtor) L.push('Falta o nome do produtor.'); if (!d.cadastro.propriedade) L.push('Falta o nome da propriedade.'); if (!d.cadastro.municipio) L.push('Falta o município.'); }
    if (id === 'quem') { if (!d.quem.missao) L.push('Falta escrever a missão.'); if (!d.quem.visao) L.push('Falta escrever a visão.'); if (cheios(d.quem.valores) < 4) L.push('Escreva pelo menos 4 valores (tem ' + cheios(d.quem.valores) + ').'); }
    if (id === 'swot') { QUADS.forEach(function (q) { var c = cheios(d.swot[q[0]]); if (c < 3) L.push('Em "' + q[1] + '" escreva pelo menos 3 itens (tem ' + c + ').'); }); var p = cheios(d.swot.prioridades); if (p < 3) L.push('Escolha de 3 a 5 prioridades (tem ' + p + ').'); }
    if (id === 'parque') d.parque.forEach(function (t, i) {
      if (!t.id) L.push('Falta o ID do talhão na linha ' + (i + 1) + '.');
      if (isNaN(num(t.area))) L.push('Falta preencher a área do talhão ' + n(t, i) + '.');
      if (isNaN(Calc.pph(t))) L.push('Falta preencher o espaçamento do talhão ' + n(t, i) + '.');
      if (isNaN(num(t.estande))) L.push('Falta preencher o estande do talhão ' + n(t, i) + '.');
      if (isNaN(num(t.prodAnt))) L.push('Falta preencher a produtividade da safra anterior do talhão ' + n(t, i) + '.');
    });
    if (id === 'safra') d.safra.afora.forEach(function (a, i) { if (isNaN(num(a.litros))) L.push('Falta preencher os litros por planta do talhão ' + (a.talhao || 'da linha ' + (i + 1)) + '.'); else if (isNaN(num(a.lPorSaca))) L.push('Falta preencher os litros por saca do talhão ' + (a.talhao || 'da linha ' + (i + 1)) + '.'); });
    if (id === 'smart') { if (d.smart.length < 3) L.push('Monte pelo menos 3 metas (tem ' + d.smart.length + ').'); d.smart.forEach(function (m, i) { if (!m.oque || !m.medida || !m.prazo) L.push('A meta ' + (i + 1) + ' está incompleta.'); }); }
    if (id === 'plano') { var q = d.plano.length; if (q < 4 || q > 10) L.push('O ideal é de 4 a 10 ações (tem ' + q + ').'); d.plano.forEach(function (a, i) { if (!a.quem || !a.quando) L.push('Na ação ' + (i + 1) + ' falta definir quem faz e quando.'); }); }
    if (id === 'produtor' && !d.plano.length) L.push('O plano de ação ainda está vazio (etapa 11).');
    return L;
  }
  function renderAlertas() {
    var el = $('#alertas'); if (!el) return;
    var L = alertasEtapa(ETAPAS[etapa].id, D());
    var h = L.length ? '<b>Falta ajustar:</b><ul>' + L.slice(0, 8).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + (L.length > 8 ? '<li>…e mais ' + (L.length - 8) + '.</li>' : '') + '</ul>' : '';
    if (el.innerHTML !== h) el.innerHTML = h;
  }
  function recalc() {
    var d = D(); if (!d) return;
    ajustaGargalos(d);
    $$('#principal [data-calc]').forEach(function (el) {
      var f = CALC[el.dataset.calc]; if (!f) return;
      var t = f(d, +el.dataset.i); if (el.textContent !== t) el.textContent = t;
    });
    $$('#principal [data-phcalc]').forEach(function (el) {
      var a = d.safra.afora[+el.dataset.i]; if (!a) return;
      var v = Calc.plantasDoTalhao(a, d.parque); var t = isNaN(v) ? 'vem do parque' : 'Parque: ' + fi(v);
      if (el.placeholder !== t) el.placeholder = t;
    });
    renderAlertas();
    var m = $('#menu'); if (m) { var h = menuHTML(); if (m.dataset.h !== h) { m.innerHTML = h; m.dataset.h = h; } }
  }

  /* ---------- telas gerais ---------- */
  function menuHTML() {
    var d = D(), vis = visiveis(), feitas = vis.filter(function (i) { return ETAPAS[i].feito(d); }).length;
    return '<div class="prog">' + feitas + ' de ' + vis.length + ' etapas</div><div class="barra" aria-hidden="true"><i style="width:' + Math.round(feitas / vis.length * 100) + '%"></i></div>' +
      vis.map(function (i, n) {
        var e = ETAPAS[i];
        return '<button type="button" class="et' + (i === etapa ? ' atual' : '') + '" data-acao="etapa" data-i="' + i + '"><span class="marca">' + (e.feito(d) ? '✓' : '○') + '</span><span>' + (n + 1) + '. ' + e.nome + '</span></button>';
      }).join('');
  }
  function telaLogin() {
    return '<header class="topo"><span class="tit">☕ Planejamento Estratégico do Cafeicultor · Sebrae-SP</span></header><main class="principal" style="max-width:560px"><section class="cartao"><h1>Entrar</h1>' +
      '<p class="ajuda">Digite o seu usuário e a senha. Os dados ficam guardados na nuvem e também neste aparelho.</p><form>' +
      '<div class="campo"><label for="em">Usuário</label><input type="text" id="em" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="seu nome"></div><div class="campo" style="margin-top:.6rem"><label for="se">Senha</label><input type="password" id="se" autocomplete="current-password"></div>' +
      '<div id="msgLogin" class="alertas" style="display:none"></div><div class="acoes-topo"><button type="submit" class="b-princ" data-acao="entrar">Entrar</button><button type="button" data-acao="semNuvem">Usar só neste aparelho</button></div></form></section></main>';
  }
  function blocoNuvem() {
    if (!PC.nuvem || !PC.nuvem.ativa()) return '<p class="dica">☁ Nuvem desligada: os dados ficam só neste navegador. Para ligar o banco de dados, veja o LEIAME.</p>';
    if (semNuvem) return '<p class="dica">☁ Nuvem desligada nesta sessão: os dados ficam só neste navegador.</p>';
    var pend = Object.keys(S.clientes).filter(function (id) { return S.clientes[id].sujo; }).length + S.apagados.length;
    return '<p class="dica">☁ Conectado como <b>' + esc(PC.nuvem.email()) + '</b> · ' + (pend ? pend + ' alteração(ões) esperando envio' : 'tudo enviado') + ' <button type="button" class="b-pequeno" data-acao="sync">Sincronizar agora</button> ' + (PC.nuvem.aberto() ? '' : '<button type="button" class="b-pequeno" data-acao="sair">Sair</button>') + '</p>';
  }
  function telaEspera() {
    return '<header class="topo"><span class="tit">☕ Planejamento Estratégico do Cafeicultor · Sebrae-SP</span></header><main class="principal" style="max-width:640px"><section class="cartao"><h1>Meu plano</h1>' +
      '<p>' + (carregando ? 'Carregando o seu plano…' : 'Não encontrei o seu plano. Confira a internet e toque em Sincronizar agora. Se continuar assim, fale com o consultor.') + '</p>' + blocoNuvem() + '</section></main>';
  }
  function telaLista() {
    var itens = S.ordem.map(function (id) { return S.clientes[id]; }).filter(Boolean);
    var h = '<header class="topo"><span class="tit">☕ Planejamento Estratégico do Cafeicultor · Sebrae-SP</span></header><main class="principal">' +
      '<section class="cartao hero"><h1>Meus produtores</h1><p>Os dados de cada produtor ficam guardados só neste aparelho, no navegador. Use <b>Exportar backup</b> ao fim de cada visita.</p>' + blocoNuvem() +
      '<div class="acoes-topo"><button type="button" class="b-princ" data-acao="novo">+ Novo cliente em branco</button><button type="button" data-acao="exemplo">Carregar cliente de exemplo</button>' +
      '<button type="button" data-acao="backup">Exportar backup</button><button type="button" data-acao="importar">Importar backup</button><input type="file" id="arq" accept=".json,application/json" hidden></div></section>';
    if (!itens.length) h += '<section class="cartao"><p>Nenhum produtor ainda. Para treinar, toque em <b>Carregar cliente de exemplo</b>.</p></section>';
    h += '<div class="lista-cli">' + itens.map(function (c) {
      var feitas = ETAPAS.filter(function (e) { return e.feito(c.d); }).length, cad = c.d.cadastro;
      return '<article class="cartao cli"><div><div class="nome">' + esc(nomeCli(c)) + (c.exemplo ? '<span class="etiqueta">EXEMPLO</span>' : '') + '</div><div class="dica">' +
        esc(cad.produtor || 'Produtor não informado') + ' · ' + esc(cad.municipio || 'município não informado') + ' · ' + feitas + ' de ' + ETAPAS.length + ' etapas · alterado em ' + new Date(c.atualizado).toLocaleDateString('pt-BR') + '</div></div>' +
        '<div class="acoes"><button type="button" class="b-princ" data-acao="abrir" data-id="' + c.id + '">Abrir</button><button type="button" data-acao="dup" data-id="' + c.id + '">Duplicar</button><button type="button" class="b-perigo" data-acao="del" data-id="' + c.id + '">Excluir</button></div></article>';
    }).join('') + '</div></main>';
    return h;
  }
  function telaCliente() {
    var c = cliAtual(), d = c.d, e = ETAPAS[etapa];
    d.visitou[e.id] = true;
    return '<header class="topo"><button type="button" class="menu-btn" data-acao="menu">☰ Etapas</button>' + (ehProdutor() ? '<button type="button" data-acao="sync">☁ Sincronizar</button><button type="button" data-acao="sair">Sair</button>' : '<button type="button" data-acao="lista">← Meus produtores</button>') + '<span class="tit">' + esc(nomeCli(c)) + (c.exemplo ? '<span class="etiqueta">EXEMPLO</span>' : '') + '</span></header>' +
      '<div class="layout"><nav class="menu" id="menu" aria-label="Etapas">' + menuHTML() + '</nav><main class="principal" id="principal"><h1>' + (visiveis().indexOf(etapa) + 1) + '. ' + e.nome + '</h1>' +
      '<div class="barra-imp"><button type="button" data-acao="impEtapa">🖨 Imprimir esta etapa</button><button type="button" data-acao="impDossie">🖨 Imprimir o dossiê completo</button><button type="button" data-acao="impBranco">🖨 Imprimir em branco</button></div>' +
      '<div id="alertas" class="alertas" role="status"></div>' + e.tela(d) +
      '<div class="nav-fim">' + (etapa > 0 ? '<button type="button" data-acao="volta">← Voltar</button>' : '<span></span>') + (etapa < ETAPAS.length - 1 ? '<button type="button" class="b-princ" data-acao="prox">Próxima etapa →</button>' : '<button type="button" class="b-princ" data-acao="impDossie">🖨 Imprimir o dossiê completo</button>') + '</div></main></div>';
  }
  function render(manter) {
    if (ehProdutor() && !precisaLogin) {
      if (!atual && !carregando) atual = S.ordem[0] || null;
      if (oculta(etapa)) etapa = 0;
    }
    var y = window.scrollY, foco = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.p : null;
    $('#app').innerHTML = precisaLogin ? telaLogin() : (atual && cliAtual() ? telaCliente() : (ehProdutor() ? telaEspera() : telaLista()));
    recalc();
    if (manter) window.scrollTo(0, y); else window.scrollTo(0, 0);
    if (manter && foco) { var el = $('[data-p="' + foco + '"]'); if (el && el.focus) el.focus(); }
  }
  PC.render = render;

  /* ---------- exemplos 💡 ---------- */
  var exCtx = null;
  function abrirDlg(h) { var dlg = $('#dlg'); dlg.innerHTML = h; if (!dlg.open) dlg.showModal(); }
  function fecharDlg() { var dlg = $('#dlg'); if (dlg.open) dlg.close(); }
  PC.abrirDlg = abrirDlg; PC.fecharDlg = fecharDlg;
  function abrirExemplos(el) {
    var lista = EXEMPLOS[el.dataset.ex] || [];
    exCtx = { p: el.dataset.p, modo: el.dataset.modo, max: +el.dataset.max || 5, lista: lista };
    abrirDlg('<h2 style="margin-top:0">💡 Exemplos</h2><p class="dica">Toque em "Usar este exemplo" e depois ajuste para a realidade do produtor.</p>' +
      lista.map(function (x, i) {
        return '<div class="ex-item"><div>' + esc(txtEx(x)) + '</div>' + (x.f ? '<span class="fonte">Fonte: ' + esc(x.f) + '</span>' : '') + '<button type="button" class="b-pequeno" data-acao="usarEx" data-i="' + i + '">Usar este exemplo</button></div>';
      }).join('') + '<div class="dlg-bot"><button type="button" class="b-princ" data-acao="fechar">Fechar</button></div>');
  }
  function usarExemplo(i) {
    var t = txtEx(exCtx.lista[i]), d = D();
    if (exCtx.modo === 'set') {
      setP(d, exCtx.p, t); var el = $('[data-p="' + exCtx.p + '"]'); if (el) el.value = t;
    } else {
      var arr = getP(d, exCtx.p), k = arr.findIndex(function (x) { return !String(x || '').trim(); });
      if (k >= 0) arr[k] = t; else if (arr.length < exCtx.max) arr.push(t); else { flash('Os quadros já estão cheios.', true); return; }
      render(true);
    }
    fecharDlg(); salvar(); recalc();
  }

  /* ---------- ações de clique ---------- */
  var MODELOS = {
    talhao: DD.vazioTalhao, afora: DD.vazioAfora, gargalo: function () { return DD.vazioGargalo(''); }, crono: function () { return DD.vazioCrono(''); },
    meta: DD.vazioMeta, acao: DD.vazioAcao,
    caderno: function () { var l = DD.vazioCaderno(); l.data = Calc.hoje(); if (filtroCad) l.talhao = filtroCad; return l; }
  };
  var ACOES = {
    lista: function () { atual = null; render(); sincronizar(); },
    abrir: function (el) { atual = el.dataset.id; etapa = 0; filtroCad = ''; render(); },
    novo: function () { var c = criarCliente(false); atual = c.id; etapa = 0; render(); },
    exemplo: function () { var c = criarCliente(true); atual = c.id; etapa = 0; render(); },
    dup: function (el) {
      var o = S.clientes[el.dataset.id], c = clone(o); c.id = novoId(); c.d.cadastro.propriedade = (o.d.cadastro.propriedade || 'Produtor') + ' (cópia)'; c.criado = c.atualizado = Date.now(); marcaSujo(c);
      S.clientes[c.id] = c; S.ordem.unshift(c.id); salvar(true); render();
    },
    del: function (el) {
      var c = S.clientes[el.dataset.id];
      if (!confirm('Excluir "' + nomeCli(c) + '"? Isso não pode ser desfeito. Se tiver dúvida, exporte o backup antes.')) return;
      delete S.clientes[c.id]; if (nv()) S.apagados.push(c.id); S.ordem = S.ordem.filter(function (x) { return x !== c.id; }); salvar(true); render();
    },
    entrar: function (el, ev) {
      ev.preventDefault(); var m = $('#msgLogin'); m.style.display = 'none';
      PC.nuvem.entrar($('#em').value.trim(), $('#se').value).then(function () {
        precisaLogin = false; atual = null; etapa = 0;
        if (ehProdutor()) {
          // aparelho que já tinha outros cadastros: guarda uma cópia e começa limpo
          if (S.ordem.length) localStorage.setItem(LS + '.antes', JSON.stringify(S));
          S = { clientes: {}, ordem: [], apagados: [] }; gravaLocal(); carregando = true;
        }
        render(); sincronizar();
      })
        .catch(function (e) { m.textContent = e.message; m.style.display = 'block'; });
    },
    semNuvem: function (el, ev) { ev.preventDefault(); semNuvem = true; precisaLogin = false; render(); },
    sync: function () { flash('Sincronizando…'); sincronizar(); },
    sair: function () {
      var pend = Object.keys(S.clientes).filter(function (id) { return S.clientes[id].sujo; }).length + S.apagados.length;
      if (pend) { alert('Ainda há alterações que não foram enviadas para a nuvem. Toque em "Sincronizar agora" com internet e tente de novo.'); return; }
      if (!confirm('Sair apaga os dados deste aparelho. Eles continuam guardados na nuvem. Sair agora?')) return;
      PC.nuvem.sair(); S = { clientes: {}, ordem: [], apagados: [] }; atual = null; gravaLocal(); precisaLogin = true; render();
    },
    backup: function () {
      var blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'backup-planejamento-cafe-' + Calc.hoje() + '.json'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); flash('Backup baixado ✓');
    },
    importar: function () { $('#arq').click(); },
    etapa: function (el) { etapa = +el.dataset.i; $('#menu') && $('#menu').classList.remove('aberto'); render(); },
    prox: function () { var v = visiveis(), n = v.indexOf(etapa); if (n < v.length - 1) { etapa = v[n + 1]; render(); } },
    volta: function () { var v = visiveis(), n = v.indexOf(etapa); if (n > 0) { etapa = v[n - 1]; render(); } },
    menu: function () { $('#menu').classList.toggle('aberto'); },
    addLinha: function (el) {
      var arr = getP(D(), el.dataset.p); if (el.dataset.p === 'smart' && arr.length >= 5) return;
      arr.push(MODELOS[el.dataset.modelo]()); render(true); salvar();
      // cursor vai para a linha nova da MESMA tabela (o parque tem duas tabelas com os mesmos talhões)
      var inp = $('#principal [data-p^="' + el.dataset.p + '.' + (arr.length - 1) + '."]'); if (inp && el.dataset.p !== 'smart') inp.focus();
    },
    remLinha: function (el) {
      if (!confirm('Remover esta linha?')) return;
      getP(D(), el.dataset.p).splice(+el.dataset.i, 1); render(true); salvar();
    },
    addItem: function (el) { var arr = getP(D(), el.dataset.p); if (arr.length < (+el.dataset.max || 5)) arr.push(''); render(true); salvar(); },
    mes: function (el) {
      var r = D().crono[+el.dataset.i], m = +el.dataset.m; r.m[m] = !r.m[m];
      el.classList.toggle('on', r.m[m]); el.textContent = r.m[m] ? '■' : ''; el.setAttribute('aria-pressed', r.m[m]); salvar(); recalc();
    },
    ex: abrirExemplos, usarEx: function (el) { usarExemplo(+el.dataset.i); }, fechar: fecharDlg,
    sugestoes: function () {
      abrirDlg('<h2 style="margin-top:0">💡 Sugestões de ações</h2><p class="aviso-agro">' + AVISO + '</p>' + DD.BANCO_ACOES.map(function (a, i) {
        return '<div class="ex-item"><b>' + esc(a.o) + '</b><span class="fonte">' + esc(a.por) + '</span><button type="button" class="b-pequeno" data-acao="addSug" data-i="' + i + '">Adicionar ao plano</button></div>';
      }).join('') + '<div class="dlg-bot"><button type="button" class="b-princ" data-acao="fechar">Fechar</button></div>');
    },
    addSug: function (el) {
      var a = DD.BANCO_ACOES[+el.dataset.i], l = DD.vazioAcao();
      Object.assign(l, { o: a.o, por: a.por, onde: a.onde, quem: a.quem, como: a.como + ' (' + AVISO + ')', prio: 'Média' });
      D().plano.push(l); salvar(); render(true); flash('Ação adicionada ✓');
    },
    ordenar: function () { var d = D(); d.plano = Calc.ordenarPlano(d.plano); salvar(); render(true); },
    q1Gerar: function () {
      var c = D().cadastro, p = [];
      p.push('O(a) produtor(a) ' + (c.produtor || '(nome)') + ', da propriedade ' + (c.propriedade || '(propriedade)') + (c.municipio ? ', em ' + c.municipio + (c.uf ? '/' + c.uf : '') : '') + (c.tempo ? ', está há ' + c.tempo + ' na atividade' : '') + ', buscou a consultoria' + (c.motivo ? ' motivado(a) por: ' + c.motivo.replace(/\.$/, '') : '') + '.');
      if (c.resultados) p.push('Espera como resultado: ' + c.resultados.replace(/\.$/, '') + '.');
      if (c.desafios) p.push('Principais desafios: ' + c.desafios.replace(/\.$/, '') + '.');
      if (c.metasMeses) p.push('Metas para os próximos meses: ' + c.metasMeses.replace(/\.$/, '') + '.');
      setP(D(), 'relatorio.q1', p.join(' ')); salvar(); render(true);
    },
    q4Gerar: function () {
      setP(D(), 'relatorio.q4', 'O plano de ação e o planejamento estratégico foram validados com o produtor. Recomenda-se realizar revisões a cada 3 meses dos resultados e dos indicadores definidos, usando as ferramentas SWOT, PDCA e 5W2H. O produtor foi orientado sobre a importância de atualizar o planejamento e de considerar as consultorias seguintes de Gestão Financeira e ESG.');
      salvar(); render(true);
    },
    checkSug: function () {
      var d = D(), r = d.relatorio, c = d.cadastro, f = function (id) { return ETAPAS.filter(function (e) { return e.id === id; })[0].feito(d); };
      var m = { 0: !!c.produtor, 1: !!(c.produtor && c.descricao), 2: !!(c.motivo || c.resultados), 3: !!c.quemFazOQue, 4: d.safra.gargalos.some(function (g) { return g.status; }), 5: f('swot'), 6: !!(d.swot.pestal.clima || d.swot.pestal.maoDeObra), 7: f('quem'), 8: f('smart'),
        11: f('plano'), 12: d.revisoes.some(function (x) { return x.data; }), 14: f('plano') && f('smart'), 15: d.revisoes.some(function (x) { return x.data; }), 16: !!r.q4 };
      DD.CHECKLIST17.forEach(function (it, i) { r.check[i].ok = !it[1] && !!m[i]; });
      salvar(); render(true);
    },
    impEtapa: function () { PC.imprimir([etapa], 'preenchido', false); },
    impCaderno: function (el) { PC.imprimir([4], el.dataset.modo, false); },
    impDossie: function () { dlgImpressao('preenchido'); },
    impBranco: function () { dlgImpressao('branco'); },
    impOk: function (el) {
      var idx = $$('#dlg input[data-et]').filter(function (x) { return x.checked; }).map(function (x) { return +x.dataset.et; });
      var capa = $('#dlg #capaOk').checked; fecharDlg();
      if (!idx.length && !capa) { flash('Marque pelo menos uma etapa.', true); return; }
      PC.imprimir(idx, el.dataset.modo, capa);
    }
  };
  function dlgImpressao(modo) {
    var branco = modo === 'branco';
    abrirDlg('<h2 style="margin-top:0">' + (branco ? 'Imprimir em branco' : 'Imprimir o dossiê completo') + '</h2><p class="dica">' + (branco ? 'As mesmas tabelas, só com linhas vazias, para anotar à mão no campo.' : 'Marque as etapas que entram no dossiê.') + '</p>' +
      '<label class="chk"><input type="checkbox" id="capaOk"' + (branco ? '' : ' checked') + '> Capa</label>' +
      ETAPAS.map(function (e, i) {
        if ((branco && e.id === 'produtor') || oculta(i)) return '';
        return '<label class="chk"><input type="checkbox" data-et="' + i + '" checked> ' + (visiveis().indexOf(i) + 1) + '. ' + e.nome + '</label>';
      }).join('') + '<div class="dlg-bot"><button type="button" data-acao="fechar">Cancelar</button><button type="button" class="b-princ" data-acao="impOk" data-modo="' + modo + '">🖨 Imprimir</button></div>');
  }

  /* ---------- eventos ---------- */
  function onInput(ev) {
    var el = ev.target;
    if (el.dataset && el.dataset.filtro) { filtroCad = el.value; render(true); return; }
    if (!el.dataset || !el.dataset.p || !cliAtual()) return;
    var v = el.type === 'checkbox' ? el.checked : el.value;
    setP(D(), el.dataset.p, v);
    if (el.dataset.manual) setP(D(), el.dataset.manual, true);
    salvar(); recalc();
  }
  document.addEventListener('input', onInput);
  document.addEventListener('change', onInput);
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-acao]'); if (!el) return;
    var f = ACOES[el.dataset.acao]; if (f) f(el, ev);
  });
  document.addEventListener('keydown', function (ev) {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('mes')) { ev.preventDefault(); ev.target.click(); }
  });
  document.addEventListener('change', function (ev) {
    if (ev.target.id !== 'arq' || !ev.target.files[0]) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var o = JSON.parse(rd.result);
        if (!o || !o.clientes) throw new Error('arquivo inválido');
        var ids = Object.keys(o.clientes);
        if (!confirm('O backup tem ' + ids.length + ' produtor(es). Eles serão juntados aos que já estão aqui (se o código for igual, o do backup substitui). Continuar?')) return;
        ids.forEach(function (id) { S.clientes[id] = normalizar(o.clientes[id]); marcaSujo(S.clientes[id]); if (S.ordem.indexOf(id) < 0) S.ordem.push(id); });
        salvar(true); render(); flash('Backup importado ✓');
      } catch (e) { alert('Não consegui ler este arquivo. Use um backup baixado por este site (.json).'); }
    };
    rd.readAsText(ev.target.files[0]);
  });

  /* ---------- início ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    carregar();
    var q = new URLSearchParams(location.search).get('teste'); // uso interno: prévia da impressão sem salvar
    if (q) {
      semSalvar = true; var c = { id: 't', exemplo: true, criado: 1, atualizado: 1, d: DD.clienteExemplo() }; S = { clientes: { t: c }, ordem: ['t'] }; atual = 't';
      var todas = ETAPAS.map(function (e, i) { return i; });
      PC.montarImpressao(q === 'branco' ? todas.filter(function (i) { return ETAPAS[i].id !== 'produtor'; }) : todas, q === 'branco' ? 'branco' : 'preenchido', q !== 'branco');
      document.body.classList.add('previa-impr'); return;
    }
    precisaLogin = !!(PC.nuvem && PC.nuvem.ativa() && !PC.nuvem.logado());
    carregando = ehProdutor();
    render(); if (nv()) sincronizar();
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('sw.js').catch(function () { });
  });
})();
