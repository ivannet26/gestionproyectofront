import SettingsIcon from "../../../shared/icons/SettingsIcon";
import SectionHeader from "../../layout/SectionHeader/SectionHeader";
import MyTasksPanels from "../components/MyTasksPanels/MyTasksPanels";
import { useAuth } from "../../../hooks/useAuth";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 18) return "Buenas tardes";
  return "Buenas noches";
}

export default function MyTasksPage() {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] ?? "";

  return (
    <main id="main-content" className="min-h-full">
      <SectionHeader
        title="Mis tareas"
        action={
          <button
            type="button"
            aria-label="Ajustes"
            className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          >
            <SettingsIcon className="size-4" />
          </button>
        }
      />

      <div className="flex flex-col gap-4">
        {firstName && (
          <p className="text-lg text-neutral-800 dark:text-neutral-100">
            {greeting()}, {firstName}!
          </p>
        )}
        <MyTasksPanels />
      </div>
    </main>
  );
}
