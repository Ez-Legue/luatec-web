/* =========================================================
   LUATEC · Portada "impresa en 3D"
   ---------------------------------------------------------
   Un pico de impresora recorre la pantalla y va imprimiendo
   la palabra LUATEC capa por capa, de abajo hacia arriba.
   Sin librerías: solo canvas, liviano para el celular.

   Para cambiar el texto: TEXTO.
   Para que imprima más rápido o más lento: SEGUNDOS.
   Video de fondo opcional: assets/js/config.js → videoPortada.
   ========================================================= */
(function () {
  'use strict';

  var TEXTO = 'LUATEC';
  var SEGUNDOS = 6.5;            // lo que tarda en imprimir toda la palabra
  var ACENTO = '#6FA8FF';        // brillo del filamento caliente

  var portada = document.querySelector('.portada');
  var caja = document.getElementById('impresion');
  if (!portada || !caja) return;

  // ---------- La portada ocupa lo que queda de pantalla ----------
  function medirArriba() {
    var h = 0;
    var cab = document.querySelector('.site-header');
    var aviso = document.querySelector('.aviso-top');
    if (cab) h += cab.offsetHeight;
    if (aviso) h += aviso.offsetHeight;
    document.documentElement.style.setProperty('--top-h', h + 'px');
  }
  medirArriba();

  // ---------- Video de fondo opcional ----------
  var conf = window.LUATEC_CONFIG || {};
  if (conf.videoPortada) {
    var video = document.createElement('video');
    video.className = 'portada__video';
    video.src = conf.videoPortada;
    video.muted = true; video.loop = true; video.autoplay = true;
    video.setAttribute('playsinline', ''); video.setAttribute('muted', '');
    video.setAttribute('aria-hidden', 'true');
    portada.insertBefore(video, portada.firstChild);
    var pr = video.play(); if (pr && pr.catch) pr.catch(function () {});
    portada.classList.add('portada--video');
  }

  var lienzo = document.createElement('canvas');
  var ctx = lienzo.getContext && lienzo.getContext('2d');
  if (!ctx) return;                       // navegador muy viejo: queda el texto CSS
  caja.appendChild(lienzo);
  caja.classList.add('impresion--lista');

  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cache = document.createElement('canvas');   // capas ya impresas
  var cctx = cache.getContext('2d');

  var W, H, dpr, capas, alto, tam, caja0, inicio, terminado, rafId, anchoPrevio = 0, altoPrevio = 0;
  var hechas = 0;

  // ---------- Prepara la palabra y la corta en capas ----------
  function preparar() {
    var r = caja.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    [lienzo, cache].forEach(function (c) {
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    });
    lienzo.style.width = W + 'px'; lienzo.style.height = H + 'px';
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cctx.clearRect(0, 0, W, H);

    // En pantalla vertical (celular) va en dos renglones: LUA / TEC
    var vertical = W / H < 0.9;
    var lineas = vertical ? [TEXTO.slice(0, 3), TEXTO.slice(3)] : [TEXTO];

    var mascara = document.createElement('canvas');
    mascara.width = W; mascara.height = H;
    var m = mascara.getContext('2d');
    var fuente = function (t) { return '800 ' + t + 'px Unbounded, "Space Grotesk", Arial, sans-serif'; };
    tam = 400;
    m.font = fuente(tam);
    var ancho = Math.max.apply(null, lineas.map(function (l) { return m.measureText(l).width; }));
    tam = tam * (W * (vertical ? 0.88 : 0.9)) / ancho;
    tam = Math.min(tam, H * (vertical ? 0.22 : 0.38));
    m.font = fuente(tam);
    m.fillStyle = '#fff';
    m.textAlign = 'center';
    m.textBaseline = 'middle';
    var salto = tam * 0.98;
    var centro = H * (vertical ? 0.38 : 0.44);
    var y0 = centro - (lineas.length - 1) * salto / 2;
    lineas.forEach(function (l, i) { m.fillText(l, W / 2, y0 + i * salto); });

    // Recorre la máscara de abajo hacia arriba, una capa por vez
    var datos = m.getImageData(0, 0, W, H).data;
    alto = Math.max(3, Math.round(tam / 40));     // alto de capa en pantalla
    capas = [];
    var minX = W, maxX = 0, abajo = 0;
    for (var y = H - alto / 2; y > 0; y -= alto) {
      var fila = Math.round(y), tramos = [], x0 = -1;
      for (var x = 0; x < W; x++) {
        var lleno = datos[(fila * W + x) * 4 + 3] > 110;
        if (lleno && x0 < 0) x0 = x;
        if ((!lleno || x === W - 1) && x0 >= 0) { tramos.push([x0, x]); x0 = -1; }
      }
      if (tramos.length) {
        if (!capas.length) abajo = y + alto / 2;
        capas.push({ y: y, tramos: tramos, ida: capas.length % 2 === 0 });
        minX = Math.min(minX, tramos[0][0]);
        maxX = Math.max(maxX, tramos[tramos.length - 1][1]);
      }
    }
    caja0 = { x0: minX, x1: maxX, abajo: abajo };
    hechas = 0;
    terminado = false;
    inicio = null;
  }

  // ---------- Dibujo de una capa (o parte de ella) ----------
  function capa(c, cp, hasta, caliente) {
    var top = cp.y - alto / 2;
    var g = c.createLinearGradient(0, top, 0, top + alto);
    if (caliente) {
      g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#d9e7ff'); g.addColorStop(1, '#8fb4ff');
    } else {
      g.addColorStop(0, '#ffffff'); g.addColorStop(.6, '#eef2fb'); g.addColorStop(1, '#b7c3e2');
    }
    c.fillStyle = g;
    if (caliente) { c.shadowColor = ACENTO; c.shadowBlur = alto * 2.5; }
    cp.tramos.forEach(function (t) {
      var a = t[0], b = t[1];
      if (hasta != null) {
        if (cp.ida) { if (a >= hasta) return; b = Math.min(b, hasta); }
        else { if (b <= hasta) return; a = Math.max(a, hasta); }
      }
      redondo(c, a, top - .2, b - a, alto + .4, alto * 0.45);
    });
    c.shadowBlur = 0;
  }

  function redondo(c, x, y, w, h, r) {
    r = Math.min(r, w / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.fill();
  }

  // ---------- Cama de impresión y cabezal ----------
  function cama() {
    var y = caja0.abajo + alto * 0.6;
    var pad = tam * 0.12;
    var g = ctx.createLinearGradient(caja0.x0 - pad, 0, caja0.x1 + pad, 0);
    g.addColorStop(0, 'rgba(111,168,255,0)');
    g.addColorStop(.15, 'rgba(111,168,255,.55)');
    g.addColorStop(.85, 'rgba(111,168,255,.55)');
    g.addColorStop(1, 'rgba(111,168,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(caja0.x0 - pad, y, caja0.x1 - caja0.x0 + pad * 2, Math.max(2, alto * 0.4));
  }

  function cabezal(x, yPunta, opacidad) {
    var s = Math.max(0.55, tam / 260);
    ctx.save();
    ctx.globalAlpha = opacidad;
    // Riel (eje X) de lado a lado
    var riel = yPunta - 70 * s;
    ctx.fillStyle = 'rgba(255,255,255,.10)';
    ctx.fillRect(0, riel - 2 * s, W, 4 * s);
    // Bloque del cabezal
    ctx.translate(x, yPunta);
    ctx.fillStyle = '#11184a';
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    rr(-26 * s, -82 * s, 52 * s, 44 * s, 8 * s);
    ctx.fill(); ctx.stroke();
    // Ventilador (ranuras)
    ctx.strokeStyle = 'rgba(255,255,255,.22)';
    for (var i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(-14 * s, (-60 + i * 8) * s); ctx.lineTo(14 * s, (-60 + i * 8) * s); ctx.stroke();
    }
    // Bloque calefactor (acento)
    ctx.fillStyle = ACENTO;
    ctx.fillRect(-13 * s, -38 * s, 26 * s, 14 * s);
    // Pico
    ctx.fillStyle = '#d7dcea';
    ctx.beginPath();
    ctx.moveTo(-8 * s, -24 * s); ctx.lineTo(8 * s, -24 * s); ctx.lineTo(2.5 * s, -3 * s); ctx.lineTo(-2.5 * s, -3 * s);
    ctx.closePath(); ctx.fill();
    // Brillo en la punta
    var b = ctx.createRadialGradient(0, 0, 0, 0, 0, 16 * s);
    b.addColorStop(0, 'rgba(111,168,255,.9)'); b.addColorStop(1, 'rgba(111,168,255,0)');
    ctx.fillStyle = b;
    ctx.beginPath(); ctx.arc(0, 0, 16 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    function rr(x0, y0, w, h, r) {
      ctx.moveTo(x0 + r, y0);
      ctx.arcTo(x0 + w, y0, x0 + w, y0 + h, r);
      ctx.arcTo(x0 + w, y0 + h, x0, y0 + h, r);
      ctx.arcTo(x0, y0 + h, x0, y0, r);
      ctx.arcTo(x0, y0, x0 + w, y0, r);
    }
  }

  // ---------- Animación ----------
  function cuadro(ahora) {
    rafId = null;
    if (inicio == null) inicio = ahora;
    var t = (ahora - inicio) / 1000;
    var porCapa = SEGUNDOS / capas.length;
    var n = Math.min(capas.length, t / porCapa);
    var actual = Math.floor(n);

    // Pasa a la "memoria" las capas que ya se terminaron
    while (hechas < actual) { capa(cctx, capas[hechas], null, false); hechas++; }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    cama();
    ctx.drawImage(cache, 0, 0, W, H);

    if (actual < capas.length) {
      var cp = capas[actual];
      var f = n - actual;
      var a = caja0.x0 - tam * 0.05, b = caja0.x1 + tam * 0.05;
      var x = cp.ida ? a + (b - a) * f : b - (b - a) * f;
      capa(ctx, cp, x, true);
      cabezal(x, cp.y - alto / 2, 1);
      rafId = requestAnimationFrame(cuadro);
    } else {
      // Terminó: el cabezal sube y se va
      var fin = t - SEGUNDOS;
      if (fin < 1.2) {
        var ult = capas[capas.length - 1];
        var k = fin / 1.2;
        cabezal(caja0.x1 + (W - caja0.x1) * k * k, ult.y - alto / 2 - k * tam * 0.6, 1 - k);
        rafId = requestAnimationFrame(cuadro);
      } else {
        terminado = true;
      }
    }
  }

  function todoImpreso() {
    capas.forEach(function (cp) { capa(cctx, cp, null, false); });
    hechas = capas.length;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    cama();
    ctx.drawImage(cache, 0, 0, W, H);
    terminado = true;
  }

  function arrancar() {
    if (rafId) cancelAnimationFrame(rafId);
    preparar();
    if (!capas.length) return;
    if (quieto) todoImpreso();
    else rafId = requestAnimationFrame(cuadro);
  }

  // Espera la tipografía (máximo 1,5 s) para que las letras salgan bien
  var listo = false;
  function empezar() { if (listo) return; listo = true; anchoPrevio = innerWidth; altoPrevio = innerHeight; arrancar(); }
  if (document.fonts && document.fonts.load) {
    document.fonts.load('800 100px Unbounded').then(empezar, empezar);
    setTimeout(empezar, 1500);
  } else {
    empezar();
  }

  // Si cambia el tamaño de verdad (no la barra del navegador del celu), se rearma
  var espera;
  window.addEventListener('resize', function () {
    medirArriba();
    if (!listo) return;
    if (innerWidth === anchoPrevio && Math.abs(innerHeight - altoPrevio) < 140) return;
    anchoPrevio = innerWidth; altoPrevio = innerHeight;
    clearTimeout(espera);
    espera = setTimeout(function () {
      var yaEstaba = terminado;
      if (rafId) cancelAnimationFrame(rafId);
      preparar();
      if (yaEstaba || quieto) todoImpreso(); else rafId = requestAnimationFrame(cuadro);
    }, 200);
  });
})();
