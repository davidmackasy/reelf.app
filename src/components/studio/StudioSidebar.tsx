"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/swap", label: "Face Swap", external: true },
  { href: "/studio/creations", label: "My Creations" },
] as const;

const COMING_SOON = [
  "Style Variations",
  "Image Generation",
  "Image Editing",
  "Enhancer",
  "Angles",
  "Explore",
] as const;

export function StudioSidebar() {
  const pathname = usePathname();

  return (
    <aside className="studio-sidebar flex h-screen flex-col p-4">
      <Link href="/studio/creations" className="mb-8 flex items-center gap-2 px-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-black">
          R
        </span>
        <span className="text-lg font-semibold tracking-tight">Reelf Studio</span>
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--studio-muted)]">
          Tools
        </p>
        {NAV.map((item) => {
          const active =
            !("external" in item) && pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="studio-nav-link"
              data-active={active ? "true" : "false"}
            >
              {item.label}
            </Link>
          );
        })}

        <p className="mb-2 mt-6 px-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--studio-muted)]">
          Coming soon
        </p>
        {COMING_SOON.map((label) => (
          <span key={label} className="studio-nav-link" data-disabled="true">
            {label}
          </span>
        ))}
      </nav>

      <Link
        href="/swap"
        className="studio-nav-link mt-auto border border-[var(--studio-border)]"
      >
        ← Back to Face Swap
      </Link>
    </aside>
  );
}
