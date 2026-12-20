# Kit Oficial de Envío — Desafío: "Construye tu puente"

> **Equipo:** Gustavo Alexander Flores Vera (`@Gustavo99400`), Abel Luciano Aragon Alvaro (`@abeluciano`) & Daniel Casas (`@DACS-SLL`)  
> **Fecha límite:** 20 de diciembre, 21:59 (confirmar zona horaria en Stellar Passport)

---

## 1. Respuestas Listas para el Formulario de Stellar Passport

### Desafío *
`Construye tu puente`

### Nombre del proyecto *
`Aegis — Pagos Protegidos por Hitos`

### Repositorio *
`https://github.com/Gustavo99400/aegis`

### Demostración en vivo
`https://aegis-stellar-beta.vercel.app`  
*(Panel de evidencia verificable en Stellar Testnet: `https://aegis-stellar-beta.vercel.app/testnet`)*

---

### ¿Qué hace? * *(Claro, directo y preciso — sin afirmaciones exageradas)*
> Aegis reduce la incertidumbre al pagar y cobrar trabajos por etapas entre freelancers y clientes internacionales. El cliente deposita el monto acordado en una bóveda sobre Stellar dividida por entregas; el profesional registra la huella digital local (SHA-256) de cada archivo sin subirlo a ningún servidor —acreditando coincidencia exacta y fecha de entrega— y el pago se libera al aprobarse el hito o mediante una transacción de solicitud (`claim_auto_release`) iniciada por la cuenta del profesional si vence el plazo acordado sin respuesta ni disputa. La tarifa propuesta del protocolo es de 0,5% al liberar un hito (aparte de las comisiones de red y de retiro bancario externo) y muestra cotizaciones informativas en moneda local con el oráculo Reflector.

---

### ¿Cómo utiliza Stellar? * *(Específico y respaldado con IDs, lectura RPC y firma Freighter reales en Testnet)*
> Aegis está construido sobre **Stellar Soroban (`soroban-sdk v29`, `wasm32v1-none`)** y **`@stellar/stellar-sdk` + `@stellar/freighter-api`** en la aplicación web, con **3 contratos compilados, 6/6 tests en `cargo test` y despliegue verificado en Stellar Testnet**:
> 1. **Bóveda Multi-Hito SEP-41 (`AegisCore` — `CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2`):** Custodia de activos SEP-41, creación y fondeo de acuerdos por hitos (`create_deal` tx `a6cf9ed8...`), registro de huellas SHA-256 (`submit_milestone` tx `49373440...`), aprobación con liquidación observada en 4,85 s (`approve_milestone` tx `d4431b93...`), y liberación tras vencimiento real de 60 s iniciada por la cuenta del profesional (`claim_auto_release` tx `19fa2e0f...`).
> 2. **Conexión directa desde la web a Testnet:** La web lee en vivo el estado actual de `AegisCore` mediante Soroban RPC `simulateTransaction` (`GET /api/chain/deal/[id]` en `/testnet` y `VLT-500`, y `GET /api/chain/verify` en `/verify` para contrastar huellas SHA-256 contra `evidence_hash` on-chain), y permite fondear acuerdos nuevos reales en Stellar Testnet firmando `create_deal(fund_now=true)` desde **Freighter** en `/vaults/new`.
> 3. **Reflector FX Oracle SEP-0040 (`CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W`):** Enlazado on-chain (`set_fx_oracle` tx `5ecf2828...`) y consultado cross-contract vía `quote_milestone_fx` sobre los pares activos en Testnet (`BRL`, `MXN`, `ARS`, `EUR`, 14 decimales, timestamp `2026-12-19T18:00:00Z`) como cotización informativa de referencia (solo en acuerdos USDC).
> 4. **Smart Wallet Passkey (`AegisSmartWallet` — `CAKKEBZMPPCFNKPE5QLNLVS5URFB4SL5FPE3PZB7HYT3NBONNIBZO7G4`):** Desplegado en Testnet (`abacb5a6...`) implementando `CustomAccountInterface` (`__check_auth`) con verificación nativa `env.crypto().secp256r1_verify` (WebAuthn P-256) y recuperación por Guardián (`recover_passkey`).
> 5. **ZK en Soroban (`BN254` Groth16):** Verificación nativa mediante `env.crypto().bn254().pairing_check` ejecutada en vivo en Testnet (`submit_zk_milestone` tx `253d93df...`, ledger `#6335983`, `zk_verified = true`), demostrando conocimiento consistente con el compromiso público del hito sin revelar metadatos privados (no evalúa calidad subjetiva).

