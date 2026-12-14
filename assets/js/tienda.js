/* =========================================================
   LUATEC · Tienda (catálogo, ficha de producto y carrito)
   ---------------------------------------------------------
   Lee productos/productos.js, arma la tienda y el carrito.
   Al confirmar, abre WhatsApp con el pedido ya escrito y
   dirigido a tu número (assets/js/config.js).
   La web no cobra nada: el pago lo coordinás por WhatsApp.
   No hace falta tocar este archivo para agregar productos.
   ========================================================= */
(function () {
  'use strict';

  var CFG = window.LUATEC_CONFIG || {};
  var COLORES = window.LUATEC_COLORES || {};
  var IMG = 'productos/imagenes/';
  var SIN_IMAGEN = IMG + 'sin-imagen.svg';
  var CLAVE = 'luatec-carrito-v2';

  // ---------- Productos ----------
  var CAMPOS_VISTA = {
    nombre3d: [
      { k: 'nombre', l: 'Nombre', ej: 'Sofi', max: 20 }
    ],
    chapita: [
      { k: 'nombre', l: 'Nombre de tu mascota', ej: 'Bella', max: 10 }
    ],
    nacimiento: [
      { k: 'nombre', l: 'Nombre del bebé', ej: 'Mila', max: 14 },
      { k: 'fecha', l: 'Fecha', ej: '14/10/2026', max: 12 },
      { k: 'hora', l: 'Hora', ej: '08:24', max: 6 },
      { k: 'peso', l: 'Peso', ej: '3,180 kg', max: 9 },
      { k: 'medida', l: 'Medida', ej: '51 cm', max: 7 }
    ],
    cartel: [
      { k: 'nombre', l: 'Texto principal', ej: 'Taller de Sofi', max: 22 },
      { k: 'sub', l: 'Texto chico (opcional)', ej: 'Hecho a mano', max: 26 }
    ]
  };
  var FUENTES = [
    { n: 'Cursiva', f: "'Dancing Script', 'Segoe Script', cursive", w: 700 },
    { n: 'Moderna', f: "'Unbounded', 'Arial Black', sans-serif", w: 800 },
    { n: 'Simple', f: "'Manrope', Arial, sans-serif", w: 700 }
  ];
  // Nombres y letras: la letra grande va en imprenta y el nombre en cursiva
  var FUENTES_LETRA = [
    { n: 'Moderna', f: "'Unbounded', 'Arial Black', sans-serif", w: 800 },
    { n: 'Clásica', f: "'Playfair Display', Georgia, serif", w: 900 },
    { n: 'Alta', f: "'Anton', Impact, sans-serif", w: 400 }
  ];
  var FUENTES_NOMBRE = [
    { n: 'Elegante', f: "'Dancing Script', 'Segoe Script', cursive", w: 700 },
    { n: 'Redondita', f: "'Pacifico', 'Segoe Script', cursive", w: 400 },
    { n: 'Fina', f: "'Great Vibes', 'Segoe Script', cursive", w: 400 }
  ];
  var COLORES_LETRA = ['Blanco', 'Negro', 'Rosa', 'Celeste', 'Amarillo', 'Verde', 'Violeta', 'Rojo', 'Azul', 'Dorado'];

  var TIPO_MOD = { modelo: ['Modelo', 'el modelo', 'un modelo'], medida: ['Medida', 'la medida', 'una medida'], forma: ['Forma', 'la forma', 'una forma'], cantidad: ['Cantidad', 'la cantidad', 'una cantidad'] };
  var productos = (window.LUATEC_PRODUCTOS || [])
    .filter(function (p) { return p && p.nombre && p.visible !== false; })
    .map(function (p, i) {
      var fotos = (p.fotos && p.fotos.length ? p.fotos : (p.imagen ? [p.imagen] : [])).filter(Boolean);
      return {
        id: slug(p.nombre),
        orden: i,
        nombre: p.nombre,
        categoria: p.categoria || 'Otros',
        tambienEn: Array.isArray(p.tambienEn) ? p.tambienEn : [],
        descripcion: p.descripcion || '',
        material: p.material || '',
        medidas: p.medidas || '',
        precio: tienePrecio(p.precio) ? Number(p.precio) : null,
        desde: !!p.desde,
        fotos: fotos.length ? fotos : ['sin-imagen.svg'],
        colores: Array.isArray(p.colores) ? p.colores.filter(Boolean) : [],
        personalizable: !!p.personalizable,
        pideFoto: !!p.pideFoto,
        ilustrativa: !!p.ilustrativa,
        ejemplo: p.ejemplo || '',
        nombreColor: p.nombreColor || 'Color',
        fotosColor: p.fotosColor || {},
        vistaPrevia: ['nombre3d', 'chapita', 'nacimiento', 'cartel'].indexOf(p.vistaPrevia) !== -1 ? p.vistaPrevia : '',
        modelos: Array.isArray(p.modelos) ? p.modelos.filter(function (m) { return m && m.nombre; }) : [],
        tipoModelo: TIPO_MOD[p.tipoModelo] ? p.tipoModelo : ((p.modelos || []).some(function (m) { return m && m.foto; }) ? 'modelo' : 'medida'),
        nuevo: !!p.nuevo,
        proximamente: !!p.proximamente,
        pedidoDirecto: !!p.pedidoDirecto,
        porMayor: !!p.porMayor,
        textoLabel: p.textoLabel || '',
        campos: Array.isArray(p.campos) ? p.campos.filter(Boolean) : [],
        destacado: !!p.destacado
      };
    });
  var porId = {};
  productos.forEach(function (p) { porId[p.id] = p; });
  // Los personalizados van en la tienda, con su propio filtro
  var PERSO = 'Personalizados';
  var catalogo = productos.slice();
  // Un producto puede aparecer también en otro filtro (tambienEn: ["Personalizados"])
  function enCat(p, c) { return p.categoria === c || p.tambienEn.indexOf(c) !== -1; }
  var personalizados = productos.filter(function (p) { return enCat(p, PERSO); });

  var items = leer();
  var estado = { cat: 'Todos', busqueda: '', orden: 'destacados' };

  // ---------- Elementos ----------
  var grilla = document.getElementById('catalogo');
  var filtros = document.getElementById('catalogoFiltros');
  var buscador = document.getElementById('catalogoBuscar');
  var ordenSel = document.getElementById('catalogoOrden');
  var contador = document.getElementById('catalogoCuenta');
  var destacadoHero = document.getElementById('heroDestacado');

  // ---------- Catálogo ----------
  if (grilla) {
    if (!catalogo.length) {
      grilla.innerHTML = '<p class="tienda__vacio">Pronto vas a ver nuestros productos acá.</p>';
    } else {
      armarFiltros();
      pintar();
      grilla.addEventListener('click', function (e) {
        var b = e.target.closest('[data-agregar]');
        if (b) {
          e.stopPropagation();
          var p = porId[b.getAttribute('data-agregar')];
          // Si hay que elegir color o personalizar, abre la ficha
          if (p.colores.length > 1 || p.personalizable) abrirFicha(p.id);
          else agregar(p, p.colores[0] || '', '', 1);
          return;
        }
        var card = e.target.closest('[data-ficha]');
        if (card) abrirFicha(card.getAttribute('data-ficha'));
      });
      grilla.addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-ficha]')) {
          e.preventDefault();
          abrirFicha(e.target.getAttribute('data-ficha'));
        }
      });
    }
  }
  if (buscador) buscador.addEventListener('input', function () { estado.busqueda = buscador.value; pintar(); });
  if (ordenSel) ordenSel.addEventListener('change', function () { estado.orden = ordenSel.value; pintar(); });

  function armarFiltros() {
    if (!filtros) return;
    var cats = ['Todos'];
    catalogo.forEach(function (p) { if (cats.indexOf(p.categoria) === -1) cats.push(p.categoria); });
    var pie = document.getElementById('footerCategorias');
    if (pie) pie.innerHTML = cats.slice(1).map(function (c) {
      return '<li><a class="site-footer__link" href="#tienda" data-ir-categoria="' + esc(c) + '">' + esc(c) + '</a></li>';
    }).join('');
    filtros.innerHTML = cats.map(function (c) {
      var n = c === 'Todos' ? catalogo.length : catalogo.filter(function (p) { return enCat(p, c); }).length;
      return '<button type="button" class="chip' + (c === estado.cat ? ' is-active' : '') + '" data-cat="' + esc(c) + '" aria-pressed="' + (c === estado.cat) + '">' +
        esc(c) + ' <span>' + n + '</span></button>';
    }).join('');
    filtros.addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      estado.cat = b.getAttribute('data-cat');
      filtros.querySelectorAll('.chip').forEach(function (x) {
        x.classList.toggle('is-active', x === b);
        x.setAttribute('aria-pressed', String(x === b));
      });
      pintar();
    });
    // Links del pie / portada que filtran por categoría: <a data-ir-categoria="Hogar">
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-ir-categoria]');
      if (!a) return;
      var cat = a.getAttribute('data-ir-categoria');
      var b = filtros.querySelector('.chip[data-cat="' + cssEsc(cat) + '"]');
      if (b) b.click();
    });
  }

  function pintar() {
    var q = normal(estado.busqueda);
    var lista = catalogo.filter(function (p) {
      if (estado.cat !== 'Todos' && !enCat(p, estado.cat)) return false;
      if (!q) return true;
      return normal(p.nombre + ' ' + p.categoria + ' ' + p.descripcion + ' ' + p.material + ' ' + p.colores.join(' ')).indexOf(q) !== -1;
    });
    lista.sort(function (a, b) {
      if (estado.orden === 'menor') return precioOrden(a, 1) - precioOrden(b, 1);
      if (estado.orden === 'mayor') return precioOrden(b, -1) - precioOrden(a, -1);
      if (estado.orden === 'nuevos') return (b.nuevo - a.nuevo) || (a.orden - b.orden);
      return (a.proximamente - b.proximamente) || (b.destacado - a.destacado) || (a.orden - b.orden);
    });
    if (contador) contador.textContent = lista.length === 1 ? '1 producto' : lista.length + ' productos';
    grilla.innerHTML = lista.length
      ? lista.map(tarjeta).join('')
      : '<div class="tienda__vacio"><p>No encontramos productos con esa búsqueda.</p>' +
        '<a class="btn btn--outline btn--sm" href="#a-medida">Pedilo a medida</a></div>';
  }

  function tarjeta(p, i) {
    if (p.proximamente) {
      return '<article class="prod prod--pronto" style="--i:' + i + '" aria-label="' + esc(p.nombre) + ', próximamente">' +
        '<div class="prod__media">' + etiquetas(p) + '<img src="' + IMG + esc(p.fotos[0]) + '" alt="" loading="lazy"></div>' +
        '<div class="prod__body"><p class="prod__cat">' + esc(p.categoria) + '</p><h3 class="prod__title">' + esc(p.nombre) + '</h3>' +
        '<div class="prod__pie"><p class="prod__precio"><span class="precio__cotizar">Próximamente</span></p></div></div></article>';
    }
    var accion = p.precio === null ? 'Cotizar' : (p.colores.length > 1 || p.personalizable ? 'Elegir' : 'Agregar');
    return '' +
      '<article class="prod" style="--i:' + i + '" data-ficha="' + p.id + '" tabindex="0" aria-label="' + esc(p.nombre) + ', ' + esc(textoPrecio(p)) + '. Ver ficha">' +
        '<div class="prod__media">' +
          etiquetas(p) +
          '<img src="' + IMG + esc(p.fotos[0]) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + SIN_IMAGEN + '\'">' +
          (p.fotos[1] ? '<img class="prod__alt" src="' + IMG + esc(p.fotos[1]) + '" alt="" loading="lazy" onerror="this.remove()">' : '') +
          '<span class="prod__tag">Impreso en 3D' + (p.material ? ' · ' + esc(p.material.split('·')[0].trim()) : '') + '</span>' +
        '</div>' +
        '<div class="prod__body">' +
          '<p class="prod__cat">' + esc(p.categoria) + '</p>' +
          '<h3 class="prod__title">' + esc(p.nombre) + '</h3>' +
          muestras(p.colores, 5) +
          '<div class="prod__pie">' +
            '<p class="prod__precio">' + precioHtml(p) + '</p>' +
            '<button type="button" class="prod__add" data-agregar="' + p.id + '" aria-label="' + esc(accion) + ': ' + esc(p.nombre) + '">' +
              iconoMas() + '<span>' + esc(accion) + '</span></button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  // Tarjetas que entran animadas cuando se ven en pantalla
  function animarEntrada(el) {
    if (!el || !('IntersectionObserver' in window)) return;
    el.classList.add('entra');
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { el.classList.add('is-dentro'); obs.disconnect(); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    obs.observe(el);
  }
  animarEntrada(grilla);

  // ---------- Personalizá lo tuyo ----------
  var persoGrid = document.getElementById('personalizaGrid');
  if (persoGrid) {
    persoGrid.innerHTML = personalizados.map(function (p, i) {
      var tag = p.proximamente ? 'div' : 'button';
      return '<' + tag + (p.proximamente ? ' class="perso-card perso-card--pronto" aria-disabled="true"' : ' type="button" class="perso-card" data-ficha-perso="' + p.id + '"') + ' style="--i:' + i + '">' +
        '<span class="perso-card__media">' + etiquetas(p) +
          '<img src="' + IMG + esc(p.fotos[0]) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + SIN_IMAGEN + '\'"></span>' +
        '<span class="perso-card__body"><strong>' + esc(p.nombre) + '</strong>' +
          '<span class="perso-card__cta">' + (p.proximamente ? 'Próximamente' : (p.modelos.length > 1 ? p.modelos.length + (p.tipoModelo === 'forma' ? ' formas · ' : ' modelos · ') : '') + 'Personalizar →') + '</span></span>' +
      '</' + tag + '>';
    }).join('') +
    '<a class="perso-card perso-card--otro" href="#a-medida"><span class="perso-card__icono">✎</span>' +
      '<span class="perso-card__body"><strong>¿Tenés otra idea o un archivo 3D?</strong>' +
      '<span class="perso-card__cta">Contanos y lo diseñamos →</span></span></a>';
    animarEntrada(persoGrid);
    persoGrid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ficha-perso]');
      if (b) abrirFicha(b.getAttribute('data-ficha-perso'));
    });
  }

  // ---------- Categorías destacadas (portada) ----------
  var destFila = document.getElementById('categoriasDestacadas');
  if (destFila) {
    var ICONOS = { 'Accesorios': '🔑', 'Hogar': '🏠', 'Organización': '🗂️', 'Técnico': '🔧' };
    var chips = '<a class="cat-chip" href="#tienda" data-ir-categoria="' + PERSO + '"><span class="cat-chip__ic">✨</span>Personalizados</a>';
    personalizados.filter(function (p) { return !p.proximamente; }).slice(0, 4).forEach(function (p) {
      var ic = /estatua/i.test(p.nombre) ? '🗿' : /lámpara/i.test(p.nombre) ? '💡' : /nacimiento|bebé/i.test(p.nombre) ? '👶' : /nombre|letra/i.test(p.nombre) ? '🔤' : '🎁';
      var corto = p.nombre.replace(/ con tu foto| que muestra tu foto al prenderla| para bebé| en 3D/gi, '');
      chips += '<button type="button" class="cat-chip" data-abrir-ficha="' + p.id + '"><span class="cat-chip__ic">' + ic + '</span>' + esc(corto) + '</button>';
    });
    var catsD = [];
    catalogo.forEach(function (p) { if (p.categoria !== PERSO && catsD.indexOf(p.categoria) === -1) catsD.push(p.categoria); });
    catsD.forEach(function (c) {
      chips += '<a class="cat-chip" href="#tienda" data-ir-categoria="' + esc(c) + '"><span class="cat-chip__ic">' + (ICONOS[c] || '📦') + '</span>' + esc(c) + '</a>';
    });
    destFila.innerHTML = chips;
    destFila.addEventListener('click', function (e) {
      var b = e.target.closest('[data-abrir-ficha]');
      if (b) abrirFicha(b.getAttribute('data-abrir-ficha'));
    });
  }

  // ---------- Menú lateral (rayitas de la izquierda) ----------
  var cajon = document.getElementById('cajon');
  var cajonCuerpo = document.getElementById('cajonCuerpo');
  if (cajon && cajonCuerpo) {
    var cats = [];
    catalogo.forEach(function (p) { if (p.categoria !== PERSO && cats.indexOf(p.categoria) === -1) cats.push(p.categoria); });
    cajonCuerpo.innerHTML =
      '<p class="cajon__tit">Personalizá lo tuyo</p>' +
      '<a class="cajon__link cajon__link--destacado" href="#tienda" data-ir-categoria="' + PERSO + '" data-cerrar-cajon>✦ Ver todos los personalizados <span>' + personalizados.length + '</span></a>' +
      personalizados.map(function (p) {
        if (p.proximamente) return '<span class="cajon__link cajon__link--sub cajon__link--pronto" aria-disabled="true">' + esc(p.nombre) + ' <small>pronto</small></span>';
        return '<button type="button" class="cajon__link cajon__link--sub" data-cajon-ficha="' + p.id + '">' + esc(p.nombre) + '</button>';
      }).join('') +
      '<p class="cajon__tit">Tienda por categoría</p>' +
      '<a class="cajon__link" href="#tienda" data-ir-categoria="Todos" data-cerrar-cajon>Todo <span>' + catalogo.length + '</span></a>' +
      cats.map(function (c) {
        var n = catalogo.filter(function (p) { return enCat(p, c); }).length;
        return '<a class="cajon__link" href="#tienda" data-ir-categoria="' + esc(c) + '" data-cerrar-cajon>' + esc(c) + ' <span>' + n + '</span></a>';
      }).join('') +
      '<p class="cajon__tit">Más</p>' +
      '<a class="cajon__link" href="#a-medida" data-cerrar-cajon>Pedidos a medida</a>' +
      '<a class="cajon__link" href="#como-comprar" data-cerrar-cajon>Cómo comprar</a>' +
      '<a class="cajon__link" href="#preguntas" data-cerrar-cajon>Preguntas frecuentes</a>' +
      '<a class="cajon__link" href="#contacto" data-cerrar-cajon>Contacto</a>';
    var btnCajon = document.querySelector('[data-abrir-cajon]');
    var abrirCajon = function () {
      cajon.classList.add('is-open'); cajon.setAttribute('aria-hidden', 'false');
      if (btnCajon) btnCajon.setAttribute('aria-expanded', 'true');
      bloquearScroll(true);
      var x = cajon.querySelector('.cajon__x'); if (x) x.focus();
    };
    var cerrarCajon = function () {
      if (!cajon.classList.contains('is-open')) return;
      cajon.classList.remove('is-open'); cajon.setAttribute('aria-hidden', 'true');
      if (btnCajon) { btnCajon.setAttribute('aria-expanded', 'false'); }
      bloquearScroll(false);
    };
    if (btnCajon) btnCajon.addEventListener('click', abrirCajon);
    cajon.addEventListener('click', function (e) {
      var f = e.target.closest('[data-cajon-ficha]');
      if (f) { cerrarCajon(); abrirFicha(f.getAttribute('data-cajon-ficha')); return; }
      if (e.target.closest('[data-cerrar-cajon]')) cerrarCajon();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarCajon(); });
  }

  // ---------- Destacado de la portada ----------
  if (destacadoHero) {
    var dest = productos.filter(function (p) { return p.nuevo; })[0] ||
               productos.filter(function (p) { return p.destacado; })[0] || productos[0];
    if (dest) {
      destacadoHero.innerHTML =
        '<img src="' + IMG + esc(dest.fotos[0]) + '" alt="" onerror="this.onerror=null;this.src=\'' + SIN_IMAGEN + '\'">' +
        '<div><span class="hero-dest__tag">' + (dest.nuevo ? 'Nuevo' : 'Destacado') + '</span>' +
        '<strong>' + esc(dest.nombre) + '</strong>' +
        '<span class="hero-dest__precio">' + esc(textoPrecio(dest)) + '</span></div>' +
        '<span class="hero-dest__ver" aria-hidden="true">Ver</span>';
      destacadoHero.setAttribute('aria-label', 'Ver ' + dest.nombre);
      destacadoHero.hidden = false;
      destacadoHero.addEventListener('click', function () { abrirFicha(dest.id); });
    }
  }

  // =========================================================
  // Ficha de producto (ventana)
  // =========================================================
  var ficha = document.createElement('div');
  ficha.className = 'ficha';
  ficha.setAttribute('aria-hidden', 'true');
  ficha.innerHTML =
    '<div class="ficha__fondo" data-cerrar-ficha></div>' +
    '<div class="ficha__caja" role="dialog" aria-modal="true" aria-labelledby="fichaTitulo">' +
      '<button type="button" class="ficha__x" data-cerrar-ficha aria-label="Cerrar">&times;</button>' +
      '<div class="ficha__cont" id="fichaCont"></div>' +
    '</div>';
  document.body.appendChild(ficha);
  var fichaCont = ficha.querySelector('#fichaCont');
  var ultimoFoco = null;

  ficha.addEventListener('click', function (e) {
    if (e.target.closest('[data-cerrar-ficha]')) cerrarFicha();
  });

  function abrirFicha(id) {
    var p = porId[id];
    if (!p || p.proximamente) return;
    ultimoFoco = document.activeElement;
    var sel = { color: p.colores.length === 1 ? p.colores[0] : '', modelo: p.modelos.length === 1 ? p.modelos[0].nombre : '', cant: 1 };

    fichaCont.innerHTML =
      '<div class="ficha__galeria">' +
        '<div class="ficha__foto">' + etiquetas(p) +
          '<img id="fichaFoto" src="' + IMG + esc(p.fotos[0]) + '" alt="' + esc(p.nombre) + '" onerror="this.onerror=null;this.src=\'' + SIN_IMAGEN + '\'">' +
          (p.ilustrativa ? '<span class="ficha__ilustrativa">Imagen ilustrativa</span>' : '') +
        '</div>' +
        (p.fotos.length > 1 ? '<div class="ficha__miniaturas">' + p.fotos.map(function (f, i) {
          return '<button type="button" data-foto="' + esc(f) + '"' + (i === 0 ? ' class="is-active"' : '') + ' aria-label="Foto ' + (i + 1) + '">' +
            '<img src="' + IMG + esc(f) + '" alt="" onerror="this.onerror=null;this.src=\'' + SIN_IMAGEN + '\'"></button>';
        }).join('') + '</div>' : '') +
      '</div>' +
      '<div class="ficha__info">' +
        '<p class="prod__cat">' + esc(p.categoria) + '</p>' +
        '<h2 id="fichaTitulo" class="ficha__titulo">' + esc(p.nombre) + '</h2>' +
        '<p class="ficha__precio">' + precioHtml(p) + '</p>' +
        (p.porMayor ? '<a class="ficha__mayor" target="_blank" rel="noopener" href="https://wa.me/' + String(CFG.whatsapp || '').replace(/\D/g, '') + '?text=' +
          encodeURIComponent('¡Hola Luatec! Quiero consultar el precio por mayor de: ' + p.nombre) + '">' + iconoWa() + '<span>Consultar por mayor</span></a>' : '') +
        (p.descripcion ? '<p class="ficha__desc">' + esc(p.descripcion) + '</p>' : '') +
        ((p.material || p.medidas) ? '<dl class="ficha__datos">' +
          (p.material ? '<div><dt>Material</dt><dd>' + esc(p.material) + '</dd></div>' : '') +
          (p.medidas ? '<div><dt>Medidas</dt><dd>' + esc(p.medidas) + '</dd></div>' : '') +
        '</dl>' : '') +
        (p.proximamente ? '<div class="ficha__pronto"><p><strong>Próximamente.</strong> Lo estamos terminando. Si te interesa, escribinos y te avisamos apenas esté listo.</p>' +
          '<a class="btn btn--naranja" target="_blank" rel="noopener" href="https://wa.me/' + String(CFG.whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent('Hola Luatec! Me interesa "' + p.nombre + '". ¿Cuándo va a estar?') + '">' + iconoWa() + '<span>Consultar por WhatsApp</span></a></div>' : '') +
        (p.pedidoDirecto ? '<div class="ficha__directo"><label class="ficha__campo"><span>¿Cuántos querés?</span>' +
            '<input type="number" id="fichaDirectoCant" min="1" max="9999" value="10" inputmode="numeric"></label>' +
          '<a class="btn btn--naranja" id="fichaDirectoWa" target="_blank" rel="noopener" href="#">' + iconoWa() + '<span>Pedir por WhatsApp</span></a>' +
          '<p class="ficha__nota">Por WhatsApp nos mandás la foto o el logo de lo que querés y te pasamos el precio.</p></div>' : '') +
        (p.proximamente || p.pedidoDirecto ? '' : (p.modelos.length ? '<fieldset class="ficha__modelos"><legend>' + TIPO_MOD[p.tipoModelo][0] + ': <strong id="fichaModeloNombre">' + esc(sel.modelo || (p.tipoModelo === 'modelo' ? 'elegí uno' : 'elegí una')) + '</strong></legend>' +
          '<div class="ficha__modelos-grid">' + p.modelos.map(function (m) {
            return '<label class="modelo-op"><input type="radio" name="fichaModelo" value="' + esc(m.nombre) + '"' + (m.nombre === sel.modelo ? ' checked' : '') + '>' +
              '<span class="modelo-op__caja">' + (m.foto ? '<img src="' + IMG + esc(m.foto) + '" alt="" loading="lazy">' : '') +
              '<span class="modelo-op__nombre">' + esc(m.nombre) + '</span>' + (tienePrecio(m.precio) ? '<span class="modelo-op__precio">' + plata(Number(m.precio)) + (m.mayor ? ' c/u' : '') + '</span>' : '') +
              (m.mayor ? '<span class="modelo-op__mayor">' + m.mayor.desde + '+ u.: ' + plata(m.mayor.precio) + ' c/u</span>' : '') +
              (m.nota ? '<span class="modelo-op__mayor">' + esc(m.nota) + '</span>' : '') + '</span></label>';
          }).join('') + '</div></fieldset>' : '') +
        (p.colores.length ? '<fieldset class="ficha__colores"><legend>' + esc(p.nombreColor) + ': <strong id="fichaColorNombre">' + esc(sel.color || 'elegí uno') + '</strong></legend>' +
          '<div class="ficha__swatches">' + p.colores.map(function (c) {
            return '<label class="swatch-op" title="' + esc(c) + '"><input type="radio" name="fichaColor" value="' + esc(c) + '"' + (c === sel.color ? ' checked' : '') + '>' +
              '<span class="swatch swatch--lg" style="background:' + colorCss(c) + '"></span><span class="sr-only">' + esc(c) + '</span></label>';
          }).join('') + '</div></fieldset>' : '') +
        (p.vistaPrevia ? camposVista(p) : '') +
        (!p.colores.length && p.categoria === 'Personalizados' && p.vistaPrevia !== 'nombre3d' ? '<p class="ficha__nota">Los colores y los últimos detalles los charlamos juntos por WhatsApp.</p>' : '') +
        (p.campos.length ? p.campos.map(function (c, i) { return '<label class="ficha__campo"><span>' + esc(c) + '</span><input type="text" class="ficha-campo-txt" data-campo="' + esc(c) + '" maxlength="40"></label>'; }).join('') : '') +
        (p.personalizable && !p.vistaPrevia && !p.campos.length ? '<label class="ficha__campo"><span>' + (p.textoLabel ? esc(p.textoLabel) : (p.categoria === 'Personalizados' ? 'Contanos qué querés' : 'Nombre o texto a personalizar') + ' <em>(opcional)</em>') + '</span>' +
          '<input type="text" id="fichaTexto" maxlength="60" placeholder="' + esc(p.ejemplo || 'Ej: Sofi, Juan 10, tu logo…') + '"></label>' : '') +
        (p.pideFoto ? '<p class="ficha__foto-aviso">' + iconoCamara() + '<span><strong>Este producto se hace con tu foto.</strong> Cuando mandes el pedido, adjuntá la foto en el mismo chat de WhatsApp. Te mostramos una vista previa antes de imprimir.</span></p>' : '') +
        '<div class="ficha__comprar">' +
          '<div class="cant" role="group" aria-label="Cantidad">' +
            '<button type="button" data-cant="-1" aria-label="Uno menos">−</button>' +
            '<input type="number" id="fichaCant" class="cant__num" min="1" max="999" value="1" inputmode="numeric" aria-label="Cantidad">' +
            '<button type="button" data-cant="1" aria-label="Uno más">+</button>' +
          '</div>' +
          '<button type="button" class="btn btn--primary ficha__add" id="fichaAgregar">' + iconoCarrito() +
            '<span>' + (p.precio === null ? 'Sumar al pedido para cotizar' : 'Agregar al carrito') + '</span></button>' +
        '</div>' +
        '<p class="ficha__error" id="fichaError" role="alert" hidden></p>') +
        '<ul class="ficha__garantias">' +
          '<li>' + iconoCheck() + 'No pagás en la web: confirmás todo por WhatsApp</li>' +
          '<li>' + iconoCheck() + 'Retiro en ' + esc(CFG.direccion || 'el taller') + ' o envío</li>' +
        '</ul>' +
        '<button type="button" class="ficha__compartir" id="fichaCompartir">' + iconoLink() + 'Copiar link de este producto</button>' +
      '</div>';

    var foto = fichaCont.querySelector('#fichaFoto');
    var cantOut = fichaCont.querySelector('#fichaCant');
    var error = fichaCont.querySelector('#fichaError');
    var colorNombre = fichaCont.querySelector('#fichaColorNombre');
    var lienzo = fichaCont.querySelector('#vistaLienzo');
    // (sin pasos: se elige y se agrega al carrito directo)
    function redibujar() { if (lienzo) lienzo.innerHTML = dibujoVista(p, sel.modelo || (p.modelos[0] && p.modelos[0].nombre), datosVista(fichaCont, p)); }
    redibujar();
    fichaCont.oninput = function (e) {
      if (e.target === cantOut) { sel.cant = Math.max(1, Math.min(999, parseInt(cantOut.value, 10) || 1)); return; }
      if (e.target.hasAttribute('data-vista')) redibujar();
    };

    fichaCont.onclick = function (e) {
      var mini = e.target.closest('[data-foto]');
      if (mini) {
        foto.src = IMG + mini.getAttribute('data-foto');
        fichaCont.querySelectorAll('[data-foto]').forEach(function (b) { b.classList.toggle('is-active', b === mini); });
      }
      var c = e.target.closest('[data-cant]');
      if (c) {
        sel.cant = Math.max(1, Math.min(999, sel.cant + Number(c.getAttribute('data-cant'))));
        cantOut.value = sel.cant;
      }
    };
    fichaCont.onchange = function (e) {
      if (e.target.name === 'fichaColor') {
        sel.color = e.target.value;
        colorNombre.textContent = sel.color;
        if (error) error.hidden = true;
        var fc = p.fotosColor[sel.color];
        if (fc) {
          foto.src = IMG + fc;
          fichaCont.querySelectorAll('[data-foto]').forEach(function (b) { b.classList.remove('is-active'); });
        }
      }
      if (e.target.name === 'fichaModelo') {
        sel.modelo = e.target.value;
        fichaCont.querySelector('#fichaModeloNombre').textContent = sel.modelo;
        var mf = (p.modelos.filter(function (m) { return m.nombre === sel.modelo; })[0] || {}).foto;
        if (mf && p.fotos.indexOf(mf) !== -1) {
          foto.src = IMG + mf;
          fichaCont.querySelectorAll('[data-foto]').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-foto') === mf); });
        }
        error.hidden = true;
      }
      redibujar();
    };
    var dirCant = fichaCont.querySelector('#fichaDirectoCant'), dirWa = fichaCont.querySelector('#fichaDirectoWa');
    function linkDirecto() {
      var n = Math.max(1, parseInt(dirCant.value, 10) || 1);
      dirWa.href = 'https://wa.me/' + String(CFG.whatsapp || '').replace(/\D/g, '') + '?text=' +
        encodeURIComponent('¡Hola Luatec! Quiero ' + n + ' ' + p.nombre.toLowerCase() + '. Te mando la foto de lo que quiero para que me pases el precio.');
    }
    if (dirCant) { linkDirecto(); dirCant.addEventListener('input', linkDirecto); }
    if (!p.proximamente && !p.pedidoDirecto) fichaCont.querySelector('#fichaAgregar').addEventListener('click', function () {
      if (p.modelos.length > 1 && !sel.modelo) {
        error.textContent = 'Elegí ' + TIPO_MOD[p.tipoModelo][2] + ' para seguir.';
        error.hidden = false;
        return;
      }
      if (p.colores.length > 1 && !sel.color) {
        error.textContent = 'Elegí ' + (p.nombreColor === 'Color' ? 'un color' : 'una opción de ' + p.nombreColor.toLowerCase()) + ' para seguir.';
        error.hidden = false;
        return;
      }
      var texto = p.vistaPrevia ? textoVista(p, datosVista(fichaCont, p)) :
        p.campos.length ? [].map.call(fichaCont.querySelectorAll('.ficha-campo-txt'), function (inp) { return inp.value.trim() ? inp.getAttribute('data-campo') + ': ' + inp.value.trim() : ''; }).filter(Boolean).join(' · ') :
        (p.personalizable ? fichaCont.querySelector('#fichaTexto').value.trim() : '');
      cerrarFicha(true);
      var mod = p.modelos.filter(function (m) { return m.nombre === sel.modelo; })[0];
      var pp = mod && tienePrecio(mod.precio) ? Object.assign({}, p, { precio: Number(mod.precio), desde: false, mayor: mod.mayor || null }) : p;
      agregar(pp, sel.color, texto, sel.cant, sel.modelo);
    });
    fichaCont.querySelector('#fichaCompartir').addEventListener('click', function () {
      var btn = this;
      var url = location.href.split('#')[0] + '#producto-' + p.id;
      copiar(url).then(function () {
        btn.lastChild.textContent = '¡Link copiado! Pegalo donde quieras';
      });
    });

    ficha.classList.add('is-open');
    ficha.setAttribute('aria-hidden', 'false');
    bloquearScroll(true);
    if (location.hash !== '#producto-' + p.id) history.replaceState(null, '', '#producto-' + p.id);
    ficha.querySelector('.ficha__x').focus();
  }

  // Personalizados: la ficha se recorre en pasos (modelo → personalizalo → confirmá)
  function armarPasos(p, sel, error) {
    var q = function (c) { return fichaCont.querySelector(c); };
    var info = q('.ficha__info');
    var grupos = [
      { t: q('.ficha__modelos') ? 'Elegí ' + TIPO_MOD[p.tipoModelo][1] : 'Conocé el producto', els: [q('.ficha__desc'), q('.ficha__datos'), q('.ficha__modelos')] },
      { t: 'Personalizalo', els: [q('.vista'), q('.ficha__colores'), q('.ficha__nota')].concat([].slice.call(info.querySelectorAll(':scope > .ficha__campo'))) },
      { t: 'Confirmá y sumalo', els: [q('.ficha__foto-aviso'), q('.ficha__comprar'), q('.ficha__garantias'), q('.ficha__compartir')] }
    ];
    grupos.forEach(function (g) { g.els = g.els.filter(Boolean); });
    // Si no hay nada para personalizar, el paso 2 se saltea
    if (!grupos[1].els.length) grupos.splice(1, 1);
    var cab = document.createElement('div');
    cab.className = 'fpasos';
    info.insertBefore(cab, q('.ficha__precio').nextSibling);
    var nav = document.createElement('div');
    nav.className = 'fpasos__nav';
    nav.innerHTML = '<button type="button" class="btn btn--outline" data-paso="-1">← Atrás</button>' +
      '<button type="button" class="btn btn--primary" data-paso="1">Siguiente →</button>';
    info.insertBefore(nav, error);
    var i = 0;
    function ir(n, inicio) {
      if (n > i) {
        if (i === 0 && p.modelos.length > 1 && !sel.modelo) { error.textContent = 'Elegí ' + TIPO_MOD[p.tipoModelo][2] + ' para seguir.'; error.hidden = false; return; }
        if (grupos[i].els.indexOf(q('.ficha__colores')) !== -1 && p.colores.length > 1 && !sel.color) { error.textContent = 'Elegí una opción de ' + p.nombreColor.toLowerCase() + ' para seguir.'; error.hidden = false; return; }
      }
      error.hidden = true;
      i = Math.max(0, Math.min(grupos.length - 1, n));
      grupos.forEach(function (g, k) { g.els.forEach(function (el) { el.hidden = k !== i; }); });
      cab.innerHTML = '<p class="fpasos__txt"><span>Paso ' + (i + 1) + ' de ' + grupos.length + '</span> ' + grupos[i].t + '</p>' +
        '<div class="fpasos__barra"><i style="width:' + ((i + 1) / grupos.length * 100) + '%"></i></div>';
      nav.querySelector('[data-paso="-1"]').hidden = i === 0;
      nav.querySelector('[data-paso="1"]').hidden = i === grupos.length - 1;
      if (!inicio && cab.scrollIntoView) cab.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('[data-paso]');
      if (b) ir(i + Number(b.getAttribute('data-paso')));
    });
    ir(0, true);
  }

  function cerrarFicha(sinFoco) {
    if (!ficha.classList.contains('is-open')) return;
    ficha.classList.remove('is-open');
    ficha.setAttribute('aria-hidden', 'true');
    if (!panel.classList.contains('is-open')) bloquearScroll(false);
    if (/^#producto-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#tienda');
    if (!sinFoco && ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  }

  // Link directo a un producto: .../#producto-llaveros-personalizados
  function abrirDesdeHash() {
    var m = location.hash.match(/^#producto-(.+)$/);
    if (m && porId[m[1]]) abrirFicha(m[1]);
  }
  window.addEventListener('hashchange', abrirDesdeHash);

  // =========================================================
  // Carrito (panel lateral)
  // =========================================================
  var panel = document.createElement('aside');
  panel.className = 'carrito';
  panel.id = 'carrito';
  panel.setAttribute('aria-hidden', 'true');
  panel.innerHTML =
    '<div class="carrito__fondo" data-cerrar></div>' +
    '<div class="carrito__caja" role="dialog" aria-modal="true" aria-labelledby="carritoTitulo">' +
      '<header class="carrito__head">' +
        '<h2 id="carritoTitulo">Tu pedido</h2>' +
        '<button type="button" class="carrito__x" data-cerrar aria-label="Cerrar carrito">&times;</button>' +
      '</header>' +
      '<ol class="carrito__pasos" aria-label="Pasos">' +
        '<li data-paso="1">Carrito</li><li data-paso="2">Tus datos</li><li data-paso="3">WhatsApp</li>' +
      '</ol>' +
      '<div class="carrito__cuerpo" id="carritoCuerpo"></div>' +
    '</div>';
  document.body.appendChild(panel);
  var cuerpo = panel.querySelector('#carritoCuerpo');

  panel.addEventListener('click', function (e) {
    if (e.target.closest('[data-cerrar]')) cerrar();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (ficha.classList.contains('is-open')) cerrarFicha();
    else if (panel.classList.contains('is-open')) cerrar();
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-abrir-carrito]');
    if (b) { e.preventDefault(); abrir(); }
  });

  // Barra fija del celular
  var barra = document.createElement('div');
  barra.className = 'barra-carrito';
  barra.hidden = true;
  barra.innerHTML =
    '<button type="button" data-abrir-carrito>' +
      '<span class="barra-carrito__icono">' + iconoCarrito() + '<span data-carrito-cant>0</span></span>' +
      '<span class="barra-carrito__texto">Ver pedido</span>' +
      '<strong data-carrito-total>$0</strong>' +
    '</button>';
  document.body.appendChild(barra);

  // Aviso "se agregó"
  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  var toastTimer;

  actualizarContador();

  // API pública por si otra parte de la web quiere sumar al carrito
  window.LUATEC_CARRITO = {
    agregar: function (p) { var x = porId[slug(p.nombre)]; if (x) agregar(x, x.colores[0] || '', '', 1); },
    abrir: abrir
  };

  function tipoDe(i) { var p = porId[i.id]; return TIPO_MOD[(p && p.tipoModelo) || 'modelo']; }
  function unitario(i) {
    if (i.precio === null) return null;
    return i.mayor && i.cant >= i.mayor.desde ? i.mayor.precio : i.precio;
  }
  function agregar(p, color, texto, cant, modelo) {
    modelo = modelo || '';
    var clave = p.id + '|' + modelo + '|' + color + '|' + texto;
    var it = items.filter(function (i) { return i.clave === clave; })[0];
    if (it) it.cant += cant;
    else items.push({
      clave: clave, id: p.id, nombre: p.nombre, precio: p.precio, desde: p.desde, mayor: p.mayor || null,
      imagen: p.fotos[0], color: color, texto: texto, cant: cant, pideFoto: !!p.pideFoto, nombreColor: p.nombreColor, modelo: modelo
    });
    guardar();
    mostrarToast(p, color, cant);
  }

  function mostrarToast(p, color, cant) {
    toast.innerHTML =
      '<img src="' + IMG + esc(p.fotos[0]) + '" alt="" onerror="this.onerror=null;this.src=\'' + SIN_IMAGEN + '\'">' +
      '<div><strong>Agregado al carrito</strong><span>' + cant + ' × ' + esc(p.nombre) + (color ? ' · ' + esc(color) : '') + '</span></div>' +
      '<button type="button" data-abrir-carrito>Ver pedido</button>';
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 3800);
    var btn = document.querySelector('.carrito-btn');
    if (btn) { btn.classList.remove('is-bump'); void btn.offsetWidth; btn.classList.add('is-bump'); }
  }

  function paso(n) {
    panel.querySelectorAll('[data-paso]').forEach(function (li) {
      var k = Number(li.getAttribute('data-paso'));
      li.classList.toggle('is-actual', k === n);
      li.classList.toggle('is-hecho', k < n);
    });
  }

  function vistaLista() {
    paso(1);
    if (!items.length) {
      cuerpo.innerHTML =
        '<div class="carrito__vacio">' + iconoCarrito() +
          '<p><strong>Tu carrito está vacío</strong><br>Sumá productos de la tienda y te llega el pedido armado por WhatsApp.</p>' +
          '<a href="#tienda" class="btn btn--primary btn--block" data-cerrar>Ir a la tienda</a>' +
        '</div>';
      return;
    }
    var hayDesde = items.some(function (i) { return i.desde; });
    var hayCotizar = items.some(function (i) { return i.precio === null; });
    cuerpo.innerHTML =
      '<ul class="carrito__lista">' + items.map(function (it, n) {
        return '<li class="carrito__item">' +
          '<img src="' + IMG + esc(it.imagen) + '" alt="" onerror="this.onerror=null;this.src=\'' + SIN_IMAGEN + '\'">' +
          '<div class="carrito__info">' +
            '<strong>' + esc(it.nombre) + '</strong>' +
            (it.color ? '<span class="carrito__color"><i class="swatch" style="background:' + colorCss(it.color) + '"></i>' + esc(it.color) + '</span>' : '') +
            (it.modelo ? '<span class="carrito__texto">' + tipoDe(it)[0] + ': ' + esc(it.modelo) + '</span>' : '') +
            (it.texto ? '<span class="carrito__texto">“' + esc(it.texto) + '”</span>' : '') +
            '<span class="carrito__unit">' + (it.precio === null ? 'A cotizar' : (it.desde ? 'Desde ' : '') + plata(unitario(it)) + (tipoDe(it) === TIPO_MOD.cantidad ? ' el pack' : ' c/u')) + '</span>' +
            '<div class="carrito__fila">' +
              '<div class="cant cant--sm" role="group" aria-label="Cantidad de ' + esc(it.nombre) + '">' +
                '<button type="button" data-menos="' + n + '" aria-label="Uno menos">−</button>' +
                '<output aria-live="polite">' + it.cant + '</output>' +
                '<button type="button" data-mas="' + n + '" aria-label="Uno más">+</button>' +
              '</div>' +
              '<strong class="carrito__sub">' + (it.precio === null ? '—' : plata(unitario(it) * it.cant)) + '</strong>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="carrito__quitar" data-quitar="' + n + '" aria-label="Quitar ' + esc(it.nombre) + '">' + iconoTacho() + '</button>' +
        '</li>';
      }).join('') + '</ul>' +
      '<div class="carrito__resumen">' +
        '<div class="carrito__total"><span>Total' + (hayDesde || hayCotizar ? ' estimado' : '') + '</span><strong>' + plata(total()) + '</strong></div>' +
        (hayDesde ? '<p class="carrito__nota">Los productos con precio "desde" pueden variar según la personalización: te confirmamos el valor final.</p>' : '') +
        (hayCotizar ? '<p class="carrito__nota">Los productos "a cotizar" no suman al total: te pasamos el precio por WhatsApp.</p>' : '') +
        '<button type="button" class="btn btn--primary btn--block" id="carritoSeguir">Continuar</button>' +
        '<button type="button" class="carrito__volver" data-cerrar>Seguir comprando</button>' +
      '</div>';

    cuerpo.querySelector('#carritoSeguir').addEventListener('click', vistaDatos);
    cuerpo.querySelector('.carrito__lista').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-mas')) items[+b.getAttribute('data-mas')].cant++;
      if (b.hasAttribute('data-menos')) {
        var i = +b.getAttribute('data-menos');
        if (--items[i].cant < 1) items.splice(i, 1);
      }
      if (b.hasAttribute('data-quitar')) items.splice(+b.getAttribute('data-quitar'), 1);
      guardar();
      vistaLista();
    });
  }

  function vistaDatos() {
    paso(2);
    var previo = leerDatos();
    cuerpo.innerHTML =
      '<form class="carrito__form" id="carritoForm" novalidate>' +
        campo('nombre', 'Tu nombre', 'text', 'name', true, previo.nombre) +
        '<fieldset><legend>¿Cómo lo recibís?</legend>' +
          radio('entrega', 'Retiro', 'Retiro en ' + (CFG.direccion || 'el taller'), previo.entrega !== 'Envío') +
          radio('entrega', 'Envío', 'Envío a domicilio', previo.entrega === 'Envío') +
        '</fieldset>' +
        '<div class="carrito__envio"' + (previo.entrega === 'Envío' ? '' : ' hidden') + '>' +
          campo('zona', 'Localidad o barrio', 'text', 'address-level2', true, previo.zona) +
          '<p class="carrito__nota">' + esc(CFG.textoEnvio || '') + '</p>' +
        '</div>' +
        '<label class="carrito__campo"><span>Comentarios <em>(opcional)</em></span>' +
          '<textarea name="comentarios" rows="3" placeholder="Ej: lo necesito para el viernes, es para regalo…"></textarea></label>' +
        '<div class="carrito__total"><span>Total' + (items.some(function (i) { return i.desde || i.precio === null; }) ? ' estimado' : '') + '</span><strong>' + plata(total()) + '</strong></div>' +
        '<p class="carrito__pagonota">' + iconoInfo() + esc(CFG.textoPago || 'No pagás nada ahora: coordinamos el pago por WhatsApp.') + '</p>' +
        '<p class="carrito__error" id="carritoError" role="alert" hidden></p>' +
        '<button type="submit" class="btn btn--wa btn--block">' + iconoWa() + '<span>Enviar pedido por WhatsApp</span></button>' +
        '<button type="button" class="carrito__volver" id="carritoVolver">← Volver al carrito</button>' +
      '</form>';

    var form = cuerpo.querySelector('#carritoForm');
    var envio = form.querySelector('.carrito__envio');
    form.addEventListener('change', function () { envio.hidden = form.entrega.value !== 'Envío'; });
    form.querySelector('#carritoVolver').addEventListener('click', vistaLista);
    form.addEventListener('submit', function (e) { e.preventDefault(); enviar(form); });
    if (!previo.nombre) form.nombre.focus();
  }

  function enviar(form) {
    var d = {
      nombre: form.nombre.value.trim(),
      entrega: form.entrega.value,
      zona: form.zona.value.trim(),
      comentarios: form.comentarios.value.trim()
    };
    var error = form.querySelector('#carritoError');
    var falta = !d.nombre ? 'tu nombre' : (d.entrega === 'Envío' && !d.zona) ? 'tu localidad o barrio' : '';
    if (falta) { error.textContent = 'Falta completar ' + falta + '.'; error.hidden = false; return; }
    guardarDatos(d);

    var numero = 'LT-' + Date.now().toString(36).toUpperCase().slice(-5);
    var url = 'https://wa.me/' + String(CFG.whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(mensaje(numero, d));
    var abierto = window.open(url, '_blank');
    if (!abierto) location.href = url;
    vistaListo(numero, d, url);
  }

  function mensaje(numero, d) {
    var hayEstimado = items.some(function (i) { return i.desde || i.precio === null; });
    var lineas = items.map(function (i) {
      var extra = [];
      if (i.modelo) extra.push(i.modelo);
      if (i.color) extra.push((i.nombreColor || 'color').toLowerCase() + ' ' + i.color);
      if (i.texto) extra.push((porId[i.id] && porId[i.id].categoria === 'Personalizados' ? 'detalle' : 'texto') + ' "' + i.texto + '"');
      return '• ' + i.cant + ' x ' + i.nombre + (extra.length ? ' (' + extra.join(', ') + ')' : '') +
        ' — ' + (i.precio === null ? 'a cotizar' : (i.desde ? 'desde ' : '') + plata(unitario(i) * i.cant));
    });
    var conFoto = items.some(function (i) { return i.pideFoto || (porId[i.id] && porId[i.id].pideFoto); });
    return '¡Hola LUATEC! Quiero hacer este pedido (' + numero + '):\n\n' +
      lineas.join('\n') +
      (conFoto ? '\n\n📷 Te mando la foto por acá para el producto personalizado.' : '') +
      '\n\nTotal' + (hayEstimado ? ' estimado' : '') + ': ' + plata(total()) +
      '\nEntrega: ' + (d.entrega === 'Envío' ? 'envío a ' + d.zona : 'retiro en ' + (CFG.direccion || 'el taller')) +
      (d.comentarios ? '\nComentarios: ' + d.comentarios : '') +
      '\n\nSoy ' + d.nombre + '. ¡Gracias!';
  }

  function vistaListo(numero, d, url) {
    paso(3);
    items = [];
    guardar();
    cuerpo.innerHTML =
      '<div class="carrito__listo">' +
        '<div class="carrito__okicono">' + iconoWa() + '</div>' +
        '<p class="carrito__ok">¡Listo, ' + esc(d.nombre.split(' ')[0]) + '!</p>' +
        '<p>Se abrió WhatsApp con tu pedido <strong>' + numero + '</strong> ya escrito. <strong>Tocá enviar</strong> en WhatsApp y te respondemos para confirmar colores, pago y entrega.</p>' +
        '<a class="btn btn--wa btn--block" target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">' + iconoWa() + '<span>¿No se abrió? Tocá acá</span></a>' +
        '<button type="button" class="carrito__volver" data-cerrar>Volver a la tienda</button>' +
      '</div>';
  }

  // ---------- Utilidades del carrito ----------
  abrirDesdeHash();

  function abrir() {
    cerrarFicha(true);
    vistaLista();
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    bloquearScroll(true);
    toast.classList.remove('is-visible');
    var x = panel.querySelector('.carrito__x');
    if (x) x.focus();
  }
  function cerrar() {
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    bloquearScroll(false);
  }
  function total() {
    return items.reduce(function (s, i) { return s + (i.precio === null ? 0 : unitario(i) * i.cant); }, 0);
  }
  function actualizarContador() {
    var n = items.reduce(function (s, i) { return s + i.cant; }, 0);
    document.querySelectorAll('[data-carrito-cant]').forEach(function (el) {
      el.textContent = n;
      if (el.closest('.carrito-btn')) el.hidden = n === 0;
    });
    document.querySelectorAll('[data-carrito-total]').forEach(function (el) { el.textContent = plata(total()); });
    barra.hidden = n === 0;
    document.documentElement.classList.toggle('hay-carrito', n > 0);
  }
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(items)); } catch (e) {}
    actualizarContador();
  }
  function leer() {
    try {
      var v = JSON.parse(localStorage.getItem(CLAVE) || '[]');
      // Si un producto cambió de precio o se sacó, se actualiza solo
      return Array.isArray(v) ? v.filter(function (i) { return porId[i.id]; }).map(function (i) {
        var p = porId[i.id];
        var m = p.modelos.filter(function (x) { return x.nombre === i.modelo; })[0];
        i.precio = m && tienePrecio(m.precio) ? Number(m.precio) : p.precio;
        i.desde = m && tienePrecio(m.precio) ? false : p.desde;
        i.mayor = m && m.mayor ? m.mayor : null;
        i.nombre = p.nombre; i.imagen = p.fotos[0];
        return i;
      }) : [];
    } catch (e) { return []; }
  }
  function guardarDatos(d) {
    try { localStorage.setItem('luatec-cliente', JSON.stringify({ nombre: d.nombre, entrega: d.entrega, zona: d.zona })); } catch (e) {}
  }
  function leerDatos() {
    try { return JSON.parse(localStorage.getItem('luatec-cliente') || '{}') || {}; } catch (e) { return {}; }
  }
  function bloquearScroll(si) {
    document.documentElement.classList.toggle('modal-abierto', si);
  }

  // ---------- Utilidades generales ----------
  function tienePrecio(v) { return v !== null && v !== undefined && v !== '' && !isNaN(Number(v)); }
  function precioOrden(p, dir) { return p.precio === null ? dir * Infinity : p.precio; }
  function textoPrecio(p) { return p.precio === null ? 'A cotizar' : (p.desde ? 'Desde ' : '') + plata(p.precio); }
  function precioHtml(p) {
    return p.precio === null ? '<span class="precio__cotizar">A cotizar</span>'
      : (p.desde ? '<small>desde</small> ' : '') + plata(p.precio);
  }
  function etiquetas(p) {
    return '<div class="prod__badges">' +
      (p.proximamente ? '<span class="badge badge--pronto">Próximamente</span>' : '') +
      (p.nuevo && !p.proximamente ? '<span class="badge badge--nuevo">Nuevo</span>' : '') +
      (p.destacado && !p.nuevo && !p.proximamente ? '<span class="badge">Más pedido</span>' : '') +
      (p.personalizable ? '<span class="badge badge--perso">Personalizable</span>' : '') +
    '</div>';
  }
  function muestras(colores, max) {
    if (!colores.length) return '<p class="prod__colores prod__colores--vacio">Hecho a pedido</p>';
    var vis = colores.slice(0, max);
    return '<p class="prod__colores" aria-label="Colores: ' + esc(colores.join(', ')) + '">' +
      vis.map(function (c) { return '<i class="swatch" style="background:' + colorCss(c) + '" title="' + esc(c) + '"></i>'; }).join('') +
      (colores.length > max ? '<span>+' + (colores.length - max) + '</span>' : '') +
      (colores.length === 1 ? '<span>' + esc(colores[0]) + '</span>' : '') +
    '</p>';
  }
  function colorCss(nombre) {
    var v = COLORES[nombre];
    if (!v) {
      // Busca sin importar mayúsculas/acentos
      var n = normal(nombre);
      Object.keys(COLORES).forEach(function (k) { if (normal(k) === n) v = COLORES[k]; });
    }
    return esc(v || '#c9d3e3');
  }
  function plata(n) { return '$' + Number(n || 0).toLocaleString('es-AR'); }
  function campo(name, label, type, auto, req, valor) {
    return '<label class="carrito__campo"><span>' + label + (req ? '' : ' <em>(opcional)</em>') + '</span>' +
      '<input name="' + name + '" type="' + type + '" autocomplete="' + auto + '"' + (req ? ' required' : '') +
      (valor ? ' value="' + esc(valor) + '"' : '') + '></label>';
  }
  function radio(name, value, label, checked) {
    return '<label class="carrito__radio"><input type="radio" name="' + name + '" value="' + value + '"' +
      (checked ? ' checked' : '') + '> <span>' + esc(label) + '</span></label>';
  }
  function copiar(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    var ta = document.createElement('textarea');
    ta.value = t; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
    return Promise.resolve();
  }
  function slug(s) {
    return normal(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function normal(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }
  function cssEsc(s) { return String(s).replace(/["\\]/g, '\\$&'); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------- Íconos ----------
  function svg(d, extra) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + d + '</svg>'; }
  function iconoMas() { return svg('<path d="M12 5v14M5 12h14"/>'); }
  // ---------- Vista previa en vivo (nombres, placas, carteles, toppers) ----------
  function opcionesFuente(nombre, lista) {
    return '<div class="vista__fuentes" role="radiogroup">' + lista.map(function (f, i) {
      return '<label class="vista__fuente"><input type="radio" name="' + nombre + '" value="' + i + '"' + (i === 0 ? ' checked' : '') + '>' +
        '<span style="font-family:' + f.f.replace(/'/g, '&#39;') + ';font-weight:' + f.w + '">' + f.n + '</span></label>';
    }).join('') + '</div>';
  }
  function opcionesColor(nombre, ini) {
    return '<div class="ficha__swatches">' + COLORES_LETRA.map(function (c) {
      return '<label class="swatch-op" title="' + esc(c) + '"><input type="radio" name="' + nombre + '" value="' + esc(c) + '"' + (c === ini ? ' checked' : '') + '>' +
        '<span class="swatch" style="background:' + colorCss(c) + '"></span><span class="sr-only">' + esc(c) + '</span></label>';
    }).join('') + '</div>';
  }
  function camposVista(p) {
    var campos = CAMPOS_VISTA[p.vistaPrevia] || [];
    if (p.vistaPrevia === 'nombre3d') {
      return '<div class="vista">' +
        '<p class="vista__titulo">Así quedaría <em>(dibujo aproximado)</em></p>' +
        '<div class="vista__lienzo" id="vistaLienzo"></div>' +
        '<div class="vista__campos">' + campos.map(function (c) {
          return '<label class="ficha__campo"><span>' + esc(c.l) + '</span><input type="text" data-vista="' + c.k + '" maxlength="' + c.max + '" placeholder="' + esc(c.ej) + '"></label>';
        }).join('') + '</div>' +
        '<div class="vista__grupo"><p class="vista__sub">Letra grande · tipografía</p>' + opcionesFuente('vistaFuenteL', FUENTES_LETRA) +
          '<p class="vista__sub">Letra grande · color: <strong data-nom="vistaColorL">Rosa</strong></p>' + opcionesColor('vistaColorL', 'Rosa') + '</div>' +
        '<div class="vista__grupo"><p class="vista__sub">Nombre · tipografía</p>' + opcionesFuente('vistaFuenteN', FUENTES_NOMBRE) +
          '<p class="vista__sub">Nombre · color: <strong data-nom="vistaColorN">Blanco</strong></p>' + opcionesColor('vistaColorN', 'Blanco') + '</div>' +
      '</div>';
    }
    return '<div class="vista">' +
      '<p class="vista__titulo">Así quedaría <em>(dibujo aproximado)</em></p>' +
      '<div class="vista__lienzo" id="vistaLienzo"></div>' +
      '<div class="vista__fuentes" role="radiogroup" aria-label="Tipo de letra">' + FUENTES.map(function (f, i) {
        return '<label class="vista__fuente"><input type="radio" name="vistaFuente" value="' + i + '"' + (i === 0 ? ' checked' : '') + '>' +
          '<span style="font-family:' + f.f.replace(/'/g, '&#39;') + ';font-weight:' + f.w + '">' + f.n + '</span></label>';
      }).join('') + '</div>' +
      '<div class="vista__campos">' + campos.map(function (c) {
        return '<label class="ficha__campo"><span>' + esc(c.l) + '</span><input type="text" data-vista="' + c.k + '" maxlength="' + c.max + '" placeholder="' + esc(c.ej) + '"></label>';
      }).join('') + '</div>' +
    '</div>';
  }

  function datosVista(raiz, p) {
    var val = function (n, def) { return (raiz.querySelector('[name="' + n + '"]:checked') || {}).value || def; };
    var d = { fuente: Number(val('vistaFuente', 0)),
      fuenteL: Number(val('vistaFuenteL', 0)), fuenteN: Number(val('vistaFuenteN', 0)),
      colorL: val('vistaColorL', 'Rosa'), colorN: val('vistaColorN', 'Blanco') };
    raiz.querySelectorAll('[data-nom]').forEach(function (el) { el.textContent = d[el.getAttribute('data-nom') === 'vistaColorL' ? 'colorL' : 'colorN']; });
    (CAMPOS_VISTA[p.vistaPrevia] || []).forEach(function (c) {
      var inp = raiz.querySelector('[data-vista="' + c.k + '"]');
      d[c.k] = inp ? inp.value.trim() : '';
      d['_' + c.k] = d[c.k] || c.ej;
    });
    return d;
  }

  function textoVista(p, d) {
    var partes = [];
    (CAMPOS_VISTA[p.vistaPrevia] || []).forEach(function (c) { if (d[c.k]) partes.push(d[c.k]); });
    if (!partes.length) return '';
    if (p.vistaPrevia === 'nombre3d') {
      return d.nombre + ' · letra ' + d.nombre.charAt(0).toUpperCase() + ' ' + d.colorL.toLowerCase() + ' (' + FUENTES_LETRA[d.fuenteL].n + ')' +
        ' · nombre ' + d.colorN.toLowerCase() + ' (' + FUENTES_NOMBRE[d.fuenteN].n + ')';
    }
    return partes.join(' · ') + ' · letra ' + FUENTES[d.fuente].n.toLowerCase();
  }

  function tam(txt, ancho, max) { return Math.min(max, ancho / Math.max(1, String(txt).length * 0.62)); }

  function dibujoVista(p, modelo, d) {
    var F = FUENTES[d.fuente], NAV = '#020D5C';
    var t = function (x, y, s, txt, col, extra) {
      return '<text x="' + x + '" y="' + y + '" font-family="' + F.f.replace(/'/g, '&#39;') + '" font-weight="' + F.w + '" font-size="' + s.toFixed(1) + '" fill="' + (col || NAV) + '" text-anchor="middle" dominant-baseline="middle"' + (extra || '') + '>' + esc(txt) + '</text>';
    };
    var chico = function (x, y, s, txt, col) {
      return '<text x="' + x + '" y="' + y + '" font-family="Manrope, Arial, sans-serif" font-weight="600" font-size="' + s + '" fill="' + (col || '#555B70') + '" text-anchor="middle" dominant-baseline="middle">' + esc(txt) + '</text>';
    };
    var base = function (x, w, y) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="12" rx="4" fill="#d9c2a0"/>'; };
    var corazon = function (cx, cy, s, fill) {
      return '<path d="M' + cx + ' ' + (cy + s * 0.9) + ' C' + (cx - s * 1.4) + ' ' + cy + ' ' + (cx - s * 0.9) + ' ' + (cy - s * 0.9) + ' ' + cx + ' ' + (cy - s * 0.35) +
        ' C' + (cx + s * 0.9) + ' ' + (cy - s * 0.9) + ' ' + (cx + s * 1.4) + ' ' + cy + ' ' + cx + ' ' + (cy + s * 0.9) + 'Z" fill="' + fill + '"/>';
    };
    var estrella = function (cx, cy, r, fill) {
      var pts = [];
      for (var i = 0; i < 10; i++) { var rr = i % 2 ? r * 0.45 : r; pts.push((cx + rr * Math.sin(i * Math.PI / 5)).toFixed(1) + ' ' + (cy - rr * Math.cos(i * Math.PI / 5)).toFixed(1)); }
      return '<path d="M' + pts.join(' L') + 'Z" fill="' + fill + '"/>';
    };
    var s = '', m = modelo || '';
    var nombre = d._nombre;

    var tipo = p.vistaPrevia === 'nombre3d' ? (m.indexOf('Topper') === 0 ? 'topper' : (m ? 'letra' : 'inicial')) : p.vistaPrevia;
    if (tipo === 'inicial') {
      var FL = FUENTES_LETRA[d.fuenteL], FN = FUENTES_NOMBRE[d.fuenteN];
      var pinta = function (c, id) {
        if (c !== 'Dorado') return (window.LUATEC_COLORES || {})[c] || '#ccc';
        s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a67c1a"/><stop offset=".5" stop-color="#f1d27a"/><stop offset="1" stop-color="#b88c22"/></linearGradient></defs>';
        return 'url(#' + id + ')';
      };
      var cL = pinta(d.colorL, 'gL'), cN = pinta(d.colorN, 'gN');
      var tx = function (x, y, size, txt, F2, col, extra) {
        return '<text x="' + x + '" y="' + y + '" font-family="' + F2.f.replace(/'/g, '&#39;') + '" font-weight="' + F2.w + '" font-size="' + size.toFixed(1) + '" fill="' + col + '" text-anchor="middle" dominant-baseline="central"' + (extra || '') + '>' + esc(txt) + '</text>';
      };
      s += '<ellipse cx="150" cy="204" rx="110" ry="9" fill="#000" opacity=".08"/>' +
        tx(150, 108, 196, nombre.charAt(0).toUpperCase(), FL, cL, ' filter="drop-shadow(0 3px 2px rgba(0,0,0,.18))"') +
        tx(150, 116, tam(nombre, 250, 62) * 1.05, nombre, FN, cN, ' stroke="#00000055" stroke-width="2.5" paint-order="stroke"');
    } else if (tipo === 'chapita') {
      var OSC = '#2f3645', ROS = '#e99a92', CRE = '#fbf3e6', HUECO = '#f5f0e8';
      var forma = function (cuerpo) { return '<g fill="' + OSC + '" stroke="' + OSC + '" stroke-width="22" stroke-linejoin="round">' + cuerpo + '</g>'; };
      var rosa = function (cuerpo) { return '<g fill="' + ROS + '">' + cuerpo + '</g>'; };
      var argolla = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="17" fill="' + OSC + '"/><circle cx="' + x + '" cy="' + y + '" r="7" fill="' + HUECO + '"/>'; };
      var nom = function (x, y, ancho, max) { return t(x, y, tam(nombre, ancho, max), nombre, CRE, ' stroke="' + OSC + '" stroke-width="1.2"'); };
      if (m === 'Hueso') {
        var hueso = '<rect x="78" y="86" width="144" height="48" rx="8"/><circle cx="74" cy="88" r="26"/><circle cx="74" cy="132" r="26"/><circle cx="226" cy="88" r="26"/><circle cx="226" cy="132" r="26"/>';
        s += argolla(36, 110) + forma(hueso) + rosa(hueso) + nom(150, 112, 128, 40);
      } else if (m === 'Carita de gato') {
        var gato = '<path d="M94 104 L98 40 L140 70Z"/><path d="M206 104 L202 40 L160 70Z"/><circle cx="150" cy="126" r="66"/>';
        s += forma(gato) + rosa(gato) + argolla(150, 58) + nom(150, 134, 108, 40);
      } else if (m === 'Carita de perro') {
        var orejas = '<ellipse cx="90" cy="112" rx="26" ry="50" transform="rotate(22 90 112)"/><ellipse cx="210" cy="112" rx="26" ry="50" transform="rotate(-22 210 112)"/>';
        var cara = '<circle cx="150" cy="118" r="64"/>';
        s += argolla(150, 46) + forma(orejas + cara) + '<g fill="#d9837b">' + orejas + '</g>' + '<circle cx="150" cy="118" r="64" fill="' + ROS + '" stroke="' + OSC + '" stroke-width="8"/>' + nom(150, 122, 104, 40);
      } else {
        var dedos = '<ellipse cx="86" cy="106" rx="22" ry="26" transform="rotate(-25 86 106)"/><ellipse cx="124" cy="70" rx="22" ry="28" transform="rotate(-8 124 70)"/>' +
          '<ellipse cx="176" cy="70" rx="22" ry="28" transform="rotate(8 176 70)"/><ellipse cx="214" cy="106" rx="22" ry="26" transform="rotate(25 214 106)"/>';
        var almohada = '<ellipse cx="150" cy="154" rx="64" ry="46"/>';
        s += argolla(150, 30) + forma('<ellipse cx="150" cy="120" rx="76" ry="58"/>' + dedos + almohada) + rosa(dedos + almohada) + nom(150, 160, 104, 38);
      }
    } else if (tipo === 'nacimiento') {
      var datos1 = [d._fecha, d._hora].join('  ·  '), datos2 = [d._peso, d._medida].join('  ·  ');
      if (m === 'Nube') {
        s += '<path d="M70 150 Q44 150 44 126 Q44 100 72 102 Q76 70 112 72 Q130 44 164 58 Q202 52 208 90 Q240 92 238 122 Q236 150 208 150Z" fill="#fff" stroke="#bcd7f5" stroke-width="5"/>' +
          t(141, 112, tam(nombre, 150, 46), nombre);
      } else if (m === 'Luna') {
        s += '<path d="M96 40 A62 62 0 1 0 96 164 A40 62 0 1 1 96 40Z" fill="#f6d77a"/>' +
          '<path d="M228 52 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1Z" fill="#f6d77a"/>' +
          t(176, 104, tam(nombre, 150, 46), nombre);
      } else if (m === 'Corazón') {
        s += corazon(150, 98, 70, '#f4b6c8') + t(150, 98, tam(nombre, 120, 40), nombre, '#fff');
      } else {
        s += '<path d="M54 160 A96 96 0 0 1 246 160" fill="none" stroke="#f4b6c8" stroke-width="22"/>' +
          '<path d="M78 160 A72 72 0 0 1 222 160" fill="none" stroke="#f6d77a" stroke-width="22"/>' +
          '<path d="M102 160 A48 48 0 0 1 198 160" fill="none" stroke="#a9dcc8" stroke-width="22"/>' +
          t(150, 92, tam(nombre, 190, 50), nombre, NAV, ' stroke="#fff" stroke-width="6" paint-order="stroke"');
      }
      s += base(40, 220, 166) + chico(150, 190, 12, datos1) + chico(150, 207, 12, datos2);
    } else if (tipo === 'letra') {
      var ini = nombre.charAt(0).toUpperCase();
      if (m === 'Letra sola') {
        s += t(150, 112, 170, ini, '#a9dcc8', ' stroke="' + NAV + '" stroke-width="3"') + base(80, 140, 196);
      } else if (m === 'Letra + nombre') {
        s += t(150, 110, 170, ini, '#dbe7ff') + t(150, 112, tam(nombre, 220, 56), nombre, NAV, ' stroke="#fff" stroke-width="6" paint-order="stroke"') + base(80, 140, 196);
      } else {
        s += t(150, 108, tam(nombre, 260, 90), nombre, '#f4b6c8', ' stroke="' + NAV + '" stroke-width="2.5"') + base(30, 240, 196);
      }
    } else if (tipo === 'cartel') {
      var sub = d.sub;
      if (m.indexOf('Para la puerta') === 0) {
        s += '<rect x="30" y="0" width="240" height="220" fill="#e6dccb"/><rect x="40" y="10" width="220" height="210" rx="4" fill="none" stroke="#cbbda5" stroke-width="2"/>' +
          '<circle cx="236" cy="150" r="7" fill="#b8a27a"/>' +
          '<rect x="60" y="44" width="180" height="100" rx="22" fill="#020D5C"/>' +
          t(150, sub ? 86 : 96, tam(nombre, 160, 36), nombre, '#fff') + (sub ? chico(150, 120, 13, sub, '#a8bcff') : '') +
          chico(150, 176, 11, 'Se pega con doble faz', '#7a6a4f');
      } else if (m === 'Logo redondo') {
        s += '<circle cx="150" cy="104" r="90" fill="#020D5C"/><circle cx="150" cy="104" r="78" fill="none" stroke="#6FA8FF" stroke-width="2" stroke-dasharray="4 6"/>' +
          estrella(150, 62, 16, '#6FA8FF') + t(150, sub ? 108 : 114, tam(nombre, 130, 32), nombre, '#fff') + (sub ? chico(150, 142, 12, sub, '#a8bcff') : '');
      } else {
        s += '<rect x="16" y="46" width="268" height="128" rx="14" fill="#020D5C"/><rect x="26" y="56" width="248" height="108" rx="8" fill="none" stroke="#6FA8FF" stroke-width="2"/>' +
          t(150, sub ? 100 : 110, tam(nombre, 230, 46), nombre, '#fff') + (sub ? chico(150, 140, 15, sub, '#a8bcff') : '');
      }
    } else if (tipo === 'topper') {
      var oro = 'url(#oro)', num = d._num;
      s += '<defs><linearGradient id="oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a67c1a"/><stop offset=".5" stop-color="#f1d27a"/><stop offset="1" stop-color="#b88c22"/></linearGradient></defs>';
      if (m === 'Topper número') {
        s += t(150, 100, 150, num, oro) + t(150, 172, tam(nombre, 200, 24), nombre, NAV);
      } else if (m === 'Topper frase') {
        s += estrella(70, 44, 16, oro) + estrella(150, 30, 11, oro) + estrella(230, 44, 16, oro) +
          t(150, 104, tam(nombre + ' ' + num, 270, 44), nombre + (d.num ? ' ' + num : ''), oro);
      } else {
        s += t(150, 72, tam(nombre, 260, 52), nombre, oro) + t(150, 144, 70, num, oro);
      }
      s += '<rect x="118" y="186" width="6" height="34" rx="2" fill="#b88c22"/><rect x="176" y="186" width="6" height="34" rx="2" fill="#b88c22"/>';
    }
    return '<svg viewBox="0 0 300 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Vista previa">' + s + '</svg>';
  }

  function iconoCamara() {
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  }
  function iconoCheck() { return svg('<path d="M20 6 9 17l-5-5"/>'); }
  function iconoTacho() { return svg('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'); }
  function iconoInfo() { return svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'); }
  function iconoLink() { return svg('<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>'); }
  function iconoCarrito() { return svg('<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20.5" r="1.2"/><circle cx="17" cy="20.5" r="1.2"/>'); }
  function iconoWa() {
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
  }
})();
