<div align="center">
  <br />
  <a href="https://github.com/Gustavo99400/aegis">
    <img src="./web/public/brand/aegis-logo.svg" alt="AEGIS — Pagos Protegidos sobre Stellar Soroban" width="320" />
  </a>

  <h3>El escudo programable para pagos globales por entregas sobre Stellar &amp; Soroban</h3>
  <p>
    <strong>Resguarda pagos en USDC por hitos, verifica entregas sin subir tus archivos a internet, protege contra el silencio con liberación automática por tiempo y liquida en ~4,8 segundos con solo 0,5% de comisión.</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Stellar-Protocol%2030-22D3EE?style=for-the-badge&logo=stellar&logoColor=white" alt="Stellar Protocol 30" />
    <img src="https://img.shields.io/badge/Soroban_SDK-v29_Rust_WASM-5B6CFF?style=for-the-badge&logo=rust&logoColor=white" alt="Soroban SDK v29" />
    <img src="https://img.shields.io/badge/Ecosystem_Bonus-4%2F4_Integraciones-F5B84B?style=for-the-badge" alt="4/4 Ecosystem Tools" />
    <img src="https://img.shields.io/badge/Smart_Contract_Tests-6%2F6_Passing-34D399?style=for-the-badge" alt="6/6 Tests Passing" />
    <img src="https://img.shields.io/badge/Frontend-Next.js_14_%2B_TypeScript-0B1020?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js 14" />
  </p>

  <p>
    <a href="#-el-problema-que-resolvemos">El Problema</a> •
    <a href="#-4-de-4-herramientas-del-ecosistema-stellar-bonificación-completa">4/4 Integraciones Stellar</a> •
    <a href="#-arquitectura-del-sistema">Arquitectura</a> •
    <a href="#-experiencia-de-usuario-diseñada-para-todos">Experiencia UX</a> •
    <a href="#-inicio-rápido">Inicio Rápido</a> •
    <a href="#-equipo">Equipo</a>
  </p>
</div>

---

## 🎯 Desafío: Build Your Bridge Hackathon — *"Construye tu puente"*

