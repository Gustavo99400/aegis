# Kit de entrega — Aegis

## Material y objetivo

| Pieza | Pregunta que responde | Archivo |
| --- | --- | --- |
| README | ¿Se puede probar? | [Acceso al sandbox, red y contrato](../README.md) |
| Pitch deck | ¿Por qué importa? | [Ocho láminas, 2:50](PITCH-DECK.md) |
| Video demo | ¿Se ve funcionar? | [Guion de 2:45](VIDEO-DEMO.md). Grabación y URL pendientes. |

**Oración común a las tres piezas:**

> Aegis ayuda a freelancers y clientes a cobrar y pagar trabajos por etapas, con el dinero reservado antes de empezar.

El README la lleva en la primera línea; el deck, en la primera lámina; el guion, en los primeros 12 segundos. El video muestra la aplicación desde el primer fotograma.

## Respuestas para el formulario

**Desafío:** Construye tu puente.

**Proyecto:** Aegis — pagos por etapas.

**Repositorio de esta entrega:** [docs/materiales-demo-final](https://github.com/Gustavo99400/aegis/tree/docs/materiales-demo-final), que incluye la interfaz de `diseno/front-final-pinza` revisada en `60180b8` y los materiales actualizados. Usar este enlace mientras no se integre a la rama principal.

**¿Qué hace?**

Aegis ayuda a freelancers y clientes a cobrar y pagar trabajos por etapas, con el dinero reservado antes de empezar. Reúne el acuerdo, las entregas, la revisión y el comprobante en un recorrido. La web actual permite probarlo con cuentas demo y saldos simulados, sin registro ni cartera. El profesional calcula una huella local de su archivo; el cliente puede aprobar una etapa y el profesional puede solicitar el cobro al vencer el plazo sin disputa. El plazo por sí solo no ejecuta un pago.

**¿Cómo usa Stellar?**

El contrato Soroban contiene las reglas para reservar fondos y liberar cada etapa. Stellar permite consultar las transacciones. El repositorio conserva una ejecución histórica de Testnet del 19 de diciembre de 2026: un acuerdo de 500 XLM, dos etapas de 250, aprobación y solicitud de cobro después de un plazo de 60 segundos. Esta evidencia es independiente de la web actual, cuyas acciones guardan estado local y no envían transacciones. Conectar la firma y el envío desde la web es el siguiente paso.

**Contrato de referencia:** [AegisCore en Stellar Testnet](https://stellar.expert/explorer/testnet/contract/CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2).

**Evidencia:** [JSON histórico](testnet-evidence.json), [validación del front](FRONT-VALIDACION.md) y [revisión final de cabecera y Acuerdos](FRONT-CABECERA-ACUERDOS.md): 56 comprobaciones de regresión repetidas, 30 específicas y seis capturas finales de Acuerdos. No se presentan cifras de clientes ni validación comercial.

**App:** [URL publicada](https://aegis-stellar-beta.vercel.app), [login](https://aegis-stellar-beta.vercel.app/login) y [panel histórico](https://aegis-stellar-beta.vercel.app/testnet): HTTP 200 el 20/12/2026. Falta confirmar que el despliegue incluye la última versión y repetir el recorrido allí antes de enviar. Alternativa reproducible: [sandbox local](../README.md#probar-en-local).

**Video:** pendiente de grabar y publicar. Pegar aquí una URL accesible sin pedir permisos una vez revisado el montaje del [guion vigente](VIDEO-DEMO.md).

**Equipo:** Gustavo Alexander Flores Vera ([@Gustavo99400](https://github.com/Gustavo99400)), Abel Luciano Aragon Alvaro ([@abeluciano](https://github.com/abeluciano)) y Daniel Casas ([@DACS-SLL](https://github.com/DACS-SLL)).

## Guion vigente

El [guion de 2:45](VIDEO-DEMO.md) sustituye el guion anterior de este documento. No depende de diapositivas 9 o 10: el deck nuevo tiene exactamente ocho láminas y es una pieza distinta del video. El caso de la interfaz es de 500 USDC simulados; el segmento de Stellar identifica su registro histórico de 500 XLM.

## Antes de enviar

- [ ] Comprobar que el enlace del repositorio apunta a la rama con los materiales finales.
- [ ] Comprobar disponibilidad de la app publicada, versión desplegada y acceso demo de un clic.
- [ ] Comprobar el contrato y las transacciones del registro histórico; si el explorador no los conserva, mostrar el JSON fechado y explicarlo.
- [ ] Ensayar el deck en menos de 3 minutos, manteniendo visible que el caso de Camila es ilustrativo y la validación es técnica.
- [ ] Grabar y revisar el video de 2 a 4 minutos, objetivo 2:45, con app antes de 0:10 y oración de valor antes de 0:30.
- [ ] Publicar el video y añadir su URL al README y a este formulario.
- [ ] Confirmar los perfiles de Stellar Passport de los tres integrantes y el plazo y zona horaria de entrega en la plataforma.
- [ ] Enviar el formulario con todos los enlaces accesibles para el jurado.
