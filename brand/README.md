# Página de Aegis

`pagina/index.html` es la página de Aegis tal como quedaría publicada: portada, un acuerdo y su recibo. Es un solo archivo autónomo; se abre con doble clic en el navegador.

## Qué es y qué no es

- Es una **vista de diseño**. El acuerdo, los montos, las fechas y el recibo son datos ficticios.
- **No mueve dinero.** Los pagos son simulados: los botones de aprobar y abrir una disputa solo cambian lo que se ve en pantalla. No se conecta a ninguna cuenta ni al contrato.
- El recibo no corresponde a una transacción real, por eso no lleva comprobante de la red.
- La comisión de 0,5 % es una propuesta, todavía no una tarifa definitiva.

## Estado de Aegis

Hoy funciona en pruebas: el contrato está en la red de pruebas de Stellar. Ahí no circula dinero real.

La página ya no muestra estos avisos; están solo aquí. Antes de publicarla, conviene decidir dónde los verá quien la visite.

## Archivos

- `pagina/index.html`: la página.
- `pagina/capturas/`: capturas en claro y oscuro.
- `pruebas/pinza/index-v3.html`: la versión de diseño de la que sale, con los avisos a la vista.
