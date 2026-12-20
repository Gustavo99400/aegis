<div align="center">
  <br />
  <a href="https://github.com/Gustavo99400/aegis">
    <img src="./web/public/brand/aegis-logo.svg" alt="AEGIS — Pagos Protegidos por Hitos en Stellar" width="320" />
  </a>

  <h3>Pagos protegidos por hitos en Stellar con evidencia verificable en Testnet</h3>
  <p>
    <strong>Resguarda fondos en bóvedas Soroban SEP-41 por entregas, registra la huella local SHA-256 sin subir archivos, habilita liberación tras vencimiento con iniciador identificable y verifica integraciones reales en Stellar Testnet.</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Stellar-Testnet_Desplegado-0A7A55?style=for-the-badge&logo=stellar&logoColor=white" alt="Stellar Testnet Deployed" />
    <img src="https://img.shields.io/badge/Soroban_SDK-v29_Rust_WASM-0B2620?style=for-the-badge&logo=rust&logoColor=white" alt="Soroban SDK v29" />
    <img src="https://img.shields.io/badge/Integraciones_Verificadas-3_en_Testnet-1D4ED8?style=for-the-badge" alt="3 Live Testnet Integrations" />
    <img src="https://img.shields.io/badge/Cargo_Test-6%2F6_Passing-9A5800?style=for-the-badge" alt="6/6 Tests Passing" />
    <img src="https://img.shields.io/badge/Frontend-Next.js_14_%2B_TypeScript-0B2620?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js 14" />
  </p>

  <p>
    <a href="https://aegis-stellar-beta.vercel.app"><strong>🌐 App en Vivo (Vercel)</strong></a> •
    <a href="https://aegis-stellar-beta.vercel.app/testnet"><strong>⚡ Estado Testnet + RPC</strong></a> •
    <a href="#-qué-es-real-en-testnet-y-qué-es-demo-local">Real vs Demo</a> •
    <a href="#-cómo-probarlo-en-2-minutos-jueces">Probar en 2 min</a> •
    <a href="#-evidencia-verificable-en-stellar-testnet">Contratos y Hashes</a> •
    <a href="#-inicio-rápido-y-reproducción">Reproducir</a>
  </p>
</div>

---

## 🎯 Desafío: Build Your Bridge Hackathon — *"Construye tu puente"*

