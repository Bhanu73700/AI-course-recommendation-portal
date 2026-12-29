"use client";

import * as React from "react";
import Link from "next/link";
import { COURSES, getCourseById } from "@/data/courses";
import { ROLES, getRoleById } from "@/data/roles";
import { useAppStore } from "@/store/useAppStore";
import { recommend } from "@/lib/recommend";
import { analyzeSkillGap } from "@/lib/skillGap";
import { CourseCard } from "@/components/courses/CourseCard";
import { ScoreRing } from "@/components/courses/ScoreRing";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Clock3,
  Compass,
  Sparkles,
  Target,
} from "lucide-react";

export default function DashboardPage() {
  const { track, assessment, knownSkills, progress, wishlist, hasHydrated } = useAppStore();
  const progressEntries = Object.values(progress);
  const inProgressCourses = progressEntries.filter((entry) => entry.status === "in-progress");
  const completedCourses = progressEntries.filter((entry) => entry.status === "completed");
  const totalHoursLogged = progressEntries.reduce((total, entry) => total + (entry.hoursLogged || 0), 0);

  const activeRole = React.useMemo(() => {
    const roleId = assessment?.careerGoal || (track === "android" ? "android-developer-junior" : "frontend-developer");
    return getRoleById(roleId) || ROLES[0];
  }, [assessment, track]);

  const skillAnalysis = React.useMemo(
    () => analyzeSkillGap(knownSkills, activeRole, COURSES),
    [knownSkills, activeRole]
  );
  const topRecommendations = React.useMemo(
    () => assessment ? recommend(assessment, COURSES, activeRole).slice(0, 3) : [],
    [assessment, activeRole]
  );
  const nextSkill = skillAnalysis.missing[0];

  if (!hasHydrated) {
    return (
      <div className="space-y-6">
        <div className="h-4 w-36 animate-pulse rounded bg-surface" />
        <div className="h-56 animate-pulse rounded-[1.75rem] bg-surface" />
        <div className="h-32 animate-pulse rounded-[1.25rem] bg-surface" />
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-8">
      <header className="flex flex-col justify-between gap-5 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Your learning dispatch</p>
          <h1 className="display-title mt-2 text-4xl leading-tight sm:text-5xl">A good day to move forward.</h1>
          <p className="mt-2 text-sm text-muted">
            {assessment
              ? <>A clear view of your next step toward <span className="font-semibold text-foreground">{activeRole.title}</span>.</>
              : "Start with a direction, then see the next steps that fit."}
          </p>
        </div>
        <Link href="/onboarding">
          <Button variant="secondary" className="h-10 gap-2 rounded-full px-4">
            <Compass className="h-4 w-4" />
            {assessment ? "Refresh my path" : "Set a career direction"}
          </Button>
        </Link>
      </header>

      <section className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-accent px-6 py-7 text-background sm:px-9 sm:py-9">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-background/80">
              <Sparkles className="h-4 w-4" />
              {assessment ? "Your next best move" : "Start with a direction"}
            </div>
            <h2 className="display-title mt-4 max-w-xl text-3xl leading-tight text-background sm:text-4xl">
              {assessment
                ? nextSkill
                  ? `Build confidence in ${nextSkill.name}.`
                  : "Turn your skills into a portfolio story."
                : "Let’s find a learning path that feels like yours."}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-background/80">
              {assessment
                ? nextSkill
                  ? `${nextSkill.name} is one of the most important skills for ${activeRole.title}. A focused course can help close this gap.`
                  : `Your skills align well with ${activeRole.title}. Choose a project and show what you can do.`
                : "A short assessment turns your goals, current skills, study time, and budget into useful course matches."}
            </p>
            <Link href={assessment ? (nextSkill ? "/skill-gap" : "/roadmap") : "/onboarding"}>
              <Button className="mt-6 h-11 gap-2 rounded-full bg-background px-5 text-accent hover:bg-surface dark:bg-button dark:text-button-foreground dark:hover:bg-button-hover">
                {assessment ? (nextSkill ? "Explore this skill gap" : "Open my career map") : "Build my learning path"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="pointer-events-none absolute -right-10 -top-20 h-80 w-80 rounded-full border border-white/10" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-1 -top-10 h-56 w-56 rounded-full border border-white/10" aria-hidden="true" />
          <div className="pointer-events-none absolute bottom-0 right-[18%] h-32 w-32 rounded-full bg-background/10 blur-2xl" aria-hidden="true" />
        </div>

        <div className="flex flex-col justify-between rounded-[1.75rem] border border-border bg-surface p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Role readiness</p>
              <h2 className="mt-2 text-xl leading-snug">{assessment ? activeRole.title : "Choose a destination"}</h2>
              <p className="mt-1 text-xs text-muted">
                {assessment ? "Your current skill coverage" : "Take the assessment to personalize this view"}
              </p>
            </div>
            {assessment ? (
              <ScoreRing score={skillAnalysis.readinessPercent} size="lg" />
            ) : (
              <span className="flex h-[68px] w-[68px] items-center justify-center rounded-full border border-dashed border-border text-[10px] font-semibold text-muted">
                Not set
              </span>
            )}
          </div>
          <div className="mt-8">
            {assessment ? (
              <>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="text-muted">{skillAnalysis.have.length} skills covered</span>
                  <span className="font-mono font-semibold text-foreground">{skillAnalysis.readinessPercent}%</span>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-background"
                  role="progressbar"
                  aria-label={`Readiness for ${activeRole.title}`}
                  aria-valuenow={skillAnalysis.readinessPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${skillAnalysis.readinessPercent}%` }} />
                </div>
              </>
            ) : (
              <p className="text-xs leading-5 text-muted">
                Your skill coverage will appear here after you choose a goal and complete the assessment.
              </p>
            )}
            <Link href="/skill-gap" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline">
              See your skill profile <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <details className="border-y border-border py-3">
        <summary className="text-sm font-medium text-foreground">
          View learning summary
          <span className="ml-2 text-xs font-normal text-muted">{inProgressCourses.length} courses in progress</span>
        </summary>
        <section aria-label="Learning overview" className="grid grid-cols-2 gap-y-5 pt-5 sm:grid-cols-4">
          {[
            { label: "Courses in progress", value: inProgressCourses.length, icon: BookOpen },
            { label: "Courses completed", value: completedCourses.length, icon: CheckCircle2 },
            { label: "Hours you have logged", value: `${totalHoursLogged} hrs`, icon: Clock3 },
            { label: "Saved for later", value: wishlist.length, icon: Bookmark },
          ].map((stat, index) => (
            <div key={stat.label} className={`${index > 0 ? "sm:border-l sm:border-border sm:pl-6" : ""}`}>
              <p className="flex items-center gap-2 text-[11px] text-muted">
                <stat.icon className="h-3.5 w-3.5 text-accent" />
                {stat.label}
              </p>
              <p className="mt-1 font-serif text-3xl font-semibold tracking-tight">{stat.value}</p>
            </div>
          ))}
        </section>
      </details>

      <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Keep your momentum</p>
              <h2 className="mt-2 text-2xl">Currently learning</h2>
            </div>
            <Link href="/progress" className="shrink-0 text-xs font-semibold text-accent hover:underline">
              Learning log <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" />
            </Link>
          </div>
          {inProgressCourses.length > 0 ? (
            <div className="divide-y divide-border border-y border-border">
              {inProgressCourses.slice(0, 4).map((entry) => {
                const course = getCourseById(entry.courseId);
                if (!course) return null;
                return (
                  <div key={entry.courseId} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{course.provider}</p>
                      <Link href={`/courses/${course.id}`} className="mt-1 block font-serif text-lg leading-snug hover:text-accent">
                        {course.title}
                      </Link>
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${entry.percent}%` }} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-4 sm:w-24 sm:flex-col sm:items-end sm:gap-1">
                      <span className="font-mono text-sm font-semibold">{entry.percent}%</span>
                      <span className="text-[10px] text-muted">{entry.hoursLogged} hrs logged</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="border-y border-border py-8">
              <p className="max-w-md text-sm leading-6 text-muted">
                Your learning log is ready when you are. Choose a course to start tracking progress here.
              </p>
              <Link href="/courses" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline">
                Find a course <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>

        <div>
          <div className="mb-5">
            <p className="eyebrow">Make room for learning</p>
            <h2 className="mt-2 text-2xl">A pace that fits your week</h2>
          </div>
          <div className="rounded-[1.5rem] border border-border bg-surface p-6 sm:p-7">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm text-muted">Your study commitment</p>
                <p className="mt-1 font-serif text-4xl font-semibold">
                  {assessment ? assessment.hoursPerWeek : "Not set"}
                  {assessment && <span className="ml-2 text-base font-normal text-muted">hours / week</span>}
                </p>
              </div>
              <Clock3 className="mb-1 h-6 w-6 text-accent" />
            </div>
            <p className="mt-4 max-w-sm text-xs leading-5 text-muted">
              {assessment
                ? "Your recommendations and roadmap use this weekly pace. Adjust it any time if life gets busy."
                : "Set your weekly study time in the assessment so your recommendations fit your schedule."}
            </p>
            <Link href={assessment ? "/roadmap" : "/onboarding"} className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline">
              {assessment ? "See your learning timeline" : "Set my study pace"} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {topRecommendations.length > 0 && (
        <section>
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Chosen for your direction</p>
              <h2 className="mt-2 text-2xl">A few good places to begin</h2>
              <p className="mt-1 text-sm text-muted">Course matches for {activeRole.title}.</p>
            </div>
            <Link href="/recommendations" className="hidden shrink-0 text-xs font-semibold text-accent hover:underline sm:inline-flex sm:items-center sm:gap-1">
              See all matches <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {topRecommendations.map((recommendation) => (
              <CourseCard key={recommendation.course.id} course={recommendation.course} matchScore={recommendation.score} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
