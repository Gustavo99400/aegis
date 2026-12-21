Aegis ayuda a freelancers y clientes a cobrar y pagar trabajos por etapas, con el dinero reservado antes de empezar.

Un profesional necesita saber que hay fondos antes de entregar; su cliente necesita revisar el trabajo antes de pagar cada etapa. Aegis reúne el acuerdo, las entregas, el plazo de revisión y el comprobante en un mismo recorrido. La web actual permite probar el flujo completo sin cartera con cuentas demo y saldos simulados, y además lee el estado real de los contratos en **Stellar Testnet** por Soroban RPC (con opción de fondeo real con Freighter en Testnet).

# Aegis

| Lo primero | Dónde verlo |
| --- | --- |
| ¿Qué hace? | Acuerdos con depósito, entregas por etapas, huella local SHA-256, revisión, cobro y comprobante. |
| ¿En qué red? | Contratos Soroban en **Stellar Testnet** (`AegisCore`, `AegisSmartWallet` Passkey, `Reflector FX` y verificación `ZK BN254`). |
| App en vivo | [App publicada](https://aegis-stellar-beta.vercel.app) · [Login demo](https://aegis-stellar-beta.vercel.app/login) · [Estado RPC Testnet](https://aegis-stellar-beta.vercel.app/testnet) · [Verificador SHA-256](https://aegis-stellar-beta.vercel.app/verify). |
| Video demo | **Pendiente de grabar y publicar.** [Guion de 2:45](docs/VIDEO-DEMO.md). Aquí irá el enlace al video. |
| Contrato principal | [AegisCore en Stellar Expert Testnet](https://stellar.expert/explorer/testnet/contract/CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2) · [Registro JSON](docs/testnet-evidence.json). |
| Pitch deck | [Ocho láminas y notas, lectura de 2:50](docs/PITCH-DECK.md). |

## Probar en local

Todo el proyecto y los materiales finales están integrados en la rama principal [`main`](https://github.com/Gustavo99400/aegis). Para descargar y ejecutar la web en local (requiere Node.js y npm):

```powershell
git clone https://github.com/Gustavo99400/aegis.git
cd aegis/web
npm ci
npm run dev
```

Abre [http://localhost:3000/login](http://localhost:3000/login) (o la app desplegada en [https://aegis-stellar-beta.vercel.app/login](https://aegis-stellar-beta.vercel.app/login)). En **Cuentas de prueba**, elige Cliente (**Mateo Salgado**, `mateo@northbridge.io`), Profesional (**Camila Paredes**, `camila@estudiolima.pe`) o Árbitro (**Elena Morales**, `elena@aegis-arbitraje.org`) con un clic (clave `Aegis2026!`). No necesitas registrar una cuenta ni conectar una cartera. El servidor de desarrollo crea su clave de sesión efímera.

Para cambiar de rol, abre el **perfil de la esquina superior derecha → Cambiar de cuenta → Cuentas de prueba**. El idioma (`ES`/`EN`) y el tema (claro/oscuro) se cambian con los botones de icono junto al perfil. En las pantallas interiores, el robot guía **Luma** ofrece recorrido paso a paso y el botón **Explicar los resúmenes** (en la portada solo responde preguntas).

1. Entra como **Cliente** (`Mateo`) y crea «Identidad de Camila»: **500 USDC**, dos entregas de **250 USDC** y revisión de **60 segundos**. Conserva a Camila Paredes como la otra persona (en el paso 4 también puedes fondear un acuerdo real en Stellar Testnet usando Freighter en red TESTNET). Guarda la URL del acuerdo creado.
2. Cambia a **Profesional** (`Camila`) en el mismo navegador y vuelve a esa URL. Registra un archivo en la primera entrega. La huella SHA-256 se calcula en el equipo; el archivo no se sube. La huella permite comparar archivos bit a bit, no certifica su calidad ni su autoría.
3. Cambia a **Cliente**, aprueba la entrega y abre el comprobante: bruto 250 USDC, comisión propuesta 1,25 USDC (0,5 %), neto 248,75 USDC.
4. Como **Profesional**, registra la segunda entrega. Espera los 60 segundos reales y solicita el cobro si no hay disputa. Vencer el plazo no ejecuta el pago por sí solo; requiere una solicitud identificable (`claim_auto_release`).
5. Revisa el historial y descarga el recibo o el CSV. Para explorar una disputa, usa un acuerdo distinto y la cuenta del árbitro designado (`Elena`, `/arbiter`).

En Acuerdos (`/dashboard`), busca el nombre del proyecto para volver al caso. El índice lateral Lila filtra por estado; en móvil es un selector junto a la búsqueda. La lista muestra primero disputas, luego revisiones y acuerdos en curso, y al final los pagados. Los importes «En medio» y «Ya pagado» son los totales de todos los acuerdos en USDC, no el importe del proyecto seleccionado. [Vista actual en escritorio](brand/capturas-web/orden-acuerdos/vanguardia/light/escritorio.png) y [móvil](brand/capturas-web/orden-acuerdos/vanguardia/light/movil.png).

El estado demo se guarda en el perfil del navegador (`localStorage`) y se comparte entre sus cuentas de prueba. Las cuentas y saldos demo no representan dinero real. Detén el servidor con `Ctrl+C` al terminar.

Para probar la compilación de producción en PowerShell:

```powershell
cd web
npm run build
$env:AEGIS_SESSION_SECRET = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
npm run start
```

`next start` exige una clave privada de sesión (`AEGIS_SESSION_SECRET`) de al menos 32 caracteres. Para despliegues en producción se configura como variable privada secreta, siguiendo [web/.env.example](web/.env.example).

## Qué es real en Stellar Testnet y qué es demo local

| Parte | Alcance actual |
| --- | --- |
| Contratos Soroban | Desplegados y probados (`cargo test` 6/6): `AegisCore` (`CDJAZ6…UVY2`), `AegisSmartWallet` Passkey (`CAKKEB…O7G4`), oráculo `Reflector FX` (`CCSSOH…NV4W`) y verificación `ZK BN254`. |
| Lectura RPC en vivo | `/testnet` (`GET /api/chain/deal/[id]`) y `VLT-500` consultan `AegisCore::get_deal()` en vivo vía `@stellar/stellar-sdk`; `/verify` (`GET /api/chain/verify`) contrasta huellas SHA-256 contra el contrato en Testnet. |
| Firma Freighter Testnet | En el paso 4 de `/vaults/new`, el botón opcional firma y envía `AegisCore::create_deal(fund_now=true)` en Stellar Testnet usando `@stellar/freighter-api` con XLM nativo (SAC). |
| Flujo interactivo sin cartera | Crear acuerdos demo, registrar entregas simuladas, abrir/resolver disputas en `/arbiter`, historial y recibos corren localmente en el navegador para recorrer los 3 roles sin fricción. |
| Pendiente post-hackathon | Conectar las acciones de aprobación/disputa por cartera en el tablero, auditoría de contratos y piloto con usuarios reales. |

La comisión mostrada por el producto es del **0,5 %** (`50 bps`) del importe liberado al profesional; los reembolsos al cliente llevan **0 %**. Es la tarifa propuesta del protocolo. Las comisiones de red Stellar y los retiros mediante proveedores externos son independientes.

## Dónde entra Stellar y evidencia verificable

Soroban contiene las reglas del acuerdo: reservar fondos SEP-41, registrar entregas SHA-256/ZK y liberar cada etapa según la aprobación o una solicitud válida tras vencer el plazo (`claim_auto_release`). Stellar aporta la liquidación y el registro público verificable.

El archivo [docs/testnet-evidence.json](docs/testnet-evidence.json), generado el **19 de diciembre de 2026**, documenta las ejecuciones en **Stellar Testnet (`Test SDF Network ; September 2015`)**, incluyendo el acuerdo #1 de **500 XLM** (dos etapas de 250 XLM, aprobación en 4,85 s y cobro tras 60 s reales) y el acuerdo #2 con verificación ZK BN254:

| Recurso / Operación en Testnet | Referencia | Enlace Stellar Expert |
| --- | --- | --- |
| Contrato `AegisCore` (SEP-41 + Reflector + ZK) | `CDJAZ6…UVY2` | [Ver contrato](https://stellar.expert/explorer/testnet/contract/CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2) |
| Contrato `AegisSmartWallet` (`secp256r1` + Guardián) | `CAKKEB…O7G4` | [Ver contrato](https://stellar.expert/explorer/testnet/contract/CAKKEBZMPPCFNKPE5QLNLVS5URFB4SL5FPE3PZB7HYT3NBONNIBZO7G4) |
| Oráculo `Reflector FX` (SEP-0040, `BRL/MXN/ARS/EUR`) | `CCSSOH…NV4W` | [Ver enlace tx](https://stellar.expert/explorer/testnet/tx/5ecf2828a32446d43764a007126daf86c52100cecf35dccd95d911c5b9eadd02) |
| Deal #1 — Crear y depositar (500 XLM) | `a6cf9ed8…` | [Ver tx](https://stellar.expert/explorer/testnet/tx/a6cf9ed88261af3815e0b3385e1e101760e4d607640da6d42289c8ef8d4a21e2) |
| Deal #1 — Aprobar entrega 1 (248,75 neto + 1,25 tarifa) | `d4431b93…` | [Ver tx](https://stellar.expert/explorer/testnet/tx/d4431b93c87bde56c0beb6fb61533836e77431796decbbc927c24434068037ca) |
| Deal #1 — Cobro tras vencer plazo de 60 s (`claim_auto_release`) | `19fa2e0f…` | [Ver tx](https://stellar.expert/explorer/testnet/tx/19fa2e0ffd00434f7100201c076ce99755401ef375cab4bf8e6ecab9f7abd08b) |
| Deal #2 — Prueba ZK BN254 verificada (`zk_verified = true`) | `253d93df…` | [Ver tx](https://stellar.expert/explorer/testnet/tx/253d93dfcb660d796488104bde477b49d32821dd6833b879cf7a5a855442323d) |

Los tiempos observados dependen de las condiciones de la red y no se presentan como garantía fija.

## Validación disponible

La [validación del front](docs/FRONT-VALIDACION.md) registra compilación de producción sin errores, 56 comprobaciones de regresión, pruebas de la cabecera y del índice de acuerdos, verificación automatizada de la guía Luma y capturas en dos temas y tres tamaños. Son pruebas técnicas de la interfaz; no representan validación comercial.

La [revisión posterior de cabecera y Acuerdos](docs/FRONT-CABECERA-ACUERDOS.md) añade **30 comprobaciones funcionales correctas** sobre perfil, tema, idioma, filtros y móvil, y seis capturas de Acuerdos en ambos temas y tres tamaños. Además, los 67 pasos y resúmenes del asistente Luma pasaron verificación automatizada sin solapamiento (`0 px²`).

Para repetir las comprobaciones de la web, consulta ese documento. Para compilar y probar los contratos, con Rust, el target `wasm32v1-none` y Stellar CLI instalados:

```powershell
stellar contract build
cargo test
```

Los scripts de despliegue están en [scripts/](scripts/). No hace falta desplegar contratos para probar la web.

## Equipo

| Integrante | Trabajo en el proyecto |
| --- | --- |
| [Gustavo Alexander Flores Vera](https://github.com/Gustavo99400) | Contratos, despliegue, integración RPC/Freighter y arquitectura. |
| [Abel Luciano Aragon Alvaro](https://github.com/abeluciano) | Experiencia de uso, frontend y demo. |
| [Daniel Casas](https://github.com/DACS-SLL) | Ingeniería, diseño de interfaz, pruebas y documentación. |

## Material para la entrega

- [Pitch deck: por qué importa](docs/PITCH-DECK.md), ocho láminas con notas para 2:50.
- [Video demo: se ve funcionar](docs/VIDEO-DEMO.md), guion de 2:45 y plan de tomas. Grabación y enlace pendientes.
- [Respuestas para el formulario](docs/SUBMISSION_CONSTRUYE_TU_PUENTE.md).
- [Marca de la pinza](brand/manual-pdf/manual.html), [cabecera y acuerdos](docs/FRONT-CABECERA-ACUERDOS.md) y [comprobaciones del front](docs/FRONT-VALIDACION.md).
