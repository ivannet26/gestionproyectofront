import { useEffect, useState } from "react";
import type { RefObject } from "react";
import type { ManualChapter } from "./types";

function scrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined") return "auto";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

export function useManualToc(
  chapters: ManualChapter[],
  scrollRootRef: RefObject<HTMLDivElement | null>,
) {
  const firstId = chapters[0]?.id ?? "";
  const [activeId, setActiveId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash) return hash;
    }
    return firstId;
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (hash) {
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      }
    }
  }, []);

  useEffect(() => {
    const root = scrollRootRef.current;
    if (!root) return;

    const ids = chapters.flatMap((c) => [
      c.id,
      ...c.sections.map((s) => s.id),
    ]);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        root,
        rootMargin: "-10% 0px -70% 0px",
        threshold: 0,
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters, scrollRootRef]);

  function navigateTo(id: string) {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      window.history.replaceState(null, "", `#${id}`);
      setActiveId(id);
    }
    setMobileOpen(false);
  }

  return {
    activeId,
    mobileOpen,
    toggleMobile: () => setMobileOpen((prev) => !prev),
    navigateTo,
  };
}
