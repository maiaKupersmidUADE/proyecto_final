
(function () {
  "use strict";

  var U = window.USDecide;
  var formulario = document.getElementById("formCalculo");
  var campoMonto = document.getElementById("monto");
  var errorMonto = document.getElementById("errorMonto");
  var contenedorCategorias = document.getElementById("categorias");
  var mensaje = document.getElementById("mensajeForm");
  var boton = document.getElementById("botonCalcular");
  var estadoExencion = document.getElementById("estadoExencion");

  var MONTO_MIN = 0.01;
  var MONTO_MAX = 100000;
  var intentoEnviar = false;
  var vistaPrevia = null;

  function crearCategorias() {
    U.datos.categorias.forEach(function (cat, i) {
      var radio = U.el("input", "btn-check");
      radio.type = "radio";
      radio.name = "categoria";
      radio.id = "cat-" + cat.id;
      radio.value = cat.id;
      radio.checked = i === 0;

      var etiqueta = U.el("label", "btn btn-usd-outline", cat.nombre);
      etiqueta.setAttribute("for", radio.id);

      contenedorCategorias.appendChild(radio);
      contenedorCategorias.appendChild(etiqueta);
    });
  }

  function categoriaElegida() {
    var elegida = formulario.querySelector('input[name="categoria"]:checked');
    return elegida ? elegida.value : null;
  }

  function validarMonto() {
    var texto = campoMonto.value.trim();

    if (texto === "") return "Ingresá el precio en dólares.";

    var valor = Number(texto);

    if (!isFinite(valor)) return "Ingresá solo números, por ejemplo 100 o 49,99.";
    if (valor < MONTO_MIN) return "El precio tiene que ser mayor a cero.";
    if (valor > MONTO_MAX) return "El máximo permitido es US$ 100.000.";

    return "";
  }

  function mostrarEstadoMonto() {
    var error = validarMonto();

    if (error) {
      errorMonto.textContent = error;
      campoMonto.classList.add("is-invalid");
      campoMonto.classList.remove("is-valid");
      campoMonto.setAttribute("aria-invalid", "true");
    } else {
      errorMonto.textContent = "";
      campoMonto.classList.remove("is-invalid");
      campoMonto.classList.add("is-valid");
      campoMonto.setAttribute("aria-invalid", "false");
    }

    return error === "";
  }

  function mostrarMensaje(tipo, texto) {
    mensaje.className = "aviso aviso-" + tipo + " mb-3";
    mensaje.textContent = texto;
    mensaje.hidden = false;
  }

  function crearVistaPrevia() {
    vistaPrevia = U.el("section", "usd-card mt-4");
    vistaPrevia.id = "vistaPrevia";
    vistaPrevia.setAttribute("aria-live", "polite");
    vistaPrevia.hidden = true;

    var titulo = U.el("h2", "h5 mb-3", "Estimación en vivo");
    var descripcion = U.el(
      "p",
      "small text-muted-usd mb-3",
      "Estos valores son estimativos y cambian según el importe y el tipo de compra."
    );

    var resultados = U.el("div", "d-grid gap-3");
    resultados.id = "resultadosPrevia";

    vistaPrevia.appendChild(titulo);
    vistaPrevia.appendChild(descripcion);
    vistaPrevia.appendChild(resultados);

    formulario.parentNode.insertBefore(vistaPrevia, formulario.nextSibling);
  }

  function actualizarVistaPrevia() {
    if (!mostrarEstadoMonto()) {
      vistaPrevia.hidden = true;
      return;
    }

    var usd = Math.round(Number(campoMonto.value) * 100) / 100;
    var categoria = categoriaElegida();

    if (!categoria) {
      vistaPrevia.hidden = true;
      return;
    }

    var preferencias = U.leerPreferencias();
    var resultados = U.calcularTodos(
      usd,
      categoria,
      preferencias.exencion
    );

    var contenedor = document.getElementById("resultadosPrevia");
    contenedor.replaceChildren();

    resultados.forEach(function (resultado, indice) {
      var tarjeta = U.el("div", "border rounded-3 p-3");

      var encabezado = U.el("div", "d-flex justify-content-between align-items-center gap-2 mb-2");
      var nombre = U.el("strong", "", resultado.medio.nombre);
      var total = U.el("strong", "text-success", U.formatearARS(resultado.total));

      encabezado.appendChild(nombre);
      encabezado.appendChild(total);

      var detalle = U.el(
        "p",
        "small text-muted-usd mb-0",
        "Base: " + U.formatearARS(resultado.lineas.base) +
        " · Recargos e impuestos: " +
        U.formatearARS(resultado.total - resultado.lineas.base)
      );

      tarjeta.appendChild(encabezado);
      tarjeta.appendChild(detalle);

      if (indice === 0) {
        var mejor = U.el("span", "badge text-bg-success mt-2", "Menor costo estimado");
        tarjeta.appendChild(mejor);
      }

      contenedor.appendChild(tarjeta);
    });

    vistaPrevia.hidden = false;
  }

  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    intentoEnviar = true;

    if (!mostrarEstadoMonto()) {
      mostrarMensaje("error", "Revisá el precio ingresado antes de continuar.");
      campoMonto.focus();
      return;
    }

    var usd = Math.round(Number(campoMonto.value) * 100) / 100;
    var guardado = U.guardarConsulta(usd, categoriaElegida());

    if (!guardado) {
      mostrarMensaje(
        "error",
        "No pudimos guardar tu consulta. Revisá que el navegador permita guardar datos del sitio."
      );
      return;
    }

    boton.disabled = true;
    mostrarMensaje(
      "ok",
      "Listo, calculando el costo final de " + U.formatearUSD(usd) + "…"
    );

    window.setTimeout(function () {
      window.location.href = "comparativa.html";
    }, 600);
  });

  campoMonto.addEventListener("input", function () {
    if (intentoEnviar) mostrarEstadoMonto();
    actualizarVistaPrevia();
  });

  campoMonto.addEventListener("blur", function () {
    if (campoMonto.value.trim() !== "") {
      intentoEnviar = true;
      mostrarEstadoMonto();
    }
  });

  contenedorCategorias.addEventListener("change", function () {
    actualizarVistaPrevia();
  });

  crearCategorias();
  crearVistaPrevia();

  var prefs = U.leerPreferencias();

  estadoExencion.textContent = prefs.exencion
    ? "Estás calculando CON exenciones impositivas."
    : "Estás calculando SIN exenciones impositivas.";
})();
