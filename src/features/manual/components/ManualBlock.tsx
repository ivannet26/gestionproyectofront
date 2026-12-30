import type { ReactNode } from "react";
import type { CalloutTone, ManualBlock as ManualBlockData } from "../types";

const CALLOUT_LABELS: Record<CalloutTone, string> = {
  important: "Importante",
  tip: "Consejo",
  why: "Por qué",
};

const CALLOUT_STYLES: Record<CalloutTone, string> = {
  important:
    "border-amber-500 bg-amber-100/70 dark:border-amber-400 dark:bg-amber-950/40",
  tip: "border-sky-500 bg-sky-100/70 dark:border-sky-400 dark:bg-sky-950/40",
  why: "border-neutral-400 bg-neutral-100 dark:border-neutral-500 dark:bg-neutral-900",
};

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong
          key={index}
          className="font-semibold text-neutral-800 dark:text-neutral-50"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export default function ManualBlock({ block }: { block: ManualBlockData }) {
  switch (block.type) {
    case "paragraph":
      return (
        <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-200">
          {renderInline(block.text)}
        </p>
      );
    case "heading":
      return (
        <h4
          id={block.id}
          className="mt-4 text-sm font-semibold text-neutral-800 dark:text-neutral-100"
        >
          {block.text}
        </h4>
      );
    case "list":
      return (
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-200">
          {block.items.map((item) => (
            <li key={item}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-200">
          {block.items.map((item) => (
            <li key={item}>{renderInline(item)}</li>
          ))}
        </ol>
      );
    case "callout":
      return (
        <aside
          className={`manual-avoid-break rounded-r-lg border-l-2 px-4 py-3 text-xs leading-relaxed text-neutral-700 dark:text-neutral-200 ${CALLOUT_STYLES[block.tone]}`}
        >
          <strong className="font-semibold text-neutral-800 dark:text-neutral-50">
            {CALLOUT_LABELS[block.tone]}.{" "}
          </strong>
          {renderInline(block.text)}
        </aside>
      );
    case "table":
      return (
        <div className="manual-avoid-break overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-300">
                {block.headers.map((header) => (
                  <th key={header} className="px-3 py-2.5 first:pl-0">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr
                  key={row[0]}
                  className="border-b border-neutral-200 last:border-b-0 dark:border-neutral-800"
                >
                  {row.map((cell, cellIndex) => (
                    <td
                      key={`${row[0]}-${cellIndex}`}
                      className={`px-3 py-2.5 align-top first:pl-0 ${
                        cellIndex === 0
                          ? "font-semibold text-neutral-800 dark:text-neutral-100"
                          : "text-neutral-700 dark:text-neutral-200"
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "definitionList":
      return (
        <dl className="divide-y divide-neutral-200 border-t border-b border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
          {block.items.map((item) => (
            <div
              key={item.term}
              className="manual-avoid-break grid gap-1 py-2.5 text-xs sm:grid-cols-3 sm:gap-6"
            >
              <dt className="font-semibold text-neutral-800 dark:text-neutral-100">
                {item.term}
              </dt>
              <dd className="text-neutral-700 sm:col-span-2 dark:text-neutral-200">
                {item.definition}
              </dd>
            </div>
          ))}
        </dl>
      );
    case "image":
      return (
        <figure className="manual-avoid-break overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800">
          <img
            src={block.src}
            alt={block.alt}
            loading="lazy"
            className="block w-full"
          />
          {block.caption ? (
            <figcaption className="border-t border-neutral-200 px-4 py-2 text-xs text-neutral-600 dark:border-neutral-800 dark:text-neutral-300">
              {block.caption}
            </figcaption>
          ) : null}
        </figure>
      );
    case "imagePlaceholder": {
      return (
        <figure className="manual-avoid-break rounded-lg border border-dashed border-neutral-300 px-4 py-3 text-xs text-neutral-600 dark:border-neutral-700 dark:text-neutral-300">
          <figcaption className="leading-relaxed">
            [Captura: {block.description}]
          </figcaption>
        </figure>
      );
    }
  }
}
