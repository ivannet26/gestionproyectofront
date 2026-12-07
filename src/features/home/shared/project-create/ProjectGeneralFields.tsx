import ProjectTextFields from "./ProjectTextFields";
import ProjectEndDateSelector from "../task-fields/ProjectEndDateSelector";
import ProjectAreaSelector from "./ProjectAreaSelector";
import type { ProjectCreationEditor } from "./useProjectCreation";
export default function ProjectGeneralFields({ editor }: { editor: ProjectCreationEditor }) {
  const { draft, catalogs, fields, update } = editor;
  return (
    <>
      <ProjectTextFields editor={editor} />
      <div
        className="flex flex-wrap items-start gap-2"
        aria-label="Características del proyecto"
      >
        <ProjectAreaSelector
          options={catalogs.data?.areas ?? []}
          selected={draft.areaIds}
          error={fields.area_ids}
          onChange={(areaIds) => update({ areaIds })}
        />
        <ProjectEndDateSelector
          fitViewport
          value={draft.endDate}
          min={catalogs.data?.creation_date}
          error={fields.end_date}
          onChange={(endDate) => update({ endDate })}
        />
      </div>
    </>
  );
}
