/* =========================================================
   BUENAVIBRA · inicio.js (solo home)
   Índice: 1 Isotipo que sigue al mouse · 2 Línea de "Cómo comprar"
           3 Cinta de marcas · 4 Filas de productos (lanzamientos y última unidad)
           5 Packs
   La compra por presupuesto vive en presupuesto.js
   ========================================================= */

(() => {
  const { precioCLP, escapar } = window.BV;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const $ = (s) => document.querySelector(s);
  const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const limitar = (n) => Math.min(1, Math.max(0, n));


  /* ===== 1. ISOTIPO QUE SIGUE AL MOUSE ===== */
  const banner = $(".banner");
  const visual = $(".banner__isotipo");
  let mx = 0, my = 0;
  if (banner && visual && !sinMovimiento) {
    banner.addEventListener("pointermove", (e) => {
      const r = visual.getBoundingClientRect();
      mx = Math.max(-1.5, Math.min(1.5, ((e.clientX - (r.left + r.width / 2)) / r.width)));
      my = Math.max(-1.5, Math.min(1.5, ((e.clientY - (r.top + r.height / 2)) / r.height)));
      mover();
    });
    banner.addEventListener("pointerleave", () => { mx = 0; my = 0; mover(); });
  }
  function mover() {
    if (!visual) return;
    const salida = banner ? limitar(-banner.getBoundingClientRect().top / banner.offsetHeight) : 0;
    visual.style.setProperty("--mx", mx.toFixed(3));
    visual.style.setProperty("--my", my.toFixed(3));
    visual.style.setProperty("--salida", salida.toFixed(3));
  }


  /* ===== 2. CÓMO COMPRAR: el isotipo se llena con el scroll ===== */
  const comprar = $(".comprar");
  const pasosC = comprar ? [...comprar.querySelectorAll(".pm")] : [];
  const reglas = comprar ? [...comprar.querySelectorAll(".comprar__reglas span")].reverse() : [];
  const llenar = (avance) => {
    if (!comprar) return;
    comprar.style.setProperty("--lleno", avance.toFixed(3));
    const activos = Math.max(1, Math.min(4, Math.floor(avance * 4 + 0.15)));
    pasosC.forEach((p, i) => { p.classList.toggle("activo", i < activos); p.classList.toggle("actual", i === activos - 1); });
    reglas.forEach((r, i) => r.classList.toggle("on", i < activos));
  };
  if (sinMovimiento) llenar(1);

  const alScroll = () => {
    if (sinMovimiento) return;
    mover();
    if (comprar) {
      const recorrido = comprar.offsetHeight - window.innerHeight;
      llenar(limitar(-comprar.getBoundingClientRect().top / Math.max(recorrido * 0.9, 1)));
    }
  };
  let pendiente = false;
  window.addEventListener("scroll", () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => { pendiente = false; alScroll(); });
  }, { passive: true });
  alScroll();


  /* ===== 4. TARJETA DE PRODUCTO PARA LAS FILAS ===== */
  const tarjeta = (p, etiqueta) => {
    const marca = p.marcas?.[0] || p.marca || "";
    return `<li class="fila__item">
      <article class="prod">
        <button type="button" class="prod__foto" data-ver="${escapar(p.sku)}" aria-label="Ver ${escapar(p.nombre)}">
          ${BVUI.visual(p)}
          ${BVUI.esUnico(p) ? BVUI.sello(p) : etiqueta ? `<span class="prod__etiqueta">${escapar(etiqueta)}</span>` : ""}
          ${BVUI.foco(p)}
        </button>
        <div class="prod__info">
          ${marca ? `<p class="prod__marca">${escapar(marca)}</p>` : ""}
          <h3 class="prod__nombre">${escapar(p.nombre)}</h3>
          <p class="prod__formato">${escapar(p.formato)}</p>
          <div class="prod__pie">
            <span class="prod__precio">${BVUI.precioTexto(p)}</span>
            <button type="button" class="prod__agregar" data-ver="${escapar(p.sku)}" aria-label="Ver y agregar ${escapar(p.nombre)}">+</button>
          </div>
        </div>
      </article>
    </li>`;
  };

  // Flechas de las filas
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-fila]");
    if (!b) return;
    const fila = document.getElementById(b.dataset.fila);
    if (fila) fila.scrollBy({ left: Number(b.dataset.dir) * fila.clientWidth * 0.85, behavior: sinMovimiento ? "auto" : "smooth" });
  });



  /* Cinta de marcas: se duplica la lista para que el desplazamiento sea continuo */
  const pista = document.querySelector(".firma__pista");
  if (pista && !pista.dataset.duplicada) {
    [...pista.children].forEach((a) => { const c = a.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.tabIndex = -1; pista.appendChild(c); });
    pista.dataset.duplicada = "1";
  }

  BV.cargarDatos().then(({ todos, porSku, productos }) => {

    /* ===== 3. CINTA DE MARCAS ===== */
    const pista = $("#marcas-pista");
    if (pista) {
      const conteo = {};
      productos.forEach((p) => { if (p.marca && p.marca !== "BuenaVibra") conteo[p.marca] = (conteo[p.marca] || 0) + 1; });
      const marcas = Object.keys(conteo).sort((a, b) => conteo[b] - conteo[a]);
      const lista = (oculta) => `<ul class="marcas__lista"${oculta ? ' aria-hidden="true"' : ""}>${marcas
        .map((m) => `<li><a href="catalogo.html?marca=${encodeURIComponent(m)}"${oculta ? ' tabindex="-1"' : ""}>${escapar(m)}</a></li>`).join("")}</ul>`;
      pista.innerHTML = lista(false) + lista(true);
      pista.style.setProperty("--duracion", `${Math.max(20, marcas.length * 4)}s`);
    }

    /* ===== 4. LANZAMIENTOS Y ÚLTIMA UNIDAD ===== */
    const nuevos = (BV.LANZAMIENTOS || []).map((s) => porSku[s]).filter((p) => p && p.stock > 0);
    const filaNuevos = $("#lanzamientos-lista");
    if (filaNuevos) {
      filaNuevos.innerHTML = nuevos.map((p) => tarjeta(p, "Nuevo")).join("");
      if (!nuevos.length) $("#lanzamientos").hidden = true;
    }

    /* Para tus viajes (lista VIAJE en datos.js): etiquetas de equipaje */
    const filaViaje = $("#viaje-lista");
    if (filaViaje) {
      const todosPorSku = Object.fromEntries(todos.map((p) => [p.sku, p]));
      const items = (BV.VIAJE || []).map((v) => ({ v, p: todosPorSku[v.sku] || porSku[v.sku] })).filter((x) => x.p && !x.p.agotado && (x.p.esSet || x.p.stock > 0 || x.p.variantes));
      filaViaje.innerHTML = items.map(({ v, p }) => `
        <li class="etiqueta-viaje">
          <span class="etiqueta-viaje__cuerda" aria-hidden="true"></span><span class="etiqueta-viaje__ojal" aria-hidden="true"></span>
          <button type="button" class="etiqueta-viaje__foto" data-ver="${escapar(p.sku)}" aria-label="Ver ${escapar(p.nombre)}">${BVUI.visual(p)}<span class="etiqueta-viaje__sello" aria-hidden="true">${v.sello || "Apto<br>cabina"}</span></button>
          <div class="etiqueta-viaje__info">
            <p class="etiqueta-viaje__marca">${escapar(p.marca || (p.marcas || [])[0] || "")}</p>
            <button type="button" class="etiqueta-viaje__nombre" data-ver="${escapar(p.sku)}">${escapar(p.nombre)}</button>
            <div class="etiqueta-viaje__pie"><span class="etiqueta-viaje__precio">${BVUI.precioTexto(p)}</span>
              <button type="button" class="etiqueta-viaje__mas" data-ver="${escapar(p.sku)}" aria-label="Ver ${escapar(p.nombre)}">+</button></div>
          </div>
        </li>`).join("");
      if (!items.length) $("#viaje").hidden = true;
    }

    /* Piezas únicas (lista UNICOS en datos.js) */
    const unicos = (BV.UNICOS || []).map((s) => porSku[s]).filter((p) => p && p.stock > 0);
    const filaUnicos = $("#unicos-lista");
    if (filaUnicos) {
      filaUnicos.innerHTML = unicos.map((p) => tarjeta(p, "")).join("");
      if (!unicos.length) $("#piezas-unicas").hidden = true;
    }

    /* ===== 5. PACKS: con íconos o fotos de lo que trae cada uno ===== */
    // Tipo de producto según su formato (sirve para el ícono y la etiqueta)
    const tipoDe = (p) => {
      const f = (p.formato || "").toLowerCase();
      const full = f.includes("full size");
      if (f.includes("body wash") || f.includes("shower gel")) return { t: "gel", full, n: "Body wash" };
      if (f.includes("lotion")) return { t: "locion", full, n: "Loción" };
      if (f.includes("cream") || f.includes("crema")) return { t: full ? "pote" : "tubo", full, n: "Crema" };
      return { t: full ? "splash-full" : "splash-mini", full, n: "Splash" };
    };
    // Íconos de línea: el full size es más alto que el travel size
    const ICONOS = {
      "splash-full": '<path d="M13 4h6v4h-6z M11.5 8h9v3h-9z M10 11h12a2 2 0 0 1 2 2v29a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V13a2 2 0 0 1 2-2z M11.5 21h9v11h-9z"/>',
      "splash-mini": '<path d="M13 16h6v3h-6z M11.5 19h9v3h-9z M10 22h12a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V24a2 2 0 0 1 2-2z M11.5 29h9v7h-9z"/>',
      "gel": '<path d="M11 15h10v5H11z M10 20h12a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V23a3 3 0 0 1 3-3z M13 32a1.5 1.5 0 1 0 .1 0 M18 29a2 2 0 1 0 .1 0 M17 36a1.2 1.2 0 1 0 .1 0"/>',
      "locion": '<path d="M11 15h10v5H11z M10 20h12a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V23a3 3 0 0 1 3-3z M16 28c2 2.6 3 4.2 3 5.6a3 3 0 0 1-6 0c0-1.4 1-3 3-5.6z"/>',
      "tubo": '<path d="M8 17h16l-2.5 21h-11z M10.5 38h11v6h-11z M11 22h10"/>',
      "pote": '<path d="M7 22h18v4H7z M8 26h16v15a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z M12 33h8"/>',
    };
    const icono = (k) => `<svg class="pack__ico-svg" viewBox="0 0 32 46" aria-hidden="true">${ICONOS[k]}</svg>`;
    const pieza = (p, estilo) => {
      const tp = tipoDe(p);
      const tam = tp.full ? "Full" : "Travel";
      const visual = estilo === "fotos"
        ? `<span class="pack__foto${tp.full ? " pack__foto--full" : ""}"><img src="img/recortes/${escapar(p.sku)}.webp" alt="" loading="lazy" onerror="this.parentElement.outerHTML='${icono(tp.t).replace(/"/g, "&quot;")}'"></span>`
        : icono(tp.t);
      return `<span class="pack__pieza${tp.full ? " pack__pieza--full" : ""}">${visual}<span class="pack__etq">${tp.n}<small>${tam}</small></span></span>`;
    };
    const mas = '<span class="pack__mas" aria-hidden="true">+</span>';
    const combo = (p, estilo) => {
      if (p.esSet) {
        const mini = { formato: "Splash · Travel size", sku: "SPL-004" }, mini2 = { formato: "Body Cream · Travel size", sku: "BC-003" }, full = { formato: "Splash · Full size", sku: "BV-BBW-ITS" };
        return `<span class="pack__grupo">${pieza(mini, estilo)}${mas}${pieza(mini2, estilo)}</span><span class="pack__o">o</span><span class="pack__grupo">${pieza(full, estilo)}${mas}${pieza(mini, estilo)}</span>`;
      }
      const partes = p.variantes?.[0]?.componentes || p.componentes || [];
      return `<span class="pack__grupo">${partes.map((x) => pieza(x, estilo)).join(mas)}</span>`;
    };
    const CARRO = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 6h4l3 14h13l3-10H9.5 M13 26a1.6 1.6 0 1 0 .1 0 M23 26a1.6 1.6 0 1 0 .1 0"/></svg>';
    const LISTO = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 16.5l5 5 11-11"/></svg>';
    // Botón de compra: si el pack tiene varias opciones (o es "Arma tu set") abre la ficha para elegir
    const accion = (p, tipoBoton) => {
      const elegir = p.esSet || (p.variantes && p.variantes.length > 1);
      const attr = elegir ? `data-ver="${escapar(p.sku)}"` : `data-agregar="${escapar(p.sku)}" data-compra-rapida`;
      const texto = elegir ? "Elegir" : "Agregar";
      const nombre = escapar(p.nombre.replace(/^Pack /, ""));
      return tipoBoton === "pildora"
        ? `<button type="button" class="pack__comprar pack__comprar--pildora" ${attr} aria-label="${texto} ${nombre}"><span class="pack__comprar-ico">${CARRO}</span><span class="pack__comprar-txt">${texto}</span><span class="pack__comprar-ok">${LISTO}</span></button>`
        : `<button type="button" class="pack__comprar pack__comprar--icono" ${attr} aria-label="${texto} ${nombre} al carrito"><span class="pack__comprar-ico">${CARRO}</span><span class="pack__comprar-mas" aria-hidden="true">${elegir ? "…" : "+"}</span><span class="pack__comprar-ok">${LISTO}</span></button>`;
    };
    $$("[data-packs]").forEach((listaPacks) => {
      const estilo = listaPacks.dataset.packs || "iconos";
      const tipoBoton = listaPacks.dataset.boton || "icono";
      const packs = todos.filter((p) => p.esSet || p.esPack);
      listaPacks.innerHTML = packs.map((p, i) => `
        <li class="pack pack--compra revelar" style="--retraso:${i * 0.07}s">
          <button type="button" class="pack__boton" data-ver="${escapar(p.sku)}">
            <span class="pack__texto">
              <span class="pack__nombre">${escapar(p.nombre.replace(/^Pack /, ""))}</span>
              <span class="pack__formato">${escapar(p.formato)}</span>
              <span class="pack__combo pack__combo--${estilo}">${combo(p, estilo)}</span>
            </span>
          </button>
          <div class="pack__lado">
            <span class="pack__precio">${BVUI.precioTexto(p)}</span>
            ${accion(p, tipoBoton)}
          </div>
        </li>`).join("") || `<li class="pack"><p>Pronto vuelven los packs.</p></li>`;
      // Confirmación visual al agregar directo
      listaPacks.addEventListener("click", (e) => {
        const b = e.target.closest("[data-compra-rapida]");
        if (!b) return;
        b.classList.add("agregado");
        clearTimeout(b._t);
        b._t = setTimeout(() => b.classList.remove("agregado"), 1600);
      });
      BVUI.observarRevelar(listaPacks);
    });
  });
})();
