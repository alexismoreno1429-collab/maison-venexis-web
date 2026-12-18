document.addEventListener("DOMContentLoaded", async function () {
    const db = window.supabaseClient;

    const parametros = new URLSearchParams(window.location.search);
    const id = parametros.get("id");

    const nombreElemento = document.getElementById("nombre-perfume");
    const descripcionElemento = document.getElementById("descripcion-perfume");
    const botonAgregar = document.getElementById("agregar-detalle");

    try {
        // Consultar los productos directamente en Supabase
        const { data, error } = await db
            .from("productos")
            .select("*");

        if (error) throw error;

        const productos = data.map(p => ({
            ...p,
            familiaOlfativa: p.familia_olfativa,
            maticesOlfativos: p.matices_olfativos
        }));

        const perfume = productos.find(p => String(p.id) === String(id));

        if (!perfume) {
            nombreElemento.textContent = "Perfume no encontrado";
            descripcionElemento.textContent =
                "No encontramos esta fragancia. Regresa al catálogo para explorar nuestros productos.";
            botonAgregar.disabled = true;
            return;
        }

        // Información principal
        document.title = perfume.nombre + " | Maison Venexis";

        document.getElementById("ruta-nombre").textContent = perfume.nombre;
        document.getElementById("marca-perfume").textContent =
            perfume.marca || "Maison Venexis";
        nombreElemento.textContent = perfume.nombre;

        descripcionElemento.textContent =
            perfume.descripcion ||
            "Descubre esta fragancia exclusiva de Maison Venexis.";

        document.getElementById("tipo-perfume").textContent =
            perfume.tipo || "Equivalente";

        document.getElementById("etiqueta-producto").textContent =
            perfume.tipo || "Fragancia";

        document.getElementById("subtitulo-perfume").textContent =
            perfume.categoria || "Fragancia exclusiva";

        document.getElementById("familia-perfume").textContent =
            perfume.familiaOlfativa || "Por descubrir";

        document.getElementById("matices-perfume").textContent =
            (perfume.maticesOlfativos || "")
                .replace(/\s*[\r\n]+\s*/g, ", ")
                .replace(/,\s*,/g, ", ")
                .trim();

        // Fotografía
        const imagen = document.getElementById("imagen-perfume");

        if (perfume.imagen) {
            imagen.src = perfume.imagen;
            imagen.alt = perfume.nombre;
        } else {
            imagen.alt = "Fotografía no disponible";
        }

        // Presentaciones
        const presentaciones = Array.isArray(perfume.presentaciones)
            ? perfume.presentaciones
            : [{
                tamano: perfume.tamano || "30 ml",
                precio: Number(perfume.precio) || 0,
                estado: "Disponible"
            }];

        const opciones = document.getElementById("opciones-presentacion");

        const rendimiento = document.createElement("div");
        rendimiento.className = "rendimiento-decant";
        rendimiento.style.display = "none";
        opciones.insertAdjacentElement("afterend", rendimiento);

        const precioElemento = document.getElementById("precio-perfume");
        const totalElemento = document.getElementById("total-perfume");
        const cantidadElemento = document.getElementById("cantidad");

        const tarjeta = document.querySelector(".detalle-perfume");
        tarjeta.classList.add("producto");
        tarjeta.dataset.id = perfume.id;
        tarjeta.dataset.nombre = perfume.nombre;

        botonAgregar.classList.add("btn-agregar");

        let presentacionSeleccionada = null;
        let cantidad = 1;

        function actualizarPrecio() {
            if (!presentacionSeleccionada) return;

            const precio = Number(presentacionSeleccionada.precio);

            // Rendimiento de decants
            if (perfume.tipo === "Decant") {
                const rendimientos = {
                    "3ml": "50-60 atomizaciones",
                    "5ml": "70-80 atomizaciones",
                    "10ml": "140-150 atomizaciones"
                };

                const tamano = presentacionSeleccionada.tamano
                    .toString()
                    .trim()
                    .toLowerCase()
                    .replace(/\s/g, "");

                const atomizaciones = rendimientos[tamano];

                if (atomizaciones) {
                    rendimiento.innerHTML = `
                        <span>Rendimiento</span>
                        <strong>${atomizaciones}</strong>
                    `;
                    rendimiento.style.display = "block";
                } else {
                    rendimiento.style.display = "none";
                }
            } else {
                rendimiento.style.display = "none";
            }

            precioElemento.textContent = "S/ " + precio.toFixed(2);

            totalElemento.textContent =
                "S/ " + (precio * cantidad).toFixed(2);

            tarjeta.dataset.precio = precio;
            tarjeta.dataset.tamano = presentacionSeleccionada.tamano;
            tarjeta.dataset.cantidad = cantidad;
        }

        // Crear botones de presentaciones
        opciones.innerHTML = "";

        presentaciones.forEach(presentacion => {
            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = "presentacion-detalle";

            const nombreTamano = document.createElement("strong");
            nombreTamano.textContent = presentacion.tamano;

            const precioTamano = document.createElement("span");
            precioTamano.textContent =
                "S/ " + Number(presentacion.precio).toFixed(2);

            boton.append(nombreTamano, precioTamano);

            const agotado =
                String(presentacion.estado).trim().toLowerCase() === "agotado";

            if (agotado) {
                boton.disabled = true;
                boton.classList.add("agotado");
                precioTamano.textContent = "Agotado";
            } else {
                boton.addEventListener("click", function () {
                    opciones.querySelectorAll(".presentacion-detalle")
                        .forEach(opcion =>
                            opcion.classList.remove("activo")
                        );

                    boton.classList.add("activo");

                    presentacionSeleccionada = presentacion;
                    botonAgregar.disabled = false;

                    actualizarPrecio();
                });
            }

            opciones.appendChild(boton);
        });

        // Seleccionar primera presentación disponible
        const primeraDisponible = presentaciones.find(p =>
            String(p.estado).trim().toLowerCase() === "disponible"
        );

        if (primeraDisponible) {
            const indice = presentaciones.indexOf(primeraDisponible);
            opciones.children[indice].click();
        } else {
            precioElemento.textContent = "Agotado";
            totalElemento.textContent = "S/ 0.00";
            botonAgregar.disabled = true;
        }

        // Control de cantidad
        document.getElementById("cantidad-mas")
            .addEventListener("click", function () {
                cantidad++;
                cantidadElemento.textContent = cantidad;
                actualizarPrecio();
            });

        document.getElementById("cantidad-menos")
            .addEventListener("click", function () {
                if (cantidad > 1) {
                    cantidad--;
                    cantidadElemento.textContent = cantidad;
                    actualizarPrecio();
                }
            });

        // Consultar por WhatsApp
        document.getElementById("consultar-whatsapp")
            .addEventListener("click", function (evento) {
                evento.preventDefault();

                const numero = "51974374060";

                const tamano = presentacionSeleccionada
                    ? presentacionSeleccionada.tamano
                    : "";

                const mensaje =
                    "Hola, quisiera consultar por " +
                    perfume.nombre +
                    (tamano ? " (" + tamano + ")" : "") +
                    ". ¿Me pueden brindar más información?";

                window.open(
                    "https://wa.me/" + numero + "?text=" +
                    encodeURIComponent(mensaje),
                    "_blank"
                );
            });

        // Productos relacionados
        const contenedorRelacionados =
            document.getElementById("productos-relacionados");

        const relacionados = productos
            .filter(p => String(p.id) !== String(perfume.id))
            .slice(0, 4);

        contenedorRelacionados.innerHTML = "";

        if (relacionados.length === 0) {
            contenedorRelacionados.textContent =
                "Próximamente encontrarás más fragancias.";
        }

        relacionados.forEach(productoRelacionado => {
            const tarjetaRelacionado = document.createElement("article");
            tarjetaRelacionado.className = "relacionado-card";

            const enlace = document.createElement("a");

            enlace.href = "perfume.html?id=" +
                encodeURIComponent(productoRelacionado.id);

            const imagenRelacionado = document.createElement("img");

            if (productoRelacionado.imagen) {
                imagenRelacionado.src = productoRelacionado.imagen;
            }

            imagenRelacionado.alt =
                productoRelacionado.nombre || "Perfume";

            imagenRelacionado.loading = "lazy";

            const nombre = document.createElement("h3");
            nombre.textContent = productoRelacionado.nombre || "Perfume";

            const marca = document.createElement("p");
            marca.textContent =
                productoRelacionado.marca || "Maison Venexis";

            const presentacionesRelacionadas =
                productoRelacionado.presentaciones || [];

            const disponible = presentacionesRelacionadas.find(p =>
                String(p.estado).trim().toLowerCase() === "disponible"
            );

            const precio = document.createElement("strong");

            if (disponible) {
                precio.textContent =
                    "S/ " + Number(disponible.precio).toFixed(2);
            } else {
                precio.textContent = "Agotado";
            }

            enlace.append(
                imagenRelacionado,
                marca,
                nombre,
                precio
            );

            tarjetaRelacionado.appendChild(enlace);
            contenedorRelacionados.appendChild(tarjetaRelacionado);
        });

    } catch (error) {
        console.error("Error al cargar el perfume desde Supabase:", error);

        nombreElemento.textContent = "Error al cargar el perfume";
        descripcionElemento.textContent =
            "No pudimos cargar la información. Intenta actualizar la página.";

        botonAgregar.disabled = true;
    }
});