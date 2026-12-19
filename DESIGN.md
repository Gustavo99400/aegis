# Aegis · Design direction "Talonario"

Replaces the "Bóveda Estelar" world (dark navy, neon cyan/indigo, glows, glass, duotone
icons, orbital ring). That look read as AI-generated crypto UI. This document is the source
of truth for the web app in `web/`.

## Product truth

- Mechanism: the client deposits the whole project in USDC into a Soroban contract; each
  milestone is released when the client approves it, or the freelancer claims it when the
  review window expires (`claim_auto_release`). Disputes freeze the milestone and the arbiter
  chosen at creation splits it in basis points. 0.5 % fee on released money, 0 % on refunds.
- Audience scene: freelancers and small studios in Lima, Bogotá, CDMX, São Paulo, Buenos Aires
  working for clients abroad; laptop, daytime, a browser tab next to their design or code tool.
- Rut to avoid: (1) dark crypto neon with gradients and glows, (2) cream paper + serif +
  terracotta "editorial AI", (3) white SaaS with violet gradient and three icon cards.

## World

The receipt book every Latin American freelancer has filled in: *el talonario* — printed
forms, folio numbers, perforated stubs, a duplicate copy. Each milestone is a stub; paying it
tears it off. Set in the Swiss-print manner of good financial forms: white paper, black ink,
one signal colour, hairline rules, tabular numbers.

References studied (craft bar, never copied): Wise (product widget as the hero, one flat
brand colour), Ramp (warm white ground, hairline grid, accent only on actions), Mercury
(numbers with small cents), Column (heading with a muted second sentence).

## Palette (light is the default; dark is composed separately)

| Role | Light | Dark |
|---|---|---|
| Page ground `--vault-bg` | `#F6F6F3` | `#0B1412` |
| Surface `--vault-surface` | `#FFFFFF` | `#121D1A` |
| Sunken `--vault-elevated` | `#EEEEEA` | `#1A2824` |
| Ink `--vault-text` | `#0B2620` | `#EEF3F0` |
| Muted ink `--vault-muted` | `#55605C` | `#9DAAA5` |
| Brand · Esmeralda `--vault-primary` (fills, logo arm) | `#0A7A55` | `#4FD6A2` |
| Brand for text `--vault-primary-ink` | `#086A4A` | `#6FE0B4` |
| Delivered / in review `--vault-cyan` (ink blue) | `#1D4ED8` | `#86A8FF` |
| Held in the contract `--vault-amber` (ochre) | `#9A5800` | `#F2B544` |
| Paid `--vault-success` (= brand) | `#0A7A55` | `#4FD6A2` |
| Dispute `--vault-danger` | `#C0262D` | `#FF7B7B` |

- Palette **Esmeralda**, chosen by the team on 2026-12-19 over Cobalto and Noche + menta.
  The brand green is spent on the primary action, the logo arm, folio numbers and "paid":
  paid and the brand share one colour on purpose (the arm that moved ahead = the paid milestone).
  Primary buttons: white on Esmeralda (5.4:1); in dark mode, ink on mint (8.7:1).
- No gradients, glows, glass, coloured shadows or violet anywhere.

## Logo · "la E que avanza"

- AEGIS in heavy geometric capitals, leaning 15°. The E middle arm is the same piece as the
  others, detached and moved one module ahead, in the brand green.
- Component: `web/src/components/brand/AegisLogo.tsx` (wordmark and symbol; `armColor`).
- Kit (kept outside the repo, in the designer's `marca/` folder): SVG masters, dark and one-colour versions, favicon, app icons,
  web manifest and the one-page brand guide (`Aegis-guia-de-marca.pdf`).

## Type

- **Archivo** (variable, `wdth` 62–125): one family for display and UI. Display = weight 800,
  width 78 %, tracking −0.02 em. UI and body = normal width, 400/500/600.
- **IBM Plex Mono**: folio numbers, amounts in forms, hashes, dates. Never as decoration.
- Body 16 px, measure 60–70 ch. Numbers always tabular.

## Shape and depth

- Radius scale: cards 12 px, controls 10 px, small 8 px, pills only for status chips.
- Elevation is a hairline border; shadows only on overlays (menus, modals, toasts).
- Perforation: dashed rule with half-circle notches between milestone stubs.

## Signature move

**The stub tears off.** A milestone is drawn as a stub with a folio number (`N.º 0002`), its
amount and state. When it is paid the stub shows a green `PAGADO` mark and the perforation
opens. Used in the landing hero, the milestone list and the receipts.

## Motion

- One entrance per page (hero copy, CSS, 520 ms ease-out, no hydration wait).
- UI transitions 150–250 ms, `--ease-out`; press = scale(0.97).
- No scroll reveals, no infinite decorative loops; loaders only while something loads.

## Copy

- Plain Spanish first (es-419), English second. Facts from the README only: 0.5 %, ~5 s,
  USDC on Stellar, review window, arbiter, local currencies.
- No eyebrows, no stat strips, no "seamless/potente/revolucionario", no exclamation marks.
- Illustrative data in product mock-ups is labelled "Ejemplo".
