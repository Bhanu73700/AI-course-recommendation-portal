"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, LibraryBig, Map, Sparkles, House } from "lucide-react";

export function MobileNav() {
  const pathname = usePathname();

  const items = [
    { href: "/dashboard", label: "Home", icon: House },
    { href: "/courses", label: "Explore", icon: LibraryBig },
    { href: "/recommendations", label: "Matches", icon: Sparkles },
    { href: "/roadmap", label: "Career map", icon: Map },
    { href: "/onboarding", label: "My path", icon: Compass },
  ];

  return (
    <nav aria-label="Quick navigation" className="mobile-atlas-nav lg:hidden fixed bottom-0 left-0 z-40 w-full border-t border-border/80 bg-background/95 backdrop-blur-xl px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-around">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-md transition-colors ${
              isActive ? "text-accent" : "text-muted hover:text-foreground"
            }`}
          >
            <span className={`flex h-8 w-10 items-center justify-center rounded-full transition-colors ${isActive ? "bg-accent-soft" : ""}`}>
              <Icon className="h-[17px] w-[17px]" />
            </span>
            <span className={`mt-0.5 text-[9px] ${isActive ? "font-semibold" : "font-medium"}`}>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
