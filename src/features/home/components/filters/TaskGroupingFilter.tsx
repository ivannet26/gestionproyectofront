import Select from "../../../../shared/components/Select/Select";
import StackIcon from "../../../../shared/icons/StackIcon";
import { usePopup } from "../../shared/task-popups/usePopup";
import type { TaskGroupingMode, TaskGroupingPreferences } from "../../types";

const options: { value: TaskGroupingMode; label: string }[] = [
  { value: "state", label: "Estado" },
  { value: "assignees", label: "Persona asignada" },
  { value: "priority", label: "Prioridad" },
  { value: "labels", label: "Etiquetas" },
  { value: "due_date", label: "Fecha límite" },
];

export default function TaskGroupingFilter({
  preferences,
  onChange,
}: {
  preferences: TaskGroupingPreferences;
  onChange: (next: TaskGroupingPreferences) => void;
}) {
  const { open, setOpen, trigger, panel } = usePopup();
  const selected =
    options.find((option) => option.value === preferences.mode) ?? options[0];

  return (
    <div>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-(--accent-btn)/35 
        bg-(--accent-btn)/20 px-2 py-1 text-xs font-medium text-(--accent-btn) hover:bg-(--accent-btn)/30"
      >
        <StackIcon className="size-4" />
        <span>{selected.label}</span>
      </button>
      {open && (
        <div
          ref={panel}
          className="popup shadow-main fixed z-50 flex flex-row w-fit gap-2 p-4"
        >
          <label className="flex flex-col gap-1 text-xs text-neutral-400 dark:text-neutral-500">
            <span className="ml-1">Agrupar por</span>
            <Select
              className="w-44!"
              value={preferences.mode}
              size={"base"}
              onChange={(e) =>
                onChange({
                  ...preferences,
                  mode: e.target.value as TaskGroupingMode,
                })
              }
            >
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-neutral-400 dark:text-neutral-500">
            <span className="ml-1">Orden</span>
            <Select
              value={preferences.order}
              size={"base"}
              onChange={(e) =>
                onChange({
                  ...preferences,
                  order: e.target.value as TaskGroupingPreferences["order"],
                })
              }
            >
              <option value="asc">Ascendente</option>
              <option value="desc">Descendente</option>
            </Select>
          </label>
        </div>
      )}
    </div>
  );
}
