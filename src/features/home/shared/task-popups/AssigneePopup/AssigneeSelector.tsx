import { useState } from "react";
import type { Project } from "../../../types";
import Input from "../../../../../shared/components/Input/Input";
import UserIcon from "../../../../../shared/icons/user/UserIcon";
import Avatar from "../../../../../shared/components/Avatar/Avatar";

export default function AssigneeSelector({
  project,
  value,
  onChange,
}: {
  project: Pick<Project, "participants">;
  value: number[];
  onChange: (value: number[]) => void;
}) {
  const [query, setQuery] = useState("");
  const allowed = new Set(
    project.participants.map((person) => Number(person.id)),
  );
  const selected = new Set(value.map(Number).filter((id) => allowed.has(id)));
  const term = query.trim().toLocaleLowerCase("es");
  const people = term
    ? project.participants.filter((person) =>
        person.name.toLocaleLowerCase("es").includes(term),
      )
    : project.participants;
  const none = selected.size === 0;

  function toggle(id: number) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(Array.from(next));
  }

  return (
    <div className="popup shadow-main w-60 flex flex-col gap-2">
      <Input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Buscar persona"
      />
      <div className="flex max-h-56 flex-col gap-0.5 overflow-y-auto">
        <button
          type="button"
          onClick={() => onChange([])}
          className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800 ${none ? "bg-neutral-100 dark:bg-neutral-800" : ""}`}
        >
          <span className="flex size-5 shrink-0 items-center justify-center text-neutral-400 dark:text-neutral-500">
            <UserIcon className="size-3.5" />
          </span>
          <span className="min-w-0 flex-1 truncate">Sin responsable</span>
        </button>
        {people.map((person) => {
          const id = Number(person.id);
          const isSelected = selected.has(id);
          return (
            <button
              key={person.id}
              type="button"
              onClick={() => toggle(id)}
              className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800 ${isSelected ? "bg-neutral-100 dark:bg-neutral-800" : ""}`}
            >
              <Avatar name={person.name} size="xs" />
              <span className="min-w-0 flex-1 truncate capitalize">
                {person.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
