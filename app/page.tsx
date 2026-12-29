import Link from "next/link";
import { TrackPicker } from "@/components/track/TrackPicker";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  Map,
  Sparkles,
  Target,
} from "lucide-react";

const learningSteps = [
  {
    index: "01",
    icon: Target,
    title: "Know your starting point",
    description: "See which strengths you already bring, and which skills matter for your next role.",
    href: "/skill-gap",
    action: "Map your skills",
  },
  {
    index: "02",
    icon: BookOpen,
    title: "Choose with confidence",
    description: "Find courses that respect your time, budget, learning style, and career direction.",
    href: "/recommendations",
    action: "See your matches",
  },
  {
    index: "03",
    icon: Map,
    title: "Make the move",
    description: "Follow a thoughtful sequence of milestones, projects, and skills toward your goal.",
    href: "/roadmap",
    action: "Explore a roadmap",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-20 pb-8 sm:space-y-28">
      <section className="atlas-hero relative isolate overflow-hidden rounded-[2rem] border border-border/80 px-6 py-10 sm:px-10 sm:py-14 lg:grid lg:min-h-[590px] lg:grid-cols-[1fr_0.92fr] lg:items-center lg:gap-6 lg:px-14">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-surface px-3 py-1.5 text-xs font-semibold text-accent">
            <Compass className="h-4 w-4" />
            A more human way to find your next step
          </div>
          <h1 className="display-title text-[3.4rem] leading-[0.98] sm:text-6xl lg:text-[5.1rem]">
            Your next
            <span className="block italic text-accent dark:text-[#D98A94]">chapter starts</span>
            with a good path.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
            Make a career move with a plan that starts with your skills, fits the life you have, and points toward the work you want.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="h-12 gap-2 rounded-full px-6 shadow-lg shadow-accent/15">
              <Link href="/onboarding" className="atlas-hero-cta">
                Build my learning path <ArrowRight className="atlas-hero-cta-arrow atlas-hero-cta-arrow--forward h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="h-12 gap-2 rounded-full px-5">
              <Link href="/courses" className="atlas-hero-cta">
                Browse the atlas <ArrowUpRight className="atlas-hero-cta-arrow atlas-hero-cta-arrow--diagonal h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="relative mx-auto mt-10 h-[330px] w-full max-w-[500px] sm:h-[390px] lg:mt-0 lg:h-[470px]">
          <div className="atlas-grid pointer-events-none absolute inset-3 rounded-[48%] opacity-40" aria-hidden="true" />
          <div className="atlas-orbit pointer-events-none absolute left-[13%] top-[13%] h-[74%] w-[74%] rounded-full border border-accent/15" aria-hidden="true" />
          <div className="atlas-orbit pointer-events-none absolute left-[24%] top-[23%] h-[53%] w-[53%] rounded-full border border-accent/15" aria-hidden="true" />
          <svg
            viewBox="0 0 480 430"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <mask id="atlas-route-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="480" height="430">
                <rect width="480" height="430" fill="black" />
                <path
                  d="M60 300C115 270 130 225 182 225C230 225 244 120 300 120C350 120 378 200 440 200"
                  pathLength="1"
                  stroke="white"
                  strokeDasharray="1"
                  strokeDashoffset="1"
                  strokeLinecap="round"
                  strokeWidth="8"
                  className="atlas-route-reveal"
                />
              </mask>
            </defs>
            <path
              d="M60 300C115 270 130 225 182 225C230 225 244 120 300 120C350 120 378 200 440 200"
              stroke="currentColor"
              strokeDasharray="5 8"
              strokeLinecap="round"
              strokeWidth="2"
              mask="url(#atlas-route-mask)"
              className="atlas-route text-accent/60"
            />
          </svg>

          <div className="atlas-stop absolute inset-0 pointer-events-none">
            <div className="atlas-node atlas-node--start pointer-events-auto absolute flex h-12 w-12 items-center justify-center rounded-full bg-accent text-background dark:bg-[#D98A94] dark:text-[#141414]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="atlas-label atlas-label--start absolute left-[0%] top-[83%] rounded-lg border border-border/80 bg-surface px-3 py-2 shadow-sm pointer-events-auto">
              <p className="eyebrow text-[9px]">You are here</p>
              <p className="mt-0.5 text-xs font-semibold">Your skills today</p>
            </div>
          </div>
          <div className="atlas-stop absolute inset-0 pointer-events-none">
            <div className="atlas-node atlas-node--sparkle pointer-events-auto absolute flex h-11 w-11 items-center justify-center rounded-full border border-accent/20 bg-surface text-accent shadow-md">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="atlas-label atlas-label--sparkle absolute left-[31%] top-[60%] rounded-lg border border-border/80 bg-surface px-3 py-2 shadow-sm pointer-events-auto">
              <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">Your next skill</p>
              <p className="mt-0.5 text-xs font-semibold">A focused first step</p>
            </div>
          </div>
          <div className="atlas-stop absolute inset-0 pointer-events-none">
            <div className="atlas-node atlas-node--book pointer-events-auto absolute flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-accent">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="atlas-label atlas-label--book absolute left-[52%] top-[7%] rounded-lg border border-border/80 bg-surface px-3 py-2 shadow-sm pointer-events-auto">
              <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">Good-fit learning</p>
              <p className="mt-0.5 text-xs font-semibold">Courses that make sense</p>
            </div>
          </div>
          <div className="atlas-stop absolute inset-0 pointer-events-none">
            <div className="atlas-node atlas-node--target pointer-events-auto absolute flex h-12 w-12 items-center justify-center rounded-full bg-accent text-background shadow-md">
              <Target className="h-5 w-5" />
            </div>
            <div className="atlas-label atlas-label--target absolute right-0 top-[56%] rounded-lg border border-border/80 bg-surface px-3 py-2 shadow-sm pointer-events-auto">
              <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">Where you are going</p>
              <p className="mt-0.5 text-xs font-semibold">A role you can grow into</p>
            </div>
          </div>

          <div className="absolute bottom-[5%] right-[21%] flex items-center gap-2 rounded-full border border-border/80 bg-surface px-3 py-2 text-[10px] font-medium text-muted shadow-sm">
            <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
            A path shaped around you
          </div>
        </div>
      </section>

      <section className="home-reveal home-reveal--later grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
        <div className="max-w-sm">
          <p className="eyebrow">From “maybe” to momentum</p>
          <h2 className="display-title mt-3 text-4xl leading-tight sm:text-5xl">
            A career change, in clear steps.
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            Good learning is not a longer to-do list. It is the right next move, in the right order.
          </p>
          <Link href="/roadmap" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline">
            See how the path comes together <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid border-y border-border sm:grid-cols-3">
          {learningSteps.map((step, index) => (
            <Link
              key={step.index}
              href={step.href}
              className={`group py-6 sm:px-5 sm:py-7 ${index > 0 ? "border-t border-border sm:border-l sm:border-t-0" : ""}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted">{step.index} / 03</span>
                <step.icon className="h-5 w-5 text-accent transition-transform group-hover:-translate-y-1" />
              </div>
              <h3 className="mt-8 text-xl leading-snug">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{step.description}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                {step.action} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="learning-tracks" className="home-reveal home-reveal--last scroll-mt-28">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="eyebrow">Choose a direction, not a forever-decision</p>
            <h2 className="display-title mt-2 text-4xl leading-tight sm:text-5xl">What are you curious about?</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Start with a track that feels close. You can change your mind and add interests later.
            </p>
          </div>
          <Link href="/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
            Browse all courses <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <TrackPicker />
      </section>

    </div>
  );
}
