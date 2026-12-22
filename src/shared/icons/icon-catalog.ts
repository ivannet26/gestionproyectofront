import type { ComponentType } from "react";
import CheckIcon from "./states/CheckIcon";
import DotsIcon from "./actions/DotsIcon";
import CircleMinusIcon from "./actions/CircleMinusIcon";
import CircleDotIcon from "./states/CircleDotIcon";
import CalendarIcon from "./CalendarIcon";
import SearchIcon from "./actions/SearchIcon";
import PlusIcon from "./actions/PlusIcon";
import TrashIcon from "./actions/TrashIcon";
import ChevronDownIcon from "./nav/ChevronIcon";
import StarIcon from "./StarIcon";
import EditIcon from "./actions/EditIcon";
import SettingIcon from "./SettingsIcon";
import InfoIcon from "./feedback/InfoIcon";
import ErrorIcon from "./feedback/ErrorIcon";
import SuccessIcon from "./feedback/SuccessIcon";
import AlertCircleIcon from "./states/AlertIcon";
import UserIcon from "./user/UserIcon";
import FolderIcon from "./FolderIcon";
import FileIcon from "./FileIcon";
import BuildingIcon from "./BuildingIcon";
import BriefcaseIcon from "./BriefcaseIcon";
import DashboardIcon from "./nav/HomeIcon";
import RelationIcon from "./RelationIcon";
import AdminIcon from "./user/AdminIcon";
import ActivityIcon from "./ActivityIcon";
import HashIcon from "./HashIcon";
import KeyIcon from "./KeyIcon";
import StackIcon from "./StackIcon";
import TeamsIcon from "./user/TeamsIcon";
import XIcon from "./actions/XIcon";
import VectorIcon from "./VectorIcon";
import TablerIcon from "./TablerIcon";
import CircleHalfIcon from "./states/CircleHalfIcon";
import CircleDashedIcon from "./states/CircleDashedIcon";
import SparkleIcon from "./SparkleIcon";

export interface IconProps {
  className?: string;
  fill?: boolean;
}

const iconMap: Record<string, ComponentType<IconProps>> = {
  check: CheckIcon,
  dot: DotsIcon,
  "circle-minus": CircleMinusIcon,
  "circle-dot": CircleDotIcon,
  circle: CircleDashedIcon,
  clock: CircleHalfIcon,
  "check-circle": CheckIcon,
  "pause-circle": CircleMinusIcon,
  "x-circle": XIcon,
  play: CircleDotIcon,
  code: HashIcon,
  eye: SearchIcon,
  lightbulb: SparkleIcon,
  calendar: CalendarIcon,
  search: SearchIcon,
  plus: PlusIcon,
  "circle-half": CircleHalfIcon,
  trash: TrashIcon,
  "chevron-down": ChevronDownIcon,
  "circle-dashed": CircleDashedIcon,
  star: StarIcon,
  edit: EditIcon,
  setting: SettingIcon,
  info: InfoIcon,
  error: ErrorIcon,
  success: SuccessIcon,
  "alert-circle": AlertCircleIcon,
  user: UserIcon,
  folder: FolderIcon,
  file: FileIcon,
  building: BuildingIcon,
  briefcase: BriefcaseIcon,
  dashboard: DashboardIcon,
  relation: RelationIcon,
  admin: AdminIcon,
  activity: ActivityIcon,
  hash: HashIcon,
  key: KeyIcon,
  stack: StackIcon,
  teams: TeamsIcon,
  x: XIcon,
  vector: VectorIcon,
  tabler: TablerIcon,
};

export const getIcon = (slug?: string | null): ComponentType<IconProps> => {
  return (slug && iconMap[slug]) || CircleDotIcon;
};

export { iconMap };
