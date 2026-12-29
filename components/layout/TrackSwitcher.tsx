"use client";

import * as React from "react";
import { useAppStore } from "@/store/useAppStore";
import { TRACKS } from "@/data/skills";
import { COURSES } from "@/data/courses";
import { TrackId } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Globe, Smartphone, BrainCircuit, ShieldAlert, Cloud, Palette, Layers } from "lucide-react";

const TRACK_ICONS: Record<TrackId, React.ReactNode> = {
  web: <Globe className="h-3.5 w-3.5 text-accent" />,
  android: <Smartphone className="h-3.5 w-3.5 text-accent" />,
  "data-ai": <BrainCircuit className="h-3.5 w-3.5 text-accent" />,
  cybersecurity: <ShieldAlert className="h-3.5 w-3.5 text-accent" />,
  "cloud-devops": <Cloud className="h-3.5 w-3.5 text-accent" />,
  design: <Palette className="h-3.5 w-3.5 text-accent" />,
  "cross-platform": <Layers className="h-3.5 w-3.5 text-accent" />,
};

export function TrackSwitcher() {
  const { track, setTrack, hasHydrated } = useAppStore();

  if (!hasHydrated || !track) {
    return (
      <div className="h-8 w-36 rounded-md bg-surface border border-border animate-pulse" />
    );
  }

  const currentMeta = TRACKS.find((t) => t.id === track);

  return (
    <div className="flex items-center gap-1.5">
      <Select value={track} onValueChange={(val) => setTrack(val as TrackId)}>
        <SelectTrigger className="navbar-track-trigger h-9 w-auto min-w-0 max-w-[180px] rounded-full px-3 text-xs">
          <div className="flex min-w-0 items-center gap-2 truncate">
            <span className="navbar-track-dot" aria-hidden="true" />
            <span className="truncate font-medium">{currentMeta?.name || "Track"}</span>
          </div>
        </SelectTrigger>
        <SelectContent align="end" className="w-56">
          {TRACKS.map((t) => {
            const count = COURSES.filter((c) => c.track === t.id).length;
            return (
              <SelectItem key={t.id} value={t.id} className="text-xs">
                <div className="flex items-center justify-between w-full gap-2">
                  <div className="flex items-center gap-2">
                    {TRACK_ICONS[t.id]}
                    <span className="font-medium">{t.name}</span>
                  </div>
                  <span className="text-[10px] text-muted">{count} courses</span>
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}
