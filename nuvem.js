/* Conversa com o Supabase (banco online) usando só fetch, sem bibliotecas. */
(function () {
  'use strict';
  var PC = window.PC, cfg = window.SUPABASE_CONFIG || {}, N = PC.nuvem = {};
  var KS = 'planejamento-cafe.sessao';

  N.ativa = function () { return !!(cfg.url && cfg.chave); };
  function sessao() { try { return JSON.parse(localStorage.getItem(KS)); } catch (e) { return null; } }
  function guarda(s) { if (s) localStorage.setItem(KS, JSON.stringify(s)); else localStorage.removeItem(KS); }
  N.aberto = function () { return !!cfg.semLogin; };
  N.logado = function () { return N.aberto() || !!sessao(); };
  N.email = function () { var s = sessao(); return s ? s.email : (N.aberto() ? 'acesso aberto, sem login' : ''); };

  function tokenDe(j) {
    return { token: j.access_token, refresh: j.refresh_token, email: (j.user && j.user.email) || N.email(), expira: Date.now() + (j.expires_in || 3600) * 1000 };
  }
  // O Supabase exige e-mail. Quem digita só o usuário (sem @) vira usuario@DOMINIO, um endereço de mentira que nunca recebe nada.
  var DOMINIO = '@usuarios.planejamento-cafe.app';
  N.entrar = function (usuario, senha) {
    var email = String(usuario || '').trim().toLowerCase(); if (email.indexOf('@') < 0) email += DOMINIO;
    return fetch(cfg.url + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: cfg.chave, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, password: senha }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error_description || j.msg || 'E-mail ou senha incorretos'); guarda(tokenDe(j)); }); });
  };
  N.sair = function () { guarda(null); };
  function renova() {
    var s = sessao(); if (!s || !s.refresh) return Promise.resolve(false);
    return fetch(cfg.url + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: cfg.chave, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh }) })
      .then(function (r) { if (!r.ok) return false; return r.json().then(function (j) { guarda(tokenDe(j)); return true; }); }).catch(function () { return false; });
  }
  function req(caminho, opt, jaTentou) {
    var s = sessao(), h = Object.assign({ apikey: cfg.chave, 'Content-Type': 'application/json' }, (opt && opt.headers) || {});
    h.Authorization = 'Bearer ' + (s ? s.token : cfg.chave);
    return fetch(cfg.url + caminho, Object.assign({}, opt, { headers: h })).then(function (r) {
      if (r.status === 401 && s && !N.aberto() && !jaTentou) return renova().then(function (ok) { if (ok) return req(caminho, opt, true); throw new Error('Sessão expirada. Entre de novo.'); });
      if (!r.ok) return r.text().then(function (t) {
        if (/permission denied/i.test(t)) throw new Error('Falta liberar a tabela para usuários logados. Rode o arquivo supabase-permissoes.sql no SQL Editor do Supabase.');
        throw new Error('Erro ' + r.status + ' ' + t.slice(0, 120));
      });
      return r;
    });
  }
  N.listar = function () { return req('/rest/v1/clientes?select=id,dados,atualizado').then(function (r) { return r.json(); }); };
  N.enviar = function (c) {
    return req('/rest/v1/clientes?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ id: c.id, dados: c, atualizado: new Date(c.atualizado || Date.now()).toISOString() }) });
  };
  N.remover = function (id) { return req('/rest/v1/clientes?id=eq.' + encodeURIComponent(id), { method: 'DELETE' }); };
})();
