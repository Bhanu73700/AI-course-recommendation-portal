
import "server-only";

import { openai, OPENAI_MODEL } from "./openai";
import { SKILLS_MASTER } from "@/data/skills";
import type {
  Assessment,
  AIRecommendationInsight,
  Recommendation,
  Role,
} from "@/types";

const INSIGHT_TEXT_MAX_LENGTH = 1500;
const SKILL_GAP_MAX_LENGTH = 120;
const MAX_SKILL_GAPS = 3;
const RESPONSE_KEYS = ["insights"];
const INSIGHT_KEYS = [
  "courseId",
  "matchExplanation",
  "personalizedAdvantage",
  "skillGaps",
  "nextStep",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasExactKeys(
  value: Record<string, unknown>,
  expectedKeys: string[]
): boolean {
  const keys = Object.keys(value);
  return (
    keys.length === expectedKeys.length &&
    expectedKeys.every((key) => Object.prototype.hasOwnProperty.call(value, key))
  );
}

function normalizeSkill(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function normalizeOutcomePhrase(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9+#.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findSkillDefinition(value: string) {
  const normalized = normalizeSkill(value);
  return SKILLS_MASTER.find((skill) =>
    [skill.slug, skill.name, ...skill.aliases].some(
      (candidate) => normalizeSkill(candidate) === normalized
    )
  );
}

function outcomeMentionsSkill(outcome: string, skillName: string): boolean {
  const normalizedOutcome = normalizeOutcomePhrase(outcome);
  const normalizedSkill = normalizeOutcomePhrase(skillName);
  return (
    normalizedSkill.length > 0 &&
    ` ${normalizedOutcome} `.includes(` ${normalizedSkill} `)
  );
}

function buildAllowedSkills(
  role: Role,
  recommendations: Recommendation[]
): Map<string, string> {
  const allowedSkills = new Map<string, string>();

  const addSkill = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;

    const definition = findSkillDefinition(trimmed);
    const readableLabel = definition?.name ?? trimmed;
    const variants = definition
      ? [trimmed, definition.slug, definition.name, ...definition.aliases]
      : [trimmed];

    for (const variant of variants) {
      const normalized = normalizeSkill(variant);
      if (normalized && !allowedSkills.has(normalized)) {
        allowedSkills.set(normalized, readableLabel);
      }
    }
    allowedSkills.set(normalizeSkill(trimmed), readableLabel);
  };

  for (const requiredSkill of role.requiredSkills) {
    addSkill(requiredSkill.skill);
  }
  role.niceToHave.forEach(addSkill);

  for (const recommendation of recommendations) {
    recommendation.course.skills.forEach(addSkill);
    recommendation.course.prerequisites.forEach(addSkill);

    for (const outcome of recommendation.course.outcomes) {
      for (const skill of SKILLS_MASTER) {
        const skillNames = [skill.slug, skill.name, ...skill.aliases];
        if (skillNames.some((name) => outcomeMentionsSkill(outcome, name))) {
          addSkill(skill.slug);
        }
      }
    }
  }

  return allowedSkills;
}

function isNonEmptyText(value: unknown, maxLength: number): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= maxLength
  );
}

function isAIRecommendationInsight(
  value: unknown
): value is AIRecommendationInsight {
  return (
    isRecord(value) &&
    hasExactKeys(value, INSIGHT_KEYS) &&
    isNonEmptyText(value.courseId, 150) &&
    isNonEmptyText(value.matchExplanation, INSIGHT_TEXT_MAX_LENGTH) &&
    isNonEmptyText(value.personalizedAdvantage, INSIGHT_TEXT_MAX_LENGTH) &&
    Array.isArray(value.skillGaps) &&
    value.skillGaps.length <= MAX_SKILL_GAPS &&
    value.skillGaps.every((skill) =>
      isNonEmptyText(skill, SKILL_GAP_MAX_LENGTH)
    ) &&
    isNonEmptyText(value.nextStep, INSIGHT_TEXT_MAX_LENGTH)
  );
}

