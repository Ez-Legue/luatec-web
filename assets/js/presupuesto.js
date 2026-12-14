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

  // Archivo adjunto: máximo 10 MB (límite del servicio de mail)
  var MAX_MB = 10;
  var inputArchivo = document.getElementById('presuArchivo');
  if (inputArchivo) inputArchivo.addEventListener('change', function () {
    var f = inputArchivo.files[0];
    if (f && f.size > MAX_MB * 1024 * 1024) {
      error.textContent = 'El archivo pesa más de ' + MAX_MB + ' MB. Mandalo después por WhatsApp.';
      error.hidden = false;
      inputArchivo.value = '';
    } else error.hidden = true;
  });

  // Manda nombre, idea y archivo a tu mail sin salir de la página (form oculto + iframe)
  function enviarConArchivo(d) {
    var frame = document.getElementById('presuFrame');
    if (!frame) {
      frame = document.createElement('iframe');
      frame.name = frame.id = 'presuFrame';
      frame.hidden = true;
      document.body.appendChild(frame);
    }
    var f = document.createElement('form');
    f.method = 'POST';
    f.enctype = 'multipart/form-data';
    f.action = 'https://formsubmit.co/' + CFG.emailPedidos;
    f.target = 'presuFrame';
    f.hidden = true;
    var campos = { _subject: 'Pedido a medida con archivo - ' + d.Nombre, _template: 'table', _captcha: 'false', Nombre: d.Nombre, Idea: d.Idea };
    Object.keys(campos).forEach(function (k) {
      var i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = campos[k]; f.appendChild(i);
    });
    // el input de archivo se mueve al form oculto, se envía y vuelve a su lugar
    var lugar = inputArchivo.parentNode, sig = inputArchivo.nextSibling;
    f.appendChild(inputArchivo);
    document.body.appendChild(f);
    f.submit();
    lugar.insertBefore(inputArchivo, sig);
    inputArchivo.value = '';
    document.body.removeChild(f);
  }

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

    var msg = '¡Hola LUATEC! Soy ' + d.Nombre + '.\n\n¿Podrás imprimir esto?:\n' + d.Idea;

    // WhatsApp: se abre en una pestaña nueva (en el celular, en la app)
    var url = 'https://wa.me/' + (CFG.whatsapp || '') + '?text=' + encodeURIComponent(msg);
    window.open(url, '_blank', 'noopener');
    nota.textContent = '¡Listo! Si WhatsApp no se abrió, escribinos al número que figura abajo.';

    // Copia por mail (opcional). Si adjuntó un archivo, va como adjunto del mail.
    var archivo = document.getElementById('presuArchivo');
    var conArchivo = archivo && archivo.files && archivo.files[0];
    if (CFG.emailPedidos && conArchivo) {
      enviarConArchivo(d);
      nota.textContent = '¡Listo! Tu archivo nos está llegando por mail. Si WhatsApp no se abrió, escribinos al número que figura abajo.';
    } else if (CFG.emailPedidos && window.fetch) {
      var datos = Object.assign({ _subject: 'Nuevo pedido de presupuesto - ' + d.Nombre, _template: 'table' }, d);
      fetch('https://formsubmit.co/ajax/' + encodeURIComponent(CFG.emailPedidos), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(datos)
      }).catch(function () {});
    }
  });
})();
