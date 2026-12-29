"use client";

import * as React from "react";
import Link from "next/link";
import { COURSES } from "@/data/courses";
import { ROLES, getRolesByTrack, getRoleById } from "@/data/roles";
import { useAppStore } from "@/store/useAppStore";
import { analyzeSkillGap } from "@/lib/skillGap";
import { SkillRow } from "@/components/skillgap/SkillRow";
import { GapChart } from "@/components/skillgap/GapChart";
import { ScoreRing } from "@/components/courses/ScoreRing";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Layers,
  Sparkles,
  ArrowRight,
  Compass,
} from "lucide-react";

export default function SkillGapPage() {
  const { knownSkills, track, assessment, setAssessment, hasHydrated } = useAppStore();

  const [selectedRoleId, setSelectedRoleId] = React.useState<string>(() => {
    return assessment?.careerGoal || (track === "android" ? "android-developer-junior" : "frontend-developer");
  });

  const activeRole = React.useMemo(() => {
    return getRoleById(selectedRoleId) || ROLES[0];
  }, [selectedRoleId]);

  const analysis = React.useMemo(() => {
    return analyzeSkillGap(knownSkills, activeRole, COURSES);
  }, [knownSkills, activeRole]);

  const handleRoleChange = (roleId: string) => {
    setSelectedRoleId(roleId);
    if (assessment) {
      setAssessment({
        ...assessment,
        careerGoal: roleId,
      });
    }
  };

  return (
    <div className="space-y-12 pb-8">
      {/* Header & Target Role Switcher */}
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Your skill profile</p>
          <h1 className="display-title mt-3 text-4xl leading-tight sm:text-5xl">
            See the shape of your next step.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            Compare your current skill profile against real-world job role competencies.
          </p>
        </div>

        {/* Role Switcher */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          <label className="text-xs text-muted whitespace-nowrap">Target Role:</label>
          <Select value={selectedRoleId} onValueChange={handleRoleChange}>
            <SelectTrigger className="h-9 w-60 text-xs bg-surface border-border">
              <SelectValue placeholder="Select target role" />
            </SelectTrigger>
            <SelectContent align="end">
              {ROLES.map((r) => (
                <SelectItem key={r.id} value={r.id} className="text-xs">
                  {r.title} ({r.track})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Hero Readiness Score Card */}
      <div className="flex flex-col items-start justify-between gap-7 rounded-[1.65rem] border border-accent/15 bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="space-y-2 max-w-xl">
          <div className="eyebrow inline-flex items-center gap-2">
            <Sparkles className="h-3 w-3" />
            <span>Current destination · {activeRole.title}</span>
          </div>

          <h2 className="display-title text-3xl leading-tight sm:text-4xl">
            {analysis.readinessPercent}% of the way there.
          </h2>

          <p className="text-xs text-muted leading-relaxed">
            {analysis.readinessPercent >= 80
              ? "You have covered the vast majority of critical core competencies for this role. Focus on testing and portfolio capstones."
              : analysis.readinessPercent >= 40
              ? "Good foundation! You have acquired several foundational skills. Tackle the high-priority missing skills below to qualify for entry roles."
              : "Early stage. Prioritize foundational language syntax and core framework skills marked High Priority below."}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-2 text-[11px] text-muted">
            <span>Covered Weight: {analysis.coveredWeight.toFixed(1)}</span>
            <span>·</span>
            <span>Total Required: {analysis.totalRequiredWeight} pts</span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-center rounded-[1.25rem] border border-border/70 bg-surface p-4">
          <ScoreRing score={analysis.readinessPercent} size="lg" showLabel={true} />
          <span className="mt-2 text-[10px] text-muted">Role alignment</span>
        </div>
      </div>

      {/* Visual Chart */}
      <GapChart analysis={analysis} />

      {/* 3 Skill Groups: Missing, Partially, Have */}
      <div className="space-y-6">
        {/* Missing Skills */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-danger" />
              <h3 className="font-serif text-xl font-semibold text-foreground">
                Missing Skills ({analysis.missing.length})
              </h3>
            </div>
            <span className="text-xs text-muted font-mono">
              Highest priority gaps to close
            </span>
          </div>

          {analysis.missing.length > 0 ? (
            <div className="space-y-2.5">
              {analysis.missing.map((item) => (
                <SkillRow key={item.skill} item={item} />
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted p-4 rounded-card border border-dashed border-border bg-surface text-center">
              ✓ No missing skills! You meet all core requirements for this role.
            </p>
          )}
        </div>

        {/* Partially Covered Skills */}
        {analysis.partially.length > 0 && (
          <details className="space-y-3">
            <summary className="flex items-center justify-between gap-3 border-b border-border pb-3">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-warning" />
                <span className="font-serif text-xl font-semibold text-foreground">
                  Related skills ({analysis.partially.length})
                </span>
              </span>
              <span className="text-xs font-mono text-muted">50% weight credit</span>
            </summary>
            <div className="space-y-2.5">
              {analysis.partially.map((item) => (
                <SkillRow key={item.skill} item={item} />
              ))}
            </div>
          </details>
        )}

        {/* Have (Mastered Skills) */}
        <details className="space-y-3">
          <summary className="flex items-center justify-between gap-3 border-b border-border pb-3">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-success" />
              <span className="font-serif text-xl font-semibold text-foreground">
                Acquired Skills ({analysis.have.length})
              </span>
            </span>
            <span className="text-xs font-mono text-muted">100% credit applied</span>
          </summary>

          {analysis.have.length > 0 ? (
            <div className="space-y-2.5">
              {analysis.have.map((item) => (
                <SkillRow key={item.skill} item={item} />
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted p-4 rounded-card border border-dashed border-border bg-surface text-center">
              None yet. Tick the checkmark next to any skill above once you master it!
            </p>
          )}
        </details>
      </div>
    </div>
  );
}
