/* =========================================================
   LUATEC · LISTA DE PRODUCTOS
   ---------------------------------------------------------
   Este es el ÚNICO archivo que tenés que tocar para agregar,
   cambiar o sacar productos. La tienda se arma sola.

   Cada producto va entre { } y separado del siguiente con una coma.
   Copiá un bloque, pegalo abajo del último y cambiá los datos.

   Campos:
     nombre        → Título del producto
     categoria     → Ej: Accesorios, Hogar, Organización, Técnico (o una nueva)
     descripcion   → Una o dos frases
     material      → Ej: "PLA · 2 colores"
     medidas       → Opcional. Ej: "5 x 3 cm"
     precio        → Solo el número, sin $ ni puntos (ej: 3500).
                     Si es a cotizar, poné null
     desde         → true = muestra "Desde $..."; false = precio exacto
     fotos         → Lista de fotos dentro de productos/imagenes/
                     La primera es la principal. Ej: ["mate-1.jpg", "mate-2.jpg"]
     colores       → Colores disponibles, con los nombres de la lista
                     LUATEC_COLORES de abajo. Ej: ["Negro", "Blanco", "Azul"]
                     Dejalo vacío [] si el producto no se elige por color.
     personalizable→ true = el cliente puede escribir un nombre o texto
     ejemplo       → Opcional. Ejemplo que se ve en el cuadro de texto (ej: "Ej: J · Jessica")
     ilustrativa   → true = muestra "Imagen ilustrativa" sobre la foto (para fotos de ejemplo)
     pideFoto      → true = se hace con la foto del cliente: le avisa que la mande por WhatsApp
     nuevo         → true = etiqueta "NUEVO"
     destacado     → true = aparece primero y en la portada
     visible       → false = lo oculta sin borrarlo
   ========================================================= */

