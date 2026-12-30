import ChevronIcon from "../../../shared/icons/nav/ChevronIcon";
import type { ManualChapter } from "../types";

interface ManualTocProps {
  chapters: ManualChapter[];
  activeId: string;
  mobileOpen: boolean;
  onToggleMobile: () => void;
  onSelect: (id: string) => void;
}

export default function ManualToc({
  chapters,
  activeId,
  mobileOpen,
  onToggleMobile,
  onSelect,
}: ManualTocProps) {
  return (
    <aside className="manual-no-print w-full shrink-0 lg:w-60">
      <button
        type="button"
        onClick={onToggleMobile}
        aria-expanded={mobileOpen}
        className="flex w-full items-center justify-between border-b border-neutral-200 pb-3 text-sm font-semibold text-neutral-800 lg:hidden dark:border-neutral-800 dark:text-neutral-100"
      >
        <span>En esta página</span>
        <ChevronIcon
          className={`size-4 text-neutral-500 ${mobileOpen ? "rotate-180" : ""}`}
        />
      </button>

      <nav
        aria-label="Índice del manual"
        className={`${
          mobileOpen ? "block pt-4" : "hidden"
        } lg:sticky lg:top-8 lg:block lg:pt-0`}
      >
        <p className="mb-4 hidden text-xs font-semibold tracking-wide text-neutral-500 lg:block dark:text-neutral-400">
          En esta página
        </p>
        <ul className="space-y-4">
          {chapters.map((chapter) => {
            const chapterActive = activeId === chapter.id;
            return (
              <li key={chapter.id}>
                <a
                  href={`#${chapter.id}`}
                  aria-current={chapterActive ? "location" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelect(chapter.id);
                  }}
                  className={`block text-sm font-semibold leading-snug ${
                    chapterActive
                      ? "text-neutral-800 dark:text-neutral-50"
                      : "text-neutral-700 hover:text-neutral-800 dark:text-neutral-200 dark:hover:text-neutral-50"
                  }`}
                >
                  {chapter.title}
                </a>
                {chapter.sections.length > 0 && (
                  <ul className="mt-1.5 space-y-1 border-l border-neutral-200 dark:border-neutral-800">
                    {chapter.sections.map((section) => {
                      const active = activeId === section.id;
                      return (
                        <li key={section.id}>
                          <a
                            href={`#${section.id}`}
                            aria-current={active ? "location" : undefined}
                            onClick={(e) => {
                              e.preventDefault();
                              onSelect(section.id);
                            }}
                            className={`-ml-px block border-l py-0.5 pl-3 text-xs leading-5 ${
                              active
                                ? "border-neutral-800 font-medium text-neutral-800 dark:border-neutral-100 dark:text-neutral-50"
                                : "border-transparent text-neutral-500 hover:border-neutral-400 hover:text-neutral-700 dark:text-neutral-400 dark:hover:border-neutral-600 dark:hover:text-neutral-200"
                            }`}
                          >
                            {section.title}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
