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

## Fase 2: primitivas

**Decisiones confirmadas**
- `secondary` y `outline` se ven iguales: borde `hairline` de 2 px que pasa a `ink` en hover (DESIGN.md §7.1).
- Input, select y textarea usan `rounded-field` (8 px), un radio nuevo en `tailwind.config.ts`. `rounded-lg` sigue en 16 px.

**Decisiones de implementación**
- `cn()` ya reconoce los tamaños de texto, `rounded-pill`, `rounded-field` y `shadow-elevation-*`. Queda resuelto el pendiente de la fase 1.
- Foco de los campos: borde de 1 px más contorno de 1 px, para sumar 2 px sin mover el texto. El halo es `primary` al 25 %: `primary-soft`, el de DESIGN.md, casi no se ve sobre blanco.
- `TableHead` lleva el fondo navy en la celda, porque `EmployeeList` pinta su fila de cabecera con `bg-slate-50`. El contenedor redondeado queda para `DataTableShell`; `EmployeeList` ya tiene el suyo.
- Badge incluye también `critical`, que DESIGN.md §7.5 pide. Las variantes existentes conservan su relleno y pierden el cambio de color en hover, porque no son interactivas.

**Pendiente para las fases de páginas**
- `/reportes/promedios-mensuales` fija la pestaña activa en `#2166be`, así que todavía no se ve en navy.
- `ConfirmDialog` fija `bg-red-600 hover:bg-red-700` en lugar del token.
- Las tarjetas con `border-none shadow-lg` siguen mostrando sombra.
- Los `<select>` nativos junto a un Input quedan más bajos que los 44 px del campo.
- En `/year/[id]` la lupa de la búsqueda (`top-3`) queda 2 px por encima del centro.
- Los botones `outline` con colores propios muestran el borde `ink` en hover.
