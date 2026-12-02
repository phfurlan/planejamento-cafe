/* Contas do site (sem tela). Usadas pelo site e pelos testes. */
(function (raiz) {
  'use strict';
  var C = {};

  // Lê número digitado no jeito brasileiro: "3,5" "1.234,56" "R$ 10" "95%"
  C.num = function (v) {
    if (v === null || v === undefined || v === '') return NaN;
    if (typeof v === 'number') return v;
    var s = String(v).trim().replace(/\s/g, '').replace(/^R\$/, '').replace('%', '');
    if (s === '') return NaN;
    if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    var n = parseFloat(s);
    return isNaN(n) ? NaN : n;
  };
  var n0 = function (v) { var n = C.num(v); return isNaN(n) ? 0 : n; };
  C.n0 = n0;

  // plantas por hectare = parte inteira de 10000 / (entre linha x entre planta)
  C.pph = function (t) {
    var a = C.num(t.entreLinha), b = C.num(t.entrePlanta);
    return (a > 0 && b > 0) ? Math.floor(10000 / (a * b) + 1e-9) : NaN;
  };
  // total de plantas = plantas por hectare x área x estande
  C.totalPlantas = function (t) {
    var p = C.pph(t), e = C.num(t.estande);
    if (isNaN(p) || isNaN(e)) return NaN;
    return p * n0(t.area) * e / 100;
  };
  // produção em sacas = área x produtividade (k: prodAnt, a1, a2, a3)
  C.prod = function (t, k) { return n0(t.area) * n0(t[k]); };
  C.somaProd = function (p, k) { return p.reduce(function (s, t) { return s + C.prod(t, k); }, 0); };
  C.areaTotal = function (p) { return p.reduce(function (s, t) { return s + n0(t.area); }, 0); };
  // produtividade média ponderada: soma das produções / soma das áreas
  C.prodMedia = function (p, k) {
    var a = C.areaTotal(p);
    return a > 0 ? C.somaProd(p, k || 'prodAnt') / a : NaN;
  };
  // estande médio ponderado pela área
  C.estandeMedio = function (p) {
    var a = 0, s = 0;
    p.forEach(function (t) {
      var e = C.num(t.estande);
      if (!isNaN(e) && n0(t.area) > 0) { a += n0(t.area); s += e * n0(t.area); }
    });
    return a > 0 ? s / a : NaN;
  };
  C.plantasTotais = function (p) {
    return p.reduce(function (s, t) { var v = C.totalPlantas(t); return s + (isNaN(v) ? 0 : v); }, 0);
  };
  // amplitude da bienalidade = (maior - menor) / maior, entre os anos 1, 2 e 3
  C.amplitude = function (p) {
    var v = ['a1', 'a2', 'a3'].map(function (k) { return C.somaProd(p, k); });
    var mx = Math.max.apply(null, v), mn = Math.min.apply(null, v);
    return mx > 0 ? (mx - mn) / mx : NaN;
  };
  // aforamento: volume = plantas produtivas x litros por planta; sacas = volume / litros por saca
  C.plantasDoTalhao = function (a, p) {
    var t = p.find(function (x) { return x.id === a.talhao; });
    return t ? Math.round(C.totalPlantas(t)) : NaN;
  };
  C.afora = function (a, p) {
    var manual = C.num(a.plantas);
    var plantas = isNaN(manual) ? C.plantasDoTalhao(a, p) : manual;
    var vol = plantas * C.num(a.litros);
    var sacas = vol / C.num(a.lPorSaca);
    return { plantas: plantas, vol: vol, sacas: sacas };
  };
  // semáforo do gargalo: até a capacidade = Adequado; até 20% acima = Atenção; mais = Crítico
  C.statusGargalo = function (cap, dem) {
    cap = C.num(cap); dem = C.num(dem);
    if (isNaN(cap) || isNaN(dem) || cap <= 0) return null;
    if (dem <= cap) return 'Adequado';
    if (dem <= cap * 1.2 + 1e-9) return 'Atenção';
    return 'Crítico';
  };
  C.execucao = function (plano) {
    if (!plano.length) return NaN;
    return plano.filter(function (a) { return a.status === 'Concluído'; }).length / plano.length;
  };
  var ORD = { 'Crítica': 0, 'Alta': 1, 'Média': 2, 'Baixa': 3 };
  C.ordenarPlano = function (plano) {
    return plano.slice().sort(function (a, b) {
      var pa = ORD[a.prioridade], pb = ORD[b.prioridade];
      pa = pa === undefined ? 9 : pa; pb = pb === undefined ? 9 : pb;
      if (pa !== pb) return pa - pb;
      return (a.quando || '9999').localeCompare(b.quando || '9999');
    });
  };
  // referência de São Paulo: 30 a 35 sacas por hectare
  C.refSP = function (prod) {
    var p = C.num(prod);
    if (isNaN(p) || p <= 0) return { s: '—', t: 'Sem colheita ainda' };
    if (p < 30) return { s: '▼', t: '▼ Abaixo da média' };
    if (p <= 35) return { s: '●', t: '● Na média' };
    return { s: '▲', t: '▲ Acima da média' };
  };
  C.smartFrase = function (m) {
    var t = function (s) { return (s || '').trim(); };
    var f = [t(m.oque), t(m.medida), t(m.prazo)].filter(Boolean).join(' ');
    if (t(m.como)) f += (f ? ', ' : '') + t(m.como);
    if (!f) return '';
    f = f.charAt(0).toUpperCase() + f.slice(1);
    return f.replace(/[.\s]+$/, '') + '.';
  };

  // formatos do Brasil
  C.fmt = function (n, c) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    c = c || 0;
    return n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
  };
  C.moeda = function (n) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };
  C.pct = function (n, c) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    c = c === undefined ? 1 : c;
    return (n * 100).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }) + '%';
  };
  C.data = function (iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    return m ? m[3] + '/' + m[2] + '/' + m[1] : (iso || '');
  };
  C.hoje = function () {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  C.numIn = function (v) { // número para mostrar dentro de um campo (com vírgula)
    if (v === null || v === undefined) return '';
    return typeof v === 'number' ? String(v).replace('.', ',') : String(v);
  };

  var g = typeof window !== 'undefined' ? window : globalThis;
  if (typeof module !== 'undefined' && module.exports) module.exports = C; else g.Calc = C;
})();
