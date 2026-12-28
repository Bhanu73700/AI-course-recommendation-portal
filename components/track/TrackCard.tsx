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
        "group relative flex flex-col justify-between p-5 rounded-card border transition-all duration-200 text-left bg-background hover:-translate-y-0.5 hover:shadow-md",
        isPrimary
          ? "border-accent ring-1 ring-accent bg-accent-soft/30"
          : isSecondary
          ? "border-accent/40 bg-surface"
          : "border-border hover:border-foreground/40 bg-background"
      )}
    >
      <button
        type="button"
        onClick={() => onSelectPrimary(track.id)}
        aria-pressed={isPrimary}
        className="w-full text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span className="flex items-center justify-between mb-3">
          <span
            className={cn(
              "h-12 w-12 rounded-xl flex items-center justify-center transition-colors",
              isPrimary
                ? "bg-accent text-white"
                : "bg-accent-soft text-accent group-hover:bg-accent group-hover:text-white"
            )}
          >
            <IconComponent className="h-5 w-5" />
          </span>

          <span className="flex items-center gap-1.5">
            {isPrimary ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent text-white text-[10px] font-semibold tracking-wide">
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

        <span className="block font-semibold text-base text-foreground mb-1 group-hover:text-accent transition-colors">
          {track.name}
        </span>
        <span className="block text-sm text-muted leading-relaxed">
          {track.description}
        </span>
      </button>

      <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-[11px]">
        <span className="text-muted">{courseCount} courses</span>
        <button
          type="button"
          onClick={() => onToggleSecondary(track.id)}
          aria-pressed={isSecondary}
          disabled={isPrimary}
          className={cn(
            "text-xs px-2 py-1 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed",
            isSecondary
              ? "text-danger hover:underline"
              : "text-muted hover:text-foreground"
          )}
        >
          {isSecondary ? "Remove secondary" : "+ Also interested"}
        </button>
      </div>
    </div>
  );
}
