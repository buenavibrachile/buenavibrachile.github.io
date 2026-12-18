/* =========================================================
   BUENAVIBRA · inicio.js (solo home)
   Índice: 1 Hero juguetón · 2 Línea de "Cómo comprar" · 3 Conteos y packs
           4 Compra por presupuesto
   ========================================================= */

(() => {
  const { precioCLP, escapar, CATEGORIAS } = window.BV;
  const $ = (s) => document.querySelector(s);
  const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const limitar = (n) => Math.min(1, Math.max(0, n));


  /* ===== 1. HERO JUGUETÓN ===== */
  // El isotipo sigue suave al mouse y gira un poco al bajar
  const hero = $(".hero");
  const visual = $(".hero__visual");
  let mx = 0, my = 0;
  if (hero && visual && !sinMovimiento) {
    hero.addEventListener("pointermove", (e) => {
      const r = visual.getBoundingClientRect();
      mx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 2;
      my = ((e.clientY - (r.top + r.height / 2)) / r.height) * 2;
      mover();
    });
    hero.addEventListener("pointerleave", () => { mx = 0; my = 0; mover(); });
  }
  function mover() {
    if (!visual) return;
    const salida = hero ? limitar(-hero.getBoundingClientRect().top / hero.offsetHeight) : 0;
    visual.style.setProperty("--mx", mx.toFixed(3));
    visual.style.setProperty("--my", my.toFixed(3));
    visual.style.setProperty("--salida", salida.toFixed(3));
  }


  /* ===== 2. LÍNEA DE "CÓMO COMPRAR" ===== */
  const pasos = $(".pasos");
  const items = pasos ? [...pasos.querySelectorAll(".paso")] : [];
  const linea = pasos?.querySelector(".pasos__linea path");
  let largo = 0;
  if (linea) {
    largo = linea.getTotalLength();
    linea.style.strokeDasharray = largo;
    linea.style.strokeDashoffset = sinMovimiento ? 0 : largo;
  }
  if (sinMovimiento) items.forEach((p) => p.classList.add("activo"));

  const alScroll = () => {
    if (sinMovimiento) return;
    mover();
    if (pasos) {
      const caja = pasos.getBoundingClientRect();
      const alto = window.innerHeight;
      const avance = limitar((alto - caja.top) / (alto * 0.55 + caja.height * 0.5));
      if (linea) linea.style.strokeDashoffset = largo * (1 - avance);
      items.forEach((p, i) => p.classList.toggle("activo", avance > 0.25 + i * 0.25));
    }
  };
  let pendiente = false;
  window.addEventListener("scroll", () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => { pendiente = false; alScroll(); });
  }, { passive: true });
  alScroll();


  /* ===== 3. CONTEOS Y PACKS (desde los datos) ===== */
  BV.cargarDatos().then(({ todos, productos }) => {
    document.querySelectorAll("[data-contar]").forEach((el) => {
      const n = todos.filter((p) => p.categoria === el.dataset.contar).length;
      el.textContent = `${n} ${n === 1 ? "producto" : "productos"}`;
    });

    const lista = $("#packs-lista");
    if (lista) {
      const packs = todos.filter((p) => p.esSet || p.esPack);
      lista.innerHTML = packs.map((p, i) => `
        <li class="pack revelar" style="--retraso:${i * 0.07}s">
          <button type="button" class="pack__boton" data-ver="${escapar(p.sku)}">
            <span class="pack__texto">
              <span class="pack__nombre">${escapar(p.nombre.replace(/^Pack /, ""))}</span>
              <span class="pack__formato">${escapar(p.formato)}</span>
            </span>
            <span class="pack__precio">${BVUI.precioTexto(p)}</span>
          </button>
        </li>`).join("") || `<li class="pack"><p>Pronto vuelven los packs.</p></li>`;
      BVUI.observarRevelar(lista);
    }

    iniciarPresupuesto(productos);
  });


  /* ===== 4. COMPRA POR PRESUPUESTO ===== */
  // Busca dos combinaciones de 1 a 3 productos que lleguen lo más cerca posible del monto, sin pasarse
  // Usa productos reales (incluye los full size que en el catálogo van agrupados) y el precio combo
  const buscarCombinaciones = (productos, monto) => {
    const candidatos = productos
      .filter((p) => p.precio <= monto)
      .sort((a, b) => b.precio - a.precio);

    const choca = (a, b) => a.sku === b.sku || (a.nombre === b.nombre && a.marca === b.marca && a.formato === b.formato);

    const combos = [];
    const n = candidatos.length;
    for (let i = 0; i < n; i++) {
      const a = candidatos[i];
      combos.push([a]);
      for (let j = i + 1; j < n; j++) {
        const b = candidatos[j];
        if (choca(a, b) || BV.precioCombo([a, b]).total > monto) continue;
        combos.push([a, b]);
        for (let k = j + 1; k < n; k++) {
          const c = candidatos[k];
          if (choca(a, c) || choca(b, c) || BV.precioCombo([a, b, c]).total > monto) continue;
          combos.push([a, b, c]);
        }
      }
    }

    const puntaje = (combo, total, ahorro) => {
      const categorias = new Set(combo.map((p) => p.categoria)).size;
      return total / monto + categorias * 0.04 + (ahorro ? 0.03 : 0) + (combo.length > 1 ? 0.02 : 0);
    };

    const ordenados = combos
      .map((c) => { const r = BV.precioCombo(c); return { items: c, total: r.total, ahorro: r.ahorro, puntaje: puntaje(c, r.total, r.ahorro) }; })
      .filter((c) => c.total >= monto * 0.55)
      .sort((x, y) => y.puntaje - x.puntaje);

    const primera = ordenados[0];
    if (!primera) return [];
    const usados = new Set(primera.items.map((p) => p.sku));
    const segunda = ordenados.find((c) => c.items.every((p) => !usados.has(p.sku)))
      || ordenados.find((c) => c.items.filter((p) => usados.has(p.sku)).length < c.items.length);
    return [primera, segunda].filter(Boolean);
  };

  function iniciarPresupuesto(productos) {
    const zona = $("#combinaciones");
    const rango = $("#monto");
    const salida = $("#monto-texto");
    if (!zona || !rango) return;

    const dibujar = () => {
      const monto = Number(rango.value);
      salida.textContent = precioCLP(monto);
      document.querySelectorAll("[data-monto]").forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.monto) === monto));
      const opciones = buscarCombinaciones(productos, monto);
      zona.innerHTML = opciones.length
        ? opciones.map((op, i) => `
          <article class="combo">
            <header class="combo__cabecera">
              <h3>Opción ${i === 0 ? "A" : "B"}</h3>
              <p class="combo__total">${precioCLP(op.total)}</p>
            </header>
            <ul class="combo__lista">
              ${op.items.map((p) => `
                <li>
                  <button type="button" class="combo__item" data-ver="${escapar(p.sku)}">
                    <span class="combo__foto">${BVUI.visual(p)}</span>
                    <span class="combo__texto">
                      <span class="combo__nombre">${escapar(p.nombre)}</span>
                      <span class="combo__detalle">${escapar(p.marca ? p.marca + " · " : "")}${escapar(p.formato.split(" · ")[0])}</span>
                    </span>
                    <span class="combo__precio">${precioCLP(p.precio)}</span>
                  </button>
                </li>`).join("")}
            </ul>
            ${op.ahorro ? `<p class="combo__ahorro">Incluye precio combo: ahorras ${precioCLP(op.ahorro)}</p>` : ""}
            <p class="combo__resto">${op.total < monto ? `Te quedan ${precioCLP(monto - op.total)} de margen` : "Justo en tu presupuesto"}</p>
            <button type="button" class="btn btn--linea btn--ancho" data-agregar-combo="${op.items.map((p) => p.sku).join(",")}">Agregar esta opción</button>
          </article>`).join("")
        : `<p class="combo__vacio">Con ese monto no encontramos combinaciones. Prueba con uno mayor o escríbenos y lo vemos juntos.</p>`;
    };

    rango.addEventListener("input", dibujar);
    document.querySelectorAll("[data-monto]").forEach((b) =>
      b.addEventListener("click", () => { rango.value = b.dataset.monto; dibujar(); }));
    zona.addEventListener("click", (e) => {
      const b = e.target.closest("[data-agregar-combo]");
      if (!b) return;
      b.dataset.agregarCombo.split(",").forEach((sku) => BVUI.agregar(sku, 1, { silencioso: true }));
      BVUI.abrirCarrito();
    });
    dibujar();
  }
})();
