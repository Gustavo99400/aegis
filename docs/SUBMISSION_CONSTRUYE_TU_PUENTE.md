# Kit Oficial de Envío — Desafío: "Construye tu puente"

> **Equipo:** Gustavo Alexander Flores Vera (`@Gustavo99400`), Abel Luciano Aragon Alvaro (`@abeluciano`) & Daniel Casas (`@DACS-SLL`)  
> **Fecha límite:** 20 de diciembre, 21:59

Este documento contiene los **textos exactos listos para copiar y pegar** en el formulario de envío de [Stellar Passport](https://demo.stellarpassport.xyz/hackathons/build-your-bridge-hackathon?tab=participate) y el guion escena por escena para el video de 3 minutos.

---

## 1. Respuestas Listas para el Formulario de Stellar Passport

### Desafío *
`Construye tu puente`

### Nombre del proyecto *
`Aegis — Bóveda Estelar`

---

### ¿Qué hace? * *(Versión en Español — Cero jerga, directa y clara)*
> Aegis protege a freelancers, agencias y compradores internacionales contra comisiones del 8%, clientes que desaparecen sin pagar (ghosting) y contracargos injustos. El cliente deposita dólares digitales (USDC) en una bóveda programable dividida por hitos; el profesional accede con la huella o rostro de su dispositivo sin usar frases semilla, sella la huella digital criptográfica de cada archivo entregado sin subirlo a ningún servidor (con opción de privacidad empresarial para no exponer detalles sensibles de su factura), visualiza el valor protegido en su moneda local y recibe su pago en ~5 segundos al aprobarse o de forma automática si el cliente no responde en el plazo acordado.

*(Versión alternativa en Inglés si prefieren enviarlo en inglés):*
> Aegis protects global freelancers, agencies, and international buyers from 8% platform fees, client ghosting, and unfair chargebacks. Clients fund digital dollars (USDC) into a programmable vault split into clear milestones; freelancers sign in with device biometrics (no seed phrases), seal a local digital fingerprint of each delivered file without uploading it anywhere (with optional enterprise privacy so sensitive invoice details stay confidential), track protected value in their local currency, and receive payout in ~5 seconds upon approval—or automatically if the client goes silent after delivery.

---

### ¿Cómo utiliza Stellar? * *(Ultra específico + Activa la Bonificación de las 4 Herramientas del Ecosistema)*

*(Versión en Español):*
> Aegis está construido nativamente sobre **Stellar Protocol 30** y **Soroban (`soroban-sdk v29`, `wasm32v1-none`)**, integrando **las 4 herramientas con bonificación del ecosistema**:
> 1. **Custodia Programable SEP-41 (`contracts/aegis_core`):** Contrato Soroban no-custodio que gestiona bóvedas multi-hito con `TokenClient` (USDC/XLM), creación de Links de Pago (`Draft -> Active`), anclaje de pruebas SHA-256 (`BytesN<32>`), liberación automática anti-ghosting basada en `env.ledger().timestamp()`, arbitraje neutral por puntos base (`0..=10,000 bps`) y reputación persistente on-chain con extensión automática de TTL.
> 2. **Passkey Kit / Smart Wallets (`contracts/aegis_smart_wallet`):** Implementación de `CustomAccountInterface` (`__check_auth`) que verifica firmas biométricas de hardware WebAuthn P-256 directamente en Soroban mediante `env.crypto().secp256r1_verify`, eliminando frases semilla e incorporando rotación por Guardián de Recuperación Social (`recover_passkey`).
> 3. **Reflector Oracle (`contracts/aegis_core/src/reflector.rs`):** Llamadas cross-contract bajo el estándar SEP-0040 (`lastprice` y `decimals`) al contrato FX de Reflector en Testnet (`CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W`) mediante `quote_milestone_fx` para auditar on-chain el poder adquisitivo de cada hito en monedas locales (PEN, COP, BRL, MXN, ARS, EUR).
> 4. **ZK en Soroban (`contracts/aegis_core/src/zk.rs`):** Verificador Groth16 nativo sobre la curva elíptica `BN254` usando las funciones host de Protocol 25/30 (`env.crypto().bn254()` — `g1_add`, `g1_mul`, `g1_is_on_curve` y `pairing_check`) en `submit_zk_milestone`, permitiendo demostrar cumplimiento confidencial de entregables sin exponer metadatos comerciales privados.
> 5. **Trustless Work Interoperability:** Proyección nativa del esquema de 5 roles de escrows multi-liberación (`service_provider`, `approver`, `release_signer`, `dispute_resolver`, `platform_address`) mediante `get_trustless_work_view`.

*(Versión en Inglés):*
> Aegis is built natively on **Stellar Protocol 30** and **Soroban (`soroban-sdk v29`, `wasm32v1-none`)**, combining **all 4 official ecosystem bonus tools**:
> 1. **SEP-41 Programmable Escrow (`contracts/aegis_core`):** Non-custodial multi-milestone vault contract using `TokenClient` (USDC/XLM), Draft Payment Links, SHA-256 `BytesN<32>` deliverable anchors, ledger-timestamp Anti-Ghosting auto-release, basis-point split arbitration, and persistent on-chain reputation with automated TTL management.
> 2. **Passkey Kit / Smart Wallets (`contracts/aegis_smart_wallet`):** Custom Soroban account implementing `CustomAccountInterface` (`__check_auth`) with native WebAuthn P-256 signature verification via `env.crypto().secp256r1_verify` and Guardian Social Recovery (`recover_passkey`).
> 3. **Reflector FX Oracle (`contracts/aegis_core/src/reflector.rs`):** SEP-0040 cross-contract calls (`lastprice`, `decimals`) to Reflector's Testnet Fiat FX Oracle (`CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W`) in `quote_milestone_fx` to compute auditable local currency equivalents (PEN, COP, BRL, MXN, ARS, EUR) on-chain.
> 4. **ZK on Soroban (`contracts/aegis_core/src/zk.rs`):** Native Groth16 verifier over `BN254` leveraging Protocol 25/30 host functions (`env.crypto().bn254()` — `g1_add`, `g1_mul`, `g1_is_on_curve`, `pairing_check`) in `submit_zk_milestone` for confidential deliverable compliance proofs.
> 5. **Trustless Work Interoperability:** Canonical 5-role Multi-Release Escrow projection (`service_provider`, `approver`, `release_signer`, `dispute_resolver`, `platform_address`) via `get_trustless_work_view`.

---

## 2. Guion Ganador para el Vídeo de Demostración (3 Minutos — YouTube)

> *"La mayoría de los jueces ven esto primero."* Manténganlo ágil, mostrando la interfaz real desde el segundo 5.

- **0:00 – 0:30 | El Dolor Real y el Anillo de Bóveda (Landing `/`)**
  - Mostrar el Hero de **Bóveda Estelar** con el **Anillo de Bóveda** interactivo.
  - *"Cobrar un proyecto desde Latinoamérica al mundo hoy cuesta ~8% en comisiones y te expone al ghosting o contracargos. Creamos Aegis: el escudo programable para pagos globales sobre Stellar Soroban."*
  - Mover el slider del comparador (\$4,800 USDC: mostrar ahorro de +\$360 frente al 8%).
- **0:30 – 1:05 | Acceso Biométrico Passkey + Crear y Fondear Bóveda (`/vaults/new`)**
  - Abrir el modal de acceso y elegir **Passkey Smart Wallet (`secp256r1`)** con huella / Windows Hello (resaltar: *"Cero frases semilla"*).
  - Completar en 20 segundos el Wizard de 4 pasos (mostrar hito arrastrable + regla de liberación automática a 5 días) y pulsar **Fondear bóveda** para que los jueces vean la **animación de la cerradura geométrica cerrándose**.
- **1:05 – 1:55 | Anclar Prueba SHA-256 + Modo ZK BN254 + Reflector FX (`/vaults/[id]`)**
  - Cambiar al rol *Soy freelancer*, mostrar el equivalente en moneda local vía **Oráculo Reflector FX (`PEN / COP / BRL`)**.
  - Abrir **Anclar prueba**, arrastrar un archivo real: mostrar cómo se genera localmente la **Huella Visual** sin subir el archivo y activar **Modo Privacidad Empresarial ZK (`Soroban BN254 Groth16`)**.
  - Mostrar en 5 segundos la página pública `/verify` dando **COINCIDE** en verde.
- **1:55 – 2:35 | Liberación en ~4,8 Segundos y Recibo Oficial**
  - Cambiar a *Soy cliente*, ver la cuenta regresiva activa y pulsar **Liberar pago**: dejar correr la animación de **4,8 segundos** donde el Anillo de Bóveda se ilumina en verde esmeralda y descargar el **Recibo Oficial**.
- **2:35 – 3:00 | Cierre Técnico para los Jueces (`Ver en blockchain` + Código Rust)**
  - Abrir la pestaña **Ver en blockchain** (mostrando las 4 integraciones: Passkey `secp256r1`, Reflector SEP-40, Trustless Work Roles y `BN254` Groth16) y mostrar en terminal `cargo test` pasando todos los tests de contratos Soroban.

---

## 3. Pasos Finales antes de Enviar

1. **Subir a GitHub público** y pegar el link en **Repositorio \***.
2. **Desplegar `web/` en Vercel** (configurando Root Directory = `web`) y pegar el link en **Demostración en vivo**.
3. **Ejecutar despliegue en Stellar Testnet:**
   ```powershell
   .\scripts\setup-testnet.ps1
   .\scripts\deploy-testnet.ps1
   ```
   y copiar los `Contract IDs` resultantes en la tabla final del `README.md`.
