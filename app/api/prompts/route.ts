import { NextResponse } from "next/server";

import { rowsFromSheetCsv } from "@/lib/sheet-csv";

export const revalidate = 120;

const DEFAULT_SPREADSHEET_ID =
  "1M656kFgrf2OvlLy37cgXYobCmvYcjIpykeoBFQUmYEo";

function buildExportUrl(id: string, gid: string): string {
  return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`;
}

export async function GET() {
  const id = process.env.SPREADSHEET_ID?.trim() || DEFAULT_SPREADSHEET_ID;
  const gid = (process.env.SHEET_GID ?? "0").trim() || "0";
  const url = buildExportUrl(id, gid);

  try {
    const res = await fetch(url, {
      next: { revalidate: 120 },
      headers: { Accept: "text/csv;charset=utf-8" },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `시트를 불러오지 못했습니다. (${res.status})` },
        { status: 502 },
      );
    }

    const text = await res.text();
    const head = text.slice(0, 200).trimStart();

    if (head.startsWith("<") || head.includes("<!DOCTYPE")) {
      return NextResponse.json(
        {
          error:
            "시트 응답이 올바르지 않습니다. 스프레드시트를 링크가 있는 사용자 모두 보기로 공개했는지 확인해 주세요.",
        },
        { status: 502 },
      );
    }

    const rows = rowsFromSheetCsv(text);
    return NextResponse.json({ rows });
  } catch (e) {
    console.error("prompts fetch error", e);
    return NextResponse.json(
      { error: "네트워크 오류로 시트를 불러오지 못했습니다." },
      { status: 500 },
    );
  }
}
