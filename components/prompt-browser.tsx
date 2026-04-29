"use client";

import * as React from "react";
import { toast } from "sonner";

import type { PromptRow, PromptsApiErr, PromptsApiOk } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ThemeToggle } from "@/components/theme-toggle";

const PAGE_SIZE = 15;

const pillPrimary =
  "rounded-full px-[22px] py-2.5 text-sm font-semibold shadow-md dark:shadow-lg active:scale-[0.98] min-h-11 transition-transform duration-200";

function useDebouncedValue<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

async function fetchPrompts(): Promise<PromptRow[]> {
  const res = await fetch("/api/prompts", { cache: "no-store" });
  const json: unknown = await res.json();
  if (!res.ok) {
    const err = json as PromptsApiErr;
    throw new Error(err.error ?? "데이터를 불러오지 못했습니다.");
  }
  const ok = json as PromptsApiOk;
  return ok.rows ?? [];
}

function rowMatches(row: PromptRow, q: string): boolean {
  const n = q.trim().toLowerCase();
  if (!n) return true;
  const hay = [row.chapter, row.section, row.page, row.prompt]
    .join(" ")
    .toLowerCase();
  return hay.includes(n);
}

function copyText(label: string, text: string) {
  void navigator.clipboard.writeText(text).then(
    () => toast.success(label),
    () => toast.error("복사에 실패했습니다. 브라우저 권한을 확인해 주세요."),
  );
}

