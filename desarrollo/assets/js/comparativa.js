
(function () {
  "use strict";

  var U = window.USDecide;
  var consulta = U.leerConsulta();
  var vacio = document.getElementById("vacio");
  var contenido = document.getElementById("contenidoComparativa");

  if (!consulta) {
    vacio.hidden = false;
    contenido.hidden = true;
    return;
  }

  var prefs = U.leerPreferencias();
  var categoria = U.buscarCategoria(consulta.categoria);
  var resultados = U.calcularTodos(
    consulta.usd,
    consulta.categoria,
    prefs.exencion
  );

  var mediosPreferidos = resultados.filter(esPreferido);
  var filtroActivo = false;

  function esPreferido(resultado) {
    var medio = resultado.medio;

    if (
      medio.id === "debito" &&
      prefs.tipoTarjeta.indexOf("Débito") !== -1
    ) return true;

    if (
      medio.id === "credito" &&
      prefs.tipoTarjeta.indexOf("Crédito") !== -1
    ) return true;

    if (medio.id === "billetera" && prefs.billetera) return true;

    return false;
  }

  function crearElemento(etiqueta, clase, texto) {
    return U.el(etiqueta, clase, texto);
  }

  function obtenerResultadosVisibles() {
    return filtroActivo && mediosPreferidos.length
      ? resultados.filter(esPreferido)
      : resultados;
  }

  document.getElementById("resumenCompra").textContent =
    U.formatearUSD(consulta.usd) + " en " + categoria.nombre;

  document.getElementById("resumenCotizacion").textContent =
    "Cotización usada: " + U.formatearARS(U.datos.cotizacion) +
    " por dólar. " +
    (prefs.exencion
      ? "Con exenciones impositivas."
      : "Sin exenciones impositivas.");

  var lista = document.getElementById("listaMedios");
  var seccionMedios = lista.parentNode;

  var controles = crearElemento("div", "d-flex flex-wrap gap-2 mb-3");
  var botonTodos = crearElemento("button", "btn btn-usd-outline btn-sm", "Ver todos");
  var botonPreferidos = crearElemento(
    "button",
    "btn btn-usd-outline btn-sm",
    "Ver mis medios"
  );

  botonTodos.type = "button";
  botonPreferidos.type = "button";

  if (mediosPreferidos.length) {
    controles.appendChild(botonTodos);
    controles.appendChild(botonPreferidos);
    seccionMedios.insertBefore(controles, lista);
  }

  var grafico = crearElemento("section", "usd-card mb-4");
  grafico.id = "graficoComparativa";
  grafico.setAttribute("aria-labelledby", "tituloGrafico");

  var tituloGrafico = crearElemento(
    "h2",
    "h5 mb-2",
    "Comparación visual de costos"
  );
  tituloGrafico.id = "tituloGrafico";

  var descripcionGrafico = crearElemento(
    "p",
    "small text-muted-usd mb-3",
    "Cuanto más larga la barra, mayor es el costo estimado."
  );

  var barras = crearElemento("div", "d-grid gap-3");
  barras.id = "barrasComparativa";

  grafico.appendChild(tituloGrafico);
  grafico.appendChild(descripcionGrafico);
  grafico.appendChild(barras);

  seccionMedios.insertBefore(grafico, lista);

  function actualizarGrafico(datos) {
    barras.replaceChildren();

    var mayor = Math.max.apply(null, datos.map(function (r) {
      return r.total;
    }));

    datos.forEach(function (resultado) {
      var fila = crearElemento("div", "grafico-fila");
      var encabezado = crearElemento(
        "div",
        "d-flex justify-content-between gap-2 mb-1"
      );

      var nombre = crearElemento(
        "span",
        "small fw-semibold",
        resultado.medio.nombre
      );

      var total = crearElemento(
        "span",
        "small fw-semibold",
        U.formatearARS(resultado.total)
      );

      var fondo = crearElemento("div", "grafico-fondo");
      var barra = crearElemento("div", "grafico-barra");

      barra.style.width = Math.max(3, resultado.total / mayor * 100) + "%";
      barra.setAttribute("role", "img");
      barra.setAttribute(
        "aria-label",
        resultado.medio.nombre + ": " + U.formatearARS(resultado.total)
      );

      fondo.appendChild(barra);
      encabezado.appendChild(nombre);
      encabezado.appendChild(total);
      fila.appendChild(encabezado);
      fila.appendChild(fondo);
      barras.appendChild(fila);
    });
  }

  function actualizarTarjetas() {
    lista.replaceChildren();

    var datos = obtenerResultadosVisibles();
    var masBarato = datos[0];
    var masCaro = datos[datos.length - 1];

    actualizarGrafico(datos);

    datos.forEach(function (r, posicion) {
      var esMejor = posicion === 0 && masBarato.total < masCaro.total;
      var tarjeta = crearElemento(
        "article",
        "usd-card medio-card" + (esMejor ? " medio-card-top" : "")
      );

      if (esMejor) {
        tarjeta.appendChild(
          crearElemento("span", "badge-usd", "RECOMENDADO · MENOR COSTO")
        );
      }

      tarjeta.appendChild(
        crearElemento("h3", "h5 mt-2 mb-1", r.medio.nombre)
      );

      tarjeta.appendChild(
        crearElemento("p", "medio-desc mb-2", r.medio.descripcion)
      );

      if (esPreferido(r)) {
        tarjeta.appendChild(
          crearElemento(
            "span",
            "preferencia-coincide",
            "COINCIDE CON TUS PREFERENCIAS"
          )
        );

        var detallePreferido = "";

        if (r.medio.id === "billetera") {
          detallePreferido = prefs.billetera;
        } else {
          detallePreferido = [
            prefs.banco,
            prefs.marcaTarjeta.join(" · ")
          ].filter(Boolean).join(" · ");
        }

        if (detallePreferido) {
          tarjeta.appendChild(
            crearElemento(
              "p",
              "small medio-desc mt-2 mb-2",
              detallePreferido
            )
          );
        }
      }

      tarjeta.appendChild(
        crearElemento("p", "total-ars mb-0", U.formatearARS(r.total))
      );

      tarjeta.appendChild(
        crearElemento("p", "medio-desc mb-3", "Costo final estimado")
      );

      var enlace = crearElemento(
        "a",
        "btn " + (esMejor ? "btn-usd-claro" : "btn-usd") + " w-100",
        "Ver desglose"
      );

      enlace.href = "desglose.html?medio=" + encodeURIComponent(r.medio.id);
      enlace.setAttribute(
        "aria-label",
        "Ver desglose de " + r.medio.nombre
      );

      tarjeta.appendChild(enlace);
      lista.appendChild(tarjeta);
    });

    var bloqueAhorro = document.getElementById("bloqueAhorro");
    var diferencia = masCaro.total - masBarato.total;

    if (diferencia > 0) {
      document.getElementById("montoAhorro").textContent =
        U.formatearARS(diferencia);

      document.getElementById("textoAhorro").textContent =
        "Pagando con " + masBarato.medio.nombre.toLowerCase() +
        " en lugar de " + masCaro.medio.nombre.toLowerCase() + ".";

      bloqueAhorro.hidden = false;
    } else {
      bloqueAhorro.hidden = true;
    }

    botonTodos.className = filtroActivo
      ? "btn btn-usd-outline btn-sm"
      : "btn btn-usd btn-sm";

    botonPreferidos.className = filtroActivo
      ? "btn btn-usd btn-sm"
      : "btn btn-usd-outline btn-sm";
  }

  if (mediosPreferidos.length) {
    botonTodos.addEventListener("click", function () {
      filtroActivo = false;
      actualizarTarjetas();
    });

    botonPreferidos.addEventListener("click", function () {
      filtroActivo = true;
      actualizarTarjetas();
    });
  }

  function crearHistorial() {
    var historial = U.leerHistorial();
    var seccionHistorial = crearElemento("section", "usd-card mt-4");
    var encabezado = crearElemento(
      "div",
      "d-flex justify-content-between align-items-center gap-2 flex-wrap mb-3"
    );

    encabezado.appendChild(
      crearElemento("h2", "h5 mb-0", "Tus últimas consultas")
    );

    if (historial.length) {
      var borrarTodo = crearElemento(
        "button",
        "btn btn-usd-outline btn-sm",
        "Borrar historial"
      );

      borrarTodo.type = "button";

      borrarTodo.addEventListener("click", function () {
        U.borrarHistorial();
        seccionHistorial.remove();
      });

      encabezado.appendChild(borrarTodo);
    }

    seccionHistorial.appendChild(encabezado);

    if (!historial.length) {
      seccionHistorial.appendChild(
        crearElemento(
          "p",
          "small text-muted-usd mb-0",
          "Todavía no tenés consultas guardadas. Tus próximas comparaciones aparecerán acá."
        )
      );
    }

    historial.forEach(function (item) {
      var categoriaHistorial = U.buscarCategoria(item.categoria);
      var fila = crearElemento(
        "div",
        "d-flex justify-content-between align-items-center gap-2 flex-wrap border-top py-3"
      );

      var informacion = crearElemento("div", "me-auto");
      informacion.appendChild(
        crearElemento("strong", "d-block", U.formatearUSD(item.usd))
      );
      informacion.appendChild(
        crearElemento(
          "span",
          "small text-muted-usd",
          categoriaHistorial.nombre + " · " + U.formatearFecha(item.fecha)
        )
      );

      var acciones = crearElemento("div", "d-flex gap-2");

      var ver = crearElemento(
        "button",
        "btn btn-usd-outline btn-sm",
        "Ver"
      );

      ver.type = "button";

      ver.addEventListener("click", function () {
        try {
          sessionStorage.setItem(
            "usdecide.consulta",
            JSON.stringify({
              usd: item.usd,
              categoria: item.categoria
            })
          );

          window.location.reload();
        } catch (e) {
          window.alert("No se pudo recuperar esta consulta.");
        }
      });

      var borrar = crearElemento(
        "button",
        "btn btn-usd-outline btn-sm",
        "Eliminar"
      );

      borrar.type = "button";

      borrar.addEventListener("click", function () {
        U.borrarConsultaHistorial(item.id);
        fila.remove();

        if (!seccionHistorial.querySelector(".border-top")) {
          seccionHistorial.remove();
        }
      });

      acciones.appendChild(ver);
      acciones.appendChild(borrar);
      fila.appendChild(informacion);
      fila.appendChild(acciones);
      seccionHistorial.appendChild(fila);
    });

    contenido.appendChild(seccionHistorial);
  }

  actualizarTarjetas();
  crearHistorial();
})();
