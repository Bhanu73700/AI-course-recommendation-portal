import Link from "next/link";
import { TrackPicker } from "@/components/track/TrackPicker";
import { Button } from "@/components/ui/button";
import { COURSES } from "@/data/courses";
import { TRACKS } from "@/data/skills";
import { ROLES } from "@/data/roles";
import {
  ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, Compass,
  GraduationCap, Layers, Map, Sparkles, Target,
} from "lucide-react";

const learningSteps = [
  { icon: Target, title: "Find your skill gaps", description: "Compare your skills with your target role.", href: "/skill-gap" },
  { icon: BookOpen, title: "Discover relevant courses", description: "Compare course content, cost, and time.", href: "/courses" },
  { icon: Map, title: "Follow a career roadmap", description: "Turn your goal into achievable milestones.", href: "/roadmap" },
];

export default function HomePage() {
  return (
    <div className="space-y-12 sm:space-y-16">
      <section className="home-hero relative isolate overflow-hidden rounded-[28px] border border-border px-6 py-10 sm:px-10 sm:py-14 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12 lg:px-14 lg:py-16">
        <div className="relative z-10">
          <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-accent">
            <Compass className="h-5 w-5" /> Your next step starts here
          </div>
          <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-tightest sm:text-5xl lg:text-6xl">
            Learn what matters.
            <span className="mt-2 block text-accent">Build your future.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
            Discover courses that fit your skills, budget and career goals. Get a personalized path from where you are to where you want to be.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="gap-2 shadow-lg shadow-indigo-500/20">
              <Link href="/onboarding">Find my learning path <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-background gap-2">
              <Link href="/courses">Explore courses <ArrowUpRight className="h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3 border-t border-border pt-5">
            <div><p className="text-xl font-semibold">{COURSES.length}</p><p className="text-xs text-muted">Curated courses</p></div>
            <div><p className="text-xl font-semibold">{TRACKS.length}</p><p className="text-xs text-muted">Learning tracks</p></div>
            <div><p className="text-xl font-semibold">{ROLES.length}</p><p className="text-xs text-muted">Career roles</p></div>
          </div>
        </div>

        <div className="relative z-10 mt-10 lg:mt-0">
          <div className="rounded-2xl border border-border bg-background p-5 shadow-xl shadow-indigo-950/10 sm:p-7">
            <div className="flex items-center gap-3 border-b border-border pb-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent text-white">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Your personal learning plan</h2>
                <p className="text-sm text-muted">From a career goal to your next course.</p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {learningSteps.map((step) => (
                <Link key={step.title} href={step.href} className="group flex items-center gap-4 rounded-xl border border-border bg-surface px-4 py-4 transition hover:border-accent">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <step.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{step.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{step.description}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent" />
                </Link>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-2 rounded-lg bg-accent-soft px-3 py-2.5 text-xs font-medium text-accent">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Every recommendation includes an explanation.
            </div>
          </div>
        </div>
      </section>

      <section id="learning-tracks" className="space-y-5 scroll-mt-24">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Choose your learning track</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">Select a primary interest and any secondary tracks to personalize your assessment.</p>
          </div>
          <Link href="/courses" className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-accent hover:underline sm:self-auto">
            Browse all courses <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <TrackPicker />
      </section>

      <section className="grid gap-4 border-t border-border pt-8 sm:grid-cols-3">
        {[
          { icon: Sparkles, title: "Recommendations you can trust", text: "Compare courses using transparent match scores tailored to your preferences." },
          { icon: Target, title: "Focus on missing skills", text: "Identify gaps in your knowledge and find courses that help close them." },
          { icon: Layers, title: "Keep learning organized", text: "Save courses, follow a roadmap and track your progress in one place." },
        ].map((feature) => (
          <div key={feature.title} className="rounded-card border border-border bg-background p-6">
            <feature.icon className="mb-4 h-6 w-6 text-accent" />
            <h3 className="text-base font-semibold">{feature.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{feature.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
