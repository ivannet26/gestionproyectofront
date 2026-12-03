import GanttRangeHint from "./GanttRangeHint";
import { scheduleLabel } from "../../utils/taskSchedule";
import { ganttRangeLabel } from "./ganttRangeLabel";
import type { useGanttScheduling } from "./useGanttScheduling";
export default function GanttSchedulingPreview({
  preview, width,
}: {
  width: number;
  preview: ReturnType<typeof useGanttScheduling>;
}) {
  if (!preview) return null;
  const dragging = preview.width !== undefined;
  return (
    <div
      className="contents" data-gantt-programming={preview.id} data-dragging={dragging || undefined}>
      <div className="gm-gantt-program-preview" data-dragging={dragging || undefined} aria-hidden="true" style={{
        left: preview.x,
        top: preview.y - (dragging ? 12 : 4),
        width: preview.width,
      }} />
      <GanttRangeHint x={preview.x} y={preview.y - (dragging ? 17 : 10)} width={width}>
        {dragging && preview.proposal
          ? preview.proposal.schedule
            ? scheduleLabel({ schedule: preview.proposal.schedule })
            : ganttRangeLabel(
                preview.proposal.start_date,
                preview.proposal.due_date,
              )
          : "Arrastra para programar un intervalo"}
      </GanttRangeHint>
    </div>
  );
}
