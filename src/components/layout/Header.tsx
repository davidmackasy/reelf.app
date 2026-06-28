"use client";

import Link from "next/link";

const LOCALES = [
  { code: "en", label: "EN" },
  { code: "ja", label: "日本語" },
  { code: "zh", label: "简体中文" },
] as const;

interface HeaderProps {
  locale?: string;
  onLocaleChange?: (locale: string) => void;
}

export function Header({ locale = "en", onLocaleChange }: HeaderProps) {
  return (
    <header className="flex items-center justify-between py-4">
      <Link href="/" className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm text-white">
          R
        </span>
        <span className="text-lg font-semibold tracking-tight">Reelf</span>
      </Link>

      <nav className="flex items-center gap-4">
        <div className="hidden items-center gap-1 sm:flex">
          {LOCALES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => onLocaleChange?.(l.code)}
              className={`rounded-md px-2 py-1 text-xs transition-colors ${
                locale === l.code
                  ? "bg-primary text-white"
                  : "text-muted hover:text-primary"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
        <Link href="/pricing" className="text-sm text-muted hover:text-primary">
          Pricing
        </Link>
        <Link
          href="/auth"
          className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white transition-shadow hover:shadow-hover"
        >
          Sign in
        </Link>
      </nav>
    </header>
  );
}
