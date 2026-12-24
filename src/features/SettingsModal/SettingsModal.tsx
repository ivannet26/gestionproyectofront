import { useState } from "react";
import UserIcon from "../../shared/icons/user/UserIcon";
import SparkleIcon from "../../shared/icons/SparkleIcon";
import BriefcaseIcon from "../../shared/icons/BriefcaseIcon";
import ProfileSettings from "./ProfileSettings/ProfileSettings";
import AppearanceSettings from "./AppearanceSettings/AppearanceSettings";
import SpecialtiesSettings from "./SpecialtiesSettings/SpecialtiesSettings";
import XIcon from "../../shared/icons/actions/XIcon";

type SectionId = "profile" | "appearance" | "specialties";

const NAV: Array<{ id: SectionId; label: string; icon: typeof UserIcon }> = [
  { id: "profile", label: "Mi Perfil", icon: UserIcon },
  { id: "appearance", label: "Apariencia", icon: SparkleIcon },
  { id: "specialties", label: "Especialidades", icon: BriefcaseIcon },
];

interface Props {
  onClose: () => void;
}

export default function SettingsModal({ onClose }: Props) {
  const [active, setActive] = useState<SectionId>("profile");
  const current = NAV.find((item) => item.id === active) ?? NAV[0];

  return (
    <div className="bg-modal">
      <div className="relative flex h-120 max-h-full w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-lg md:flex-row dark:bg-neutral-900">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
        >
          <XIcon className="size-4 shrink-0" />
        </button>

        <aside className="flex flex-2 shrink-0 flex-col border-b border-neutral-200 bg-neutral-50 md:border-b-0 md:border-r dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex h-14 shrink-0 items-center px-5 pr-12 md:pr-5">
            <h2 className="text-sm text-neutral-800 dark:text-neutral-100">
              Configuracion
            </h2>
          </div>

          <nav className="flex gap-1 px-3 pb-3 max-md:overflow-x-auto md:flex-col">
            {NAV.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActive(id)}
                className={`badge text-xs py-4 ${active === id ? "badge-selected" : ""}`}
              >
                <Icon className="size-4 shrink-0" />
                <span className="whitespace-nowrap">{label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="flex min-h-0 flex-5 flex-col">
          <div className="flex h-14 shrink-0 items-center border-b border-neutral-200 px-6 pr-12 dark:border-neutral-800">
            <h3 className="text-sm text-neutral-800 dark:text-neutral-100">
              {current.label}
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto py-4 px-6">
            {active === "profile" && <ProfileSettings />}
            {active === "appearance" && <AppearanceSettings />}
            {active === "specialties" && <SpecialtiesSettings />}
          </div>
        </div>
      </div>
    </div>
  );
}
