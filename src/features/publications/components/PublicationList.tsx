import type { Publication } from "../../../core/interfaces/publication.interface";
import Avatar from "../../../shared/components/Avatar/Avatar";
import Button from "../../../shared/components/Button/Button";
import CalendarIcon from "../../../shared/icons/CalendarIcon";
import UserIcon from "../../../shared/icons/user/UserIcon";
import EmptyState from "../../../shared/states/EmptyState/EmptyState";
import ProjectsIcon from "../../../shared/icons/ProjectsIcon";
import { formatPublicationDate } from "../utils/publication";

interface PublicationListProps {
  publications: Publication[];
  onOpen: (publication: Publication) => void;
  onApply: (publication: Publication) => void;
}

export default function PublicationList({
  publications,
  onOpen,
  onApply,
}: PublicationListProps) {
  if (publications.length === 0) {
    return (
      <EmptyState
        icon={ProjectsIcon}
        title="No hay publicaciones disponibles"
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {publications.map((publication) => (
        <article
          key={publication.id}
          className="flex h-70 flex-col rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900"
        >
          <button
            type="button"
            onClick={() => onOpen(publication)}
            className="flex flex-1 flex-col text-left"
          >
            <Avatar name={publication.project.name} size="lg" />
            <p className="mt-2.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
              {publication.project.name}
            </p>
            <h3 className="mt-1 line-clamp-2 text-sm text-neutral-800 dark:text-neutral-100">
              {publication.title}
            </h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {publication.requirements.map((requirement) => (
                <span
                  key={requirement.specialty_id}
                  className="rounded-lg bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                >
                  {requirement.specialty_name}
                </span>
              ))}
            </div>
          </button>
          <div className="mt-auto flex items-center justify-between gap-2 pt-3">
            <div className="flex items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="inline-flex items-center gap-1">
                <UserIcon className="size-3.5" />
                {publication.available_vacancies} vac.
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarIcon className="size-3.5" />
                {formatPublicationDate(publication.closing_date)}
              </span>
            </div>
            <Button
              variant="primary"
              size="sm"
              type="button"
              disabled={!publication.can_apply}
              onClick={() => onApply(publication)}
            >
              {publication.applied ? "Aplicada" : "Aplicar"}
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}
