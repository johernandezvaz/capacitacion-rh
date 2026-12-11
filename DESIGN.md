---
version: 1.0
name: Sistema de Capacitaciones (Safe Demo): sistema de diseño
description: Especificación objetivo del rediseño. Toma de Meta la estructura del sistema (tokens, escala tipográfica, geometría pill, tarjetas muy redondeadas, elevación plana y bordes finos) y la aplica con la paleta propia de Safe Demo (azul #2166be, navy #192b52, grises fríos). Es una app interna de gestión con mucha información, así que la escala se reduce y las tablas conservan su densidad.

colors:
  # Marca
  primary: "#2166be"            # Acción principal de cada pantalla
  primary-deep: "#1a5299"       # Hover / pressed del primario, enlace activo
  primary-soft: "#e9f0f8"       # Fondos informativos, hover de ghost/outline, ítem seleccionado
  on-primary: "#ffffff"
  ink-button: "#192b52"         # Navy: botón fuerte, pestaña activa, cabecera de tabla
  on-ink-button: "#ffffff"
  sidebar: "#192b52"
  on-sidebar: "#f2f2f2"
  accent-category: "#4A249D"    # Morado de "Curso" (DNC de empleado y calendario)

  # Superficies
  canvas: "#ffffff"             # Tarjetas, diálogos, menús
  page: "#dfe1e7"               # Fondo de página (único para todas las rutas)
  surface-soft: "#f2f3f5"       # Fondos internos de tarjeta, filas alternas, search-pill
  muted: "#d5d7dd"              # Fondos atenuados existentes
  hairline: "#b9bdc6"           # Bordes de inputs y controles
  hairline-soft: "#dcdee2"      # Bordes de tarjetas, divisores de tabla, separadores

  # Texto
  ink: "#2e2e2e"                # Texto principal y títulos
  ink-secondary: "#5c5c5c"      # Texto secundario sobre el fondo de página (page)
  muted-text: "#666666"         # Texto secundario sobre canvas / surface-soft
  disabled: "#8a8f99"           # Texto e íconos deshabilitados
  secondary-fill: "#b9bcc0"     # Relleno heredado de --secondary

  # Semánticos (relleno de marca / relleno con texto blanco / par badge suave)
  success: "#2ca04f"
  success-strong: "#23803f"
  success-soft-bg: "#dcfce7"
  success-soft-text: "#166534"
  critical: "#d54444"
  critical-strong: "#b83838"
  critical-soft-bg: "#fee2e2"
  critical-soft-text: "#991b1b"
  warning: "#b45309"
  warning-soft-bg: "#fef3c7"
  warning-soft-text: "#92400e"
  info: "#2166be"
  info-soft-bg: "#dbeafe"
  info-soft-text: "#1e40af"

  # Estado de curso
  course-active: "#379777"
  course-active-strong: "#2b7a5f"
  course-closed: "#B43F3F"

  # DATOS: colores de detección guardados en la base. NO son tokens editables.
  data-deteccion-tomado: "#22c55e"
  data-deteccion-no-tomado: "#ef4444"
  data-deteccion-reprogramado: "#FFB433"
  data-deteccion-actualizacion: "#2166be"
  data-semaforo-alto: "#22c55e"
  data-semaforo-medio: "#FFB433"
  data-semaforo-bajo: "#ef4444"

typography:
  page-title:
    fontFamily: Inter
    fontSize: 30px          # 36px desde lg
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.6px
  section-title:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.3px
  card-title-lg:
    fontFamily: Inter
    fontSize: 24px          # Tarjeta de año
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: -0.4px
  card-title:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: -0.2px
  subtitle:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: -0.16px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: -0.16px
  body-sm:
    fontFamily: Inter
    fontSize: 14px          # Tamaño dominante de la app
    fontWeight: 400
    lineHeight: 1.43
    letterSpacing: -0.14px
  body-sm-bold:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.43
    letterSpacing: -0.14px
  caption:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.33
  caption-bold:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.33
  micro:
    fontFamily: Inter
    fontSize: 10px          # Solo calendario DNC y celdas OJT
    fontWeight: 500
    lineHeight: 1.4
  button-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.43
    letterSpacing: -0.14px
  table-header:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: 0.2px
    textTransform: none

rounded:
  xs: 2px
  sm: 4px
  md: 6px
  lg: 8px       # Inputs, selects, celdas, thumbnails
  xl: 16px      # Tarjetas de página, diálogos, contenedor de tabla
  xxl: 24px     # Tarjetas destacadas (año, curso, plantilla OJT)
  xxxl: 32px    # Paneles hero (login, vacíos grandes)
  pill: 9999px  # Botones, badges, chips, pestañas, search

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  base: 16px
  lg: 20px
  xl: 24px
  xxl: 32px
  xxxl: 40px
  section: 48px

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.pill}"
    height: 40px
    padding: "0 20px"
  button-primary-hover:
    backgroundColor: "{colors.primary-deep}"
  button-ink:
    backgroundColor: "{colors.ink-button}"
    textColor: "{colors.on-ink-button}"
    typography: "{typography.button-md}"
    rounded: "{rounded.pill}"
    height: 40px
    padding: "0 20px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    border: "2px solid {colors.hairline}"
    typography: "{typography.button-md}"
    rounded: "{rounded.pill}"
    height: 40px
    padding: "0 18px"
  button-secondary-hover:
    border: "2px solid {colors.ink}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button-md}"
    rounded: "{rounded.pill}"
  button-ghost-hover:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-deep}"
  button-destructive:
    backgroundColor: "{colors.critical-strong}"
    textColor: "#ffffff"
    typography: "{typography.button-md}"
    rounded: "{rounded.pill}"
  button-disabled:
    opacity: 0.5
    cursor: not-allowed
  button-icon-circular:
    backgroundColor: "transparent"
    textColor: "{colors.muted-text}"
    rounded: "{rounded.pill}"
    size: 40px
  button-icon-circular-hover:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
  pill-tab:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm-bold}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
    border: "1px solid {colors.hairline}"
  pill-tab-active:
    backgroundColor: "{colors.ink-button}"
    textColor: "{colors.on-ink-button}"
    border: "1px solid {colors.ink-button}"
  card-page:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.xl}"
    padding: "{spacing.xl}"
    border: "1px solid {colors.hairline-soft}"
    shadow: none
  card-feature:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.xxl}"
    padding: "{spacing.xl}"
    border: "1px solid {colors.hairline-soft}"
  card-feature-hover:
    border: "1px solid {colors.primary}"
    transform: "translateY(-2px)"
  card-stat:
    backgroundColor: "{colors.surface-soft}"
    rounded: "{rounded.xl}"
    padding: "{spacing.base} {spacing.lg}"
  text-input:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    height: 44px
    padding: "0 {spacing.sm}"
    border: "1px solid {colors.hairline}"
  text-input-focused:
    border: "2px solid {colors.primary}"
    ring: "3px {colors.primary-soft}"
  text-input-error:
    border: "1px solid {colors.critical}"
  text-input-compact:
    height: 36px            # Celdas OJT, edición en línea, filtros de tabla
  search-pill:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    placeholderColor: "{colors.muted-text}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.pill}"
    height: 40px
    padding: "0 16px 0 40px"
  badge:
    typography: "{typography.caption-bold}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  badge-success:
    backgroundColor: "{colors.success-soft-bg}"
    textColor: "{colors.success-soft-text}"
  badge-warning:
    backgroundColor: "{colors.warning-soft-bg}"
    textColor: "{colors.warning-soft-text}"
  badge-critical:
    backgroundColor: "{colors.critical-soft-bg}"
    textColor: "{colors.critical-soft-text}"
  badge-info:
    backgroundColor: "{colors.info-soft-bg}"
    textColor: "{colors.info-soft-text}"
  badge-neutral:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.muted-text}"
    border: "1px solid {colors.hairline-soft}"
  status-dot:
    size: 8px
    rounded: "{rounded.pill}"
  data-table:
    container: "{rounded.xl}, border 1px {colors.hairline-soft}, overflow-x auto"
    headerBackground: "{colors.ink-button}"
    headerText: "{colors.on-ink-button}"
    headerTypography: "{typography.table-header}"
    rowHeight: 48px
    rowAltBackground: "{colors.surface-soft}"
    rowHoverBackground: "{colors.primary-soft}"
    rowDivider: "1px solid {colors.hairline-soft}"
    cellTypography: "{typography.body-sm}"
  dialog:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.xl}"
    padding: "{spacing.xl}"
    overlay: "rgba(25, 43, 82, 0.45)"
    shadow: "0 24px 48px -12px rgba(25, 43, 82, 0.35)"
  sidebar:
    backgroundColor: "{colors.sidebar}"
    width: 256px
    padding: "{spacing.base}"
  sidebar-item:
    textColor: "{colors.on-sidebar}"
    typography: "{typography.body-sm-bold}"
    rounded: "{rounded.pill}"
    height: 40px
    padding: "0 16px"
  sidebar-item-hover:
    backgroundColor: "rgba(255, 255, 255, 0.08)"
  sidebar-item-active:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
  page-header:
    gap: "{spacing.xs}"
    marginBottom: "{spacing.xxl}"
    title: "{typography.page-title}"
    description: "{typography.body-sm} {colors.ink-secondary}"
  empty-state:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.xxl}"
    padding: "{spacing.section} {spacing.xl}"
    border: "1px dashed {colors.hairline}"
    iconContainer: "56px círculo {colors.primary-soft}, ícono {colors.primary}"
  toast:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.xl}"
    border: "1px solid {colors.hairline-soft}"
    shadow: "0 8px 24px -8px rgba(25, 43, 82, 0.25)"
