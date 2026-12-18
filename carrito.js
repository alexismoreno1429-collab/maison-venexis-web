(function () {
  // Cambia este número por el tuyo (51 + 9 dígitos)
  const NUMERO_WHATSAPP = '51974374060';
  const btnCarrito = document.getElementById('btn-carrito');
  const panel = document.getElementById('panel-carrito');
  const fondo = document.getElementById('fondo-carrito');
  const itemsCarrito = document.getElementById('items-carrito');
  const totalCarrito = document.getElementById('total-carrito');
  const contadorCarrito = document.getElementById('contador-carrito');
  const btnPedido = document.getElementById('btn-pedido');
  const btnVaciar = document.getElementById('btn-vaciar');
  let carrito = [];
  try {
    carrito = JSON.parse(localStorage.getItem('carrito-venexis')) || [];
  } catch (e) {
    carrito = [];
  }
  function guardar() {
    try {
      localStorage.setItem('carrito-venexis', JSON.stringify(carrito));
    } catch (e) {}
  }
  function dinero(n) {
    return 'S/ ' + n.toFixed(2);
  }
  // Comprobar si un perfume y su presentación están disponibles

// Comprobar si un perfume y su presentación están disponibles en Supabase
async function productoDisponible(id, tamano) {
    try {
        const { data: producto, error } = await window.supabaseClient
            .from("productos")
            .select("id, presentaciones, tamano")
            .eq("id", id)
            .maybeSingle();

        if (error) {
            console.error("Error al consultar disponibilidad:", error);
            return false;
        }

        if (!producto) return false;

        const presentaciones = Array.isArray(producto.presentaciones)
            ? producto.presentaciones
            : [{
                tamano: producto.tamano || "30 ml",
                estado: "Disponible"
            }];

        const presentacion = presentaciones.find(
            p => p.tamano === tamano
        );

        return presentacion?.estado === "Disponible";

    } catch (error) {
        console.error("Error al comprobar disponibilidad:", error);
        return false;
    }
}
  function dibujar() {
    itemsCarrito.innerHTML = '';
    if (carrito.length === 0) {
      itemsCarrito.innerHTML = `
        <div class="carrito-vacio">
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6">
            <path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>
          </svg>
          <h3>Tu selección está vacía</h3>
          <p>Explora la colección y añade tu primera fragancia.</p>
          <button class="btn-ver-catalogo">Ver catálogo</button>
        </div>
      `;
    }

    carrito.forEach((p, i) => {
      const fila = document.createElement('div');
      fila.className = 'carrito-item';
      fila.innerHTML = `
        <div class="item-info">
          <strong></strong>
          <span>${dinero(p.precio)} c/u</span>
        </div>
        <div class="item-cantidad">
          <button data-accion="menos" data-i="${i}" aria-label="Quitar uno">−</button>
          <span>${p.cantidad}</span>
          <button data-accion="mas" data-i="${i}" aria-label="Agregar uno">+</button>
        </div>
        <button class="item-quitar" data-accion="quitar" data-i="${i}" aria-label="Eliminar">✕</button>
      `;
fila.querySelector('strong').textContent =
    p.tamano ? `${p.nombre} (${p.tamano})` : p.nombre;
      itemsCarrito.appendChild(fila);
    });

    const total = carrito.reduce((s, p) => s + p.precio * p.cantidad, 0);
    const cantidad = carrito.reduce((s, p) => s + p.cantidad, 0);

    totalCarrito.textContent = dinero(total);
    contadorCarrito.textContent = cantidad;
    contadorCarrito.style.display = cantidad > 0 ? 'flex' : 'none';
    btnPedido.disabled = carrito.length === 0;
    btnVaciar.style.display = carrito.length === 0 ? 'none' : 'block';
    guardar();
  }

  function abrirCarrito() {
    panel.classList.add('abierto');
    fondo.classList.add('abierto');
  }

  function cerrarCarrito() {
    panel.classList.remove('abierto');
    fondo.classList.remove('abierto');
  }
// Agregar desde cualquier página (los botones "Agregar")
document.addEventListener('click', e => {
    const boton = e.target.closest('.btn-agregar');
    if (!boton) return;
    // Evitar agregar productos agotados
    if (boton.disabled) return;
    const producto = boton.closest('.producto');
    const nombre = producto.dataset.nombre;
    const precio = parseFloat(producto.dataset.precio);
    const tamano = producto.dataset.tamano || "";
    const id = producto.dataset.id;
    if (!nombre || !Number.isFinite(precio) || precio <= 0) {
        alert("No se pudo agregar este producto. Revisa su presentación y precio.");
        return;
    }
// Verificar disponibilidad actual del producto en Supabase
if (!id) {
    alert('No se pudo identificar este producto.');
    return;
}

productoDisponible(id, tamano).then(disponible => {
    if (!disponible) {
        alert('Lo sentimos, esta presentación está agotada o ya no está disponible.');
        boton.disabled = true;
        boton.textContent = 'Agotado';
        return;
    }

    // Obtener la cantidad elegida
    const cantidadElegida = Math.max(
        1,
        parseInt(producto.dataset.cantidad || "1", 10)
    );

    const existente = carrito.find(p =>
        p.nombre === nombre &&
        (p.tamano || "") === tamano
    );
    if (existente) {
        existente.cantidad += cantidadElegida;
        existente.precio = precio;
        existente.id = id;
    } else {
        carrito.push({
            id,
            nombre,
            precio,
            tamano,
            cantidad: cantidadElegida
        });
    }
    dibujar();
    abrirCarrito();
});
    // Obtener la cantidad elegida
    const cantidadElegida = Math.max(
        1,
        parseInt(producto.dataset.cantidad || "1", 10)
    );
    // Buscar el mismo perfume con el mismo tamaño
const existente = carrito.find(p =>
    p.nombre === nombre &&
    (p.tamano || "") === tamano
);
if (existente) {
    existente.cantidad += cantidadElegida;
    existente.precio = precio;
    existente.id = id;
} else {
    carrito.push({
        id,
        nombre,
        precio,
        tamano,
        cantidad: cantidadElegida
    });
}
    dibujar();
    abrirCarrito();
});
  // Botones dentro del panel
  itemsCarrito.addEventListener('click', e => {
    if (e.target.closest('.btn-ver-catalogo')) {
      // En el catálogo solo cierra; en el inicio te lleva al catálogo
      if (document.getElementById('lista')) {
        cerrarCarrito();
      } else {
        window.location.href = 'catalogo.html';
      }
      return;
    }
    const boton = e.target.closest('button[data-accion]');
    if (!boton) return;
    const i = parseInt(boton.dataset.i);
    if (boton.dataset.accion === 'mas') carrito[i].cantidad++;
    if (boton.dataset.accion === 'menos') {
      carrito[i].cantidad--;
      if (carrito[i].cantidad <= 0) carrito.splice(i, 1);
    }
    if (boton.dataset.accion === 'quitar') carrito.splice(i, 1);
    dibujar();
  });
  btnVaciar.addEventListener('click', () => {
    carrito = [];
    dibujar();
  });
// Revisar y continuar → pedido por WhatsApp
btnPedido.addEventListener('click', async () => {
    if (carrito.length === 0) return;
    // Comprobar nuevamente la disponibilidad de todos los productos
    for (const p of carrito) {
        const disponible = await productoDisponible(p.id, p.tamano || "");
        if (!disponible) {
            alert(
                `Lo sentimos, ${p.nombre} (${p.tamano}) ya no está disponible. Elimina este producto del carrito para continuar.`
            );
            return;
        }
    }
    let mensaje = 'Hola, quiero hacer este pedido:\n\n';
    carrito.forEach(p => {
        const nombreCompleto = p.tamano
            ? `${p.nombre} (${p.tamano})`
            : p.nombre;
        mensaje += `• ${p.cantidad} x ${nombreCompleto}\n`;
        mensaje += `  Precio unitario: ${dinero(p.precio)}\n`;
        mensaje += `  Subtotal: ${dinero(p.precio * p.cantidad)}\n\n`;
    });
    const total = carrito.reduce(
        (s, p) => s + p.precio * p.cantidad,
        0
    );
    mensaje += `Total estimado: ${dinero(total)}`;
    window.open(
        `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`,
        '_blank'
    );
});
  btnCarrito.addEventListener('click', abrirCarrito);
  document.getElementById('cerrar-carrito').addEventListener('click', cerrarCarrito);
  fondo.addEventListener('click', cerrarCarrito);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarCarrito(); });

  dibujar();
})();