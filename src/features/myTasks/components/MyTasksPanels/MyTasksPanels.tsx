import TaskQuickDetail from "../../../home/shared/task-detail/TaskQuickDetail";
import { useMyTasksPanels } from "../../hooks/useMyTasksPanels";
import TaskList from "../TaskList/TaskList";
import TaskTable from "../TaskTable/TaskTable";

export default function MyTasksPanels() {
  const {
    priorities,
    assigned,
    recent,
    todayOverdue,
    selectedTask,
    openTask,
    closeTask,
  } = useMyTasksPanels();

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <TaskList
        title="Prioridades"
        to="/mis-tareas/prioridades"
        tasks={priorities.tasks}
        loading={priorities.loading}
        date="dueDate"
        showPriority
        onOpen={openTask}
      />
      <TaskTable
        title="Asignados para mí"
        to="/mis-tareas/asignados-para-mi"
        tasks={assigned.tasks}
        loading={assigned.loading}
        onOpen={openTask}
      />
      <TaskList
        title="Recientes"
        to="/mis-tareas/recientes"
        tasks={recent.tasks}
        loading={recent.loading}
        date="updatedAt"
        onOpen={openTask}
      />
      <TaskTable
        title="Hoy con retraso"
        to="/mis-tareas/hoy-con-retraso"
        tasks={todayOverdue.tasks}
        loading={todayOverdue.loading}
        onOpen={openTask}
      />
      {selectedTask && (
        <TaskQuickDetail
          projectId={selectedTask.projectId}
          taskId={selectedTask.taskId}
          onClose={closeTask}
        />
      )}
    </div>
  );
}
