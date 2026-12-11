# DESIGN-AUDIT.md: Sistema de Capacitaciones (Safe Demo)

> Describe el estado **actual** del diseño y la funcionalidad, tal como está en el código (rama `main`, commit base `8d81b67`). No es una propuesta.
>
> - **⚠️ Inconsistencia**: el código se contradice o se aparta de su propio sistema.
> - **No definido**: no existe en el código.
> - Todo sale de leer el código; la aplicación **no se ejecutó** para redactar este documento. Los conteos excluyen `components/ui/` salvo que se indique.
> - Los contrastes y los hex derivados de HSL están **calculados**, no escritos en el código.

## Índice

1. [Resumen del proyecto](#1-resumen-del-proyecto)
2. [Identidad visual](#2-identidad-visual)
3. [Sistema de diseño](#3-sistema-de-diseño)
4. [Componentes](#4-componentes)
5. [Páginas y rutas](#5-páginas-y-rutas)
6. [Funcionalidad](#6-funcionalidad)
7. [Decisiones de diseño](#7-decisiones-de-diseño)
8. [Estados y feedback](#8-estados-y-feedback)
9. [Accesibilidad](#9-accesibilidad)
10. [Inconsistencias y deuda de diseño](#10-inconsistencias-y-deuda-de-diseño)

---

## 1. Resumen del proyecto

**Qué es.** Aplicación web interna para gestionar la capacitación corporativa: cursos por año, participantes, cuestionarios de evaluación, Detección de Necesidades de Capacitación (DNC), entrenamiento en el puesto (OJT) y reportes en PDF. Los metadatos la llaman "Sistema de Capacitaciones - Safe Demo", "Sistema interno de gestión de capacitaciones corporativas" ([app/layout.tsx](../app/layout.tsx)).

**Para quién.** [DOCUMENTATION.md](../DOCUMENTATION.md) habla de Recursos Humanos, supervisores/evaluadores, trabajadores y auditores. En el código solo existen dos roles técnicos, `admin` y `user` ([§6.3](#63-roles-y-permisos)), más personas sin cuenta que abren enlaces públicos. Los datos se separan por **planta**.

**Stack**

| Capa | Tecnología | Dónde |
|---|---|---|
| Framework | Next.js `^16.2.4`, App Router, React `18.2.0` | [package.json](../package.json) |
| Lenguaje | TypeScript `5.2.2`, alias `@/*` → raíz | [tsconfig.json](../tsconfig.json) |
| Estilos | Tailwind CSS `3.3.3`, `tailwindcss-animate`, variables CSS en HSL | [tailwind.config.ts](../tailwind.config.ts), [app/globals.css](../app/globals.css) |
| Librería UI | shadcn/ui (estilo `default`, base `neutral`) sobre Radix UI; `class-variance-authority`, `clsx`, `tailwind-merge` | [components.json](../components.json), [components/ui](../components/ui) |
| Íconos | `lucide-react` `^0.446.0` | — |
| Notificaciones | Toast de Radix/shadcn **y** `sonner` | [app/layout.tsx](../app/layout.tsx) |
| Base de datos | PostgreSQL con `pg`, SQL directo, sin ORM (`DATABASE_URL`) | [lib/db.ts](../lib/db.ts) |
| Autenticación | Propia: correo + contraseña (`bcrypt`), cookie firmada con HMAC-SHA256 | [lib/auth.ts](../lib/auth.ts), [proxy.ts](../proxy.ts) |
| PDF | `jspdf` + `jspdf-autotable` (cliente y servidor); `@react-pdf/renderer` solo en código sin uso y en una ruta de prueba | `lib/*-pdf.ts`, `app/api/*` |
| Gestor de paquetes | pnpm `11.13.1` | — |

**Scripts:** `dev` y `start` en el puerto **4552** (`dev` usa `--webpack`), `build`, `serve`, `lint`, `typecheck`. Pruebas automatizadas: **No definido**.

**Variables de entorno leídas:** `DATABASE_URL`, `SESSION_SECRET`, `COOKIE_SECURE`.

---

## 2. Identidad visual

### 2.1 Tokens de color (`:root` en [app/globals.css](../app/globals.css))

| Token CSS | HSL (valor exacto) | Hex calculado | Uso previsto |
|---|---|---|---|
| `--background` | `224 13% 89%` | `#dfe1e7` | Fondo del `body` |
| `--foreground` | `0 0% 18%` | `#2e2e2e` | Texto principal |
| `--card` / `--popover` | `0 0% 100%` | `#ffffff` | Tarjetas, menús |
| `--card-foreground` / `--popover-foreground` | `0 0% 18%` | `#2e2e2e` | Texto sobre tarjetas |
| `--primary` | `211 70% 43%` | `#216bba` | Acción primaria de shadcn |
| `--primary-foreground` | `0 0% 100%` | `#ffffff` | Texto sobre primario |
| `--secondary` | `220 5% 74%` | `#b9bcc0` | Botones secundarios |
| `--secondary-foreground` | `0 0% 18%` | `#2e2e2e` | — |
| `--muted` | `224 10% 85%` | `#d5d7dd` | Fondos atenuados |
| `--muted-foreground` | `0 0% 40%` | `#666666` | Texto secundario (185 usos) |
| `--accent` | `211 70% 43%` | `#216bba` | Hover de `ghost`/`outline`; **idéntico a `--primary`** |
| `--accent-foreground` | `0 0% 100%` | `#ffffff` | — |
| `--destructive` | `0 63% 55%` | `#d54444` | Errores, borrado |
| `--destructive-foreground` | `0 0% 100%` | `#ffffff` | — |
| `--success` / `--success-foreground` | `138 57% 40%` / `0 0% 100%` | `#2ca04f` / `#ffffff` | ⚠️ Sin mapear en Tailwind y sin uso |
| `--border` / `--input` | `220 10% 75%` | `#b9bdc6` | Bordes |
| `--ring` | `211 70% 43%` | `#216bba` | Anillo de foco |
| `--sidebar` / `--sidebar-foreground` | `220 57% 21%` / `0 0% 95%` | `#172b54` / `#f2f2f2` | ⚠️ Sin mapear en Tailwind y sin uso |
| `--chart-1` … `--chart-5` | **No definido** | — | ⚠️ `tailwind.config.ts` los referencia, pero no existen |

### 2.2 Paleta de marca real (hex escritos en los componentes)

La interfaz usa estos valores directos, no los tokens equivalentes. El número es la cantidad de apariciones en `app/` y `components/`.

| Color | Hex | Usos | Para qué |
|---|---|---|---|
| Azul de marca | `#2166be` | 128 | Botones primarios, íconos, foco, pestaña activa, enlace activo del menú, spinner |
| Azul hover | `#1a5299` | 35 | Hover del botón primario |
| Navy | `#192b52` | 37 | Menú lateral, cabeceras de tabla, títulos de los módulos DNC, trazo de la firma |
| Azul oscuro | `#0833a2` | 2 | Cabecera de empleado en [app/detecciones/page.tsx](../app/detecciones/page.tsx) (los dos lados de un ternario dan el mismo valor) |
| Gris | `#4b5563` | 1 | Cabecera de detección en la misma página |
| Morado | `#4A249D` | — | "Curso" en el DNC de empleado y en el PDF del calendario |

⚠️ Inconsistencia: `#2166be` ≠ `--primary` (`#216bba`) y `#192b52` ≠ `--sidebar` (`#172b54`). Son casi iguales a la vista, pero no son el mismo color.

### 2.3 Colores de estado

| Significado | Color principal | Dónde |
|---|---|---|
| Éxito | `green-*` (`green-50/100` fondo, `green-600/700/800` texto) | Cuestionario completado, "Guardado" |
| Error | token `destructive`, o `red-*` directo | Toasts, formularios, botón de borrar (`bg-red-600 hover:bg-red-700`) |
| Advertencia | `amber-50/100/200` + `amber-600/800`, `yellow-*`, `orange-500/600` | Pendiente, avisos, detecciones |
| Información | `blue-50/100` + `blue-600/700/800` | Avisos, "En Progreso" |

⚠️ No hay tokens de advertencia ni de información, y se usan tres familias distintas (amber, yellow y orange) para advertir.

**Estado de una detección** ([lib/detecciones-utils.tsx](../lib/detecciones-utils.tsx))

| Estado (`status`) | Etiqueta | Hex | Fila en `/detecciones` (fondo / texto) |
|---|---|---|---|
| `tomado` | Tomado | `#22c55e` | `#408A71` / `#091413` |
| `no_tomado` | No tomado | `#ef4444` | `#F05454` / `#121212` |
| `reprogramado` | Reprogramado | `#FFB433` | `#FFC947` / `#0A1931` |
| `actualizacion` | Actualización | `#2166be` en `COLORES_DETECCION`; ⚠️ `#3b82f6` en `STATUS_CONFIG` | `#1D546D` / `#F3F4F4` |

**Otros estados**

| Entidad | Estado → presentación | Archivo |
|---|---|---|
| Curso (tarjeta) | `draft` Borrador · `active` En Curso (`#379777`) · `closed` Finalizado (`#B43F3F`) | [components/course-card.tsx](../components/course-card.tsx) |
| Curso (detalle) | Los mismos estados, con `slate-*`, `emerald-100/800` y `red-100/800` ⚠️ | [app/course/[id]/page.tsx](../app/course/%5Bid%5D/page.tsx) |
| Cuestionario | Completado `green-100/800` · Pendiente `amber-100/800` · Bloqueado `slate-100/600` | [components/employee-list.tsx](../components/employee-list.tsx) |
| Instancia OJT | `draft` Borrador · `in_progress` En Progreso (`blue-100/800`) · `completed` Completado (`green`) · `locked` Bloqueado (`red`) | [app/ojt/[id]/instancias/page.tsx](../app/ojt/%5Bid%5D/instancias/page.tsx) |
| Promedio mensual | ≥ 90 `#22c55e` · ≥ 80 `#FFB433` · < 80 `#ef4444` | [app/reportes/promedios-mensuales/page.tsx](../app/reportes/promedios-mensuales/page.tsx) |
| Calendario DNC | Color sólido = realizado; el mismo color al 40 % = programado | [app/dnc/page.tsx](../app/dnc/page.tsx) |

### 2.4 Modo claro / oscuro

Solo hay **modo claro**. `darkMode: ['class']` está configurado, pero no existe bloque `.dark` en `globals.css`, ni `ThemeProvider`, ni clases `dark:` en páginas o componentes propios. ⚠️ [components/ui/sonner.tsx](../components/ui/sonner.tsx) llama a `useTheme()` de `next-themes` sin proveedor.

### 2.5 Tipografía

- **Familia:** Inter (subconjunto `latin`) con `next/font/google`, aplicada como clase del `body`. No hay fuentes locales ni `fontFamily` en Tailwind. `font-mono` (pila por defecto) aparece 4 veces.
- **Pesos más usados:** `font-semibold` (111), `font-medium` (96), `font-bold` (21), `font-normal` (11).
- Los tamaños son los de Tailwind por defecto.

| Nivel | Clases observadas | Tamaño |
|---|---|---|
| `h1` de página | `text-2xl sm:text-3xl font-bold`; en `/`, `/employees`, `/ojt` y `/year/[id]` se añade `lg:text-4xl` | 24 → 30 → 36 px |
| `h1` excepciones ⚠️ | `/reports` `text-3xl` fijo; `/login` `text-xl`; enlaces no válidos `text-lg` | 30 / 20 / 18 px |
| `h2` | `text-xl font-semibold` (grupos por mes) o `text-base font-semibold` (secciones OJT y DNC General) | 20 / 16 px |
| `h3` | `text-xl`, `text-lg`, `text-base` o `text-sm` en `font-semibold`; `text-3xl font-bold` en la tarjeta de año | 14–30 px |
| `h4`–`h6` | **No definido** (sin uso) | — |
| `CardTitle` / `DialogTitle` | `text-2xl` / `text-lg`, `font-semibold` | 24 / 18 px |
| Cuerpo | `text-sm` (191 usos, el tamaño dominante); `text-base` (24) | 14 / 16 px |
| Captions | `text-xs` (105), `text-[10px]` (19) | 12 / 10 px |

⚠️ El color del `h1` alterna entre `text-foreground` y `text-[#192b52]` según el módulo. `/course/[id]` y los cuestionarios no tienen `h1`: su título va en `CardTitle`.

### 2.6 Logo e íconos

| Recurso | Archivo | Detalle |
|---|---|---|
| Logo | [public/safe-demo_logo-blc-Photoroom.png](../public/safe-demo_logo-blc-Photoroom.png) | PNG 750×520 con transparencia, versión **blanca**. Es el único logo |
| Favicons | [public/favicon_io](../public/favicon_io) | `.ico`, 16, 32, 180 (apple-touch), 192 y 512 px |
| Manifest | [public/favicon_io/site.webmanifest](../public/favicon_io/site.webmanifest) | `theme_color` y `background_color` `#ffffff`, `display: standalone` |
| Íconos UI | `lucide-react` | Los más usados: `Search`, `Plus`, `ChevronRight`, `Trash2`, `FileDown`, `Users`, `FileText`, `ArrowLeft` |

El logo se usa en el menú lateral (clase `h-12`), en `/change-password` (dentro de una caja navy), en `/login` y en los PDF.

⚠️ El logo blanco se coloca sobre fondo claro en `/login` y sobre página blanca en los PDF de `lib/`, donde apenas debería verse.

### 2.7 Identidad en los PDF

| PDF | Generador | Formato | Cabecera de tabla |
|---|---|---|---|
| Calendario DNC | [lib/calendario-pdf.ts](../lib/calendario-pdf.ts) | A3 horizontal | `rgb(25,43,82)` = `#192b52` |
| Detecciones por área | [lib/detecciones-pdf.ts](../lib/detecciones-pdf.ts) | A4 horizontal | Navy; empleado en `rgb(55,65,81)` |
| DNC de curso | [lib/dnc-course-pdf.ts](../lib/dnc-course-pdf.ts) | A4 vertical | Navy |
| DNC de empleado | [lib/dnc-pdf.ts](../lib/dnc-pdf.ts) | A4 horizontal | Navy |
| OJT | [lib/ojt-pdf.ts](../lib/ojt-pdf.ts) | A4 horizontal | Navy; sección en `rgb(55,65,95)` |
| Promedios mensuales | [lib/promedios-mensuales-pdf.ts](../lib/promedios-mensuales-pdf.ts) | A4 vertical | Navy |
| Reporte de curso | [app/api/course-report/[id]/route.tsx](../app/api/course-report/%5Bid%5D/route.tsx) | jsPDF por defecto | ⚠️ `rgb(52,152,219)`, ajeno a la marca |
| Lista de asistencia | [app/api/attendance-list/[id]/route.tsx](../app/api/attendance-list/%5Bid%5D/route.tsx) | jsPDF por defecto | ⚠️ `rgb(41,128,185)`, ajeno a la marca |
| Cuestionario | [app/api/questionnaire-pdf/[id]/route.tsx](../app/api/questionnaire-pdf/%5Bid%5D/route.tsx) | jsPDF por defecto | Sin tabla |

Todos usan Helvetica. Las filas alternas de `lib/` son `rgb(248,250,252)`, salvo en OJT: `rgb(245,246,248)`.

---

## 3. Sistema de diseño

### 3.1 Espaciado, grid y breakpoints

- **Escala:** la de Tailwind (1 = 4 px), sin personalizar. Separaciones más usadas: `gap-2` (72), `gap-3` y `gap-4` (33 cada una), `gap-1` (26).
- **Breakpoints** (por defecto): `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · `2xl` 1536 px. Se usan sobre todo `sm:` (130) y `lg:` (54).
- **Estructura:** menú fijo de 256 px (`w-64`) y contenido con `lg:ml-64` ([components/client-layout.tsx](../components/client-layout.tsx)). Por debajo de `lg` el menú se oculta y se abre con un botón.
- **Contenedor estándar:** `min-h-screen p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8`. El `pt-16` deja hueco al botón del menú en móvil.
- **Anchos:** `max-w-7xl` (listados), `max-w-5xl` (DNC), `max-w-4xl`, `max-w-3xl` (empleado), `max-w-[1600px]` (instancia OJT).
- **Grid de tarjetas:** en `/`, 1 → 2 (`md`) → 3 (`lg`) → 4 (`xl`) columnas con `gap-6`.
- **Cambio tabla/tarjetas:** empleados y participantes muestran tabla desde `lg` y tarjetas por debajo.

⚠️ `/course/[id]` (`p-8`) y `/reports` (`container mx-auto py-8 px-4`) no usan el contenedor estándar, así que en móvil el botón del menú puede tapar su cabecera.

### 3.2 Radius, bordes y sombras

| Elemento | Valor | Uso |
|---|---|---|
| `--radius` | `0.5rem` (8 px) | Base |
| `rounded-lg` | `var(--radius)` = 8 px | Cards, diálogos (41) |
| `rounded-md` | `calc(var(--radius) - 2px)` = 6 px | Botones, inputs (29) |
| `rounded-sm` | `calc(var(--radius) - 4px)` = 4 px | Checkbox, ítems (10) |
| `rounded`, `rounded-xl`, `rounded-full` | 4 px / 12 px / píldora (Tailwind) | 45 / 14 / 38 |
| Borde | `1px` con `hsl(var(--border))` aplicado a `*` | Global |
| Sombras | `shadow-sm` (23), `shadow-lg` (17), `shadow-md` (8), `shadow-xl` (1) | `shadow-sm` en `Card`; `shadow-lg` en tarjetas de página y diálogos |

Sombras propias: **No definido** (las de Tailwind).

### 3.3 Animaciones y transiciones

| Qué | Duración / easing | Dónde |
|---|---|---|
| Menú lateral (deslizar) | `300ms ease-in-out` | [components/sidebar.tsx](../components/sidebar.tsx) |
| Diálogos (fade + zoom 95 % + slide) | `200ms` | [components/ui/dialog.tsx](../components/ui/dialog.tsx), [components/ui/alert-dialog.tsx](../components/ui/alert-dialog.tsx) |
| `accordion-down` / `accordion-up` | `0.2s ease-out` | [tailwind.config.ts](../tailwind.config.ts) (sin uso) |
| Hover de color | `transition-colors` (46): 150 ms, `cubic-bezier(0.4, 0, 0.2, 1)`, valores por defecto de Tailwind | Enlaces, filas, botones |
| Hover de tarjeta / acciones | `transition-all` (12), `transition-opacity` (5) | Tarjetas, botones que aparecen en hover |
| Carga | `animate-spin` (6), `animate-pulse` (13) | Spinners y skeletons |

`prefers-reduced-motion`: **No definido**.

### 3.4 Tokens y capas

- Tokens CSS: los de §2.1 más `--radius`. No hay tokens de espaciado, tipografía, sombra ni z-index.
- Tailwind mapea: `background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`, `chart.1–5`.
- Z-index en uso: `z-10` (contenido fijo), `z-30` (capa oscura del menú móvil), `z-40` (menú), `z-50` (diálogos y botón de menú).
- ⚠️ `content` de Tailwind cubre `pages`, `components` y `app`, **pero no `lib/`**. Las clases de [lib/detecciones-utils.tsx](../lib/detecciones-utils.tsx) solo se generan si aparecen también en otro archivo; `bg-yellow-100` no aparece en ninguno, así que la insignia "Reprogramado" de `/employees/[id]` se queda sin fondo.

---

## 4. Componentes

### 4.1 Componentes propios ([components](../components))

| Componente | Propósito | Props |
|---|---|---|
| [client-layout.tsx](../components/client-layout.tsx) `ClientLayout` | Elige layout: con menú y protección, o limpio para `/login`, `/change-password` y `/public/*` | `children` |
| [protected-route.tsx](../components/protected-route.tsx) `ProtectedRoute` | Espera la sesión, muestra un spinner y redirige si falta usuario o planta | `children` |
| [sidebar.tsx](../components/sidebar.tsx) `Sidebar` | Navegación de 8 entradas, planta, usuario y cierre de sesión | — |
| [confirm-dialog.tsx](../components/confirm-dialog.tsx) `ConfirmDialog` | Confirmación sobre `AlertDialog` | `open`, `onOpenChange`, `title`, `description`, `confirmText="Confirmar"`, `cancelText="Cancelar"`, `onConfirm`, `variant` (`default` \| `destructive`) |
| [year-card.tsx](../components/year-card.tsx) `YearCard` | Tarjeta de año; abre `/year/[id]` | `year` |
| [course-card.tsx](../components/course-card.tsx) `CourseCard` | Tarjeta de curso con estado; abre `/course/[id]` | `course` |
| [create-year-modal.tsx](../components/create-year-modal.tsx) `CreateYearModal` | Alta de año (2000–2100) | `open`, `onOpenChange`, `onSuccess`, `plantId` (⚠️ no se usa) |
| [create-course-modal.tsx](../components/create-course-modal.tsx) `CreateCourseModal` | Alta de curso con sección DNC plegable y vínculo a detección | `open`, `onOpenChange`, `onSuccess`, `yearId`, `plantId`, `prefill?` |
| [edit-course-modal.tsx](../components/edit-course-modal.tsx) `EditCourseModal` | Edición de curso. ⚠️ **No lo importa nadie** | `open`, `onOpenChange`, `course`, `onSuccess` |
| [create-employee-modal.tsx](../components/create-employee-modal.tsx) `CreateEmployeeModal` | Alta de empleado | `open`, `onOpenChange`, `onSuccess(employeeId)`, `plantId` |
| [employee-searcher.tsx](../components/employee-searcher.tsx) `EmployeeSearcher` | Busca empleados e inscribe en un curso (mín. 2 caracteres, espera 300 ms) | `courseId`, `onEmployeeAdded`, `existingEmployeeIds` |
| [employee-list.tsx](../components/employee-list.tsx) `EmployeeList` | Participantes con el estado de sus cuestionarios y reportes | `employees`, `onRefresh` |
| [deteccion-form-modal.tsx](../components/deteccion-form-modal.tsx) `DeteccionFormModal` | Alta/edición de una o varias detecciones en pestañas, con sugerencias | `open`, `onOpenChange`, `onSaved`, `plantId`, `yearId`, `editingId?`, `editingData?` |
| [estado-individual-modal.tsx](../components/estado-individual-modal.tsx) `EstadoIndividualModal` | Estado de una detección para un empleado | `open`, `onOpenChange`, `deteccionId`, `deteccionNombre`, `empleadoId`, `empleadoNombre`, `currentColor`, `onSaved(color, status)` |
| [ojt-form.tsx](../components/ojt-form.tsx) `OjtForm` | Editor de plantilla OJT | `recordId` (`string \| null`), `plantId` |
| [ojt-instance-form.tsx](../components/ojt-instance-form.tsx) `OjtInstanceForm` | Evaluación OJT de una persona, interna o pública | `instanceId`, `templateId`, `plantId?`, `isPublic?`, `publicToken?` |
| [ojt-signature-canvas.tsx](../components/ojt-signature-canvas.tsx) `OjtSignatureCanvas` | Firma dibujada (lienzo 600×220, trazo 2 px `#192b52`) | `currentUrl`, `instanceId`, `fieldKey`, `onSave(url)`, `disabled?` |
| [ojt-employee-select.tsx](../components/ojt-employee-select.tsx) `OjtEmployeeSelect` | Selector de empleado con búsqueda (máx. 10 resultados) | `value`, `placeholder?`, `onSelect`, `employees` |
| [attendance-list-pdf.tsx](../components/attendance-list-pdf.tsx), [course-report-pdf.tsx](../components/course-report-pdf.tsx) | Documentos `@react-pdf/renderer`. ⚠️ **Sin uso**: las rutas generan el PDF con jsPDF | `course`, `participants` / `data` |

`StatusCombo` (`id`, `value`, `onChange`), en [lib/detecciones-utils.tsx](../lib/detecciones-utils.tsx), se reexporta desde `/detecciones` pero no se renderiza en ningún sitio.

**Hooks y contexto**

| Nombre | Devuelve |
|---|---|
| `useAuth()` ([contexts/auth-context.tsx](../contexts/auth-context.tsx)) | `user`, `plantId`, `plantName`, `role`, `isLoading`, `signOut` |
| `useTrainingYears()` ([hooks/use-training-years.ts](../hooks/use-training-years.ts)) | `years`, `selectedYearId`, `setSelectedYearId`, `selectedYear`, `isLoadingYears`, `refetch` |
| `useToast()` ([hooks/use-toast.ts](../hooks/use-toast.ts)) | `toast`, `toasts`, `dismiss` (máx. 1 toast visible) |

### 4.2 Primitivas shadcn ([components/ui](../components/ui))

**En uso por la aplicación:**

| Primitiva | Archivos que la importan | Variantes / medidas |
|---|---|---|
| `button` | 27 | `variant`: `default`, `destructive`, `outline`, `secondary`, `ghost`, `link` · `size`: `default` 40 px, `sm` 36 px, `lg` 44 px, `icon` 40×40 |
| `input` | 20 | `h-10`, `rounded-md` |
| `card` | 17 | `rounded-lg border shadow-sm`, relleno `p-6` |
| `label` | 14 | — |
| `dialog` | 10 | `max-w-lg`, fondo `bg-black/80` |
| `badge` | 9 | `default`, `secondary`, `destructive`, `outline` |
| `checkbox` | 4 | — |
| `select`, `radio-group`, `textarea` | 2 cada una | — |
| `alert-dialog`, `skeleton`, `table`, `tabs` | 1 cada una | — |
| `toast` / `toaster` / `sonner` | layout y hook | `toast`: `default`, `destructive` |

**Instaladas sin ninguna importación desde la aplicación:** `accordion`, `alert`, `aspect-ratio`, `avatar`, `breadcrumb`, `calendar`, `carousel`, `chart`, `collapsible`, `command`, `context-menu`, `drawer`, `dropdown-menu`, `form`, `hover-card`, `input-otp`, `menubar`, `navigation-menu`, `pagination`, `popover`, `progress`, `resizable`, `scroll-area`, `separator`, `sheet`, `slider`, `switch`, `toggle`, `toggle-group`, `tooltip`.

### 4.3 Patrones recurrentes

| Patrón | Cómo se hace hoy |
|---|---|
| **Botón primario** | `<Button className="bg-[#2166be] hover:bg-[#1a5299] text-white">`, en vez de la variante `default` |
| **Card de página** | `Card` con `border-none shadow-lg` |
| **Tabla** | `<table>` HTML con cabecera navy y texto blanco; solo `EmployeeList` usa la primitiva `Table`. Las anchas se desplazan en horizontal (la de OJT mide al menos 1700 px) |
| **Modal** | `Dialog` con título, formulario y pie Cancelar / acción; los largos llevan `max-h-[90vh] overflow-y-auto` |
| **Confirmar borrado** | `ConfirmDialog` con `variant="destructive"`. En `/detecciones`, confirmación en la propia fila ("¿Quitar?", "¿Eliminar?") |
| **Formulario** | Estado local con `useState` y validación manual. `react-hook-form` y `zod` están instalados pero no se usan |
| **Edición en línea** | Área en `/employees` (Enter guarda, Escape cancela); celdas OJT y comentarios DNC se guardan al salir del campo |
| **Pestañas** | Botones manuales (Activos / Bajas); `Tabs` de Radix solo en promedios mensuales |
| **Listas largas** | Búsqueda, orden y agrupación por mes |
| **Navegación** | Menú lateral + breadcrumb manual con `ChevronRight` + botón "volver" |
| **Toasts** | Dos sistemas ([§8](#8-estados-y-feedback)) |

---

## 5. Páginas y rutas

### 5.1 Páginas

Todas son componentes de cliente (`"use client"`). "Sesión" = la exige [proxy.ts](../proxy.ts).

| Ruta | Nombre | Propósito | Componentes principales | Sesión |
|---|---|---|---|---|
| `/login` | Inicio de sesión | Entrar con correo y contraseña | Formulario propio | No |
| `/change-password` | Cambiar contraseña | Cambio obligatorio o voluntario (mín. 8 caracteres) | Formulario propio | Sí |
| `/` | Años y Cursos | Años de capacitación | `YearCard`, `CreateYearModal` | Sí |
| `/year/[id]` | Año | Cursos del año: buscar, ordenar, crear, renombrar, eliminar | `CourseCard`, `CreateCourseModal`, `ConfirmDialog` | Sí |
| `/course/[id]` | Curso | Datos, fechas, participantes y reporte | `EmployeeSearcher`, `EmployeeList`, `ConfirmDialog` | Sí |
| `/course/[id]/dnc` | DNC del curso | Datos DNC, participantes y PDF | Card, Input, Checkbox | Sí |
| `/employees` | Empleados | Alta, filtros, bajas, edición de área | `CreateEmployeeModal`, `ConfirmDialog` | Sí |
| `/employees/[id]` | Empleado | Editar datos y ver detecciones | Card, Input, Badge | Sí |
| `/employees/[id]/dnc` | DNC del empleado | Cursos y detecciones de la persona, con PDF | Tabla HTML | Sí |
| `/detecciones` | Detecciones | Detecciones por área y empleado | `DeteccionFormModal`, `EstadoIndividualModal` | Sí |
| `/detecciones/[id]` | — | Solo redirige a `/detecciones` | — | Sí |
| `/dnc` | Calendario de Cursos | Calendario anual ENE–DIC, con PDF | Tabla HTML | Sí |
| `/dnc/general` | DNC General | Cursos y detecciones agrupados por mes | Card, Badge | Sí |
| `/ojt` | Entrenamiento | Plantillas OJT | Card, Select | Sí |
| `/ojt/new` | Nueva plantilla | Crear plantilla | `OjtForm` | Sí |
| `/ojt/[id]` | Plantilla | Editar plantilla | `OjtForm` | Sí |
| `/ojt/[id]/instancias` | Instancias | Entrenamientos por persona (Activos / Bajas) | `OjtEmployeeSelect`, `ConfirmDialog` | Sí |
| `/ojt/[id]/instancias/[instanceId]` | Instancia | Evaluar, firmar y compartir | `OjtInstanceForm` | Sí |
| `/questionnaire/hot/[id]` | Cuestionario del Empleado | Evaluación "en caliente" | RadioGroup, Textarea | Sí |
| `/questionnaire/cold/[id]` | Cuestionario del Evaluador | Evaluación "en frío" | RadioGroup, Textarea | Sí |
| `/reports` | Reportes | Descargar reportes de empleado y evaluador por curso | Card, Badge | Sí |
| `/reportes/promedios-mensuales` | Promedios Mensuales | Promedios por mes, con semáforo y PDF | Tabs, Skeleton | Sí |
| `/public/questionnaire/[token]` | Cuestionario público | Responder sin cuenta | Reutiliza las páginas hot/cold | No |
| `/public/ojt/[token]` | OJT público | Evaluar y firmar sin cuenta | `OjtInstanceForm` (`isPublic`) | No |

### 5.2 Endpoints

Los datos de cada página viven junto a ella en `data/route.ts` (por ejemplo `/course/[id]/data`). Además:

| Endpoint | Métodos | Uso | ¿El proxy exige sesión? |
|---|---|---|---|
| `/api/auth/login`, `/logout`, `/session`, `/change-password` | POST, POST, GET, POST | Autenticación | No (`change-password` la valida dentro) |
| `/api/training-years` | GET, POST | Años | Sí |
| `/api/courses`, `/api/courses/[id]` | POST / PATCH, DELETE | Cursos | Sí |
| `/api/course-participants`, `/api/course-participants/[id]` | POST / DELETE | Inscripciones | Sí |
| `/api/course-report/[id]` | GET (`type`, `participantId`) | PDF del curso | Sí |
| `/api/questionnaire-pdf/[id]` | GET | PDF del cuestionario | Sí |
| `/api/attendance-list/[id]` | GET | PDF de asistencia. ⚠️ Ninguna pantalla lo llama | Sí |
| `/api/ojt/records` | GET, POST | Plantillas OJT | Sí |
| `/api/ojt/instances/[instanceId]` | GET, PATCH | Instancias OJT | Sí |
| `/api/firmas`, `/api/firmas/[instanceId]/[category]/[filename]` | POST / GET | Guardar y servir firmas | ⚠️ No |
| `/public/ojt/[token]/{data,employees,instance}` | GET; `instance` también PATCH | OJT público | No |
| `/public/questionnaire/…/data` | GET, PATCH | Cuestionario público | No |
| `/api/migrate` | GET | Altera `users`, crea `sessions` e informa de la base | ⚠️ No |
| `/api/memory`, `/api/test-pdf` | GET | Diagnóstico y prueba | Sí |

### 5.3 Flujo de navegación

```text
/login ──► (¿debe cambiar contraseña?) ──► /change-password ──► /
   └─────────────────────────────────────────────────────────► /

/ ──► /year/[id] ──► /course/[id] ──► /course/[id]/dnc
                          └──► /questionnaire/{hot,cold}/[id]
/employees ──► /employees/[id]
          └──► /employees/[id]/dnc
/ojt ──► /ojt/new
    ├──► /ojt/[id]
    └──► /ojt/[id]/instancias ──► /ojt/[id]/instancias/[instanceId] ──► (compartir) /public/ojt/[token]
/dnc ──► /course/[id]
/dnc/general ──► /course/[id] | /detecciones
/detecciones · /reports · /reportes/promedios-mensuales
```

El menú lateral enlaza, en este orden: `/`, `/employees`, `/reports`, `/ojt`, `/dnc`, `/dnc/general`, `/detecciones`, `/reportes/promedios-mensuales`.

---

## 6. Funcionalidad

### 6.1 Por módulo

- **Años y cursos.** Los cursos nacen en `active` y pasan solos a `closed` al consultarlos si `end_date` ya pasó. Crear un curso sin detección crea también una detección `no_tomado` y la vincula. Al inscribir a alguien se generan sus cuestionarios.
- **Cuestionarios.** *Hot* (empleado): escala 40/60/80/100, preguntas sí/no, detalle obligatorio si hay problemas. *Cold* (evaluador): N/A (0), <25 % (25), 40, 60, 80, 100; observación obligatoria; el promedio ignora N/A; disponible desde `available_from`. Se firman escribiendo el nombre y quedan bloqueados.
- **Empleados.** Alta, edición, baja y reactivación, búsqueda y filtros. No se puede eliminar desde la pantalla a quien tiene cursos.
- **Detecciones.** Varias por modal, asignación a empleados y vínculo con cursos. El estado se guarda por persona en `deteccion_empleados`.
- **DNC.** Calendario anual, vista general y vistas por curso y por empleado, con comentarios.
- **OJT.** Plantillas con secciones (conocimientos generales y actividades) e instancias por persona con efectividad 0–100, fechas, comentarios y firmas dibujadas. Liberan tres firmas: empleado, jefe directo y recursos humanos. El promedio divide entre **todas** las filas; las vacías cuentan como 0.
- **Reportes.** Por curso (el de empleado exige que todos hayan terminado; el de evaluador admite parciales), por participante y promedios mensuales por planta.

### 6.2 Flujos principales

**Curso completo**
1. Crear el año en `/` y entrar.
2. Crear el curso, desde cero o a partir de una detección.
3. En `/course/[id]`, buscar empleados e inscribirlos.
4. Se crean el cuestionario *hot* (disponible ya) y el *cold* (a 3 meses), mediante el disparador `trigger_create_questionnaires` de la base.
5. El empleado responde y firma el *hot*; el sistema recalcula `available_from` del *cold* a 3 meses desde ese momento.
6. El evaluador responde y firma el *cold*.
7. Descargar reportes desde el curso o desde `/reports`.

**Entrenamiento OJT**
1. Crear la plantilla en `/ojt/new`; se guarda con el botón.
2. En `/ojt/[id]/instancias`, crear la instancia de un empleado; copia las filas de la plantilla.
3. Evaluar; cada celda se guarda al salir del campo y los datos generales con "Guardar".
4. Firmar cada fila y la liberación.
5. Opcional: copiar el enlace público para que otra persona la complete.

**Primer acceso**
1. Entrar en `/login`.
2. Si `force_password_change` está activo, `proxy.ts` obliga a pasar por `/change-password`.
3. Al cambiarla se cierran las demás sesiones guardadas y se vuelve a `/`.

### 6.3 Roles y permisos

Los roles están en `user_plants.role`: `admin` o `user`.

| Acción | Control real |
|---|---|
| Crear año, crear curso, `PATCH`/`DELETE` de `/api/courses/[id]` | Solo `admin` (403 si no) |
| Eliminar año, renombrar o eliminar curso desde la interfaz (`/year/[id]/data`, `/course/[id]/data`) | ⚠️ Cualquier usuario con sesión |
| Empleados, detecciones, DNC, OJT y cuestionarios | Cualquier usuario con sesión |
| Firmas de una instancia OJT, con sesión | `admin` o usuario de la misma planta |
| Cuestionario u OJT públicos | Quien tenga el enlace |

- ⚠️ La interfaz **no usa `role`**: `useAuth()` lo expone, pero ningún componente lo lee. Un `user` ve botones que le devolverán 403.
- ⚠️ La mayoría de rutas `data` confían en el `plant_id` que envía el navegador, sin comprobar que sea la planta del usuario.
- Si un usuario tiene varias plantas, se usa una sola; no hay selector.
- Gestión de usuarios y recuperación de contraseña: **No definido** en la interfaz.

**Sesión:** cookie `capacitacion_session`, 7 días, `httpOnly`, `sameSite=lax`, `secure` solo si `COOKIE_SECURE=true`.

### 6.4 Integraciones externas

- **PostgreSQL**, única dependencia en ejecución.
- **Google Fonts** (Inter), a través de `next/font`.
- **Sistema de archivos:** las firmas se guardan como PNG (máx. 5 MB) en `../firmas`, fuera del proyecto ([lib/firmas.ts](../lib/firmas.ts)).
- **Supabase:** solo en el flujo manual [.github/workflows/dump-supabase.yml](../.github/workflows/dump-supabase.yml); la aplicación no lo usa.
- **Netlify:** `@netlify/plugin-nextjs` instalado, sin `netlify.toml`.
- Correo, analítica, almacenamiento en la nube o SSO: **No definido**.

### 6.5 Modelo de datos

Esquema en [capacitacion_rh.sql](../capacitacion_rh.sql) (27 tablas). Claves `uuid`.

| Entidad | Campos clave | Relaciones y reglas |
|---|---|---|
| `plants` | `name`, `country` | Agrupa casi todo |
| `users` | `email` (único), `password_hash`, `force_password_change` | 1—N `sessions` |
| `user_plants` | `role` (`admin` \| `user`) | `users` N—N `plants`. ⚠️ Sin clave foránea a `users` |
| `sessions` | `expires_at` | Se borran con el usuario |
| `training_years` | `year` (⚠️ único **global**, no por planta) | N—1 `plants` |
| `courses` | `name`, `date`, `start_date`, `end_date`, `duration_hours`, `status`, campos DNC | N—1 `training_years` (cascada), `plants`, `detecciones` |
| `employees` | `employee_number` (único global), `nombre`, `area`, `puesto`, `evaluador`, `es_baja`, `fecha_baja` | N—1 `plants` |
| `course_participants` | Único (`course_id`, `employee_id`) | `courses` N—N `employees` |
| `questionnaires` | `type` (`hot` \| `cold`), `status` (`pending` \| `completed` \| `locked`), `available_from`, `average_score`, `observation_1` | N—1 `course_participants` (cascada) |
| `questionnaire_responses` | `question_key`, `response_type`, valor porcentual / sí-no / texto | Única por cuestionario y clave |
| `questionnaire_signatures` | `signer_type` (`employee` \| `evaluator`), `signer_name` | Única por cuestionario y tipo |
| `detecciones` | `nombre`, `status`, `color`, fechas, costo, categorías | N—1 `plants`, `training_years` (**sin** cascada) |
| `deteccion_empleados` | `status`, `color` por persona | `detecciones` N—N `employees` |
| `dnc_entries` | — | 1—1 `course_participants`; la aplicación solo inserta |
| `ojt_records` | `titulo`, `puesto`, `is_template`, piloto, brigada | 1—N `ojt_sections` → 1—N `ojt_entries` |
| `ojt_instances` | `status`, `average_efectividad`, `public_token`, `es_baja` | N—1 `ojt_records`, `employees` |
| `ojt_instance_entries` | `efectividad` (0–100), fechas, firmas, comentarios | Única por instancia y fila |
| `ojt_instance_signatures` | `signer_type` (`empleado` \| `jefe_directo` \| `recursos_humanos`) | Única por instancia y tipo |

**Categorías DNC** (booleanos en cursos y detecciones): desarrollo personal, habilidades blandas, prevención de riesgos, habilidades técnicas. Instructor interno y/o externo.

**Tablas que la aplicación no consulta:** `hot_questionnaires`, `hot_section_scores`, `hot_section_yesno`, `cold_questionnaires`, `cold_questionnaire_sections`, `questionnaire_templates`, `questionnaire_tokens`. Tampoco las vistas `vw_course_participants_summary` y `vw_employee_questionnaires`.

---

## 7. Decisiones de diseño

**Deducibles del código**

- **SQL directo, sin ORM**, con consultas parametrizadas y transacciones en varias operaciones compuestas.
- **Datos junto a la página:** cada ruta tiene su `data/route.ts`; `/api` queda para lo compartido.
- **Todo en el cliente:** las páginas cargan con `fetch` en `useEffect`, sin React Server Components para datos ni librería de caché.
- **Autenticación en una sola puerta** ([proxy.ts](../proxy.ts)); las páginas públicas cuelgan del prefijo `/public`.
- **Reutilización interna/pública:** los cuestionarios y el OJT usan el mismo componente en ambos contextos.
- **Fechas como texto:** [lib/db.ts](../lib/db.ts) evita que `pg` las convierta a `Date`, y la interfaz añade `T12:00:00` para no cambiar de día por la zona horaria.
- **Los PDF no imitan la pantalla:** casi todos se generan en el navegador; los de curso y cuestionario, en el servidor.
- **Color como dato:** el color de una detección se guarda en la base además de su estado.

**Convenciones**

| Tema | Convención |
|---|---|
| Archivos | `kebab-case.tsx`; componentes en `PascalCase`; hooks `use-*.ts` |
| Exportaciones | Con nombre en componentes; por defecto en páginas |
| Carpetas | `app/`, `components/`, `components/ui/`, `contexts/`, `hooks/`, `lib/`, `types/`, `migrations/` |
| Idioma | Interfaz en español; código mezcla español (`detecciones`, `empleado`) e inglés (`courses`, `employees`) ⚠️ |
| Base de datos | `snake_case` |
| Clases condicionales | `cn()` de [lib/utils.ts](../lib/utils.ts) o plantillas de texto |
| Formato | ⚠️ Sin Prettier: conviven sangrías de 2 y 4 espacios y comillas simples y dobles |
| Lint | `next/core-web-vitals` ([.eslintrc.json](../.eslintrc.json)) |

---

## 8. Estados y feedback

| Estado | Implementación actual |
|---|---|
| **Carga de sesión** | Spinner de 32 px, borde `#2166be`, texto "Cargando..." ([components/protected-route.tsx](../components/protected-route.tsx)) |
| **Carga de página** | ⚠️ Cuatro estilos: bloques con `animate-pulse`, `Skeleton` (solo promedios), spinner de 40 px (públicas) y texto simple (cuestionarios, `/reports`) |
| **Carga en botones** | Se deshabilitan y cambian de texto; solo `/change-password` añade spinner |
| **Vacío** | Mensaje centrado, a veces con ícono en círculo y botón de acción ("No hay años creados", "No hay plantillas de Entrenamiento"). Se distingue "sin datos" de "sin resultados" |
| **Error de operación** | Toast `destructive` con título "Error" |
| **Error de formulario** | Texto en línea (`text-destructive` o `text-red-600`) o toast |
| **Error de carga** | ⚠️ En `/detecciones` solo va a la consola: la persona ve una lista vacía |
| **Autoguardado OJT** | ⚠️ Los fallos al guardar una celda solo van a la consola |
| **Éxito** | Toast con título "Éxito" o "Guardado" |
| **Enlace público no válido** | Pantalla con "Enlace no válido" |
| **Páginas de error** | `error.tsx`, `not-found.tsx` y `loading.tsx`: **No definido** (aparecen las de Next.js) |

**Dos sistemas de toast**

| Sistema | Posición | Dónde |
|---|---|---|
| `useToast` (Radix) | Abajo a la derecha desde `sm`, arriba en móvil; 3000 ms; uno a la vez | La mayoría de páginas y modales |
| `sonner` | Arriba al centro, `richColors` | Cuestionarios, `/reports`, instancia OJT |

⚠️ En la instancia OJT se usan **ambos**: la página con `sonner` y el formulario con `useToast`. La firma muestra sus errores con `alert()` del navegador.

---

## 9. Accesibilidad

### 9.1 Qué existe

- `lang="es"` en el documento.
- Radix aporta foco atrapado, cierre con Escape y roles en diálogos, pestañas, selects, checkboxes y radios.
- Anillo de foco visible (`focus-visible:ring-2`) en las primitivas.
- 53 usos de `htmlFor`.
- Texto alternativo en el logo y en las firmas.
- El estado casi siempre se acompaña de texto, no solo de color.

### 9.2 Contraste (WCAG AA: 4.5:1 en texto normal, 3:1 en texto grande)

| Combinación | Ratio | AA normal |
|---|---|---|
| `foreground` sobre `background` | 10.39 | ✅ |
| `muted-foreground` sobre tarjeta blanca | 5.74 | ✅ |
| `muted-foreground` sobre `background` | 4.39 | ❌ por poco |
| Blanco sobre `#2166be` / `#1a5299` / `#192b52` | 5.66 / 7.75 / 13.92 | ✅ |
| Blanco sobre `--destructive` | 4.43 | ❌ por poco |
| Blanco sobre `#379777` (curso activo) | 3.59 | ❌ |
| Blanco sobre `#B43F3F` (curso finalizado) | 5.64 | ✅ |
| Filas de detección: tomado / no tomado / reprogramado / actualización | 4.54 / 5.44 / 11.45 / 7.50 | ✅ |
| `#22c55e` / `#FFB433` / `#ef4444` sobre blanco (semáforo) | 2.28 / 1.78 / 3.76 | ❌ |
| `gray-400` sobre blanco | 2.54 | ❌ |

### 9.3 Qué falta

- **ARIA:** solo hay un `aria-label` propio en toda la aplicación, el del menú, y está en inglés ("Toggle menu"). Muchos botones de solo ícono dependen de `title`.
- **Teclado:** `YearCard` y `CourseCard` son tarjetas con `onClick`, sin enlace, rol ni `tabIndex`; no se pueden abrir con teclado. Igual pasa con los resultados de `OjtEmployeeSelect`.
- **Acciones ocultas:** renombrar y eliminar curso en `/year/[id]` solo aparecen al pasar el ratón; en pantallas táctiles quedan difíciles de descubrir.
- **Etiquetas:** hay 90 etiquetas y 53 `htmlFor`; varias no están asociadas a su campo, entre ellas las de `/login`.
- **Navegación:** sin `aria-current`, sin enlace para saltar al contenido.
- **Foco:** 18 usos de `focus:outline-none`; la mayoría lo sustituye por un anillo, conviene revisarlos.
- **Firma:** el lienzo solo funciona con puntero, sin alternativa.
- **Anuncios:** los spinners y mensajes de carga no usan `role="status"` ni `aria-live`.
- **Textos en inglés** para lectores de pantalla en las primitivas ("Close").
- **Movimiento reducido:** no contemplado.
- **Jerarquía de títulos:** algunas páginas saltan de `h1` a `h3` o no tienen `h1`.

---

## 10. Inconsistencias y deuda de diseño

### 10.1 Color y tokens

| # | Problema | Referencia |
|---|---|---|
| 1 | 128 `#2166be` y 35 `#1a5299` escritos a mano en vez de `primary`; además el token no coincide | Toda la interfaz |
| 2 | `--success` y `--sidebar` definidos pero inutilizables; `--chart-*` referenciados pero inexistentes | `globals.css`, `tailwind.config.ts` |
| 3 | `--accent` idéntico a `--primary`: el hover de `ghost` y `outline` es azul intenso | `globals.css` |
| 4 | "Actualización" tiene dos azules distintos | `lib/detecciones-utils.tsx` |
| 5 | Mismo estado de curso, distinto color en tarjeta y detalle | `course-card.tsx`, `/course/[id]` |
| 6 | Acentos ajenos a la marca: morado en fechas del curso, `blue-600` en `/login`, azules distintos en dos PDF | — |
| 7 | Fondo de página: unas usan `bg-slate-50`, otras el `--background` gris y los cuestionarios un degradado `gray-50 → gray-100` | `app/**/page.tsx` |
| 8 | `lib/` fuera del `content` de Tailwind | `tailwind.config.ts` |

### 10.2 Componentes y patrones repetidos

| # | Problema |
|---|---|
| 9 | Dos sistemas de toast, más un `alert()` |
| 10 | `<select>` nativos (10) frente a `Select` de Radix; pestañas, tablas y breadcrumbs manuales pese a tener primitivas |
| 11 | Estados de detección duplicados en `/year/[id]` (`STATUS_DOTS`), `/dnc` (`STATUS_COLORS`) y `lib/detecciones-utils.tsx` |
| 12 | `fmtDate` y la carga del logo (`loadB64`) repetidas en varios archivos; fechas en `dd/Mes/aaaa`, `dd/mm/aaaa` y "d de mes", con `es-MX` y `es-ES` mezclados |
| 13 | Códigos de piloto de proceso repetidos en `ojt-form.tsx`, `ojt-instance-form.tsx` y `lib/ojt-pdf.ts` |
| 14 | Las rutas `data` de cuestionarios privados y públicos son copias casi exactas |
| 15 | "Cancelar" a veces es `secondary` y a veces `outline`; el asterisco de obligatorio no es uniforme |
| 16 | Archivos de 600–700 líneas: `ojt-instance-form.tsx`, `ojt-form.tsx`, `deteccion-form-modal.tsx`, `/employees`, `/detecciones` |

### 10.3 Código y dependencias sin uso

- Componentes: `EditCourseModal`, `StatusCombo`, `AttendanceListPDF`, `CourseReportPDF`, [lib/auth-debug.ts](../lib/auth-debug.ts) y 30 primitivas de `components/ui`.
- Dependencias sin importar: `zod`, `@hookform/resolvers`, `lighthouse`, `sql.js`. Solo las usan primitivas sin uso: `react-hook-form`, `recharts`, `react-day-picker`, `vaul`, `embla-carousel-react`, `cmdk`, `input-otp`, `react-resizable-panels`.
- `eslint-config-next` y `@next/swc-wasm-nodejs` en `13.5.1`, frente a Next.js 16.

### 10.4 Navegación y textos

| # | Problema |
|---|---|
| 17 | Dos prefijos para lo mismo: `/reports` y `/reportes/…` |
| 18 | "Ver" una detección desde DNC General lleva a `/detecciones/[id]`, que redirige a la lista y pierde el contexto |
| 19 | `/ojt/[id]` dice que los cambios se guardan solos, pero la plantilla solo se guarda con el botón |
| 20 | El cuestionario *cold* muestra "Cuestionario completado" en cuanto está disponible, aunque no se haya respondido |
| 21 | En los cuestionarios públicos, volver al curso, la redirección final y el PDF apuntan a rutas con sesión |
| 22 | Si el usuario no tiene planta, se le manda a `/login?error=no_plant`; `/login` ignora ese dato y `proxy.ts` lo devuelve a `/`, lo que puede crear un bucle |
| 23 | `CourseCard` muestra la fecha de hoy si el curso no tiene fecha de inicio |
| 24 | `/reports` contiene la clase rota `min-h-screen">` en su estado de carga |

### 10.5 Documentación, tipos y datos

| # | Problema |
|---|---|
| 25 | [types/database.ts](../types/database.ts) no refleja la base: `Course.status` (`programado`, `en_proceso`…) frente a `draft`/`active`/`closed`; `Questionnaire.status` en español frente a `pending`/`completed`/`locked`; `inst_interno` como texto cuando es booleano |
| 26 | [DOCUMENTATION.md](../DOCUMENTATION.md) afirma que se usan Recharts, Vaul, React Hook Form y Zod, y describe estados de curso que no existen |
| 27 | Ninguna ruta cambia `ojt_instances.status`: las instancias se quedan en "Borrador" aunque la interfaz contemple cuatro estados |
| 28 | Al inscribir, `/api/course-participants` intenta crear un *hot* con 5 preguntas (`q1`–`q5`), pero el disparador de la base ya creó otro con 6 preguntas distintas; gana el de la base. Sin ese disparador no se crearía el *cold* |
| 29 | Eliminar un año borra primero sus cursos y después el año, sin transacción. Como `detecciones.year_id` no tiene cascada y crear cursos genera detecciones, el último paso puede fallar con los cursos ya borrados |
| 30 | Editar una detección reinserta a sus empleados sin `color` ni `status`: se pierden los estados individuales |
| 31 | Crear un curso "a partir de detección" rellena el formulario pero no el vínculo: si no se elige la detección a mano en el modal, se genera otra duplicada; el selector recibe además las detecciones de todas las plantas y años |

### 10.6 Seguridad con impacto en la funcionalidad

| # | Problema |
|---|---|
| 32 | `/api/migrate` responde sin sesión: modifica el esquema y revela datos de la base |
| 33 | `/api/firmas` acepta y sirve firmas sin sesión ni token; basta el identificador de la instancia |
| 34 | La cookie incluye el hash de la contraseña, y hay un secreto de firma por defecto si falta `SESSION_SECRET` ([lib/auth.ts](../lib/auth.ts)) |
| 35 | El "token" del cuestionario público es su propio `id`, sin caducidad; `questionnaire_tokens` existe pero no se usa. El OJT público también acepta el `id` de la instancia |
| 36 | El volcado `capacitacion_rh.sql` y `backup_2026-05-11.sqlite` están versionados en git |
| 37 | Sin sesión, las API responden con una redirección a `/login`, no con 401 |
