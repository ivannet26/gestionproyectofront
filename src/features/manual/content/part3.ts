import type { ManualChapter } from "../types";

export const chaptersPart3: ManualChapter[] = [
  {
    id: "vistas-del-proyecto",
    number: "6",
    title: "Vistas del proyecto",
    purpose:
      "Cada vista muestra las mismas tareas desde un ángulo distinto para planificar, ejecutar o supervisar.",
    sections: [
      {
        id: "comparativa-vistas",
        title: "Elegir la vista adecuada",
        blocks: [
          {
            type: "paragraph",
            text: "No necesitas duplicar trabajo para cambiar de enfoque: **Lista**, **Tablero**, **Gantt** y **Overview** leen los mismos datos en tiempo real. Cualquier cambio de estado, fecha o responsable en una vista se refleja inmediatamente en las demás.",
          },
          {
            type: "table",
            headers: ["Vista", "Uso principal"],
            rows: [
              ["Lista", "Filtrar grandes volúmenes de tareas, expandir subtareas y editar rápido en línea."],
              ["Tablero", "Seguimiento diario moviendo tarjetas entre columnas de estado."],
              ["Gantt", "Planificar fechas, duraciones, jerarquías y dependencias."],
              ["Overview", "Evaluar el avance global mediante indicadores y gráficos de estado."],
            ],
          },
          {
            type: "callout",
            tone: "tip",
            text: "En Lista, el control de expansión despliega o contrae las subtareas dentro de cada fila, no los grupos de estado.",
          },
        ],
      },
    ],
  },
  {
    id: "publicaciones",
    number: "7",
    title: "Publicaciones y postulaciones",
    purpose:
      "Cómo funcionan las convocatorias internas, su cierre automático y los requisitos para postularse.",
    sections: [
      {
        id: "estados-publicacion",
        title: "Estados de una publicación",
        blocks: [
          {
            type: "paragraph",
            text: "Las publicaciones permiten abrir vacantes dentro de un proyecto para incorporar trabajadores elegibles sin asignar personas manualmente una por una. Cuando se agotan las vacantes o vence la fecha de cierre, el sistema cierra la convocatoria automáticamente para evitar sobreasignaciones.",
          },
          {
            type: "table",
            headers: ["Estado", "Comportamiento"],
            rows: [
              ["Borrador", "En preparación; aún no visible para postulaciones."],
              ["Abierta", "Visible para trabajadores elegibles dentro del rango de fechas."],
              ["Cerrada", "Finalizada por agotarse vacantes, vencer la fecha o cierre manual."],
              ["Cancelada", "Anulada por un Administrador antes de completarse."],
            ],
          },
        ],
      },
      {
        id: "flujo-trabajador-publicaciones",
        title: "Requisitos para postularse",
        blocks: [
          {
            type: "paragraph",
            text: "Antes de habilitar el botón de postulación, la plataforma comprueba automáticamente tu elegibilidad respecto al área, las especialidades exigidas y tus horas semanales disponibles. Si no cumples alguna condición, la postulación queda bloqueada hasta que se resuelva.",
          },
          {
            type: "list",
            items: [
              "Tener rol Trabajador y pertenecer al área del proyecto.",
              "Que la publicación esté Abierta, dentro de fechas y con vacantes disponibles.",
              "No participar ya en el proyecto ni haberse postulado antes a esa publicación.",
              "Cumplir los niveles mínimos de las especialidades exigidas y contar con horas semanales suficientes.",
            ],
          },
          {
            type: "callout",
            tone: "important",
            text: "La postulación es única: al confirmarla quedas asignado al proyecto, se descuenta una vacante y el proyecto pasa a aparecer en tu Inicio.",
          },
        ],
      },
    ],
  },
  {
    id: "equipos-y-trabajadores",
    number: "8",
    title: "Equipos y trabajadores",
    purpose:
      "Estructura de equipos, regla mínima de integrantes y efecto de inactivar una cuenta.",
    sections: [
      {
        id: "equipos-gestion",
        title: "Administrar equipos",
        blocks: [
          {
            type: "paragraph",
            text: "En **Equipos** → **Todos los equipos**, un **Trabajador** consulta fichas y composiciones, mientras que un **Administrador** crea, edita y gestiona integrantes. Puedes crear un equipo en estado inactivo, sumar miembros con calma y activarlo cuando alcance el mínimo requerido.",
          },
          {
            type: "callout",
            tone: "important",
            text: "Todo equipo activo exige al menos dos integrantes activos. Retirar a alguien de un equipo no lo elimina de los proyectos ya asignados; solo impide que herede futuros proyectos asociados a ese equipo.",
          },
        ],
      },
      {
        id: "trabajadores-directorio",
        title: "Inactivar trabajadores",
        blocks: [
          {
            type: "paragraph",
            text: "Desde **Todos los trabajadores**, el **Administrador** actualiza datos, áreas y horas semanales disponibles. Si un colaborador deja de operar, inactivarlo revoca su acceso de inmediato pero conserva todas sus tareas asignadas para que puedas reasignarlas manualmente sin perder historial.",
          },
        ],
      },
    ],
  },
];
