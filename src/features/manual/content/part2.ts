import type { ManualChapter } from "../types";

export const chaptersPart2: ManualChapter[] = [
  {
    id: "gestionar-mis-tareas",
    number: "3",
    title: "Gestionar mis tareas",
    purpose:
      "Entiende qué proyecto se abre automáticamente al entrar y cómo priorizar tu carga desde Mis tareas.",
    sections: [
      {
        id: "como-decide-inicio",
        title: "Acceso inicial desde Inicio",
        blocks: [
          {
            type: "paragraph",
            text: "Cuando un **Trabajador** entra a Inicio, el sistema abre el último proyecto asignado que visitó o, si no hay historial, el primero donde participa activamente. Los proyectos visibles solo porque tienen una convocatoria abierta nunca se abren de forma automática para evitar confusiones con trabajo ya asignado.",
          },
          {
            type: "paragraph",
            text: "Si aún no formas parte de ningún proyecto, Inicio muestra un estado vacío con acceso directo a **Ver publicaciones**, donde puedes revisar convocatorias vigentes compatibles con tu área.",
          },
        ],
      },
      {
        id: "mis-tareas-opciones",
        title: "Secciones de Mis tareas",
        blocks: [
          {
            type: "paragraph",
            text: "**Mis tareas** consolida en un solo lugar las tareas asignadas a ti en todos tus proyectos, evitando que tengas que revisar proyecto por proyecto cada mañana. El saludo cambia según la hora del día y divide tus pendientes en cuatro vistas complementarias:",
          },
          {
            type: "table",
            headers: ["Opción", "Qué lista"],
            rows: [
              ["Prioridades", "Tus tareas ordenadas por nivel de urgencia para decidir qué abordar primero."],
              ["Asignados para mí", "Todas las tareas donde eres responsable principal o asignado adicional."],
              ["Recientes", "Las tareas que consultaste o editaste hace poco para retomarlas rápido."],
              ["Hoy con retraso", "Pendientes con fecha comprometida para hoy o ya vencidos."],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "proyectos",
    number: "4",
    title: "Crear y configurar proyectos",
    purpose:
      "Gestiona la estructura de un proyecto, su acceso, sus estados personalizados y su cierre o reapertura.",
    sections: [
      {
        id: "crear-y-editar-proyectos",
        title: "Crear un proyecto",
        adminOnly: true,
        blocks: [
          {
            type: "paragraph",
            text: "Todo proyecto pertenece exactamente a un **área activa**. Esa asociación define qué trabajadores y equipos pueden ser invitados o postularse mediante una convocatoria. Al crearlo, el Administrador define también el permiso predeterminado (**Solo lectura** o **Edición total**) que gobernará las acciones de los trabajadores participantes.",
          },
          {
            type: "steps",
            items: [
              "Abre el menú «+» y elige Crear proyecto (o pulsa Alt + P).",
              "Asigna un nombre claro y selecciona el área activa correspondiente.",
              "Define el permiso predeterminado (Solo lectura o Edición total) y guarda.",
            ],
          },
        ],
      },
      {
        id: "compartir-y-estados",
        title: "Compartir y configurar estados",
        adminOnly: true,
        blocks: [
          {
            type: "paragraph",
            text: "Desde el botón **Compartir** incorporas trabajadores individuales o equipos completos del mismo área y ajustas si el proyecto opera en **Solo lectura** o **Edición total**. Los cambios de permiso aplican de inmediato sobre las acciones de creación, edición y cambio de estado de los trabajadores.",
          },
          {
            type: "paragraph",
            text: "Los estados de tarea se organizan en tres categorías: **Por iniciar**, **Activo** y **Cerrado**. Puedes partir de una plantilla predefinida o personalizar nombre, orden, color e icono. Aunque las plantillas usan formato título, las vistas Lista y Tablero siempre muestran el estado en mayúsculas para facilitar la lectura rápida.",
          },
        ],
      },
      {
        id: "ciclo-de-vida-proyecto",
        title: "Concluir y reabrir proyectos",
        blocks: [
          {
            type: "paragraph",
            text: "El estado del ciclo de vida refleja la situación real del proyecto frente al equipo y frente a Inicio. Cuando un proyecto se concluye, deja de aparecer en la barra de Inicio para mantener despejada la lista de trabajo activo, pero sigue consultable desde **Proyectos del área** en Organización.",
          },
          {
            type: "table",
            headers: ["Estado", "Significado"],
            rows: [
              ["Sin iniciar", "Proyecto creado que todavía no tiene tareas en curso."],
              ["Publicado", "Proyecto sin tareas que mantiene una convocatoria abierta."],
              ["En curso", "Proyecto con trabajo activo en desarrollo."],
              ["Concluido", "Proyecto finalizado; se retira de Inicio."],
            ],
          },
          {
            type: "callout",
            tone: "important",
            text: "Concluir exige que todas las tareas y subtareas vigentes estén en categoría Cerrado y exista al menos una tarea completada no cancelada. Solo un Administrador puede reabrirlo desde Proyectos del área en Organización, si cuenta con responsable activo y no hay reservas de publicación vigentes o futuras.",
          },
        ],
      },
    ],
  },
  {
    id: "tareas",
    number: "5",
    title: "Trabajar con tareas",
    purpose:
      "Crea, organiza y actualiza tareas respetando las reglas de visibilidad y permiso por rol.",
    sections: [
      {
        id: "crear-y-editar-tareas",
        title: "Crear una tarea",
        blocks: [
          {
            type: "paragraph",
            text: "El formulario de tarea está pensado para capturar ideas sin fricción: únicamente el **nombre** es obligatorio. La descripción, las fechas, la prioridad, los responsables y las etiquetas son opcionales y pueden completarse más adelante desde el panel de detalle.",
          },
          {
            type: "callout",
            tone: "why",
            text: "Cuando un Trabajador crea una tarea, el sistema lo asigna automáticamente como único responsable. Esto evita que un colaborador asigne carga de trabajo a terceros sin intervención de un Administrador.",
          },
        ],
      },
      {
        id: "detalle-propiedades-etiquetas",
        title: "Detalle, subtareas y etiquetas",
        blocks: [
          {
            type: "paragraph",
            text: "Al hacer clic sobre una fila de tarea (fuera de sus botones o selectores internos) se abre el panel lateral de detalle sin perder tu posición en el proyecto. Desde ahí concentras la descomposición del trabajo, su clasificación y su trazabilidad.",
          },
          {
            type: "list",
            items: [
              "Subtareas: dividen una tarea compleja en pasos independientes con su propio estado.",
              "Etiquetas: aparecen seleccionadas arriba y el resto de opciones disponibles en píldoras abajo bajo «Seleccione una opción».",
              "Dependencias y actividad: muestran bloqueos en el cronograma y el historial de cambios recientes.",
            ],
          },
        ],
      },
      {
        id: "reglas-edicion-y-eliminacion",
        title: "Permisos sobre tareas",
        blocks: [
          {
            type: "paragraph",
            text: "La visibilidad y la edición dependen de la combinación entre tu rol global, si estás asignado a la tarea y el permiso configurado en el proyecto:",
          },
          {
            type: "table",
            headers: ["Acción", "Administrador", "Trabajador"],
            rows: [
              ["Ver", "Todas las del proyecto", "Solo donde está asignado"],
              ["Editar o cambiar estado", "Cualquiera", "Asignadas con Edición total"],
              ["Mover en Tablero", "Cualquiera", "Solo las asignadas a él"],
              ["Eliminar", "Permitido", "Según participación activa"],
            ],
          },
        ],
      },
    ],
  },
];
