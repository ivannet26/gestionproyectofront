import type { ManualChapter } from "../types";

export const chaptersPart1: ManualChapter[] = [
  {
    id: "primeros-pasos",
    number: "1",
    title: "Primeros pasos",
    purpose:
      "Comprende cómo se combinan los roles globales con los permisos de cada proyecto y cómo activar tu acceso.",
    sections: [
      {
        id: "roles-y-permisos",
        title: "Roles y permisos",
        blocks: [
          {
            type: "paragraph",
            text: "La plataforma distingue dos roles globales: **Administrador** y **Trabajador**. El rol define qué módulos ves y qué entidades puedes crear o administrar en toda la organización. Además, cada proyecto establece un permiso propio para los trabajadores que participan en él, de modo que un mismo usuario puede consultar un proyecto en **Solo lectura** y colaborar activamente en otro con **Edición total**.",
          },
          {
            type: "table",
            headers: ["Acción", "Administrador", "Trabajador"],
            rows: [
              ["Ver proyectos", "Todos los de las áreas", "Solo donde participa"],
              ["Crear proyectos, áreas, especialidades y equipos", "Sí", "No"],
              ["Invitar cuentas y gestionar accesos", "Sí", "No"],
              ["Crear y editar publicaciones", "Sí", "No"],
              ["Postularse a una publicación", "No", "Sí (si cumple requisitos)"],
              ["Ver tareas del proyecto", "Todas", "Solo asignadas"],
              ["Mover tareas en el Tablero", "Cualquier tarea", "Solo las asignadas a él"],
              ["Reabrir proyectos concluidos", "Sí", "No"],
            ],
          },
          {
            type: "table",
            headers: ["Permiso del proyecto", "Alcance para el Trabajador"],
            rows: [
              [
                "Solo lectura",
                "Consulta sus tareas asignadas y el contexto del proyecto, sin poder crear tareas, editar campos ni cambiar estados.",
              ],
              [
                "Edición total",
                "Crea tareas propias (autoasignándose como responsable), edita sus tareas asignadas y actualiza su estado.",
              ],
            ],
          },
        ],
      },
      {
        id: "acceso-y-cuenta",
        title: "Activar cuenta e iniciar sesión",
        blocks: [
          {
            type: "paragraph",
            text: "No existe registro público: toda cuenta nace de una invitación enviada por un **Administrador**. Al activar el enlace temporal creas tu contraseña y obtienes acceso inmediato a los módulos y proyectos que te correspondan.",
          },
          {
            type: "steps",
            items: [
              "Abre la invitación enviada por un Administrador a tu correo @gmail.com.",
              "Pulsa el enlace temporal y define tu contraseña.",
              "Ingresa con tu correo y contraseña en futuras sesiones.",
            ],
          },
          {
            type: "callout",
            tone: "important",
            text: "Solo se admiten correos @gmail.com y un máximo de 5 envíos diarios por cuenta para invitaciones o recuperaciones. El contador se reinicia al comenzar el siguiente día calendario.",
          },
        ],
      },
    ],
  },
  {
    id: "conocer-la-interfaz",
    number: "2",
    title: "Conocer la interfaz",
    purpose:
      "Ubica los módulos de la barra lateral, los atajos de creación rápida y la configuración de tu cuenta.",
    sections: [
      {
        id: "barra-lateral-modulos",
        title: "Módulos principales",
        blocks: [
          {
            type: "paragraph",
            text: "La barra lateral izquierda cambia el módulo activo y actualiza la lista de opciones de la navegación contigua. En el extremo inferior están siempre disponibles el **Manual de usuario**, **Ajustes** y **Cerrar sesión**, sin importar en qué proyecto te encuentres.",
          },
          {
            type: "list",
            items: [
              "Inicio: agrupa tus proyectos asignados, Mis tareas y Ver publicaciones.",
              "Equipos: reúne Todos los equipos y Todos los trabajadores para consulta o gestión.",
              "Organización: exclusivo de Administrador; concentra Cuentas y accesos, Recuperaciones y Dashboard general.",
            ],
          },
        ],
      },
      {
        id: "menu-crear-y-atajos",
        title: "Atajos del menú «+»",
        blocks: [
          {
            type: "paragraph",
            text: "El botón **+** abre un menú de creación con buscador que filtra dinámicamente según tu rol y si tienes un proyecto abierto. Las acciones de proyecto y tarea cuentan con atajos de teclado para trabajar sin interrumpir tu flujo.",
          },
          {
            type: "table",
            headers: ["Opción", "Atajo", "Acceso"],
            rows: [
              ["Nueva tarea", "Alt + T", "Con proyecto abierto y permiso de creación"],
              ["Crear proyecto", "Alt + P", "Solo Administrador"],
              ["Crear especialidad / área / equipo", "—", "Solo Administrador"],
              ["Crear publicación", "—", "Solo Administrador con proyecto abierto"],
            ],
          },
          {
            type: "callout",
            tone: "tip",
            text: "Alt + T y Alt + P funcionan desde cualquier pantalla siempre que el foco no esté dentro de un campo de texto o selector.",
          },
        ],
      },
      {
        id: "ajustes-personales",
        title: "Ajustes de cuenta",
        blocks: [
          {
            type: "paragraph",
            text: "Desde **Ajustes** mantienes actualizada tu identidad dentro de la plataforma y personalizas la interfaz a tu preferencia visual. Mantener tus especialidades al día es clave si planeas postularte a convocatorias internas.",
          },
          {
            type: "list",
            items: [
              "Mi Perfil: revisa tus datos básicos, actualiza tu correo @gmail.com y cambia tu contraseña.",
              "Apariencia: elige tema claro, oscuro o del sistema y un color de acento.",
              "Especialidades: registra o actualiza las habilidades del catálogo asociadas a tu perfil.",
            ],
          },
        ],
      },
    ],
  },
];
