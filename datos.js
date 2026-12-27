/* =========================================================
   BUENAVIBRA · datos.js
   Productos, packs, gift cards y reglas de entrega. Lo usan todas las páginas.
   Para agregar productos: suma una fila en PRODUCTOS (o conecta el CSV de Google Sheets).
   ========================================================= */

(() => {
  const CONFIG = {
    whatsapp: "56977808647",
    // Cuando publiques el inventario en Google Sheets (Archivo > Compartir > Publicar en la web > CSV),
    // pega aquí los links y la web leerá la planilla en vez de las listas de abajo.
    csvProductos: "",
    csvPacks: "",
    carpetaFotos: "img/productos/",
    extensionFoto: ".jpg",
    fotosExtra: 4, // busca también SKU_2.jpg … SKU_5.jpg para la ficha
  };

  const CATEGORIAS = {
    aromas: "Aromas y cuidado",
    maquillaje: "Maquillaje y uñas",
    accesorios: "Accesorios y ropa",
    packs: "Packs y combos",
    giftcards: "Gift cards",
  };

  // Familias provisorias: confirmar en el inventario. Vacío = sin familia asignada
  const AROMAS = { dulce: "Dulce", floral: "Floral", frutal: "Frutal", calido: "Cálido" };

  const ENTREGAS = {
    retiro:  { nombre: "Retiro", detalle: "Av. Los Loros con Villarrica (dirección referencial)", costo: 0 },
    copiapo: { nombre: "Delivery Copiapó", detalle: "Dentro de la comuna", costo: 3000, mismoDia: 4000 },
    paipote: { nombre: "Delivery Paipote", detalle: "Coordinado con 24 h de anticipación", costo: 4000, mismoDia: 5000 },
    otra:    { nombre: "Envío a otra ciudad", detalle: "Vía Blue Express, se cotiza por WhatsApp", costo: null },
  };
  const HORARIO = "Lunes a viernes, 10:00 a 18:00";

  /* ---------- Precios combinados ----------
     Todo mini (travel size) vale lo mismo y todo full size también, sin importar marca ni aroma.
     Las reglas se aplican solas en el carrito, buscando siempre el menor total para la clienta.
     Una regla que salga más cara que comprar suelto no se aplica ni se muestra. */
  const COMBOS = {
    precioMini: 8990,
    precioFull: 19990,
    reglas: [
      { id: "2mini", nombre: "2 minis", mini: 2, full: 0, precio: 16990 },
      { id: "3mini", nombre: "3 minis", mini: 3, full: 0, precio: 27990 },
      { id: "fullmini", nombre: "Full size + mini", mini: 1, full: 1, precio: 27990 },
    ],
  };

  // sku | nombre | formato | marca | categoria | aroma | precio | stock | combo (mini / full / vacío)
  // Stock 0 con precio = aparece como "Agotado". Precio 0 = no se muestra (sirve para dejar productos listos antes de publicarlos)
  const PRODUCTOS = [
    ["BV-VS-PSD", "Pure Seduction", "Splash 250 ml · Full size", "Victoria's Secret", "aromas", "frutal", 19990, 1, "full"],
    ["BV-VS-VBB", "Vibrant Breeze", "Splash 250 ml · Full size", "Victoria's Secret", "aromas", "", 19990, 1, "full"],
    ["BV-BBW-WTS", "Snow White", "Splash 236 ml · Full size", "Bath & Body Works", "aromas", "", 19990, 1, "full"],
    ["BV-BBW-TTW", "A Thousand Wishes", "Splash 236 ml · Full size", "Bath & Body Works", "aromas", "floral", 19990, 0, "full"],
    ["BV-BBW-ITS", "In the Stars", "Splash 236 ml · Full size", "Bath & Body Works", "aromas", "calido", 19990, 1, "full"],
    ["BV-BBW-ITN", "Into the Night", "Splash 236 ml · Full size", "Bath & Body Works", "aromas", "", 19990, 1, "full"],
    ["BV-VS-PSS", "Pure Seduction Shimmer", "Shimmer mist 250 ml · Full size", "Victoria's Secret", "aromas", "frutal", 19990, 1, "full"],
    ["BV-VS-VPS", "Velvet Petals Shimmer", "Shimmer mist 250 ml · Full size", "Victoria's Secret", "aromas", "", 19990, 1, "full"],
    ["BV-VS-LSS", "Love Spell Shimmer", "Shimmer mist 250 ml · Full size", "Victoria's Secret", "aromas", "", 19990, 1, "full"],
    ["BV-VS-CPS", "Coconut Passion Shimmer", "Shimmer mist 250 ml · Full size", "Victoria's Secret", "aromas", "", 19990, 1, "full"],
    ["SPL-001", "In the Stars", "Splash 75 ml · Travel size", "Bath & Body Works", "aromas", "calido", 8990, 1, "mini"],
    ["SPL-002", "Champagne Toast", "Splash 75 ml · Travel size", "Bath & Body Works", "aromas", "frutal", 8990, 0, "mini"],
    ["SPL-003", "Bright Christmas Morning", "Splash 75 ml · Travel size", "Bath & Body Works", "aromas", "", 8990, 0, "mini"],
    ["SPL-004", "Warm Butter Cookie", "Splash 75 ml · Travel size", "Bath & Body Works", "aromas", "dulce", 8990, 1, "mini"],
    ["SPL-005", "Into the Night", "Splash 75 ml · Travel size", "Bath & Body Works", "aromas", "", 8990, 1, "mini"],
    ["SPL-006", "A Thousand Wishes", "Splash 75 ml · Travel size", "Bath & Body Works", "aromas", "floral", 8990, 0, "mini"],
    ["SPL-007", "Winter Candy Apple", "Splash 75 ml · Travel size", "Bath & Body Works", "aromas", "frutal", 8990, 1, "mini"],
    ["BW-001", "Into the Night", "Body Wash 88 ml · Travel size", "Bath & Body Works", "aromas", "", 8990, 1, "mini"],
    ["BW-002", "Japanese Cherry Blossom", "Body Wash 88 ml · Travel size", "Bath & Body Works", "aromas", "floral", 8990, 1, "mini"],
    ["BL-001", "Japanese Cherry Blossom", "Body Lotion 88 ml · Travel size", "Bath & Body Works", "aromas", "floral", 8990, 1, "mini"],
    ["BC-001", "A Thousand Wishes", "Body Cream 70 g · Travel size", "Bath & Body Works", "aromas", "floral", 8990, 2, "mini"],
    ["BC-002", "Japanese Cherry Blossom", "Body Cream 70 g · Travel size", "Bath & Body Works", "aromas", "floral", 8990, 1, "mini"],
    ["BC-003", "Champagne Toast", "Body Cream 70 g · Travel size", "Bath & Body Works", "aromas", "frutal", 8990, 1, "mini"],
    ["BC-004", "Into the Night", "Body Cream 70 g · Travel size", "Bath & Body Works", "aromas", "", 8990, 1, "mini"],
    ["BC-005", "Into the Night", "Body Cream 226 g · Full size", "Bath & Body Works", "aromas", "", 20990, 1, ""],
    ["BC-006", "In the Stars", "Body Cream 226 g · Full size", "Bath & Body Works", "aromas", "calido", 20990, 1, ""],
    // Zara: falta precio y stock. Cambia el 0 de stock cuando los tengas
    ["BV-ZAR-WMD", "Watch Me Dance", "Eau de parfum · Inspirado en La Bomba de Carolina Herrera", "Zara", "aromas", "", 23990, 1, ""],
    ["BV-ZAR-APC", "Applejuice Crush", "Eau de parfum · Inspirado en Chance Eau Tendre de Chanel", "Zara", "aromas", "frutal", 16990, 1, ""],
    ["BV-PRF-MIN-N", "Mini Perfume Naranjo", "Perfume mini en tubo", "", "aromas", "", 4990, 3, ""],
    ["BV-PRF-MIN-V", "Mini Perfume Violeta", "Perfume mini en tubo", "", "aromas", "", 4990, 2, ""],
    ["BV-PRF-MIN-R", "Mini Perfume Rosado", "Perfume mini en tubo", "", "aromas", "", 4990, 2, ""],
    ["BV-PRF-MIN-B", "Mini Perfume Blanco", "Perfume mini en tubo", "", "aromas", "", 4990, 1, ""],
    ["BV-FLA-SHS", "Shampoo en Seco", "Spray 200 ml · Cuidado capilar", "Flamenco", "aromas", "", 5990, 1, ""],
    ["BV-PAL-MIN", "Pastels Rose", "Paleta de sombras · 9 tonos · 9 g", "Luckylily", "maquillaje", "", 4990, 1, ""], // Prueba de demanda: vencida (09/2024), NO se despacha. Se puede agregar al carrito; por WhatsApp se avisa que no quedan
    ["BV-PAL-MNT", "Pastels Mint", "Paleta de sombras · 9 tonos · 9 g", "Luckylily", "maquillaje", "", 4990, 1, ""], // Prueba de demanda, igual que Pastels Rose
    ["BV-PAL-ROS", "Shades of Roses", "Paleta de sombras", "BeBella", "maquillaje", "", 4990, 1, ""],
    ["BV-PAL-COL", "Colourful Eyeshadow", "Paleta de sombras · 16 tonos", "Flamenco", "maquillaje", "", 4990, 0, ""],
    ["BV-PAL-SHI", "Shine Bright", "Paleta de sombras · 15 tonos", "Amor Us", "maquillaje", "", 4990, 0, ""],
    ["BV-PAL-ROS-T", "Heavenly Hues", "Paleta de rostro · 6 tonos", "Trendy", "maquillaje", "", 4990, 0, ""],
    ["BV-MAX-LAB-VOL", "Voluminizador de Labios", "Gloss con colágeno activo · 2,7 ml", "Max Belle", "maquillaje", "", 4990, 2, ""],
    ["BV-FLA-GLI", "Glitter en Spray", "Spray", "Flamenco", "maquillaje", "", 3990, 1, ""],
    ["BV-SHG-HUS", "Rubor Hush Hush", "Rubor líquido · Aplicador de esponja", "Sheglam", "maquillaje", "", 4990, 1, ""],
    ["BV-SHG-LIL", "Rubor Lilac Dream", "Rubor líquido · Aplicador de esponja", "Sheglam", "maquillaje", "", 4990, 1, ""],
    ["BV-SHG-CHE", "Rubor Chestnut Flush", "Rubor en barra", "Sheglam", "maquillaje", "", 4990, 1, ""],
    ["BV-FLA-UNA-01", "Uñas Press On Aurora Cristal", "Uñas press on · 30 uñas · Adhesivo incluido", "Flamenco", "maquillaje", "", 4990, 1, ""],
    ["BV-FLA-UNA-02", "Uñas Press On Aurora Brillo", "Uñas press on · 30 uñas · Adhesivo incluido", "Flamenco", "maquillaje", "", 4990, 1, ""],
    ["BV-FLA-UNA-03", "Uñas Press On Nude Champaña", "Uñas press on · 30 uñas · Adhesivo incluido", "Flamenco", "maquillaje", "", 4990, 1, ""],
    ["BV-FLA-UNA-04", "Uñas Press On Nude Diamante", "Uñas press on · 30 uñas · Adhesivo incluido", "Flamenco", "maquillaje", "", 4990, 1, ""],
    ["BV-FLA-UNA-05", "Uñas Press On Chrome Pistacho", "Uñas press on · 30 uñas · Adhesivo incluido", "Flamenco", "maquillaje", "", 4990, 1, ""],
    ["BV-MAU-BIK-S", "Bikini Floral", "Talla S", "Maui and Sons", "accesorios", "", 14990, 1, ""],
    ["BV-CAF-BIK-L-ROS", "Bikini Rosado", "Talla L", "Caffarena", "accesorios", "", 19990, 1, ""],
    ["BV-CAF-BIK-M-AZU", "Bikini Azul", "Talla M", "Caffarena", "accesorios", "", 19990, 1, ""],
    ["BV-BUB-ORG-M-NEG", "Organizador de equipaje M Negro", "Organizador de equipaje · 35 x 25 x 9,5 cm · 12 L · 2 compartimentos", "Bubba", "accesorios", "", 14990, 1, ""],
    ["BV-BUB-ORG-M-CAM", "Organizador de equipaje M Camel", "Organizador de equipaje · 35 x 25 x 9,5 cm · 12 L · 2 compartimentos", "Bubba", "accesorios", "", 14990, 1, ""],
    ["BV-BUB-ORG-S-CAM", "Organizador de equipaje S Camel", "Organizador de equipaje · 25 x 17,5 x 9,5 cm · 4,2 L · 1 compartimento", "Bubba", "accesorios", "", 12990, 1, ""],
    ["BV-BUB-MUD-ROJ", "Mudador Mom Ruby Red", "Mudador portátil · 21 x 32 x 2,5 cm · 1 L", "Bubba", "accesorios", "", 19990, 1, ""],
    ["BV-BUB-STR-ROS", "Shoulder Strap Nude", "Strap para bolso · Durazno y coral", "Bubba", "accesorios", "", 12990, 2, ""],
    ["BV-BUB-STR-ROJ", "Shoulder Strap Moss", "Strap para bolso · Verde y rosado", "Bubba", "accesorios", "", 12990, 1, ""],
    ["BV-BUB-MPD-AZU", "Mouse Pad Azul", "Accesorio", "Bubba", "accesorios", "", 6990, 1, ""],
    ["BV-BBL-TER-ROJ", "Termoprotector Rojo", "Spray 250 ml · Cuidado capilar", "Bubbaluu", "aromas", "", 8990, 1, ""],
    ["BV-BBL-TER-FUC", "Termoprotector Fucsia", "Spray 250 ml · Cuidado capilar", "Bubbaluu", "aromas", "", 8990, 1, ""],
    ["BV-BBL-TER-MOR", "Termoprotector Morado", "Spray 250 ml · Cuidado capilar", "Bubbaluu", "aromas", "", 8990, 1, ""],
  ];

  // Un solo producto en el catálogo, donde se elige la variante (cada variante es un SKU de arriba)
  const GRUPOS = [
    {
      sku: "BV-BBL-TER",
      nombre: "Termoprotector capilar",
      formato: "Bubbaluu · Spray 250 ml · Protección UV y anti-frizz · Elige tu color",
      categoria: "aromas",
      etiquetaVariante: "Color",
      separadas: true,
      variantes: ["BV-BBL-TER-ROJ", "BV-BBL-TER-FUC", "BV-BBL-TER-MOR"],
    },
    {
      sku: "BV-BUB-ORG",
      nombre: "Organizador de equipaje",
      formato: "Bubba · Talla S o M · Malla lateral y cierre de compresión · Poliéster",
      categoria: "accesorios",
      etiquetaVariante: "Talla y color",
      separadas: true,
      variantes: ["BV-BUB-ORG-M-NEG", "BV-BUB-ORG-M-CAM", "BV-BUB-ORG-S-CAM"],
    },
    {
      // separadas: cada diseño se ve como su propia tarjeta en el catálogo, y en la ficha se puede cambiar entre diseños
      sku: "BV-FLA-UNA",
      nombre: "Uñas Press On",
      formato: "Flamenco · 30 uñas · Adhesivo incluido · Elige tu diseño",
      categoria: "maquillaje",
      etiquetaVariante: "Diseño",
      separadas: true,
      variantes: ["BV-FLA-UNA-01", "BV-FLA-UNA-02", "BV-FLA-UNA-03", "BV-FLA-UNA-04", "BV-FLA-UNA-05"],
    },
    {
      sku: "BV-PAL-LUC",
      nombre: "Paleta Pastels",
      formato: "Luckylily · Paleta de sombras · 9 tonos · 9 g · Elige tu color",
      categoria: "maquillaje",
      etiquetaVariante: "Color",
      separadas: true,
      variantes: ["BV-PAL-MIN", "BV-PAL-MNT"],
    },
    {
      sku: "BV-VS-SPL",
      nombre: "Splash full size",
      formato: "Victoria's Secret · Splash 250 ml · Elige tu aroma",
      categoria: "aromas",
      etiquetaVariante: "Aroma",
      separadas: true,
      variantes: ["BV-VS-PSD", "BV-VS-VBB"],
    },
    {
      sku: "BV-VS-SHM",
      nombre: "Shimmer mist full size",
      formato: "Victoria's Secret · Shimmer mist 250 ml con brillo · Elige tu aroma",
      categoria: "aromas",
      etiquetaVariante: "Aroma",
      separadas: true,
      variantes: ["BV-VS-PSS", "BV-VS-VPS", "BV-VS-LSS", "BV-VS-CPS"],
    },
    {
      sku: "BV-BBW-SPL-FULL",
      nombre: "Splash full size",
      formato: "Bath & Body Works · Splash 236 ml · Full size · Elige tu aroma",
      categoria: "aromas",
      etiquetaVariante: "Aroma",
      separadas: true,
      variantes: ["BV-BBW-WTS", "BV-BBW-TTW", "BV-BBW-ITS", "BV-BBW-ITN"],
    },
    {
      sku: "BV-BBW-SPL-TRV",
      nombre: "Splash travel size",
      formato: "Bath & Body Works · Splash 75 ml · Travel size · Elige tu aroma",
      categoria: "aromas",
      etiquetaVariante: "Aroma",
      separadas: true,
      variantes: ["SPL-001", "SPL-002", "SPL-003", "SPL-004", "SPL-005", "SPL-006", "SPL-007"],
    },
    {
      sku: "BV-BBW-BW-TRV",
      nombre: "Body wash travel size",
      formato: "Bath & Body Works · Body wash 88 ml · Travel size · Elige tu aroma",
      categoria: "aromas",
      etiquetaVariante: "Aroma",
      separadas: true,
      variantes: ["BW-001", "BW-002"],
    },
    {
      sku: "BV-BBW-BC-TRV",
      nombre: "Body cream travel size",
      formato: "Bath & Body Works · Body cream 70 g · Travel size · Elige tu aroma",
      categoria: "aromas",
      etiquetaVariante: "Aroma",
      separadas: true,
      variantes: ["BC-001", "BC-002", "BC-003", "BC-004"],
    },
    {
      sku: "BV-BBW-BC-FULL",
      nombre: "Body cream full size",
      formato: "Bath & Body Works · Body cream 226 g · Full size · Elige tu aroma",
      categoria: "aromas",
      etiquetaVariante: "Aroma",
      separadas: true,
      variantes: ["BC-005", "BC-006"],
    },
    {
      sku: "BV-PRF-MIN",
      nombre: "Mini perfume en tubo",
      formato: "Perfume mini en tubo · Elige tu color",
      categoria: "aromas",
      etiquetaVariante: "Color",
      separadas: true,
      variantes: ["BV-PRF-MIN-N", "BV-PRF-MIN-V", "BV-PRF-MIN-R", "BV-PRF-MIN-B"],
    },
    {
      sku: "BV-SHG-RUB-LIQ",
      nombre: "Rubor líquido",
      formato: "Sheglam · Rubor líquido con aplicador de esponja · Elige tu tono",
      categoria: "maquillaje",
      etiquetaVariante: "Tono",
      separadas: true,
      variantes: ["BV-SHG-HUS", "BV-SHG-LIL"],
    },
    {
      sku: "BV-CAF-BIK",
      nombre: "Bikini",
      formato: "Caffarena · Bikini · Elige color y talla",
      categoria: "accesorios",
      etiquetaVariante: "Color y talla",
      separadas: true,
      variantes: ["BV-CAF-BIK-L-ROS", "BV-CAF-BIK-M-AZU"],
    },
    {
      sku: "BV-BUB-STR",
      nombre: "Shoulder strap",
      formato: "Bubba · Strap para bolso · Elige tu diseño",
      categoria: "accesorios",
      etiquetaVariante: "Diseño",
      separadas: true,
      variantes: ["BV-BUB-STR-ROS", "BV-BUB-STR-ROJ"],
    },
  ];


  // Descripción y modo de uso que se muestran en la ficha (por SKU del producto o de su grupo)
  const INFO = {
    "BV-FLA-UNA": {
      texto: "Set de 30 uñas press on en ABS, numeradas para elegir el tamaño de cada dedo. Diseño en tendencia con acabado natural. Incluye adhesivo duradero y preparador.",
      pasos: [
        "Limpia las uñas con el preparador incluido.",
        "Elige el tamaño de cada uña: el número está en la cara interior.",
        "El lado con número va hacia afuera y el lado más delgado, hacia la cutícula.",
        "Retira el plástico de un lado del adhesivo y pégalo en tu uña.",
        "Retira el plástico del otro lado y presiona la uña por 15 segundos.",
        "Evita el contacto con agua por al menos 2 horas.",
      ],
      retiro: "Sumerge los dedos en agua tibia por al menos 5 minutos y despega los bordes con cuidado para no dañar la uña natural.",
      precauciones: "Solo uso externo. Suspende su uso si hay reacción alérgica. Guarda en un lugar limpio y seco, lejos del calor y del sol directo. Mantener fuera del alcance de niños.",
    },
  };

  // Packs del mismo aroma. Cada pack es un producto con variantes (dúo, trío…).
  // El precio sale solo de las reglas de COMBOS, salvo que la variante tenga "precio" fijo (se aplica solo en el carrito al juntar sus componentes); la foto de cada variante es img/productos/SKU-de-la-variante.jpg
  const PACKS = [
    { sku: "BV-PK-ITN", nombre: "Pack Into the Night", variantes: [
      { sku: "BV-PK-ITN-3", nombre: "Trío: splash + body wash + crema", componentes: ["SPL-005", "BW-001", "BC-004"] },
      { sku: "BV-PK-ITN-2", nombre: "Dúo: splash + body wash", componentes: ["SPL-005", "BW-001"] },
      { sku: "BV-PK-ITN-FULL", nombre: "Full size: splash 236 ml + crema 226 g", componentes: ["BV-BBW-ITN", "BC-005"], precio: 39990 },
    ] },
    { sku: "BV-PK-JCB", nombre: "Pack Japanese Cherry Blossom", variantes: [
      { sku: "BV-PK-JCB-3", nombre: "Trío: body wash + lotion + crema", componentes: ["BW-002", "BL-001", "BC-002"] },
      { sku: "BV-PK-JCB-2L", nombre: "Dúo: body wash + lotion", componentes: ["BW-002", "BL-001"] },
      { sku: "BV-PK-JCB-2C", nombre: "Dúo: body wash + crema", componentes: ["BW-002", "BC-002"] },
    ] },
    { sku: "BV-PK-TTW", nombre: "Pack A Thousand Wishes", variantes: [
      { sku: "BV-PK-TTW-FT", nombre: "Full size + splash travel", componentes: ["BV-BBW-TTW", "SPL-006"] },
      { sku: "BV-PK-TTW-2", nombre: "Dúo: splash travel + crema", componentes: ["SPL-006", "BC-001"] },
    ] },
    { sku: "BV-PK-ITS", nombre: "Pack In the Stars", variantes: [
      { sku: "BV-PK-ITS-FT", nombre: "Full size + splash travel", componentes: ["BV-BBW-ITS", "SPL-001"] },
    ] },
    { sku: "BV-PK-CHT", nombre: "Pack Champagne Toast", variantes: [
      { sku: "BV-PK-CHT-2", nombre: "Dúo: splash + crema", componentes: ["SPL-002", "BC-003"] },
    ] },
  ];

  // "Arma tu set": la clienta combina minis (o un full size con un mini) a su gusto
  const SET = { sku: "BV-SET-TRAVEL", nombre: "Arma tu set", formato: "Combina minis de cualquier aroma o un full size con un mini" };

  const GIFTCARDS = [10000, 20000, 40000];


  /* ---------- Utilidades ---------- */
  const precioCLP = (n) => "$" + Math.round(n).toLocaleString("es-CL");
  const escapar = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Reglas que de verdad convienen (las que cuestan menos que comprar suelto)
  const sueltoDe = (r) => r.mini * COMBOS.precioMini + r.full * COMBOS.precioFull;
  const reglasUtiles = () => COMBOS.reglas.filter((r) => r.precio < sueltoDe(r));

  // Calcula el mejor precio de una lista de productos (con repeticiones si hay más de una unidad)
  // Packs con precio fijo: si el carrito tiene todos sus componentes, se cobra el precio del pack
  const FIJOS = PACKS.flatMap((pk) => pk.variantes.filter((v) => v.precio).map((v) => ({ ...v, etiqueta: `${pk.nombre} ${v.nombre.split(":")[0].toLowerCase()}` })));
  const precioCombo = (lista) => {
    const subtotal = lista.reduce((t, p) => t + p.precio, 0);
    let resto = [...lista], ahorroFijo = 0;
    const aplicadosFijos = {};
    FIJOS.forEach((f) => {
      for (;;) {
        const idx = [];
        const ok = f.componentes.every((sku) => { const i = resto.findIndex((p, k) => p.sku === sku && !idx.includes(k)); if (i < 0) return false; idx.push(i); return true; });
        if (!ok) break;
        const suelto = idx.reduce((t, i) => t + resto[i].precio, 0);
        if (f.precio >= suelto) break;
        ahorroFijo += suelto - f.precio;
        aplicadosFijos[f.etiqueta] = (aplicadosFijos[f.etiqueta] || 0) + 1;
        resto = resto.filter((_, k) => !idx.includes(k));
      }
    });
    const M = resto.filter((p) => p.combo === "mini").length;
    const F = resto.filter((p) => p.combo === "full").length;
    const reglas = reglasUtiles();
    const memo = {};
    const mejor = (f, m) => {
      const clave = f + "," + m;
      if (memo[clave]) return memo[clave];
      let res = { costo: f * COMBOS.precioFull + m * COMBOS.precioMini, usadas: [] };
      for (const r of reglas) {
        if (r.full <= f && r.mini <= m && (r.full || r.mini)) {
          const resto = mejor(f - r.full, m - r.mini);
          if (r.precio + resto.costo < res.costo) res = { costo: r.precio + resto.costo, usadas: [r, ...resto.usadas] };
        }
      }
      return (memo[clave] = res);
    };
    const { costo, usadas } = mejor(F, M);
    const sinCombo = F * COMBOS.precioFull + M * COMBOS.precioMini;
    const ahorro = Math.max(0, sinCombo - costo) + ahorroFijo;
    // Resumen: { "2 minis": 1, "Full size + mini": 1 }
    const aplicados = usadas.reduce((o, r) => ((o[r.nombre] = (o[r.nombre] || 0) + 1), o), { ...aplicadosFijos });
    return { subtotal, total: subtotal - ahorro, ahorro, aplicados, minisSueltos: M - usadas.reduce((t, r) => t + r.mini, 0), fullsSueltos: F - usadas.reduce((t, r) => t + r.full, 0) };
  };

  const aObjeto = ([sku, nombre, formato, marca, categoria, aroma, precio, stock, combo], orden) => ({
    sku, nombre, formato, marca, categoria, aroma,
    aromas: aroma ? [aroma] : [],
    marcas: marca ? [marca] : [],
    precio: Number(precio) || 0,
    stock: Number(stock) || 0,
    combo: (combo || "").toLowerCase(),
    orden,
  });
  const unicos = (arr) => [...new Set(arr.filter(Boolean))];

  // Lector de CSV simple (respeta comillas)
  const leerCSV = (texto) => {
    const filas = [];
    let fila = [], celda = "", comillas = false;
    for (let i = 0; i < texto.length; i++) {
      const c = texto[i];
      if (comillas) {
        if (c === '"' && texto[i + 1] === '"') { celda += '"'; i++; }
        else if (c === '"') comillas = false;
        else celda += c;
      } else if (c === '"') comillas = true;
      else if (c === ",") { fila.push(celda); celda = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && texto[i + 1] === "\n") i++;
        fila.push(celda); filas.push(fila); fila = []; celda = "";
      } else celda += c;
    }
    if (celda || fila.length) { fila.push(celda); filas.push(fila); }
    const [cabecera, ...datos] = filas.filter((f) => f.some((x) => x.trim()));
    const claves = cabecera.map((c) => c.trim().toLowerCase());
    return datos.map((f) => Object.fromEntries(claves.map((k, i) => [k, (f[i] || "").trim()])));
  };


  /* ---------- Carga (una sola vez por página) ---------- */
  let promesa = null;

  const cargar = async () => {
    let productos = PRODUCTOS.map(aObjeto);

    if (CONFIG.csvProductos) {
      try {
        // Columnas: sku, nombre, formato, marca, categoria, aroma, precio, stock, combo, visible
        const filas = leerCSV(await (await fetch(CONFIG.csvProductos)).text());
        productos = filas
          .filter((f) => f.sku && f.visible?.toLowerCase() !== "no")
          .map((f, i) => aObjeto([f.sku, f.nombre, f.formato, f.marca, f.categoria, f.aroma, f.precio, f.stock, f.combo], i));
      } catch (e) { console.warn("No se pudo leer el CSV de productos; se usa la lista local.", e); }
    }

    // Agotados: stock 0 pero con precio. Se muestran en el catálogo como "Agotado" (no se pueden comprar).
    // Con precio 0 el producto queda oculto (sirve para dejarlo listo antes de publicarlo).
    const agotados = productos
      .filter((p) => p.stock <= 0 && p.precio > 0)
      .map((p) => ({ ...p, agotado: true, orden: 900 + p.orden }));
    // Packs agotados: todas sus opciones tienen algún producto sin stock
    const conPrecio = Object.fromEntries(productos.filter((p) => p.precio > 0).map((p) => [p.sku, p]));
    PACKS.forEach((pk, i) => {
      const opciones = pk.variantes.map((v) => v.componentes.map((s) => conPrecio[s]));
      if (opciones.some((partes) => partes.some((x) => !x))) return; // le falta algún producto: no se muestra
      if (opciones.some((partes) => partes.every((x) => x.stock > 0))) return; // aún tiene una opción disponible
      const comps = opciones.flat();
      agotados.push({
        sku: pk.variantes[0].sku, nombre: pk.nombre, categoria: "packs",
        formato: pk.variantes.map((v) => v.nombre.split(":")[0]).join(", "),
        marca: comps[0].marca, marcas: unicos(comps.map((x) => x.marca)), aromas: unicos(comps.map((x) => x.aroma)),
        componentes: opciones[0], precio: Math.min(...opciones.map((o) => precioCombo(o).total)),
        stock: 0, agotado: true, orden: 850 + i,
      });
    });
    productos = productos.filter((p) => p.stock > 0 && p.precio > 0);
    // Victoria's Secret va primero en el catálogo, cada aroma en su propia tarjeta
    productos.forEach((p) => { if (p.marca === "Victoria's Secret") p.orden = -400 + p.orden; });
    const porSku = Object.fromEntries(productos.map((p) => [p.sku, p]));

    // Grupos (un producto con variantes)
    const grupos = GRUPOS.map((g, i) => {
      const variantes = g.variantes.map((s) => porSku[s]).filter(Boolean);
      if (!variantes.length) return null;
      const grupo = {
        sku: g.sku, nombre: g.nombre, formato: g.formato, categoria: g.categoria,
        marca: "", marcas: unicos(variantes.map((v) => v.marca)), aromas: unicos(variantes.map((v) => v.aroma)),
        etiquetaVariante: g.etiquetaVariante, variantes,
        precio: Math.min(...variantes.map((v) => v.precio)),
        desde: new Set(variantes.map((v) => v.precio)).size > 1,
        stock: variantes.reduce((t, v) => t + v.stock, 0),
        esGrupo: true, separadas: !!g.separadas, orden: -200 + i,
      };
      variantes.forEach((v) => { v.grupo = grupo; v.oculto = !g.separadas; });
      return grupo;
    }).filter(Boolean);

    // Packs con variantes
    const packs = PACKS.map((pk, i) => {
      const variantes = pk.variantes.map((v) => {
        const partes = v.componentes.map((s) => porSku[s]);
        if (partes.some((x) => !x)) return null; // sin stock de algún componente
        const c = precioCombo(partes);
        return { sku: v.sku, nombre: v.nombre, componentes: partes, precio: c.total, precioSuelto: c.subtotal, stock: Math.min(...partes.map((x) => x.stock)) };
      }).filter(Boolean);
      if (!variantes.length) return null;
      const todosComp = variantes.flatMap((v) => v.componentes);
      const pack = {
        sku: pk.sku, nombre: pk.nombre, categoria: "packs",
        formato: variantes.length > 1 ? `${variantes.length} opciones · ${variantes.map((v) => v.nombre.split(":")[0]).join(", ")}` : variantes[0].nombre,
        marca: todosComp[0].marca, marcas: unicos(todosComp.map((x) => x.marca)), aromas: unicos(todosComp.map((x) => x.aroma)),
        variantes,
        precio: Math.min(...variantes.map((v) => v.precio)),
        desde: variantes.length > 1,
        stock: Math.max(...variantes.map((v) => v.stock)),
        esPack: true, orden: -100 + i,
      };
      variantes.forEach((v) => {
        v.padre = pack;
        v.componentes.forEach((x) => { x.packs = [...(x.packs || []), pack].filter((a, j, arr) => arr.indexOf(a) === j); });
      });
      return pack;
    }).filter(Boolean);

    // Arma tu set
    const minis = productos.filter((p) => p.combo === "mini");
    const fulls = productos.filter((p) => p.combo === "full");
    const reglas = reglasUtiles().filter((r) => r.mini <= minis.reduce((t, p) => t + p.stock, 0) && r.full <= fulls.reduce((t, p) => t + p.stock, 0));
    const set = reglas.length ? {
      sku: SET.sku, nombre: SET.nombre, formato: SET.formato, categoria: "packs",
      marca: "", marcas: unicos([...minis, ...fulls].map((p) => p.marca)), aromas: unicos([...minis, ...fulls].map((p) => p.aroma)),
      reglas, minis, fulls,
      precio: Math.min(...reglas.map((r) => r.precio)), desde: reglas.length > 1,
      stock: 1, esSet: true, orden: -300,
    } : null;

    const gifts = GIFTCARDS.map((monto, i) => ({
      sku: `BV-GC-${monto / 1000}`,
      nombre: `Gift card ${precioCLP(monto)}`,
      formato: "Digital · Código único de un solo uso",
      marca: "BuenaVibra", marcas: [], aromas: [],
      categoria: "giftcards",
      aroma: "",
      precio: monto,
      stock: 99,
      esGift: true,
      orden: 1000 + i,
    }));

    // "todos" = lo que se muestra como tarjeta; "porSku" = todo lo que se puede abrir o comprar
    const todos = [set, ...grupos.filter((g) => !g.separadas), ...packs, ...productos.filter((p) => !p.oculto), ...gifts].filter(Boolean);
    const indice = Object.fromEntries([set, ...grupos, ...packs, ...productos, ...gifts].filter(Boolean).map((p) => [p.sku, p]));
    packs.forEach((pk) => pk.variantes.forEach((v) => { indice[v.sku] = v; }));
    return { todos, porSku: indice, productos, agotados };
  };

  // Lanzamientos del home: pon aquí los SKU que quieres destacar (en este orden)
  // Piezas únicas: productos exclusivos que no se vuelven a traer (etiqueta "Pieza única" y sección propia en el home)
  const UNICOS = [ "BV-BUB-MPD-AZU", "BV-BUB-STR-ROS", "BV-BUB-STR-ROJ" ];
  // Perfumes inspirados en otro (dupes): imagen referencial del perfume original en la ficha
  const DUPES = {
    "BV-ZAR-APC": { nombre: "Chance Eau Tendre", marca: "Chanel", foto: "img/dupes/chanel-chance-eau-tendre.webp" },
    "BV-ZAR-WMD": { nombre: "La Bomba", marca: "Carolina Herrera", foto: "img/dupes/carolina-herrera-la-bomba.webp" },
  };

  // Para tus viajes: productos de la sección de viaje del home (sello = texto del timbre)
  const VIAJE = [
    { sku: "BV-SET-TRAVEL", sello: "Apto<br>cabina" },
    { sku: "BV-BUB-ORG", sello: "S y M<br>equipaje" },
    { sku: "SPL-005", sello: "75 ml<br>cabina" },
    { sku: "BW-002", sello: "88 ml<br>cabina" },
    { sku: "BC-001", sello: "70 g<br>cabina" },
  ];

  // Temporada navideña: llevan la ampolletita encendida en la tarjeta
  const TEMPORADA = [ "SPL-007", "SPL-004" ];
  // Temporada de verano: llevan un solcito en la tarjeta
  const VERANO = [ "BV-MAU-BIK-S", "BV-CAF-BIK-L-ROS", "BV-CAF-BIK-M-AZU" ];

  const LANZAMIENTOS = [
    "BV-VS-PSS", "BV-VS-VPS", "BV-VS-LSS", "BV-VS-CPS",
    "BV-SHG-HUS", "BV-SHG-LIL", "BV-SHG-CHE", "BC-005", "BC-006",
  ];

  window.BV = {
    CONFIG, CATEGORIAS, AROMAS, ENTREGAS, HORARIO, COMBOS, LANZAMIENTOS, UNICOS, TEMPORADA, VERANO, VIAJE, DUPES, INFO,
    precioCLP, escapar, precioCombo, reglasUtiles,
    cargarDatos: () => (promesa ||= cargar()),
    fotoUrl: (sku, n = 1) => `${CONFIG.carpetaFotos}${encodeURIComponent(sku)}${n > 1 ? "_" + n : ""}${CONFIG.extensionFoto}`,
    whatsappUrl: (texto) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`,
  };
})();
