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
    fotosExtra: 2, // busca también SKU_2.jpg y SKU_3.jpg para la ficha
  };

  const CATEGORIAS = {
    aromas: "Aromas y cuidado",
    maquillaje: "Maquillaje y uñas",
    accesorios: "Accesorios y ropa",
    packs: "Packs",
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

  // sku | nombre | formato | marca | categoria | aroma | precio | stock
  const PRODUCTOS = [
    ["BV-VS-PSD", "Pure Seduction", "Splash · Tamaño completo", "Victoria's Secret", "aromas", "frutal", 19990, 1],
    ["BV-VS-VBB", "Vibrant Breeze", "Splash · Tamaño completo", "Victoria's Secret", "aromas", "", 19990, 1],
    ["BV-BBW-WTS", "White Snow", "Splash · Tamaño completo", "Bath & Body Works", "aromas", "", 20000, 1],
    ["BV-BBW-TTW", "Thousand Wishes", "Splash · Tamaño completo", "Bath & Body Works", "aromas", "floral", 20000, 1],
    ["BV-BBW-ITS", "In the Stars", "Splash · Tamaño completo", "Bath & Body Works", "aromas", "calido", 20000, 1],
    ["BV-BBW-ITN", "Into the Night", "Splash · Tamaño completo", "Bath & Body Works", "aromas", "", 20000, 1],
    ["SPL-001", "In The Stars", "Splash 75 ml · Travel size", "Bath & Body Works", "aromas", "calido", 9000, 1],
    ["SPL-002", "Champagne Toast", "Splash 75 ml · Travel size", "Bath & Body Works", "aromas", "frutal", 9000, 1],
    ["SPL-003", "Bright Christmas Morning", "Splash 75 ml · Travel size", "Bath & Body Works", "aromas", "", 9000, 1],
    ["SPL-004", "Warm Butter Cookie", "Splash 75 ml · Travel size", "Bath & Body Works", "aromas", "dulce", 9000, 1],
    ["SPL-005", "Into the Night", "Splash 75 ml · Travel size", "Bath & Body Works", "aromas", "", 9000, 1],
    ["SPL-006", "A Thousand Wishes", "Splash 75 ml · Travel size", "Bath & Body Works", "aromas", "floral", 9000, 1],
    ["BW-001", "Into the Night", "Body Wash 88 ml · Travel size", "Bath & Body Works", "aromas", "", 9000, 1],
    ["BW-002", "Japanese Cherry", "Body Wash 88 ml · Travel size", "Bath & Body Works", "aromas", "floral", 9000, 1],
    ["BL-001", "Japanese Cherry Blossom", "Body Lotion 88 ml · Travel size", "Bath & Body Works", "aromas", "floral", 9000, 1],
    ["BC-001", "A Thousand Wishes", "Body Cream 70 g · Travel size", "Bath & Body Works", "aromas", "floral", 9000, 2],
    ["BC-002", "Japanese Cherry Blossom", "Body Cream 70 g · Travel size", "Bath & Body Works", "aromas", "floral", 9000, 1],
    ["BC-003", "Champagne Toast", "Body Cream 70 g · Travel size", "Bath & Body Works", "aromas", "frutal", 9000, 1],
    ["BC-004", "Into the Night", "Body Cream 70 g · Travel size", "Bath & Body Works", "aromas", "", 9000, 1],
    ["BV-PRF-MIN-N", "Mini Perfume Naranjo", "Perfume mini", "", "aromas", "", 4990, 3],
    ["BV-PRF-MIN-V", "Mini Perfume Violeta", "Perfume mini", "", "aromas", "", 4990, 2],
    ["BV-PRF-MIN-R", "Mini Perfume Rosado", "Perfume mini", "", "aromas", "", 4990, 2],
    ["BV-PRF-MIN-B", "Mini Perfume Blanco", "Perfume mini", "", "aromas", "", 4990, 1],
    ["BV-FLA-SHS", "Shampoo en Seco", "Cuidado capilar", "Flamenco", "aromas", "", 5990, 1],
    ["BV-PAL-MIN", "Paleta Mini Rosas", "Paleta", "", "maquillaje", "", 4990, 2],
    ["BV-PAL-ROS", "Paleta Roses", "Paleta", "", "maquillaje", "", 4990, 1],
    ["BV-PAL-COL", "Paleta Colors", "Paleta", "", "maquillaje", "", 4990, 1],
    ["BV-PAL-SHI", "Paleta Shine Bright", "Paleta", "", "maquillaje", "", 4990, 1],
    ["BV-PAL-ROS-T", "Paleta Rostro", "Paleta", "", "maquillaje", "", 4990, 1],
    ["BV-LAB-VOL", "Labiales Voluminizadores", "Pack", "", "maquillaje", "", 4990, 2],
    ["BV-FLA-GLI", "Glitter en Spray", "Spray", "Flamenco", "maquillaje", "", 3990, 1],
    ["BV-UÑA-PON", "Uñas Press On", "Pack", "", "maquillaje", "", 4990, 5],
    ["BV-MAU-BIK-S", "Bikini", "Talla S", "Maui and Sons", "accesorios", "", 14990, 1],
    ["BV-CAF-BIK-L-ROS", "Bikini Rosado", "Talla L", "Caffarena", "accesorios", "", 19990, 1],
    ["BV-CAF-BIK-M-AZU", "Bikini Azul", "Talla M", "Caffarena", "accesorios", "", 19990, 1],
    ["BV-BUB-BOL-CAF", "Bolsa Organizadora Café", "Bolso", "Buba", "accesorios", "", 14990, 2],
    ["BV-BUB-BOL-MED", "Bolsa Organizadora Mediana", "Bolso", "Buba", "accesorios", "", 12990, 1],
    ["BV-BUB-MUD-ROJ", "Mudador Rojo", "Accesorio", "Buba", "accesorios", "", 12990, 1],
    ["BV-BUB-STR-ROS", "Shoulder Strap Rosado", "Accesorio", "Buba", "accesorios", "", 12990, 2],
    ["BV-BUB-STR-ROJ", "Shoulder Strap Rojo", "Accesorio", "Buba", "accesorios", "", 12990, 1],
    ["BV-BUB-MPD-AZU", "Mouse Pad Azul", "Accesorio", "Buba", "accesorios", "", 6990, 1],
  ];

  // sku | nombre | componentes | precio pack (el stock se calcula solo)
  const PACKS = [
    ["BV-PK-ITN", "Pack Into the Night", ["BW-001", "BC-004"], 17000],
    ["BV-PK-JCB", "Pack Japanese Cherry Blossom", ["BL-001", "BC-002"], 17000],
    ["BV-PK-CHT", "Pack Champagne Toast", ["SPL-002", "BC-003"], 17000],
    ["BV-PK-TTW", "Pack A Thousand Wishes", ["SPL-006", "BC-001"], 17000],
  ];

  const GIFTCARDS = [10000, 20000, 40000];


  /* ---------- Utilidades ---------- */
  const precioCLP = (n) => "$" + Math.round(n).toLocaleString("es-CL");
  const escapar = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const aObjeto = ([sku, nombre, formato, marca, categoria, aroma, precio, stock], orden) => ({
    sku, nombre, formato, marca, categoria, aroma,
    precio: Number(precio) || 0,
    stock: Number(stock) || 0,
    orden,
  });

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
    let packs = PACKS.map(([sku, nombre, componentes, precio]) => ({ sku, nombre, componentes, precio }));

    if (CONFIG.csvProductos) {
      try {
        // Columnas: sku, nombre, formato, marca, categoria, aroma, precio, stock, visible
        const filas = leerCSV(await (await fetch(CONFIG.csvProductos)).text());
        productos = filas
          .filter((f) => f.sku && f.visible?.toLowerCase() !== "no")
          .map((f, i) => aObjeto([f.sku, f.nombre, f.formato, f.marca, f.categoria, f.aroma, f.precio, f.stock], i));
      } catch (e) { console.warn("No se pudo leer el CSV de productos; se usa la lista local.", e); }
    }
    if (CONFIG.csvPacks) {
      try {
        // Columnas: sku, nombre, componentes (SKUs separados por |), precio
        packs = leerCSV(await (await fetch(CONFIG.csvPacks)).text()).map((f) => ({
          sku: f.sku, nombre: f.nombre, componentes: f.componentes.split("|").map((s) => s.trim()), precio: Number(f.precio) || 0,
        }));
      } catch (e) { console.warn("No se pudo leer el CSV de packs; se usa la lista local.", e); }
    }

    const porSku = Object.fromEntries(productos.map((p) => [p.sku, p]));

    const packsArmados = packs
      .map((pk, i) => {
        const partes = pk.componentes.map((s) => porSku[s]).filter(Boolean);
        if (partes.length !== pk.componentes.length) return null;
        return {
          sku: pk.sku,
          nombre: pk.nombre,
          formato: partes.map((p) => p.formato.split(" · ")[0]).join(" + "),
          marca: partes[0].marca,
          categoria: "packs",
          aroma: partes[0].aroma,
          precio: pk.precio,
          precioSuelto: partes.reduce((t, p) => t + p.precio, 0),
          stock: Math.min(...partes.map((p) => p.stock)),
          componentes: partes,
          esPack: true,
          orden: -100 + i,
        };
      })
      .filter(Boolean);

    packsArmados.forEach((pk) => {
      if (pk.stock > 0) pk.componentes.forEach((p) => { p.pack = pk; });
    });

    const gifts = GIFTCARDS.map((monto, i) => ({
      sku: `BV-GC-${monto / 1000}`,
      nombre: `Gift card ${precioCLP(monto)}`,
      formato: "Digital · Código único de un solo uso",
      marca: "BuenaVibra",
      categoria: "giftcards",
      aroma: "",
      precio: monto,
      stock: 99,
      esGift: true,
      orden: 1000 + i,
    }));

    const todos = [...packsArmados, ...productos, ...gifts].filter((p) => p.stock > 0);
    const indice = Object.fromEntries(todos.map((p) => [p.sku, p]));
    return { todos, porSku: indice };
  };

  window.BV = {
    CONFIG, CATEGORIAS, AROMAS, ENTREGAS, HORARIO,
    precioCLP, escapar,
    cargarDatos: () => (promesa ||= cargar()),
    fotoUrl: (sku, n = 1) => `${CONFIG.carpetaFotos}${encodeURIComponent(sku)}${n > 1 ? "_" + n : ""}${CONFIG.extensionFoto}`,
    whatsappUrl: (texto) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`,
  };
})();
