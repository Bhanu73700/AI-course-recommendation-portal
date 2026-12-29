"use client";

import * as React from "react";
import Link from "next/link";
import { COURSES } from "@/data/courses";
import { ROLES, getRoleById } from "@/data/roles";
import { useAppStore } from "@/store/useAppStore";
import { recommend } from "@/lib/recommend";
import { RecommendationCard } from "@/components/recommend/RecommendationCard";
import { WhyThis } from "@/components/recommend/WhyThis";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Sparkles,
  LoaderCircle,
  SlidersHorizontal,
  Compass,
  Zap,
  Layers,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import type {
  AIRecommendationInsight,
  Assessment,
  Level,
  Recommendation,
} from "@/types";

type AIInsightState = {
  key: string;
  status: "loading" | "success" | "empty" | "error";
  insights: AIRecommendationInsight[];
};

function isAIRecommendationInsight(
  value: unknown
): value is AIRecommendationInsight {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const insight = value as Record<string, unknown>;
  const isNonEmptyText = (text: unknown) =>
    typeof text === "string" && text.trim().length > 0 && text.length <= 1500;

  return (
    typeof insight.courseId === "string" &&
    isNonEmptyText(insight.matchExplanation) &&
    isNonEmptyText(insight.personalizedAdvantage) &&
    Array.isArray(insight.skillGaps) &&
    insight.skillGaps.length <= 3 &&
    insight.skillGaps.every(
      (skill) => typeof skill === "string" && skill.trim().length > 0 && skill.length <= 120
    ) &&
    isNonEmptyText(insight.nextStep)
  );
}

