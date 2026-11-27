
(() => {
  const iniciar = () => {
    const simulador = document.getElementById("simuladorCuotas");
    const listaMedios = document.getElementById("listaMedios");

    if (!simulador || !listaMedios) return;

    const opciones = simulador.querySelector("#opcionesCuotas");
    const valorCuota = simulador.querySelector("#valorCuota");
    const cantidadCuotasTexto = simulador.querySelector("#cantidadCuotasTexto");
    const precioContado = simulador.querySelector("#precioContado");
    const totalFinanciado = simulador.querySelector("#totalFinanciado");
    const interesesCuotas = simulador.querySelector("#interesesCuotas");
    const mensaje = simulador.querySelector("#mensajeCuotas");

    const tasas = window.USDECIDE_DATA?.financiacion?.tasas || {
      3: 0.08,
      6: 0.15,
      9: 0.23,
      12: 0.32
    };

    const formato = new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 2
    });

    let cuotasSeleccionadas = 3;
    let importeContado = 0;

    const obtenerImporteCredito = () => {
      const tarjetas = [...listaMedios.querySelectorAll(".medio-card")];

      const tarjetaCredito = tarjetas.find(tarjeta =>
        /tarjeta de crédito/i.test(tarjeta.textContent)
      );

      if (!tarjetaCredito) return 0;

      const importe = tarjetaCredito.querySelector(".total-ars");

      if (!importe) return 0;

      const numero = importe.textContent
        .replace(/[^\d,.-]/g, "")
        .replace(/\./g, "")
        .replace(",", ".");

      const resultado = Number(numero);

      return Number.isFinite(resultado) && resultado > 0 ? resultado : 0;
    };

    const calcular = () => {
      importeContado = obtenerImporteCredito();

      if (!importeContado) {
        valorCuota.textContent = formato.format(0);
        precioContado.textContent = formato.format(0);
        totalFinanciado.textContent = formato.format(0);
        interesesCuotas.textContent = formato.format(0);
        mensaje.textContent = "No se encontró el importe de la tarjeta de crédito. Verificá que los resultados estén cargados.";
        return;
      }

      const tasa = Number(tasas[cuotasSeleccionadas]) || 0;
      const cantidad = cuotasSeleccionadas;

      let cuota;

      if (tasa === 0) {
        cuota = importeContado / cantidad;
      } else {
        cuota = importeContado * tasa /
          (1 - Math.pow(1 + tasa, -cantidad));
      }

      const total = cuota * cantidad;
      const intereses = total - importeContado;

      valorCuota.textContent = formato.format(cuota);
      cantidadCuotasTexto.textContent = `En ${cantidad} cuotas fijas`;
      precioContado.textContent = formato.format(importeContado);
      totalFinanciado.textContent = formato.format(total);
      interesesCuotas.textContent = formato.format(intereses);

      mensaje.textContent = `Tasa mensual ficticia aplicada: ${(tasa * 100).toLocaleString("es-AR")}%`;
    };

    opciones.addEventListener("click", evento => {
      const boton = evento.target.closest("button[data-cuotas]");

      if (!boton) return;

      cuotasSeleccionadas = Number(boton.dataset.cuotas);

      opciones.querySelectorAll("button[data-cuotas]").forEach(opcion => {
        opcion.setAttribute(
          "aria-pressed",
          String(opcion === boton)
        );
      });

      calcular();
    });

    const observador = new MutationObserver(calcular);

    observador.observe(listaMedios, {
      childList: true,
      subtree: true,
      characterData: true
    });

    calcular();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
