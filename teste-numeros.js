// Confere os números do cliente de exemplo. Rodar: node teste-numeros.js
const C = require('./calculos.js'), D = require('./dados-exemplo.js');
const d = D.clienteExemplo(), p = d.parque; let erros = 0;
function ok(nome, v, esperado, tol) { const bom = Math.abs(v - esperado) <= (tol || 0); if (!bom) erros++; console.log((bom ? 'OK   ' : 'ERRO ') + nome + ' = ' + v + ' (esperado ' + esperado + ')'); }
ok('plantas/ha T01', C.pph(p[0]), 4081); ok('plantas/ha T02', C.pph(p[1]), 3289); ok('plantas/ha T03', C.pph(p[2]), 4761);
ok('produção safra anterior', C.somaProd(p, 'prodAnt'), 497); ok('área total', C.areaTotal(p), 20);
ok('produtividade média (sc/ha)', Math.round(C.prodMedia(p) * 100) / 100, 24.85);
ok('ano 1', C.somaProd(p, 'a1'), 583); ok('ano 2', C.somaProd(p, 'a2'), 448); ok('ano 3', C.somaProd(p, 'a3'), 639);
ok('amplitude %', Math.round(C.amplitude(p) * 1000) / 10, 29.9);
ok('aforamento T01 (sacas)', Math.floor(C.afora(d.safra.afora[0], p).sacas), 266);
console.log('T01 sacas exato:', C.afora(d.safra.afora[0], p).sacas.toFixed(2), '| estande médio:', C.estandeMedio(p).toFixed(2));
console.log('gargalos:', d.safra.gargalos.map(g => C.statusGargalo(g.capNum, g.demNum)).join(', '));
console.log('execução:', C.pct(C.execucao(d.plano)), '| frase 1:', C.smartFrase(d.smart[0]));
process.exit(erros ? 1 : 0);
