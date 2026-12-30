import type { ComponentType } from "react";
import TeamsIcon from "./shared/icons/user/TeamsIcon";
import BuildingIcon from "./shared/icons/BuildingIcon";
import FileIcon from "./shared/icons/FileIcon";
import FolderIcon from "./shared/icons/FolderIcon";
import UserIcon from "./shared/icons/user/UserIcon";
import KeyIcon from "./shared/icons/KeyIcon";
import ClockIcon from "./shared/icons/ClockIcon";
import IdIcon from "./shared/icons/IdIcon";
import HomeIcon from "./shared/icons/nav/HomeIcon";
import FlagIcon from "./shared/icons/FlagIcon";
import ActivityIcon from "./shared/icons/ActivityIcon";
import type { IconProps } from "./shared/icons/types";
import AdminIcon from "./shared/icons/user/AdminIcon";
import UserCheckIcon from "./shared/icons/user/UserCheckIcon";
import CalendarIcon from "./shared/icons/CalendarIcon";
import HomeRedirect from "./features/home/HomeRedirect";
import HomePage from "./features/home/pages/HomePage";
import MyTasksPage from "./features/myTasks/pages/MyTasksPage";
import PublicationsPage from "./features/publications/PublicationsPage";
import TeamsPage from "./features/teams/TeamsPage";
import TeamDetailPage from "./features/teams/TeamDetailPage";
import AreaProjectsPage from "./features/organization/pages/AreaProjectsPage";
import AccountsPage from "./features/accounts/pages/AccountsPage";
import RecoveryRequestsPage from "./features/organization/pages/RecoveryRequestsPage";
import DashboardPage from "./features/home/views/Dashboard/DashboardPage";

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
  requiresAdmin?: boolean;
  children?: NavChildRoute[];
}

export interface NavModule {
  label: string;
  Icon: ComponentType<IconProps>;
  path: string;
  requiresAdmin?: boolean;
  subRoutes: SubRoute[];
}

export const homeDashboard: SubRoute = {
  title: "Dashboard general",
  path: "/dashboard",
  Icon: ActivityIcon,
  Component: DashboardPage,
  requiresAdmin: true,
  hidden: true,
};

export const appModules: NavModule[] = [
  {
    label: "Inicio",
    Icon: HomeIcon,
    path: "/",
    subRoutes: [
      homeDashboard,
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
    path: "/organizacion/cuentas",
    requiresAdmin: true,
    subRoutes: [
      {
        title: "Cuentas y accesos",
        path: "/organizacion/cuentas",
        Icon: UserIcon,
        Component: AccountsPage,
      },
      {
        title: "Dashboard general",
        path: "/organizacion/dashboard",
        Icon: ActivityIcon,
        Component: DashboardPage,
      },
      {
        title: "Recuperaciones",
        path: "/organizacion/recuperaciones",
        Icon: KeyIcon,
        Component: RecoveryRequestsPage,
      },
      {
        title: "Proyectos del área",
        path: "/organizacion/areas/:areaId/proyectos",
        Icon: BuildingIcon,
        Component: AreaProjectsPage,
        hidden: true,
      },
    ],
  },
];

export const allRoutes = appModules.flatMap((module) =>
  module.subRoutes.map((sub) => ({
    ...sub,
    requiresAdmin: Boolean(module.requiresAdmin || sub.requiresAdmin),
  })),
);

export function projectPath(projectId: number | string): string {
  return `/proyectos/${projectId}`;
}

export function teamPath(teamId: number | string): string {
  return `/equipos/${teamId}`;
}

export function areaProjectsPath(areaId: number | string): string {
  return `/organizacion/areas/${areaId}/proyectos`;
}
