export type CalloutTone = "important" | "tip" | "why";

export interface TableBlock {
  type: "table";
  headers: string[];
  rows: string[][];
}

export interface DefinitionItem {
  term: string;
  definition: string;
}

export type ManualBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; id: string; text: string }
  | { type: "list"; items: string[] }
  | { type: "steps"; items: string[] }
  | { type: "callout"; tone: CalloutTone; text: string }
  | TableBlock
  | { type: "definitionList"; items: DefinitionItem[] }
  | { type: "image"; src: string; alt: string; caption?: string }
  | { type: "imagePlaceholder"; kind: "capture" | "diagram"; description: string };

export interface ManualSection {
  id: string;
  title: string;
  adminOnly?: boolean;
  blocks: ManualBlock[];
}

export interface ManualChapter {
  id: string;
  number: string;
  title: string;
  purpose: string;
  adminOnly?: boolean;
  sections: ManualSection[];
}
