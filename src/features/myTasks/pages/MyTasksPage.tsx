import { useParams } from "react-router";
import { useAuth } from "../../../hooks/useAuth";
import NotAvailable from "../../layout/NotAvailable/NotAvailable";
import SectionHeader from "../../layout/SectionHeader/SectionHeader";
import MyTasksOptionView from "../components/MyTasksOptionView/MyTasksOptionView";
import MyTasksPanels from "../components/MyTasksPanels/MyTasksPanels";
import { isMyWorkOptionKey } from "../types";
import { greeting } from "../utils/format";

export default function MyTasksPage() {
  const { option } = useParams<{ option?: string }>();
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] ?? "";

  if (option !== undefined) {
    if (!isMyWorkOptionKey(option)) return <NotAvailable />;
    return <MyTasksOptionView option={option} />;
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <SectionHeader title="Mis tareas" />
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="flex flex-col gap-4">
          {firstName && (
            <p className="text-lg text-neutral-800 dark:text-neutral-100 font-medium ml-1">
              {greeting()}, {firstName}!
            </p>
          )}
          <MyTasksPanels />
        </div>
      </div>
    </div>
  );
}
