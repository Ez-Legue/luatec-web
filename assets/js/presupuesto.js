/* =========================================================
   LUATEC · Formulario de presupuesto
   ---------------------------------------------------------
   Arma el mensaje y abre WhatsApp con la consulta lista.
   Si en assets/js/config.js completaste emailPedidos, también
   te llega una copia por mail.
   ========================================================= */
(function () {
  'use strict';
  var CFG = window.LUATEC_CONFIG || {};
  var form = document.getElementById('presuForm');
  if (!form) return;
  var error = document.getElementById('presuError');
  var nota = document.getElementById('presuNota');

  // Al tocar un cartel "¿Tenés una idea?" baja al formulario y deja listo para escribir.
  document.querySelectorAll('.idea-banda').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () { document.getElementById('presuNombre').focus({ preventScroll: true }); }, 600);
    });
  });

  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = {
      Nombre: val('presuNombre'),
      Idea: val('presuIdea')
    };
    var faltan = [];
    if (!d.Nombre) faltan.push('tu nombre');
    if (!d.Idea) faltan.push('qué desea que le imprimamos');
    if (faltan.length) {
      error.textContent = 'Completá ' + faltan.join(' y ') + '.';
      error.hidden = false;
      document.getElementById(!d.Nombre ? 'presuNombre' : 'presuIdea').focus();
      return;
    }
    error.hidden = true;

    var msg = '¡Hola LUATEC! Soy ' + d.Nombre + '. Quiero que me impriman:\n\n' + d.Idea;

    // WhatsApp: se abre en una pestaña nueva (en el celular, en la app)
    var url = 'https://wa.me/' + (CFG.whatsapp || '') + '?text=' + encodeURIComponent(msg);
    window.open(url, '_blank', 'noopener');
    nota.textContent = '¡Listo! Si WhatsApp no se abrió, escribinos al número que figura abajo.';

    // Copia por mail (opcional)
    if (CFG.emailPedidos && window.fetch) {
      var datos = Object.assign({ _subject: 'Nuevo pedido de presupuesto - ' + d.Nombre, _template: 'table' }, d);
      fetch('https://formsubmit.co/ajax/' + encodeURIComponent(CFG.emailPedidos), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(datos)
      }).catch(function () {});
    }
  });
})();
