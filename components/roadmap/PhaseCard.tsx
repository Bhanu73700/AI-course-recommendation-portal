"use client";

import * as React from "react";
import Link from "next/link";
import { RoadmapPhase, Course } from "@/types";
import { useAppStore } from "@/store/useAppStore";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, Clock, FolderGit2, BookOpen, ExternalLink, Lock } from "lucide-react";

interface PhaseCardProps {
  phase: RoadmapPhase;
  phaseIndex: number;
  isUnlocked: boolean;
  assignedCourses: Course[];
}

export function PhaseCard({
  phase,
  phaseIndex,
  isUnlocked,
  assignedCourses,
}: PhaseCardProps) {
  const { roadmapCheckpoints, toggleCheckpoint } = useAppStore();

  const completedCheckpointsCount = phase.checkpoints.filter((cp) =>
    roadmapCheckpoints.includes(cp)
  ).length;

  const isPhaseCompleted =
    phase.checkpoints.length > 0 &&
    completedCheckpointsCount === phase.checkpoints.length;

  return (
    <div
      className={`rounded-[1.4rem] border p-6 transition-all duration-200 bg-surface sm:p-7 ${
        isPhaseCompleted
          ? "border-success/40 bg-success/5"
          : isUnlocked
          ? "border-border hover:border-foreground/40 shadow-sm"
          : "border-border/50 opacity-70 bg-surface/40"
      }`}
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-border/60 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div
            className={`h-7 w-7 rounded-full flex items-center justify-center font-mono text-xs font-semibold ${
              isPhaseCompleted
                ? "bg-success text-background"
                : isUnlocked
                ? "bg-accent text-background"
                : "bg-surface border border-border text-muted"
            }`}
          >
            {isPhaseCompleted ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : isUnlocked ? (
              phaseIndex + 1
            ) : (
              <Lock className="h-3.5 w-3.5" />
            )}
          </div>

          <div>
            <h3 className="font-serif text-xl font-semibold text-foreground sm:text-2xl">{phase.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-muted">{phase.goal}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center font-mono text-xs text-muted">
          <Clock className="h-3.5 w-3.5" />
          <span>≈ {phase.durationWeeks} weeks</span>
        </div>
      </div>

      {(phase.skills.length > 0 || assignedCourses.length > 0 || phase.project) && (
        <details className="border-b border-border/50 py-3">
          <summary className="text-sm font-semibold text-accent">
            Phase resources
            <span className="ml-2 text-xs font-normal text-muted">
              {phase.skills.length} skills · {assignedCourses.length} courses
            </span>
          </summary>
          <div className="mt-3 space-y-3">
            {phase.skills.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-semibold text-muted">Skills to build:</span>
                {phase.skills.map((sk) => (
                  <span
                    key={sk}
                    className="rounded-full border border-border bg-surface px-2.5 py-1 text-xs text-foreground"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            )}

            {assignedCourses.length > 0 && (
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                  <BookOpen className="h-4 w-4 text-accent" />
                  Assigned courses
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {assignedCourses.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-surface/75 p-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{c.title}</p>
                        <p className="text-xs text-muted">
                          {c.provider} · {c.durationHours} hrs · {c.priceUSD === 0 ? "Free" : `$${c.priceUSD}`}
                        </p>
                      </div>
                      <Link href={`/courses/${c.id}`}>
                        <Button variant="ghost" size="sm" className="h-8 flex-shrink-0 gap-1 px-2">
                          <span>View</span>
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {phase.project && (
              <div className="space-y-1 rounded-xl bg-surface/70 p-3">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <FolderGit2 className="h-4 w-4 text-accent" />
                  <span>Capstone: {phase.project.title}</span>
                </div>
                <p className="text-sm leading-relaxed text-muted">
                  {phase.project.description}
                </p>
              </div>
            )}
          </div>
        </details>
      )}

      {/* Checkpoints Checklist */}
      <div className="pt-3 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
            Phase Checkpoints
          </span>
          <span className="font-mono text-[11px] text-muted">
            {completedCheckpointsCount} of {phase.checkpoints.length} completed
          </span>
        </div>

        <div className="space-y-1.5">
          {phase.checkpoints.map((checkpoint) => {
            const isChecked = roadmapCheckpoints.includes(checkpoint);
            return (
              <label
                key={checkpoint}
                onClick={() => isUnlocked && toggleCheckpoint(checkpoint)}
                className={`flex items-start gap-2.5 p-2 rounded-md transition-colors text-xs select-none ${
                  isUnlocked ? "cursor-pointer hover:bg-surface" : "cursor-not-allowed opacity-60"
                }`}
              >
                {isChecked ? (
                  <CheckCircle2 className="h-4 w-4 text-success flex-shrink-0 mt-0.5" />
                ) : (
                  <Circle className="h-4 w-4 text-muted flex-shrink-0 mt-0.5" />
                )}
                <span
                  className={
                    isChecked
                      ? "line-through text-muted"
                      : "text-foreground"
                  }
                >
                  {checkpoint}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
