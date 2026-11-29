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
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    if (img.hasAttribute("data-extra")) { img.closest("[data-miniatura]")?.remove(); return; }
    if (img.hasAttribute("data-foto") && img.src !== marcador) img.src = marcador;
  }, true);

  const giftVisual = (p) => `
    <div class="gift" aria-label="${escapar(p.nombre)}">
      <span class="gift__isotipo" aria-hidden="true"></span>
      <span class="gift__etiqueta">Gift card</span>
      <span class="gift__monto">${precioCLP(p.precio)}</span>
      <span class="gift__marca">BuenaVibra</span>
    </div>`;

  const visual = (p, { grande = false } = {}) => {
    if (p.esGift) return giftVisual(p);
    if (p.esPack) {
      return `<div class="visual-pack">${p.componentes
        .map((c) => `<img src="${BV.fotoUrl(c.sku)}" alt="" loading="lazy" data-foto>`)
        .join("")}</div>`;
    }
    return `<img src="${BV.fotoUrl(p.sku)}" alt="${escapar(p.nombre)}, ${escapar(p.formato)}" loading="${grande ? "eager" : "lazy"}" data-foto>`;
  };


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
    const subtotal = lineas.reduce((t, l) => t + l.p.precio * l.cant, 0);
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
    return { lineas, subtotal, envio, envioTexto, total: subtotal + envio, soloGift, unidades };
  };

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

  // Sugerencia: si están los dos productos de un pack, ofrecer cambiarlos por el pack
  const sugerenciaPack = () => {
    const skus = new Set(carro.items.map((i) => i.sku));
    for (const it of carro.items) {
      const pk = productoDe(it.sku)?.pack;
      if (pk && pk.stock > 0 && pk.componentes.every((c) => skus.has(c.sku))) return pk;
    }
    return null;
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

    const pk = sugerenciaPack();
    const conDelivery = carro.entrega === "copiapo" || carro.entrega === "paipote";
    const o = ENTREGAS[carro.entrega];

    cuerpo.innerHTML = `
      <ul class="carrito__lista">
        ${t.lineas.map(({ p, cant }) => `
          <li class="linea">
            <button class="linea__foto${p.esPack ? " linea__foto--pack" : ""}" type="button" data-ver="${escapar(p.sku)}" aria-label="Ver ${escapar(p.nombre)}">${visual(p)}</button>
            <div class="linea__info">
              <p class="linea__nombre">${escapar(p.nombre)}</p>
              <p class="linea__detalle">${escapar(p.formato)}</p>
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

      ${pk ? `<div class="sugerencia">
        <p>Tienes los dos productos del <strong>${escapar(pk.nombre)}</strong>. Llévalos como pack y ahorra ${precioCLP(pk.precioSuelto - pk.precio)}.</p>
        <button class="btn btn--mini" type="button" data-cambiar-pack="${escapar(pk.sku)}">Cambiar a pack</button>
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
        ${carro.entrega === "retiro" ? `<p class="nota">¿Prefieres Uber? Lo coordinas y pagas tú, nos indicas el vehículo y le entregamos tu pedido.</p>` : ""}
        <p class="nota">${HORARIO}. Delivery con 24 h de anticipación. Todo se coordina por WhatsApp.</p>
      </div>`}

      <div class="carrito__bloque">
        <h3>Pago</h3>
        <div class="opciones opciones--fila">
          <label class="chip-radio"><input type="radio" name="pago" value="transferencia" ${carro.pago === "transferencia" ? "checked" : ""}><span>Transferencia</span></label>
          ${carro.entrega === "retiro" && !t.soloGift ? `<label class="chip-radio"><input type="radio" name="pago" value="efectivo" ${carro.pago === "efectivo" ? "checked" : ""}><span>Efectivo al retirar</span></label>` : ""}
        </div>
        <p class="nota">Entregamos una vez pagado el total.${carro.entrega === "retiro" ? " Si pagas en efectivo, avísanos antes." : " Los envíos requieren pago previo."}</p>
      </div>

      <label class="campo">
        <span>Tu nombre (opcional)</span>
        <input type="text" id="nombre" value="${escapar(carro.nombre)}" autocomplete="given-name">
      </label>`;

    pie.innerHTML = `
      <dl class="resumen">
        <div><dt>Subtotal</dt><dd>${precioCLP(t.subtotal)}</dd></div>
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
      const detalle = p.esGift ? "Gift card digital" : p.esPack ? p.formato : [p.marca, p.formato].filter(Boolean).join(" · ");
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
      `Entrega: ${entrega}`,
      `Total: ${precioCLP(t.total)}${carro.entrega === "otra" && !t.soloGift ? " + envío" : ""}`,
      `Pago: ${carro.pago === "efectivo" ? "Efectivo al retirar" : "Transferencia"}`,
      carro.nombre ? `Nombre: ${carro.nombre}` : "",
    ].filter((l, i, arr) => !(l === "" && arr[i - 1] === ""));
    return BV.whatsappUrl(texto.join("\n").trim());
  };

  const refrescarEnlacePedido = () => {
    const a = $("#enviar-pedido");
    if (a) a.href = mensajePedido();
  };

  const agregar = (sku, cant = 1, { abrir = false, silencioso = false } = {}) => {
    const p = productoDe(sku);
    if (!p) return false;
    const linea = carro.items.find((i) => i.sku === sku);
    const actual = linea ? linea.cant : 0;
    const nueva = Math.min(p.stock, actual + cant);
    if (nueva === actual) { avisar(`No quedan más unidades de ${p.nombre}`); return false; }
    if (linea) linea.cant = nueva; else carro.items.push({ sku, cant: nueva });
    guardar();
    dibujarCarrito();
    if (abrir) abrirCarrito();
    else if (!silencioso) avisar(`${p.nombre} se agregó al carrito`, true);
    return true;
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
    const { sumar, restar, eliminar, cambiarPack } = b.dataset;
    if (sumar) { agregar(sumar, 1, { silencioso: true }); return; }
    if (restar) {
      const l = carro.items.find((i) => i.sku === restar);
      if (l) { l.cant -= 1; if (l.cant <= 0) carro.items = carro.items.filter((i) => i !== l); }
    }
    if (eliminar) carro.items = carro.items.filter((i) => i.sku !== eliminar);
    if (cambiarPack) {
      const pk = productoDe(cambiarPack);
      pk.componentes.forEach((c) => {
        const l = carro.items.find((i) => i.sku === c.sku);
        if (l) { l.cant -= 1; if (l.cant <= 0) carro.items = carro.items.filter((i) => i !== l); }
      });
      const lp = carro.items.find((i) => i.sku === pk.sku);
      if (lp) lp.cant = Math.min(pk.stock, lp.cant + 1); else carro.items.push({ sku: pk.sku, cant: 1 });
    }
    if (restar || eliminar || cambiarPack) { guardar(); dibujarCarrito(); }
  });


  /* ===== 6. FICHA DE PRODUCTO (POP UP) ===== */
  document.body.insertAdjacentHTML("beforeend", `
    <div class="ficha" id="ficha" role="dialog" aria-modal="true" aria-labelledby="ficha-nombre" aria-hidden="true">
      <button class="boton-cerrar ficha__cerrar" type="button" data-cerrar-capa aria-label="Cerrar ficha">×</button>
      <div class="ficha__contenido" id="ficha-contenido"></div>
    </div>`);
  const ficha = $("#ficha");

  const abrirProducto = (sku) => {
    const p = productoDe(sku);
    if (!p) return;
    cerrarCapas();
    ultimoFoco = document.activeElement;

    const fotos = p.esGift || p.esPack
      ? ""
      : `<div class="ficha__miniaturas">
          ${Array.from({ length: CONFIG.fotosExtra + 1 }, (_, i) => `
            <button type="button" class="miniatura${i === 0 ? " activa" : ""}" data-miniatura="${i + 1}" aria-label="Foto ${i + 1}">
              <img src="${BV.fotoUrl(p.sku, i + 1)}" alt="" ${i === 0 ? "data-foto" : "data-extra"}>
            </button>`).join("")}
        </div>`;

    const detalles = [
      p.marca && !p.esGift ? ["Marca", p.marca] : null,
      ["Formato", p.formato],
      p.aroma ? ["Familia de aroma", AROMAS[p.aroma]] : null,
      !p.esGift ? ["Disponibles", p.stock === 1 ? "Última unidad" : `${p.stock} unidades`] : null,
    ].filter(Boolean);

    $("#ficha-contenido").innerHTML = `
      <div class="ficha__galeria${p.esPack ? " ficha__galeria--pack" : ""}">
        <div class="ficha__principal" id="ficha-principal">${visual(p, { grande: true })}</div>
        ${fotos}
      </div>
      <div class="ficha__info">
        ${p.marca && !p.esGift ? `<p class="eyebrow">${escapar(p.marca)}</p>` : `<p class="eyebrow">${escapar(BV.CATEGORIAS[p.categoria] || "")}</p>`}
        <h2 id="ficha-nombre">${escapar(p.nombre)}</h2>
        <p class="ficha__precio">${precioCLP(p.precio)}${p.esPack ? ` <s>${precioCLP(p.precioSuelto)}</s> <span class="ficha__ahorro">Ahorras ${precioCLP(p.precioSuelto - p.precio)}</span>` : ""}</p>

        ${p.esPack ? `<div class="ficha__incluye">
          <h3>Incluye</h3>
          <ul>${p.componentes.map((c) => `<li><span>${escapar(c.nombre)}</span><span>${escapar(c.formato.split(" · ")[0])}</span></li>`).join("")}</ul>
        </div>` : ""}

        ${p.esGift ? `<p class="ficha__texto">Paga la gift card y te enviamos por WhatsApp una imagen lista para regalar, con un código único válido para una compra.</p>` : ""}

        <dl class="ficha__datos">
          ${detalles.map(([k, v]) => `<div><dt>${k}</dt><dd>${escapar(v)}</dd></div>`).join("")}
        </dl>

        ${!p.esPack && p.pack ? `<button type="button" class="ficha__pack" data-ver="${escapar(p.pack.sku)}">También en ${escapar(p.pack.nombre)} por ${precioCLP(p.pack.precio)}</button>` : ""}

        <div class="ficha__comprar">
          <div class="cantidad cantidad--grande" role="group" aria-label="Cantidad">
            <button type="button" data-ficha-restar aria-label="Quitar una unidad">−</button>
            <span id="ficha-cantidad">1</span>
            <button type="button" data-ficha-sumar aria-label="Agregar una unidad" ${p.stock <= 1 ? "disabled" : ""}>+</button>
          </div>
          <button type="button" class="btn btn--lleno ficha__agregar" data-ficha-agregar="${escapar(p.sku)}">Agregar al carrito</button>
        </div>
        <p class="nota">Entregas en Copiapó y Paipote, retiro gratis o envíos vía Blue Express. Coordinamos todo por WhatsApp.</p>
      </div>`;

    ficha.dataset.sku = p.sku;
    ficha.dataset.cantidad = "1";
    abrirCapa(ficha);
    setTimeout(() => $(".ficha__cerrar")?.focus(), 50);
  };

  ficha.addEventListener("click", (e) => {
    const mini = e.target.closest("[data-miniatura]");
    if (mini) {
      const img = mini.querySelector("img");
      $("#ficha-principal img").src = img.src;
      ficha.querySelectorAll(".miniatura").forEach((m) => m.classList.toggle("activa", m === mini));
      return;
    }
    const p = productoDe(ficha.dataset.sku);
    if (!p) return;
    let cant = Number(ficha.dataset.cantidad);
    if (e.target.closest("[data-ficha-sumar]")) cant = Math.min(p.stock, cant + 1);
    if (e.target.closest("[data-ficha-restar]")) cant = Math.max(1, cant - 1);
    ficha.dataset.cantidad = cant;
    $("#ficha-cantidad").textContent = cant;
    const sumar = $("[data-ficha-sumar]", ficha);
    if (sumar) sumar.disabled = cant >= p.stock;

    if (e.target.closest("[data-ficha-agregar]")) {
      if (agregar(p.sku, cant, { silencioso: true })) {
        cerrarCapas();
        avisar(`${p.nombre} se agregó al carrito`, true);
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
    carro.items = carro.items.filter((i) => indice[i.sku]).map((i) => ({ sku: i.sku, cant: Math.min(i.cant, indice[i.sku].stock) }));
    guardar();
    dibujarCarrito();
  });

  // Para las demás páginas
  window.BVUI = { abrirProducto, agregar, abrirCarrito, visual, observarRevelar, avisar };
})();
