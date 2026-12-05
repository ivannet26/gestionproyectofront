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
    <div className="h-full overflow-y-auto">
      <SectionHeader title="Mis tareas" />

      <div className="flex flex-col gap-4 pb-4">
        {firstName && (
          <p className="text-lg text-neutral-800 dark:text-neutral-100">
            {greeting()}, {firstName}!
          </p>
        )}
        <MyTasksPanels />
      </div>
    </div>
  );
}
