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

## Fase 3: colores a tokens

Se reemplazaron 319 colores escritos a mano en 39 archivos. Quedan 39 a propósito.

**Decisiones de implementación**
- `h1` en `#192b52` pasa a `text-foreground` (DESIGN.md §12). El resto de textos navy usa `text-ink-button`.
- `/detecciones`: `#0833a2` pasa a `bg-ink-button` y `#4b5563` a `bg-surface-soft text-ink` (§12). Como la segunda franja ahora es clara, su texto, sus botones y sus etiquetas pasan de blanco a oscuro. El fondo de las etiquetas de estado no cambia.
- `blue-50` y `blue-100` de selección, hover e íconos usan `primary-soft`; los informativos usan `info`.
- `red-100/800` de estado (curso finalizado, instancia bloqueada) usa `critical-soft` (§2.6); los demás rojos, `destructive`.
- En `/reports`, los badges de estado usan las variantes `success` e `info`: fondo suave en lugar de relleno sólido.

**Colores que se conservan**
- Datos de detección: `lib/detecciones-utils.tsx`, `STATUS_DOTS` en `/year/[id]`, `getRowColor` en `/detecciones`, los mapas de `/dnc`, el color por defecto en `deteccion-form-modal` y dos `data/route.ts`.
- `ojt-signature-canvas.tsx`: el trazo `#192b52` se dibuja en un canvas y se guarda dentro de la imagen de la firma.
- `lib/*-pdf.ts`: fase aparte.
- Colores decorativos sin equivalencia en el encargo: íconos ámbar, verde y morado de `/course/[id]`, ícono verde de `/course/[id]/dnc`, íconos naranja y azul de `/reports`, y los botones morados de fechas en `/course/[id]`.

**Pendiente para las fases de páginas**
- En `/detecciones`, la cabecera de área y la del empleado quedan en el mismo navy y se funden.
- La pestaña activa de `/reportes/promedios-mensuales` usa `primary`; DESIGN.md la pide en navy.

**Hallazgo no corregido**
- `app/detecciones/page.tsx` re-exporta `STATUS_CONFIG`, `fmtDate` y `StatusCombo`, algo que Next no permite en una página. Mientras existan los tipos que genera `pnpm dev` en `.next/dev/types`, `pnpm build` falla. Sin ellos, pasa.

## Fase 4: estructura de página y navegación

**Decisiones confirmadas**
- Un solo fondo (`page`) en todo el sistema, incluidos los enlaces públicos (D5).
- `PageHeader` no lleva ícono: se quitó el círculo junto al título en cinco páginas.
- Los colores decorativos de la fase 3, morados incluidos, se quedan como están.

**Decisiones de implementación**
- `PageShell` usa `sm:pt-16`: con las clases anteriores, `sm:p-6` anulaba `pt-16` entre 640 y 1023 px y el botón de menú quedaba sobre el título en tableta. `withMenu={false}` quita ese espacio en los enlaces públicos.
- El ancho máximo de cada página se conserva. `/reports` pasa de `container` a `max-w-7xl`.
- `CardTitle` acepta `as` para elegir el nivel del encabezado (`h3` por defecto), sin cambiar el aspecto.
- En `/course/[id]`, `/employees/[id]`, `/employees/[id]/dnc` y los cuestionarios, el título y sus acciones salen de la tarjeta y pasan al encabezado.
- `/login` y `/change-password` solo cambian de fondo y de color de título; no usan `PageShell` porque no tienen sesión.

**Pendiente**
- `/public/ojt/[token]` no tiene `h1`. Agregarlo implica un texto nuevo.
- En móvil, la franja de cada detección en `/detecciones` corta los botones "Quitar empleado" y "Eliminar". Ya pasaba antes.
- Con el menú móvil cerrado, sus enlaces siguen recibiendo foco con el teclado. Ya pasaba antes.
- Los cuestionarios públicos muestran "Volver al curso", que lleva a una página con sesión. Ya pasaba antes.

## Fase 5: estados, tablas, vacíos, cargas y tarjetas

**Decisiones confirmadas**
- D3: "Actualización" se muestra siempre en `#2166be`. Lo guardado no cambia.
- `/detecciones`: si el color guardado y el status dicen lo mismo se muestra una sola etiqueta; si difieren, las dos.

**Decisiones de implementación**
- `lib/status-presentation.ts` lee los hex de `COLORES_DETECCION`. El semáforo toma de ahí los mismos tres colores.
- `StatusBadge` y `StatusDot` (`components/status-badge.tsx`) son la única forma de pintar un estado. Los porcentajes del semáforo dejan de usar el color de datos como color de texto (DESIGN.md §2.5).
- `DataTableShell` aplica el aspecto por descendencia. `/dnc` y Promedios conservan sus handlers de hover con estilo en línea; por eso el hover del contenedor lleva `!important`.
- Las tablas OJT y las de `/detecciones` usan `rows="custom"`: tienen filas de sección o con color de datos.
- `LoadingState` usa esqueletos. Solo la comprobación de sesión conserva el spinner, como pide DESIGN.md §8. Los textos "Cargando…" quedan para lectores de pantalla.
- `/detecciones`: los botones de cada detección bajan de línea en móvil; era el pendiente anotado en la fase 4.

**Pendiente o fuera de alcance**
- Botón "limpiar filtros" en los vacíos "sin resultados" (§8): es copy y acción nuevos. `EmptyState` ya admite `action`.
- Primera columna fija en las tablas OJT, que pide DESIGN.md: hoy solo la tiene el calendario.
- "Enlace no válido" en los enlaces públicos sigue con su tarjeta propia.
- `StatusCombo` (sin uso) y `STATUS_CONFIG` conservan `#3b82f6`, porque son la fuente de datos.

