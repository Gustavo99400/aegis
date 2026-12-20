# Cabecera y Acuerdos: índice de estados

Fecha: 20 de diciembre de 2026. Registro vanguardista solicitado por el usuario, con la marca de la pinza.

## Tarea y dirección

La persona necesita encontrar un acuerdo y abrirlo; la acción principal es crear uno o acceder a la mesa arbitral según su rol. Para decidir necesita proyecto, contraparte, importe, estado e hitos pagados. Una búsqueda sin resultados debe permitir restablecer la lista, y el rol debe conservar sus permisos.

La idea: los estados son el índice de la página; el hilo de Aegis los conecta y la moneda marca el filtro seleccionado. Ese índice comparte una superficie Lila continua con los importes. La lista muestra primero lo que requiere atención y deja los pagados al final.

Se descartaron dos direcciones: una composición de cartel solo tipográfica, que aportaba escala pero poca orientación; y una letra que reaccionara al cursor, que interfería con la lectura de los datos. La propuesta adoptada cambia la estructura, usa un campo de color continuo y hace que el gesto gráfico sea un filtro real. Las cifras y la navegación permanecen quietas mientras se leen.

## Skills y cambios

Se aplicaron `front-app` y `front-pulir` de Nox para los controles, los estados y la comparación antes/después. Tras la petición de un resultado más vanguardista, se leyó `front-crear` y se aplicaron sus criterios de idea, composición y registro; las convenciones de una pantalla de trabajo siguen las reglas de `front-app`. Mandan `DESIGN.md` y el manual de la pinza.

- Perfil al extremo derecho de la cabecera, separado de la navegación. Conserva datos de cuenta, enlaces y cierre de sesión.
- Tema e idioma mediante botones de icono de 48 px, con nombre accesible y ayuda al pasar el cursor. El sol y la luna indican la acción disponible.
- Índice de estados con cantidades reales de la simulación y selección reflejada en la URL.
- Lista ordenada por atención: disputa, revisión, en curso y pagado. Cada fila conserva proyecto, contraparte, estado, importe e hitos pagados.
- La próxima revisión muestra su fecha en la fila correspondiente. Se retiraron el aviso separado, las barras repetidas y los enlaces «Abrir acuerdo» de cada fila: la fila completa es el enlace.
- Equivalencia informativa desplegable. Conserva el comportamiento existente: la moneda elegida no se guarda entre recargas completas.
- En móvil, el campo Lila se convierte en una franja de importes y el índice en un selector junto a la búsqueda. No hay desplazamiento lateral.

## Comprobaciones

- Compilación de producción correcta, incluida la comprobación de tipos.
- Revisor de Nox en claro y oscuro, a 390, 768 y 1280 px: seis capturas finales, cero errores y cero avisos. Se abrieron las seis imágenes para revisar composición, importes y textos.
- Recorrido específico final: **30 comprobaciones correctas**, cero fallos y cero excepciones de JavaScript. Cubre perfil con Enter y Escape, retorno del foco, clic fuera, cambio y persistencia del tema, idioma, filtros y búsqueda combinados en la URL, estado vacío y restablecimiento, equivalencia, orden por atención, selector móvil, enlaces de perfil, acceso del árbitro y movimiento reducido.
- El recorrido de regresión existente se ejecutó durante esta revisión: **56 comprobaciones correctas**, cero fallos. Incluye creación, huella local, aprobación, disputas, recibos y vencimiento real de 60 segundos. La composición posterior conserva esas acciones.

La comprobación inicial del teclado se corrigió en el navegador de prueba habilitando la emulación de foco; no fue necesario modificar la activación nativa del botón. La prueba de equivalencia se ajustó al alcance real del contexto, que mantiene la selección durante la sesión y no la persiste al recargar.

## Archivos y evidencias

Implementación: `web/src/components/AppShell.tsx`, `web/src/components/brand/Iconos.tsx`, `web/src/app/globals.css`, `web/src/app/dashboard/page.tsx` y `web/src/components/panel/panel.css`. El criterio vigente se registra en `DESIGN.md`.

- Antes: [escritorio](../brand/capturas-web/orden-acuerdos/antes/escritorio.png) y [móvil](../brand/capturas-web/orden-acuerdos/antes/movil.png).
- Final claro: [escritorio](../brand/capturas-web/orden-acuerdos/vanguardia/light/escritorio.png), [tableta](../brand/capturas-web/orden-acuerdos/vanguardia/light/tableta.png), [móvil](../brand/capturas-web/orden-acuerdos/vanguardia/light/movil.png).
- Final oscuro: [escritorio](../brand/capturas-web/orden-acuerdos/vanguardia/dark/escritorio.png), [tableta](../brand/capturas-web/orden-acuerdos/vanguardia/dark/tableta.png), [móvil](../brand/capturas-web/orden-acuerdos/vanguardia/dark/movil.png).
- Menú abierto: [escritorio](../brand/capturas-web/orden-acuerdos/recorrido/perfil-escritorio.png) y [móvil](../brand/capturas-web/orden-acuerdos/recorrido/perfil-movil.png).
- Resultados: [recorrido específico](../brand/capturas-web/orden-acuerdos/recorrido/resultado.json), [regresión](../brand/capturas-web/orden-acuerdos/regresion/resultado.json), [inspector claro](../brand/capturas-web/orden-acuerdos/vanguardia/light/resultado.json) e [inspector oscuro](../brand/capturas-web/orden-acuerdos/vanguardia/dark/resultado.json).

La web sigue siendo una simulación local y no mueve fondos. La revisión se realizó con Chromium; no se comprobó Safari ni un dispositivo físico. No se añadieron dependencias.
