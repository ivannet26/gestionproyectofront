import type { ManualChapter } from "../types";

export const chaptersPart4: ManualChapter[] = [
  {
    id: "organizacion",
    number: "9",
    title: "Administración de la organización",
    purpose:
      "Herramientas exclusivas del Administrador para cuentas, recuperaciones, indicadores globales y catálogos.",
    adminOnly: true,
    sections: [
      {
        id: "cuentas-y-recuperaciones",
        title: "Cuentas, invitaciones y recuperaciones",
        adminOnly: true,
        blocks: [
          {
            type: "paragraph",
            text: "El módulo **Organización** centraliza el ciclo de vida de los accesos. Desde aquí emites invitaciones, verificas qué cuentas siguen pendientes de activación y haces seguimiento de las solicitudes de recuperación de contraseña cuando alguien pierde acceso.",
          },
          {
            type: "list",
            items: [
              "Cuentas y accesos: invita con correo @gmail.com, consulta estados y reenvía invitaciones (máximo 5 diarios por cuenta).",
              "Recuperaciones: revisa las solicitudes activas de restablecimiento de contraseña.",
            ],
          },
        ],
      },
      {
        id: "dashboard-y-catalogos",
        title: "Dashboard, áreas y proyectos del área",
        adminOnly: true,
        blocks: [
          {
            type: "paragraph",
            text: "El **Dashboard general** agrega el estado de toda la organización en una sola vista para detectar cuellos de botella y carga de trabajo. Por su parte, las **áreas** y **especialidades** solo pueden crearse y renombrarse: no se eliminan para proteger la integridad del historial de proyectos y perfiles asociados.",
          },
          {
            type: "list",
            items: [
              "Dashboard general: indicadores globales, distribución de estados, portafolio y carga.",
              "Proyectos del área: busca proyectos activos o concluidos y reabre concluidos desde su panel.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "solucion-de-problemas",
    number: "10",
    title: "Solución de problemas",
    purpose:
      "Causas y pasos concretos para resolver los bloqueos más frecuentes.",
    sections: [
      {
        id: "problemas-frecuentes",
        title: "Incidencias habituales",
        blocks: [
          {
            type: "definitionList",
            items: [
              {
                term: "No puedo iniciar sesión",
                definition:
                  "Verifica tu correo @gmail.com, contraseña y que la cuenta ya esté activada mediante el enlace de invitación.",
              },
              {
                term: "Enlace vencido",
                definition:
                  "Los enlaces de activación y recuperación son temporales. Solicita uno nuevo desde recuperación o pide reenvío al Administrador.",
              },
              {
                term: "Límite de envíos",
                definition:
                  "Cada cuenta permite máximo 5 envíos diarios. Espera al siguiente día calendario para volver a intentarlo.",
              },
              {
                term: "No veo proyectos",
                definition:
                  "Como Trabajador solo aparecen proyectos donde estás asignado. Revisa Ver publicaciones para postularte a convocatorias abiertas.",
              },
              {
                term: "No puedo editar ni mover una tarea",
                definition:
                  "Necesitas estar asignado a ella y que el proyecto tenga permiso Edición total. En Solo lectura no es posible editar ni cambiar estados.",
              },
              {
                term: "No puedo concluir el proyecto",
                definition:
                  "Todas las tareas y subtareas vigentes deben estar en categoría Cerrado y debe existir al menos una completada no cancelada.",
              },
              {
                term: "El equipo requiere más integrantes",
                definition:
                  "Todo equipo activo exige mínimo dos integrantes activos antes de guardarse o retirar miembros.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "glosario",
    number: "11",
    title: "Glosario",
    purpose: "Definición breve de los términos empleados en la plataforma.",
    sections: [
      {
        id: "terminos-alfabeticos",
        title: "Definiciones",
        blocks: [
          {
            type: "definitionList",
            items: [
              { term: "Administrador", definition: "Rol global con gestión de Organización, proyectos, cuentas, equipos y publicaciones." },
              { term: "Área", definition: "División organizativa que agrupa proyectos y delimita el alcance del Trabajador." },
              { term: "Concluido", definition: "Estado final de un proyecto; deja de mostrarse en Inicio." },
              { term: "Edición total", definition: "Permiso que habilita a trabajadores asignados a crear, editar y cambiar estados." },
              { term: "Equipo", definition: "Grupo de trabajo con al menos dos integrantes activos." },
              { term: "Etiqueta", definition: "Clasificación opcional en forma de píldora dentro de una tarea." },
              { term: "Publicación", definition: "Convocatoria abierta para que trabajadores elegibles se postulen a un proyecto." },
              { term: "Solo lectura", definition: "Permiso que solo permite consultar información sin editar." },
              { term: "Subtarea", definition: "Tarea hija vinculada a una tarea principal." },
              { term: "Trabajador", definition: "Rol estándar con acceso a proyectos asignados, Mis tareas y publicaciones." },
            ],
          },
        ],
      },
    ],
  },
];
