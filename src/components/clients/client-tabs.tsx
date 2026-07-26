"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function ClientTabs({ clientId }: { clientId: string }) {
  const pathname = usePathname();
  const base = `/clients/${clientId}`;
  const tabs = [
    { href: base, label: "Vue d'ensemble" },
    { href: `${base}/protocole`, label: "Protocole" },
    { href: `${base}/formulaires`, label: "Formulaires" },
    { href: `${base}/documents`, label: "Documents" },
    { href: `${base}/messagerie`, label: "Messagerie" },
  ];

  return (
    <nav className="flex gap-1 border-b border-border">
      {tabs.map((t) => {
        const active = t.href === base ? pathname === base : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={cn(
              "border-b-2 px-4 py-2 text-sm font-medium",
              active
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
