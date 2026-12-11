import { useParams } from "react-router";
import SectionHeader from "../../layout/SectionHeader/SectionHeader";
import NotAvailable from "../../layout/NotAvailable/NotAvailable";
import MyTasksPanels from "../components/MyTasksPanels/MyTasksPanels";
import MyTasksOptionView from "../components/MyTasksPanels/MyTasksOptionView";
import type { MyWorkOptionKey } from "../hooks/useMyWorkOption";
import { useAuth } from "../../../hooks/useAuth";

const VALID_OPTIONS = new Set<MyWorkOptionKey>([
  "prioridades",
  "asignados-para-mi",
  "recientes",
  "hoy-con-retraso",
]);

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 18) return "Buenas tardes";
  return "Buenas noches";
}

export default function MyTasksPage() {
  const { option } = useParams<{ option?: string }>();
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] ?? "";

  if (option !== undefined) {
    if (!VALID_OPTIONS.has(option as MyWorkOptionKey)) {
      return <NotAvailable />;
    }
    return <MyTasksOptionView option={option as MyWorkOptionKey} />;
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <SectionHeader title="Mis tareas" />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-4 pb-4">
          {firstName && (
            <p className="text-lg text-neutral-800 dark:text-neutral-100">
              {greeting()}, {firstName}!
            </p>
          )}
          <MyTasksPanels />
        </div>
      </div>
    </div>
  );
}
