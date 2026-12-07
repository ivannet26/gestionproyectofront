import { Link } from "react-router";
import type { SubRoute } from "../../../../../routes";

interface NavLinksProps {
  items: SubRoute[];
  pathname: string;
}

export default function NavLinks({ items, pathname }: NavLinksProps) {
  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0">
      {items.map((item) => {
        const Icon = item.Icon;
        const isDynamicRoute = item.path.includes(":");
        const active =
          pathname === item.path ||
          (isDynamicRoute && pathname.startsWith(item.path.replace(/:.*/, "")));

        return (
          <li key={item.path}>
            <Link
              to={item.path}
              className={`badge ${active ? "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-100" : ""}`}
            >
              <Icon className="size-4 shrink-0" fill={false} />
              <span className="min-w-0 flex-1 truncate">{item.title}</span>
            </Link>
            {item.children && item.children.length > 0 && (
              <ul className="ml-4 mt-1 flex list-none flex-col gap-0.5 border-l border-neutral-200 pl-2 dark:border-neutral-800">
                {item.children.map((child) => {
                  const ChildIcon = child.Icon;
                  const childActive = pathname === child.path;
                  return (
                    <li key={child.path}>
                      <Link
                        to={child.path}
                        className={`badge ${childActive ? "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-100" : ""}`}
                      >
                        <ChildIcon className="size-4 shrink-0" fill={false} />
                        <span className="min-w-0 flex-1 truncate">
                          {child.title}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
