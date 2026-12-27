/* =========================================================
   BUENAVIBRA · presupuesto.js
   Compra por presupuesto: la clienta elige un monto y la web arma dos opciones
   con el inventario real. Lo usan el home (sección #presupuesto) y la landing presupuesto.html.
   Se activa solo si la página tiene #combinaciones y #monto.
   ========================================================= */

(() => {
  const { precioCLP, escapar } = window.BV;
  const $ = (s) => document.querySelector(s);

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

    // La landing acepta un monto en el link: presupuesto.html?monto=30000
    const inicial = Number(new URLSearchParams(location.search).get("monto"));
    if (inicial >= Number(rango.min) && inicial <= Number(rango.max)) rango.value = inicial;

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

  BV.cargarDatos().then(({ productos }) => iniciarPresupuesto(productos));
})();