**Hallazgos funcionales (sin tocar)**
- `/detecciones`: una búsqueda sin coincidencias muestra "No hay detecciones activas para {año}", como si no hubiera datos.
- Modal de detección: si la planta no tiene empleados, "Cargando empleados..." no desaparece nunca.
- `CourseCard`: un curso sin fecha de inicio muestra la fecha de hoy (DESIGN.md §7.3 propone "Sin fecha").
- `/detecciones`: los ✓ de las cuatro columnas de habilidades casi no se distinguen sobre las filas de color.

## Fase 6: DESIGN.md completo por módulo

Commits: base común, Capacitaciones, Empleados, Detecciones y DNC, Reportes, OJT y Acceso. La rama de trabajo quedó integrada en `main` por el usuario a mitad de la fase; el resto se hizo sobre `main`.

**Decisiones confirmadas**
- Login en pantalla dividida: panel navy (`ink-button`, `rounded-3xl`) con el logo blanco y "Sistema de Capacitaciones"; formulario a la derecha. En móvil, el panel va arriba y es más bajo.
- `/course/[id]`: "Guardar Cambios" del diálogo de fechas pasa a `default` y "Editar Fechas" a `ghost` neutro. Los círculos de íconos ámbar, verde y morado se quedan.

**Decisiones de implementación**
- "Cancelar" usa `variant="outline"`; `secondary` es un alias idéntico, así que cumple la regla.
- `fieldClassName` (en `components/ui/input.tsx`) es el aspecto de campo; lo comparten `Input` y los `<select>`/`<input>` nativos.
- `Label` pasa a `body-sm-bold` en `ink`. Asterisco de obligatorio: `<span aria-hidden className="text-critical">*</span>` después del texto.
- Error de campo: `caption` en `critical-soft-text` con `AlertCircle` de 14 px y `role="alert"`.
- Tarjetas sin sombra (`card-page`); los menús flotantes usan `shadow-elevation-2`.
- Pestañas Activos/Bajas en forma de píldora (navy si está activa), con `role="tab"` y `aria-selected`.
- Búsquedas en `rounded-pill` con la lupa a la izquierda.
- Opciones de los cuestionarios como tarjetas radio (borde `primary` y fondo `primary-soft` al elegir).
- OJT: el lienzo sigue en 600×220 con trazo `#192b52` de 2 px; el contenedor pasa a borde punteado `hairline`; "Limpiar" `ghost` y "Guardar firma" `default`. Las celdas siguen guardando en `onBlur`.

**`<select>` que pasaron a Radix (cambio 1:1)**
- Orden en `/year/[id]` y `/reports`; año en `/detecciones`, `/dnc`, `/dnc/general` y `/reports`. Mismo `value`; `onValueChange` recibe el mismo valor que antes daba `e.target.value`.

**`<select>` que siguen nativos**
- Filtro de área en `/course/[id]/dnc`, `/employees` y `/detecciones`: tienen `<option value="">` y Radix no admite valor vacío.
- `FilterSelect` de Promedios mensuales: convierte con `Number()`; no es 1:1.
- Todos quedan con el aspecto de campo (`fieldClassName`).

**Pendiente o fuera de alcance**
- La firma guardada no muestra la etiqueta "Firmado" que propone DESIGN.md: sería texto nuevo.
- El chip "Promovido desde detección" en `/dnc/general` y el hover de filas de `/dnc` siguen con hex en línea; el segundo vive en un handler.
- Los checkbox nativos (tipos de capacitación, empleados en el modal de detección) siguen nativos con `accent-primary` y 18 px; pasarlos a Radix cambiaría el `onChange`.
- Las confirmaciones en línea de `/detecciones` ("¿Quitar?") conservan el color de advertencia: no es borrar.

## Fase 7: contraste, accesibilidad y toasts

**Decisiones confirmadas**
- D4: el sistema único de toasts es `useToast` (Radix). Sonner deja de montarse en `app/layout.tsx`.
- D1 y D2 ya estaban aplicados: `--destructive` es `#b83838` y "En Curso" usa badge suave `success` con punto `#379777`.

**Decisiones de implementación**
- `readableTextOn()` (`lib/status-presentation.ts`) elige texto blanco o `ink` sobre un color de datos; lo usan los números de día del calendario `/dnc`. El color guardado no cambia. Sobre `#ef4444` el blanco da 3.76:1, el mejor posible con esos dos tonos.
- Promedios mensuales: el ícono de la tarjeta usa el par suave de su variante y el porcentaje lleva la etiqueta del semáforo (`StatusBadge`).
- `/detecciones` (✓ de habilidades) y `/dnc/general` dejan de pintar texto con `success` sobre fondos donde no alcanza contraste.
- Las 38 llamadas de sonner pasan a `toast({ title })`; los errores llevan `variant: 'destructive'`. El aviso de "observación requerida" conserva sus 5 s; el resto usa los 3 s del `Toaster`. La posición pasa a la de useToast: abajo a la derecha en escritorio, arriba en móvil.
- `OjtEmployeeSelect` recibe un `id` opcional para asociar su etiqueta; no cambia ningún prop existente.
- Las celdas editables de las tablas (OJT, `/dnc`, área de `/employees`) llevan `aria-label`.
- Los `focus:outline-none` restantes tienen anillo de reemplazo; el único sin él (nombre de actividad en OJT) recibió uno.

**Pendiente o fuera de alcance**
- `components/ui/sonner.tsx` y la dependencia `sonner` siguen en el proyecto sin uso; quitarlos toca `package.json`.
- Toast de autoguardado OJT: solo se muestra cuando falla la red (el `catch`). Una respuesta HTTP de error no lanza excepción y sigue sin aviso; cambiarlo es lógica.
