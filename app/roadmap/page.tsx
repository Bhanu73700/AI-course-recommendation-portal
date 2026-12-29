"use client";

import * as React from "react";
import Link from "next/link";
import { COURSES } from "@/data/courses";
import { ROLES, getRoleById } from "@/data/roles";
import { useAppStore } from "@/store/useAppStore";
import { getScaledRoadmap, calculateRoadmapProgress } from "@/lib/roadmap";
import { PhaseCard } from "@/components/roadmap/PhaseCard";
import { Checklist } from "@/components/roadmap/Checklist";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MapPin, Printer, Sparkles, CheckCircle2 } from "lucide-react";

export default function RoadmapPage() {
  const { assessment, track, roadmapCheckpoints, hasHydrated } = useAppStore();

  const roleId = assessment?.careerGoal || (track === "android" ? "android-developer-junior" : "frontend-developer");
  const activeRole = getRoleById(roleId) || ROLES[0];
  const weeklyHours = assessment?.hoursPerWeek || 10;

  const { phases, totalWeeks, projectedCompletionDate } = React.useMemo(() => {
    return getScaledRoadmap(activeRole.id, activeRole.title, weeklyHours);
  }, [activeRole, weeklyHours]);

  const progressMetrics = React.useMemo(() => {
    return calculateRoadmapProgress(phases, roadmapCheckpoints);
  }, [phases, roadmapCheckpoints]);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="space-y-12 pb-8 print-page">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-6 sm:flex-row sm:items-end no-print">
        <div>
          <div className="eyebrow mb-3 inline-flex items-center gap-2">
            <Sparkles className="h-3 w-3" />
            <span>A route shaped around {activeRole.title}</span>
          </div>

          <h1 className="display-title text-4xl leading-tight sm:text-5xl">
            Your next chapters, mapped.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            A practical route paced for {weeklyHours} hours a week, from your foundations to work you can show.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={handlePrint}
          className="h-10 gap-2 self-start rounded-full px-4 text-xs sm:self-center"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Print / Save as PDF</span>
        </Button>
      </div>

      {/* Progress & Timeline Stats Banner */}
      <div className="space-y-5 rounded-[1.5rem] border border-border/80 bg-surface p-5 sm:p-7 card-print">
        <div className="grid grid-cols-1 gap-5 border-b border-border/60 pb-5 sm:grid-cols-3">
          <div>
            <span className="eyebrow block text-[9px]">
              Estimated Duration
            </span>
            <div className="mt-2 flex items-center gap-2 font-serif text-2xl font-semibold text-foreground">
              <Clock className="h-4 w-4 text-accent" />
              <span>≈ {totalWeeks} weeks</span>
            </div>
          </div>

          <div>
            <span className="eyebrow block text-[9px]">
              Projected Job Readiness
            </span>
            <div className="mt-2 flex items-center gap-2 font-serif text-2xl font-semibold text-foreground">
              <Calendar className="h-4 w-4 text-accent" />
              <span>{projectedCompletionDate}</span>
            </div>
          </div>

          <div>
            <span className="eyebrow block text-[9px]">
              Roadmap Checkpoints
            </span>
            <div className="mt-2 flex items-center gap-2 font-serif text-2xl font-semibold text-accent">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {progressMetrics.completedCount} / {progressMetrics.totalCheckpoints} ({progressMetrics.percentage}%)
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted">
            <span>Overall Roadmap Completion</span>
            <span className="font-mono text-foreground font-semibold">{progressMetrics.percentage}%</span>
          </div>
          <Progress value={progressMetrics.percentage} className="h-2.5" />
        </div>
      </div>

      {/* Phases Vertical Timeline */}
      <div className="space-y-7">
        <div className="flex flex-col justify-between gap-2 border-b border-border pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">The route ahead</p>
            <h2 className="mt-2 text-2xl text-foreground">Milestones, in a useful order</h2>
          </div>
          <span className="text-xs text-muted">{phases.length} phases · check off items as you learn</span>
        </div>

        <ol className="space-y-7">
          {phases.map((phase, index) => {
            // A phase is unlocked if it's the first one, or if the previous phase has at least 1 checkpoint completed
            const isUnlocked =
              index === 0 ||
              phases[index - 1].checkpoints.some((cp) => roadmapCheckpoints.includes(cp));

            const assignedCourses = COURSES.filter((c) =>
              phase.courseIds.includes(c.id)
            );

            return (
              <li key={phase.id} className="relative grid grid-cols-[34px_1fr] gap-3 sm:grid-cols-[56px_1fr] sm:gap-5 card-print">
                <div className="relative flex justify-center" aria-hidden="true">
                  <span className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border text-xs font-semibold ${
                    isUnlocked ? "border-accent bg-accent text-background" : "border-border bg-surface text-muted"
                  }`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {index < phases.length - 1 && <span className="absolute bottom-[-1.75rem] top-9 w-px bg-accent/25" />}
                </div>
                <PhaseCard
                  phase={phase}
                  phaseIndex={index}
                  isUnlocked={isUnlocked}
                  assignedCourses={assignedCourses}
                />
              </li>
            );
          })}
        </ol>
      </div>

      {/* Final Job-Ready Launch Checklist */}
      <div className="card-print">
        <Checklist />
      </div>
    </div>
  );
}
