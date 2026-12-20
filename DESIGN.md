# Aegis: la marca de la pinza

Manda el manual: `brand/manual-pdf/manual.html` (PDF en `brand/manual-de-marca.pdf`). Este archivo dice cómo se aplica en `web/`. Sustituye a la dirección anterior, «Talonario», y a su verde.

**Idea.** El pago ya está puesto. La barra de la A es una moneda que sostienen dos trazos: tu cliente y tú. Ninguno la tiene, está en medio.

## Qué es verdad

- El cliente deposita el total antes de empezar y cada hito aprobado paga su parte.
- Comisión propuesta del 0,5 % sobre lo que cobra el profesional; 0 % en devoluciones. La comisión de la red va aparte.
- Si el plazo de revisión vence sin disputa, el profesional **pide** el cobro. No se libera solo.
- La web es una simulación local: no mueve dinero real ni usa la red de pruebas. Solo `/testnet` muestra una copia histórica de esa red. El aviso general va en el pie (`AppShell.tsx`); el acceso añade el suyo para que nadie escriba una contraseña real.
- No inventes cifras, clientes ni garantías. Los datos de muestra dicen «ejemplo».

## Color

Los nombres del manual viven en `web/src/app/globals.css`. El claro es el tema inicial.

| Variable | Claro | Oscuro | Función |
| --- | --- | --- | --- |
| `--papel` | `#FBF7FB` | `#1E0915` | Fondo |
| `--superficie` | `#FFFFFF` | `#2E1122` | Tarjetas y campos |
| `--tinta` | `#260A1B` | `#FBEFF6` | Texto |
| `--suave` | `#6B4A5E` | `#CFB1C2` | Texto secundario |
| `--grana` | `#D10F45` | `#E0245A` | Dinero y botón principal |
| `--grana-honda` | `#A80A36` | `#C4154A` | Botón con el cursor encima |
| `--lila` | `#D2BCF9` | `#371A52` | Lo que está «en medio» |
| `--trazo` | `#260A1B` | `#D2BCF9` | Los dos trazos, los iconos y el hilo |
| `--aviso` | `#8A4300` | `#F0B56A` | Disputa y error, siempre con texto |
| `--linea` | `#8F7085` | `#9C7C90` | Borde de botones y campos |
| `--filete` | `#DCCBDA` | `#4E2C40` | Separador decorativo |

- Grana solo es texto sobre fondo claro. Sobre Lila o en oscuro, úsalo en formas y botones.
- Sobre Lila claro el texto secundario va en Tinta: el suave se queda en 4,45:1.
- Sobre Grana, texto, trazos y moneda son blancos: define `--trazo: #fff` y `--dinero: #fff`.

### Tokens `--vault-*`

Conservan el nombre para que todas las pantallas hereden la marca. No uses hex en los componentes.

| Token | Significa | Claro | Oscuro |
| --- | --- | --- | --- |
| `vault-primary` | Botón principal | Grana | Grana |
| `vault-primary-ink`, `vault-success` | Cobrado, como texto | Grana honda | Texto |
| `vault-cyan` | Entregado, en revisión | Tinta | Trazo lila |
| `vault-amber` | En medio, pendiente | Tinta suave | Texto suave |
| `vault-danger` | Disputa o error | Aviso | Aviso |

`vault-elevated` (`#F3EAF4` y `#3A1A2D`) es un fondo intermedio que el manual no define; solo lo usan las pantallas interiores. Como varios estados comparten tonos, el estado se lee siempre en palabras.

## Logo

`components/brand/AegisLogo.tsx`, con los trazos de `brand/manual-pdf/logos`.

- Logo completo: 20 px de alto como mínimo; en la cabecera, 28. Símbolo: desde 24 px. Por debajo se usa otro dibujo, `SYMBOL_16`.
- Aire: dos monedas por cada lado.
- Recibo e impresión: una tinta (`armColor="currentColor"`).
- No se gira, estira ni recolorea. Sin escudos, candados, sombras ni degradados.
- Favicon: `simbolo-16` sobre blanco. Icono de aplicación: símbolo sobre Lila.

## Letra

Chivo para todo, también cifras y huellas. Local, en `web/src/app/fonts/chivo.woff2` (licencia SIL OFL 1.1). Si no carga, Arial.

| Uso | Peso | Tamaño y línea | Espaciado |
| --- | --- | --- | --- |
| Portada y monto | 700 | 38 a 56 px, 1 a 1,05 | −0,04 em |
| Título de vista | 700 | 28 a 36 px, 1,1 | −0,025 em |
| Título de sección | 700 | 25 a 32 px, 1,1 | −0,025 em |
| Título menor | 700 | 18 a 20 px, 1,3 | −0,01 em |
| Texto | 400 | 17 px, 1,5; entrada, 18 | 0 |
| Botón | 600 | 17 px, 1,2 | 0 |
| Nota y navegación | 400 a 500 | 16 px, el mínimo | 0 |

Cifras tabulares siempre. Mayúscula inicial solamente. Unos 60 caracteres por línea.

## Forma

