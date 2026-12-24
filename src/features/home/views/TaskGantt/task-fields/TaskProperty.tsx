import type { ButtonHTMLAttributes, ComponentType, ReactNode } from "react";
import type { IconProps } from "../../../../../shared/icons/types";
import { useTaskProperty } from "./useTaskProperty";

interface Props {
  id: string;
  label: string;
  value: string;
  icon?: ComponentType<IconProps> | ReactNode;
  error?: string;
  disabled?: boolean;
  cell?: boolean;
  compact?: boolean;
  selected?: boolean;
  appearance?: string;
  fitViewport?: boolean;
  bare?: boolean;
  triggerClassName?: string;
  triggerProps?: Pick<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "draggable" | "onDragStart" | "onDragEnd"
  >;
  triggers?: { label: string; content: ReactNode }[];
  content?: ReactNode;
  children: (close: () => void) => ReactNode;
}
export default function TaskProperty(props: Props) {
  const {
    id,
    label,
    value,
    icon,
    error,
    disabled,
    cell,
    compact,
    selected,
    triggers,
    content,
    children,
    triggerClassName,
    triggerProps,
    appearance,
    fitViewport,
    bare,
  } = props;
  const {
      panel: panelRef,
      trigger,
      open,
      setOpen,
      close,
      panelId,
    } = useTaskProperty(id, fitViewport),
    Icon = typeof icon === "function" ? icon : null;
  const items = triggers ?? [
    {
      label: `${label}: ${value}`,
      content: content ?? (
        <>
          {Icon ? <Icon className="size-4 shrink-0" /> : icon}
          <span className="truncate">{value}</span>
        </>
      ),
    },
  ];
  return (
    <div
      className={
        cell
          ? "min-w-0 w-full"
          : "inline-flex min-w-0 max-w-full shrink-0 flex-col"
      }
      data-property-appearance={appearance}
    >
      <div
        className={triggers ? "flex flex-wrap items-center gap-1" : "contents"}
      >
        {items.map((item, index) => (
          <button
            key={item.label}
            id={index === 0 ? id : `${id}-${index}`}
            ref={index === 0 ? trigger : undefined}
            type="button"
            {...triggerProps}
            className={
              triggerClassName ??
              (compact
                ? "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 p-1 text-xs text-neutral-500 hover:border-neutral-300 disabled:cursor-default dark:border-neutral-700 dark:text-neutral-400 dark:hover:border-neutral-600"
                : `inline-flex min-w-0 cursor-pointer items-center gap-1.5 rounded-lg border border-transparent px-2 py-1.5 text-xs text-neutral-700 hover:border-neutral-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-700 disabled:cursor-default dark:text-neutral-200 dark:hover:border-neutral-600 dark:focus-visible:outline-neutral-300 ${cell ? "w-full" : "max-w-full"}`)
            }
            disabled={disabled}
            aria-label={item.label}
            aria-expanded={open}
            aria-controls={panelId}
            aria-pressed={compact ? selected : undefined}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            onClick={(event) => {
              trigger.current = event.currentTarget;
              if (open) close();
              else panelRef.current?.showPopover();
            }}
          >
            {item.content}
          </button>
        ))}
      </div>
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="m-0 max-w-64 text-xs text-red-700 dark:text-red-300"
        >
          {error}
        </p>
      )}
      <div
        ref={panelRef}
        id={panelId}
        popover="auto"
        role="dialog"
        aria-label={label}
        data-return-focus={id}
        className={
          bare
            ? "fixed inset-auto m-0 bg-transparent p-0 backdrop:bg-transparent"
            : "shadow-main fixed inset-auto m-0 backdrop:bg-transparent"
        }
        onToggle={(event) => setOpen(event.newState === "open")}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            close();
          }
        }}
      >
        {open && children(close)}
      </div>
    </div>
  );
}
