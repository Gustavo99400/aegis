# Video demo — ¿Se ve funcionar?

Duración objetivo: **2:45 (165 segundos)**. Rango permitido: 2–4 minutos. La aplicación aparece en el primer fotograma. El video sigue un acuerdo completo; el deck explica por qué importa.

**Oración de valor, dicha antes del segundo 12:**

> Aegis ayuda a freelancers y clientes a cobrar y pagar trabajos por etapas, con el dinero reservado antes de empezar.

**Estado:** guion listo; video y URL pendientes de grabar y publicar. No sustituir el enlace del video por este documento. Al publicarlo, añadir la misma URL en el README y el formulario.

## Preparación

- Usar la versión de la rama `diseno/front-final-pinza` y los [pasos del sandbox local](../README.md#probar-en-local). La app pública, `/login` y `/testnet` respondieron HTTP 200 el 20/12/2026. Antes de grabar allí, confirmar que el despliegue incluye la última versión y repetir el recorrido completo.
- Preparar un perfil de navegador de prueba, en español, tema claro, escritorio de 1280 × 720 o mayor. Mantener legibles los importes y los botones. Grabar a 1080p, 30 fps, con voz clara y subtítulos.
- Dejar el dashboard visible para el primer fotograma. Mostrar después el acceso de un clic en `/login`, **Cuentas de prueba**. No usar registro ni una cartera real.
- Mantener el mismo navegador al cambiar entre Cliente y Profesional. Crear un acuerdo nuevo: “Identidad de Camila”, 500 USDC, dos entregas de 250 USDC, revisión de 60 segundos. Es un caso ilustrativo, no un cliente real.
- Preparar dos archivos de muestra sin información privada, uno por entrega. Mantener visible el aviso de simulación de la app y rotular “Demo local · sin dinero real”.
- Abrir previamente el [contrato](https://stellar.expert/explorer/testnet/contract/CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2), las transacciones y el [JSON histórico](testnet-evidence.json). Si el explorador no responde o Testnet ya no conserva los datos, enseñar el JSON con fecha y decirlo; no simular una confirmación actual.

## Tomas y montaje

Los rangos son contiguos y suman 165 segundos. Grabar las operaciones completas y recortar navegación y esperas en edición. No acelerar la voz para encajar el texto.

| Tiempo | Sección y toma | Qué debe verse / rótulo | Voz |
| --- | --- | --- | --- |
| 0:00–0:12 · 12 s | Problema y para quién. Dashboard desde el primer fotograma. | Marca y acuerdos legibles. Rótulo: “Demo local · sin dinero real”. | “Aegis ayuda a freelancers y clientes a cobrar y pagar trabajos por etapas, con el dinero reservado antes de empezar.” |
| 0:12–0:25 · 13 s | El caso de Camila, con la app todavía visible. | Señalar una entrega de 250 USDC. Rótulo: “Caso ilustrativo”. | “Camila diseña una identidad por 500 USDC. Una entrega de 250 puede quedar sin cobrar; su cliente también necesita revisar lo recibido. Este caso es ilustrativo.” |
| 0:25–0:35 · 10 s | Acceso demo. | `/login` → Cuentas de prueba → Cliente. Un clic, sin teclear credenciales. | “Para probarlo, elegimos una cuenta demo. Hay acceso como cliente, profesional y árbitro, sin registro ni cartera.” |
| 0:35–0:55 · 20 s | Flujo completo: crear y reservar. | Cuatro pasos de `/vaults/new`, dos entregas de 250, revisión de 60 s y resumen final de 500. Mostrar confirmación del depósito simulado. | “El cliente crea el acuerdo, define dos entregas de 250 y reserva el total. Pacta 60 segundos de revisión para esta prueba. Antes de confirmar ve el importe, la comisión del 0,5 % y el neto previsto.” |
| 0:55–1:18 · 23 s | Primera entrega, rol Profesional. | Cambiar de rol, volver al mismo acuerdo, elegir archivo, registrar y enseñar huella y estado En revisión. Acercamiento estático al reloj. | “Como profesional, Camila registra el primer archivo. La huella se calcula en su equipo, sin subir el archivo. Sirve para comparar si dos archivos coinciden; no juzga la calidad. Al registrar la entrega empieza el plazo de revisión.” |
| 1:18–1:38 · 20 s | Aprobar y comprobar, rol Cliente. | Aprobar una sola vez. Mostrar recibo: 250 bruto, 1,25 comisión, 248,75 neto, en USDC simulados. | “El cliente revisa y aprueba. La primera etapa figura pagada. El comprobante separa 250 USDC de importe, 1,25 de comisión y 248,75 para Camila. Todo este movimiento es simulado.” |
| 1:38–1:55 · 17 s | Segunda entrega y cierre, rol Profesional. | Registrar el segundo archivo. Grabar 60 s reales de espera; recortar con rótulo “60 s de espera, recortados”. Mostrar botón de cobro habilitado, pulsarlo y ver acuerdo completado. | “En la segunda entrega mostramos otra salida: vence el plazo sin disputa y la profesional solicita el cobro. Esperamos el minuto real y lo recortamos aquí. El reloj no paga por sí solo.” |
| 1:55–2:25 · 30 s | Dónde entra Stellar. Separar claramente las dos demostraciones. | `/testnet` o JSON con fecha **19/12/2026**. Rótulo persistente: “Registro histórico · Stellar Testnet · 500 XLM”. Mostrar contrato y enlaces de crear, aprobar y cobrar, con un solo detalle ampliado cada vez. | “La web que acabamos de usar guarda operaciones locales. Por separado, el repositorio conserva una ejecución del contrato en Stellar Testnet del 19 de diciembre: 500 XLM, no USDC. Soroban reserva fondos y aplica las reglas de cada etapa; Stellar registra las transacciones. Estos enlaces corresponden a esa ejecución histórica, no a los clics que acabamos de hacer.” |
| 2:25–2:45 · 20 s | Qué sigue. Volver al acuerdo completado. | Historial y recibo descargable. Cierre corto con repositorio y “Prueba el modo demo”. | “El siguiente paso es conectar la firma y el envío de transacciones desde la web y probarlo con usuarios. Hoy puedes recorrer el acuerdo, revisar el comprobante y consultar el registro histórico desde el README. Prueba el modo demo.” |

## Enlaces para la toma de Stellar

Son referencias del registro del 19/12/2026. Comprobar su disponibilidad antes de grabar.

- [AegisCore](https://stellar.expert/explorer/testnet/contract/CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2).
- [Crear y depositar](https://stellar.expert/explorer/testnet/tx/a6cf9ed88261af3815e0b3385e1e101760e4d607640da6d42289c8ef8d4a21e2).
- [Aprobar la primera entrega](https://stellar.expert/explorer/testnet/tx/d4431b93c87bde56c0beb6fb61533836e77431796decbbc927c24434068037ca).
- [Solicitar el cobro tras el plazo](https://stellar.expert/explorer/testnet/tx/19fa2e0ffd00434f7100201c076ce99755401ef375cab4bf8e6ecab9f7abd08b).
- [Fuente histórica completa](testnet-evidence.json). El panel puede consultar RPC, pero su contador no demuestra que haya comprobado cada transacción.

## Edición y revisión antes de publicar

Usar cortes simples y acercamientos que conserven contexto. No incluir animación de portada, música que tape la voz, capturas de pantalla completa ilegibles ni párrafos encima de la interfaz. Si se usa música, mantenerla muy baja y con licencia. El audio de clics es opcional; no hace falta narrar cada movimiento del cursor.

- [ ] Duración entre 2 y 4 min, objetivo 2:45; ensayar la voz y ajustar pausas tras el primer montaje.
- [ ] App visible en 0:00; oración de valor completa antes de 0:30.
- [ ] Caso ilustrativo identificado; acceso demo visible; mismo acuerdo hasta completarlo.
- [ ] Huella, reloj, aprobación, solicitud de cobro y comprobante legibles.
- [ ] Espera real recortada identificada; ninguna transferencia de la web presentada como operación de red.
- [ ] Segmento de Stellar fechado, en XLM y con contrato/transacción consultables o fuente JSON explícita.
- [ ] Revisión de principio a fin con subtítulos, audio y enlaces comprobados.
- [ ] Publicar el video con acceso de lectura sin solicitud de permisos y añadir su URL al README y al formulario.

## Criterio de contenido

Se aplican los módulos de Nox `guiones`, `estructurar-presentacion`, `edicion-video` y `copys`: una función por pieza, tiempos que suman, tomas ejecutables, voz sencilla y una acción de cierre. El material de marca es [el manual de la pinza](../brand/manual-pdf/manual.html). La grabación todavía no se ha realizado.