function validateAIRecommendationResponse(
  value: unknown,
  expectedCourseIds: string[],
  allowedSkills: Map<string, string>
): AIRecommendationInsight[] {
  if (
    !isRecord(value) ||
    !hasExactKeys(value, RESPONSE_KEYS) ||
    !Array.isArray(value.insights) ||
    value.insights.length !== expectedCourseIds.length
  ) {
    throw new Error("OpenAI returned an invalid recommendation response.");
  }

  const expectedIds = new Set(expectedCourseIds);
  const insightsByCourseId = new Map<string, AIRecommendationInsight>();

  for (const candidate of value.insights) {
    if (!isAIRecommendationInsight(candidate)) {
      throw new Error("OpenAI returned an invalid course insight.");
    }
    if (
      !expectedIds.has(candidate.courseId) ||
      insightsByCourseId.has(candidate.courseId)
    ) {
      throw new Error("OpenAI returned invalid course IDs.");
    }

    const seenSkillGaps = new Set<string>();
    const skillGaps: string[] = [];
    for (const candidateSkill of candidate.skillGaps) {
      const readableLabel = allowedSkills.get(normalizeSkill(candidateSkill));
      if (!readableLabel) continue;

      const normalizedLabel = normalizeSkill(readableLabel);
      if (!seenSkillGaps.has(normalizedLabel)) {
        seenSkillGaps.add(normalizedLabel);
        skillGaps.push(readableLabel);
      }
    }

    insightsByCourseId.set(candidate.courseId, {
      ...candidate,
      skillGaps,
    });
  }

  if (insightsByCourseId.size !== expectedCourseIds.length) {
    throw new Error("OpenAI omitted one or more requested course insights.");
  }

  return expectedCourseIds.map((courseId) => {
    const insight = insightsByCourseId.get(courseId);
    if (!insight) {
      throw new Error("OpenAI omitted one or more requested course insights.");
    }
    return insight;
  });
}

export async function generateRecommendationInsights(
  assessment: Assessment,
  role: Role,
  recommendations: Recommendation[]
): Promise<AIRecommendationInsight[]> {
  if (recommendations.length === 0) {
    return [];
  }

  // Limit AI processing to the five highest-ranked courses.
  const topRecommendations = recommendations.slice(0, 5);
  const allowedSkills = buildAllowedSkills(role, topRecommendations);

  const courseContext = topRecommendations.map((rec) => ({
    courseId: rec.course.id,
    title: rec.course.title,
    provider: rec.course.provider,
    description: rec.course.description,
    skills: rec.course.skills,
    prerequisites: rec.course.prerequisites,
    outcomes: rec.course.outcomes,
    level: rec.course.level,
    durationHours: rec.course.durationHours,
    priceUSD: rec.course.priceUSD,
    matchScore: rec.score,
    existingReasons: rec.reasons,
    existingWarnings: rec.warnings,
    fillsSkills: rec.fillsSkills,
  }));

  const learnerContext = {
    careerGoal: assessment.careerGoal,
    targetRole: role.title,
    roleSummary: role.summary,
    requiredSkills: role.requiredSkills,
    niceToHaveSkills: role.niceToHave,
    currentLevel: assessment.currentLevel,
    knownSkills: assessment.knownSkills,
    interests: assessment.interests,
    weeklyStudyHours: assessment.hoursPerWeek,
    budgetUSD: assessment.budgetUSD,
    deadlineWeeks: assessment.deadlineWeeks ?? null,
    allowedSkillGaps: [...new Set(allowedSkills.values())],
  };

  const response = await openai.responses.create({
    model: OPENAI_MODEL,
    store: false,
    max_output_tokens: 1800,

    instructions: `
You are CourseAI, an expert personalized learning advisor.

Analyze the learner profile and the supplied course recommendations.

For EVERY supplied course, generate:
1. matchExplanation: Explain why this course matches the learner.
2. personalizedAdvantage: Explain its most useful advantage for this learner.
3. skillGaps: List up to three relevant skills the learner may still need
   to develop. Use only information supported by the supplied context.
4. nextStep: Give one practical action the learner should take.

Important rules:
- Never change or invent match scores.
- Never invent course details, certificates, prices or outcomes.
- Consider the learner's existing skills and career goal.
- Choose skillGaps only from the supplied allowedSkillGaps list. Preserve
  the listed label exactly and do not invent aliases or unrelated skills.
- Do not claim that a course teaches a skill unless its supplied
  course information supports that claim.
- Keep explanations concise, specific and useful.
- Return one insight for each supplied course.
- Preserve every courseId exactly.
- Do not recommend unrelated technologies.
`,

    input: JSON.stringify({
      learner: learnerContext,
      recommendations: courseContext,
    }),

    text: {
      format: {
        type: "json_schema",
        name: "course_recommendation_insights",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            insights: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  courseId: { type: "string" },
                  matchExplanation: { type: "string" },
                  personalizedAdvantage: { type: "string" },
                  skillGaps: {
                    type: "array",
                    items: { type: "string" },
                  },
                  nextStep: { type: "string" },
                },
                required: [
                  "courseId",
                  "matchExplanation",
                  "personalizedAdvantage",
                  "skillGaps",
                  "nextStep",
                ],
              },
            },
          },
          required: ["insights"],
        },
      },
    },
  });

  if (
    typeof response.output_text !== "string" ||
    response.output_text.trim().length === 0
  ) {
    throw new Error("OpenAI returned an empty recommendation response.");
  }

  let parsedResponse: unknown;
  try {
    parsedResponse = JSON.parse(response.output_text);
  } catch {
    throw new Error("OpenAI returned malformed recommendation JSON.");
  }

  const expectedCourseIds = topRecommendations.map((rec) => rec.course.id);
  return validateAIRecommendationResponse(
    parsedResponse,
    expectedCourseIds,
    allowedSkills
  );
}
