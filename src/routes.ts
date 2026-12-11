import { lazy } from "react";
import type { ComponentType } from "react";
import TeamsIcon from "./shared/icons/user/TeamsIcon";
import BuildingIcon from "./shared/icons/BuildingIcon";
import FileIcon from "./shared/icons/FileIcon";
import FolderIcon from "./shared/icons/FolderIcon";
import UserIcon from "./shared/icons/user/UserIcon";
import KeyIcon from "./shared/icons/KeyIcon";
import ClockIcon from "./shared/icons/ClockIcon";
import IdIcon from "./shared/icons/IdIcon";
import PlusIcon from "./shared/icons/actions/PlusIcon";
import HomeIcon from "./shared/icons/nav/HomeIcon";
import FlagIcon from "./shared/icons/FlagIcon";
import ActivityIcon from "./shared/icons/ActivityIcon";
import type { IconProps } from "./shared/icons/types";
import AdminIcon from "./shared/icons/user/AdminIcon";
import UserCheckIcon from "./shared/icons/user/UserCheckIcon";
import CalendarIcon from "./shared/icons/CalendarIcon";

export const HomeRedirect = lazy(() => import("./features/home/HomeRedirect"));
export const HomePage = lazy(() => import("./features/home/pages/HomePage"));
export const dashboardPath = "/dashboard";
export const MyTasksPage = lazy(
  () => import("./features/home/pages/MyTasksPage"),
);
export const PublicationsPage = lazy(
  () => import("./features/publications/PublicationsPage"),
);
const TeamsPage = lazy(() => import("./features/teams/TeamsPage"));
const TeamDetailPage = lazy(() => import("./features/teams/TeamDetailPage"));
const AreaProjectsPage = lazy(
  () => import("./features/organization/AreaProjects/AreaProjectsPage"),
);
const AccountsPage = lazy(
  () => import("./features/organization/accounts/AccountsPage"),
);
const RecoveryRequestsPage = lazy(
  () => import("./features/organization/RecoveryRequests/RecoveryRequestsPage"),
);

export interface NavChildRoute {
  title: string;
  path: string;
  Icon: ComponentType<IconProps>;
}

export interface SubRoute {
  title: string;
  path: string;
  Icon: ComponentType<IconProps>;
  Component: ComponentType<{ canManage?: boolean }>;
  badge?: string;
  hidden?: boolean;
  children?: NavChildRoute[];
}

export interface NavModule {
  label: string;
  Icon: ComponentType<IconProps>;
  path: string;
  requiresAdmin?: boolean;
  subRoutes: SubRoute[];
}

export const appModules: NavModule[] = [
  {
    label: "Inicio",
    Icon: HomeIcon,
    path: "/",
    subRoutes: [
      {
        title: "Dashboard general",
        path: dashboardPath,
        Icon: ActivityIcon,
        Component: lazy(
          () => import("./features/home/views/Dashboard/DashboardPage"),
        ),
      },
      {
        title: "Ver publicaciones",
        path: "/publicaciones",
        Icon: FileIcon,
        Component: PublicationsPage,
      },

      {
        title: "Mis tareas",
        path: "/mis-tareas",
        Icon: UserCheckIcon,
        Component: MyTasksPage,
        children: [
          {
            title: "Prioridades",
            path: "/mis-tareas/prioridades",
            Icon: FlagIcon,
          },
          {
            title: "Asignados para mí",
            path: "/mis-tareas/asignados-para-mi",
            Icon: UserIcon,
          },
          {
            title: "Recientes",
            path: "/mis-tareas/recientes",
            Icon: ClockIcon,
          },
          {
            title: "Hoy con retraso",
            path: "/mis-tareas/hoy-con-retraso",
            Icon: CalendarIcon,
          },
        ],
      },
      {
        title: "Mis tareas",
        path: "/mis-tareas/:option",
        Icon: UserIcon,
        Component: MyTasksPage,
        hidden: true,
      },

      {
        title: "Inicio",
        path: "/",
        Icon: ClockIcon,
        Component: HomeRedirect,
        hidden: true,
      },
      {
        title: "Detalle de proyecto",
        path: "/proyectos/:projectId",
        Icon: FolderIcon,
        Component: HomePage,
        hidden: true,
      },
    ],
  },
  {
    label: "Equipos",
    Icon: TeamsIcon,
    path: "/equipos/todos",
    subRoutes: [
      {
        title: "Todos los equipos",
        path: "/equipos/todos",
        Icon: TeamsIcon,
        Component: TeamsPage,
      },
      {
        title: "Todos los trabajadores",
        path: "/equipos/trabajadores",
        Icon: IdIcon,
        Component: TeamsPage,
      },
      {
        title: "Equipos",
        path: "/equipos",
        Icon: TeamsIcon,
        Component: TeamsPage,
        hidden: true,
      },
      {
        title: "Detalle de equipo",
        path: "/equipos/:teamId",
        Icon: TeamsIcon,
        Component: TeamDetailPage,
        hidden: true,
      },
    ],
  },
  {
    label: "Organización",
    Icon: AdminIcon,
    path: "/organizaciones/estructura",
    requiresAdmin: true,
    subRoutes: [
      {
        title: "Crear proyecto",
        path: "/organizaciones/estructura?modal=proyecto",
        Icon: PlusIcon,
        Component: AreaProjectsPage,
      },
      {
        title: "Crear especialidad",
        path: "/organizaciones/estructura?modal=especialidad",
        Icon: FileIcon,
        Component: AreaProjectsPage,
      },
      {
        title: "Áreas y proyectos",
        path: "/organizaciones/estructura",
        Icon: FolderIcon,
        Component: AreaProjectsPage,
      },
      {
        title: "Cuentas y accesos",
        path: "/organizaciones/cuentas",
        Icon: UserIcon,
        Component: AccountsPage,
      },
      {
        title: "Recuperaciones",
        path: "/organizaciones/recuperaciones",
        Icon: KeyIcon,
        Component: RecoveryRequestsPage,
      },
      {
        title: "Organización",
        path: "/organizaciones",
        Icon: BuildingIcon,
        Component: AreaProjectsPage,
        hidden: true,
      },
      {
        title: "Áreas",
        path: "/organizaciones/areas",
        Icon: FolderIcon,
        Component: AreaProjectsPage,
        hidden: true,
      },
      {
        title: "Especialidades",
        path: "/organizaciones/especialidades",
        Icon: FileIcon,
        Component: AreaProjectsPage,
        hidden: true,
      },
    ],
  },
];

export const allRoutes = appModules.flatMap((module) =>
  module.subRoutes.map((sub) => ({
    ...sub,
    requiresAdmin: Boolean(module.requiresAdmin),
  })),
);

export function projectPath(projectId: number | string): string {
  return `/proyectos/${projectId}`;
}

export function teamPath(teamId: number | string): string {
  return `/equipos/${teamId}`;
}
