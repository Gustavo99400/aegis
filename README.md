Aegis ayuda a freelancers y clientes a cobrar y pagar trabajos por etapas, con el dinero reservado antes de empezar.

Un profesional necesita saber que hay fondos antes de entregar; su cliente necesita revisar el trabajo antes de pagar cada etapa. Aegis reúne el acuerdo, las entregas, el plazo de revisión y el comprobante en un mismo recorrido. La web actual permite probarlo con cuentas demo y saldos simulados; el repositorio conserva por separado una ejecución histórica del contrato en Stellar Testnet.

# Aegis

| Lo primero | Dónde verlo |
| --- | --- |
| ¿Qué hace? | Acuerdos con depósito, entregas por etapas, revisión, cobro y comprobante. |
| ¿En qué red? | Contratos Soroban en **Stellar Testnet**. La web demo guarda sus operaciones localmente y no envía pagos a la red. |
| App / sandbox | [App publicada](https://aegis-stellar-beta.vercel.app) y [login](https://aegis-stellar-beta.vercel.app/login): HTTP 200 el 20/12/2026. [Probar la rama actual en local](#probar-en-local), sin registro ni cartera. Falta confirmar que el despliegue incluye la última versión. |
| Video demo | **Pendiente de grabar y publicar.** [Guion de 2:45](docs/VIDEO-DEMO.md). Aquí irá el enlace al video. |
| Contrato | [AegisCore en Stellar Expert Testnet](https://stellar.expert/explorer/testnet/contract/CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2). [Registro histórico JSON](docs/testnet-evidence.json). |
| Pitch deck | [Ocho láminas y notas, lectura de 2:50](docs/PITCH-DECK.md). |

## Probar en local

Esta entrega está en la rama [`docs/materiales-demo-final`](https://github.com/Gustavo99400/aegis/tree/docs/materiales-demo-final), que incluye la interfaz revisada en `60180b8`. Para descargarla en una carpeta nueva:

```powershell
git clone --branch docs/materiales-demo-final https://github.com/Gustavo99400/aegis.git
cd aegis
```

Requisitos para la web: Node.js y npm. Desde la raíz del repositorio:

```powershell
cd web
npm ci
npm run dev
```

Abre [http://localhost:3000/login](http://localhost:3000/login). En **Cuentas de prueba**, elige Cliente, Profesional o Árbitro con un clic. No necesitas registrar una cuenta ni conectar una cartera. El servidor de desarrollo crea su clave de sesión efímera.

Para cambiar de rol, abre el **perfil de la esquina superior derecha → Cambiar de cuenta → Cuentas de prueba**. Elige Gustavo como Cliente, Camila como Profesional o Daniel como Árbitro. El tema y el idioma se cambian con los botones de icono junto al perfil.

1. Entra como **Cliente** y crea “Identidad de Camila”: **500 USDC**, dos entregas de **250 USDC** y revisión de **60 segundos**. Conserva a Camila Paredes como la otra persona. El depósito es simulado. Guarda la URL del acuerdo creado.
2. Cambia a **Profesional** en el mismo navegador y vuelve a esa URL. Registra un archivo en la primera entrega. La huella SHA-256 se calcula en el equipo; el archivo no se sube. La huella permite comparar archivos, no certifica su calidad ni su autoría.
3. Cambia a **Cliente**, aprueba la entrega y abre el comprobante: bruto 250 USDC, comisión 1,25 USDC, neto 248,75 USDC.
4. Como **Profesional**, registra la segunda entrega. Espera los 60 segundos reales y solicita el cobro si no hay disputa. Vencer el plazo no ejecuta el pago por sí solo.
5. Revisa el historial y descarga el recibo o el CSV. Para explorar una disputa, usa un acuerdo distinto y la cuenta del árbitro designado.

En Acuerdos, busca el nombre del proyecto para volver al caso. El índice lateral filtra por estado; en móvil es un selector junto a la búsqueda. La lista muestra primero disputas, luego revisiones y acuerdos en curso, y al final los pagados. Los importes “En medio” y “Ya pagado” son los totales de todos los acuerdos en USDC, no el importe del proyecto seleccionado. [Vista actual en escritorio](brand/capturas-web/orden-acuerdos/vanguardia/light/escritorio.png) y [móvil](brand/capturas-web/orden-acuerdos/vanguardia/light/movil.png).

El estado se guarda en el perfil del navegador y se comparte entre sus cuentas demo. Cambiar de cuenta conserva el acuerdo; usar otro perfil de navegador o borrar sus datos puede cambiar o eliminar la simulación. Las cuentas y los saldos demo no representan dinero real. Detén el servidor con `Ctrl+C` al terminar.

Para probar la compilación de producción en PowerShell:

```powershell
cd web
npm run build
$env:AEGIS_SESSION_SECRET = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
npm run start
```

`next start` exige una clave privada de sesión de al menos 32 caracteres. El comando genera una clave efímera para la prueba local. Para un despliegue configura una clave persistente como variable privada, siguiendo [web/.env.example](web/.env.example).

## Qué funciona y qué falta

| Parte | Alcance actual |
| --- | --- |
| Web | Crear acuerdos, depósito simulado, entregas, revisión, cobro por vencimiento, disputas por rol, historial y recibos. |
| Archivo | Huella SHA-256 local de un archivo real. El registro del acuerdo en esta demo es local. |
| Stellar | Ejecución histórica documentada del contrato: creación, entregas, aprobación y cobro después del plazo. |
| Panel `/testnet` | Muestra ese registro y consulta datos RPC. Su indicador de transacciones no equivale a una revisión independiente de todas las operaciones. |
| Pendiente | Conectar el recorrido web a firma y envío de transacciones; repetir el flujo desde la web en Testnet y realizar un piloto con usuarios. |

La comisión mostrada por el producto es del **0,5 %** del importe liberado al profesional; una devolución no lleva esa comisión. Es la tarifa propuesta del proyecto. Las comisiones de red y los retiros mediante proveedores externos son conceptos separados. No hay retiro bancario ejecutado por esta demo.

## Dónde entra Stellar

Soroban contiene las reglas del acuerdo: reservar fondos, registrar entregas y liberar cada etapa según la aprobación o una solicitud válida tras el plazo. Stellar aporta el registro consultable de las transacciones. La web actual permite explorar esa experiencia sin mover fondos.

El archivo [testnet-evidence.json](docs/testnet-evidence.json), generado el **19 de diciembre de 2026**, conserva el acuerdo histórico #1: **500 XLM**, dos etapas de 250 XLM y revisión de 60 segundos. Es un caso distinto de los 500 USDC simulados en la interfaz.

| Operación histórica | Enlace |
| --- | --- |
| Contrato AegisCore | [CDJAZ6…UVY2](https://stellar.expert/explorer/testnet/contract/CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2) |
| Crear y depositar | [a6cf9ed8…](https://stellar.expert/explorer/testnet/tx/a6cf9ed88261af3815e0b3385e1e101760e4d607640da6d42289c8ef8d4a21e2) |
| Aprobar primera entrega | [d4431b93…](https://stellar.expert/explorer/testnet/tx/d4431b93c87bde56c0beb6fb61533836e77431796decbbc927c24434068037ca) |
| Solicitar cobro tras el plazo | [19fa2e0f…](https://stellar.expert/explorer/testnet/tx/19fa2e0ffd00434f7100201c076ce99755401ef375cab4bf8e6ecab9f7abd08b) |

Estos enlaces identifican evidencia histórica, no transacciones causadas por los clics actuales de la demo. La disponibilidad actual del explorador y la conservación del historial en Testnet deben comprobarse antes de grabar. No se presentan tiempos históricos como garantía de velocidad.

## Validación disponible

La [validación del front](docs/FRONT-VALIDACION.md) registra una compilación correcta, 56 comprobaciones de regresión, 18 comprobaciones de ajustes finales y 30 capturas de cinco pantallas en dos temas y tres tamaños. Son pruebas técnicas de la interfaz; no son validación de demanda, ventas ni usuarios activos.

La [revisión posterior de cabecera y Acuerdos](docs/FRONT-CABECERA-ACUERDOS.md) añade **30 comprobaciones funcionales correctas** sobre perfil, tema, idioma, filtros y móvil, y seis capturas de Acuerdos en ambos temas y tres tamaños. El recorrido de 56 comprobaciones se repitió durante esa revisión. Las capturas finales no tuvieron errores ni avisos del inspector de Nox.

Para repetir las comprobaciones de la web, consulta ese documento. Para compilar y probar los contratos, con Rust, el target `wasm32v1-none` y Stellar CLI instalados:

```powershell
stellar contract build
cargo test
```

Los scripts de despliegue están en [scripts/](scripts/). No hace falta desplegar contratos para probar la web demo.

## Equipo

| Integrante | Trabajo en el proyecto |
| --- | --- |
| [Gustavo Alexander Flores Vera](https://github.com/Gustavo99400) | Contratos, despliegue y arquitectura. |
| [Abel Luciano Aragon Alvaro](https://github.com/abeluciano) | Experiencia de uso, frontend y demo. |
| [Daniel Casas](https://github.com/DACS-SLL) | Ingeniería, pruebas y documentación. |

## Material para la entrega

- [Pitch deck: por qué importa](docs/PITCH-DECK.md), ocho láminas con notas para 2:50.
- [Video demo: se ve funcionar](docs/VIDEO-DEMO.md), guion de 2:45 y plan de tomas. Grabación y enlace pendientes.
- [Respuestas para el formulario](docs/SUBMISSION_CONSTRUYE_TU_PUENTE.md).
- [Marca de la pinza](brand/manual-pdf/manual.html) y [comprobaciones del front](docs/FRONT-VALIDACION.md).
