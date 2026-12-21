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

**Repositorio:** [Gustavo99400/aegis](https://github.com/Gustavo99400/aegis) (rama principal `main` integrada con la interfaz final, contratos Testnet, RPC en vivo, Freighter y materiales de entrega).

**¿Qué hace?**

Aegis ayuda a freelancers y clientes a cobrar y pagar trabajos por etapas, con el dinero reservado antes de empezar. Reúne el acuerdo, las entregas, la revisión y el comprobante en un recorrido guiado. El profesional calcula una huella local SHA-256 de su archivo sin subirlo; el cliente puede aprobar una etapa o abrir disputa, y el profesional puede solicitar el cobro al vencer el plazo sin disputa (el plazo por sí solo no ejecuta un pago). La web permite recorrer los tres roles (Cliente, Profesional y Árbitro) con cuentas demo sin registro ni cartera, consultar el estado real en Stellar Testnet por Soroban RPC y fondear opcionalmente un acuerdo real en Testnet con Freighter.

**¿Cómo usa Stellar?**

Aegis utiliza **Stellar Soroban (`soroban-sdk v29`, `wasm32v1-none`)**, **`@stellar/stellar-sdk`** y **`@stellar/freighter-api`**, con contratos desplegados y probados (`cargo test` 6/6) en **Stellar Testnet**:

1. **Bóveda por etapas SEP-41 (`AegisCore` — `CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2`):** Custodia fondos por entregas (`create_deal` tx `a6cf9ed8…`), registra huellas SHA-256 (`submit_milestone` tx `49373440…`), aprueba pagos con tarifa propuesta del 0,5 % (`approve_milestone` tx `d4431b93…`, 4,85 s observados) y permite solicitar el cobro tras vencer un plazo real de 60 s (`claim_auto_release` tx `19fa2e0f…`).
2. **Conexión directa desde la web a Testnet:** `/testnet` (`GET /api/chain/deal/[id]`) y `VLT-500` consultan `AegisCore::get_deal()` en vivo vía Soroban RPC, `/verify` (`GET /api/chain/verify`) contrasta huellas SHA-256 contra los hashes almacenados en cadena, y el paso 4 de `/vaults/new` permite fondear un acuerdo real en Testnet firmando `create_deal(fund_now=true)` con **Freighter** (XLM nativo SAC).
3. **Reflector FX Oracle SEP-0040 (`CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W`):** Enlazado on-chain (`set_fx_oracle` tx `5ecf2828…`) y consultado cross-contract vía `quote_milestone_fx` como referencia informativa local.
4. **Smart Wallet Passkey (`AegisSmartWallet` — `CAKKEBZMPPCFNKPE5QLNLVS5URFB4SL5FPE3PZB7HYT3NBONNIBZO7G4`):** `CustomAccountInterface` (`__check_auth`) con `secp256r1_verify` (WebAuthn P-256) y recuperación por guardián (`recover_passkey`).
5. **ZK en Soroban (`BN254` Groth16):** Verificación nativa mediante `env.crypto().bn254().pairing_check` ejecutada en vivo en Testnet (`submit_zk_milestone` tx `253d93df…`, `zk_verified = true`).

**Contrato de referencia:** [AegisCore en Stellar Testnet](https://stellar.expert/explorer/testnet/contract/CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2).

**Evidencia:** [JSON histórico](testnet-evidence.json), [validación del front](FRONT-VALIDACION.md) y [revisión final de cabecera y Acuerdos](FRONT-CABECERA-ACUERDOS.md): 56 comprobaciones de regresión repetidas, 30 específicas y seis capturas finales de Acuerdos. No se presentan cifras de clientes ni validación comercial.

**App:** [URL publicada](https://aegis-stellar-beta.vercel.app), [login](https://aegis-stellar-beta.vercel.app/login), [verificador SHA-256](https://aegis-stellar-beta.vercel.app/verify) y [estado Testnet RPC](https://aegis-stellar-beta.vercel.app/testnet): desplegados desde `main` en Vercel (HTTP 200). Alternativa reproducible: [sandbox local](../README.md#probar-en-local).

**Video:** pendiente de grabar y publicar. Pegar aquí una URL accesible sin pedir permisos una vez revisado el montaje del [guion vigente](VIDEO-DEMO.md).

**Equipo:** Gustavo Alexander Flores Vera ([@Gustavo99400](https://github.com/Gustavo99400)), Abel Luciano Aragon Alvaro ([@abeluciano](https://github.com/abeluciano)) y Daniel Casas ([@DACS-SLL](https://github.com/DACS-SLL)).

## Guion vigente

El [guion de 2:45](VIDEO-DEMO.md) sustituye el guion anterior de este documento. No depende de diapositivas 9 o 10: el deck nuevo tiene exactamente ocho láminas y es una pieza distinta del video. El caso de la interfaz es de 500 USDC simulados; el segmento de Stellar identifica su ejecución en Testnet de 500 XLM y la lectura RPC en vivo.

## Antes de enviar

- [x] Comprobar que el enlace del repositorio apunta a la rama `main` con los materiales finales integrados.
- [x] Comprobar disponibilidad de la app publicada en Vercel, versión desplegada y acceso demo de un clic.
- [ ] Comprobar el contrato y las transacciones del registro histórico antes de grabar; si el explorador no los conserva, mostrar el JSON fechado y explicarlo.
- [ ] Ensayar el deck en menos de 3 minutos, manteniendo visible que el caso de Camila es ilustrativo y la validación es técnica.
- [ ] Grabar y revisar el video de 2 a 4 minutos, objetivo 2:45, con app antes de 0:10 y oración de valor antes de 0:30.
- [ ] Publicar el video y añadir su URL al README y a este formulario.
- [ ] Confirmar los perfiles de Stellar Passport de los tres integrantes y el plazo y zona horaria de entrega en la plataforma.
- [ ] Enviar el formulario con todos los enlaces accesibles para el jurado.