> **Categoría:** Pagos y Remesas + Infraestructura Programable en Stellar  
> **Equipo:** Gustavo Alexander Flores Vera ([@Gustavo99400](https://github.com/Gustavo99400)), Abel Luciano Aragon Alvaro ([@abeluciano](https://github.com/abeluciano)) &amp; Daniel Casas ([@DACS-SLL](https://github.com/DACS-SLL))

---

## 💡 El Problema que Resolvemos

Freelancers, estudios y empresas de Latinoamérica que trabajan con clientes internacionales pierden dinero y tranquilidad todos los días por tres fallas estructurales:

| Problema Actual | Impacto Real | Cómo lo Resuelve **AEGIS** |
| :--- | :--- | :--- |
| **Comisiones abusivas (~8%)** | Plataformas tradicionales retienen entre 5% y 10% más spreads cambiarios y días de espera bancaria. | **Comisión transparente del 0,5%** sobre Stellar SEP-41 con liquidación global en **~4,8 segundos** (reembolsos con **0%** de comisión). |
| **Clientes que desaparecen (*Ghosting*)** | Entregas el trabajo completo y la aprobación tarda semanas o nunca llega. | **Protección Anti-Ghosting por Tiempo:** al registrar una entrega inicia una cuenta regresiva acordada en el contrato; si no hay respuesta ni disputa, el pago se libera automáticamente. |
| **Contracargos injustos y exposición de archivos** | Disputas sin prueba verificable de entrega o plataformas que almacenan archivos confidenciales. | **Sello SHA-256 Local + Privacidad ZK (`BN254`):** el archivo nunca sale del dispositivo; solo su huella digital (o prueba Groth16 confidencial) se ancla en Soroban. |
| **Barrera técnica y frases semilla** | Usuarios cotidianos abandonan herramientas cripto al ver palabras técnicas o 24 palabras semilla. | **Passkey Smart Wallet (`secp256r1`) + Asistente Guía Paso a Paso:** acceso biométrico (huella/rostro), montos en moneda local y un bot interactivo que guía de inicio a fin. |

---

## 🏆 4 de 4 Herramientas del Ecosistema Stellar (Bonificación Completa)

**Aegis** integra en código real y probado **las cuatro herramientas oficiales con bonificación** del ecosistema Stellar:

| # | Herramienta del Ecosistema | Implementación Real en Aegis | Evidencia en Código |
| :-: | :--- | :--- | :--- |
| **1** | **Passkey Kit / Smart Wallets (`secp256r1`)** | Cuenta inteligente Soroban (`CustomAccountInterface` / `__check_auth`) que valida firmas WebAuthn P-256 nativamente con `env.crypto().secp256r1_verify`, protección anti-replay Base64URL y rotación por Guardián de Recuperación Social (`recover_passkey`). | [`contracts/aegis_smart_wallet/src/lib.rs`](./contracts/aegis_smart_wallet/src/lib.rs) <br/> [`web/src/lib/webauthn-passkey.ts`](./web/src/lib/webauthn-passkey.ts) |
| **2** | **Reflector FX Oracle (`SEP-0040`)** | Llamadas *cross-contract* (`lastprice`, `decimals`) mediante `quote_milestone_fx` contra el oráculo FX de Reflector en Testnet (`CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W`) para mostrar equivalencias auditables en **PEN, COP, BRL, MXN, ARS y EUR**. | [`contracts/aegis_core/src/reflector.rs`](./contracts/aegis_core/src/reflector.rs) <br/> [`contracts/mock_reflector/src/lib.rs`](./contracts/mock_reflector/src/lib.rs) |
| **3** | **ZK en Soroban (`Protocol 25/30 BN254`)** | Verificador **Groth16** nativo sobre curva elíptica `BN254` usando las funciones host de Protocol 25/30 (`env.crypto().bn254()` — `g1_add`, `g1_mul`, `g1_is_on_curve`, `pairing_check`) en `submit_zk_milestone` para certificar entregas confidenciales sin revelar metadatos privados. | [`contracts/aegis_core/src/zk.rs`](./contracts/aegis_core/src/zk.rs) <br/> [`contracts/aegis_core/src/test.rs`](./contracts/aegis_core/src/test.rs) |
| **4** | **Trustless Work Interoperability** | Proyección canónica de los 5 roles de escrows multi-liberación (`service_provider`, `approver`, `release_signer`, `dispute_resolver`, `platform_address`) expuesta directamente en `get_trustless_work_view`. | [`contracts/aegis_core/src/types.rs`](./contracts/aegis_core/src/types.rs) <br/> [`contracts/aegis_core/src/lib.rs`](./contracts/aegis_core/src/lib.rs) |

---

## 🏗️ Arquitectura del Sistema

```mermaid
flowchart TB
    subgraph UI["🖥️ Interfaz Web Aegis (Next.js 14 · ES/EN · Oscuro & Claro)"]
        A1["Acceso Biométrico Passkey<br/>(WebAuthn P-256 sin semilla)"]
        A2["Anillo de Bóveda + Wizard 4 Pasos<br/>+ Bot Guía Paso a Paso"]
        A3["Sello Local SHA-256 + Verificador Público<br/>(El archivo nunca sale del dispositivo)"]
    end

    subgraph SOROBAN["⚡ Stellar Protocol 30 · Contratos Soroban (Rust / WASM)"]
        C1["aegis_smart_wallet.wasm (8.9 KB)<br/>CustomAccountInterface · secp256r1_verify<br/>+ Guardián de Recuperación Social"]
        C2["aegis_core.wasm (32.3 KB)<br/>Bóveda Multi-Hito SEP-41 · Anti-Ghosting Timelock<br/>Disputas por Puntos Base · Reputación On-Chain"]
        C3["Módulo ZK BN254 Groth16<br/>pairing_check Nativo Protocol 25/30"]
        C4["Esquema Trustless Work<br/>Proyección Canónica 5 Roles"]
    end

    subgraph ECOSYSTEM["🌐 Infraestructura Ecosistema Stellar"]
        E1["Tokens SEP-41<br/>USDC / EURC / XLM"]
        E2["Oráculo Reflector SEP-0040<br/>Tasas FX PEN · COP · BRL · MXN · ARS · EUR"]
    end

    A1 -->|Firma biométrica P-256| C1
    C1 -->|Autoriza transacciones| C2
    A2 -->|Crear / Fondear / Liberar| C2
    A3 -->|Hash BytesN&lt;32&gt; o Prueba ZK| C3
    C3 --> C2
    C2 <-->|Custodia no-custodia| E1
    C2 <-->|quote_milestone_fx| E2
    C2 --> C4
```

---

## ✨ Experiencia de Usuario Diseñada para Todos

Creamos la interfaz pensando en **personas reales** (freelancers, diseñadores, agencias y compradores), ocultando la complejidad técnica detrás de una experiencia limpia, elegante e intuitiva:

- **🤖 Bot Guía Paso a Paso Integrado (`AegisGuideBot`):** Disponible en toda la web con una **Ruta Interactiva de 5 Pasos** (que detecta tu progreso en tiempo real y te lleva directo a cada acción), **consejero contextual** según la pantalla abierta y chat de dudas en lenguaje cotidiano.
- **💍 Anillo de Bóveda (`VaultRing`) y Huella Visual (`HashIdenticon`):** Identifica de un vistazo el estado de cada entrega (resguardado en ámbar, entrega registrada en cian, pagado en esmeralda, en conversación en coral) y reconoce cada archivo por su sello geométrico único.
- **🎨 Identidad Visual Propia:** Logotipo vectorial exclusivo (*El Escudo Orbital*), favicon SVG y colección de **22 iconos duotono personalizados** (`AegisIcons.tsx`) con modo oscuro espacial (`#05070F`) y modo claro completo.
- **🌎 Bilingüe (`ES` / `EN`) y Multi-Moneda LATAM:** Alterna idioma al instante y consulta tus saldos en **Soles (PEN), Pesos Colombianos (COP), Reales (BRL), Pesos Mexicanos (MXN), Pesos Argentinos (ARS) o Euros (EUR)**.
- **⚡ Celebración de Pago en ~4,8 Segundos y Recibos Oficiales:** Contador real de liquidación, recibo descargable con sello SVG e historial exportable a CSV.

---

## 🧪 Contratos Soroban Verificados (Build WASM & Suite de Tests)

Todos los contratos compilan a `wasm32v1-none` con **0 advertencias** mediante `stellar contract build` y pasan **100% de sus pruebas unitarias e integrales**:

| Contrato | Tamaño WASM Optimizado | Funciones Exportadas | Pruebas Unitarias |
| :--- | :---: | :---: | :---: |
| **`aegis_core`** (`contracts/aegis_core`) | `32,368 bytes` | `29` | **5 / 5 PASS** |
| **`aegis_smart_wallet`** (`contracts/aegis_smart_wallet`) | `8,989 bytes` | `6` | **1 / 1 PASS** |
| **`mock_reflector`** (`contracts/mock_reflector`) | `2,332 bytes` | `3` | Integrado en `aegis_core` |

**Casos cubiertos en `cargo test`:**
1. `test_initialize_and_admin_controls` — Inicialización, control de comisiones y seguridad administrativa.
2. `test_atomic_funded_deal_and_milestone_approvals` — Ciclo atómico de fondeo SEP-41, anclaje SHA-256, liberación con 0,5% de comisión y reputación on-chain.
3. `test_reflector_fx_cross_contract_quote_and_trustless_work_roles` — Consulta cross-contract SEP-0040 FX (`PEN`, `COP`, `BRL`) + verificación de los 5 roles de Trustless Work.
4. `test_protocol_25_30_bn254_groth16_zk_milestone_verification` — Verificación real de `pairing_check` BN254 Groth16 (prueba válida aceptada, prueba manipulada rechazada con `Error(Contract, #25)`).
5. `test_anti_ghosting_timelock_and_dispute_split` — Liberación automática tras expirar ventana temporal + resolución proporcional por puntos base con reembolso de 0% comisión.
6. `test_webauthn_passkey_auth_and_guardian_recovery` — Firma criptográfica real `p256::ecdsa` verificada en `__check_auth` + recuperación por guardián social.

---

## 📂 Estructura del Repositorio

```text
├── Cargo.toml                         # Workspace Rust (soroban-sdk v29)
├── contracts/
│   ├── aegis_core/                    # Bóveda multi-hito SEP-41 + Reflector FX + ZK BN254 + Trustless Work
│   ├── aegis_smart_wallet/            # Smart Wallet biométrica WebAuthn secp256r1 + Guardián
│   └── mock_reflector/                # Oráculo SEP-0040 determinista para pruebas locales
├── web/                               # Aplicación Web Next.js 14 + Tailwind + Framer Motion
│   ├── public/brand/                  # Logotipo oficial SVG (aegis-logo.svg, aegis-mark.svg)
│   └── src/
│       ├── app/                       # Portada, Panel, Wizard 4 pasos, Detalle, Verificador, Recibos, Ajustes
│       ├── components/                # AegisGuideBot, VaultRing, HashIdenticon, Brand Logo & 22 Iconos
│       ├── context/                   # Estado global, Idioma ES/EN y Tema Oscuro/Claro
│       └── lib/                       # WebCrypto SHA-256, WebAuthn Passkey, Reflector FX
├── scripts/
│   ├── build-and-test.ps1             # Compila WASM + ejecuta toda la suite de tests Rust
│   ├── setup-testnet.ps1              # Crea y fondea identidades en Stellar Testnet (Friendbot)
│   └── deploy-testnet.ps1             # Despliega contratos y enlaza Reflector FX Testnet
└── docs/
    ├── HACKATHON_PLAYBOOK.md          # Arquitectura y criterios del hackathon
    └── SUBMISSION_CONSTRUYE_TU_PUENTE.md  # Kit oficial de presentación y guion demo
```

---

## 🚀 Inicio Rápido

### Prerrequisitos
- **Node.js 20+** y `npm`
- **Rust 1.84+** con target `wasm32v1-none` (`rustup target add wasm32v1-none`)
- **Stellar CLI (`stellar` v22+ / v30)**

### 1. Ejecutar la Aplicación Web Localmente
```bash
cd web
npm install
npm run dev
```
Abre **http://localhost:3000** y pulsa el botón flotante **«Asistente · Paso a paso»** para recorrer toda la aplicación guiado de principio a fin.

### 2. Compilar Contratos Soroban y Ejecutar Pruebas
```bash
# Compilar los 3 contratos a WASM (target/wasm32v1-none/release/*.wasm)
stellar contract build

# Ejecutar toda la suite de pruebas (aegis_core + aegis_smart_wallet)
cargo test
```

*(En Windows PowerShell también puedes ejecutar `.\scripts\build-and-test.ps1`).*

### 3. Desplegar en Stellar Testnet (Opcional)
```powershell
.\scripts\setup-testnet.ps1
.\scripts\deploy-testnet.ps1
```
El script despliega `aegis_core.wasm`, inicializa comisiones, vincula el **Oráculo Reflector FX oficial de Testnet** (`CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W`) y sube el bytecode de `aegis_smart_wallet.wasm`.

---

## 👥 Equipo

| Miembro | GitHub | Rol |
| :--- | :--- | :--- |
| **Gustavo Alexander Flores Vera** | [@Gustavo99400](https://github.com/Gustavo99400) | Captain · Smart Contracts Soroban, Arquitectura &amp; Producto |
| **Abel Luciano Aragon Alvaro** | [@abeluciano](https://github.com/abeluciano) | Captain · Diseño UX/UI, Frontend &amp; Integraciones Stellar |
| **Daniel Casas** | [@DACS-SLL](https://github.com/DACS-SLL) | Core Team · Ingeniería, Desarrollo &amp; Integraciones |

---

<div align="center">
  <p>Construido con dedicación desde Latinoamérica para el <strong>Build Your Bridge Hackathon</strong> sobre <strong>Stellar &amp; Soroban</strong>.</p>
  <p>Licencia <a href="./LICENSE">MIT</a></p>
</div>