export function PromptBrowser() {
  const [query, setQuery] = React.useState("");
  const debounced = useDebouncedValue(query, 200);
  const [rows, setRows] = React.useState<PromptRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [page, setPage] = React.useState(1);
  const [promptModalOpen, setPromptModalOpen] = React.useState(false);
  const [promptModalRow, setPromptModalRow] = React.useState<PromptRow | null>(
    null,
  );

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchPrompts();
        if (!cancelled) setRows(data);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "알 수 없는 오류");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = React.useMemo(
    () => rows.filter((r) => rowMatches(r, debounced)),
    [rows, debounced],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  React.useEffect(() => {
    setPage(1);
  }, [debounced]);

  React.useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pageSlice = React.useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const rangeStart =
    filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, filtered.length);

  function openPromptModal(row: PromptRow) {
    setPromptModalRow(row);
    setPromptModalOpen(true);
  }

  function onPromptModalOpenChange(open: boolean) {
    setPromptModalOpen(open);
    if (!open) setPromptModalRow(null);
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-8 px-6 py-10 md:px-10 lg:py-14">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-bold tracking-tight text-muted-foreground">
            바로바로 제미나이
          </p>
          <h1 className="text-3xl font-bold text-foreground md:text-4xl">
            프롬프트 검색·복사
          </h1>
          <p className="max-w-2xl text-base font-semibold leading-relaxed text-muted-foreground">
            장·절·쪽수·프롬프트로 검색하고, 버튼 한 번에 클립보드로 복사할 수
            있습니다.
          </p>
        </div>
        <div className="shrink-0 self-start sm:pt-1">
          <ThemeToggle />
        </div>
      </header>

      <Card className="border-0 bg-card shadow-[0_12px_28px_rgba(0,0,0,0.12),0_2px_4px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.45),0_2px_4px_rgba(0,0,0,0.3)]">
        <CardHeader className="gap-2 pb-2">
          <CardTitle className="text-xl font-bold text-card-foreground">
            검색
          </CardTitle>
          <CardDescription className="text-base font-semibold text-muted-foreground">
            키워드를 입력하면 테이블이 바로 필터됩니다. ({filtered.length}/
            {rows.length}건)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="예: 제미나이, 01장, 26 …"
            disabled={loading || !!error}
            className="h-12 rounded-lg border-input bg-background text-base font-semibold text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/35"
            aria-label="프롬프트 검색"
          />

          {error ? (
            <p className="text-base font-semibold text-destructive" role="alert">
              {error}
            </p>
          ) : null}

          {loading ? (
            <p className="text-base font-semibold text-muted-foreground">
              시트에서 데이터를 불러오는 중…
            </p>
          ) : null}

          {!loading && !error ? (
            <div className="overflow-hidden rounded-[20px] border border-border bg-muted/60">
              <Table className="w-full table-fixed text-sm md:text-base">
                <TableHeader>
                  <TableRow className="border-border bg-card hover:bg-card">
                    <TableHead className="w-[12%] min-w-0 pl-4 font-bold text-foreground">
                      장
                    </TableHead>
                    <TableHead className="w-[14%] min-w-0 font-bold text-foreground">
                      절
                    </TableHead>
                    <TableHead className="w-[6%] min-w-0 font-bold text-foreground">
                      쪽
                    </TableHead>
                    <TableHead className="min-w-0 font-bold text-foreground">
                      프롬프트
                    </TableHead>
                    <TableHead className="w-[200px] min-w-[180px] pr-4 text-right font-bold text-foreground">
                      복사
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-10 text-center font-semibold text-muted-foreground"
                      >
                        조건에 맞는 행이 없습니다.
                      </TableCell>
                    </TableRow>
                  ) : (
                    pageSlice.map((row, i) => (
                      <TableRow
                        key={`${row.chapter}-${row.section}-${row.page}-${(page - 1) * PAGE_SIZE + i}`}
                        className="border-border bg-card"
                      >
                        <TableCell className="min-w-0 whitespace-normal break-words pl-4 align-top font-semibold text-foreground">
                          {row.chapter}
                        </TableCell>
                        <TableCell className="min-w-0 whitespace-normal break-words align-top font-semibold text-foreground">
                          {row.section}
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top font-semibold text-muted-foreground">
                          {row.page}
                        </TableCell>
                        <TableCell className="min-w-0 whitespace-normal break-words py-3 align-top">
                          <button
                            type="button"
                            className="line-clamp-3 block w-full max-w-full cursor-pointer rounded-md text-left text-base font-semibold leading-relaxed break-words whitespace-normal text-muted-foreground transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                            onClick={() => openPromptModal(row)}
                            title="전체 보기"
                          >
                            {row.prompt || "—"}
                          </button>
                        </TableCell>
                        <TableCell className="min-w-[180px] whitespace-normal align-top pr-4 text-right">
                          <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:justify-end">
                            <Button
                              type="button"
                              variant="default"
                              className={pillPrimary}
                              onClick={() =>
                                copyText("프롬프트를 복사했습니다.", row.prompt)
                              }
                            >
                              프롬프트만
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              className="rounded-full border-2 border-border bg-transparent px-[18px] py-2.5 text-sm font-semibold text-foreground/85 min-h-11 hover:bg-muted"
                              onClick={() =>
                                copyText(
                                  "행 전체를 복사했습니다.",
                                  [
                                    row.chapter,
                                    row.section,
                                    row.page,
                                    row.prompt,
                                  ].join("\t"),
                                )
                              }
                            >
                              행 전체
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              {filtered.length > 0 ? (
                <div className="flex flex-col gap-3 border-t border-border bg-card px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-semibold text-muted-foreground">
                    {rangeStart}–{rangeEnd}번째 / 총 {filtered.length}건 · 페이지{" "}
                    {page} / {totalPages}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full border-2 border-border px-4 font-semibold"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      이전
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full border-2 border-border px-4 font-semibold"
                      disabled={page >= totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                    >
                      다음
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Dialog open={promptModalOpen} onOpenChange={onPromptModalOpenChange}>
        <DialogContent
          showCloseButton
          className="max-h-[min(85vh,720px)] min-w-0 max-w-[calc(100%-2rem)] gap-4 overflow-x-hidden overflow-y-auto sm:max-w-2xl"
        >
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-foreground">
              프롬프트 전체
            </DialogTitle>
            {promptModalRow ? (
              <DialogDescription className="text-base font-semibold text-muted-foreground">
                {[
                  promptModalRow.chapter,
                  promptModalRow.section,
                  promptModalRow.page
                    ? `쪽 ${promptModalRow.page}`
                    : "",
                ]
                  .filter(Boolean)
                  .join(" · ") || "위치 정보 없음"}
              </DialogDescription>
            ) : null}
          </DialogHeader>
          <div
            className="max-h-[50vh] min-w-0 w-full max-w-full overflow-x-hidden overflow-y-auto rounded-lg border border-border bg-muted p-4 text-base font-semibold leading-relaxed whitespace-pre-wrap break-words text-foreground [overflow-wrap:anywhere]"
            tabIndex={0}
          >
            {promptModalRow?.prompt || ""}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full border-2 border-border font-semibold"
              onClick={() => onPromptModalOpenChange(false)}
            >
              닫기
            </Button>
            {promptModalRow ? (
              <Button
                type="button"
                variant="default"
                className={pillPrimary}
                onClick={() =>
                  copyText(
                    "프롬프트를 복사했습니다.",
                    promptModalRow.prompt,
                  )
                }
              >
                프롬프트 복사
              </Button>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
