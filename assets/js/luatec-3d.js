/* =========================================================
   LUATEC · Efecto 3D "vidrio líquido"
   ---------------------------------------------------------
   Dibuja una burbuja de vidrio que se deforma, gira y sigue
   el mouse, con la palabra LUATEC detrás (se ve refractada
   a través del vidrio). Usa Three.js (cargado desde CDN).

   Para cambiar el texto de fondo: editá TEXTO_FONDO.
   Para cambiar el color del brillo: editá COLOR_BRILLO.
   ========================================================= */
(function () {
  'use strict';

  var TEXTO_FONDO = 'LUATEC';
  var COLOR_BRILLO = '#4FA3FF';

  var contenedor = document.getElementById('glass3d');
  if (!contenedor) return;

  // ---------- Portada a pantalla completa ----------
  // Mide el encabezado para que la portada ocupe justo lo que queda de pantalla.
  var portada = contenedor.closest('.portada');
  function medirArriba() {
    var h = 0;
    var cab = document.querySelector('.site-header');
    var aviso = document.querySelector('.aviso-top');
    if (cab) h += cab.offsetHeight;
    if (aviso) h += aviso.offsetHeight;
    document.documentElement.style.setProperty('--top-h', h + 'px');
  }
  medirArriba();
  window.addEventListener('resize', medirArriba);

  // Video de fondo opcional (assets/js/config.js → videoPortada)
  var conf = window.LUATEC_CONFIG || {};
  var video = null;
  if (portada && conf.videoPortada) {
    video = document.createElement('video');
    video.className = 'portada__video';
    video.src = conf.videoPortada;
    video.muted = true; video.loop = true; video.autoplay = true;
    video.setAttribute('playsinline', ''); video.setAttribute('muted', '');
    video.setAttribute('aria-hidden', 'true');
    portada.insertBefore(video, portada.firstChild);
    var p = video.play(); if (p && p.catch) p.catch(function () {});
  }

  var reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Si no hay Three.js o WebGL, se queda el blob hecho en CSS (fallback).
  if (!window.THREE || !soportaWebGL()) {
    contenedor.classList.add('glass3d--fallback');
    if (video) contenedor.style.background = 'transparent';
    return;
  }
  // Con WebGL el video se dibuja adentro de la escena (borroso y refractado por la burbuja)
  if (video) video.classList.add('portada__video--fuente');
  var pantallaCompleta = contenedor.classList.contains('glass3d--full');

  var THREE = window.THREE;
  var ancho = contenedor.clientWidth;
  var alto = contenedor.clientHeight;
  var dpr = Math.min(window.devicePixelRatio || 1, pantallaCompleta ? 1.5 : 2);

  // ---------- Escena, cámara y render ----------
  var escena = new THREE.Scene();
  var camara = new THREE.PerspectiveCamera(35, ancho / alto, 0.1, 100);
  camara.position.set(0, 0, 7);

  var render = new THREE.WebGLRenderer({ antialias: true });
  render.setPixelRatio(dpr);
  render.setSize(ancho, alto);
  contenedor.appendChild(render.domElement);

  // Lo que está "detrás" del vidrio se dibuja primero en esta textura,
  // y la burbuja la lee deformada: así se ve la refracción.
  var detras = new THREE.WebGLRenderTarget(ancho * dpr, alto * dpr);

  // ---------- Fondo con la palabra LUATEC ----------
  var lienzoFondo = document.createElement('canvas');
  var texturaFondo = new THREE.CanvasTexture(lienzoFondo);
  var fondo = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: texturaFondo })
  );
  fondo.position.z = -1.6;
  escena.add(fondo);
  ajustarFondo();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustarFondo);

  // ---------- La burbuja de vidrio ----------
  var geometria = new THREE.IcosahedronGeometry(1.05, 40);
  var posiciones = geometria.attributes.position;
  var original = Float32Array.from(posiciones.array);
  var colorBrillo = new THREE.Color(COLOR_BRILLO);

  var vidrio = new THREE.ShaderMaterial({
    uniforms: {
      tDetras: { value: detras.texture },
      uBrillo: { value: new THREE.Vector3(colorBrillo.r, colorBrillo.g, colorBrillo.b) }
    },
    vertexShader: [
      'varying vec3 vN; varying vec3 vP; varying vec4 vC;',
      'void main(){',
      '  vec4 mv = modelViewMatrix * vec4(position,1.0);',
      '  vN = normalize(normalMatrix * normal); vP = mv.xyz;',
      '  gl_Position = projectionMatrix * mv; vC = gl_Position;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform sampler2D tDetras; uniform vec3 uBrillo;',
      'varying vec3 vN; varying vec3 vP; varying vec4 vC;',
      'void main(){',
      '  vec3 n = normalize(vN); vec3 v = normalize(-vP);',
      '  vec2 uv = vC.xy / vC.w * 0.5 + 0.5;',
      '  float fres = pow(1.0 - max(dot(n, v), 0.0), 2.6);',
      '  vec2 off = n.xy * (0.05 + 0.16 * fres);',
      // refracción con un toque de arcoíris en los bordes
      '  vec3 col;',
      '  col.r = texture2D(tDetras, uv - off * 1.00).r;',
      '  col.g = texture2D(tDetras, uv - off * 1.06).g;',
      '  col.b = texture2D(tDetras, uv - off * 1.12).b;',
      '  col *= 0.94;',
      '  vec3 L1 = normalize(vec3(0.6, 0.7, 0.8)); vec3 L2 = normalize(vec3(-0.7, -0.5, 0.6));',
      '  float s1 = pow(max(dot(n, normalize(L1 + v)), 0.0), 140.0);',
      '  float s2 = pow(max(dot(n, normalize(L2 + v)), 0.0), 60.0);',
      '  col += vec3(1.0) * s1 * 1.3 + uBrillo * s2 * 0.8;',
      '  col += mix(vec3(0.85), uBrillo, 0.35) * fres * 0.75;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n')
  });

  var burbuja = new THREE.Mesh(geometria, vidrio);
  escena.add(burbuja);
  ajustarFondo();

  // ---------- Interacción con el mouse ----------
  var mouse = { x: 0, y: 0 };
  var objetivo = { x: 0, y: 0 };
  window.addEventListener('pointermove', function (e) {
    var r = contenedor.getBoundingClientRect();
    objetivo.x = Math.max(-1.5, Math.min(1.5, ((e.clientX - r.left) / r.width - 0.5) * 2));
    objetivo.y = Math.max(-1.5, Math.min(1.5, ((e.clientY - r.top) / r.height - 0.5) * 2));
  });

  // ---------- Animación ----------
  var reloj = new THREE.Clock();
  var visible = true;
  var v = new THREE.Vector3();

  function deformar(t) {
    for (var i = 0; i < posiciones.count; i++) {
      v.set(original[i * 3], original[i * 3 + 1], original[i * 3 + 2]).normalize();
      // Suma de ondas: da la forma "líquida" que se va moviendo
      var onda =
        0.22 * Math.sin(v.x * 2.1 + t * 0.9) * Math.cos(v.y * 1.7 + t * 0.7) +
        0.14 * Math.sin(v.z * 3.0 + t * 1.3) +
        0.08 * Math.sin((v.x + v.y) * 4.0 - t * 1.1);
      v.multiplyScalar(1.05 * (1 + onda));
      posiciones.setXYZ(i, v.x, v.y, v.z);
    }
    posiciones.needsUpdate = true;
    geometria.computeVertexNormals();
  }

  function dibujar() {
    burbuja.visible = false;
    render.setRenderTarget(detras);
    render.render(escena, camara);
    render.setRenderTarget(null);
    burbuja.visible = true;
    render.render(escena, camara);
  }

  function animar() {
    requestAnimationFrame(animar);
    if (!visible) return;
    var t = reducirMovimiento ? 0 : reloj.getElapsedTime();

    mouse.x += (objetivo.x - mouse.x) * 0.05;
    mouse.y += (objetivo.y - mouse.y) * 0.05;

    if (!reducirMovimiento) deformar(t);
    if (video && video.readyState >= 2) dibujarFondo();

    // En pantalla completa la burbuja recorre la palabra de punta a punta
    var recorrido = pantallaCompleta ? anchoVisible() * 0.3 : 0.3;
    burbuja.rotation.y = t * 0.25 + mouse.x * 0.6;
    burbuja.rotation.x = Math.sin(t * 0.3) * 0.3 + mouse.y * 0.4;
    burbuja.position.x = mouse.x * 0.6 + Math.sin(t * 0.35) * recorrido;
    burbuja.position.y = -mouse.y * 0.4 + Math.cos(t * 0.6) * 0.2 + (!pantallaCompleta ? 0 : (camara.aspect < 0.9 ? 0.9 : 0.2));

    dibujar();
  }

  deformar(0);
  animar();

  // No gastar batería cuando el hero no está en pantalla
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entradas) {
      visible = entradas[0].isIntersecting;
    }).observe(contenedor);
  }

  window.addEventListener('resize', function () {
    ancho = contenedor.clientWidth;
    alto = contenedor.clientHeight;
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
    render.setSize(ancho, alto);
    detras.setSize(ancho * dpr, alto * dpr);
    ajustarFondo();
  });

  // Dibuja el degradé + el texto y estira el plano para que llene el panel
  function ajustarFondo() {
    var distancia = camara.position.z - fondo.position.z;
    var h = 2 * distancia * Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    var w = h * camara.aspect;
    fondo.scale.set(w, h, 1);

    // Tamaño de la burbuja según la pantalla (en celular, más chica)
    if (pantallaCompleta && burbuja) burbuja.scale.setScalar(Math.max(0.62, Math.min(1.12, camara.aspect * 0.8)));

    var c = lienzoFondo;
    var base = pantallaCompleta ? 1600 : 1024;
    if (camara.aspect >= 1) { c.width = base; c.height = Math.round(base / camara.aspect); }
    else { c.height = base; c.width = Math.round(base * camara.aspect); }
    dibujarFondo();
  }

  function anchoVisible() {
    var h = 2 * camara.position.z * Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    return h * camara.aspect;
  }

  function dibujarFondo() {
    var c = lienzoFondo;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(c.width * 0.3, c.height * 0.2, 0, c.width * 0.3, c.height * 0.2, c.width * 1.1);
    g.addColorStop(0, '#16246e');
    g.addColorStop(0.55, '#050a33');
    g.addColorStop(1, '#000000');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);

    // Video borroso detrás de la palabra (si hay)
    if (video && video.readyState >= 2) {
      var vw = video.videoWidth, vh = video.videoHeight;
      var esc = Math.max(c.width / vw, c.height / vh) * 1.08;
      ctx.save();
      ctx.filter = 'blur(' + Math.round(c.width / 90) + 'px) brightness(.5) saturate(1.2)';
      ctx.drawImage(video, (c.width - vw * esc) / 2, (c.height - vh * esc) / 2, vw * esc, vh * esc);
      ctx.restore();
    }

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var fuente = '800 TAMpx Unbounded, "Space Grotesk", sans-serif';
    // Pantalla vertical (celular): LUA / TEC en dos renglones, bien grande
    var lineas = (pantallaCompleta && camara.aspect < 0.9)
      ? [TEXTO_FONDO.slice(0, 3), TEXTO_FONDO.slice(3)] : [TEXTO_FONDO];
    var tam = 400;
    ctx.font = fuente.replace('TAM', tam);
    var medida = Math.max.apply(null, lineas.map(function (l) { return ctx.measureText(l).width; }));
    tam = tam * ((c.width * (pantallaCompleta ? 0.9 : 0.86)) / medida);
    if (lineas.length > 1) tam = Math.min(tam, c.height * 0.24);
    ctx.font = fuente.replace('TAM', tam);
    var alto = tam * 0.98;
    var y0 = c.height * (!pantallaCompleta ? 0.5 : (lineas.length > 1 ? 0.37 : 0.45)) - (lineas.length - 1) * alto / 2;
    lineas.forEach(function (l, i) { ctx.fillText(l, c.width / 2, y0 + i * alto); });
    texturaFondo.needsUpdate = true;
  }

  // ---------- Ayudantes ----------
  function soportaWebGL() {
    try {
      var c = document.createElement('canvas');
      return !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
    } catch (e) { return false; }
  }

})();
