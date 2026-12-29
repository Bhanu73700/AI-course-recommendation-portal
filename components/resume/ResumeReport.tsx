"use client";

import * as React from "react";
import Link from "next/link";
import { ResumeAnalysis } from "@/types";
import { useAppStore } from "@/store/useAppStore";
import { getSkillBySlug } from "@/data/skills";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoreRing } from "@/components/courses/ScoreRing";
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  Plus,
  BookOpen,
  ShieldCheck,
  ExternalLink,
  Target,
} from "lucide-react";

interface ResumeReportProps {
  analysis: ResumeAnalysis;
  roleTitle: string;
}

export function ResumeReport({ analysis, roleTitle }: ResumeReportProps) {
  const { setKnownSkills, knownSkills } = useAppStore();
  const [addedSkillsNotice, setAddedSkillsNotice] = React.useState(false);

  const getSkillName = (slug: string) => getSkillBySlug(slug)?.name ?? slug;

  const handleAddAllSkills = () => {
    const combined = Array.from(
      new Set([...knownSkills, ...analysis.detectedSkills]),
    );
    setKnownSkills(combined);
    setAddedSkillsNotice(true);
    setTimeout(() => setAddedSkillsNotice(false), 3000);
  };

  return (
    <div className="space-y-6 pt-4">
      {/* Score Overview */}
      <div className="rounded-card border border-border bg-surface p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold text-lg text-foreground">
              Resume Analysis Report
            </h3>
            <p className="text-xs text-muted mt-1">
              Your resume evaluation for {roleTitle}.
            </p>
          </div>

          <Badge variant="outline" className="font-mono text-[10px] self-start">
            Role: {roleTitle}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Resume Quality */}
          <div className="rounded-xl border border-border bg-background/50 p-4 flex items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">
                Resume Quality
              </p>
              <p className="text-[11px] text-muted leading-relaxed">
                Structure, contact details, projects, metrics and writing
                signals.
              </p>
              <Badge variant="outline" className="text-[10px]">
                Overall quality
              </Badge>
            </div>

            <ScoreRing score={analysis.score} size="lg" showLabel={true} />
          </div>

          {/* Role Match */}
          <div className="rounded-xl border border-accent/30 bg-accent/5 p-4 flex items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <Target className="h-4 w-4 text-accent" />
                Role Match
              </p>
              <p className="text-[11px] text-muted leading-relaxed">
                Weighted coverage of the technical skills required for this
                role.
              </p>
              <Badge variant="outline" className="text-[10px]">
                Skill alignment
              </Badge>
            </div>

            <ScoreRing
              score={analysis.roleMatchScore}
              size="lg"
              showLabel={true}
            />
          </div>
        </div>

        <p className="text-[11px] text-muted leading-relaxed">
          Resume Quality measures how effectively your resume is structured.
          Role Match measures how many weighted role requirements are present in
          the resume. These are separate measurements.
        </p>
      </div>

      {/* Matched Skills */}
      <div className="rounded-card border border-success/20 bg-surface p-5 space-y-3">
        <div>
          <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-success" />
            Matched Skills for {roleTitle} ({analysis.matchedSkills.length})
          </h4>
          <p className="text-xs text-muted mt-1">
            Required skills detected in your resume.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {analysis.matchedSkills.length > 0 ? (
            analysis.matchedSkills.map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-1 rounded-full bg-success/10 text-success border border-success/20 text-xs"
              >
                {getSkillName(skill)}
              </span>
            ))
          ) : (
            <p className="text-xs text-muted">
              No required role skills were detected yet.
            </p>
          )}
        </div>
      </div>

      {/* All Detected Skills */}
      <div className="rounded-card border border-border bg-surface p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="font-semibold text-sm text-foreground">
              All Extracted Technical Skills ({analysis.detectedSkills.length})
            </h4>
            <p className="text-xs text-muted">
              Skills identified using the platform's skill database and aliases.
            </p>
          </div>

          <Button
            size="sm"
            variant="secondary"
            onClick={handleAddAllSkills}
            className="text-xs h-8 gap-1.5 self-start sm:self-center"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add all to my profile</span>
          </Button>
        </div>

        {addedSkillsNotice && (
          <div className="text-xs text-success bg-success/10 border border-success/20 p-2 rounded-md">
            ✓ Added {analysis.detectedSkills.length} skills to your learner
            profile!
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 pt-1">
          {analysis.detectedSkills.length > 0 ? (
            analysis.detectedSkills.map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-1 rounded-full bg-accent-soft text-accent border border-accent/20 text-xs"
              >
                {getSkillName(skill)}
              </span>
            ))
          ) : (
            <p className="text-xs text-muted">
              No matching technical skills detected yet.
            </p>
          )}
        </div>
      </div>

      {/* Missing Skills and Course Recommendations */}
      {analysis.gapsVersusRole.length > 0 && (
        <div className="rounded-card border border-border bg-surface p-5 space-y-3">
          <div>
            <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
              <XCircle className="h-4 w-4 text-danger" />
              Missing Skills for {roleTitle} ({analysis.gapsVersusRole.length})
            </h4>
            <p className="text-xs text-muted mt-1">
              These required skills were not detected in your resume.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {analysis.gapsVersusRole.map((gap) => (
              <span
                key={gap}
                className="px-2.5 py-1 rounded-full bg-surface border border-danger/30 text-danger text-xs"
              >
                {getSkillName(gap)}
              </span>
            ))}
          </div>

          {/* Recommended Courses */}
          {analysis.recommendedCourses.length > 0 && (
            <div className="pt-3 border-t border-border/50 space-y-2">
              <p className="text-[11px] font-mono uppercase text-muted tracking-label flex items-center gap-1">
                <BookOpen className="h-3 w-3 text-accent" />
                Recommended Courses to Close These Gaps
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {analysis.recommendedCourses.map((course) => (
                  <div
                    key={course.id}
                    className="p-2.5 rounded-md border border-border bg-surface flex flex-col justify-between text-xs"
                  >
                    <div>
                      <p className="font-medium text-foreground truncate">
                        {course.title}
                      </p>
                      <p className="text-[10px] text-muted">
                        {course.provider} ·{" "}
                        {course.priceUSD === 0 ? "Free" : `$${course.priceUSD}`}
                      </p>
                    </div>

                    <Link href={`/courses/${course.id}`} className="mt-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-full text-[10px] gap-1 text-accent"
                      >
                        <span>View Course</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Resume Quality Checklist */}
      <div className="rounded-card border border-border bg-surface p-5 space-y-3">
        <div>
          <h4 className="font-semibold text-sm text-foreground">
            Resume Quality Checklist ({analysis.score}/100)
          </h4>
          <p className="text-xs text-muted mt-1">
            Breakdown of the structural and content checks.
          </p>
        </div>

        <div className="space-y-2">
          {analysis.checklist.map((item) => (
            <div
              key={item.item}
              className="flex items-start justify-between gap-3 p-2.5 rounded-md border border-border/60 bg-surface/50 text-xs"
            >
              <div className="flex items-start gap-2.5">
                {item.passed ? (
                  <CheckCircle2 className="h-4 w-4 text-success flex-shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-4 w-4 text-muted flex-shrink-0 mt-0.5" />
                )}

                <div>
                  <p
                    className={`font-medium ${
                      item.passed ? "text-foreground" : "text-muted"
                    }`}
                  >
                    {item.item}
                  </p>

                  {!item.passed && (
                    <p className="text-[11px] text-muted mt-0.5">{item.tip}</p>
                  )}
                </div>
              </div>

              <span className="font-mono text-muted flex-shrink-0">
                {item.passed ? `+${item.points} pts` : "0 pts"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Suggestions */}
      {analysis.suggestions.length > 0 && (
        <div className="rounded-card border border-border bg-surface p-5 space-y-2.5">
          <h4 className="font-semibold text-sm text-foreground flex items-center gap-1.5">
            <Lightbulb className="h-4 w-4 text-accent" />
            <span>High-Impact Recommendations</span>
          </h4>

          <ul className="space-y-1.5 text-xs text-muted list-disc list-inside">
            {analysis.suggestions.map((suggestion, index) => (
              <li key={index} className="leading-relaxed">
                <span className="text-foreground">{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Privacy & Disclaimer */}
      <div className="p-3 rounded-card border border-border bg-surface/30 flex items-start gap-2.5 text-[11px] text-muted">
        <ShieldCheck className="h-4 w-4 text-accent flex-shrink-0 mt-0.5" />

        <p className="leading-relaxed">
          <strong className="text-foreground">Local Privacy Guarantee:</strong>{" "}
          Your resume is parsed locally in your browser. No resume text is
          uploaded to a remote server or external LLM API by this analyzer.
          <br />
          <span className="text-muted/80">
            * This is a heuristic analysis, not a substitute for human review by
            a hiring manager. A detected skill does not independently verify
            your proficiency.
          </span>
        </p>
      </div>
    </div>
  );
}
