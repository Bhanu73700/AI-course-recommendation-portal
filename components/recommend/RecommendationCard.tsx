"use client";

import Link from "next/link";
import type { AIRecommendationInsight, Recommendation } from "@/types";
import { ScoreRing } from "@/components/courses/ScoreRing";
import { ScoreBreakdownBar } from "./ScoreBreakdownBar";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatHours, formatNumber, formatUSD } from "@/lib/utils";
import {
  CheckCircle2,
  AlertTriangle,
  Heart,
  Star,
  Clock,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

interface RecommendationCardProps {
  recommendation: Recommendation;
  rank: number;
  featured?: boolean;
  aiInsight?: AIRecommendationInsight;
}

export function RecommendationCard({ recommendation, rank, featured = false, aiInsight }: RecommendationCardProps) {
  const { course, score, breakdown, reasons, warnings, fillsSkills } = recommendation;
  const { wishlist, toggleWishlist, hasHydrated } = useAppStore();

  const isSaved = hasHydrated ? wishlist.includes(course.id) : false;

  return (
    <article className={`relative rounded-[1.5rem] border border-border/80 bg-surface p-5 text-left transition-colors hover:border-accent/40 sm:p-6 ${
      featured ? "bg-accent-soft/35 ring-1 ring-accent/10 shadow-sm" : ""
    }`}>
      <div className="flex flex-col items-start justify-between gap-4 border-b border-border/70 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className={`mt-0.5 flex h-9 min-w-9 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-semibold ${
            featured ? "border-accent bg-accent text-background" : "border-border bg-surface text-muted"
          }`}>
            {String(rank).padStart(2, "0")}
          </span>

          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              {featured && <span className="eyebrow mr-1 text-[9px]">Best fit</span>}
              <span className="font-semibold text-xs text-foreground">{course.provider}</span>
              <span className="text-muted text-xs">·</span>
              <span className="text-xs text-muted font-mono">{course.subGroup}</span>
              <Badge variant="outline" className="text-[10px] py-0 px-2">
                {course.level}
              </Badge>
            </div>

            <Link href={`/courses/${course.id}`} className="hover:text-accent transition-colors">
              <h3 className={`font-serif font-semibold text-foreground leading-snug ${featured ? "text-xl sm:text-2xl" : "text-base sm:text-lg"}`}>
                {course.title}
              </h3>
            </Link>
          </div>
        </div>

        {/* Score Ring & Wishlist */}
        <div className="flex items-center gap-3 self-end sm:self-center flex-shrink-0">
          <ScoreRing score={score} size="md" showLabel={true} />

          <Button
            variant="ghost"
            size="icon"
            onClick={() => toggleWishlist(course.id)}
            className="h-9 w-9 text-muted hover:text-foreground"
            aria-label="Save to wishlist"
          >
            <Heart className={`h-4 w-4 ${isSaved ? "fill-accent text-accent" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Meta Specs (Rating, duration, price) */}
      <div className="flex flex-wrap items-center gap-4 border-b border-border/50 py-3 text-xs text-muted">
        <div className="flex items-center gap-1 text-accent font-medium">
          <Star className="h-3.5 w-3.5 fill-current" />
          <span>{course.rating.toFixed(1)}</span>
          <span className="text-muted font-normal text-[11px]">({formatNumber(course.ratingCount)})</span>
        </div>
        <div className="flex items-center gap-1 font-mono">
          <Clock className="h-3 w-3" />
          <span>{formatHours(course.durationHours)}</span>
        </div>
        <div className="font-semibold text-foreground font-mono">
          {formatUSD(course.priceUSD)}
        </div>
        <span className="text-muted">·</span>
        <span>{course.format}</span>
        {course.hasCertificate && <span>· Certificate</span>}
      </div>

      <div className="space-y-2 py-4">
        <p className="eyebrow">Why this is a fit</p>
        {reasons.slice(0, 1).map((reason, i) => (
          <div key={i} className="flex items-start gap-2 text-xs text-foreground/90">
            <CheckCircle2 className="h-3.5 w-3.5 text-success flex-shrink-0 mt-0.5" />
            <span>{reason}</span>
          </div>
        ))}
      </div>

      {aiInsight && (
        <section className="mb-4 space-y-3 rounded-xl border border-accent/20 bg-accent-soft/30 p-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <p className="eyebrow text-accent">CourseAI Insights</p>
          </div>

          <div className="space-y-1">
            <p className="text-[11px] font-semibold text-foreground">Why this course suits you</p>
            <p className="text-xs leading-5 text-foreground/80">{aiInsight.matchExplanation}</p>
          </div>

          <div className="space-y-1">
            <p className="text-[11px] font-semibold text-foreground">Your personal advantage</p>
            <p className="text-xs leading-5 text-foreground/80">{aiInsight.personalizedAdvantage}</p>
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold text-foreground">Skills to improve</p>
            {aiInsight.skillGaps.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {aiInsight.skillGaps.map((skill) => (
                  <Badge key={skill} variant="accent" className="text-[10px]">
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted">No specific skill gaps identified.</p>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-[11px] font-semibold text-foreground">Recommended next step</p>
            <p className="text-xs leading-5 text-foreground/80">{aiInsight.nextStep}</p>
          </div>
        </section>
      )}

      <details className="border-t border-border/60 py-3">
        <summary className="text-sm font-semibold text-accent">
          More match details
        </summary>
        <div className="mt-3 space-y-3">
          {reasons.slice(1).length > 0 && (
            <div className="space-y-2">
              {reasons.slice(1).map((reason, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-foreground/90">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                  <span>{reason}</span>
                </div>
              ))}
            </div>
          )}

          {warnings.length > 0 && (
            <div className="space-y-1.5">
            {warnings.map((warning, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-warning bg-warning/5 border border-warning/20 p-2 rounded-md">
                <AlertTriangle className="h-3.5 w-3.5 text-warning flex-shrink-0 mt-0.5" />
                <span>{warning}</span>
              </div>
            ))}
            </div>
          )}

          {fillsSkills.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-muted">Skills this course adds:</span>
              {fillsSkills.map((sk) => (
                <span
                  key={sk}
                  className="rounded-full border border-accent/20 bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent"
                >
                  +{sk}
                </span>
              ))}
            </div>
          )}

          <div className="border-t border-border/50 pt-3">
            <ScoreBreakdownBar breakdown={breakdown} score={score} />
          </div>
        </div>
      </details>

      {/* Action Buttons */}
      <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-3">
        <Link href={`/courses/${course.id}`}>
          <Button variant="secondary" size="sm" className="text-xs h-8 gap-1">
            <span>Course Details</span>
            <ArrowUpRight className="h-3 w-3" />
          </Button>
        </Link>

        <a
          href={course.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-accent hover:underline flex items-center gap-1 font-medium"
        >
          <span>Provider Page</span>
          <ArrowUpRight className="h-3 w-3" />
        </a>
      </div>
    </article>
  );
}
