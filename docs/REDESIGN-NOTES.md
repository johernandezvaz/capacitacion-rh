# Notas del rediseño

Hallazgos y decisiones por fase. Los bugs funcionales y de seguridad ya conocidos están en [DESIGN-AUDIT.md](DESIGN-AUDIT.md) §10.4–10.6.

## Fase 1: tokens

**Decisiones confirmadas**
- `--radius` pasa a `1rem`: `rounded-lg` = 16 px y `rounded-md` = 14 px.
- `rounded-xl` pasa de 12 a 16 px, también en los lugares donde ya se usaba.
- D1: `--destructive` es `#b83838`. `#d54444` queda disponible como `critical`.

**Decisiones de implementación**
- `rounded-sm` queda fijo en 4 px (DESIGN.md §6). Derivado de `--radius` sería 12 px, y los checkbox de 16 px se verían como radios.
- `--chart-1…5` se definieron con `primary`, `ink-button`, `success`, `warning` y `accent-category`.
- Movimiento reducido no anula `transform`: los diálogos lo usan para centrarse.

**Pendiente para la fase de primitivas**
- `cn()` (`lib/utils.ts`) usa `tailwind-merge` sin configurar: no conoce los tamaños nuevos (`text-page-title`, `text-body-sm`…) y puede descartarlos al combinarlos con un color de texto. Hay que registrarlos antes de usarlos dentro de `cn()`.
- DESIGN.md da a `rounded.lg` 8 px (inputs) y a `rounded.md` 6 px, pero con `--radius: 1rem` esas clases valen 16 y 14 px. Falta definir con qué clase se obtienen 8 y 6 px.
