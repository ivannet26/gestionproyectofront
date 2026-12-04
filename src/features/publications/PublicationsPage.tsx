import { Link } from "react-router";
import { isProjectNotice } from "../../core/services/projectService";
import { useProjects } from "../home/hooks/useProjects";
import Button from "../../shared/components/Button/Button";
import PlusIcon from "../../shared/icons/actions/PlusIcon";
import EmptyFilters from "../../shared/states/EmptyFilters/EmptyFilters";
import EmptyState from "../../shared/states/EmptyState/EmptyState";
import SectionHeader from "../layout/SectionHeader/SectionHeader";
import PublicationDetail from "./components/PublicationDetail";
import PublicationForm from "./components/PublicationForm";
import PublicationList from "./components/PublicationList";
import PublicationSkeleton from "./components/PublicationSkeleton";
import PublicationsFilters from "./components/PublicationsFilters";
import { useAuth } from "../../hooks/useAuth";
import { usePublicationsPage } from "./hooks/usePublicationsPage";

export default function PublicationsPage({
  canManage: propCanManage,
}: {
  canManage?: boolean;
}) {
  const { isAdmin } = useAuth();
  const canManage = propCanManage ?? isAdmin;
  const page = usePublicationsPage(canManage);
  const hasFilters = Boolean(
    page.filters.search ||
    page.filters.project_id ||
    page.filters.state !== "ABIERTA",
  );
  const { projects, isLoading: loadingProjects } = useProjects();
  const search = (page.filters.search ?? "").toLocaleLowerCase("es");
  const notices = projects.filter((project) =>
    isProjectNotice(project) &&
    (!page.filters.state || page.filters.state === "ABIERTA") &&
    (!page.filters.project_id || project.id === page.filters.project_id) &&
    [project.name, project.description, ...project.areas.map((area) => area.name)]
      .some((value) => value?.toLocaleLowerCase("es").includes(search)),
  );
  const selected = page.selected;

  return (
    <main
      id="main-content"
      className="min-h-full text-neutral-700 dark:text-neutral-100"
    >
      <SectionHeader
        title="Publicaciones"
        action={
          <Button
            type="button"
            disabled={!canManage || !page.catalogs}
            title={
              !canManage
                ? "Solo los administradores pueden crear publicaciones"
                : undefined
            }
            onClick={() => page.setForm({})}
          >
            <PlusIcon className="size-4" />
            Nueva publicación
          </Button>
        }
      />
      <PublicationsFilters
        filters={{ ...page.filters, search: page.search }}
        projects={page.catalogs?.projects ?? []}
        count={page.data.length + notices.length}
        onSearch={page.setSearch}
        onChange={page.setFilters}
      />
      {notices.length > 0 && (
        <section aria-labelledby="project-notices" className="mb-5">
          <h2 id="project-notices" className="mb-2 text-sm font-semibold">Avisos de proyectos</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {notices.map((project) => (
              <li key={project.id} className="min-w-0 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
                <p className="text-xs text-neutral-600 dark:text-neutral-400">
                  {project.areas.map((area) => area.name).join(", ")}
                </p>
                <h3 className="mt-1 break-words font-medium">
                  {canManage ? <Link className="hover:underline" to={`/proyectos/${project.id}`}>{project.name}</Link> : project.name}
                </h3>
                {project.description && <p className="mt-1 whitespace-pre-line break-words text-sm">{project.description}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-label="Publicaciones" aria-busy={page.loading}>
        {page.loading || loadingProjects ? (
          <PublicationSkeleton />
        ) : page.error && page.data.length === 0 ? (
          <EmptyState
            iconName="projects"
            message="No se pudieron cargar las publicaciones."
          />
        ) : page.data.length === 0 ? (
          notices.length ? null : hasFilters ? (
            <EmptyFilters />
          ) : (
            <EmptyState
              iconName="projects"
              message="No hay publicaciones abiertas."
            />
          )
        ) : (
          <PublicationList
            publications={page.data}
            onOpen={(item) => page.setDetailId(item.id)}
            onApply={(item) => void page.applyTo(item.id)}
          />
        )}
      </section>
      {selected && (
        <PublicationDetail
          key={selected.id}
          publication={selected}
          applied={selected.applied}
          canManage={canManage}
          onClose={() => page.setDetailId(null)}
          onEdit={() => page.setForm({ publication: selected })}
          onApply={() => page.applyTo(selected.id)}
        />
      )}
      {page.form && page.catalogs && (
        <PublicationForm
          key={page.form.publication?.id ?? "new"}
          publication={page.form.publication}
          catalogs={page.catalogs}
          onClose={() => page.setForm(null)}
          onSubmit={page.save}
        />
      )}
    </main>
  );
}