> **Área:** Pagos y Remesas sobre Stellar &amp; Soroban  
> **App en vivo (Vercel):** [https://aegis-stellar-beta.vercel.app](https://aegis-stellar-beta.vercel.app) · **Lectura RPC + evidencia Testnet:** [https://aegis-stellar-beta.vercel.app/testnet](https://aegis-stellar-beta.vercel.app/testnet)  
> **Equipo:** Gustavo Alexander Flores Vera ([@Gustavo99400](https://github.com/Gustavo99400)), Abel Luciano Aragon Alvaro ([@abeluciano](https://github.com/abeluciano)) &amp; Daniel Casas ([@DACS-SLL](https://github.com/DACS-SLL))  
> **Evidencia JSON completa:** [`docs/testnet-evidence.json`](./docs/testnet-evidence.json)

---

## 🔍 Qué es real en Testnet y qué es demo local

Para total claridad ante usuarios y evaluadores:

- **Real en Stellar Testnet (en vivo desde la web y verificable en Stellar Expert):**
  1. **Contratos Soroban desplegados y probados (`cargo test` 6/6):** `AegisCore` (`CDJAZ6...UVY2`) y `AegisSmartWallet` (`CAKKEB...O7G4`), más enlace on-chain al oráculo oficial Reflector (`CCSSOH...NV4W`) y verificación ZK BN254 Groth16 (`zk_verified = true` en Deal #2).
  2. **Lectura en vivo por Soroban RPC desde la web (`@stellar/stellar-sdk`):** `GET /api/chain/deal/[id]` llama `get_deal(id)` y `get_deal_count()` mediante `simulateTransaction` (visible en `/testnet` y en el detalle de `VLT-500`), y `/verify` (`GET /api/chain/verify?hash=...`) contrasta huellas SHA-256 directamente contra los `evidence_hash` almacenados en `AegisCore`.
  3. **Fondeo real con Freighter desde la web (`@stellar/freighter-api`):** en el paso 4 de `/vaults/new`, el botón **"Fondear en Testnet con Freighter"** construye, simula y firma en Freighter una transacción real `AegisCore::create_deal(fund_now=true)` con XLM nativo (SAC) en Testnet y muestra el hash y el nuevo `Deal #` leído en vivo del contrato.
  4. **Evidencia histórica auditable:** las 5 transacciones del Deal #1 (500 XLM, incluyendo aprobación directa y vencimiento real de 60 s con `claim_auto_release`) y la prueba ZK del Deal #2 están registradas en Stellar Testnet y enlazadas a Stellar Expert.
- **Demo local (claramente rotulada en pantalla):**
  - El tablero interactivo completo (crear acuerdos sin cartera, registrar entregas simuladas, abrir/resolver disputas en `/arbiter` y las cuentas de prueba de rol) corre en el navegador (`localStorage`) con sesiones `HttpOnly` firmadas (`AEGIS_SESSION_SECRET`), sin mover dinero real ni exigir cartera para recorrer los 3 roles.

---

## ⏱️ Cómo probarlo en 2 minutos (jueces)

1. **Ver contratos reales en vivo (sin cartera):** abre [https://aegis-stellar-beta.vercel.app/testnet](https://aegis-stellar-beta.vercel.app/testnet). El bloque superior consulta `AegisCore` en Stellar Testnet en ese instante (`Deal #1` y `Deal #2`, ledger actual y `evidence_hash`), seguido de la tabla histórica con enlaces a Stellar Expert.
2. **Verificar una huella SHA-256 contra el contrato en vivo:** abre [https://aegis-stellar-beta.vercel.app/verify](https://aegis-stellar-beta.vercel.app/verify) y pulsa **"Probar huella real en Testnet (Deal #1)"** (o arrastra cualquier archivo; el archivo nunca sale del navegador). Verás la respuesta directa de Soroban RPC confirmando coincidencia en `Deal #1`.
3. **Recorrer los 3 roles en la demo interactiva:** abre [https://aegis-stellar-beta.vercel.app/login](https://aegis-stellar-beta.vercel.app/login) y entra con un clic en las cuentas de prueba (clave `Aegis2026!`):
   - **Profesional:** `camila@estudiolima.pe` (Camila Paredes)
   - **Cliente:** `mateo@northbridge.io` (Mateo Salgado)
   - **Árbitro:** `elena@aegis-arbitraje.org` (Elena Morales — acceso exclusivo a `/arbiter`)
4. **Opcional — Fondear un acuerdo real en Testnet con Freighter:** con Freighter en **TESTNET** (XLM gratis en Friendbot), entra como Cliente, abre `/vaults/new`, llega al paso 4 y pulsa **"Fondear XLM en Testnet con Freighter"**. Verás el hash real en Stellar Expert y el nuevo `Deal #` leído en vivo desde `AegisCore`.

---

## 🔗 Evidencia Verificable en Stellar Testnet

Todos los contratos e integraciones principales fueron desplegados y probados realmente sobre **Stellar Testnet (`Test SDF Network ; September 2015`)**:

| Recurso | Contract ID / Dirección en Testnet | Explorador Stellar Expert |
| :--- | :--- | :--- |
| **`AegisCore` (Bóveda SEP-41 + Reflector + ZK)** | `CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2` | [Ver contrato](https://stellar.expert/explorer/testnet/contract/CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2) |
| **`AegisSmartWallet` (Passkey `secp256r1` + Guardián)** | `CAKKEBZMPPCFNKPE5QLNLVS5URFB4SL5FPE3PZB7HYT3NBONNIBZO7G4` | [Ver contrato](https://stellar.expert/explorer/testnet/contract/CAKKEBZMPPCFNKPE5QLNLVS5URFB4SL5FPE3PZB7HYT3NBONNIBZO7G4) |
| **Oráculo Reflector FX (`SEP-0040`, oficial Testnet)** | `CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W` | [Ver contrato](https://stellar.expert/explorer/testnet/contract/CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W) |
| **Token SEP-41 utilizado en demo (Native XLM SAC)** | `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC` | [Ver activo](https://stellar.expert/explorer/testnet/contract/CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC) |
| **Cuenta Cliente (Demo Testnet)** | `GAHVK25KAU6RBVCGAV7QCDPKOYTQFXONVR65YVJGZBKG4Y3NFCYQIHQP` | [Ver cuenta](https://stellar.expert/explorer/testnet/account/GAHVK25KAU6RBVCGAV7QCDPKOYTQFXONVR65YVJGZBKG4Y3NFCYQIHQP) |
| **Cuenta Profesional / Iniciador (Demo Testnet)** | `GA3XIRHLP3ZYZGICZOLQUCXZAFYVPUP7K5WKY3FEN6KJUIPHREKEX6LE` | [Ver cuenta](https://stellar.expert/explorer/testnet/account/GA3XIRHLP3ZYZGICZOLQUCXZAFYVPUP7K5WKY3FEN6KJUIPHREKEX6LE) |
| **Árbitro / Guardián Social (Demo Testnet)** | `GAPJFACE5I6MLCBHZ3WVEROCUPF4MT3NRRRKMSGES5LZBALAFDI2YNKU` | [Ver cuenta](https://stellar.expert/explorer/testnet/account/GAPJFACE5I6MLCBHZ3WVEROCUPF4MT3NRRRKMSGES5LZBALAFDI2YNKU) |

---

## 🏆 Integraciones del Ecosistema Acreditadas

El desafío *Construye tu puente* otorga bonificación por integrar **dos o más** herramientas del ecosistema Stellar. Aegis presenta **tres integraciones probadas en vivo en Stellar Testnet**, diferenciando claramente qué está verificado en red y cuál es el alcance exacto de cada mecanismo:

### 1. Reflector FX Oracle (`SEP-0040`) — Consulta Real en Testnet
- **Enlace on-chain (`set_fx_oracle`):** Tx [`5ecf2828...`](https://stellar.expert/explorer/testnet/tx/5ecf2828a32446d43764a007126daf86c52100cecf35dccd95d911c5b9eadd02) (Ledger `#6335079`).
- **Consulta cross-contract verificada (`AegisCore::quote_milestone_fx` sobre Deal #1, Hito 0 = 250 unidades, `decimals = 14`, fecha del precio: `2026-12-19T18:00:00.000Z`):**

| Par en Reflector Testnet | Precio Unitario (USD) | Equivalente Informativo (250) | Fecha del Precio (UTC) |
| :--- | :---: | :---: | :---: |
| **`BRL / USD`** | `$0.176320` | `1,417.88 BRL` | `2026-12-19 18:00:00Z` |
| **`MXN / USD`** | `$0.050028` | `4,997.17 MXN` | `2026-12-19 18:00:00Z` |
| **`ARS / USD`** | `$0.000616` | `405,735.75 ARS` | `2026-12-19 18:00:00Z` |
| **`EUR / USD`** | `$1.070400` | `233.56 EUR` | `2026-12-19 18:00:00Z` |

> **Nota importante:** Esta cotización es **informativa** para mostrar equivalencia local de referencia; **no equivale a un retiro bancario directo** ni incluye tarifas de proveedores externos de conversión a moneda fiduciaria.

### 2. Smart Wallet Passkey (`secp256r1` WebAuthn + Guardián) — Desplegado en Testnet
- **Contrato en vivo:** [`CAKKEBZMPPCFNKPE5QLNLVS5URFB4SL5FPE3PZB7HYT3NBONNIBZO7G4`](https://stellar.expert/explorer/testnet/contract/CAKKEBZMPPCFNKPE5QLNLVS5URFB4SL5FPE3PZB7HYT3NBONNIBZO7G4) · Tx despliegue: [`abacb5a6...`](https://stellar.expert/explorer/testnet/tx/abacb5a60e655f4ba85fbebf1d33911628017ca56056876ec9e1a2cab37466f1) (Ledger `#6335958`).
- **Implementación:** [`contracts/aegis_smart_wallet/src/lib.rs`](./contracts/aegis_smart_wallet/src/lib.rs) implementa `CustomAccountInterface` (`__check_auth`) con verificación nativa `env.crypto().secp256r1_verify`, validación Base64URL anti-replay sobre `clientDataJSON` y rotación de clave por Guardián (`recover_passkey`), verificado con llave real `p256::ecdsa` en `cargo test` y flujo WebAuthn (`ES256`) en [`web/src/lib/webauthn-passkey.ts`](./web/src/lib/webauthn-passkey.ts).

### 3. ZK en Soroban (`BN254` Groth16 Nativo) — Verificado On-Chain en Testnet
- **Configuración de Verification Key (`set_zk_verification_key`):** Tx [`e557abc1...`](https://stellar.expert/explorer/testnet/tx/e557abc1a4fa2400f0c4080f470ea134fa8cbf5d4959b91ea30d45c6e8596877) (Ledger `#6335960`).
- **Prueba verificada en vivo (`submit_zk_milestone` en Deal #2):** Tx [`253d93df...`](https://stellar.expert/explorer/testnet/tx/253d93dfcb660d796488104bde477b49d32821dd6833b879cf7a5a855442323d) (Ledger `#6335983`, **3,17 s observados**, `zk_verified = true`).
- **Afirmación exacta y datos públicos:** [`contracts/aegis_core/src/zk.rs`](./contracts/aegis_core/src/zk.rs) verifica `e(-A, B) · e(α, β) · e(IC₀ + s·IC₁, γ) · e(C, δ) = 1` mediante `env.crypto().bn254().pairing_check` con entrada pública `public_commitment = 0x00...05` vinculada a `deal_id = 2, milestone_index = 0`. **Alcance:** demuestra conocimiento de un testigo consistente con el compromiso público sin revelar metadatos privados; **no certifica la calidad subjetiva del trabajo**.

> **Nota de transparencia sobre Trustless Work:** `AegisCore::get_trustless_work_view` expone una proyección de datos compatible con el esquema multi-rol (`service_provider`, `approver`, `release_signer`, `dispute_resolver`, `platform_address`), pero **no se afirma como integración oficial con la API externa de Trustless Work**.

---

## 💸 Flujo Completo Ejecutado en Testnet (Deal #1 — 500 XLM)

Siguiendo un único acuerdo de **500 unidades en 2 entregas de 250** con ventana de prueba corta de **60 segundos** (para demostrar tanto aprobación directa como vencimiento real del plazo en cadena):

| Paso | Función Invocada | Iniciador de la Transacción | Ledger / UTC | Tiempo Observado | Hash en Stellar Expert |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **1. Acuerdo + Depósito** | `create_deal` (`fund_now=true`, 500 XLM) | Cliente (`GAHVK...IHQP`) | `#6335961` · `18:04:20Z` | `4,97 s` | [`a6cf9ed8...`](https://stellar.expert/explorer/testnet/tx/a6cf9ed88261af3815e0b3385e1e101760e4d607640da6d42289c8ef8d4a21e2) |
| **2. Entrega 1 (SHA-256)** | `submit_milestone` (`index=0`) | Profesional (`GA3XI...X6LE`) | `#6335963` · `18:04:30Z` | `7,62 s` | [`49373440...`](https://stellar.expert/explorer/testnet/tx/493734400ed995ec9552938695f6db8d4ccfbadb9da2962eee13a7e421b9fcf2) |
| **3. Pago Aprobado** | `approve_milestone` (`248,75` neto + `1,25` tarifa propuesta 0,5%) | Cliente (`GAHVK...IHQP`) | `#6335964` · `18:04:35Z` | **`4,85 s`** | [`d4431b93...`](https://stellar.expert/explorer/testnet/tx/d4431b93c87bde56c0beb6fb61533836e77431796decbbc927c24434068037ca) |
| **4. Entrega 2 (Plazo 60 s)** | `submit_milestone` (`index=1`) | Profesional (`GA3XI...X6LE`) | `#6335965` · `18:04:40Z` | `4,77 s` | [`f78d9ddb...`](https://stellar.expert/explorer/testnet/tx/f78d9ddbffb980e60a7818bbd7116dede3a6a798549ec7a1d1891fb37e09a5ca) |
| **5. Liberación tras Vencimiento** | `claim_auto_release` (tras esperar >60 s reales) | **Profesional — iniciador identificable** (`GA3XI...X6LE`) | `#6335980` · `18:05:55Z` | `11,73 s` | [`19fa2e0f...`](https://stellar.expert/explorer/testnet/tx/19fa2e0ffd00434f7100201c076ce99755401ef375cab4bf8e6ecab9f7abd08b) |

Estado final verificado on-chain: `Deal #1 -> Completed (status = 2)`.

---

## 📌 Precisión y Alcance Técnico

Para evitar afirmaciones imprecisas frente a usuarios y evaluadores, Aegis documenta explícitamente:
1. **El plazo necesita una transacción con iniciador identificable:** Los contratos en Soroban no ejecutan transferencias sin una transacción. Tras vencer el plazo acordado sin disputa, la cuenta del profesional (o un servicio relayer autorizado) envía `claim_auto_release`, y el contrato verifica `env.ledger().timestamp() >= submitted_at + auto_release_secs` antes de transferir.
2. **Qué acredita la huella local SHA-256:** El archivo se procesa localmente en el navegador y nunca se sube. La huella acredita coincidencia exacta byte a byte con el archivo entregado y su fecha de registro; no certifica calidad subjetiva.
3. **Tarifa propuesta y costos separados:** `0,5%` (`50 bps`) es la **tarifa propuesta del protocolo** al liberar un hito (reembolsos al cliente: `0%`), independiente de la comisión mínima de red Stellar y de cualquier tarifa externa de retiro bancario o conversión. Las comparativas en la web permiten ajustar escenarios concretos (`5%`, `8%`, `10%`).
4. **Tiempos de confirmación:** Los tiempos dependen de las condiciones de la red Stellar; en nuestra ejecución en Testnet se observaron entre **3,17 s y 11,73 s** (aprobación de pago: **4,85 s**).

---

## 🏗️ Arquitectura

```mermaid
flowchart TB
    subgraph WEB["🖥️ Interfaz Web Aegis (Next.js 14 · ES/EN · Oscuro & Claro)"]
        W1["Demo Interactiva 3 Roles + Fondeo Real Freighter (/vaults/new)"]
        W2["Lectura en Vivo /api/chain/deal + Verificador /verify + Panel /testnet"]
    end

    subgraph TESTNET["⚡ Stellar Testnet (Contratos Desplegados)"]
        C1["AegisCore (CDJAZ6...UVY2)<br/>SEP-41 Multi-Hito · Plazo claim_auto_release · ZK BN254"]
        C2["AegisSmartWallet (CAKKEB...O7G4)<br/>CustomAccountInterface · secp256r1_verify + Guardián"]
        C3["Reflector FX Oracle (CCSSOH...NV4W)<br/>SEP-0040 · BRL · MXN · ARS · EUR (14 decimales)"]
    end

    W1 -->|Freighter create_deal + fund_now| C1
    W2 -->|Soroban RPC get_deal / verify| C1
    C2 -->|Autorización Passkey P-256| C1
    C1 -->|quote_milestone_fx| C3
```

---

## 🚀 Inicio Rápido y Reproducción

### 1. Compilar los 3 contratos WASM y ejecutar todas las pruebas (`6/6 PASS`)
```bash
stellar contract build
cargo test
```

### 2. Reproducir el despliegue y ciclo completo en Stellar Testnet
```bash
node scripts/run-testnet-e2e.mjs
```
Genera las cuentas de prueba, despliega contratos, ejecuta el flujo de 500 XLM (incluyendo el plazo real de 60 s y la verificación ZK BN254) y guarda todos los hashes en [`docs/testnet-evidence.json`](./docs/testnet-evidence.json).

### 3. Ejecutar la aplicación web localmente
```bash
cd web
npm install
npm run dev
```
Abre **http://localhost:3000** (y **http://localhost:3000/testnet** para consultar el RPC de Stellar Testnet en vivo y abrir cada transacción en Stellar Expert).

---

## 👥 Equipo

| Miembro | GitHub | Rol |
| :--- | :--- | :--- |
| **Gustavo Alexander Flores Vera** | [@Gustavo99400](https://github.com/Gustavo99400) | Captain · Smart Contracts Soroban, Despliegue Testnet &amp; Arquitectura |
| **Abel Luciano Aragon Alvaro** | [@abeluciano](https://github.com/abeluciano) | Captain · Diseño UX/UI, Frontend &amp; Flujo Demo |
| **Daniel Casas** | [@DACS-SLL](https://github.com/DACS-SLL) | Core Team · Ingeniería, Pruebas &amp; Documentación |

---

<div align="center">
  <p>Construido para el <strong>Build Your Bridge Hackathon</strong> sobre <strong>Stellar &amp; Soroban</strong> · Licencia <a href="./LICENSE">MIT</a></p>
</div>