export default function RecommendationsPage() {
  const { assessment, track, setAssessment } = useAppStore();
  const [activeTab, setActiveTab] = React.useState<"all" | "fastest" | "free" | "projects">("all");
  const [isAdjustOpen, setIsAdjustOpen] = React.useState(false);
  const [aiInsightState, setAIInsightState] = React.useState<AIInsightState | null>(null);
  const aiRequestController = React.useRef<AbortController | null>(null);

  // Fallback assessment if user navigated here directly without taking onboarding
  const effectiveAssessment: Assessment = React.useMemo(() => {
    if (assessment) return assessment;
    return {
      track: track || "web",
      extraTracks: [],
      careerGoal: track === "android" ? "android-developer-junior" : "frontend-developer",
      currentLevel: "Beginner",
      knownSkills: [],
      interests: [],
      hoursPerWeek: 10,
      budgetUSD: 100,
      preferredFormats: ["Video", "Interactive", "Project-based"],
      wantsCertificate: false,
    };
  }, [assessment, track]);

  const activeRole = React.useMemo(() => {
    return getRoleById(effectiveAssessment.careerGoal) || ROLES[0];
  }, [effectiveAssessment.careerGoal]);

  // Adjust preferences temporary form state
  const [tempBudget, setTempBudget] = React.useState(effectiveAssessment.budgetUSD);
  const [tempHours, setTempHours] = React.useState(effectiveAssessment.hoursPerWeek);
  const [tempLevel, setTempLevel] = React.useState<Level>(effectiveAssessment.currentLevel);

  const handleAdjustOpenChange = (open: boolean) => {
    if (open) {
      setTempBudget(effectiveAssessment.budgetUSD);
      setTempHours(effectiveAssessment.hoursPerWeek);
      setTempLevel(effectiveAssessment.currentLevel);
    }
    setIsAdjustOpen(open);
  };

  const handleApplyPreferences = () => {
    setAssessment({
      ...effectiveAssessment,
      budgetUSD: tempBudget,
      hoursPerWeek: tempHours,
      currentLevel: tempLevel,
    });
    setIsAdjustOpen(false);
  };

  // Run deterministic recommendation engine
  const recommendations = React.useMemo(() => {
    return recommend(effectiveAssessment, COURSES, activeRole);
  }, [effectiveAssessment, activeRole]);

  const aiInsightKey = JSON.stringify([effectiveAssessment, activeRole.id]);

  React.useEffect(() => {
    return () => {
      aiRequestController.current?.abort();
      aiRequestController.current = null;
    };
  }, [aiInsightKey]);

  const visibleAIInsightState =
    aiInsightState?.key === aiInsightKey ? aiInsightState : null;
  const aiInsightsByCourseId = React.useMemo(
    () => new Map((visibleAIInsightState?.insights ?? []).map((insight) => [insight.courseId, insight])),
    [visibleAIInsightState?.insights]
  );

  const handleGenerateAIInsights = async () => {
    if (
      aiRequestController.current ||
      recommendations.length === 0 ||
      (visibleAIInsightState?.status === "success")
    ) {
      return;
    }

    const topRecommendations: Recommendation[] = recommendations.slice(0, 5);
    const controller = new AbortController();
    aiRequestController.current = controller;
    setAIInsightState({
      key: aiInsightKey,
      status: "loading",
      insights: [],
    });

    try {
      const response = await fetch("/api/recommendations/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessment: effectiveAssessment,
          role: activeRole,
          recommendations: topRecommendations,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error("AI recommendation request failed.");
      }

      const result: unknown = await response.json();
      if (
        typeof result !== "object" ||
        result === null ||
        !("success" in result) ||
        result.success !== true ||
        !("insights" in result) ||
        !Array.isArray(result.insights) ||
        !result.insights.every(isAIRecommendationInsight)
      ) {
        throw new Error("Invalid AI recommendation response.");
      }

      if (controller.signal.aborted) return;

      const allowedCourseIds = new Set(topRecommendations.map(({ course }) => course.id));
      const seenCourseIds = new Set<string>();
      const insights = result.insights.filter((insight) => {
        if (!allowedCourseIds.has(insight.courseId) || seenCourseIds.has(insight.courseId)) {
          return false;
        }
        seenCourseIds.add(insight.courseId);
        return true;
      });

      setAIInsightState({
        key: aiInsightKey,
        status: insights.length > 0 ? "success" : "empty",
        insights,
      });
    } catch {
      if (
        !controller.signal.aborted
      ) {
        setAIInsightState({
          key: aiInsightKey,
          status: "error",
          insights: [],
        });
      }
    } finally {
      if (aiRequestController.current === controller) {
        aiRequestController.current = null;
      }
    }
  };

  // Tab views
  const filteredRecs = React.useMemo(() => {
    if (activeTab === "fastest") {
      // Sort by shortest duration among high matches
      return [...recommendations]
        .filter((r) => r.score >= 50)
        .sort((a, b) => a.course.durationHours - b.course.durationHours);
    }
    if (activeTab === "free") {
      return recommendations.filter((r) => r.course.priceUSD === 0);
    }
    if (activeTab === "projects") {
      return [...recommendations]
        .filter((r) => (r.course.projectsCount || 0) >= 3)
        .sort((a, b) => (b.course.projectsCount || 0) - (a.course.projectsCount || 0));
    }
    return recommendations;
  }, [recommendations, activeTab]);

  return (
    <div className="space-y-10 pb-8">
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="eyebrow flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5" />
            {assessment ? `A considered shortlist for ${activeRole.title}` : `A sample shortlist for ${activeRole.title}`}
          </div>
          <h1 className="display-title mt-3 max-w-3xl text-4xl leading-tight sm:text-5xl">
            Find the course that moves you forward.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            {assessment
              ? `Ranked for your ${effectiveAssessment.currentLevel} level and ${effectiveAssessment.hoursPerWeek} hours a week. Every match comes with a clear reason.`
              : "Explore how course matching works, then build your profile to personalize this shortlist."}
          </p>
        </div>

        {/* Adjust Preferences Sheet */}
        <Sheet open={isAdjustOpen} onOpenChange={handleAdjustOpenChange}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="h-10 gap-2 self-start rounded-full px-4 text-xs sm:self-center">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Shape my shortlist</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="flex w-80 flex-col justify-between p-6 sm:w-96">
            <div className="space-y-6">
              <SheetHeader className="border-b border-border pb-3 text-left">
                <SheetTitle className="font-serif text-xl">Shape your shortlist</SheetTitle>
              </SheetHeader>

              {/* Budget */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-foreground">Budget Limit ($USD):</span>
                  <span className="font-mono text-accent">
                    {tempBudget === 0 ? "Free Only ($0)" : `$${tempBudget}`}
                  </span>
                </div>
                <Input
                  type="number"
                  min={0}
                  value={tempBudget}
                  onChange={(e) => setTempBudget(Math.max(0, parseInt(e.target.value) || 0))}
                  className="text-xs h-8"
                />
              </div>

              {/* Weekly Hours */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-foreground">Weekly Study Time:</span>
                  <span className="font-mono text-accent">{tempHours} hrs / week</span>
                </div>
                <Slider
                  min={1}
                  max={40}
                  step={1}
                  value={[tempHours]}
                  onValueChange={(val) => setTempHours(val[0])}
                />
              </div>

              {/* Current Level */}
              <div className="space-y-2">
                <span className="font-medium text-xs text-foreground block">
                  Difficulty Level:
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["Beginner", "Intermediate", "Advanced"] as Level[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setTempLevel(lvl)}
                      className={`py-1.5 text-xs rounded-md border text-center transition-colors ${
                        tempLevel === lvl
                          ? "bg-accent text-background border-accent font-medium"
                          : "bg-surface border-border text-muted hover:text-foreground"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Button onClick={handleApplyPreferences} className="w-full text-xs">
              Recompute Matches
            </Button>
          </SheetContent>
        </Sheet>
      </div>

      {!assessment && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-accent/20 bg-accent-soft/45 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs leading-5 text-foreground/80">
            <span className="font-semibold text-foreground">Preview mode.</span> These rankings use starter preferences, not a completed learner profile.
          </p>
          <Link href="/onboarding" className="shrink-0 text-xs font-semibold text-accent hover:underline">
            Personalize my matches <ArrowRight className="ml-1 inline h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      <section className="rounded-[1.5rem] border border-border bg-surface px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="eyebrow">Choose your lens</p>
          </div>
          <div role="group" aria-label="Recommendation focus" className="flex flex-wrap gap-1.5">
        <button
          aria-pressed={activeTab === "all"}
          onClick={() => setActiveTab("all")}
          className={`rounded-full px-3 py-2 text-xs transition-colors flex items-center gap-1.5 ${
            activeTab === "all"
              ? "bg-accent text-background font-semibold"
              : "border border-border bg-surface text-muted hover:text-foreground"
          }`}
        >
          <span>Best fit</span>
        </button>

        <button
          aria-pressed={activeTab === "fastest"}
          onClick={() => setActiveTab("fastest")}
          className={`rounded-full px-3 py-2 text-xs transition-colors flex items-center gap-1.5 ${
            activeTab === "fastest"
              ? "bg-accent text-background font-semibold"
              : "border border-border bg-surface text-muted hover:text-foreground"
          }`}
        >
          <Zap className="h-3 w-3" />
          <span>Quickest</span>
        </button>

        <button
          aria-pressed={activeTab === "free"}
          onClick={() => setActiveTab("free")}
          className={`rounded-full px-3 py-2 text-xs transition-colors flex items-center gap-1.5 ${
            activeTab === "free"
              ? "bg-accent text-background font-semibold"
              : "border border-border bg-surface text-muted hover:text-foreground"
          }`}
        >
          <CheckCircle2 className="h-3 w-3" />
          <span>Free</span>
        </button>

        <button
          aria-pressed={activeTab === "projects"}
          onClick={() => setActiveTab("projects")}
          className={`rounded-full px-3 py-2 text-xs transition-colors flex items-center gap-1.5 ${
            activeTab === "projects"
              ? "bg-accent text-background font-semibold"
              : "border border-border bg-surface text-muted hover:text-foreground"
          }`}
        >
          <Layers className="h-3 w-3" />
          <span>Hands-on</span>
        </button>
          </div>
        </div>
      </section>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="eyebrow">Your course shortlist</p>
          <p className="mt-1 text-xs text-muted">{filteredRecs.length} courses, sorted by your selected focus.</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 gap-2 self-start rounded-full px-4 text-xs sm:self-center"
          onClick={() => void handleGenerateAIInsights()}
          disabled={
            recommendations.length === 0 ||
            visibleAIInsightState?.status === "loading" ||
            visibleAIInsightState?.status === "success"
          }
        >
          {visibleAIInsightState?.status === "loading" ? (
            <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          {visibleAIInsightState?.status === "success"
            ? "Insights ready"
            : visibleAIInsightState?.status === "error" ||
                visibleAIInsightState?.status === "empty"
              ? "Retry AI Insights"
              : visibleAIInsightState?.status === "loading"
                ? "Analyzing..."
                : "Generate AI Insights"}
        </Button>
      </div>

      {visibleAIInsightState && (
        <p
          aria-live="polite"
          className={`-mt-6 text-xs ${
            visibleAIInsightState.status === "error"
              ? "text-danger"
              : "text-muted"
          }`}
        >
          {visibleAIInsightState.status === "loading" &&
            "Analyzing your learning profile..."}
          {visibleAIInsightState.status === "success" &&
            `AI insights are ready for ${visibleAIInsightState.insights.length} course${visibleAIInsightState.insights.length === 1 ? "" : "s"}.`}
          {visibleAIInsightState.status === "empty" &&
            "No course insights were returned. Please try again."}
          {visibleAIInsightState.status === "error" &&
            "AI insights couldn’t be generated right now. Check your connection and retry."}
        </p>
      )}

      {/* Ranked List */}
      {filteredRecs.length > 0 ? (
        <div className="space-y-4">
          {filteredRecs.map((rec, index) => (
            <RecommendationCard
              key={rec.course.id}
              recommendation={rec}
              rank={index + 1}
              featured={index === 0 && activeTab === "all"}
              aiInsight={aiInsightsByCourseId.get(rec.course.id)}
            />
          ))}
        </div>
      ) : (
        <div className="p-12 text-center rounded-card border border-dashed border-border bg-surface space-y-3">
          <Compass className="h-8 w-8 text-muted mx-auto" />
          <h3 className="font-semibold text-sm text-foreground">No matches for current criteria</h3>
          <p className="text-xs text-muted max-w-sm mx-auto">
            Try adjusting your budget or weekly hours in the &quot;Adjust Preferences&quot; panel.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setActiveTab("all")}
            className="text-xs"
          >
            Show All Recommendations
          </Button>
        </div>
      )}

      <div className="border-t border-border pt-5">
        <WhyThis />
      </div>
    </div>
  );
}
