import CalendarIcon from "../../../../shared/icons/CalendarIcon";
import FlagIcon from "../../../../shared/icons/FlagIcon";
import RelationIcon from "../../../../shared/icons/RelationIcon";
import UserIcon from "../../../../shared/icons/user/UserIcon";
import CheckIcon from "../../../../shared/icons/states/CheckIcon";
import EditIcon from "../../../../shared/icons/actions/EditIcon";

export const ganttNameColumn = { id: "text", label: "Nombre", width: 250, icon: EditIcon } as const;
export const ganttFieldsButtonWidth = 32;

export const ganttColumnChoices = [
  { id: "gmPriority", label: "Prioridad", width: 90, icon: FlagIcon },
  { id: "gmDependencies", label: "Dependencias", width: 118, icon: RelationIcon },
  { id: "gmResponsible", label: "Responsable", width: 110, icon: UserIcon },
  { id: "gmCreator", label: "Creada por", width: 146, icon: UserIcon },
  { id: "gmStartDate", label: "Fecha de inicio", width: 124, icon: CalendarIcon },
  { id: "gmDueDate", label: "Fecha límite", width: 106, icon: CalendarIcon },
  { id: "gmStateName", label: "Estado", width: 128, icon: CheckIcon },
] as const;

export type GanttColumnId = (typeof ganttColumnChoices)[number]["id"];
