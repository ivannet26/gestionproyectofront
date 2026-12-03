import FavoritesBar from "./FavoritesBar";
import QuickTaskDialog from "./QuickTaskDialog";
import TaskUndoNotices from "./TaskUndoNotices";

import { useQuickTasks } from "./useQuickTasks";
export default function QuickTasks({
  userId,
  admin,
}: {
  userId: number;
  admin: boolean;
}) {
  const {
    items,
    marked,
    favorite,
    report,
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
      <FavoritesBar
        items={items}
        remove={(item) => {
          void favorite(item, false).catch(report);
        }}
      />
      {target && (
        <QuickTaskDialog
          key={target.projectId + ":" + target.taskId}
          target={target}
          admin={admin}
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
