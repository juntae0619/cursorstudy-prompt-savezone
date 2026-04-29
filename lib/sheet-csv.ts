import Papa from "papaparse";

import type { PromptRow } from "@/lib/types";

function isHeaderRow(cols: string[]): boolean {
  const a = (cols[0] ?? "").trim().toLowerCase();
  const b = (cols[1] ?? "").trim().toLowerCase();
  if (a === "장" && b === "절") return true;
  if (a.includes("chapter") && b.includes("section")) return true;
  return false;
}

export function rowsFromSheetCsv(text: string): PromptRow[] {
  const parsed = Papa.parse<string[]>(text, {
    header: false,
    skipEmptyLines: "greedy",
  });

  const rowsOut: PromptRow[] = [];
  const data = parsed.data as string[][];

  if (!data.length) return rowsOut;

  let start = 0;
  if (data[0]?.length && isHeaderRow(data[0])) start = 1;

  for (let i = start; i < data.length; i++) {
    const r = data[i];
    if (!r?.length) continue;
    const chapter = String(r[0] ?? "").trim();
    const section = String(r[1] ?? "").trim();
    const page = String(r[2] ?? "").trim();
    const prompt = String(r[3] ?? "").trim();
    if (!chapter && !section && !page && !prompt) continue;
    rowsOut.push({ chapter, section, page, prompt });
  }

  return rowsOut;
}
