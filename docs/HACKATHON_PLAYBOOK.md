# Aegis — Playbook del Hackathon (Build Your Bridge)

## 1. Datos Oficiales del Equipo y Evento

- **Proyecto:** Aegis
- **Hackathon:** Build Your Bridge Hackathon (Stellar & Soroban)
- **Plataforma:** [Stellar Passport — Participate](https://demo.stellarpassport.xyz/hackathons/build-your-bridge-hackathon?tab=participate)
- **Integrantes:**
  - **Gustavo Alexander Flores Vera** (`@Gustavo99400`) — Captain
  - **Abel Luciano Aragon Alvaro** (`@abeluciano`) — Captain / Co-Builder
  - **Daniel Casas** (`@DACS-SLL`) — Core Team

### Cronograma Clave
- **Cierre de registro:** 7 de diciembre de 2026
- **Fase oficial de construcción (Build Phase):** **8 de diciembre – 20 de diciembre de 2026**
- **Anuncio estimado de ganadores:** ~30 de diciembre de 2026
- **Prize Pool:** $1,500 USD (Regiones: LatAm, Türkiye, APAC)

---

## 2. Estado del Entorno Local (Verificado)

| Herramienta | Estado | Detalle |
| :--- | :--- | :--- |
| **Git** | Listo | `git 2.54.0.windows.1` (rama `main` inicializada) |
| **Node.js** | Listo | `v24.16.0` |
| **Rust (`rustc`)** | Listo | `1.100.0` (`C:\Users\gusta\.cargo\bin`) |
| **WASM Target** | Listo | `wasm32v1-none` y `wasm32-unknown-unknown` instalados |
| **Stellar CLI** | Listo | `stellar 30.0.1` (Protocol 30) |
| **Soroban SDK** | Listo | `soroban-sdk v29` |

> **Nota importante en PowerShell:** Los binarios de Rust y Stellar CLI están en `C:\Users\gusta\.cargo\bin`. Todos los scripts dentro de `scripts/` agregan automáticamente esa ruta al `PATH` de la sesión. Para agregarla de forma permanente a tu usuario en Windows:
> ```powershell
> [Environment]::SetEnvironmentVariable("Path", "$env:USERPROFILE\.cargo\bin;" + [Environment]::GetEnvironmentVariable("Path", "User"), "User")
> ```

---

## 3. Checklist de Entregables para Jueces (Stellar / Soroban)

- [ ] **Smart Contract en Soroban desplegado en Stellar Testnet** (con Contract ID verificable en [Stellar Expert Testnet](https://stellar.expert/explorer/testnet)).
- [ ] **Repositorio público en GitHub** bien estructurado, con historial limpio de commits del equipo (Gustavo & Abel) y sin llaves secretas expuestas.
- [ ] **Pruebas unitarias (`cargo test`)** cubriendo flujos principales y casos de error del contrato.
- [ ] **Frontend funcional conectado a Testnet** (integración con Freighter Wallet / Stellar Wallet Kit o Passkeys + bindings TypeScript generados).
- [ ] **`README.md` completo** con:
  - Problema real que resuelve Aegis ("Build Your Bridge" entre usuarios/finanzas tradicionales y Web3 en Stellar).
  - Arquitectura técnica y uso de Soroban.
  - Contract ID en Testnet y enlaces directos a transacciones de prueba.
  - Instrucciones paso a paso para compilar, probar y ejecutar localmente.
- [ ] **README — ¿Se puede probar?** con la oración de valor en la primera línea, importancia en los dos primeros párrafos y acceso temprano a qué hace, red, sandbox, video y contrato. Ver [README](../README.md).
- [ ] **Pitch deck — ¿Por qué importa?** Ocho láminas, una idea por lámina y lectura de menos de 3 minutos: nombre/oración, problema/persona/número, público, solución, Stellar, validación, equipo y próximo paso. Ver [deck y notas](PITCH-DECK.md).
- [ ] **Video demo — ¿Se ve funcionar?** De 2 a 4 minutos, objetivo 2:45; app antes del segundo 10 y oración de valor antes del segundo 30. Mostrar problema/público, flujo completo, Stellar y siguiente paso. Acceso con cuentas demo. Separar la simulación local de la evidencia histórica de Testnet. Ver [guion](VIDEO-DEMO.md).
- [ ] **Envío final en Stellar Passport** antes del cierre del **20 de diciembre de 2026**.

---

## 4. Plan de Sprint Recomendado (8 – 20 Dic)

1. **Días 1–2 (8–9 Dic) — Definición y Diseño del Contrato:**
   - Cerrar el alcance funcional exacto del MVP de **Aegis**.
   - Definir estructuras de almacenamiento (`DataKey`), eventos y funciones públicas en `contracts/aegis_core`.
   - Crear repositorio remoto en GitHub e invitar a Abel para trabajar con PRs/ramas.
2. **Días 3–6 (10–13 Dic) — Lógica Soroban + Primer Deploy a Testnet:**
   - Implementar lógica principal en Rust + suite completa de tests en `src/test.rs`.
   - Ejecutar `.\scripts\setup-testnet.ps1` y `.\scripts\deploy-testnet.ps1` para generar el cliente TypeScript en `packages/aegis-client`.
3. **Días 7–10 (14–17 Dic) — Frontend + Integración de Wallet:**
   - Construir interfaz web (`web/`) conectada a Freighter / Stellar SDK usando `packages/aegis-client`.
   - Flujo completo de firma de transacciones y lectura de estados/eventos en vivo desde Testnet.
4. **Días 11–12 (18–19 Dic) — Pulido UX, Despliegue Web y Video Pitch:**
   - Desplegar frontend en Vercel/Cloudflare.
   - Grabar demo de 2–4 min y documentar Contract IDs finales en `README.md`.
5. **Día 13 (20 Dic) — Entrega Oficial:**
   - Enviar formulario final en `?tab=participate` de Stellar Passport con margen de seguridad.
