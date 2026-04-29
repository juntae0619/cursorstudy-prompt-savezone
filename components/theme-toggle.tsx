"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button
        type="button"
        variant="outline"
        size="icon-lg"
        className="rounded-full border-2 border-border shadow-sm"
        disabled
        aria-hidden
      >
        <Sun className="size-[18px] opacity-40" />
      </Button>
    );
  }

  const ResolvedIcon = resolvedTheme === "dark" ? Moon : Sun;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="h-11 min-w-11 gap-2 rounded-full border-2 border-border px-3 font-semibold shadow-sm"
            aria-label="화면 테마"
          />
        }
      >
        <ResolvedIcon className="size-[18px] shrink-0" />
        <span className="hidden sm:inline">테마</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>화면 모드</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup
            value={theme ?? "system"}
            onValueChange={(v) => setTheme(v)}
          >
            <DropdownMenuRadioItem value="light" className="font-semibold">
              <Sun className="size-4" />
              라이트
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="dark" className="font-semibold">
              <Moon className="size-4" />
              다크
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="system" className="font-semibold">
              <Monitor className="size-4" />
              시스템 설정
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
