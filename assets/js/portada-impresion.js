/* =========================================================
   LUATEC · Portada "impresa en 3D"
   ---------------------------------------------------------
   Un pico de impresora imprime LUATEC capa por capa, de abajo
   hacia arriba. Después la palabra se achica, al lado se
   imprime la media luna (LUA de luna, TEC de tecnología)
   y la animación vuelve a empezar, como un video en loop.
   Sin librerías: solo canvas, liviano para el celular.

   Para cambiar el texto: TEXTO.
   Para que imprima más rápido o más lento: SEGUNDOS.
   Video de fondo opcional: assets/js/config.js → videoPortada.
   ========================================================= */
(function () {
  'use strict';

  var TEXTO = 'LUATEC';
  var SEGUNDOS = 6;              // lo que tarda en imprimir la palabra
  var SEGUNDOS_LUNA = 3;         // lo que tarda en imprimir la luna
  var ESPERA_FINAL = 3;          // segundos que queda el logo armado antes de repetir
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
  var memPalabra = document.createElement('canvas');   // capas ya impresas de LUATEC
  var memLuna = document.createElement('canvas');      // capas ya impresas de la luna

  var W, H, dpr, alto, tam, palabra, luna, destino, fases;
  var t = 0, ultimo = null, rafId = null, visible = true, listo = false;
  var anchoPrevio = 0, altoPrevio = 0;

  // ---------- Línea de tiempo (en segundos) ----------
  function armarFases() {
    var f = [], at = 0;
    function fase(nombre, dur) { f.push({ n: nombre, a: at, b: at + dur }); at += dur; }
    fase('palabra', SEGUNDOS);
    fase('salePalabra', 1);
    fase('pausa', 0.4);
    fase('achica', 1.2);
    fase('luna', SEGUNDOS_LUNA);
    fase('saleLuna', 1);
    fase('logo', ESPERA_FINAL);
    fase('borra', 0.8);
    f.total = at;
    return f;
  }

  // ---------- Corta una figura (máscara) en capas horizontales ----------
  function cortar(mascara) {
    var datos = mascara.getContext('2d').getImageData(0, 0, W, H).data;
    var capas = [], minX = W, maxX = 0, abajo = 0, arriba = H;
    for (var y = H - alto / 2; y > 0; y -= alto) {
      var fila = Math.round(y), tramos = [], x0 = -1;
      for (var x = 0; x < W; x++) {
        var lleno = datos[(fila * W + x) * 4 + 3] > 110;
        if (lleno && x0 < 0) x0 = x;
        if ((!lleno || x === W - 1) && x0 >= 0) { tramos.push([x0, x]); x0 = -1; }
      }
      if (tramos.length) {
        if (!capas.length) abajo = y + alto / 2;
        arriba = y - alto / 2;
        capas.push({ y: y, tramos: tramos, ida: capas.length % 2 === 0 });
        minX = Math.min(minX, tramos[0][0]);
        maxX = Math.max(maxX, tramos[tramos.length - 1][1]);
      }
    }
    return { capas: capas, x0: minX, x1: maxX, arriba: arriba, abajo: abajo, hechas: 0 };
  }

  function lienzoMascara() {
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    return c;
  }

  // ---------- Prepara todo según el tamaño de pantalla ----------
  function preparar() {
    var r = caja.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    [lienzo, memPalabra, memLuna].forEach(function (c) {
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    lienzo.style.width = W + 'px'; lienzo.style.height = H + 'px';

    // La palabra: en pantalla vertical (celular) va en dos renglones, LUA / TEC
    // En la portada en dos columnas, la palabra va en una caja: un renglón y alineada a la izquierda
    var enCaja = caja.classList.contains('impresion--caja') || !!caja.closest('.portada--split');
    var vertical = !enCaja && W / H < 0.9;
    var lineas = vertical ? [TEXTO.slice(0, 3), TEXTO.slice(3)] : [TEXTO];
    var mp = lienzoMascara(), m = mp.getContext('2d');
    var fuente = function (n) { return '800 ' + n + 'px Unbounded, "Space Grotesk", Arial, sans-serif'; };
    tam = 400;
    m.font = fuente(tam);
    var ancho = Math.max.apply(null, lineas.map(function (l) { return m.measureText(l).width; }));
    tam = tam * (W * (vertical ? 0.88 : 0.9)) / ancho;
    tam = Math.min(tam, H * (enCaja ? 0.62 : vertical ? 0.22 : 0.38));
    m.font = fuente(tam);
    m.fillStyle = '#fff'; m.textAlign = 'center'; m.textBaseline = 'middle';
    var salto = tam * 0.98;
    var centro = H * (enCaja ? 0.6 : vertical ? 0.38 : 0.44);
    var y0 = centro - (lineas.length - 1) * salto / 2;
    if (enCaja) { m.textAlign = 'left'; lineas.forEach(function (l, i) { m.fillText(l, 2, y0 + i * salto); }); }
    else lineas.forEach(function (l, i) { m.fillText(l, W / 2, y0 + i * salto); });

    alto = Math.max(3, Math.round(tam / 40));
    palabra = cortar(mp);

    // Dónde termina la palabra achicada y dónde va la luna (como en el logo)
    var pw = palabra.x1 - palabra.x0, ph = palabra.abajo - palabra.arriba;
    var pcx = (palabra.x0 + palabra.x1) / 2, pcy = (palabra.arriba + palabra.abajo) / 2;
    var esc, D, gap, lcx, lcy, ncx, ncy;
    if (!vertical) {
      esc = 0.6;
      D = ph * esc * 1.9;
      gap = D * 0.12;
      var total = D + gap + pw * esc;
      var izq = enCaja ? 2 : W / 2 - total / 2;
      lcx = izq + D / 2; lcy = pcy;
      ncx = izq + D + gap + pw * esc / 2; ncy = pcy;
    } else {
      esc = 0.72;
      D = Math.min(pw * esc * 0.62, H * 0.24);
      gap = D * 0.14;
      var totalV = D + gap + ph * esc;
      var arr = pcy - totalV / 2;
      lcx = W / 2; lcy = arr + D / 2;
      ncx = pcx; ncy = arr + D + gap + ph * esc / 2;
    }
    destino = { esc: esc, cx: pcx, cy: pcy, ncx: ncx, ncy: ncy };

    // La media luna: un círculo al que se le "muerde" otro
    var ml = lienzoMascara(), l = ml.getContext('2d');
    var R = D / 2;
    l.fillStyle = '#fff';
    l.beginPath(); l.arc(lcx, lcy, R, 0, Math.PI * 2); l.fill();
    l.globalCompositeOperation = 'destination-out';
    l.beginPath();
    if (!vertical) l.arc(lcx + R * 0.42, lcy - R * 0.1, R * 0.8, 0, Math.PI * 2);
    else l.arc(lcx + R * 0.36, lcy - R * 0.22, R * 0.8, 0, Math.PI * 2);
    l.fill();
    luna = cortar(ml);

    fases = armarFases();
    reiniciar();
  }

  function reiniciar() {
    t = 0;
    palabra.hechas = 0; luna.hechas = 0;
    [memPalabra, memLuna].forEach(function (c) { c.getContext('2d').clearRect(0, 0, W, H); });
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
    cp.tramos.forEach(function (tr) {
      var a = tr[0], b = tr[1];
      if (hasta != null) {
        if (cp.ida) { if (a >= hasta) return; b = Math.min(b, hasta); }
        else { if (b <= hasta) return; a = Math.max(a, hasta); }
      }
      redondo(c, a, top - .2, b - a, alto + .4, alto * 0.45);
    });
    c.shadowBlur = 0;
  }

  function redondo(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2));
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.fill();
  }

  // Imprime una pieza hasta la fracción f (0 a 1). Devuelve dónde está el pico.
  function imprimir(pieza, mem, f) {
    var n = Math.min(pieza.capas.length, f * pieza.capas.length);
    var actual = Math.floor(n);
    var mc = mem.getContext('2d');
    while (pieza.hechas < actual) { capa(mc, pieza.capas[pieza.hechas], null, false); pieza.hechas++; }
    if (actual >= pieza.capas.length) return null;
    var cp = pieza.capas[actual];
    var a = pieza.x0 - tam * 0.05, b = pieza.x1 + tam * 0.05, k = n - actual;
    var x = cp.ida ? a + (b - a) * k : b - (b - a) * k;
    return { cp: cp, x: x };
  }
  function completar(pieza, mem) { imprimir(pieza, mem, 1); }

  // ---------- Cama de impresión y cabezal ----------
  function cama(x0, x1, y, op) {
    if (op <= 0) return;
    var pad = tam * 0.12;
    var g = ctx.createLinearGradient(x0 - pad, 0, x1 + pad, 0);
    g.addColorStop(0, 'rgba(111,168,255,0)');
    g.addColorStop(.15, 'rgba(111,168,255,' + (.55 * op) + ')');
    g.addColorStop(.85, 'rgba(111,168,255,' + (.55 * op) + ')');
    g.addColorStop(1, 'rgba(111,168,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x0 - pad, y + alto * 0.6, x1 - x0 + pad * 2, Math.max(2, alto * 0.4));
  }

  function cabezal(x, yPunta, opacidad) {
    if (opacidad <= 0) return;
    var s = Math.max(0.55, tam / 260);
    ctx.save();
    ctx.globalAlpha = opacidad;
    ctx.fillStyle = 'rgba(255,255,255,.10)';                       // riel (eje X)
    ctx.fillRect(0, yPunta - 72 * s, W, 4 * s);
    ctx.translate(x, yPunta);
    ctx.fillStyle = '#11184a';                                     // cuerpo
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); rr(-26 * s, -82 * s, 52 * s, 44 * s, 8 * s); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.22)';                     // ranuras del ventilador
    for (var i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(-14 * s, (-60 + i * 8) * s); ctx.lineTo(14 * s, (-60 + i * 8) * s); ctx.stroke();
    }
    ctx.fillStyle = ACENTO;                                        // bloque calefactor
    ctx.fillRect(-13 * s, -38 * s, 26 * s, 14 * s);
    ctx.fillStyle = '#d7dcea';                                     // pico
    ctx.beginPath();
    ctx.moveTo(-8 * s, -24 * s); ctx.lineTo(8 * s, -24 * s); ctx.lineTo(2.5 * s, -3 * s); ctx.lineTo(-2.5 * s, -3 * s);
    ctx.closePath(); ctx.fill();
    var b = ctx.createRadialGradient(0, 0, 0, 0, 0, 16 * s);       // brillo en la punta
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

  function suave(k) { k = Math.max(0, Math.min(1, k)); return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }

  // Dibuja la palabra (achicada en la fracción k)
  function dibujarPalabra(k, alfa) {
    var e = 1 + (destino.esc - 1) * k;
    var cx = destino.cx + (destino.ncx - destino.cx) * k;
    var cy = destino.cy + (destino.ncy - destino.cy) * k;
    ctx.save();
    ctx.globalAlpha = alfa;
    ctx.setTransform(dpr * e, 0, 0, dpr * e, dpr * (cx - destino.cx * e), dpr * (cy - destino.cy * e));
    ctx.drawImage(memPalabra, 0, 0, W, H);
    ctx.restore();
  }

  function dibujarLuna(alfa, brillo) {
    ctx.save();
    ctx.globalAlpha = alfa;
    if (brillo > 0) { ctx.shadowColor = ACENTO; ctx.shadowBlur = brillo * tam * 0.25; }
    ctx.drawImage(memLuna, 0, 0, W, H);
    ctx.restore();
  }

  // ---------- Un cuadro de la animación ----------
  function cuadro(tt) {
    var fase = fases[0];
    for (var i = 0; i < fases.length; i++) if (tt >= fases[i].a) fase = fases[i];
    var k = Math.min(1, (tt - fase.a) / (fase.b - fase.a));
    var n = fase.n;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    var pico = null, alfa = 1, achique = 0, lunaAlfa = 0, brillo = 0;
    if (n === 'palabra') pico = imprimir(palabra, memPalabra, k);
    else completar(palabra, memPalabra);

    if (n === 'achica') achique = suave(k);
    if (['luna', 'saleLuna', 'logo', 'borra'].indexOf(n) >= 0) { achique = 1; lunaAlfa = 1; }
    if (n === 'luna') pico = imprimir(luna, memLuna, k);
    if (n === 'saleLuna' || n === 'logo' || n === 'borra') completar(luna, memLuna);
    if (n === 'logo') brillo = 0.5 + 0.5 * Math.sin(k * Math.PI * 2 * (ESPERA_FINAL / 2.5) - Math.PI / 2);
    if (n === 'borra') { alfa = 1 - k; lunaAlfa = 1 - k; }

    // Cama debajo de lo que se está imprimiendo
    if (n === 'palabra' || n === 'salePalabra' || n === 'pausa') cama(palabra.x0, palabra.x1, palabra.abajo, 1);
    if (n === 'achica') cama(palabra.x0, palabra.x1, palabra.abajo, 1 - k);
    if (n === 'luna') cama(luna.x0, luna.x1, luna.abajo, Math.min(1, k * 4));
    if (n === 'saleLuna') cama(luna.x0, luna.x1, luna.abajo, 1 - k);

    dibujarPalabra(achique, alfa);
    if (lunaAlfa > 0) dibujarLuna(lunaAlfa, brillo);

    if (pico) {
      capa(ctx, pico.cp, pico.x, true);
      cabezal(pico.x, pico.cp.y - alto / 2, 1);
    }
    // El cabezal sube y se va al terminar cada pieza
    if (n === 'salePalabra' || n === 'saleLuna') {
      var pz = n === 'salePalabra' ? palabra : luna;
      var ult = pz.capas[pz.capas.length - 1];
      var desde = ult.ida ? pz.x1 + tam * 0.05 : pz.x0 - tam * 0.05;
      cabezal(desde + (W + 80 - desde) * k * k, ult.y - alto / 2 - k * tam * 0.6, 1 - k);
    }
  }

  function bucle(ahora) {
    rafId = null;
    if (!visible) return;
    if (ultimo != null) t += Math.min(0.1, (ahora - ultimo) / 1000);
    ultimo = ahora;
    if (t >= fases.total) reiniciar();
    cuadro(t);
    rafId = requestAnimationFrame(bucle);
  }

  function arrancar() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    preparar();
    if (!palabra.capas.length) return;
    if (quieto) {                          // sin animación: el logo armado y quieto
      var fl = fases.filter(function (f) { return f.n === 'logo'; })[0];
      cuadro(fl.a);
      return;
    }
    ultimo = null;
    rafId = requestAnimationFrame(bucle);
  }

  // No gastar batería cuando la portada no se ve
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      visible = e[0].isIntersecting;
      if (visible && listo && !quieto && !rafId) { ultimo = null; rafId = requestAnimationFrame(bucle); }
    }).observe(caja);
  }

  // Espera la tipografía (máximo 1,5 s) para que las letras salgan bien
  function empezar() {
    if (listo) return;
    listo = true; anchoPrevio = innerWidth; altoPrevio = innerHeight;
    arrancar();
  }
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
    espera = setTimeout(arrancar, 200);
  });
})();
