/* =========================================================
   BUENAVIBRA · catalogo.js (solo catálogo)
   Índice: 1 Estado y filtros · 2 Tarjetas · 3 Filtros laterales · 4 Eventos
   Necesita datos.js y script.js antes.
   ========================================================= */

(() => {
  const { CATEGORIAS, AROMAS, precioCLP, escapar } = window.BV;
  const $ = (s) => document.querySelector(s);
  let todos = [];

  /* ===== 1. ESTADO Y FILTROS ===== */
  const estado = { categoria: "todas", aromas: new Set(), marcas: new Set(), orden: "destacados" };

  const leerURL = () => {
    const q = new URLSearchParams(location.search);
    if (CATEGORIAS[q.get("categoria")]) estado.categoria = q.get("categoria");
    (q.get("aroma") || "").split(",").filter((a) => AROMAS[a]).forEach((a) => estado.aromas.add(a));
    (q.get("marca") || "").split(",").filter(Boolean).forEach((m) => estado.marcas.add(m));
    const orden = q.get("orden");
    if (orden && document.querySelector(`#orden option[value="${orden}"]`)) estado.orden = orden;
  };

  const guardarURL = () => {
    const q = new URLSearchParams();
    if (estado.categoria !== "todas") q.set("categoria", estado.categoria);
    if (estado.aromas.size) q.set("aroma", [...estado.aromas].join(","));
    if (estado.marcas.size) q.set("marca", [...estado.marcas].join(","));
    if (estado.orden !== "destacados") q.set("orden", estado.orden);
    const texto = q.toString();
    history.replaceState(null, "", texto ? `?${texto}` : location.pathname);
  };

  const pasa = (p, ignorar = "") =>
    (ignorar === "categoria" || estado.categoria === "todas" || p.categoria === estado.categoria) &&
    (ignorar === "aroma" || !estado.aromas.size || p.aromas.some((a) => estado.aromas.has(a))) &&
    (ignorar === "marca" || !estado.marcas.size || p.marcas.some((m) => estado.marcas.has(m)));

  const ordenar = (lista) => ordenarBase(lista).sort((a, b) => (a.agotado ? 1 : 0) - (b.agotado ? 1 : 0));
  const ordenarBase = (lista) => {
    const nombre = (a, b) => a.nombre.localeCompare(b.nombre, "es");
    const copia = [...lista];
    switch (estado.orden) {
      case "nombre-asc": return copia.sort(nombre);
      case "nombre-desc": return copia.sort((a, b) => nombre(b, a));
      case "precio-asc": return copia.sort((a, b) => a.precio - b.precio || nombre(a, b));
      case "precio-desc": return copia.sort((a, b) => b.precio - a.precio || nombre(a, b));
      default: return copia.sort((a, b) => a.orden - b.orden);
    }
  };


  /* ===== 2. TARJETAS ===== */
  const tarjeta = (p) => {
    if (p.agotado) {
      const marcaA = p.marcas[0] || "";
      const aviso = BV.whatsappUrl(`¡Hola! Vi que ${p.nombre}${marcaA ? " de " + marcaA : ""} está agotado. ¿Me avisas si vuelve a llegar?`);
      return `<li class="tarjeta tarjeta--agotado">
      <div class="tarjeta__foto">${BVUI.visual(p)}</div>
      <span class="tarjeta__etiqueta tarjeta__etiqueta--agotado">Agotado</span>
      <div class="tarjeta__info">
        ${marcaA ? `<p class="tarjeta__marca">${escapar(marcaA)}</p>` : ""}
        <h3 class="tarjeta__nombre">${escapar(p.nombre)}</h3>
        <p class="tarjeta__formato">${escapar(p.formato)}</p>
        <p class="tarjeta__precio">${BV.precioCLP(p.precio)}</p>
        <a class="tarjeta__ver" href="${aviso}" target="_blank" rel="noopener">Avísame si vuelve</a>
      </div>
    </li>`;
    }
    let etiqueta = "";
    if (p.esSet) etiqueta = `<span class="tarjeta__etiqueta tarjeta__etiqueta--pack">Precio combo</span>`;
    else if (p.esPack) etiqueta = `<span class="tarjeta__etiqueta tarjeta__etiqueta--pack">${p.variantes.length > 1 ? `Pack · ${p.variantes.length} opciones` : "Pack"}</span>`;
    else if (p.esGrupo) etiqueta = `<span class="tarjeta__etiqueta">${p.variantes.length} ${palabraVariantes(p)}</span>`;
    else if (BVUI.esUnico(p)) etiqueta = BVUI.sello(p);
    else if (p.grupo?.separadas && p.grupo.variantes.length > 1) etiqueta = `<span class="tarjeta__etiqueta">${p.grupo.variantes.length} ${palabraVariantes(p.grupo)}</span>`;
    const marca = p.esGift ? "" : p.marcas.length > 1 ? "Varias marcas" : p.marcas[0] || "";

    return `<li class="tarjeta${p.esPack || p.esSet ? " tarjeta--pack" : ""}${p.esGift ? " tarjeta--gift" : ""}">
      <button type="button" class="tarjeta__foto" data-ver="${escapar(p.sku)}" aria-label="Ver ${escapar(p.nombre)}">${BVUI.visual(p)}</button>
      ${etiqueta}${BVUI.foco(p)}
      <div class="tarjeta__info">
        ${marca ? `<p class="tarjeta__marca">${escapar(marca)}</p>` : ""}
        <h3 class="tarjeta__nombre">${escapar(p.nombre)}</h3>
        <p class="tarjeta__formato">${escapar(p.formato)}</p>
        ${p.esGrupo ? muestras(p) : p.grupo?.separadas && p.grupo.variantes.length > 1 ? muestras(p.grupo, p.sku, false) : ""}
        <p class="tarjeta__precio">${BVUI.precioTexto(p)}</p>
        <button type="button" class="tarjeta__ver" data-ver="${escapar(p.sku)}">Ver</button>
      </div>
    </li>`;
  };


  const palabraVariantes = (g) => ({ aroma: "aromas", color: "colores", "diseño": "diseños", tono: "tonos" })[(g.etiquetaVariante || "").toLowerCase()] || "opciones";

  // Miniaturas de cada variante en la tarjeta (se ven sin abrir el producto)
  const nombreVariante = (g, v) => v.nombre.replace(/^(Termoprotector|Organizador de equipaje|Uñas Press On|Mini Perfume|Rubor|Bikini|Shoulder Strap)\s*/i, "").trim() || v.nombre;
  const muestras = (g, activa = g.variantes[0].sku, cambia = true) => `<ul class="muestras"${cambia ? "" : ' data-fija'} aria-label="${escapar(g.etiquetaVariante || "Opciones")} disponibles">${g.variantes.map((v, i) => `
      <li><button type="button" class="muestra${v.sku === activa ? " muestra--activa" : ""}" data-ver="${escapar(v.sku)}" data-foto-variante="${escapar(BV.fotoUrl(v.sku))}" aria-label="Ver ${escapar(g.nombre)} ${escapar(nombreVariante(g, v))}" title="${escapar(nombreVariante(g, v))}">
        <img src="${escapar(BV.fotoUrl(v.sku))}" alt="" loading="lazy" onerror="this.remove()">${(v.nombre.match(/Talla (\w+)/) || [])[1] ? `<span class="muestra__talla" aria-hidden="true">${v.nombre.match(/Talla (\w+)/)[1]}</span>` : ""}</button></li>`).join("")}
    </ul>`;

  // Al pasar por una miniatura, la foto de la tarjeta cambia a esa variante
  const verMuestra = (e) => {
    const m = e.target.closest?.(".muestra");
    if (!m || m.closest(".muestras")?.hasAttribute("data-fija")) return;
    const tarjeta = m.closest(".tarjeta"), img = tarjeta?.querySelector(".tarjeta__foto img");
    if (!img) return;
    img.src = m.dataset.fotoVariante;
    tarjeta.querySelectorAll(".muestra").forEach((x) => x.classList.toggle("muestra--activa", x === m));
  };
  document.addEventListener("mouseover", verMuestra);
  document.addEventListener("focusin", verMuestra);

  /* ===== 3. FILTROS LATERALES ===== */
  const contar = (f) => todos.filter(f).length;

  const dibujarFiltros = () => {
    const opciones = [["todas", "Todo"], ...Object.entries(CATEGORIAS)];
    $("#filtro-categorias").innerHTML = opciones.map(([clave, nombre]) => {
      const n = contar((p) => pasa(p, "categoria") && (clave === "todas" || p.categoria === clave));
      if (!n && clave !== "todas" && estado.categoria !== clave) return "";
      return `<li><button type="button" class="filtro__categoria" data-categoria="${clave}" aria-pressed="${estado.categoria === clave}">
        <span>${nombre}</span><span class="filtro__conteo">${n}</span></button></li>`;
    }).join("");

    $("#filtro-aromas").innerHTML = Object.entries(AROMAS).map(([clave, nombre]) => {
      const n = contar((p) => pasa(p, "aroma") && p.aromas.includes(clave));
      return `<button type="button" class="filtro__chip filtro__chip--${clave}" data-aroma="${clave}" aria-pressed="${estado.aromas.has(clave)}" ${!n && !estado.aromas.has(clave) ? "disabled" : ""}>${nombre}</button>`;
    }).join("");

    const marcas = [...new Set(todos.filter((p) => !p.esGift).flatMap((p) => p.marcas))].sort((a, b) => a.localeCompare(b, "es"));
    $("#filtro-marcas").innerHTML = marcas.map((m) => {
      const n = contar((p) => pasa(p, "marca") && p.marcas.includes(m));
      return `<label class="filtro__marca${!n && !estado.marcas.has(m) ? " filtro__marca--vacia" : ""}">
        <input type="checkbox" value="${escapar(m)}" ${estado.marcas.has(m) ? "checked" : ""}>
        <span>${escapar(m)}</span><span class="filtro__conteo">${n}</span>
      </label>`;
    }).join("");
  };

  /* Pills de marcas con logo (img/marcas/<marca>-mono.webp); las marcas sin logo van con su nombre */
  const LOGOS = { "Bath & Body Works": "bath-and-body-works", "Victoria's Secret": "victorias-secret", "Sheglam": "sheglam", "Bubba": "bubba", "Beauty Creations": "beauty-creations", "Caffarena": "caffarena", "Maui and Sons": "maui-and-sons", "Flamenco": "flamenco", "Zara": "zara", "Luckylily": "luckylily", "Bubbaluu": "bubbaluu" };
  const dibujarMarcas = () => {
    const caja = $("#marcas-pills");
    if (!caja) return;
    const marcas = [...new Set(todos.filter((p) => !p.esGift).flatMap((p) => p.marcas))]
      .filter((m) => m !== "BuenaVibra")
      .map((m) => ({ m, n: todos.filter((p) => !p.agotado && p.marcas.includes(m)).length }))
      .filter((x) => x.n > 0)
      .sort((a, b) => (LOGOS[b.m] ? 1 : 0) - (LOGOS[a.m] ? 1 : 0) || b.n - a.n);
    const todas = `<button type="button" class="marca-pill marca-pill--todas" data-marca-pill="" aria-pressed="${!estado.marcas.size}">Todas</button>`;
    caja.innerHTML = todas + marcas.map(({ m }) => `<button type="button" class="marca-pill${LOGOS[m] ? " marca-pill--logo" : ""}" data-marca-pill="${escapar(m)}" aria-pressed="${estado.marcas.has(m)}" aria-label="${escapar(m)}" title="${escapar(m)}">${LOGOS[m] ? `<img src="img/marcas/${LOGOS[m]}-mono.webp" alt="${escapar(m)}">` : `<span>${escapar(m)}</span>`}</button>`).join("");
  };

  const dibujarActivos = () => {
    const chips = [];
    if (estado.categoria !== "todas") chips.push(["categoria", estado.categoria, CATEGORIAS[estado.categoria]]);
    estado.aromas.forEach((a) => chips.push(["aroma", a, AROMAS[a]]));
    estado.marcas.forEach((m) => chips.push(["marca", m, m]));
    $("#filtros-activos").innerHTML = chips.map(([tipo, valor, texto]) =>
      `<button type="button" class="cat-activo" data-quitar="${tipo}" data-valor="${escapar(valor)}" aria-label="Quitar filtro ${escapar(texto)}">${escapar(texto)} <span aria-hidden="true">×</span></button>`
    ).join("");
  };

  const dibujar = () => {
    const visibles = ordenar(todos.filter((p) => pasa(p)));
    const texto = `${visibles.length} ${visibles.length === 1 ? "producto" : "productos"}`;
    $("#grilla").innerHTML = visibles.map(tarjeta).join("");
    $("#grilla").hidden = !visibles.length;
    $("#vacio").hidden = !!visibles.length;
    $("#conteo").textContent = texto;
    $(".cat-filtros__ver").textContent = `Ver ${texto}`;
    $("#orden").value = estado.orden;
    dibujarFiltros();
    dibujarMarcas();
    dibujarActivos();
    guardarURL();
  };


  /* ===== 4. EVENTOS ===== */
  const panel = $("#filtros");
  const velo = $(".cat-velo");
  const botonAbrir = $("#abrir-filtros");

  const abrirFiltros = () => {
    panel.classList.add("abierto");
    velo.hidden = false;
    botonAbrir.setAttribute("aria-expanded", "true");
    document.body.classList.add("sin-scroll");
    panel.querySelector("button")?.focus();
  };
  const cerrarFiltros = () => {
    if (!panel.classList.contains("abierto")) return;
    panel.classList.remove("abierto");
    velo.hidden = true;
    botonAbrir.setAttribute("aria-expanded", "false");
    document.body.classList.remove("sin-scroll");
    botonAbrir.focus();
  };
  const limpiar = () => { estado.categoria = "todas"; estado.aromas.clear(); estado.marcas.clear(); dibujar(); };

  botonAbrir.addEventListener("click", abrirFiltros);
  $("#marcas-pills")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-marca-pill]");
    if (!b) return;
    const m = b.dataset.marcaPill;
    if (!m) estado.marcas.clear();
    else if (estado.marcas.has(m)) estado.marcas.delete(m);
    else { estado.marcas.clear(); estado.marcas.add(m); }
    dibujar();
  });
  document.querySelectorAll("[data-cerrar-filtros]").forEach((el) => el.addEventListener("click", cerrarFiltros));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarFiltros(); });

  $("#filtro-categorias").addEventListener("click", (e) => {
    const b = e.target.closest("[data-categoria]");
    if (b) { estado.categoria = b.dataset.categoria; dibujar(); }
  });
  $("#filtro-aromas").addEventListener("click", (e) => {
    const b = e.target.closest("[data-aroma]");
    if (!b) return;
    const a = b.dataset.aroma;
    estado.aromas.has(a) ? estado.aromas.delete(a) : estado.aromas.add(a);
    dibujar();
  });
  $("#filtro-marcas").addEventListener("change", (e) => {
    const m = e.target.value;
    e.target.checked ? estado.marcas.add(m) : estado.marcas.delete(m);
    dibujar();
  });
  $("#filtros-activos").addEventListener("click", (e) => {
    const b = e.target.closest("[data-quitar]");
    if (!b) return;
    const { quitar, valor } = b.dataset;
    if (quitar === "categoria") estado.categoria = "todas";
    if (quitar === "aroma") estado.aromas.delete(valor);
    if (quitar === "marca") estado.marcas.delete(valor);
    dibujar();
  });
  $("#orden").addEventListener("change", (e) => { estado.orden = e.target.value; dibujar(); });
  $("#limpiar-filtros").addEventListener("click", limpiar);
  $("#vacio-limpiar").addEventListener("click", limpiar);

  // Arranque
  leerURL();
  // Abrir la ficha si llega con ?ver=SKU (ej. desde un link compartido)
  const verInicial = new URLSearchParams(location.search).get("ver");
  BV.cargarDatos().then((datos) => {
    todos = [...datos.todos, ...(datos.agotados || [])];
    dibujar();
    if (verInicial) BVUI.abrirProducto(verInicial);
  });
})();
