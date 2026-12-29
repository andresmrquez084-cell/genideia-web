// Cuenta visitas en el CRM propio. Sin cookies ni datos de la persona: página, área, campaña y si es celular.
// Campaña: ?c=talleres-enero en el link. Para no contar al equipo: abrir una vez la web con ?equipo=1 (?equipo=0 lo deshace).
(function () {
  var URL_RPC = 'https://fzrrbqqvteyuwbvfgvnx.supabase.co/rest/v1/rpc/web_registrar', KEY = 'sb_publishable_g4URDx6lcAN9U_sFUcMUVQ_lFTxCnjc';
  var q = new URLSearchParams(location.search), campana = '', equipo = false;
  try {
    if (q.get('equipo') === '1') localStorage.setItem('gen-equipo', '1');
    if (q.get('equipo') === '0') localStorage.removeItem('gen-equipo');
    equipo = localStorage.getItem('gen-equipo') === '1';
  } catch (e) {}
  campana = (q.get('c') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
  try { if (campana) sessionStorage.setItem('gen-c', campana); else campana = sessionStorage.getItem('gen-c') || ''; } catch (e) {}
  if (equipo || navigator.webdriver || !/^(www\.)?genideiacompany\.com$/.test(location.hostname)) return;

  var hechos = {};
  function contar(evento, area) {
    var k = evento + '|' + (area || ''); if (hechos[k]) return; hechos[k] = 1; // una vez por página abierta
    try {
      fetch(URL_RPC, {
        method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer', headers: { apikey: KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_evento: evento, p_pagina: location.pathname, p_area: area || null, p_campana: campana || null, p_celular: innerWidth < 768 }),
      }).catch(function () {});
    } catch (e) {}
  }
  contar(document.querySelector('[data-no-encontrada]') ? 'error' : 'visita');

  var areas = [].slice.call(document.querySelectorAll('[data-area]')).map(function (b) { return b.dataset.area; });
  var pedida = location.hash.slice(1); if (areas.indexOf(pedida) >= 0) contar('area', pedida);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-area],[data-ir],a[href*="wa.me/"]'); if (!b) return;
    if (b.dataset.area || b.dataset.ir) contar('area', b.dataset.area || b.dataset.ir); else contar('whatsapp');
  }, true);
  // Primer toque adentro del prototipo: lo probó de verdad.
  var fr = document.querySelector('.pt-f iframe');
  if (fr) {
    var oir = function () { try { fr.contentWindow.addEventListener('pointerdown', function () { contar('prueba'); }, true); } catch (e) {} };
    fr.addEventListener('load', oir); oir();
  }
})();
