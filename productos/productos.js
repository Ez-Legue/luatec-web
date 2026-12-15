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
                     "nombre3d" (letra y nombre), "chapita", "nacimiento" o "cartel"
     tipoModelo    → Opcional. Cómo se llaman las opciones: "modelo", "medida", "forma" o "cantidad"
                     Cada opción puede tener precio, nota ("Hasta 4 emojis") y
                     mayor: { desde: 30, precio: 1000 } (precio por cantidad)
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
     porMayor      → true = muestra el botón grande "Consultar por mayor" (WhatsApp)
     pedidoDirecto → true = en la ficha solo se pone la cantidad y va directo a WhatsApp
     proximamente  → true = se ve con la etiqueta "Próximamente" y se consulta por WhatsApp
   ========================================================= */

window.LUATEC_PRODUCTOS = [
  {
    nombre: "Lámpara con mi foto",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "Apagada parece un relieve blanco; prendida aparece tu foto iluminada (litofanía). Puede ser en forma de luna o la clásica: la forma la charlamos por WhatsApp. Un regalo que emociona.",
    material: "PLA blanco · LED cálido",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["lampara-luna-familia.jpg", "litofania.jpg", "lampara-luna-encendida.jpg", "lampara-luna-fotos.jpg"],
    colores: [],
    personalizable: false,
    pideFoto: true,
    nuevo: false,
    destacado: true,
    visible: true
  },
  {
    nombre: "Estatua o busto con tu foto",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "Mandanos una foto y la convertimos en una figura impresa en 3D. Te mostramos la vista previa antes de imprimir.",
    material: "PLA · dorado, blanco o negro",
    medidas: "De 10 a 20 cm de alto",
    precio: null,
    desde: false,
    fotos: ["estatua-abuela.jpg", "estatua-busto-anteojos.jpg"],
    colores: ["Dorado", "Blanco", "Negro"],
    personalizable: true,
    ejemplo: "Ej: busto de 15 cm",
    pideFoto: true,
    nuevo: true,
    destacado: true,
    visible: true
  },
  {
    nombre: "Nombres y letras en 3D",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "Tu nombre o tu inicial en 3D, para el cuarto, la pared, la mesa o la torta del cumple. Escribinos qué querés que diga y lo armamos.",
    material: "PLA · colores a elección",
    medidas: "Letras de 10 a 40 cm · toppers de 15 cm",
    precio: null,
    desde: false,
    fotos: ["letrero.jpg"],
    colores: [],
    campos: ["Letra grande", "Letra del medio"],
    personalizable: true,
    pideFoto: false,
    nuevo: true,
    destacado: false,
    visible: true
  },
  {
    nombre: "Rompecabezas con tu foto",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "Tu foto convertida en un rompecabezas impreso en 3D. Podés pedir: forma de corazón, círculo, estrella, cuadrado o hexágono.",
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
      { nombre: "Hexágono", foto: "croquis/rompe-hexagono.svg" }
    ],
    personalizable: true,
    ejemplo: "Ej: unas 30 piezas, para regalar",
    pideFoto: true,
    nuevo: false,
    destacado: false,
    visible: false
  },
  {
    nombre: "Placa de nacimiento para bebé",
    categoria: "Personalizados",
    proximamente: true,
    ilustrativa: true,
    descripcion: "El nombre, la fecha, la hora, el peso y la medida del bebé, con foto opcional. Podés pedir: arcoíris, nube, luna o corazón, en los colores del cuarto.",
    material: "PLA · colores a elección",
    medidas: "Aprox. 20 cm",
    precio: null,
    desde: false,
    fotos: ["nacimiento.jpg"],
    colores: [],
    personalizable: true,
    ejemplo: "Ej: Mila · 12/05 · 07:42 · 3,180 kg · 51 cm",
    pideFoto: false,
    nuevo: false,
    destacado: false,
    visible: false
  },
  {
    nombre: "Chapita para collar con nombre",
    categoria: "Personalizados",
    descripcion: "La chapita para el collar de tu perro o gato, con su nombre en el centro. Elegí la forma y escribí el nombre.",
    material: "PLA · 2 colores",
    medidas: "Aprox. 3,5 cm",
    precio: 5500,
    desde: false,
    fotos: ["chapita-gato-bella.jpg", "chapita-patita.jpg"],
    colores: [],
    textoLabel: "Nombre de tu mascota",
    ejemplo: "Ej: Bella",
    tipoModelo: "forma",
    modelos: [
      { nombre: "Patita" },
      { nombre: "Hueso" },
      { nombre: "Carita de gato" },
      { nombre: "Carita de perro" }
    ],
    personalizable: true,
    pideFoto: false,
    nuevo: true,
    destacado: false,
    visible: true
  },
  {
    nombre: "Cortadores y sellos de galletas a medida",
    categoria: "Personalizados",
    proximamente: true,
    ilustrativa: true,
    descripcion: "Con la forma, el nombre o el dibujo que quieras. Podés pedir: formas para cumpleaños, nombres, el logo de tu emprendimiento o sellos de \"Gracias\".",
    material: "PLA apto contacto breve con masa",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["cortadores.jpg"],
    colores: [],
    personalizable: true,
    ejemplo: "Ej: nombre Mia + forma de corazón",
    pideFoto: false,
    nuevo: false,
    destacado: false,
    visible: false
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
    visible: false
  },
  {
    nombre: "Nombres para lápices, pulseras y cables",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "Nombres en colores para el lápiz, la pulsera o el cable del cargador. La pulsera lleva el nombre y hasta 4 emojis o formas (corazón, estrella, patita, rayo…). Ideal para la vuelta al cole y souvenirs. Poné cuántos querés y te pasamos el precio por WhatsApp, junto con los colores y detalles.",
    material: "PLA · colores a elección",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["nombres-aula.jpg", "nombres-lapices-pulseras.jpg"],
    colores: [],
    tipoModelo: "modelo",
    modelos: [
      { nombre: "Para lápiz" },
      { nombre: "Pulsera", nota: "Hasta 4 emojis o formas" },
      { nombre: "Para cable" }
    ],
    personalizable: true,
    ejemplo: "Ej: Mati, con un corazón y una estrella",
    pideFoto: false,
    nuevo: true,
    destacado: false,
    visible: true
  },
  {
    nombre: "Llaveros personalizados",
    categoria: "Accesorios",
    tambienEn: ["Personalizados"],
    descripcion: "Llaveros en 3D con tu logo, tu nombre o tu diseño. Ideales para comercios, empresas, eventos y souvenirs. Poné cuántos querés, mandanos la foto por WhatsApp y te pasamos el precio.",
    material: "PLA · colores a elección",
    medidas: "Aprox. 5 cm",
    precio: null,
    desde: false,
    fotos: ["llavero-luatec.jpg", "llaveros-variedad.jpg", "llaveros-taller.jpg"],
    colores: [],
    porMayor: true,
    pedidoDirecto: true,
    personalizable: true,
    nuevo: true,
    destacado: true,
    visible: true
  },
  {
    nombre: "Llavero copa del mundo",
    categoria: "Accesorios",
    descripcion: "La copa en miniatura, dorada, con argolla para llavero. Ideal para regalar o para la mochila.",
    material: "PLA dorado",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["llavero-copa-sola.jpg", "llavero-copa.jpg"],
    colores: [],
    porMayor: true,
    personalizable: false,
    nuevo: true,
    destacado: true,
    visible: true
  },
  {
    nombre: "Lámpara luna con foto propia",
    categoria: "Personalizados",
    ilustrativa: true,
    descripcion: "Una luna con tu foto grabada: apagada se ve el relieve y al prenderla aparece la imagen. Mandanos la foto por WhatsApp y te mostramos cómo queda antes de imprimir.",
    material: "PLA blanco · LED cálido",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["lampara-luna-familia.jpg", "lampara-luna-encendida.jpg", "lampara-luna-fotos.jpg"],
    colores: [],
    personalizable: true,
    pideFoto: true,
    nuevo: true,
    destacado: true,
    visible: false
  },
  {
    nombre: "Sillón soporte para auriculares",
    categoria: "Hogar",
    descripcion: "Un mini sillón para apoyar el estuche de los auriculares. Decora el escritorio o la mesa de luz y los tenés siempre a mano.",
    material: "PLA",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["sillon-auriculares.jpg"],
    colores: [],
    personalizable: false,
    nuevo: true,
    destacado: true,
    visible: true
  },
  {
    nombre: "Soporte para celular",
    categoria: "Hogar",
    descripcion: "Soporte en forma de onda para apoyar el celular en el escritorio o la mesa de luz. Ideal para videollamadas, recetas o ver videos.",
    material: "PLA",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["soporte-celular.jpg", "soporte-celular-colores.jpg"],
    colores: ["Gris", "Madera", "Azul", "Otro"],
    personalizable: false,
    nuevo: true,
    destacado: true,
    visible: true
  },
  {
    nombre: "Agarre de cortina",
    categoria: "Hogar",
    descripcion: "Abrazadera para juntar la cortina, en dos modelos: rayado o cruce. Le da un toque moderno al ambiente y se pone y saca en segundos.",
    material: "PLA",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["agarre-cortina-1.jpg", "agarre-cortina-2.jpg", "agarre-cortina-cruce.jpg"],
    colores: [],
    modelos: [
      { nombre: "Rayado", foto: "agarre-cortina-1.jpg" },
      { nombre: "Cruce", foto: "agarre-cortina-cruce.jpg" }
    ],
    personalizable: false,
    nuevo: true,
    destacado: false,
    visible: true
  },
  {
    nombre: "Porta rollo de cocina",
    categoria: "Hogar",
    descripcion: "Porta rollo de cocina con forma de mascota: el perro salchicha que sostiene el rollo o el gato que asoma arriba. Le da onda a la cocina.",
    material: "PLA",
    medidas: "",
    precio: null,
    desde: false,
    fotos: ["portarollo-salchicha.jpg", "portarollo-gato.jpg"],
    colores: ["Blanco", "Negro", "Gris", "Dorado", "Otro"],
    modelos: [
      { nombre: "Perro salchicha", foto: "portarollo-salchicha.jpg" },
      { nombre: "Gato", foto: "portarollo-gato.jpg" }
    ],
    personalizable: false,
    nuevo: true,
    destacado: false,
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
    visible: false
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
    visible: false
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
    visible: false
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
  "Multicolor":   "conic-gradient(#d62828, #f4c430, #2a9d55, #1b4f91, #7b4fbf, #d62828)",
  "Otro":         "conic-gradient(#d62828, #f4c430, #2a9d55, #1b4f91, #7b4fbf, #d62828)"
};
