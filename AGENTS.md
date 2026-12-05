# AGENTS.md — Reglas del proyecto

## 1. Arquitectura

- Flujo: `Componente → Hook → Service → httpClient → Interface`.
- `core/`: `httpClient`, `interfaces/` y `services/` compartidos. `features/<m>/`: `pages/`, componentes, `use<Feature>.ts`, `services.ts`, `types.ts`. `shared/`: UI atómica (`icons/`, `Input`, `Form`, `Button`, `Modal`, `Toast`).
- La UI solo consume hooks; nunca `httpClient` ni services. Hooks: estado, mutaciones y filtros. Services: `async` puros, tipados, sin estado. Interfaces compartidas en `core/`, propias en `features/<m>/types.ts`; siempre `import type`.
- Toda petición declara su genérico: `httpClient.get<T>` / `post<T>`.
- Sin movimientos/arrastre manual de tareas: usar `@dnd-kit` si se requiere; no recrear hooks de drag propios.
- Layout: `Sidebar` = barra de módulos, `SectionNav` = opciones de la sección, `SectionHeader` = cabecera del contenido (título + acción opcional + switch opcional). No llamar “menu” a la navegación.

## 2. Diseño (ClickUp / Vercel, light/dark)

- **Arquetipo SaaS (ClickUp / Vercel)**: minimalismo limpio, jerarquía tipográfica, divisores finos (`neutral-200`/`800`) y aire. Evitar aspecto de formulario genérico apilado en paneles o vistas de detalle: priorizar cabecera contextual, título destacado o editable, filas de propiedades (`etiqueta` + `control/valor` alineados) y secciones delimitadas.
- **Tailwind y tokens**: CSS únicamente en `src/index.css` (`@theme` y base); prohibido CSS por componente, `transition-*`, sombras y `bold`. Inter/Roboto Flex 400/500/600. Inline style solo para valores dinámicos (color de tema, ancho de progreso o indentación).
- **Escala y radios**: `text-xs` mínimo (tags, UI, tablas, inputs), `text-sm` subtítulos/nav, `text-lg` títulos. Radios: `rounded-md` controles, `rounded-xl` paneles/modales, `rounded-full` cerrar. Iconos `size-4` (`size-5` solo sidebar).
- **Paleta y contraste**: tonos neutros suaves (`neutral-800` máximo en claro; prohibido `text-white`, `text-black`, `neutral-900` en texto/bordes, `bg-dark` y `uppercase`). Alto contraste solo en títulos y nombre principal (`text-neutral-800 dark:text-neutral-100`); metadatos e iconos en `text-neutral-500`/`600` y equivalentes `dark:`. `bg-white` solo en paneles/modales (`dark:bg-neutral-900`); modales con `.bg-modal`. Tags siempre pastel suave (`bg-*-50 text-*-700 dark:bg-*-950/60 dark:text-*-300`).
- **Tablas e iconos**: `thead th` siempre `font-weight: 400` desde `src/index.css` (sin `font-medium` ni iconos decorativos innecesarios). Botones de icono con radio y `p-1.5` coloreando el contenedor en `hover:bg-*`.
- **Controles y densidad**: reutilizar `shared/` (`Button`, `Input`, `Form`, `Modal`, `Toast`, `icons`). `Button` único (`variant="primary"|"secondary"`, `size="base"|"sm"`, `size="sm"` en headers/paneles). Sin `h-*`/`min-h-*` en controles; `button` y `[role="button"]` ya heredan `cursor-pointer`. Controles `px-3 py-1.5 text-sm font-medium rounded-md`, filas `px-3 py-2 text-xs`, tags `px-2 py-0.5 text-xs font-medium rounded`, nav `px-3 py-2.5 text-sm font-medium rounded-md gap-4`.
- **Atributos y clases**: `className` cortas y estáticas (heredar del contenedor). Atributos HTML solo funcionales (`disabled`, `onClick`, `className`); sin SEO innecesario — solo se permiten `title` (elementos informativos), `aria-label` (imágenes o controles sin texto visible) y `aria-busy` en carga.

## 3. React y Hooks

- Componentes funcionales, una responsabilidad, <80 líneas. JSX solo renderiza; lógica y handlers en `use<Feature>` o helpers puros.
- Composición (`children`/slots) sobre props drilling. Máx. 5 props; más → objeto tipado o context. Keys `id` (no index salvo lista estática). `memo`/`useMemo`/`useCallback` solo justificados. Context solo para auth, tema o toast. No abstraer hasta el tercer uso (salvo `shared/`).
- Un `use<Feature>` orquesta estado, servicios y mutaciones; ningún componente llama services. `useState` perezoso/funcional; `useEffect` con dependencias exactas y cleanup; no para cálculos síncronos. No duplicar estado derivado.

## 4. Datos, rutas y estructura

- **Carga con skeleton, nunca texto ni spinner**: `Skeleton` + `SkeletonTheme` (`react-loading-skeleton`) con `baseColor="var(--skeleton-base)"`, `highlightColor="var(--skeleton-highlight)"` y `enableAnimation={false}`, reproduciendo solo la forma del contenido en carga y con `aria-busy`.
- Errores de red/mutación → Toast desde el hook sin detalles técnicos; nunca textos de error en UI ni `alert`/`console.log` en producción. Validar inputs en la frontera.
- `React.lazy` + `Suspense` por ruta/feature; sin requests duplicados ni por fila; paralelizar independientes y cancelar obsoletas.
- Nombres de código en inglés (`pages/`, `use<Feature>.ts`, `types.ts`, `services.ts`, PascalCase en componentes, camelCase en hooks/utils); textos visibles al usuario en español. Barrel solo si aporta; evitar ciclos.
