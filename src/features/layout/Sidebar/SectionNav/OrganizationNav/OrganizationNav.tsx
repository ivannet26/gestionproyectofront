import { Link } from "react-router";
import NavLinks from "../NavLinks/NavLinks";
import NavGroup from "../NavGroup/NavGroup";
import Avatar from "../../../../../shared/components/Avatar/Avatar";
import { areaProjectsPath } from "../../../../../routes";
import { useOrganizationNav } from "./useOrganizationNav";
import type { SubRoute } from "../../../../../routes";

interface OrganizationNavProps {
  items: SubRoute[];
  pathname: string;
}

export default function OrganizationNav({
  items,
  pathname,
}: OrganizationNavProps) {
  const { areas, isLoading } = useOrganizationNav();

  return (
    <>
      <NavLinks items={items} pathname={pathname} />

      <NavGroup title="Áreas">
        {!isLoading && areas.length > 0 && (
          <ul className="flex flex-col gap-0.5">
            {areas.map((area) => {
              const path = areaProjectsPath(area.id);
              const active =
                pathname === path || pathname.startsWith(`${path}/`);
              return (
                <li key={area.id} className="min-w-0">
                  <Link
                    to={path}
                    className={`badge min-w-0 ${active ? "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-100" : ""}`}
                  >
                    <Avatar
                      name={area.name.slice(0, 1)}
                      size="xs"
                      className="rounded-lg lowercase"
                    />
                    <span className="min-w-0 flex-1 truncate">{area.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </NavGroup>
    </>
  );
}
