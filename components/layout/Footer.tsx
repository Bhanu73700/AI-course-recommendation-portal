import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface px-4 py-10 text-xs text-muted sm:px-7 lg:px-10">
      <div className="mx-auto flex max-w-content flex-col items-start justify-between gap-8 md:flex-row md:items-end">
        <div className="max-w-md space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-serif text-lg font-semibold tracking-tight text-accent">CourseAI</span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-accent">The Learning Atlas</span>
          </div>
          <p className="text-xs leading-relaxed text-muted">
            A thoughtful route from the skills you have to the work you want to do.
          </p>
          <p className="pt-1 text-[10px] leading-relaxed text-muted/80">
            Course details, providers, and prices are illustrative sample data for project demonstration.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex max-w-2xl flex-wrap gap-x-5 gap-y-3 text-xs text-foreground">
          <Link href="/about" className="transition-colors hover:text-accent">
            How Scoring Works
          </Link>
          <Link href="/courses" className="transition-colors hover:text-accent">
            Course Catalog
          </Link>
          <Link href="/recommendations" className="transition-colors hover:text-accent">
            Recommendations
          </Link>
          <Link href="/skill-gap" className="transition-colors hover:text-accent">
            Skill Gap
          </Link>
          <Link href="/roadmap" className="transition-colors hover:text-accent">
            Career Roadmap
          </Link>
          <Link href="/resume" className="transition-colors hover:text-accent">
            Resume Analyzer
          </Link>
          <Link href="/assistant" className="transition-colors hover:text-accent">
            AI Assistant
          </Link>
        </nav>
      </div>
    </footer>
  );
}