- Una sola esquina: 4 px en botones, campos y ventanas. Las franjas y tarjetas de la portada van rectas.
- Sin sombras, salvo en lo que flota.
- La tarjeta destacada lleva un borde superior de 8 px en `--trazo`.
- Botones de 48 px de alto. Foco: contorno de 3 px en `--tinta`.

## Iconos

`components/brand/Iconos.tsx`: `<Icono nombre="…" />` con `aprueba`, `reloj`, `reparto`, `vuelve`, `hoja`, `persona`, `equipo`, `hitos`, `llave` y `cartera`. `<Pinza moneda="dentro" | "fuera" />` es el estado de un hito: dentro, el dinero sigue en medio; fuera, ya se pagó. Siempre con texto al lado. `AegisIcons.tsx` es el juego anterior y se retira al rehacer cada pantalla.

## Moneda e hilo

- Hilo: línea recta de 2 px en `--trazo`. Une las paradas de una página.
- Moneda: baja con el desplazamiento y mide siempre lo mismo que dentro de la A. Sobre Grana es blanca.
- Flujo del pago: corre una vez al entrar en pantalla (4,4 s), termina completo y se repite al tocarlo.
- Con `prefers-reduced-motion` el flujo se ve terminado y quieto.
- Sin JavaScript, la moneda se queda en la A y la página se lee entera.

## Marco común

`AppShell.tsx`. La cabecera mide 64 px (106 px desde 960 px hacia abajo, con la navegación en una segunda fila).

| Sesión | Navegación |
| --- | --- |
| Sin sesión | Inicio, Iniciar sesión, Crear cuenta |
| Profesional o cliente | Inicio, Acuerdos, Crear |
| Árbitro | Inicio, Acuerdos, Mesa arbitral |

El perfil va en el extremo derecho, separado de la navegación, junto a los botones de icono para idioma y tema. Estos controles tienen nombres accesibles y ayuda al pasar el cursor. Recibos, verificador, Testnet, ajustes y cierre de sesión están en el desplegable del perfil. El verificador y Testnet también están en el pie, para quien no tiene sesión.

## Acceso

`/login` y `/register`: `components/auth/AuthScreen.tsx`, con `acceso.css`. A la izquierda, la tarea; a la derecha, sobre Lila, las cuentas de prueba o los permisos. En móvil, una debajo de otra.

- El tipo de cuenta se elige al crear la cuenta o en el diálogo de passkey o cartera (`WalletModal.tsx`). Después, el rol sale de la sesión.
- Con sesión se ve «Tu cuenta». `?cambiar=1` muestra el formulario sin cerrar la sesión actual.
- El error va junto a su campo; si no es de uno solo, en un recuadro encima del formulario. Lo escrito se conserva.
- Cancelar la passkey o la cartera lo dice y no abre sesión.

## Voz

Primero el hecho, después la explicación. De tú, en español neutro, con frases cortas.

- Di: protegido, en medio, hito, aprobar, cobrar. Evita: bóveda, trustless, garantizado, sin riesgo.
- Montos: coma decimal, espacio en los miles y la moneda detrás. `$` solo en USDC: $1 500,00 USDC.
- El botón dice lo que ocurre: «Aprobar Desarrollo», no «Continuar».
- «Tu saldo no cambió» solo si el sistema lo comprobó.

## Estado

Hecho: base común, portada, acceso y las vistas interiores de Acuerdos, Crear, Historial, detalle del acuerdo y Mesa arbitral.

## Pantallas interiores

`components/panel/panel.css` aplica la marca a las pantallas de trabajo. Lista y resumen van juntos en escritorio; en móvil se apilan. La vista completa ocupa al menos el alto disponible, sin convertir cada bloque en una pantalla.

- Acuerdos usa un índice lateral sobre Lila que reúne importes y filtros. El hilo une las paradas de cada estado y una moneda señala la selección. La lista ordena primero disputas, después revisiones y acuerdos en curso, y al final los pagados. La fecha de la próxima revisión aparece en su fila. Los totales son solo de USDC y la equivalencia se despliega a petición. En móvil, los importes forman una franja Lila y el filtro por estado es un selector junto a la búsqueda.

- `Panel.tsx`: estado con texto e icono, vacío y diálogo nativo con foco contenido, Escape y retorno del foco.
- `Reparto.tsx`: una sola vista previa de comisión, neto y devolución para el detalle y la mesa arbitral. Conserva los redondeos de la simulación.
- El detalle tiene una acción «Revisar entrega» en la cabecera que lleva al archivo y al reloj. El cobro tras plazo se habilita cuando vence la fecha, sin liberar por sí solo.
- En Crear, el resumen muestra el total, la suma de las comisiones por hito y el neto. En Historial, los filtros quedan en la URL; el detalle móvil se abre al elegir un movimiento.
- Los recibos no representan una transferencia en curso: muestran el registro que ya existe y distinguen la simulación de la copia histórica. La impresión va en blanco y a una tinta.
- Los iconos interiores son los de `Iconos.tsx`. El asistente flotante no aparece en estas cinco vistas.

Comprobaciones y evidencias: `docs/FRONT-VALIDACION.md`.
