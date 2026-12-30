import { Course, ResumeAnalysis, Role } from "@/types";
import { SKILLS_MASTER } from "@/data/skills";

const ACTION_VERBS = [
  "built",
  "developed",
  "architected",
  "engineered",
  "implemented",
  "designed",
  "optimized",
  "deployed",
  "spearheaded",
  "reduced",
  "increased",
  "created",
  "automated",
  "maintained",
  "refactored",
  "integrated",
  "led",
  "scaled",
];

const AMBIGUOUS_ALIASES = new Set([
  "next",
  "components",
  "lambdas",
  "generics",
  "release",
  "services",
  "activity",
  "room",
  "rest",
  "ml",
  "di",
  "js",
  "ts",
  "node",
  "compose",
  "grid",
  "perf",
]);

export function extractSkillsFromText(text: string): string[] {
  // Remove URLs so a GitHub link alone does not count as Git experience.
  const normalized = text
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\bwww\.\S+/g, " ");

  const detectedSlugs = new Set<string>();

  for (const item of SKILLS_MASTER) {
    const candidates = [
      item.slug,
      item.name,
      ...item.aliases.filter(
        (alias) => !AMBIGUOUS_ALIASES.has(alias.toLowerCase().trim()),
      ),
    ];

    for (const candidate of candidates) {
      const term = candidate.toLowerCase().trim();

      if (!term) continue;

      const regex = new RegExp(
        `(^|[^a-z0-9])${escapeRegExp(term)}(?=$|[^a-z0-9])`,
        "i",
      );

      if (regex.test(normalized)) {
        detectedSlugs.add(item.slug);
        break;
      }
    }
  }

  return Array.from(detectedSlugs);
}

function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function analyzeResumeText(
  text: string,
  targetRole: Role,
  allCourses: Course[],
): ResumeAnalysis {
  const normalized = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // 1. Detect sections
  const hasEducation =
    /(education|academics|university|college|bachelor|master|degree|gpa)/i.test(
      normalized,
    );
  const hasExperience =
    /(experience|employment|work history|internship|roles|career)/i.test(
      normalized,
    );
  const hasProjects =
    /(projects|portfolio|personal projects|open source|capstone)/i.test(
      normalized,
    );
  const hasSkills =
    /(skills|technical skills|proficiencies|technologies|tools|stack)/i.test(
      normalized,
    );

  // 2. Signals
  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text);
  const hasGithubOrLinks =
    /(github\.com|gitlab\.com|linkedin\.com|https?:\/\/|portfolio)/i.test(text);
  const hasQuantifiedMetrics =
    /\b\d+(\.\d+)?%|\b\d+x\b|\b\$\d+|\b\d+\s*(users|clients|ms|seconds|fps|stars|downloads|hours)\b/i.test(
      text,
    );

  let actionVerbsCount = 0;
  for (const verb of ACTION_VERBS) {
    const r = new RegExp(`\\b${verb}\\b`, "gi");
    const matches = text.match(r);
    if (matches) actionVerbsCount += matches.length;
  }

  // 3. Extract skills
  const detectedSkills = extractSkillsFromText(text);
  const detectedSet = new Set(detectedSkills);

  // 4. Score Checklist (Total: 100 points)
  const checklist = [
    {
      item: "Contact Info & Email Provided",
      passed: hasEmail,
      points: 10,
      tip: "Include a professional email address at the top.",
    },
    {
      item: "Portfolio or GitHub Profile Link",
      passed: hasGithubOrLinks,
      points: 15,
      tip: "Link to your GitHub profile or live project demonstrations.",
    },
    {
      item: "Projects Section with Real Applications",
      passed: hasProjects,
      points: 15,
      tip: "Detail 2-3 substantial projects showcasing relevant technologies.",
    },
    {
      item: "Quantified Metrics and Impact (%, numbers, scale)",
      passed: hasQuantifiedMetrics,
      points: 15,
      tip: "Include measurable outcomes (e.g. 'Reduced load times by 35%').",
    },
    {
      item: "Strong Action Verbs in Bullet Points",
      passed: actionVerbsCount >= 3,
      points: 15,
      tip: "Start bullets with strong impact verbs like 'Architected', 'Deployed', or 'Optimized'.",
    },
    {
      item: "Core Technical Skills for Target Role",
      passed: detectedSkills.length >= 4,
      points: 15,
      tip: "Explicitly highlight foundational languages and frameworks.",
    },
    {
      item: "Optimal Resume Length (200-800 words)",
      passed: wordCount >= 180 && wordCount <= 900,
      points: 15,
      tip: "Keep resume concise and focused, ideally 1-page.",
    },
  ];

  const totalScore = checklist.reduce(
    (sum, item) => sum + (item.passed ? item.points : 0),
    0,
  );

  // 5. Weighted role match and skill gaps
  const matchedSkills: string[] = [];
  const gapsVersusRole: string[] = [];

  let totalRequiredWeight = 0;
  let matchedWeight = 0;

  for (const req of targetRole.requiredSkills) {
    totalRequiredWeight += req.weight;

    if (detectedSet.has(req.skill.toLowerCase())) {
      matchedSkills.push(req.skill);
      matchedWeight += req.weight;
    } else {
      gapsVersusRole.push(req.skill);
    }
  }

  const roleMatchScore =
    totalRequiredWeight > 0
      ? Math.round((matchedWeight / totalRequiredWeight) * 100)
      : 0;

  // 6. Suggestions
  const suggestions: string[] = [];
  if (!hasQuantifiedMetrics) {
    suggestions.push(
      "Add at least 2 quantified bullet points to your projects (e.g. 'Improved response latency by 40%').",
    );
  }
  if (!hasGithubOrLinks) {
    suggestions.push(
      "Add links to your active GitHub repositories or live deployed web/Android demos.",
    );
  }
  if (gapsVersusRole.length > 0) {
    const topGaps = gapsVersusRole.slice(0, 3).join(", ");
    suggestions.push(
      `Close critical skill gaps for ${targetRole.title}: ${topGaps}.`,
    );
  }
  if (actionVerbsCount < 3) {
    suggestions.push(
      "Replace passive language with assertive action verbs ('Engineered', 'Spearheaded', 'Optimized').",
    );
  }

  // 7. Recommended courses for gaps
  const gapSet = new Set(gapsVersusRole);
  const recommendedCourses = allCourses
    .filter((c) => c.skills.some((sk) => gapSet.has(sk)))
    .slice(0, 3);

  return {
    detectedSkills,
    score: totalScore,
    roleMatchScore,
    matchedSkills,
    checklist,
    gapsVersusRole,
    suggestions,
    recommendedCourses,
    extractedSections: {
      education: hasEducation,
      experience: hasExperience,
      projects: hasProjects,
      skills: hasSkills,
    },
    signals: {
      hasEmail,
      hasGithubOrLinks,
      hasQuantifiedMetrics,
      wordCount,
      actionVerbsCount,
    },
  };
}
