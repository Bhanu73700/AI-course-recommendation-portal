"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { ThemeToggle } from "./ThemeToggle";
import { TrackSwitcher } from "./TrackSwitcher";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Bookmark, Compass, Sparkles, UserRound } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const NAV_LINKS = [
  { href: "/dashboard", label: "My learning" },
  { href: "/courses", label: "Explore" },
  { href: "/recommendations", label: "For you" },
  { href: "/roadmap", label: "Career map" },
  { href: "/skill-gap", label: "Skill profile" },
  { href: "/progress", label: "Progress" },
  { href: "/wishlist", label: "Saved courses" },
  { href: "/resume", label: "Resume review" },
  { href: "/assistant", label: "AI studio" },
  { href: "/about", label: "About CourseAI" },
];

const PRIMARY_LINKS = NAV_LINKS.slice(0, 4);

export function Navbar() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const { wishlist, assessment, hasHydrated } = useAppStore();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);

  const wishlistCount = hasHydrated ? wishlist.length : 0;
  const pathActionLabel = assessment ? "Refresh my path" : "Build my path";
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  React.useEffect(() => {
    const updateScrollState = () => setIsScrolled(!reduceMotion && window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });

    return () => window.removeEventListener("scroll", updateScrollState);
  }, [reduceMotion]);

  return (
    <header className="floating-navbar-shell">
      <div className={`floating-navbar${isScrolled ? " is-scrolled" : ""}`}>
        <Link href="/" className="navbar-brand" aria-label="CourseAI home">
          <span className="navbar-brand-icon" aria-hidden="true">
            <Compass className="h-[18px] w-[18px]" />
          </span>
          <span className="navbar-brand-name">CourseAI</span>
        </Link>

        <nav aria-label="Primary navigation" className="navbar-link-track">
          {PRIMARY_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className="navbar-link"
              >
                {active &&
                  (reduceMotion ? (
                    <span className="navbar-active-pill" aria-hidden="true" />
                  ) : (
                    <motion.span
                      layoutId="navbar-active-pill"
                      className="navbar-active-pill"
                      transition={{ type: "spring", stiffness: 440, damping: 36 }}
                      aria-hidden="true"
                    />
                  ))}
                <span className="navbar-link-label">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="navbar-actions">
          <div className="navbar-desktop-track">
            <TrackSwitcher />
          </div>

          <Link
            href="/wishlist"
            className="navbar-icon-button navbar-bookmark"
            aria-label={`View saved courses${wishlistCount ? ` (${wishlistCount})` : ""}`}
            title="Saved courses"
          >
            <Bookmark className="h-[17px] w-[17px]" aria-hidden="true" />
            {wishlistCount > 0 && (
              <span className="navbar-bookmark-count" aria-hidden="true">
                {wishlistCount}
              </span>
            )}
          </Link>

          <ThemeToggle />

          <Link
            href="/onboarding"
            className="navbar-cta"
            aria-label={pathActionLabel}
          >
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{pathActionLabel}</span>
          </Link>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="navbar-profile-trigger navbar-icon-button"
                aria-label="Open profile and destinations"
                title="Profile and destinations"
              >
                <UserRound className="h-[17px] w-[17px]" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="navbar-menu-sheet flex w-80 max-w-[calc(100vw-2rem)] flex-col justify-between overflow-y-auto p-6"
            >
              <div className="space-y-6">
                <SheetHeader className="border-b border-border pb-4 text-left">
                  <SheetTitle className="flex items-center gap-3 text-base">
                    <span className="navbar-menu-mark" aria-hidden="true">
                      <Compass className="h-4 w-4" />
                    </span>
                    <span>CourseAI</span>
                  </SheetTitle>
                </SheetHeader>
                <div>
                  <p className="eyebrow px-3 pb-2">Your learning journey</p>
                  <nav aria-label="All destinations" className="flex flex-col gap-1">
                    {NAV_LINKS.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={isActive(link.href) ? "page" : undefined}
                        className="navbar-menu-link"
                      >
                        <span>{link.label}</span>
                        {link.href === "/wishlist" && wishlistCount > 0 && (
                          <span className="navbar-menu-count">{wishlistCount}</span>
                        )}
                      </Link>
                    ))}
                  </nav>
                </div>
                <div className="space-y-2 border-t border-border pt-5">
                  <p className="eyebrow px-1">Current focus</p>
                  <TrackSwitcher />
                </div>
              </div>
              <div className="border-t border-border pt-5">
                <Link
                  href="/onboarding"
                  onClick={() => setMobileOpen(false)}
                  className="navbar-menu-cta"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>{pathActionLabel}</span>
                  <ArrowUpRight className="ml-auto h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
