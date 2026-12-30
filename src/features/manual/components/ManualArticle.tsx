import type { ManualChapter } from "../types";
import ManualBlock from "./ManualBlock";

interface ManualArticleProps {
  chapters: ManualChapter[];
}

export default function ManualArticle({ chapters }: ManualArticleProps) {
  return (
    <article className="max-w-3xl space-y-14 pb-16">
      {chapters.map((chapter) => (
        <section
          key={chapter.id}
          id={chapter.id}
          className="manual-chapter scroll-mt-8 space-y-7 border-b border-neutral-200 pb-12 last:border-b-0 dark:border-neutral-800"
        >
          <header className="space-y-1.5">
            <h2 className="text-xl font-semibold tracking-tight text-neutral-800 dark:text-neutral-50">
              {chapter.title}
              {chapter.adminOnly ? (
                <span className="ml-2 text-xs font-normal text-neutral-500 dark:text-neutral-400">
                  · Administrador
                </span>
              ) : null}
            </h2>
            <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              {chapter.purpose}
            </p>
          </header>

          {chapter.sections.map((section) => (
            <div
              key={section.id}
              id={section.id}
              className="scroll-mt-8 space-y-3"
            >
              <h3 className="text-base font-semibold text-neutral-800 dark:text-neutral-100">
                {section.title}
                {section.adminOnly && !chapter.adminOnly ? (
                  <span className="ml-2 text-xs font-normal text-neutral-500 dark:text-neutral-400">
                    · Administrador
                  </span>
                ) : null}
              </h3>
              {section.blocks.map((block, index) => (
                <ManualBlock key={`${section.id}-${index}`} block={block} />
              ))}
            </div>
          ))}
        </section>
      ))}
    </article>
  );
}