window.LUATEC_PRODUCTOS = [
  {
    nombre: "Creá tu estatua",
    categoria: "Personalizados",
    descripcion: "Mandanos una foto y la convertimos en una estatua impresa en 3D: busto o cuerpo entero. Te mostramos la vista previa antes de imprimir.",
    material: "PLA · terminación mate",
    medidas: "De 10 a 20 cm de alto",
    precio: null,
    desde: false,
    fotos: ["estatua.svg"],
    colores: ["Blanco", "Gris", "Dorado"],
    personalizable: true,
    ejemplo: "Ej: busto de 15 cm",
    pideFoto: true,
    nuevo: true,
    destacado: true,
    visible: true
  },
  {
    nombre: "Lámpara litofanía con tu foto",
    categoria: "Personalizados",
    descripcion: "Apagada parece un relieve blanco; prendida aparece tu foto iluminada. Un regalo que emociona.",
    material: "PLA blanco · LED cálido",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["litofania.svg"],
    colores: [],
    personalizable: false,
    pideFoto: true,
    nuevo: false,
    destacado: true,
    visible: true
  },
  {
    nombre: "Letrero con inicial y nombre",
    categoria: "Personalizados",
    descripcion: "Una inicial grande con el nombre encima, para el cuarto de los chicos, un escritorio o un evento.",
    material: "PLA · 2 colores",
    medidas: "Aprox. 15 cm",
    precio: null,
    desde: false,
    fotos: ["letrero.svg"],
    colores: ["Blanco", "Rosa", "Celeste", "Violeta", "Amarillo", "Verde", "Negro"],
    personalizable: true,
    ejemplo: "Ej: J · Jessica",
    pideFoto: false,
    nuevo: false,
    destacado: false,
    visible: true
  },
  {
    nombre: "Rompecabezas con tu foto",
    categoria: "Personalizados",
    descripcion: "Tu foto convertida en un rompecabezas impreso en 3D, en forma de corazón, estrella o cuadrado.",
    material: "PLA multicolor",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["rompecabezas.svg"],
    colores: [],
    personalizable: true,
    ejemplo: "Ej: forma de corazón",
    pideFoto: true,
    nuevo: false,
    destacado: false,
    visible: true
  },
  {
    nombre: "Placa o cartel con tu texto",
    categoria: "Personalizados",
    descripcion: "Placas de identificación, carteles para tu local o tu puerta, con letras en relieve y el diseño que quieras.",
    material: "PLA · 2 colores",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["placa.svg"],
    colores: ["Blanco", "Negro", "Madera", "Gris", "Azul"],
    personalizable: true,
    ejemplo: "Ej: Taller Sofi, con una tacita",
    pideFoto: false,
    nuevo: false,
    destacado: false,
    visible: true
  },
  {
    nombre: "Cortadores de galletas",
    categoria: "Personalizados",
    descripcion: "Cortadores y sellos con la forma, el nombre o el dibujo que quieras. Ideales para cumpleaños y emprendimientos de pastelería.",
    material: "PLA apto contacto breve con masa",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["cortadores.svg"],
    colores: ["Rosa", "Celeste", "Rojo", "Amarillo", "Verde", "Violeta"],
    personalizable: true,
    ejemplo: "Ej: nombre Mia + forma de corazón",
    pideFoto: false,
    nuevo: false,
    destacado: false,
    visible: true
  },
  {
    nombre: "Llaveros personalizados",
    categoria: "Accesorios",
    descripcion: "Nombres, logos o formas a medida. Ideales para regalos, eventos y merchandising.",
    material: "PLA · 2 colores",
    medidas: "Aprox. 5 cm",
    precio: 3500,
    desde: true,
    fotos: ["llavero.svg"],
    colores: ["Negro", "Blanco", "Azul", "Rojo", "Rosa", "Verde"],
    personalizable: true,
    ejemplo: "Ej: Sofi, o Juan 10 con los colores de tu equipo",
    nuevo: false,
    destacado: true,
    visible: true
  },
  {
    nombre: "Lámpara luna",
    categoria: "Hogar",
    descripcion: "EJEMPLO de producto nuevo: cambiá estos datos por tu próximo lanzamiento.",
    material: "PLA blanco · LED cálido",
    medidas: "",
    precio: 18500,
    desde: false,
    fotos: ["lampara.svg"],
    colores: ["Blanco"],
    personalizable: false,
    nuevo: true,
    destacado: true,
    visible: true
  },
  {
    nombre: "Objetos de decoración",
    categoria: "Hogar",
    descripcion: "Floreros, portamacetas y piezas decorativas con geometrías imposibles de moldear a mano.",
    material: "PETG · resistente",
    medidas: "",
    precio: 9800,
    desde: true,
    fotos: ["decoracion.svg"],
    colores: ["Blanco", "Negro", "Gris", "Madera"],
    personalizable: false,
    nuevo: false,
    destacado: false,
    visible: true
  },
  {
    nombre: "Organizadores a medida",
    categoria: "Organización",
    descripcion: "Cajas modulares y separadores diseñados para el espacio exacto que tenés disponible.",
    material: "PLA+ · modular",
    medidas: "A medida",
    precio: 7200,
    desde: true,
    fotos: ["organizador.svg"],
    colores: ["Negro", "Blanco", "Gris"],
    personalizable: false,
    nuevo: false,
    destacado: false,
    visible: true
  },
  {
    nombre: "Piezas y prototipos",
    categoria: "Técnico",
    descripcion: "Repuestos, soportes y prototipos funcionales para proyectos personales o de empresa.",
    material: "ABS · alta resistencia",
    medidas: "A medida",
    precio: null,
    desde: false,
    fotos: ["tecnico.svg"],
    colores: [],
    personalizable: false,
    nuevo: false,
    destacado: false,
    visible: true
  }
];

/* ---------------------------------------------------------
   Colores: nombre → color que se ve en la muestra (círculo).
   Si usás un color nuevo, agregalo acá con su código.
   --------------------------------------------------------- */
window.LUATEC_COLORES = {
  "Negro":        "#16181d",
  "Blanco":       "#f7f7f5",
  "Gris":         "#8b919c",
  "Rojo":         "#d62828",
  "Azul":         "#1b4f91",
  "Celeste":      "#7cc4ff",
  "Verde":        "#2a9d55",
  "Amarillo":     "#f4c430",
  "Naranja":      "#f77f00",
  "Rosa":         "#f4a6c4",
  "Violeta":      "#7b4fbf",
  "Dorado":       "#c9a227",
  "Plateado":     "#c0c4cc",
  "Madera":       "#a0703c",
  "Transparente": "linear-gradient(135deg, #ffffff 0 45%, #d7e6f7 45% 55%, #ffffff 55%)",
  "Multicolor":   "conic-gradient(#d62828, #f4c430, #2a9d55, #1b4f91, #7b4fbf, #d62828)"
};
