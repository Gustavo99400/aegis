# Front de Aegis: entrega y comprobaciones

Fecha: 20 de diciembre de 2026. Trabajo realizado directamente en `D:\aegis\aegis`, retomando el paso 3a interrumpido y completando el alcance del 3b y la revisión final.

## Resultado

Las cinco vistas interiores usan la marca de la pinza: Chivo, Grana, Lila, superficies planas, controles de 48 px y estados escritos junto a iconos propios. Se sustituyeron las tarjetas grandes y el texto pequeño por listas, formulario y resúmenes que acompañan la tarea.

| Alcance | Resultado |
| --- | --- |
| 3a: Acuerdos | Lista con búsqueda y filtros en la URL, resumen solo de USDC y próxima revisión |
| 3a: Crear | Cuatro pasos, etiquetas visibles, validación, reordenación por controles y total/comisión/neto siempre disponibles |
| 3a: Historial | Filtro por tipo y búsqueda, CSV filtrado, recibo lateral en escritorio y desplegable en móvil |
| 3b: Acuerdo | Entregas, archivo, reloj, acciones por rol y acceso directo a la revisión desde la cabecera |
| 3b: Mesa arbitral | Expediente y reparto con comisión, neto y devolución antes de resolver; sin permiso de resolución para otro árbitro |
| 3b: Diálogos y recibo | Diálogos nativos; recibo HTML escapado e impresión en una sola página blanca para el caso comprobado |

Se conservaron las acciones del contexto de simulación, la sesión y las rutas API. Los formularios y diálogos impiden repetir la operación con doble clic. El asistente flotante está oculto en estas vistas.

## Instrucciones de diseño aplicadas

Se leyeron las skills de Nox `front-app`, `front-pulir` y `front-crear`; para estas pantallas de trabajo se aplicó `front-app`, con la revisión de `front-pulir` y el registro empresarial aprobado. Mandan `DESIGN.md` y `brand/manual-pdf/manual.html`. La indicación de la tarea de decir «comisión» se conserva en la interfaz. La skill de PDF se usó para comprobar la impresión mediante Poppler y extracción de texto.

## Verificaciones

- `npm run build`, desde `web/`: correcto, incluidos los tipos y las 16 páginas generadas. También se ejecutó TypeScript sin emisión.
- Recorrido de regresión: **56 comprobaciones correctas, 0 fallos**. Resultado detallado en `brand/capturas-web/final/recorrido/resultado.json`.
- Dos pasadas de la matriz visual: cinco rutas, claro y oscuro, con móvil de 390 px, tableta de 768 px y escritorio de 1280 px. **0 errores y 0 avisos** del inspector de Nox en las diez combinaciones finales. Se abrieron las capturas para juzgar la composición, además de leer los resultados automáticos.
- Tras la revisión visual se comprobaron por separado los ajustes finales: **18 comprobaciones correctas, 0 fallos**. Incluyen el acceso directo desde la cabecera al hito en revisión, las etiquetas de error, el cierre del recibo en inglés, los diálogos en móvil y los cuatro pasos de creación mediante Enter. Sus resultados están en `brand/capturas-web/final/ajustes/resultado.json`; se actualizaron las capturas del acuerdo en ambos temas.
- Se comprobó el PDF generado desde el recibo en modo oscuro: una página, texto extraíble y fondo blanco. Se renderizó con Poppler y se abrió la imagen. La primera versión producía páginas vacías y un fondo oscuro; quedó corregida.

El recorrido cubre campos vacíos e importe cero, reordenación, XLM sin símbolo de dólar, conservación al recargar, huella del archivo de ejemplo, entrega y aprobación sin duplicados, cancelar y guardar una disputa, propuesta del 0 %, devoluciones sin comisión, reparto del 100 %, árbitro no designado y restricciones por rol. El plazo de 60 segundos venció de verdad: el cobro estuvo bloqueado antes y se registró una sola vez después. También se comprobaron HTML escapado, CSV filtrado, búsqueda vacía, ID desconocido, foco, Escape, movimiento reducido e inglés.

## Evidencias

- Antes: `brand/capturas-web/final/antes/`. Acuerdos tenía un buscador sin nombre accesible; la versión nueva lo etiqueta.
- Primera pasada: `brand/capturas-web/final/ronda1/`.
- Final: `brand/capturas-web/final/despues/{light,dark}/{dashboard,crear,historial,acuerdo,arbitro}/`.
- Cada carpeta final tiene `movil.png`, `tableta.png`, `escritorio.png` y `resultado.json`.
- Recorrido y descargas: `brand/capturas-web/final/recorrido/`.
- Recibo impreso: `brand/capturas-web/final/recorrido/recibo.pdf`, renderizado en `recibo-impreso.png`.
- Ajustes finales, etiquetas y diálogos móviles: `brand/capturas-web/final/ajustes/`.

## Repetir

Sin instalar dependencias, desde la raíz del repositorio:

```powershell
cd web
npm run build
$env:AEGIS_SESSION_SECRET = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 4187
```

La rama incorpora la corrección de sesiones `a5949c8` del equipo. Tras incorporarla se repitieron la compilación y las 56 comprobaciones del recorrido, sin fallos, con una clave efímera exclusiva del servidor de comprobación. Para iniciar la compilación de producción, configura antes `AEGIS_SESSION_SECRET` con al menos 32 caracteres. El comando anterior genera una clave efímera para una comprobación local aislada, sin guardarla en un archivo. En el despliegue se configura una clave persistente como variable privada del entorno, siguiendo `web/.env.example`.

En otra terminal, desde la raíz:

```powershell
node scripts/revisar-matriz.mjs http://127.0.0.1:4187 brand/capturas-web/final/despues
node scripts/comprobar-producto.mjs http://127.0.0.1:4187 brand/capturas-web/final/recorrido
```

`revisar-producto.mjs` conserva el inspector de `Nox/scripts/revisar-front.js`; añade acceso con cuenta de ejemplo, selección de tema y salida JSON. Los scripts de comprobación abren perfiles temporales aislados, sin usar la sesión habitual del navegador. Requieren Chrome o Edge instalado y Node con WebSocket. El recorrido espera el vencimiento real de un minuto.

## Límites del resultado

La web sigue siendo una simulación local. Los pagos, repartos, carteras y registros locales no llaman a la red; `/testnet` conserva la evidencia histórica existente. El cálculo de la huella del archivo sí es real. Las comprobaciones de interfaz no equivalen a un despliegue ni a una revisión de los contratos.

La matriz visual usa Chromium: no se comprobó Safari ni un dispositivo móvil físico. El HTML descargado usa Chivo si está disponible y Arial como alternativa. Los textos de los acuerdos de ejemplo y las otras pantallas, como Ajustes y el verificador, no forman parte de este rediseño.

El estado y los informes antiguos de Nox no se sobrescribieron: este documento registra el trabajo completado en la sesión de Codex, sin volver a lanzar las tareas antiguas.

## Revisión posterior de cabecera y Acuerdos

La cabecera y Acuerdos tienen una revisión posterior con el registro vanguardista solicitado: perfil a la derecha, controles de icono e índice de estados sobre Lila. El [informe de esa revisión](FRONT-CABECERA-ACUERDOS.md) contiene el criterio vigente, las capturas y las comprobaciones específicas.
