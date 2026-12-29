import * as React from "react";
import { TrackMeta } from "@/types";
import { Globe, Smartphone, BrainCircuit, ShieldAlert, Cloud, Palette, Layers, Check } from "lucide-react";
import { COURSES } from "@/data/courses";
import { cn } from "@/lib/utils";

const ICONS = {
  Globe,
  Smartphone,
  BrainCircuit,
  ShieldAlert,
  Cloud,
  Palette,
  Layers,
};

interface TrackCardProps {
  track: TrackMeta;
  isPrimary: boolean;
  isSecondary: boolean;
  onSelectPrimary: (id: TrackMeta["id"]) => void;
  onToggleSecondary: (id: TrackMeta["id"]) => void;
}

export function TrackCard({
  track,
  isPrimary,
  isSecondary,
  onSelectPrimary,
  onToggleSecondary,
}: TrackCardProps) {
  const IconComponent = ICONS[track.iconName as keyof typeof ICONS] || Globe;
  const courseCount = COURSES.filter((c) => c.track === track.id).length;

  return (
    <div
      className={cn(
        "group relative flex min-h-64 flex-col justify-between rounded-[1.4rem] border p-6 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-7",
        isPrimary
          ? "border-accent bg-accent-soft/60 ring-1 ring-accent/20"
          : isSecondary
          ? "border-accent/40 bg-surface"
          : "border-border/80 bg-surface hover:border-accent/40"
      )}
    >
      <button
        type="button"
        onClick={() => onSelectPrimary(track.id)}
        aria-pressed={isPrimary}
        className="w-full rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span className="mb-6 flex items-center justify-between">
          <span
            className={cn(
              "flex h-14 w-14 items-center justify-center rounded-full transition-colors",
              isPrimary
                ? "bg-accent text-background"
                : "bg-accent-soft text-accent group-hover:bg-accent group-hover:text-background"
            )}
          >
            <IconComponent className="h-6 w-6" />
          </span>

          <span className="flex items-center gap-1.5">
            {isPrimary ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent text-background text-[10px] font-semibold tracking-wide">
                <Check className="h-3 w-3" />
                Primary
              </span>
            ) : isSecondary ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-soft text-accent border border-accent/20 text-[10px] font-medium">
                Interest
              </span>
            ) : null}
          </span>
        </span>

        <span className="mb-2 block font-serif text-2xl font-semibold leading-tight text-foreground transition-colors group-hover:text-accent">
          {track.name}
        </span>
        <span className="block text-sm leading-6 text-muted">
          {track.description}
        </span>
      </button>

      <div className="mt-7 flex items-center justify-between gap-2 border-t border-border/60 pt-4 text-[11px]">
        <span className="font-medium text-muted">{courseCount} courses to explore</span>
        <button
          type="button"
          onClick={() => onToggleSecondary(track.id)}
          aria-pressed={isSecondary}
          disabled={isPrimary}
          className={cn(
            "rounded-full px-3 py-2 text-[10px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40",
            isSecondary
              ? "bg-danger/10 text-danger hover:bg-danger/15"
              : "bg-surface text-muted hover:bg-accent-soft hover:text-accent"
          )}
        >
          {isSecondary ? "Remove secondary" : "+ Also interested"}
        </button>
      </div>
    </div>
  );
}
