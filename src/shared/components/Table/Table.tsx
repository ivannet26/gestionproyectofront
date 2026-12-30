import type { ComponentType, ReactNode } from "react";
import Skeleton from "../Skeleton/Skeleton";
import type { IconProps } from "../../icons/types";

export interface TableColumn<T> {
  key: string;
  header: ReactNode;
  icon?: ComponentType<IconProps>;
  headerClassName?: string;
  cellClassName?: string;
  render: (item: T) => ReactNode;
}

type TableVariant = "default" | "minimal";

interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  keyExtractor: (item: T) => string | number;
  isLoading?: boolean;
  skeletonRows?: number;
  emptyMessage?: string;
  variant?: TableVariant;
}

const VARIANTS = {
  default: {
    wrapper:
      "overflow-hidden rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900",
    table:
      "w-full border-collapse text-left text-xs text-neutral-600 dark:text-neutral-400",
    head: "border-b border-neutral-200 text-neutral-700 dark:border-neutral-800 dark:text-neutral-300",
    row: "border-b border-neutral-200 last:border-b-0 hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-800",
  },
  minimal: {
    wrapper: "overflow-hidden",
    table: "w-full table-fixed border-collapse text-left text-xs",
    head: "border-b border-neutral-150 text-neutral-500 dark:border-neutral-800 dark:text-neutral-400",
    row: "border-b border-neutral-100 last:border-b-0 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-800/40",
  },
};

export default function Table<T>({
  columns,
  data,
  keyExtractor,
  isLoading = false,
  skeletonRows = 6,
  emptyMessage = "No hay registros disponibles.",
  variant = "default",
}: TableProps<T>) {
  const styles = VARIANTS[variant];

  return (
    <section className={styles.wrapper}>
      <div className="w-full overflow-x-auto scrollbar-hidden">
        <table className={styles.table} aria-busy={isLoading || undefined}>
          <thead className={styles.head}>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-3 py-2 ${col.headerClassName ?? ""}`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {col.icon && <col.icon className="size-4" fill={false} />}
                    {col.header}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading && variant === "minimal" && (
              <tr>
                <td colSpan={columns.length} className="py-6">
                  <Skeleton className="mx-auto h-3 w-32" />
                </td>
              </tr>
            )}
            {isLoading &&
              variant === "default" &&
              Array.from({ length: skeletonRows }, (_, row) => (
                <tr key={row} className={styles.row}>
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-3 py-2 ${col.cellClassName ?? ""}`}
                    >
                      <Skeleton className="h-3 w-4/5" />
                    </td>
                  ))}
                </tr>
              ))}
            {!isLoading &&
              data.map((item) => (
                <tr key={keyExtractor(item)} className={styles.row}>
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-3 py-2 ${col.cellClassName ?? ""}`}
                    >
                      {col.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {!isLoading && data.length === 0 && (
        <p className="m-0 px-3 py-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
          {emptyMessage}
        </p>
      )}
    </section>
  );
}
