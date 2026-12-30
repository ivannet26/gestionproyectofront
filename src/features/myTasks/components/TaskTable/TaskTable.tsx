import Table from "../../../../shared/components/Table/Table";
import type { MyTaskRow } from "../../types";
import TaskPanel from "../TaskPanel/TaskPanel";
import { buildTaskColumns } from "./taskColumns";

interface TaskTableProps {
  title: string;
  to: string;
  tasks: MyTaskRow[];
  loading: boolean;
  onOpen: (task: MyTaskRow) => void;
}

export default function TaskTable({
  title,
  to,
  tasks,
  loading,
  onOpen,
}: TaskTableProps) {
  return (
    <TaskPanel title={title} to={to} loading={loading}>
      <Table
        variant="minimal"
        columns={buildTaskColumns(onOpen)}
        data={tasks}
        keyExtractor={(task) => task.id}
        isLoading={loading}
        emptyMessage="Sin tareas"
      />
    </TaskPanel>
  );
}
