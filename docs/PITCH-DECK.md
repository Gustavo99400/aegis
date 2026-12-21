# Pitch deck — ¿Por qué importa?

**Presentación:** [deck editable en Spaces](page://page_696a8a64ce60819184c41a64b371fcfa), requiere acceso al documento. Este archivo conserva el contenido y las notas en el repositorio.

**Video demo:** [Ver en YouTube](https://youtu.be/gsaawnNtiaY).

Ocho láminas, una idea por lámina. Tiempo previsto: **2:50 (170 segundos)**. Las notas se ensayan con pausas; no se leen los enlaces en voz alta. Diseño con la marca de la pinza: Chivo, Tinta, Grana y Lila, superficies planas, sin efectos ni capturas pequeñas. El video sigue el [guion independiente de 2:45](VIDEO-DEMO.md).

## 01 · Aegis · 20 segundos

**Texto de portada:**

> Aegis ayuda a freelancers y clientes a cobrar y pagar trabajos por etapas, con el dinero reservado antes de empezar.

Pagos por etapas · Stellar / Soroban.

**Nota de exposición:** decir la oración completa. La web actual permite probar ese recorrido en una simulación local. La evidencia de Stellar Testnet corresponde a una ejecución histórica separada, documentada en el repositorio.

## 02 · Problema · 25 segundos

**Título:** Entregar no debería dejar el cobro en duda.

**Texto:** Camila, diseñadora. Ya entregó una etapa de su trabajo. **250 USDC por cobrar.**

**Aviso visible:** Caso ilustrativo · no es un testimonio.

**Nota de exposición:** Camila acuerda una identidad por 500 USDC en dos entregas. Después de entregar la primera, depende de que su cliente pague 250. El cliente también necesita revisar lo recibido. Es un ejemplo para explicar el problema, no una entrevista ni una cifra de mercado.

## 03 · Para quién · 15 segundos

**Título:** Para quienes trabajan y pagan por entregas.

**Texto:** Profesionales: quieren empezar con fondos reservados. Clientes: quieren revisar antes de pagar cada etapa.

**Nota de exposición:** empezar por profesionales independientes y clientes que contratan trabajos con entregas claras: diseño, desarrollo o contenido. Ambos necesitan acordar qué se entrega, cuánto vale cada etapa y cuánto tiempo hay para revisarla. No se presentan clientes activos ni un piloto realizado.

## 04 · Solución · 25 segundos

**Título:** Un acuerdo. Dos entregas. Pagos por etapas.

**Diagrama editable:** 500 USDC: reservar el total → 250 USDC: revisar la entrega 1 → 250 USDC: revisar la entrega 2.

**Aviso visible:** Demo local · saldos y pagos simulados.

**Nota de exposición:** el cliente define las etapas y reserva el importe antes de comenzar. La profesional registra una entrega y el cliente la revisa. Al aprobarla, se libera esa etapa. Si vence el plazo sin disputa, la profesional debe solicitar el cobro; el tiempo por sí solo no ejecuta un pago. La web actual simula el recorrido. La comisión propuesta es del 0,5 % de lo liberado. Para una demostración en directo, cambiar de rol desde el perfil de la derecha y volver a la URL del mismo acuerdo.

## 05 · Por qué Stellar · 25 segundos

**Título:** El acuerdo también necesita reglas de pago.

**Texto:** Soroban: reserva fondos y aplica las reglas de liberación. Stellar: deja un registro consultable de cada transacción.

**Aviso visible:** Registro histórico · 19/12/2026 · Testnet · 500 XLM.

**Nota de exposición:** el repositorio conserva una ejecución histórica con 500 XLM en dos etapas de 250. Es distinta del caso USDC de la web. Los clics de la simulación actual no envían operaciones a Testnet. Antes de presentar, comprobar los enlaces; si el explorador no conserva el historial, mostrar el JSON fechado.

**Fuentes:** [registro histórico](testnet-evidence.json), [AegisCore](https://stellar.expert/explorer/testnet/contract/CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2) y [aprobación histórica](https://stellar.expert/explorer/testnet/tx/d4431b93c87bde56c0beb6fb61533836e77431796decbbc927c24434068037ca). Las referencias están también en las notas de la presentación.

## 06 · Validación · 25 segundos

**Título:** El flujo ya pasó pruebas técnicas.

**Texto:** **56 comprobaciones de regresión correctas.** 30 comprobaciones de perfil y filtros.

**Aviso visible:** Pruebas de interfaz · validación con usuarios pendiente.

**Nota de exposición:** el recorrido de 56 comprobaciones se repitió durante la revisión de Acuerdos. La revisión específica añadió 30 comprobaciones funcionales de perfil, idioma, tema, búsqueda, filtros, móvil y movimiento reducido. Se revisaron seis capturas finales, en claro y oscuro a tres tamaños. Son dos recorridos distintos; no son cantidades de usuarios. El recorrido de pagos incluye esperar 60 segundos reales y solicitar el cobro una sola vez. Es validación técnica de la interfaz; la validación con usuarios sigue pendiente.

**Fuente:** [revisión de cabecera y Acuerdos](FRONT-CABECERA-ACUERDOS.md), [regresión repetida](../brand/capturas-web/orden-acuerdos/regresion/resultado.json) y [recorrido específico](../brand/capturas-web/orden-acuerdos/recorrido/resultado.json). La [validación anterior del front](FRONT-VALIDACION.md) conserva la matriz completa de cinco pantallas.

## 07 · Equipo · 15 segundos

**Título:** Tres personas construyen Aegis.

| Integrante | Trabajo |
| --- | --- |
| Gustavo Alexander Flores Vera | Contratos, despliegue y arquitectura. |
| Abel Luciano Aragon Alvaro | Experiencia de uso, frontend y demo. |
| Daniel Casas | Ingeniería, pruebas y documentación. |

**Nota de exposición:** presentar una responsabilidad por integrante, sin añadir experiencia, clientes o alianzas que no estén documentados.

**Perfiles:** [Gustavo](https://github.com/Gustavo99400), [Abel](https://github.com/abeluciano), [Daniel](https://github.com/DACS-SLL).

## 08 · Próximo paso · 20 segundos

**Título:** Prueba un acuerdo de principio a fin.

**Texto:** README → modo demo. Sin registro · Cliente / Profesional / Árbitro. Después: conectar la web a Testnet y realizar un piloto.

**Nota de exposición:** el siguiente paso tras el hackathon es llevar el resto de acciones de aprobación y disputa a firma por cartera y probar con usuarios reales. Hoy ya puedes completar un acuerdo con cuentas demo, consultar el estado real en Stellar Testnet vía Soroban RPC (`/testnet` y `/verify`), fondear opcionalmente con Freighter en `/vaults/new` y descargar el recibo en [aegis-stellar-beta.vercel.app](https://aegis-stellar-beta.vercel.app). El [README](../README.md#probar-en-local) explica cómo ejecutar el sandbox. [Ver video demo en YouTube](https://youtu.be/gsaawnNtiaY).

**Destino del enlace del deck:** [rama principal `main`](https://github.com/Gustavo99400/aegis#probar-en-local), con la interfaz final, Luma, RPC/Freighter y las instrucciones actuales. Las capturas vigentes están en `brand/capturas-web/orden-acuerdos/vanguardia/`.

## Comprobación de la pieza

La secuencia responde por qué importa y termina con una acción que hoy se puede realizar. El número del problema pertenece a un caso ilustrativo identificado. La validación se limita a evidencia técnica. No hay métricas inventadas de mercado, clientes o ingresos. La duración prevista suma 20 + 25 + 15 + 25 + 25 + 25 + 15 + 20 = **170 segundos**.

Se aplicó el módulo de Nox `estructurar-presentacion` para separar texto de pantalla, exposición y tiempo; `copys` para mantener el beneficio y la acción concretos. El criterio de marca procede del [manual de la pinza](../brand/manual-pdf/manual.html).
