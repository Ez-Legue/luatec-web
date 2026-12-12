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
                     Dejalo vacío [] si el producto no se elige por color
                     (en los personalizados los colores se charlan por WhatsApp).
     vistaPrevia   → Opcional. Dibujo en vivo con lo que escribe el cliente:
                     "letra", "nacimiento", "cartel" o "topper"
     modelos       → Opcional. Modelos para elegir, con dibujo o foto:
                     [{ nombre: "Cilindro", foto: "croquis/lampara-cilindro.svg" }]
                     También sirve para medidas con precio:
                     [{ nombre: "Chico · 15 x 8 cm", precio: 8000 }]
     fotosColor    → Opcional. Foto que se muestra al elegir cada color:
                     { "Dorado": "estatua-dorada.jpg" }
     nombreColor   → Opcional. Cómo se llama la elección en vez de "Color".
                     Ej: "Terminación" (estatua: Piedra, Dorado o Plateado)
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
    nombre: "Estatua o busto con tu foto",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "Mandanos una foto y la convertimos en una figura impresa en 3D. Podés pedir: busto, cuerpo entero, con tu mascota, de pareja o de toda la familia. Te mostramos la vista previa antes de imprimir.",
    material: "PLA · terminación piedra, dorada o plateada",
    medidas: "De 10 a 20 cm de alto",
    precio: null,
    desde: false,
    fotos: ["estatua-abuela.jpg", "estatua.jpg"],
    colores: ["Piedra", "Dorado", "Plateado"],
    modelos: [
      { nombre: "Busto", foto: "croquis/estatua-busto.svg" },
      { nombre: "Cuerpo entero", foto: "croquis/estatua-cuerpo.svg" },
      { nombre: "Con mascota", foto: "croquis/estatua-mascota.svg" },
      { nombre: "Pareja o familia", foto: "croquis/estatua-pareja.svg" }
    ],
    nombreColor: "Terminación",
    personalizable: true,
    ejemplo: "Ej: busto de 15 cm",
    pideFoto: true,
    nuevo: true,
    destacado: true,
    visible: true
  },
  {
    nombre: "Lámpara que muestra tu foto al prenderla",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "Apagada parece un relieve blanco; prendida aparece tu foto iluminada (litofanía). Podés pedir: cilindro, cubo con 4 fotos, corazón o luna. Un regalo que emociona.",
    material: "PLA blanco · LED cálido",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["litofania.jpg"],
    colores: [],
    modelos: [
      { nombre: "Cilindro", foto: "croquis/lampara-cilindro.svg" },
      { nombre: "Cubo 4 fotos", foto: "croquis/lampara-cubo.svg" },
      { nombre: "Corazón", foto: "croquis/lampara-corazon.svg" },
      { nombre: "Luna", foto: "croquis/lampara-luna.svg" },
      { nombre: "Marco con pie", foto: "croquis/lampara-marco.svg" }
    ],
    personalizable: false,
    pideFoto: true,
    nuevo: false,
    destacado: true,
    visible: true
  },
  {
    nombre: "Letra gigante con nombre para el cuarto",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "Una inicial grande con el nombre encima. Podés pedir: para el cuarto de los chicos, nombres para colgar en la pared, centros de mesa o carteles para cumpleaños.",
    material: "PLA · colores a elección",
    medidas: "Aprox. 15 cm",
    precio: null,
    desde: false,
    fotos: ["letrero.jpg"],
    colores: [],
    vistaPrevia: "letra",
    modelos: [
      { nombre: "Letra sola", foto: "croquis/letra-sola.svg" },
      { nombre: "Nombre completo", foto: "croquis/letra-nombre.svg" },
      { nombre: "Letra + nombre", foto: "croquis/letra-combo.svg" }
    ],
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
    ilustrativa: true,
    descripcion: "Tu foto convertida en un rompecabezas impreso en 3D. Podés pedir: forma de corazón, estrella, cuadrado o la silueta de tu mascota.",
    material: "PLA multicolor",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["rompecabezas.jpg"],
    colores: [],
    modelos: [
      { nombre: "Rectángulo", foto: "croquis/rompe-rectangulo.svg" },
      { nombre: "Corazón", foto: "croquis/rompe-corazon.svg" },
      { nombre: "Círculo", foto: "croquis/rompe-circulo.svg" },
      { nombre: "Cuadrado", foto: "croquis/rompe-cuadrado.svg" },
      { nombre: "Estrella", foto: "croquis/rompe-estrella.svg" },
      { nombre: "Silueta de tu mascota", foto: "croquis/rompe-mascota.svg" }
    ],
    personalizable: true,
    ejemplo: "Ej: unas 30 piezas, para regalar",
    pideFoto: true,
    nuevo: false,
    destacado: false,
    visible: true
  },
  {
    nombre: "Placa de nacimiento para bebé",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "El nombre, la fecha, la hora, el peso y la medida del bebé, con foto opcional. Podés pedir: arcoíris, nube, luna o corazón, en los colores del cuarto.",
    material: "PLA · colores a elección",
    medidas: "Aprox. 20 cm",
    precio: null,
    desde: false,
    fotos: ["nacimiento.jpg"],
    colores: [],
    vistaPrevia: "nacimiento",
    modelos: [
      { nombre: "Arcoíris", foto: "croquis/nac-arcoiris.svg" },
      { nombre: "Nube", foto: "croquis/nac-nube.svg" },
      { nombre: "Luna", foto: "croquis/nac-luna.svg" },
      { nombre: "Corazón", foto: "croquis/nac-corazon.svg" }
    ],
    personalizable: true,
    ejemplo: "Ej: Mila · 12/05 · 07:42 · 3,180 kg · 51 cm",
    pideFoto: false,
    nuevo: true,
    destacado: false,
    visible: true
  },
  {
    nombre: "Topper de torta con nombre y edad",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "Para decorar la torta del cumple. Podés pedir: con nombre y edad, con el personaje o tema de la fiesta, o un \"Feliz cumple\" elegante en dorado.",
    material: "PLA · colores a elección",
    medidas: "Aprox. 15 cm de ancho",
    precio: null,
    desde: false,
    fotos: ["topper.svg"],
    colores: [],
    vistaPrevia: "topper",
    modelos: [
      { nombre: "Nombre + edad", foto: "croquis/topper-nombre.svg" },
      { nombre: "Número grande", foto: "croquis/topper-numero.svg" },
      { nombre: "Frase con estrellas", foto: "croquis/topper-estrellas.svg" }
    ],
    personalizable: true,
    ejemplo: "Ej: Leon 5, tema dinosaurios",
    pideFoto: false,
    nuevo: true,
    destacado: false,
    visible: true
  },
  {
    nombre: "Cartel o placa con tu nombre o logo",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "Letras en relieve con el diseño que quieras. Podés pedir: cartel para tu local, número y apellido para la puerta, placa para escritorio o carteles de \"pagá con QR\" e Instagram.",
    material: "PLA · colores a elección",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["placa.jpg"],
    colores: [],
    modelos: [
      { nombre: "Chico · 15 x 8 cm", precio: null },
      { nombre: "Mediano · 25 x 12 cm", precio: null },
      { nombre: "Grande · 35 x 18 cm", precio: null }
    ],
    personalizable: true,
    ejemplo: "Ej: Taller Sofi, con una tacita",
    pideFoto: false,
    nuevo: false,
    destacado: false,
    visible: true
  },
  {
    nombre: "Cortadores y sellos de galletas a medida",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "Con la forma, el nombre o el dibujo que quieras. Podés pedir: formas para cumpleaños, nombres, el logo de tu emprendimiento o sellos de \"Gracias\".",
    material: "PLA apto contacto breve con masa",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["cortadores.jpg"],
    colores: [],
    modelos: [
      { nombre: "Silueta", foto: "croquis/cortador-silueta.svg" },
      { nombre: "Con sello", foto: "croquis/cortador-sello.svg" },
      { nombre: "Set de formas", foto: "croquis/cortador-set.svg" }
    ],
    personalizable: true,
    ejemplo: "Ej: nombre Mia + forma de corazón",
    pideFoto: false,
    nuevo: false,
    destacado: false,
    visible: true
  },
  {
    nombre: "Llavero con QR o tarjeta de contacto",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "Un llavero o tarjeta con un código QR que lleva a tu Instagram, tu WhatsApp, tu Wi-Fi o tu menú. Podés pedir: con tu logo, con tu nombre o con forma de tarjeta.",
    material: "PLA · colores a elección",
    medidas: "Aprox. 5 x 8 cm",
    precio: null,
    desde: false,
    fotos: ["llavero.svg"],
    colores: [],
    modelos: [
      { nombre: "Llavero QR", foto: "croquis/llavero-rect.svg" },
      { nombre: "Tarjeta QR", foto: "croquis/llavero-tarjeta.svg" },
      { nombre: "Redondo QR", foto: "croquis/llavero-redondo.svg" }
    ],
    personalizable: true,
    ejemplo: "Ej: QR a @miemprendimiento",
    pideFoto: false,
    nuevo: false,
    destacado: false,
    visible: true
  },
  {
    nombre: "Nombres para lápices, pulseras y cables",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "Nombres en colores que se enganchan en el lápiz, la pajita, la pulsera o el cable del cargador. Ideal para la vuelta al cole y souvenirs.",
    material: "PLA · colores a elección",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["llavero.svg"],
    colores: [],
    modelos: [
      { nombre: "Para lápiz", foto: "croquis/nombre-lapiz.svg" },
      { nombre: "Para pulsera", foto: "croquis/nombre-pulsera.svg" },
      { nombre: "Para cable", foto: "croquis/nombre-cable.svg" }
    ],
    personalizable: true,
    ejemplo: "Ej: Mati, Cami y Juli",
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
  "Dorado":       "linear-gradient(135deg, #a67c1a, #f1d27a 50%, #b88c22)",
  "Plateado":     "linear-gradient(135deg, #8d939c, #eef0f3 50%, #a3a9b2)",
  "Piedra":       "radial-gradient(circle at 30% 30%, #d6d1c7, #a29c90 70%, #8a8478)",
  "Madera":       "#a0703c",
  "Transparente": "linear-gradient(135deg, #ffffff 0 45%, #d7e6f7 45% 55%, #ffffff 55%)",
  "Multicolor":   "conic-gradient(#d62828, #f4c430, #2a9d55, #1b4f91, #7b4fbf, #d62828)"
};
