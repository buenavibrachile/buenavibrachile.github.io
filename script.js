/* =========================================================
   BUENAVIBRA · script.js (compartido: home y catálogo)
   Índice: 1 Arranque · 2 Aparición al hacer scroll · 3 Nav · 4 Visual de producto
           5 Carrito · 6 Ficha de producto (pop up) · 7 Aviso · 8 Barra inferior celular
           9 Preguntas y año · 10 Clics globales
   Necesita datos.js cargado antes.
   ========================================================= */

(() => {
  const { precioCLP, escapar, ENTREGAS, HORARIO, AROMAS, CONFIG } = window.BV;
  const $ = (s, raiz = document) => raiz.querySelector(s);

  /* ===== 1. ARRANQUE ===== */
  document.documentElement.classList.add("js");
  const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const iconos = {
    bolsa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
    inicio: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"/></svg>',
    catalogo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z"/></svg>',
    regalo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h16v4H4z M5 14h14v6H5z M12 10v10 M12 10c-2-4-6-4-6-1.5S10 10 12 10c2 0 6-.5 6-1.5S14 6 12 10z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l1.2-3.6A7.5 7.5 0 1 1 9 18.3z M9.5 9.5c.3 1.8 2.2 3.8 4 4.2l1-1 1.7.8c-.2 1-1 1.6-2 1.5-2.8-.3-5.4-3-5.7-5.7-.1-1 .5-1.8 1.5-2l.8 1.7z"/></svg>',
  };


  /* ===== 2. APARICIÓN AL HACER SCROLL ===== */
  const observarRevelar = (raiz = document) => {
    const elementos = raiz.querySelectorAll(".revelar:not(.visible)");
    if (sinMovimiento || !("IntersectionObserver" in window)) {
      elementos.forEach((el) => el.classList.add("visible"));
      return;
    }
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("visible"); obs.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -5% 0px" });
    elementos.forEach((el) => obs.observe(el));
  };
  observarRevelar();


  /* ===== 3. NAV ===== */
  const nav = $(".nav");
  const alScroll = () => nav?.classList.toggle("nav--scroll", window.scrollY > 40);
  window.addEventListener("scroll", alScroll, { passive: true });
  alScroll();


  /* ===== 4. VISUAL DE PRODUCTO (foto, pack o gift card) ===== */
  // Foto faltante: marcador con la marca (escucha errores de todas las imágenes data-foto)
  const marcador =
    "data:image/svg+xml," +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#ffffff"/>
      <circle cx="200" cy="185" r="50" fill="none" stroke="#dccbfb" stroke-width="11"/>
      <text x="200" y="199" font-family="Fredoka, sans-serif" font-size="36" font-weight="600" fill="#dccbfb" text-anchor="middle">BV</text>
      <text x="200" y="285" font-family="DM Sans, sans-serif" font-size="20" fill="#9c8bbd" text-anchor="middle">Foto pronto</text>
    </svg>`);
  // Respaldo: si falta la foto de un pack o grupo, usa las fotos de sus productos
  const collage = (skus) => `<div class="visual-pack${skus.length === 3 ? " visual-pack--3" : ""}">${skus
    .map((s) => `<img src="${BV.fotoUrl(s)}" alt="" loading="lazy" data-foto>`).join("")}</div>`;
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    if (img.hasAttribute("data-extra")) { img.closest("[data-miniatura]")?.remove(); return; }
    const respaldo = img.dataset.respaldo;
    if (respaldo) {
      const skus = respaldo.split(",");
      img.removeAttribute("data-respaldo");
      if (skus.length === 1) { img.src = BV.fotoUrl(skus[0]); return; }
      img.outerHTML = collage(skus);
      return;
    }
    if (img.hasAttribute("data-foto") && img.src !== marcador) img.src = marcador;
  }, true);

  const giftVisual = (p) => `
    <div class="gift" aria-label="${escapar(p.nombre)}">
      <span class="gift__isotipo" aria-hidden="true"></span>
      <span class="gift__etiqueta">Gift card</span>
      <span class="gift__monto">${precioCLP(p.precio)}</span>
      <span class="gift__marca">BuenaVibra</span>
    </div>`;

  // p puede ser producto, grupo, pack, variante de pack, set o gift card
  const visual = (p, { grande = false } = {}) => {
    if (p.esGift) return giftVisual(p);
    let sku = p.sku, respaldo = "";
    if (p.esPack) { sku = p.variantes[0].sku; respaldo = p.variantes[0].componentes.map((c) => c.sku).join(","); }
    else if (p.componentes) respaldo = p.componentes.map((c) => c.sku).join(",");
    else if (p.esGrupo) respaldo = p.variantes[0].sku;
    const marcaAlt = p.marca && p.marca !== "BuenaVibra" ? p.marca : (p.marcas || []).filter((m) => m !== "BuenaVibra")[0] || "";
    const alt = [p.nombre + (marcaAlt ? ` de ${marcaAlt}` : ""), p.formato].filter(Boolean).join(", ");
    return `<img src="${BV.fotoUrl(sku)}" alt="${escapar(alt)}" loading="${grande ? "eager" : "lazy"}" data-foto${respaldo ? ` data-respaldo="${escapar(respaldo)}"` : ""}>`;
  };
  const precioTexto = (p) => `${p.desde ? "Desde " : ""}${precioCLP(p.precio)}`;


  /* ===== 5. CARRITO ===== */
  const CLAVE = "bv-carrito";
  const leerGuardado = () => {
    try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; }
  };
  const guardado = leerGuardado();
  const carro = {
    items: Array.isArray(guardado.items) ? guardado.items : [], // [{ sku, cant }]
    entrega: guardado.entrega || "retiro",
    mismoDia: !!guardado.mismoDia,
    ciudad: guardado.ciudad || "",
    pago: guardado.pago || "transferencia",
    nombre: guardado.nombre || "",
  };
  const guardar = () => {
    try { localStorage.setItem(CLAVE, JSON.stringify(carro)); } catch { /* sin almacenamiento: el carrito vive solo en esta visita */ }
  };

  let indice = {};
  const productoDe = (sku) => indice[sku];

  // Panel del carrito (se inserta en todas las páginas)
  document.body.insertAdjacentHTML("beforeend", `
    <div class="velo" data-cerrar-capa hidden></div>
    <aside class="carrito" id="carrito" aria-label="Carrito" aria-hidden="true">
      <header class="carrito__cabecera">
        <h2>Tu carrito <span class="carrito__cuenta" data-contador-texto></span></h2>
        <button class="boton-cerrar" type="button" data-cerrar-capa aria-label="Cerrar carrito">×</button>
      </header>
      <div class="carrito__cuerpo" id="carrito-cuerpo"></div>
      <footer class="carrito__pie" id="carrito-pie"></footer>
    </aside>`);

  const panelCarrito = $("#carrito");
  const velo = $(".velo");

  const totales = () => {
    const lineas = carro.items.map((it) => ({ ...it, p: productoDe(it.sku) })).filter((l) => l.p);
    const unidadesLista = lineas.flatMap((l) => Array(l.cant).fill(l.p));
    const combo = BV.precioCombo(unidadesLista);
    const subtotal = combo.subtotal;
    const ahorro = combo.ahorro;
    const soloGift = lineas.length > 0 && lineas.every((l) => l.p.esGift);
    const opcion = ENTREGAS[carro.entrega];
    let envio = 0;
    let envioTexto = "Gratis";
    if (soloGift) { envioTexto = "Digital"; }
    else if (carro.entrega === "otra") { envio = 0; envioTexto = "A cotizar"; }
    else if (opcion.costo) {
      envio = carro.mismoDia && opcion.mismoDia ? opcion.mismoDia : opcion.costo;
      envioTexto = precioCLP(envio);
    }
    const unidades = lineas.reduce((t, l) => t + l.cant, 0);
    return { lineas, subtotal, ahorro, combo, envio, envioTexto, total: subtotal - ahorro + envio, soloGift, unidades };
  };
  const textoCombos = (aplicados) => Object.entries(aplicados).map(([n, k]) => (k > 1 ? `${n} ×${k}` : n)).join(" · ");

  const actualizarContadores = () => {
    const { unidades } = totales();
    document.querySelectorAll("[data-contador]").forEach((el) => {
      el.textContent = unidades;
      el.hidden = unidades === 0;
    });
    document.querySelectorAll("[data-contador-texto]").forEach((el) => {
      el.textContent = unidades ? `(${unidades})` : "";
    });
  };

  // Sugerencia: si queda un mini o un full size sin combinar, mostrar cuánto ahorraría sumando otro
  const sugerenciaCombo = (t) => {
    const reglas = BV.reglasUtiles();
    const r2 = reglas.find((r) => r.mini === 2 && !r.full);
    const rf = reglas.find((r) => r.mini === 1 && r.full === 1);
    if (t.combo.minisSueltos === 1 && t.combo.fullsSueltos === 0 && r2)
      return `Suma otro mini de cualquier aroma y llévate los dos por <strong>${precioCLP(r2.precio)}</strong>.`;
    if (t.combo.fullsSueltos >= 1 && t.combo.minisSueltos === 0 && rf)
      return `Suma un mini a tu full size y llévate ambos por <strong>${precioCLP(rf.precio)}</strong>.`;
    if (t.combo.minisSueltos === 1 && t.combo.fullsSueltos >= 1) return ""; // ya se combinan solos
    return "";
  };

  const opcionEntrega = (clave, o) => {
    const precio = o.costo === 0 ? "Gratis" : o.costo == null ? "A cotizar" : precioCLP(o.costo);
    return `<label class="opcion">
      <input type="radio" name="entrega" value="${clave}" ${carro.entrega === clave ? "checked" : ""}>
      <span class="opcion__texto"><strong>${o.nombre}</strong><small>${o.detalle}</small></span>
      <span class="opcion__precio">${precio}</span>
    </label>`;
  };

  const dibujarCarrito = () => {
    const t = totales();
    const cuerpo = $("#carrito-cuerpo");
    const pie = $("#carrito-pie");

    if (!t.lineas.length) {
      cuerpo.innerHTML = `<div class="carrito__vacio">
        <span class="carrito__vacio-isotipo" aria-hidden="true"></span>
        <p>Tu carrito está vacío.</p>
        <a class="btn btn--lleno" href="catalogo.html">Ver catálogo</a>
      </div>`;
      pie.innerHTML = "";
      actualizarContadores();
      return;
    }

    const sugerencia = sugerenciaCombo(t);
    const conDelivery = carro.entrega === "copiapo" || carro.entrega === "paipote";
    const o = ENTREGAS[carro.entrega];

    cuerpo.innerHTML = `
      <ul class="carrito__lista">
        ${t.lineas.map(({ p, cant }) => `
          <li class="linea">
            <button class="linea__foto" type="button" data-ver="${escapar(p.sku)}" aria-label="Ver ${escapar(p.nombre)}">${visual(p)}</button>
            <div class="linea__info">
              <p class="linea__nombre">${escapar(p.nombre)}</p>
              <p class="linea__detalle">${escapar([p.marca, p.formato].filter(Boolean).join(" · "))}</p>
              <div class="cantidad" role="group" aria-label="Cantidad de ${escapar(p.nombre)}">
                <button type="button" data-restar="${escapar(p.sku)}" aria-label="Quitar una unidad">−</button>
                <span>${cant}</span>
                <button type="button" data-sumar="${escapar(p.sku)}" aria-label="Agregar una unidad" ${cant >= p.stock ? "disabled" : ""}>+</button>
              </div>
            </div>
            <div class="linea__derecha">
              <p class="linea__precio">${precioCLP(p.precio * cant)}</p>
              <button class="linea__quitar" type="button" data-eliminar="${escapar(p.sku)}">Quitar</button>
            </div>
          </li>`).join("")}
      </ul>

      ${t.ahorro ? `<div class="combo-aplicado">
        <p><strong>Precio combo aplicado:</strong> ${escapar(textoCombos(t.combo.aplicados))}. Ahorras ${precioCLP(t.ahorro)}.</p>
      </div>` : ""}
      ${sugerencia ? `<div class="sugerencia">
        <p>${sugerencia}</p>
        <a class="btn btn--mini" href="catalogo.html?categoria=aromas">Ver minis</a>
      </div>` : ""}

      ${t.soloGift ? `<div class="carrito__bloque">
        <h3>Entrega</h3>
        <p class="nota">La gift card se entrega por WhatsApp: una imagen lista para regalar con un código único de un solo uso.</p>
      </div>` : `<div class="carrito__bloque">
        <h3>¿Cómo lo quieres recibir?</h3>
        <div class="opciones">
          ${Object.entries(ENTREGAS).map(([k, v]) => opcionEntrega(k, v)).join("")}
        </div>
        ${conDelivery ? `<label class="interruptor">
          <input type="checkbox" id="mismo-dia" ${carro.mismoDia ? "checked" : ""}>
          <span>Lo necesito el mismo día (${precioCLP(o.mismoDia)}, sujeto a disponibilidad)</span>
        </label>` : ""}
        ${carro.entrega === "otra" ? `<label class="campo">
          <span>Ciudad de destino</span>
          <input type="text" id="ciudad" value="${escapar(carro.ciudad)}" placeholder="Ej: La Serena" autocomplete="address-level2">
        </label>` : ""}
        ${carro.entrega === "retiro" ? `<p class="nota">¿Prefieres Uber? Lo coordinas y pagas tú; avisa los datos del vehículo y se le entrega tu pedido.</p>` : ""}
        <p class="nota">${HORARIO}. Delivery con 24 h de anticipación. Todo se coordina por WhatsApp.</p>
      </div>`}

      <div class="carrito__bloque">
        <h3>Pago</h3>
        <div class="opciones opciones--fila">
          <label class="chip-radio"><input type="radio" name="pago" value="transferencia" ${carro.pago === "transferencia" ? "checked" : ""}><span>Transferencia</span></label>
          ${carro.entrega === "retiro" && !t.soloGift ? `<label class="chip-radio"><input type="radio" name="pago" value="efectivo" ${carro.pago === "efectivo" ? "checked" : ""}><span>Efectivo al retirar</span></label>` : ""}
        </div>
        <p class="nota">Se entrega una vez pagado el total.${carro.entrega === "retiro" ? " Si pagas en efectivo, avisa antes." : " Los envíos requieren pago previo."}</p>
      </div>

      <label class="campo">
        <span>Tu nombre (opcional)</span>
        <input type="text" id="nombre" value="${escapar(carro.nombre)}" autocomplete="given-name">
      </label>`;

    pie.innerHTML = `
      <dl class="resumen">
        <div><dt>Subtotal</dt><dd>${precioCLP(t.subtotal)}</dd></div>
        ${t.ahorro ? `<div class="resumen__ahorro"><dt>Precio combo</dt><dd>−${precioCLP(t.ahorro)}</dd></div>` : ""}
        <div><dt>Entrega</dt><dd>${t.envioTexto}</dd></div>
        <div class="resumen__total"><dt>Total${carro.entrega === "otra" && !t.soloGift ? " (sin envío)" : ""}</dt><dd>${precioCLP(t.total)}</dd></div>
      </dl>
      <a class="btn btn--lleno btn--ancho" href="${mensajePedido()}" target="_blank" rel="noopener" id="enviar-pedido">Enviar pedido por WhatsApp</a>
      <p class="nota nota--centro">Te respondemos por WhatsApp para coordinar todo.</p>`;

    actualizarContadores();
  };

  const mensajePedido = () => {
    const t = totales();
    const lineas = t.lineas.map(({ p, cant }) => {
      const detalle = p.esGift ? "Gift card digital" : [p.marca, p.formato].filter(Boolean).join(" · ");
      return `• ${p.nombre} (${detalle}) x${cant} – ${precioCLP(p.precio * cant)} [${p.sku}]`;
    });
    const o = ENTREGAS[carro.entrega];
    let entrega;
    if (t.soloGift) entrega = "Gift card digital por WhatsApp";
    else if (carro.entrega === "otra") entrega = `Envío a ${carro.ciudad || "otra ciudad"} vía Blue Express (por cotizar)`;
    else if (carro.entrega === "retiro") entrega = `Retiro en ${o.detalle}`;
    else entrega = `${o.nombre}${carro.mismoDia ? " (mismo día)" : ""} – ${t.envioTexto}`;

    const texto = [
      "¡Hola! Quiero hacer este pedido desde la web de BuenaVibra 💜",
      "",
      ...lineas,
      "",
      `Subtotal: ${precioCLP(t.subtotal)}`,
      t.ahorro ? `Precio combo (${textoCombos(t.combo.aplicados)}): −${precioCLP(t.ahorro)}` : null,
      `Entrega: ${entrega}`,
      `Total: ${precioCLP(t.total)}${carro.entrega === "otra" && !t.soloGift ? " + envío" : ""}`,
      `Pago: ${carro.pago === "efectivo" ? "Efectivo al retirar" : "Transferencia"}`,
      carro.nombre ? `Nombre: ${carro.nombre}` : "",
    ].filter((l) => l !== null).filter((l, i, arr) => !(l === "" && arr[i - 1] === ""));
    return BV.whatsappUrl(texto.join("\n").trim());
  };

  const refrescarEnlacePedido = () => {
    const a = $("#enviar-pedido");
    if (a) a.href = mensajePedido();
  };

  // Agrega productos reales. Packs y sets agregan sus componentes; grupos abren la ficha para elegir.
  const enCarro = (sku) => carro.items.find((i) => i.sku === sku)?.cant || 0;
  const agregarVarios = (skus, nombre, { abrir = false, silencioso = false } = {}) => {
    const cuenta = skus.reduce((o, s) => ((o[s] = (o[s] || 0) + 1), o), {});
    const falta = Object.entries(cuenta).find(([s, n]) => !productoDe(s) || enCarro(s) + n > productoDe(s).stock);
    if (falta) { avisar(`No quedan más unidades de ${productoDe(falta[0])?.nombre || "un producto"}`); return false; }
    Object.entries(cuenta).forEach(([s, n]) => {
      const l = carro.items.find((i) => i.sku === s);
      if (l) l.cant += n; else carro.items.push({ sku: s, cant: n });
    });
    guardar();
    dibujarCarrito();
    if (abrir) abrirCarrito();
    else if (!silencioso) avisar(`${nombre} se agregó al carrito`, true);
    return true;
  };
  const agregar = (sku, cant = 1, opciones = {}) => {
    let p = productoDe(sku);
    if (!p) return false;
    if (p.esGrupo || p.esSet) { abrirProducto(p.sku); return false; }
    if (p.esPack) p = p.variantes[0];
    const skus = p.componentes ? p.componentes.map((c) => c.sku) : [p.sku];
    const nombre = p.padre ? `${p.padre.nombre} (${p.nombre.split(":")[0]})` : p.nombre;
    return agregarVarios(Array.from({ length: cant }, () => skus).flat(), nombre, opciones);
  };

  const abrirCapa = (el) => {
    el.classList.add("abierto");
    el.setAttribute("aria-hidden", "false");
    velo.hidden = false;
    requestAnimationFrame(() => velo.classList.add("visible"));
    document.body.classList.add("sin-scroll");
  };
  const cerrarCapas = () => {
    document.querySelectorAll(".carrito.abierto, .ficha.abierto").forEach((el) => {
      el.classList.remove("abierto");
      el.setAttribute("aria-hidden", "true");
    });
    velo.classList.remove("visible");
    setTimeout(() => { if (!velo.classList.contains("visible")) velo.hidden = true; }, 300);
    document.body.classList.remove("sin-scroll");
  };

  let ultimoFoco = null;
  const abrirCarrito = () => {
    cerrarCapas();
    $("#aviso")?.classList.remove("visible");
    ultimoFoco = document.activeElement;
    dibujarCarrito();
    abrirCapa(panelCarrito);
    setTimeout(() => $(".boton-cerrar", panelCarrito)?.focus(), 50);
  };

  // Cambios dentro del carrito
  panelCarrito.addEventListener("change", (e) => {
    const el = e.target;
    if (el.name === "entrega") {
      carro.entrega = el.value;
      if (el.value !== "retiro" && carro.pago === "efectivo") carro.pago = "transferencia";
      if (el.value === "retiro" || el.value === "otra") carro.mismoDia = false;
    }
    if (el.name === "pago") carro.pago = el.value;
    if (el.id === "mismo-dia") carro.mismoDia = el.checked;
    guardar();
    dibujarCarrito();
  });
  panelCarrito.addEventListener("input", (e) => {
    if (e.target.id === "ciudad") carro.ciudad = e.target.value;
    if (e.target.id === "nombre") carro.nombre = e.target.value;
    guardar();
    refrescarEnlacePedido();
  });
  panelCarrito.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { sumar, restar, eliminar } = b.dataset;
    if (sumar) { agregar(sumar, 1, { silencioso: true }); return; }
    if (restar) {
      const l = carro.items.find((i) => i.sku === restar);
      if (l) { l.cant -= 1; if (l.cant <= 0) carro.items = carro.items.filter((i) => i !== l); }
    }
    if (eliminar) carro.items = carro.items.filter((i) => i.sku !== eliminar);
    if (restar || eliminar) { guardar(); dibujarCarrito(); }
  });


  /* ===== 6. FICHA DE PRODUCTO (POP UP) ===== */
  document.body.insertAdjacentHTML("beforeend", `
    <div class="ficha" id="ficha" role="dialog" aria-modal="true" aria-labelledby="ficha-nombre" aria-hidden="true">
      <button class="boton-cerrar ficha__cerrar" type="button" data-cerrar-capa aria-label="Cerrar ficha">×</button>
      <div class="ficha__contenido" id="ficha-contenido"></div>
    </div>`);
  const ficha = $("#ficha");
  // Estado de la ficha abierta: producto, variante elegida, regla del set y lo seleccionado
  let ef = null;

  const miniaturas = (skus) => `<div class="ficha__miniaturas">
      ${skus.map(([sku, n], i) => `
        <button type="button" class="miniatura${i === 0 ? " activa" : ""}" data-miniatura aria-label="Foto ${i + 1}">
          <img src="${BV.fotoUrl(sku, n)}" alt="${escapar((ef?.item?.nombre || "Producto") + " – foto " + (i + 1))}" ${i === 0 ? "data-foto" : "data-extra"}>
        </button>`).join("")}
    </div>`;
  const fotosDe = (sku) => Array.from({ length: CONFIG.fotosExtra + 1 }, (_, i) => [sku, i + 1]);

  const chip = (atributo, valor, activo, texto, detalle = "") =>
    `<button type="button" class="chip-opcion" ${atributo}="${escapar(valor)}" aria-pressed="${activo}">
      <span>${texto}</span>${detalle ? `<small>${detalle}</small>` : ""}
    </button>`;

  const reglaActual = () => ef.item.reglas.find((r) => r.id === ef.regla) || ef.item.reglas[0];
  const setCompleto = () => { const r = reglaActual(); return ef.selMini.length === r.mini && ef.selFull.length === r.full; };

  const tiles = (lista, tipo, elegidos) => `<div class="tiles">${lista.map((x) => `
      <button type="button" class="tile" data-elegir="${tipo}" data-sku="${escapar(x.sku)}" aria-pressed="${elegidos.includes(x.sku)}">
        <span class="tile__foto">${visual(x)}</span>
        <span class="tile__nombre">${escapar(x.nombre)}</span>
        <span class="tile__detalle">${escapar(x.formato.split(" · ")[0])}</span>
      </button>`).join("")}</div>`;

  const dibujarFicha = () => {
    const { item } = ef;
    const sel = item.variantes ? item.variantes.find((v) => v.sku === ef.variante) || item.variantes[0] : null;
    const compra = item.esSet ? null : sel || item; // lo que entra al carrito
    ef.compra = compra;
    const stockMax = compra ? compra.stock : 1;

    // Galería
    let galeria;
    if (item.esSet) galeria = `<div class="ficha__principal" id="ficha-principal">${visual(item, { grande: true })}</div>${miniaturas(fotosDe(item.sku))}`;
    else if (item.esGrupo) galeria = `<div class="ficha__principal" id="ficha-principal">${visual(sel, { grande: true })}</div>${miniaturas([...fotosDe(sel.sku), [item.sku, 1], [item.sku, 2]])}`;
    else if (item.esPack) galeria = `<div class="ficha__principal" id="ficha-principal">${visual(sel, { grande: true })}</div>`;
    else if (item.esGift) galeria = `<div class="ficha__principal" id="ficha-principal">${visual(item, { grande: true })}</div>`;
    else galeria = `<div class="ficha__principal" id="ficha-principal">${visual(item, { grande: true })}</div>${miniaturas(fotosDe(item.sku))}`;

    // Precio
    let precio;
    if (item.esSet) { const r = reglaActual(); precio = `${precioCLP(r.precio)} <s>${precioCLP(r.mini * BV.COMBOS.precioMini + r.full * BV.COMBOS.precioFull)}</s>`; }
    else if (item.esPack) precio = `${precioCLP(sel.precio)}${sel.precioSuelto > sel.precio ? ` <s>${precioCLP(sel.precioSuelto)}</s> <span class="ficha__ahorro">Ahorras ${precioCLP(sel.precioSuelto - sel.precio)}</span>` : ""}`;
    else precio = precioCLP(compra.precio);

    // Selectores
    let selector = "";
    if (item.esGrupo) selector = `<div class="ficha__variantes"><h3>${escapar(item.etiquetaVariante || "Opción")}</h3>
        <div class="chips">${item.variantes.map((v) => chip("data-variante", v.sku, v === sel, escapar(v.nombre), escapar(v.marca))).join("")}</div></div>`;
    if (item.esPack && item.variantes.length > 1) selector = `<div class="ficha__variantes"><h3>Elige tu pack</h3>
        <div class="chips">${item.variantes.map((v) => chip("data-variante", v.sku, v === sel, escapar(v.nombre), precioCLP(v.precio))).join("")}</div></div>`;
    if (item.esSet) {
      const r = reglaActual();
      selector = `<div class="ficha__variantes"><h3>Tipo de set</h3>
          <div class="chips">${item.reglas.map((x) => chip("data-regla", x.id, x === r, escapar(x.nombre), precioCLP(x.precio))).join("")}</div></div>
        ${r.full ? `<div class="ficha__elegir"><h3>Elige ${r.full === 1 ? "tu full size" : r.full + " full size"} <span>${ef.selFull.length}/${r.full}</span></h3>${tiles(item.fulls, "full", ef.selFull)}</div>` : ""}
        <div class="ficha__elegir"><h3>Elige ${r.mini === 1 ? "tu mini" : r.mini + " minis"} <span>${ef.selMini.length}/${r.mini}</span></h3>${tiles(item.minis, "mini", ef.selMini)}</div>`;
    }

    const detalles = item.esSet ? [] : [
      compra.marca && !item.esGift ? ["Marca", compra.marca] : null,
      ["Formato", item.esPack ? "Pack" : compra.formato],
      compra.aroma ? ["Familia de aroma", AROMAS[compra.aroma]] : null,
      !item.esGift ? ["Disponibles", compra.stock === 1 ? "1 unidad" : `${compra.stock} unidades`] : null,
    ].filter(Boolean);

    // Sugerencias: combinar o ver packs donde aparece
    const reglas = BV.reglasUtiles();
    const r2 = reglas.find((r) => r.mini === 2 && !r.full), rf = reglas.find((r) => r.mini === 1 && r.full === 1);
    const pista = compra && compra.combo === "mini" ? [r2 && `2 minis por ${precioCLP(r2.precio)}`, rf && `full size + mini por ${precioCLP(rf.precio)}`].filter(Boolean).join(" · ")
      : compra && compra.combo === "full" && rf ? `Súmale un mini y llévate ambos por ${precioCLP(rf.precio)}` : "";
    const enPacks = compra && !item.esPack ? (compra.packs || []) : [];

    const nombreVisible = item.esGrupo ? `${item.nombre}` : item.nombre;
    $("#ficha-contenido").innerHTML = `
      <div class="ficha__galeria${item.esPack ? " ficha__galeria--pack" : ""}">${galeria}</div>
      <div class="ficha__info">
        <p class="eyebrow">${escapar(item.esGrupo ? sel.marca : compra?.marca && !item.esGift && !item.esPack ? compra.marca : BV.CATEGORIAS[item.categoria] || "")}</p>
        <h2 id="ficha-nombre">${escapar(nombreVisible)}</h2>
        ${item.esGrupo ? `<p class="ficha__sub">${escapar(sel.nombre)}</p>` : ""}
        ${item.esSet ? `<p class="ficha__texto">Combina minis de cualquier aroma o un full size con un mini. El precio combo se aplica solo en el carrito.</p>` : ""}
        <p class="ficha__precio">${precio}</p>
        ${selector}
        ${item.esPack ? `<div class="ficha__incluye">
          <h3>Incluye</h3>
          <ul>${sel.componentes.map((c) => `<li><span>${escapar(c.nombre)}</span><span>${escapar(c.formato.split(" · ")[0])}</span></li>`).join("")}</ul>
        </div>` : ""}
        ${item.esGift ? `<p class="ficha__texto">Paga la gift card y recibe por WhatsApp una imagen lista para regalar, con un código único válido para una compra.</p>` : ""}
        ${(() => { const d = (BV.DUPES || {})[compra?.sku || item.sku]; return d ? `<div class="ficha__dupe"><img src="${d.foto}" alt="${escapar(d.nombre)} de ${escapar(d.marca)}, perfume de referencia" loading="lazy"><div><p class="ficha__dupe-k">Inspirado en</p><p class="ficha__dupe-v">${escapar(d.nombre)}</p><p class="ficha__dupe-m">${escapar(d.marca)}</p></div><p class="ficha__dupe-nota">Producto ${escapar(compra?.marca || item.marca || "")} original. La imagen es referencial del perfume que lo inspira.</p></div>` : ""; })()}
        ${(() => { const I = BV.INFO || {}; const d = I[compra?.sku] || I[item.sku] || I[compra?.grupo?.sku]; return d ? `<div class="ficha__descripcion">
          ${d.texto ? `<p class="ficha__texto">${escapar(d.texto)}</p>` : ""}
          ${d.pasos ? `<details class="ficha__plegable"><summary>Modo de uso</summary><ol>${d.pasos.map((x) => `<li>${escapar(x)}</li>`).join("")}</ol>${d.retiro ? `<p><strong>Para retirarlas:</strong> ${escapar(d.retiro)}</p>` : ""}</details>` : ""}
          ${d.precauciones ? `<details class="ficha__plegable"><summary>Precauciones</summary><p>${escapar(d.precauciones)}</p></details>` : ""}
        </div>` : ""; })()}
        ${detalles.length ? `<dl class="ficha__datos">${detalles.map(([k, v]) => `<div><dt>${k}</dt><dd>${escapar(v)}</dd></div>`).join("")}</dl>` : ""}
        ${pista ? `<button type="button" class="ficha__pack" data-ver="BV-SET-TRAVEL">Combínalo: ${pista}</button>` : ""}
        ${enPacks.map((pk) => `<button type="button" class="ficha__pack" data-ver="${escapar(pk.sku)}">También en ${escapar(pk.nombre)}, ${pk.desde ? "desde " : ""}${precioCLP(pk.precio)}</button>`).join("")}
        <div class="ficha__comprar">
          ${item.esSet ? "" : `<div class="cantidad cantidad--grande" role="group" aria-label="Cantidad">
            <button type="button" data-ficha-restar aria-label="Quitar una unidad">−</button>
            <span id="ficha-cantidad">${ef.cantidad}</span>
            <button type="button" data-ficha-sumar aria-label="Agregar una unidad" ${ef.cantidad >= stockMax ? "disabled" : ""}>+</button>
          </div>`}
          <button type="button" class="btn btn--lleno ficha__agregar" data-ficha-agregar ${item.esSet && !setCompleto() ? "disabled" : ""}>${item.esSet ? (setCompleto() ? "Agregar set al carrito" : "Elige tus productos") : "Agregar al carrito"}</button>
        </div>
        <p class="nota">Entregas en Copiapó y Paipote, retiro gratis o envíos vía Blue Express. Todo se coordina por WhatsApp.</p>
      </div>`;
  };

  const abrirProducto = (sku) => {
    const p = productoDe(sku);
    if (!p) return;
    let item = p, variante = null;
    if (p.padre) { item = p.padre; variante = p.sku; }
    else if (p.grupo) { item = p.grupo; variante = p.sku; }
    else if (p.variantes) variante = p.variantes[0].sku;
    cerrarCapas();
    ultimoFoco = document.activeElement;
    ef = { item, variante, regla: item.reglas?.[0].id, selMini: [], selFull: [], cantidad: 1 };
    dibujarFicha();
    abrirCapa(ficha);
    ficha.scrollTop = 0;
    setTimeout(() => $(".ficha__cerrar")?.focus(), 50);
  };

  ficha.addEventListener("click", (e) => {
    if (!ef) return;
    const mini = e.target.closest("[data-miniatura]");
    if (mini) {
      $("#ficha-principal img").src = mini.querySelector("img").src;
      ficha.querySelectorAll(".miniatura").forEach((m) => m.classList.toggle("activa", m === mini));
      return;
    }
    const v = e.target.closest("[data-variante]");
    if (v) { ef.variante = v.dataset.variante; ef.cantidad = 1; dibujarFicha(); return; }
    const r = e.target.closest("[data-regla]");
    if (r) { ef.regla = r.dataset.regla; ef.selMini = []; ef.selFull = []; dibujarFicha(); return; }
    const t = e.target.closest("[data-elegir]");
    if (t) {
      const lista = t.dataset.elegir === "mini" ? ef.selMini : ef.selFull;
      const limite = reglaActual()[t.dataset.elegir];
      const i = lista.indexOf(t.dataset.sku);
      if (i >= 0) lista.splice(i, 1);
      else if (lista.length < limite) lista.push(t.dataset.sku);
      else if (limite === 1) lista.splice(0, 1, t.dataset.sku);
      else { avisar(`Ya elegiste ${limite}. Quita uno para cambiarlo.`); return; }
      const y = ficha.scrollTop;
      dibujarFicha();
      ficha.scrollTop = y;
      return;
    }
    if (e.target.closest("[data-ficha-sumar]") && ef.compra) { ef.cantidad = Math.min(ef.compra.stock, ef.cantidad + 1); dibujarFicha(); return; }
    if (e.target.closest("[data-ficha-restar]")) { ef.cantidad = Math.max(1, ef.cantidad - 1); dibujarFicha(); return; }

    if (e.target.closest("[data-ficha-agregar]")) {
      let ok;
      if (ef.item.esSet) {
        if (!setCompleto()) return;
        ok = agregarVarios([...ef.selFull, ...ef.selMini], "Tu set", { silencioso: true });
        if (ok) { cerrarCapas(); avisar(`Tu set (${reglaActual().nombre}) se agregó al carrito`, true); }
        return;
      }
      ok = agregar(ef.compra.sku, ef.cantidad, { silencioso: true });
      if (ok) {
        cerrarCapas();
        const n = ef.item.esPack ? ef.item.nombre : ef.compra.nombre;
        avisar(`${n} se agregó al carrito`, true);
      }
    }
  });


  /* ===== 7. AVISO (toast) ===== */
  document.body.insertAdjacentHTML("beforeend", `<div class="aviso" id="aviso" role="status" aria-live="polite"></div>`);
  let tiempoAviso;
  const avisar = (texto, conBoton = false) => {
    const a = $("#aviso");
    a.innerHTML = `<span>${escapar(texto)}</span>${conBoton ? '<button type="button" data-abrir-carrito>Ver carrito</button>' : ""}`;
    a.classList.add("visible");
    clearTimeout(tiempoAviso);
    tiempoAviso = setTimeout(() => a.classList.remove("visible"), 3200);
  };


  /* ===== 8. BARRA INFERIOR (celular, estilo app de compras) ===== */
  const pagina = document.body.dataset.pagina || "";
  document.body.insertAdjacentHTML("beforeend", `
    <nav class="barra-app" aria-label="Accesos rápidos">
      <a href="index.html" ${pagina === "inicio" ? 'aria-current="page"' : ""}>${iconos.inicio}<span>Inicio</span></a>
      <a href="catalogo.html" ${pagina === "catalogo" ? 'aria-current="page"' : ""}>${iconos.catalogo}<span>Catálogo</span></a>
      <a href="index.html#giftcard">${iconos.regalo}<span>Gift card</span></a>
      <button type="button" data-abrir-carrito>${iconos.bolsa}<span>Carrito</span><b class="contador" data-contador hidden>0</b></button>
      <a href="${BV.whatsappUrl("¡Hola! Vengo de la web de BuenaVibra 💜")}" target="_blank" rel="noopener">${iconos.whatsapp}<span>WhatsApp</span></a>
    </nav>`);


  /* ===== 9. PREGUNTAS Y AÑO ===== */
  const preguntas = [...document.querySelectorAll(".pregunta")];
  preguntas.forEach((p) => p.addEventListener("toggle", () => {
    if (p.open) preguntas.forEach((o) => { if (o !== p) o.open = false; });
  }));
  document.querySelectorAll("[data-anio]").forEach((el) => (el.textContent = new Date().getFullYear()));


  /* ===== 10. CLICS GLOBALES ===== */
  document.addEventListener("click", (e) => {
    const ver = e.target.closest("[data-ver]");
    if (ver) { e.preventDefault(); abrirProducto(ver.dataset.ver); return; }
    const ag = e.target.closest("[data-agregar]");
    if (ag) { e.preventDefault(); agregar(ag.dataset.agregar, 1); return; }
    if (e.target.closest("[data-abrir-carrito]")) { e.preventDefault(); abrirCarrito(); return; }
    if (e.target.closest("[data-cerrar-capa]")) {
      cerrarCapas();
      ultimoFoco?.focus?.();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.querySelector(".carrito.abierto, .ficha.abierto")) {
      cerrarCapas();
      ultimoFoco?.focus?.();
    }
  });

  // Datos listos: activa el carrito
  BV.cargarDatos().then(({ porSku }) => {
    indice = porSku;
    const esUnidad = (x) => x && !x.variantes && !x.componentes && !x.esSet;
    carro.items = carro.items.filter((i) => esUnidad(indice[i.sku])).map((i) => ({ sku: i.sku, cant: Math.min(i.cant, indice[i.sku].stock) }));
    guardar();
    dibujarCarrito();
  });

  // Para las demás páginas
  // Distintivos de tarjeta: "Pieza única" y la ampolletita de temporada
  const esUnico = (p) => (BV.UNICOS || []).includes(p.sku) || (p.variantes || []).some((v) => (BV.UNICOS || []).includes(v.sku));
  const esTemporada = (p) => (BV.TEMPORADA || []).includes(p.sku) || (p.variantes || []).some((v) => (BV.TEMPORADA || []).includes(v.sku));
  const esVerano = (p) => (BV.VERANO || []).includes(p.sku) || (p.variantes || []).some((v) => (BV.VERANO || []).includes(v.sku));
  const SOL = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="6"/><path d="M16 3v4 M16 25v4 M3 16h4 M25 16h4 M6.8 6.8l2.8 2.8 M22.4 22.4l2.8 2.8 M6.8 25.2l2.8-2.8 M22.4 9.6l2.8-2.8"/></svg>';
  const foco = (p) => esTemporada(p)
    ? '<span class="foco-temporada" title="Edición Navidad" aria-label="Edición Navidad"><img src="img/foco.webp" alt=""></span>'
    : esVerano(p) ? `<span class="sol-temporada" title="Temporada de verano" aria-label="Temporada de verano">${SOL}</span>` : "";
  const sello = (p) => esUnico(p) ? '<span class="sello-unico">✦ Pieza única</span>' : "";

  window.BVUI = { abrirProducto, agregar, abrirCarrito, visual, precioTexto, observarRevelar, avisar, esUnico, esTemporada, foco, sello };
})();
