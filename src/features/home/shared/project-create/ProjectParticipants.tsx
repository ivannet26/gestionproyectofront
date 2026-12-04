import type { ProjectCreationEditor } from "./useProjectCreation";
import ProjectPermissions from "./ProjectPermissions";
import ProjectMemberPicker from "./ProjectMemberPicker";
export default function ProjectParticipants({
  editor,
}: {
  editor: ProjectCreationEditor;
}) {
  const { draft } = editor;
  return (
    <>
      <div className="grid min-w-0 gap-1 break-words">
        <p className="text-sm font-medium">{draft.name}</p>
        <p className="text-neutral-600 dark:text-neutral-400">
          {
            editor.catalogs.data?.areas.find(
              (area) => area.id === draft.areaIds[0],
            )?.name
          }
        </p>
      </div>
      <ProjectPermissions
        enabled={draft.workerContribute}
        onChange={(workerContribute) => editor.update({ workerContribute })}
        error={editor.fields.worker_contribute}
      />
      <ProjectMemberPicker editor={editor} />
      <p role="status" className="text-xs text-neutral-600 dark:text-neutral-400">
        {draft.mode === "available"
          ? "Sin participantes, aparecerá como aviso en Publicaciones para esta área."
          : "El proyecto se registrará con los participantes seleccionados."}
      </p>
    </>
  );
}
