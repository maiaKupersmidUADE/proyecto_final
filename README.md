# poryecto_final
Proyecto final diseño y desarrollo web
# Informe de QA

**Fecha:** 27/11/2026
**URL / versión probada:** https://maiakupersmiduade.github.io/proyecto_final/desarrollo/

## Resultados

| Criterio | Meta | Resultado | Evidencia |
|---|---|---|---|
| HTML W3C | 0 errores críticos | 0 errores, 0 advertencias | w3c-html-index.png |
| CSS W3C | 0 errores críticos | 5 errores no críticos (View Transitions, no soportado por el validador) | w3c-css.png |
| Lighthouse Accessibility | ≥ 90 | (completar) mobile / (completar) desktop | lighthouse-index-*.png |
| Lighthouse Performance | ≥ 80 | (completar) mobile / (completar) desktop | lighthouse-index-*.png |
| Contraste | ≥ 4.5:1 | Cumple en todos los pares (mínimo 5.66:1) | contraste.png, contraste-webaim.png |
| Responsive | 320 / 768 / 1024+ | Sin scroll horizontal, menú y layout funcionales | responsive-320.png, responsive-768.png, responsive-1024.png |

## Correcciones realizadas
- Ninguna en esta etapa de validación W3C.

## Observaciones / pendientes
- El validador CSS del W3C reporta 5 errores correspondientes a `@view-transition` y `::view-transition-old/new(root)` (líneas 770 a 781 de `styles.css`). Se trata de una característica moderna de CSS (View Transitions API) que el validador todavía no soporta, por lo que es una limitación de la herramienta y no un error de sintaxis.
- Las advertencias restantes corresponden a Bootstrap (prefijos de vendor, propiedades deprecadas) y al uso de variables CSS, que el validador no verifica de forma estática.