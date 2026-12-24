import QuickTaskDialog from "./QuickTaskDialog";
import TaskUndoNotices from "./TaskUndoNotices";
import { useQuickTasks } from "./useQuickTasks";

export default function QuickTasks({ userId }: { userId: number }) {
  const {
    marked,
    favorite,
    notices,
    target,
    setTarget,
    changed,
    offerUndo,
    dismiss,
    undo,
  } = useQuickTasks(userId);

  return (
    <>
      {target && (
        <QuickTaskDialog
          key={target.projectId + ":" + target.taskId}
          target={target}
          favorite={marked}
          onClose={() => setTarget(null)}
          onChanged={changed}
          onFavorite={(name) =>
            favorite(
              { project_id: target.projectId, task_id: target.taskId, name },
              !marked,
            )
          }
          onUndo={offerUndo}
        />
      )}
      {notices.length > 0 && (
        <TaskUndoNotices notices={notices} undo={undo} dismiss={dismiss} />
      )}
    </>
  );
}
