import { lazy, Suspense } from "react";
import type { ComponentProps } from "react";
import Modal from "../../../../shared/components/Modal/Modal";
import Skeleton from "../../../../shared/components/Skeleton/Skeleton";

const ConfigurationDialog = lazy(
  () => import("./TaskStatusConfigurationDialog"),
);

export function TaskStatusSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-5 p-5">
      <div className="grid gap-2">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
      <div className="grid gap-2">
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="h-9 w-full" />
      </div>
      <div className="grid gap-2">
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="h-9 w-full" />
      </div>
    </div>
  );
}

export default function TaskStatusConfiguration(
  props: ComponentProps<typeof ConfigurationDialog>,
) {
  return (
    <Suspense
      fallback={
        <Modal
          title="Configurar estados"
          onClose={props.onClose}
          statusComposer
        >
          <TaskStatusSkeleton />
        </Modal>
      }
    >
      <ConfigurationDialog {...props} />
    </Suspense>
  );
}
