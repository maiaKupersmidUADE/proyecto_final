
(function () {
  "use strict";

  var D = window.USDECIDE_DATA;
  var CLAVE_CONSULTA = "usdecide.consulta";
  var CLAVE_PREFS = "usdecide.preferencias";
  var CLAVE_HISTORIAL = "usdecide.historial";
  var MAX_HISTORIAL = 5;

  function formatearARS(valor) {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 0
    }).format(valor);
  }

  function formatearUSD(valor) {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "USD",
      currencyDisplay: "code",
      minimumFractionDigits: 2
    }).format(valor).replace("USD", "US$");
  }

  function formatearPorcentaje(valor) {
    return String(valor).replace(".", ",") + "%";
  }

  function formatearFecha(iso) {
    var f = new Date(iso);
    var fecha = new Intl.DateTimeFormat("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    }).format(f);
    var hora = new Intl.DateTimeFormat("es-AR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(f);
    return fecha + " - " + hora;
  }

  function buscarCategoria(id) {
    for (var i = 0; i < D.categorias.length; i++) {
      if (D.categorias[i].id === id) return D.categorias[i];
    }
    return null;
  }

  function buscarMedio(id) {
    for (var i = 0; i < D.medios.length; i++) {
      if (D.medios[i].id === id) return D.medios[i];
    }
    return null;
  }

  function calcularMedio(usd, categoria, medio, tieneExencion) {
    var base = Math.round(usd * D.cotizacion);
    var exento = tieneExencion && medio.aplicaExencion;
    var pctPercepcion = exento ? 0 : medio.percepcion;

    var lineas = {
      base: base,
      categoria: Math.round(base * categoria.recargo / 100),
      pais: Math.round(base * medio.pais / 100),
      percepcion: Math.round(base * pctPercepcion / 100),
      comision: Math.round(base * medio.comision / 100)
    };

    return {
      medio: medio,
      usd: usd,
      cotizacion: D.cotizacion,
      porcentajes: {
        categoria: categoria.recargo,
        pais: medio.pais,
        percepcion: pctPercepcion,
        comision: medio.comision
      },
      exento: exento,
      lineas: lineas,
      total: lineas.base + lineas.categoria + lineas.pais +
        lineas.percepcion + lineas.comision
    };
  }

  function calcularTodos(usd, idCategoria, tieneExencion) {
    var categoria = buscarCategoria(idCategoria) || D.categorias[0];
    var resultados = D.medios.map(function (medio) {
      return calcularMedio(usd, categoria, medio, tieneExencion);
    });
    resultados.sort(function (a, b) {
      return a.total - b.total;
    });
    return resultados;
  }

  function leer(almacen, clave) {
    try {
      var texto = almacen.getItem(clave);
      return texto ? JSON.parse(texto) : null;
    } catch (e) {
      return null;
    }
  }

  function escribir(almacen, clave, valor) {
    try {
      almacen.setItem(clave, JSON.stringify(valor));
      return true;
    } catch (e) {
      return false;
    }
  }

  function guardarConsulta(usd, categoria) {
    var consulta = {
      usd: usd,
      categoria: categoria
    };

    var consultaActualGuardada = escribir(
      window.sessionStorage,
      CLAVE_CONSULTA,
      consulta
    );

    if (!consultaActualGuardada) return false;

    var historial = leer(window.localStorage, CLAVE_HISTORIAL) || [];
    var ultima = historial[0];

    if (
      ultima &&
      ultima.usd === usd &&
      ultima.categoria === categoria
    ) {
      ultima.fecha = new Date().toISOString();
    } else {
      historial.unshift({
        id: Date.now(),
        usd: usd,
        categoria: categoria,
        fecha: new Date().toISOString()
      });
    }

    historial = historial.slice(0, MAX_HISTORIAL);

    return escribir(window.localStorage, CLAVE_HISTORIAL, historial);
  }

  function leerConsulta() {
    var c = leer(window.sessionStorage, CLAVE_CONSULTA);

    if (
      !c ||
      typeof c.usd !== "number" ||
      !buscarCategoria(c.categoria)
    ) {
      return null;
    }

    return c;
  }

  function leerHistorial() {
    var historial = leer(window.localStorage, CLAVE_HISTORIAL);

    if (!Array.isArray(historial)) return [];

    return historial.filter(function (item) {
      return item &&
        typeof item.usd === "number" &&
        buscarCategoria(item.categoria) &&
        typeof item.fecha === "string";
    }).slice(0, MAX_HISTORIAL);
  }

  function borrarConsultaHistorial(id) {
    var historial = leerHistorial();

    historial = historial.filter(function (item) {
      return String(item.id) !== String(id);
    });

    return escribir(window.localStorage, CLAVE_HISTORIAL, historial);
  }

  function borrarHistorial() {
    try {
      window.localStorage.removeItem(CLAVE_HISTORIAL);
      return true;
    } catch (e) {
      return false;
    }
  }

  function leerPreferencias() {
    var p = leer(window.localStorage, CLAVE_PREFS) || {};

    return {
      exencion: p.exencion === true,
      tarjetas: Array.isArray(p.tarjetas) ? p.tarjetas : [],
      banco: p.banco || "",
      billetera: p.billetera || "",
      tipoTarjeta: Array.isArray(p.tipoTarjeta) ? p.tipoTarjeta : [],
      marcaTarjeta: Array.isArray(p.marcaTarjeta) ? p.marcaTarjeta : []
    };
  }

  function guardarPreferencias(prefs) {
    return escribir(window.localStorage, CLAVE_PREFS, prefs);
  }

  function el(etiqueta, clase, texto) {
    var nodo = document.createElement(etiqueta);

    if (clase) nodo.className = clase;
    if (texto !== undefined) nodo.textContent = texto;

    return nodo;
  }

  window.USDecide = {
    datos: D,
    formatearARS: formatearARS,
    formatearUSD: formatearUSD,
    formatearPorcentaje: formatearPorcentaje,
    formatearFecha: formatearFecha,
    buscarCategoria: buscarCategoria,
    buscarMedio: buscarMedio,
    calcularMedio: calcularMedio,
    calcularTodos: calcularTodos,
    guardarConsulta: guardarConsulta,
    leerConsulta: leerConsulta,
    leerHistorial: leerHistorial,
    borrarConsultaHistorial: borrarConsultaHistorial,
    borrarHistorial: borrarHistorial,
    leerPreferencias: leerPreferencias,
    guardarPreferencias: guardarPreferencias,
    el: el
  };
})();
