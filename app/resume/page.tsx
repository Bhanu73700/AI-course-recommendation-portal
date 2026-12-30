"use client";

import * as React from "react";
import { FileText, ShieldCheck, Sparkles, Target } from "lucide-react";

import { COURSES } from "@/data/courses";
import { ROLES, getRoleById } from "@/data/roles";
import { useAppStore } from "@/store/useAppStore";
import { analyzeResumeText } from "@/lib/resume";
import { Dropzone } from "@/components/resume/Dropzone";
import { ResumeReport } from "@/components/resume/ResumeReport";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function ResumePage() {
  const { track, assessment, resumeAnalysis, setResumeAnalysis } =
    useAppStore();

  const [selectedRoleId, setSelectedRoleId] = React.useState<string>(() => {
    return (
      assessment?.careerGoal ||
      (track === "android" ? "android-developer-junior" : "frontend-developer")
    );
  });
  const handleRoleChange = (roleId: string) => {
    setSelectedRoleId(roleId);

    if (!resumeText.trim()) {
      setResumeAnalysis(null);
      return;
    }

    const nextRole = getRoleById(roleId) || ROLES[0];

    const result = analyzeResumeText(resumeText, nextRole, COURSES);
    setResumeAnalysis(result);
  };

  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [resumeText, setResumeText] = React.useState("");

  const activeRole = React.useMemo(() => {
    return getRoleById(selectedRoleId) || ROLES[0];
  }, [selectedRoleId]);

  const handleAnalyze = (rawText: string) => {
    setResumeText(rawText);
    setIsAnalyzing(true);

    setTimeout(() => {
      try {
        const result = analyzeResumeText(rawText, activeRole, COURSES);
        setResumeAnalysis(result);
      } finally {
        setIsAnalyzing(false);
      }
    }, 400);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 sm:space-y-8">
      {/* Page Header */}
      <header className="flex flex-col gap-4 border-b border-border/80 pb-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/20 bg-accent-soft text-accent">
              <FileText className="h-5 w-5" />
            </div>

            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Resume Skill Analyzer
            </h1>

            <Badge variant="accent" className="gap-1 text-[10px]">
              <Sparkles className="h-3 w-3" />
              Smart Analysis
            </Badge>
          </div>

          <p className="max-w-2xl text-xs leading-relaxed text-muted sm:text-sm">
            Analyze your resume, identify your technical skills, evaluate your
            ATS readiness, and discover skill gaps for your target role.
          </p>
        </div>

        {/* Privacy Indicator */}
        <div className="inline-flex w-fit flex-shrink-0 items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-xs text-muted">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          <span>Processed locally · No remote uploads</span>
        </div>
      </header>

      {/* Target Role Selection */}
      <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Target className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Choose your target role
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Compare your resume against the skills required for this role.
              </p>
            </div>
          </div>

          <Select value={selectedRoleId} onValueChange={handleRoleChange}>
            <SelectTrigger className="h-10 w-full border-border bg-background text-sm sm:w-64">
              <SelectValue placeholder="Select a target role" />
            </SelectTrigger>

            <SelectContent align="end">
              {ROLES.map((role) => (
                <SelectItem key={role.id} value={role.id} className="text-sm">
                  {role.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-border/70 pt-3">
          <span className="text-[11px] text-muted">
            Currently analyzing for:
          </span>
          <span className="text-xs font-semibold text-accent">
            {activeRole.title}
          </span>
        </div>
      </section>

      {/* Resume Upload */}
      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Upload your resume
          </h2>
          <p className="mt-1 text-xs text-muted">
            Upload your resume or paste its content to get started.
          </p>
        </div>

        <Dropzone onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />
      </section>

      {/* Analysis Results */}
      {resumeAnalysis && (
        <section className="space-y-3">
          <div className="flex items-center gap-2 border-b border-border/70 pb-3">
            <Sparkles className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold text-foreground">
              Resume Analysis Results
            </h2>
          </div>

          <ResumeReport
            analysis={resumeAnalysis}
            roleTitle={activeRole.title}
          />
        </section>
      )}
    </div>
  );
}
