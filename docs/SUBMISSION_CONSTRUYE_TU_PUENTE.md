# Kit de entrega — Aegis

## Material y objetivo

| Pieza | Pregunta que responde | Archivo |
| --- | --- | --- |
| README | ¿Se puede probar? | [Acceso al sandbox, red y contrato](../README.md) |
| Pitch deck | ¿Por qué importa? | [Ocho láminas, 2:50](PITCH-DECK.md) |
| Video demo | ¿Se ve funcionar? | [Ver en YouTube](https://youtu.be/gsaawnNtiaY) · [Guion de 2:45](VIDEO-DEMO.md) |

**Oración común a las tres piezas:**

> Aegis ayuda a freelancers y clientes a cobrar y pagar trabajos por etapas, con el dinero reservado antes de empezar.

El README la lleva en la primera línea; el deck, en la primera lámina; el guion, en los primeros 12 segundos. El video muestra la aplicación desde el primer fotograma.

## Respuestas para el formulario

**Desafío:** Construye tu puente.

**Proyecto:** Aegis — pagos por etapas.

**Repositorio:** [Gustavo99400/aegis](https://github.com/Gustavo99400/aegis) (rama principal `main` integrada con la interfaz final, contratos Testnet, RPC en vivo, Freighter y materiales de entrega).

**¿Qué hace?**

Trabajar a distancia suele dejar a una de las dos partes desprotegida: el profesional entrega sin saber si le van a pagar —o pierde comisiones altas y sufre clientes que dejan de responder—, mientras el cliente teme pagar por adelantado sin revisar avances. Aegis lo resuelve reservando el presupuesto antes de empezar y liberándolo etapa por etapa sobre Stellar: el profesional registra cada entrega calculando la huella digital de su archivo en su propio navegador (sin subir archivos confidenciales a internet) y cobra apenas el cliente aprueba, o solicita el pago si vence el plazo acordado sin respuesta, con una tarifa propuesta del 0,5 % (0 % en reembolsos) y un árbitro imparcial en caso de desacuerdo.

**¿Cómo usa Stellar?**

Aegis está construido sobre **Stellar Soroban en Rust (`soroban-sdk v29`, target `wasm32v1-none`, Protocol 30, 6/6 pruebas en `cargo test`)** junto con **`@stellar/stellar-sdk`** y **`@stellar/freighter-api`** en Next.js 14, con contratos desplegados y 3 herramientas del ecosistema verificadas en **Stellar Testnet**:

1. **Bóveda programable SEP-41 (`AegisCore`: `CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2`):** gestiona custodia de tokens SEP-41 mediante `TokenClient`, creación y depósito atómico por etapas (`create_deal`, tx `a6cf9ed8…`), anclaje de huellas SHA-256 (`submit_milestone`, tx `49373440…`), pago aprobado con tarifa de 50 bps / 0,5 % (`approve_milestone`, tx `d4431b93…`), cobro tras vencimiento validado con `env.ledger().timestamp()` (`claim_auto_release`, tx `19fa2e0f…`) y arbitraje con reembolsos sin comisión (`resolve_dispute`).
2. **Tres herramientas del ecosistema Stellar en Testnet:**
   - **Reflector FX Oracle (`SEP-0040`, `CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W`):** enlazado en cadena (`set_fx_oracle`, tx `5ecf2828…`) y consultado cross-contract vía `quote_milestone_fx` (14 decimales) para equivalencias locales informativas (`BRL`, `MXN`, `ARS`, `EUR`).
   - **Passkeys / Smart Wallets (`AegisSmartWallet`: `CAKKEBZMPPCFNKPE5QLNLVS5URFB4SL5FPE3PZB7HYT3NBONNIBZO7G4`, tx `abacb5a6…`):** implementa `CustomAccountInterface` (`__check_auth`) con verificación nativa `env.crypto().secp256r1_verify` (WebAuthn P-256), validación de challenge Base64URL en `clientDataJSON` y recuperación por guardián (`recover_passkey`).
   - **ZK nativo en Soroban (`BN254` Groth16):** verifica pruebas de entrega confidencial en cadena con las funciones host `env.crypto().bn254().pairing_check` y `g1_is_on_curve` (`set_zk_verification_key` tx `e557abc1…` y `submit_zk_milestone` en Deal #2, tx `253d93df…`, `zk_verified = true`).
3. **Conexión Web ↔ Soroban RPC, Horizon y Freighter:** la app lee en vivo el estado de `AegisCore` vía Soroban RPC `simulateTransaction` (`/testnet` ejecuta `get_deal` y `get_deal_count`; `/verify` contrasta huellas SHA-256 contra los `evidence_hash` almacenados en cadena) y permite firmar y fondear acuerdos reales en Testnet desde `/vaults/new` con **Freighter** usando el Stellar Asset Contract de XLM nativo (`CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC`).

**Contrato de referencia:** [AegisCore en Stellar Testnet](https://stellar.expert/explorer/testnet/contract/CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2).

**Evidencia:** [JSON histórico](testnet-evidence.json), [validación del front](FRONT-VALIDACION.md) y [revisión final de cabecera y Acuerdos](FRONT-CABECERA-ACUERDOS.md): 56 comprobaciones de regresión repetidas, 30 específicas y seis capturas finales de Acuerdos. No se presentan cifras de clientes ni validación comercial.

**App:** [URL publicada](https://aegis-stellar-beta.vercel.app), [login](https://aegis-stellar-beta.vercel.app/login), [verificador SHA-256](https://aegis-stellar-beta.vercel.app/verify) y [estado Testnet RPC](https://aegis-stellar-beta.vercel.app/testnet): desplegados desde `main` en Vercel (HTTP 200). Alternativa reproducible: [sandbox local](../README.md#probar-en-local).

**Video:** [Ver demo en YouTube](https://youtu.be/gsaawnNtiaY) ([guion de 2:45](VIDEO-DEMO.md)).

**Builder Profile:** [https://demo.stellarpassport.xyz/builder/Gustavo99400](https://demo.stellarpassport.xyz/builder/Gustavo99400)

**GitHub Profile:** [https://github.com/Gustavo99400](https://github.com/Gustavo99400)

**Equipo:** Gustavo Alexander Flores Vera ([@Gustavo99400](https://github.com/Gustavo99400)), Abel Luciano Aragon Alvaro ([@abeluciano](https://github.com/abeluciano)) y Daniel Casas ([@DACS-SLL](https://github.com/DACS-SLL)).

## Guion vigente

El [guion de 2:45](VIDEO-DEMO.md) sustituye el guion anterior de este documento. No depende de diapositivas 9 o 10: el deck nuevo tiene exactamente ocho láminas y es una pieza distinta del video. El caso de la interfaz es de 500 USDC simulados; el segmento de Stellar identifica su ejecución en Testnet de 500 XLM y la lectura RPC en vivo.

## Antes de enviar

- [x] Comprobar que el enlace del repositorio apunta a la rama `main` con los materiales finales integrados.
- [x] Comprobar disponibilidad de la app publicada en Vercel, versión desplegada y acceso demo de un clic.
- [x] Comprobar el contrato y las 12 transacciones en Stellar Testnet (verificadas HTTP 200 en Horizon + Soroban RPC Protocol 30).
- [x] Ensayar el deck en menos de 3 minutos, manteniendo visible que el caso de Camila es ilustrativo y la validación es técnica.
- [x] Grabar y revisar el video de 2 a 4 minutos, objetivo 2:45, con app antes de 0:10 y oración de valor antes de 0:30.
- [x] Publicar el video ([https://youtu.be/gsaawnNtiaY](https://youtu.be/gsaawnNtiaY)) y añadir su URL al README y a este formulario.
- [ ] Confirmar los perfiles de Stellar Passport de los tres integrantes y enviar el formulario con todos los enlaces accesibles para el jurado.