---

# DESIGN.md: Sistema de Capacitaciones (Safe Demo)

> **Qué es este documento.** Es la especificación **objetivo** del rediseño visual, no la descripción del código actual. El estado actual está documentado en [docs/DESIGN-AUDIT.md](docs/DESIGN-AUDIT.md); toda referencia a "hoy" o "actual" apunta allí.
>
> **Para el agente:**
> - El rediseño es **solo visual**. No se cambian lógica, rutas, endpoints, consultas, props, handlers, validaciones ni flujos. No se pierde ninguna funcionalidad.
> - Los bugs funcionales y de seguridad de DESIGN-AUDIT §10.4–10.6 quedan **fuera de alcance**. Si te encuentras con uno, anótalo en `docs/REDESIGN-NOTES.md` y no lo arregles.
> - Los colores `data-*` se guardan en la base de datos. Nunca cambies sus valores ni cómo se guardan; solo cómo se presentan.
> - Los hex del front matter son la fuente de verdad. Los HSL de §2.4 son una conversión para `globals.css`.
> - Si algo de este documento es ambiguo, pregunta antes de implementar.

## Índice

1. [Overview](#1-overview)
2. [Colores](#2-colores)
3. [Tipografía](#3-tipografía)
4. [Layout](#4-layout)
5. [Elevación y profundidad](#5-elevación-y-profundidad)
6. [Formas](#6-formas)
7. [Componentes](#7-componentes)
8. [Estados y feedback](#8-estados-y-feedback)
9. [Accesibilidad](#9-accesibilidad)
10. [Responsive](#10-responsive)
11. [Do's and Don'ts](#11-dos-and-donts)
12. [Mapeo desde el estado actual](#12-mapeo-desde-el-estado-actual)
13. [Guía de iteración](#13-guía-de-iteración)
14. [Known gaps y decisiones abiertas](#14-known-gaps-y-decisiones-abiertas)

---

## 1. Overview

Herramienta interna para Recursos Humanos, supervisores y evaluadores. La toman de Meta:

- **Lienzo limpio y jerarquía tipográfica corta**: un solo título por página, secciones claras y el texto `body-sm` como base.
- **Geometría pill**: todos los botones, badges, chips, pestañas y la búsqueda son píldoras.
- **Tarjetas muy redondeadas y planas**: `rounded.xl` (16 px) para tarjetas de página y `rounded.xxl` (24 px) para las tarjetas destacadas. Se separan con borde fino (`hairline-soft`), no con sombra.
- **Doble CTA**: la acción principal en azul (`primary`) junto a una secundaria en outline. El navy (`ink-button`) cumple el papel del botón negro de Meta: estructura y navegación (pestañas activas, cabeceras de tabla, menú).
- **Elevación reservada**: la sombra solo indica que algo flota (diálogos, toasts, menú móvil).

Lo que **no** se toma de Meta: Optimistic VF (fuente propietaria), la escala de 48–64 px de los héroes de marketing, la fotografía a sangre, los componentes de e-commerce y la política sin hover. Esta app sí documenta hover, porque se usa con ratón en escritorio.

**Rasgos clave**
- Paleta Safe Demo: azul `#2166be`, navy `#192b52`, grises fríos `#dfe1e7` / `#f2f3f5`.
- Inter con letter-spacing ligeramente negativo en títulos y texto.
- Píldoras en todo lo interactivo; 8 px en campos de formulario.
- Un único fondo de página, un único sistema de toasts y una única fuente de presentación de estados.

---

## 2. Colores

### 2.1 Marca y acento

| Token | Hex | Uso |
|---|---|---|
| `primary` | `#2166be` | Acción principal (un solo botón `primary` por zona), foco, ítem activo del menú, spinner, enlaces |
| `primary-deep` | `#1a5299` | Hover y pressed del primario; enlace activo |
| `primary-soft` | `#e9f0f8` | Hover de `ghost`/`outline`, hover de fila de tabla, fondo informativo, halo de foco |
| `ink-button` | `#192b52` | Botón `ink`, pestaña activa, cabecera de tabla, títulos de módulo DNC, trazo de firma |
| `sidebar` | `#192b52` | Fondo del menú lateral (mismo valor que `ink-button`) |
| `accent-category` | `#4A249D` | Etiqueta "Curso" en el DNC de empleado y en el calendario. No se usa en botones |

> Unificación: `#216bba` (el `--primary` de antes) y `#172b54` (el `--sidebar` de antes) **desaparecen**. Toda la interfaz usa `#2166be` y `#192b52`.

### 2.2 Superficies y texto

| Token | Hex | Uso |
|---|---|---|
| `page` | `#dfe1e7` | Fondo de **todas** las páginas con sesión. Se eliminan `bg-slate-50` y el degradado de los cuestionarios |
| `canvas` | `#ffffff` | Tarjetas, diálogos, menús desplegables, inputs |
| `surface-soft` | `#f2f3f5` | Filas alternas, `card-stat`, `search-pill`, hover de íconos |
| `muted` | `#d5d7dd` | Fondos atenuados heredados (skeleton) |
| `hairline` | `#b9bdc6` | Borde de inputs, selects y `button-secondary` |
| `hairline-soft` | `#dcdee2` | Borde de tarjetas, divisores de tabla y secciones |
| `ink` | `#2e2e2e` | Texto principal y **todos** los `h1` (se elimina la alternancia con navy) |
| `ink-secondary` | `#5c5c5c` | Texto secundario **sobre `page`** (descripción del page-header, textos fuera de tarjetas) |
| `muted-text` | `#666666` | Texto secundario **sobre `canvas` / `surface-soft`** |
| `disabled` | `#8a8f99` | Íconos y textos deshabilitados (no informativos) |

### 2.3 Semánticos

Cada familia semántica tiene tres usos:
1. **Relleno con texto blanco** (`*-strong`): botones y badges sólidos.
2. **Par suave** (`*-soft-bg` + `*-soft-text`): badges de estado y avisos. Es la presentación por defecto.
3. **Color de marca** (`success`, `critical`): íconos, bordes y puntos. Nunca como fondo de texto blanco pequeño.

| Familia | Marca | Strong | Soft bg / text |
|---|---|---|---|
| Éxito | `#2ca04f` | `#23803f` | `#dcfce7` / `#166534` |
| Error | `#d54444` | `#b83838` | `#fee2e2` / `#991b1b` |
| Advertencia | `#b45309` | `#b45309` | `#fef3c7` / `#92400e` |
| Información | `#2166be` | `#2166be` | `#dbeafe` / `#1e40af` |

> Advertencia usa **solo amber**. Las familias `yellow-*` y `orange-*` desaparecen como señal de advertencia.

### 2.4 Tokens CSS (`globals.css`, en HSL sin `hsl()`)

| Variable | HSL | Hex |
|---|---|---|
| `--background` | `225 14% 89%` | `#dfe1e7` |
| `--foreground` | `0 0% 18%` | `#2e2e2e` |
| `--card` / `--popover` | `0 0% 100%` | `#ffffff` |
| `--card-foreground` / `--popover-foreground` | `0 0% 18%` | `#2e2e2e` |
| `--primary` | `214 70% 44%` | `#2166be` |
| `--primary-deep` | `214 71% 35%` | `#1a5299` |
| `--primary-soft` | `212 52% 94%` | `#e9f0f8` |
| `--primary-foreground` | `0 0% 100%` | `#ffffff` |
| `--ink-button` / `--sidebar` | `221 53% 21%` | `#192b52` |
| `--sidebar-foreground` | `0 0% 95%` | `#f2f2f2` |
| `--secondary` | `214 5% 74%` | `#b9bcc0` |
| `--secondary-foreground` | `0 0% 18%` | `#2e2e2e` |
| `--muted` | `225 11% 85%` | `#d5d7dd` |
| `--muted-foreground` | `0 0% 40%` | `#666666` |
| `--ink-secondary` | `0 0% 36%` | `#5c5c5c` |
| `--surface-soft` | `220 13% 95%` | `#f2f3f5` |
| `--accent` | `212 52% 94%` | `#e9f0f8` (**deja de ser igual a `--primary`**) |
| `--accent-foreground` | `214 71% 35%` | `#1a5299` |
| `--destructive` | `0 53% 47%` | `#b83838` ⚠️ ver §14 |
| `--destructive-foreground` | `0 0% 100%` | `#ffffff` |
| `--success` | `138 57% 40%` | `#2ca04f` |
| `--warning` | `26 90% 37%` | `#b45309` |
| `--info` | `214 70% 44%` | `#2166be` |
| `--border` / `--input` | `222 10% 75%` | `#b9bdc6` |
| `--hairline-soft` | `220 9% 87%` | `#dcdee2` |
| `--ring` | `214 70% 44%` | `#2166be` |
| `--radius` | `1rem` | 16 px (`rounded-lg` de shadcn = tarjetas) |

Notas de implementación:
- Si un HSL redondeado no reproduce el hex exacto, usa decimales. Manda el hex.
- `--chart-1…5`: defínelos con `primary`, `ink-button`, `success`, `warning` y `accent-category`, **o** quita la referencia de `tailwind.config.ts`. No los dejes referenciados sin existir.
- `tailwind.config.ts` debe mapear todos los tokens anteriores, y `content` debe incluir `./lib/**/*.{ts,tsx}`.

### 2.5 Colores de datos (no editables)

Los colores de detección y del semáforo de promedios se guardan en la base o son la convención de negocio. Se conservan **tal cual**:

| Dato | Hex | Fila en `/detecciones` (fondo / texto) |
|---|---|---|
| Tomado | `#22c55e` | `#408A71` / `#091413` |
| No tomado | `#ef4444` | `#F05454` / `#121212` |
| Reprogramado | `#FFB433` | `#FFC947` / `#0A1931` |
| Actualización | `#2166be` ⚠️ (hoy también `#3b82f6`; ver §14) | `#1D546D` / `#F3F4F4` |
| Semáforo ≥ 90 / ≥ 80 / < 80 | `#22c55e` / `#FFB433` / `#ef4444` | — |

Reglas de presentación de los colores de datos:
- Se muestran como **punto** (`status-dot`), **relleno de celda** o **fondo de fila**, siempre acompañados de su etiqueta de texto.
- **Nunca** se usan como color de texto sobre blanco (fallan el contraste; ver §9). Cuando haga falta texto coloreado, se usa el `*-soft-text` de la familia semántica equivalente.

### 2.6 Estados de entidades → presentación

La presentación se centraliza en `lib/status-presentation.ts` (una sola fuente; ver §12). El mismo estado se ve **igual** en todas las pantallas.

| Entidad | Estado | Etiqueta | Badge |
|---|---|---|---|
| Curso | `draft` | Borrador | `badge-neutral` |
| Curso | `active` | En Curso | `badge-success` (punto `course-active`) |
| Curso | `closed` | Finalizado | `badge-critical` (punto `course-closed`) |
| Cuestionario | `completed` | Completado | `badge-success` |
| Cuestionario | `pending` | Pendiente | `badge-warning` |
| Cuestionario | `locked` | Bloqueado | `badge-neutral` |
| Instancia OJT | `draft` | Borrador | `badge-neutral` |
| Instancia OJT | `in_progress` | En Progreso | `badge-info` |
| Instancia OJT | `completed` | Completado | `badge-success` |
| Instancia OJT | `locked` | Bloqueado | `badge-critical` |
| Detección | cualquiera | Su etiqueta | Badge neutral con `status-dot` del color de datos |

Calendario DNC: se conserva la regla "color sólido = realizado, mismo color al 40 % = programado".

---

## 3. Tipografía

### 3.1 Familia

**Inter** (`next/font/google`, subconjunto `latin`), como hoy. Reemplaza a Optimistic VF de Meta. Se copia de Meta la **estructura de roles** y el letter-spacing negativo; la escala se reduce para una app con mucha información. `font-mono` solo para números de empleado y códigos. Las cifras de tablas, promedios y fechas usan `tabular-nums`.

### 3.2 Jerarquía

| Rol | Tamaño | Peso | Line-height | Tracking | Uso | Tailwind sugerido |
|---|---|---|---|---|---|---|
| `page-title` | 30 → 36 px (`lg`) | 700 | 1.2 | -0.6 px | Único `h1` por página | `text-3xl lg:text-4xl font-bold tracking-tight` |
| `section-title` | 20 px | 600 | 1.3 | -0.3 px | `h2`: grupos por mes, secciones de formulario | `text-xl font-semibold` |
| `card-title-lg` | 24 px | 700 | 1.25 | -0.4 px | Año en `YearCard` | `text-2xl font-bold` |
| `card-title` | 18 px | 600 | 1.33 | -0.2 px | `h3`, `CardTitle`, `DialogTitle` | `text-lg font-semibold` |
| `subtitle` | 16 px | 600 | 1.5 | -0.16 px | Subtítulos, `h4` | `text-base font-semibold` |
| `body-md` | 16 px | 400 | 1.5 | -0.16 px | Textos largos (instrucciones de cuestionario) | `text-base` |
| `body-sm` | 14 px | 400 | 1.43 | -0.14 px | **Texto dominante**, celdas de tabla, inputs | `text-sm` |
| `body-sm-bold` | 14 px | 600 | 1.43 | -0.14 px | Etiquetas de campo, menú, pestañas | `text-sm font-semibold` |
| `button-md` | 14 px | 600 | 1.43 | -0.14 px | Botones | `text-sm font-semibold` |
| `caption` | 12 px | 400 | 1.33 | 0 | Ayudas, metadatos, fechas secundarias | `text-xs` |
| `caption-bold` | 12 px | 600 | 1.33 | 0 | Badges | `text-xs font-semibold` |
| `table-header` | 12 px | 600 | 1.33 | +0.2 px | Cabecera de tabla, sin mayúsculas forzadas | `text-xs font-semibold` |
| `micro` | 10 px | 500 | 1.4 | 0 | **Solo** calendario DNC y celdas OJT | `text-[10px] font-medium` |

### 3.3 Principios

- **Un `h1` por página**, siempre `page-title` en color `ink`. `/course/[id]`, los cuestionarios, `/login` y `/reports` también lo tienen; su título deja de ir en `CardTitle`.
- Sin saltos de nivel: `h1 → h2 → h3`.
- Botones, pestañas y etiquetas de menú comparten 14 px / 600, como en Meta comparten `button-md` / `body-sm-bold`.
- El peso 700 se reserva para `page-title` y `card-title-lg`. El resto de énfasis usa 600.
- `text-[10px]` queda limitado a los dos contextos densos indicados.

---

## 4. Layout

### 4.1 Espaciado

Escala de Tailwind (1 = 4 px) con estos pasos nombrados: `xxs` 4 · `xs` 8 · `sm` 12 · `base` 16 · `lg` 20 · `xl` 24 · `xxl` 32 · `xxxl` 40 · `section` 48.

| Contexto | Valor |
|---|---|
| Entre page-header y contenido | `xxl` (32 px) |
| Entre secciones de una página | `xxl` (32 px); `section` (48 px) entre bloques sin relación |
| Padding interno de `card-page` / `card-feature` | `xl` (24 px); `base` (16 px) por debajo de `sm` |
| Entre campos de formulario | `base` (16 px); `xs` (8 px) de etiqueta a campo |
| Grupo de botones | `sm` (12 px) |
| Grid de tarjetas | `xl` (24 px) |
| Filtros sobre una tabla | `sm` (12 px) |

### 4.2 Estructura

- **Menú lateral** fijo de 256 px desde `lg`; por debajo, se abre con el botón de menú (comportamiento actual intacto).
- **`PageShell`** (contenedor estándar, obligatorio en todas las rutas con sesión): `min-h-screen bg-page p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8`. El `pt-16` deja espacio al botón de menú en móvil; `/course/[id]` y `/reports` dejan de ser excepciones.
- **`PageHeader`**: breadcrumb opcional → `h1` → descripción opcional (`ink-secondary`) → acciones alineadas a la derecha en desktop y debajo del título en móvil.
- **Anchos máximos** (se conservan): `max-w-7xl` listados · `max-w-5xl` DNC · `max-w-4xl` formularios · `max-w-3xl` ficha de empleado y cuestionarios · `max-w-[1600px]` instancia OJT.
- **Grid de tarjetas** en `/`: 1 → 2 (`md`) → 3 (`lg`) → 4 (`xl`) columnas.
- **Tabla / tarjetas**: empleados y participantes siguen mostrando tabla desde `lg` y tarjetas por debajo.

### 4.3 Filosofía de espacio en blanco

A diferencia de Meta, el espacio aquí no es para la fotografía: sirve para **agrupar**. Las tarjetas dan aire entre bloques (24–32 px), pero dentro de tablas, calendario y formularios OJT la densidad se mantiene (filas de 48 px, celdas compactas de 36 px).

---

## 5. Elevación y profundidad

Sistema **plano**, como en Meta. La profundidad viene del contraste entre `page` (`#dfe1e7`) y `canvas` (blanco), más el borde `hairline-soft`.

| Nivel | Tratamiento | Uso |
|---|---|---|
| 0 | Sin sombra, borde `1px hairline-soft` | Tarjetas de página, tarjetas de año/curso, tablas, empty states |
| 1 | `0 1px 2px rgba(25,43,82,0.06)` | Hover de `card-feature` (más el borde `primary`) |
| 2 | `0 8px 24px -8px rgba(25,43,82,0.25)` | Toasts, menús desplegables, selects abiertos |
| 3 | `0 24px 48px -12px rgba(25,43,82,0.35)` | Diálogos, menú lateral móvil |

- `shadow-lg` deja de usarse en tarjetas de página (patrón actual `border-none shadow-lg` → nivel 0).
- Overlay de diálogos: navy al 45 % (`rgba(25,43,82,0.45)`) en lugar de `bg-black/80`.
- Las sombras usan el navy como tinte, no negro puro.

---

## 6. Formas

| Token | Valor | Uso |
|---|---|---|
| `rounded.xs` | 2 px | Marca del checkbox |
| `rounded.sm` | 4 px | Checkbox, ítems de menú desplegable, celdas del calendario DNC |
| `rounded.md` | 6 px | Celdas de entrada OJT, chips internos |
| `rounded.lg` | 8 px | Inputs, selects, textarea, lienzo de firma |
| `rounded.xl` | 16 px | `card-page`, diálogos, contenedor de tabla, toasts, `card-stat` |
| `rounded.xxl` | 24 px | `card-feature` (año, curso, plantilla OJT), empty states |
| `rounded.xxxl` | 32 px | Panel de login / cambio de contraseña |
| `rounded.pill` | 9999 px | Botones, badges, pestañas, search, ítems del menú lateral, avatar |

Reglas:
- Los botones **nunca** son cuadrados. Es la firma visual del sistema, como en Meta.
- Los campos de texto **no** son píldoras (8 px), salvo la búsqueda (`search-pill`).
- Las tablas mantienen esquinas rectas por dentro; solo el contenedor se redondea (`rounded.xl` con `overflow-hidden`).

---

## 7. Componentes

### 7.1 Botones (primitiva `components/ui/button.tsx`)

Se **conservan** los nombres de variante y tamaño actuales para no romper ningún uso; se agrega `ink`.

| Variante | Componente | Cuándo |
|---|---|---|
| `default` | `button-primary` | Acción principal de la pantalla o diálogo: Crear, Guardar, Inscribir, Descargar PDF. **Una por zona** |
| `ink` (nueva) | `button-ink` | Acción fuerte que no es la principal o en contextos de navegación: "Ver DNC", "Ir a instancias" |
| `outline` | `button-secondary` | Acción secundaria junto a la principal y **siempre** "Cancelar" |
| `secondary` | Igual que `outline` (alias, para no romper usos) | — |
| `ghost` | `button-ghost` | Acciones terciarias, botones de tabla, "Volver" |
| `destructive` | `button-destructive` | Eliminar, Dar de baja, confirmar borrado |
| `link` | Texto `primary`, subrayado en hover | Enlaces en línea |

| Tamaño | Alto | Uso |
|---|---|---|
| `sm` | 36 px | Acciones dentro de tablas y tarjetas |
| `default` | 40 px | Estándar |
| `lg` | 44 px | Login, CTA de empty state, pie de cuestionario |
| `icon` | 40 × 40 circular | Íconos sueltos: editar, borrar, cerrar |

Estados: hover (`primary-deep` / borde `ink` / `primary-soft`), foco con anillo de 2 px `ring` y offset de 2 px, deshabilitado al 50 % de opacidad. En carga: deshabilitado, texto que cambia ("Guardando...") y spinner de 16 px a la izquierda en **todos** los botones que hoy cambian de texto.

**Patrón de doble CTA** (pie de diálogos y formularios): `[Cancelar: outline] [Acción: default]`, alineados a la derecha; en móvil, apilados con la acción arriba. En confirmaciones de borrado: `[Cancelar: outline] [Eliminar: destructive]`.

### 7.2 Pestañas

- `pill-tab` / `pill-tab-active` (navy) para **todas** las pestañas: Activos / Bajas en empleados e instancias OJT, y las `Tabs` de promedios mensuales.
- Se recomienda pasar las pestañas manuales a `Tabs` de Radix **solo si** el estado y los handlers quedan iguales. Si no, se aplican las clases pill a los botones actuales.

### 7.3 Tarjetas

| Componente | Dónde | Detalle |
|---|---|---|
| `card-page` | Todo contenedor de contenido (formularios, detalle de curso, ficha de empleado, secciones DNC) | `Card` con borde `hairline-soft`, `rounded.xl`, sin sombra |
| `card-feature` | `YearCard`, `CourseCard`, tarjetas de plantilla OJT | `rounded.xxl`. Hover: borde `primary` + `translateY(-2px)` + elevación 1. **Debe ser un `<Link>`** (ver §9) |
| `card-stat` | Contadores y resúmenes (participantes, promedios, totales) | `surface-soft`, sin borde; número en `card-title-lg tabular-nums` y etiqueta en `caption` `muted-text` |

`YearCard`: año en `card-title-lg`, metadatos en `caption`, flecha `ChevronRight` en un círculo `primary-soft` en la esquina.
`CourseCard`: nombre en `card-title`, fecha y duración en `caption` con íconos de 14 px, badge de estado arriba a la derecha. Si no hay fecha de inicio se muestra "Sin fecha" en lugar de la fecha de hoy (cambio visual del texto mostrado; no altera datos).

### 7.4 Formularios

| Componente | Detalle |
|---|---|
| `text-input` | 44 px, `rounded.lg`, borde `hairline`; foco con borde 2 px `primary` y halo `primary-soft` |
| `text-input-compact` | 36 px para celdas OJT, edición en línea de área y filtros |
| `text-input-error` | Borde `critical`, mensaje debajo en `caption` `critical-soft-text` con ícono `AlertCircle` de 14 px |
| `select` | Misma medida y estilo que `text-input`. Los `<select>` nativos pasan a `Select` de Radix **solo si** el cambio es 1:1 (mismo `value`, mismo `onChange`); si no, se estilizan como `text-input` |
| `textarea` | Mismo estilo, mínimo 96 px |
| Checkbox / radio | 18 px; marcado con relleno `primary` |
| `search-pill` | Búsqueda de listados y de `EmployeeSearcher`; ícono `Search` a la izquierda en `muted-text` |
| Etiqueta | `body-sm-bold`, siempre asociada con `htmlFor` |
| Obligatorio | Asterisco `critical` después de la etiqueta, en **todos** los formularios |
| Ayuda | `caption` `muted-text` debajo del campo |
| Sección DNC plegable | Cabecera `subtitle` con chevron que rota; contenido en `surface-soft` con `rounded.lg` |

**Opciones de escala de los cuestionarios** (40/60/80/100; N/A, <25 %…): botones de radio como tarjetas (`rounded.lg`, borde `hairline`, alto mínimo 44 px); seleccionada con borde 2 px `primary` y fondo `primary-soft`, como el `radio-option-selected` de Meta con el azul propio.

**Firma OJT**: el lienzo conserva 600×220 y el trazo de 2 px `#192b52`. Contenedor `rounded.lg` con borde punteado `hairline`; botones "Limpiar" (`ghost`) y "Guardar firma" (`default`). Firma guardada: imagen dentro de `surface-soft` con el badge "Firmado".

### 7.5 Badges

`badge` en píldora, `caption-bold`, padding `2px 10px`, con variantes `success`, `warning`, `critical`, `info` y `neutral` (pares suaves de §2.3). Se conservan las variantes actuales de shadcn (`default`, `secondary`, `destructive`, `outline`) como alias para no romper usos. Opcionalmente llevan un `status-dot` de 8 px a la izquierda.

### 7.6 Tablas (`DataTableShell`)

- Contenedor `rounded.xl` con borde `hairline-soft`, `overflow-x-auto` y fondo `canvas`.
- Cabecera navy (`ink-button`) con texto blanco en `table-header`; se fija arriba (`sticky top-0`) cuando la tabla tiene scroll vertical.
- Filas de 48 px; alternas en `surface-soft`; hover en `primary-soft`; divisor `hairline-soft`.
- Celdas en `body-sm`; números alineados a la derecha con `tabular-nums`.
- Acciones de fila: botones `icon` / `sm` `ghost` alineados a la derecha, **siempre visibles** (no solo en hover).
- Se conservan columnas, orden y anchos mínimos (la tabla OJT ≥ 1700 px con scroll horizontal).
- Calendario DNC: celdas `rounded.sm` de los colores de datos, encabezados ENE–DIC en `table-header` y columna de curso fija a la izquierda.
- Filas de `/detecciones`: conservan sus fondos de datos (§2.5); la confirmación en la propia fila ("¿Quitar?", "¿Eliminar?") pasa a botones `sm` (`destructive` + `ghost`).

### 7.7 Diálogos

- `Dialog` / `AlertDialog`: `rounded.xl`, padding `xl`, overlay navy al 45 %, elevación 3. Se conservan la animación de 200 ms y `max-w-lg` (los formularios largos pueden usar `max-w-2xl`).
- Título `card-title`, descripción `body-sm` `muted-text`.
- Los diálogos largos (detecciones, curso) tienen cabecera y pie fijos con el cuerpo desplazable (`max-h-[90vh]`).
- `DeteccionFormModal`: sus pestañas internas usan `pill-tab`.
- `ConfirmDialog`: sin cambios de API; solo hereda los estilos.
- Texto oculto de cierre: "Cerrar" (hoy "Close").

### 7.8 Navegación

**Menú lateral (`Sidebar`)**
- Fondo `sidebar` navy, 256 px, padding 16 px.
- Logo blanco arriba (`h-12`), con 24 px de margen inferior.
- Ítems `sidebar-item`: píldora de 40 px, ícono de 18 px + etiqueta `body-sm-bold`, hover blanco al 8 %, **activo** con relleno `primary` y `aria-current="page"`.
- Los 8 enlaces se conservan, en el mismo orden.
- Pie: planta (`caption`, blanco al 60 %), usuario y botón "Cerrar sesión" (`ghost` sobre navy: texto blanco, hover blanco al 8 %).
- Móvil: el botón de menú es circular de 40 px, fijo arriba a la izquierda, con `aria-label="Abrir menú"` / "Cerrar menú". La capa de fondo es navy al 45 %.

**Breadcrumb**: en `PageHeader`, en `caption`; padres en `muted-text`/`ink-secondary` con hover `primary`, el actual en `ink`, separador `ChevronRight` de 12 px. Mismas rutas que hoy.

**Botón "Volver"**: `ghost` `sm` con `ArrowLeft`, arriba del breadcrumb.

**Saltar al contenido**: enlace oculto que aparece al recibir foco, antes del menú.

### 7.9 Componentes descartados de Meta

`hero-band-marketing`, `card-feature-photo`, `card-promo-strip`, `promo-banner`, `product-gallery-pdp`, `color-sku-picker-row`, `color-swatch-circle`, `card-checkout-summary`, `product-thumbnail`, `warranty-card`, `why-buy-tile`, `testimonial-customer-card`, `footer-region` y `faq-accordion`. Son de comercio y marketing, y no hay pantallas equivalentes en esta app.

---

## 8. Estados y feedback

| Estado | Especificación |
|---|---|
| Carga de sesión | `ProtectedRoute`: spinner de 32 px `primary` + "Cargando..." centrado, con `role="status"` |
| Carga de página | **Un solo patrón**: `Skeleton` (`muted`, `rounded.lg`) que imita la estructura (tarjetas, filas de tabla) y `LoadingState` (`role="status"`, `aria-live="polite"`). Reemplaza los bloques `animate-pulse`, el spinner de 40 px y el texto simple |
| Carga en botón | Deshabilitado + texto de carga + spinner de 16 px |
| Vacío | `EmptyState`: `rounded.xxl`, borde punteado `hairline`, ícono en círculo `primary-soft` de 56 px, título `card-title`, descripción `body-sm` y CTA opcional `default` `lg`. Se conserva la distinción "sin datos" (con CTA) / "sin resultados" (con botón para limpiar filtros) |
| Error de operación | Toast de error |
| Error de formulario | En línea bajo el campo (`text-input-error`). Errores generales: aviso `critical-soft` arriba del formulario |
| Error de carga | Aviso en la página (`critical-soft`, `rounded.xl`, botón "Reintentar"), además del log. Aplica a `/detecciones`, que hoy solo escribe en consola |
| Autoguardado OJT | Indicador discreto junto a la celda o en la cabecera: "Guardando…" / "Guardado" / "Error al guardar" (con toast). No cambia la lógica de `onBlur` |
| Éxito | Toast de éxito |
| Enlace público no válido | `EmptyState` con ícono `LinkOff` y título "Enlace no válido" dentro de `PageShell` sin menú |
| Avisos en página | `Alert` con pares suaves: info (`info-soft`), advertencia (`warning-soft`), error (`critical-soft`), éxito (`success-soft`); `rounded.xl`, ícono a la izquierda |

**Toasts: un solo sistema** (la elección es una decisión abierta; ver §14).
- Posición: abajo a la derecha en desktop y arriba en móvil. Duración: 3000 ms (4000 ms para errores).
- Estilo `toast`: tarjeta `canvas`, `rounded.xl`, elevación 2, ícono de color semántico a la izquierda y título `body-sm-bold` ("Éxito", "Guardado", "Error", como hoy).
- El `alert()` de la firma OJT pasa al toast de error.

---

## 9. Accesibilidad

### 9.1 Contraste (WCAG AA: 4.5:1 normal, 3:1 grande); calculado

| Combinación | Ratio | AA |
|---|---|---|
| Blanco sobre `primary` `#2166be` | 5.66 | ✅ |
| Blanco sobre `primary-deep` `#1a5299` | 7.75 | ✅ |
| Blanco sobre navy `#192b52` | 13.92 | ✅ |
| Blanco sobre `accent-category` `#4A249D` | 10.34 | ✅ |
| `ink` sobre `page` | 10.39 | ✅ |
| `muted-text` `#666` sobre blanco | 5.74 | ✅ |
| `muted-text` `#666` sobre `surface-soft` | 5.17 | ✅ |
| `muted-text` `#666` sobre `page` | 4.39 | ❌, por eso existe `ink-secondary` |
| `ink-secondary` `#5c5c5c` sobre `page` | 5.11 | ✅ |
| Blanco sobre `critical` `#d54444` | 4.43 | ❌, por eso los rellenos usan `critical-strong` |
| Blanco sobre `critical-strong` `#b83838` | 5.74 | ✅ |
| Blanco sobre `success` `#2ca04f` | 3.36 | ❌, por eso los rellenos usan `success-strong` |
| Blanco sobre `success-strong` `#23803f` | 4.96 | ✅ |
| Blanco sobre `course-active` `#379777` | 3.59 | ❌ ⚠️ ver §14 |
| Blanco sobre `course-active-strong` `#2b7a5f` | 5.18 | ✅ |
| Blanco sobre `warning` `#b45309` | 5.02 | ✅ |
| Pares suaves success / critical / warning / info | 6.49 / 6.80 / 6.37 / 7.15 | ✅ |
| `primary` sobre `primary-soft` (hover ghost) | 4.93 | ✅ |
| `#FFB433` con texto negro | 11.83 | ✅ |
| `#22c55e` / `#FFB433` / `#ef4444` como texto sobre blanco | 2.28 / 1.78 / 3.76 | ❌, por eso solo se usan como punto o relleno con etiqueta (§2.5) |
| `disabled` `#8a8f99` sobre blanco | 3.25 | Solo para elementos deshabilitados (exentos) e íconos no informativos |
| `hairline` `#b9bdc6` sobre blanco (borde de input) | 1.88 | ⚠️ por debajo de 3:1 para componentes; ver §14 |

### 9.2 Requisitos

- **Teclado**: `YearCard`, `CourseCard` y las tarjetas de plantilla OJT son `<Link>` (mismo destino que hoy). Los resultados de `OjtEmployeeSelect` y `EmployeeSearcher` se navegan con flechas y se eligen con Enter (`role="listbox"` / `role="option"`).
- **Foco visible** en todo elemento interactivo (anillo de 2 px `ring`, offset de 2 px). Cada `focus:outline-none` debe tener reemplazo.
- **ARIA en español**: `aria-label` en todos los botones de solo ícono (hoy dependen de `title`), "Abrir menú", "Cerrar", "Eliminar curso", etc.
- **Etiquetas** asociadas con `htmlFor`, incluidas las de `/login`.
- **Navegación**: `aria-current="page"` en el menú y enlace "Saltar al contenido".
- **Anuncios**: `role="status"` / `aria-live="polite"` en carga y autoguardado, y `role="alert"` en errores de formulario.
- **Acciones ocultas**: renombrar y eliminar curso en `/year/[id]` son visibles siempre en táctil y al recibir foco (en desktop pueden atenuarse al 60 % sin hover).
- **Estado ≠ solo color**: todo color de estado va con texto.
- **Movimiento reducido**: `@media (prefers-reduced-motion: reduce)` desactiva transformaciones y reduce las transiciones a 0.01 ms.
- **Firma**: el lienzo sigue funcionando con puntero. La alternativa sin puntero queda como known gap (§14).
- **Objetivos táctiles**: mínimo 40 px (botones `default`/`icon`) y 44 px en inputs y en los botones del flujo público.

---

## 10. Responsive

### 10.1 Breakpoints (Tailwind por defecto)

| Nombre | Ancho | Cambios clave |
|---|---|---|
| Móvil | < 640 px | Una columna; padding de página 16 px; padding de tarjetas 16 px; acciones del page-header debajo del título; pie de diálogo apilado |
| `sm` | ≥ 640 px | Padding de página 24 px; acciones del page-header en línea |
| `md` | ≥ 768 px | Grid de tarjetas a 2 columnas |
| `lg` | ≥ 1024 px | Menú lateral fijo; tablas en lugar de tarjetas en empleados y participantes; `page-title` a 36 px; grid a 3 |
| `xl` | ≥ 1280 px | Grid a 4 |

### 10.2 Reglas de colapso

- El menú se oculta por debajo de `lg` (comportamiento actual) y el botón circular no tapa el título gracias al `pt-16` de `PageShell`.
- Las tablas anchas (OJT, calendario DNC, detecciones) mantienen el scroll horizontal dentro de `DataTableShell`, con la primera columna fija.
- Los filtros de listado se apilan en móvil y la búsqueda ocupa el 100 % del ancho.
- Las pestañas pill hacen scroll horizontal si no caben.
- Duración de transiciones: 150 ms para color, 200 ms para diálogos y 300 ms `ease-in-out` para el menú lateral (se conservan).

---

## 11. Do's and Don'ts

### Do
- Usar `default` (azul) para **una** acción principal por zona y `outline` para "Cancelar" siempre.
- Usar el navy (`ink-button`) para estructura: cabeceras de tabla, pestaña activa, menú, botón `ink`.
- Aplicar `rounded.pill` a todo botón, badge, pestaña, chip y a la búsqueda.
- Separar tarjetas con borde `hairline-soft`, no con sombra.
- Envolver toda página con sesión en `PageShell` + `PageHeader`.
- Tomar etiquetas y variantes de estado **solo** de `lib/status-presentation.ts`.
- Usar `tabular-nums` en cifras, promedios y fechas en tabla.

### Don't
- No escribir hex en componentes (`bg-[#2166be]`, `text-[#192b52]`…). Todo pasa por tokens. Única excepción: los colores de datos de §2.5, leídos desde su fuente.
- No cambiar los valores de los colores de detección ni la forma en que se guardan.
- No usar `yellow-*` u `orange-*` para advertir; solo `warning`.
- No usar un color de datos como color de texto sobre blanco.
- No usar `shadow-lg` en tarjetas de página.
- No usar `muted-text` sobre el fondo `page` (usar `ink-secondary`).
- No esconder acciones solo detrás de hover.
- No introducir acentos nuevos fuera de `primary`, navy y `accent-category`.
- No usar `alert()` ni un segundo sistema de toasts.

---

## 12. Mapeo desde el estado actual

| Patrón actual (DESIGN-AUDIT) | Pasa a |
|---|---|
| `<Button className="bg-[#2166be] hover:bg-[#1a5299] text-white">` | `<Button>` (variante `default`) |
| `#2166be` en íconos, foco, pestañas, spinner | `text-primary`, `border-primary`, `ring-primary` |
| `#192b52` en cabeceras de tabla y títulos DNC | `bg-ink-button` / `text-ink-button` |
| `#0833a2` y `#4b5563` en cabeceras de `/detecciones` | `bg-ink-button` y `bg-surface-soft text-ink` (mismo ternario, mismo comportamiento) |
| `text-[#192b52]` en `h1` | `text-foreground` (`ink`) |
| `Card className="border-none shadow-lg"` | `Card` (`card-page`: borde `hairline-soft`, sin sombra) |
| `bg-slate-50` / degradado `gray-50 → gray-100` | `bg-page` vía `PageShell` |
| `/course/[id]` con `p-8`, `/reports` con `container mx-auto py-8 px-4` | `PageShell` |
| Breadcrumb manual con `ChevronRight` | Slot `breadcrumb` de `PageHeader` |
| `STATUS_DOTS` (`/year/[id]`), `STATUS_COLORS` (`/dnc`), estilos de estado en `course-card` y `/course/[id]` | `lib/status-presentation.ts` |
| `STATUS_CONFIG` / `COLORES_DETECCION` en `lib/detecciones-utils.tsx` | Siguen siendo la fuente de **datos**; `status-presentation.ts` los lee |
| Tablas HTML con cabecera navy | `DataTableShell` |
| `EmployeeList` con primitiva `Table` | `Table` estilizada igual que `DataTableShell` |
| Pestañas manuales (Activos / Bajas) | `pill-tab` |
| Bloques `animate-pulse`, spinner de 40 px, texto "Cargando..." | `Skeleton` + `LoadingState` |
| Vacíos centrados con ícono | `EmptyState` |
| `useToast` + `sonner` + `alert()` | Un solo sistema de toasts |
| "Cancelar" `secondary` u `outline` | `outline` |
| `text-red-600` / `text-destructive` en errores de formulario | `text-input-error` + mensaje `critical-soft-text` |
| `amber-*`, `yellow-*`, `orange-*` de advertencia | `warning` / pares `warning-soft` |
| `emerald-100/800`, `green-*` de éxito | Pares `success-soft` |
| `#379777` / `#B43F3F` en la tarjeta de curso | `badge-success` / `badge-critical` con punto `course-active` / `course-closed` |
| Tarjetas `div onClick` (`YearCard`, `CourseCard`) | `<Link>` con el mismo `href` |
| Acciones visibles solo en hover en `/year/[id]` | Visibles en táctil y con foco |
| `aria-label="Toggle menu"` | `aria-label="Abrir menú"` / "Cerrar menú" |
| `h1` en `CardTitle` (`/course/[id]`, cuestionarios) | `PageHeader` con `h1` |
| Logo blanco sobre fondo claro en `/login` | Logo sobre un panel navy `rounded.xxxl` |
| PDF `course-report` `rgb(52,152,219)` y `attendance-list` `rgb(41,128,185)` | Cabecera navy `rgb(25,43,82)`, como el resto (fase PDF) |

**Componentes nuevos que crea el rediseño:** `PageShell`, `PageHeader`, `DataTableShell`, `EmptyState`, `LoadingState`, `StatusBadge` y `lib/status-presentation.ts`. Ninguno cambia la lógica de las páginas: solo envuelven y presentan.

---

## 13. Guía de iteración

1. Trabaja **por capas**: tokens → primitivas → hex a tokens → layout → patrones compartidos → módulo por módulo → accesibilidad → PDF.
2. Cada fase en su rama, con `pnpm typecheck`, `pnpm lint` y `pnpm build` en verde, y una checklist de QA manual de las pantallas tocadas.
3. Antes de editar un módulo, haz la lista de sus interacciones (botones, guardado `onBlur`, Enter/Escape, búsquedas con debounce, PDF, enlaces públicos, firmas) y, al terminar, verifica que todas sigan conectadas igual.
4. Nombra tokens y componentes tal como aparecen aquí (`primary`, `ink-button`, `card-feature`, `pill-tab-active`); no los parafrasees.
5. Un nuevo estado o variante se agrega primero a este documento (front matter + sección) y después al código.
6. Mantén el azul escaso: si una pantalla tiene más de un `default` visible por zona, uno de ellos debería ser `outline` o `ink`.

---

## 14. Known gaps y decisiones abiertas

Decisiones que el responsable debe confirmar antes o durante la fase correspondiente:

| # | Decisión | Propuesta | Alternativa |
|---|---|---|---|
|    | `--destructive` pasa de `#d54444` a `#b83838` para que el texto blanco cumpla AA (4.43 → 5.74) | Usar `#b83838` en rellenos y conservar `#d54444` (`critical`) para bordes e íconos | Conservar `#d54444` en todo y aceptar 4.43 en botones (texto en negrita de 14 px) |
| D2 | Curso "En Curso" `#379777` no cumple con texto blanco (3.59) | Badge suave `success` + punto `#379777` (el color se conserva como punto) | Rellenar con `#2b7a5f` |
| D3 | "Actualización" tiene dos azules (`#2166be` y `#3b82f6`) | `#2166be` en ambos (solo presentación; no tocar valores guardados) | `#3b82f6` |
| D4 | Sistema de toasts único | `useToast` (Radix): ya lo usa la mayoría de pantallas | `sonner`: API más simple, menos migración en cuestionarios y reportes |
| D5 | Fondo de los cuestionarios públicos | El mismo `page` | `surface-soft`, más claro, para personas externas |
| D6 | Borde de input `#b9bdc6` (1.88:1 sobre blanco) por debajo de 3:1 para componentes | Mantenerlo (la etiqueta y el alto de 44 px identifican el campo) y reforzarlo con un foco de 2 px | Oscurecer `--input` a `#8a8f99` (3.25:1) solo para inputs |
| D7 | Fuente | Inter | Otra variable con alternates (ej. Geist o Figtree) si se quiere más carácter |

Gaps conocidos (no se resuelven en el rediseño):
- **Modo oscuro**: no definido (no existe hoy y no se agrega).
- **Firma sin puntero**: no hay alternativa de teclado para el lienzo.
- **Gráficas**: no hay gráficas en la app; `--chart-*` solo se definen para cerrar la referencia rota.
- **PDF**: Helvetica (limitación de jsPDF); solo se alinean colores y cabeceras.
- **Bugs funcionales y de seguridad** (DESIGN-AUDIT §10.4–10.6): fuera de alcance; van en otra línea de trabajo.