---

## 2. Guion de 3 Minutos para el Jurado (Alineado a Diapositivas 9 y 10)

> **Regla clave:** Seguir un **solo pago ilustrativo de 500** (diseñadora peruana **Camila Paredes** + cliente internacional, 2 entregas de 250) y mostrar enlaces reales en Stellar Expert Testnet.

- **0:00 – 0:25 | Problema y usuario (Portada `/`)**
  - Explicar en palabras simples por qué entregar un trabajo internacional sin respaldo ni plazo claro genera incertidumbre (y mostrar brevemente el comparador con escenario editable 5% / 8% / 10% frente a la tarifa propuesta de 0,5%).
- **0:25 – 1:15 | Acuerdo, depósito y evidencia Testnet (`/vaults/new` + `/testnet`)**
  - Mostrar el flujo del acuerdo de **500** dividido en **2 entregas de 250** (Camila Paredes + cliente) con opción de plazo corto de prueba de 60 s.
  - Abrir el enlace real en Stellar Expert de la creación y depósito en Testnet (`a6cf9ed8...`) y mostrar el contrato `AegisCore` (`CDJAZ6...UVY2`).
- **1:15 – 2:15 | Entrega con huella local, plazo e iniciador, y pago (`/vaults/VLT-500`)**
  - Mostrar el registro de la huella local SHA-256 sin subir el archivo (aclarando que acredita coincidencia exacta y fecha, no calidad subjetiva).
  - Mostrar el plazo con **iniciador identificable** (`claim_auto_release`) y completar el pago mostrando la confirmación observada en Testnet (`4,85 s` en `d4431b93...` y `19fa2e0f...` tras los 60 s reales).
- **2:15 – 3:00 | Comprobante, integraciones verificadas y cierre (`/testnet`)**
  - Abrir el comprobante descargable, enseñar la tabla en vivo de `/testnet` con las **3 integraciones acreditadas** (Reflector SEP-0040 con par, precio y fecha; Passkey Smart Wallet `CAKKEB...O7G4`; prueba ZK BN254 `253d93df...`) y cerrar destacando el beneficio práctico para freelancers y clientes.

---

## 3. Lista Final de Verificación Antes de Enviar (Diapositiva 14)

- [x] Contratos compilados (`stellar contract build`) y `cargo test` (`6/6 PASS`)
- [x] Contratos desplegados en Stellar Testnet (`AegisCore` + `AegisSmartWallet` + enlace Reflector)
- [x] Flujo real de pago, liberación por vencimiento (60 s) y verificación ZK ejecutados en Testnet con hashes en [`docs/testnet-evidence.json`](./testnet-evidence.json)
- [x] Aplicación web desplegada y verificada en producción en Vercel (`https://aegis-stellar-beta.vercel.app`, `HTTP 200` + RPC Testnet activo)
- [x] README actualizado con evidencias verificables, alcance honesto y pasos de reproducción
- [ ] Confirmar que cada integrante (`@Gustavo99400`, `@abeluciano`, `@DACS-SLL`) tenga su perfil de Stellar Passport vinculado a GitHub
- [ ] Grabar el video de 3 minutos y guardar una copia de respaldo
- [ ] Enviar el formulario en Stellar Passport con margen antes del cierre (20 dic, 21:59)
