import { beforeEach, describe, expect, it, vi } from "vitest";
import { COURSES } from "@/data/courses";
import { ROLES } from "@/data/roles";
import { recommend } from "@/lib/recommend";
import type { Assessment, Recommendation } from "@/types";

const { mockCreate } = vi.hoisted(() => ({
  mockCreate: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/ai/openai", () => ({
  OPENAI_MODEL: "test-model",
  openai: {
    responses: {
      create: mockCreate,
    },
  },
}));

import { generateRecommendationInsights } from "@/lib/ai/recommendationInsights";

const role = ROLES[0];
const assessment: Assessment = {
  track: role.track,
  extraTracks: [],
  careerGoal: role.id,
  currentLevel: "Beginner",
  knownSkills: [],
  interests: [],
  hoursPerWeek: 10,
  budgetUSD: 100,
  preferredFormats: ["Video", "Interactive"],
  wantsCertificate: false,
};
const rankedRecommendations = recommend(assessment, COURSES, role);
const expectedRecommendations = rankedRecommendations.slice(0, 2);
const cssRecommendation = rankedRecommendations.find((recommendation) =>
  recommendation.course.skills.includes("css")
);

function makeInsight(
  courseId: string,
  overrides: Record<string, unknown> = {}
): Record<string, unknown> {
  return {
    courseId,
    matchExplanation: "Matches the learner's frontend goal.",
    personalizedAdvantage: "Builds on the learner's interests.",
    skillGaps: [],
    nextStep: "Complete the first lesson.",
    ...overrides,
  };
}

async function generateRaw(
  outputText: string,
  recommendations: Recommendation[] = expectedRecommendations
) {
  mockCreate.mockResolvedValue({ output_text: outputText });
  return generateRecommendationInsights(assessment, role, recommendations);
}

async function generateWith(
  insights: unknown,
  recommendations: Recommendation[] = expectedRecommendations
) {
  return generateRaw(JSON.stringify({ insights }), recommendations);
}

describe("recommendation insight response validation", () => {
  beforeEach(() => {
    mockCreate.mockReset();
  });

  it("rejects malformed OpenAI JSON", async () => {
    mockCreate.mockResolvedValue({ output_text: "{" });

    await expect(
      generateRecommendationInsights(
        assessment,
        role,
        expectedRecommendations
      )
    ).rejects.toThrow("malformed recommendation JSON");
  });

  it("rejects an empty OpenAI response", async () => {
    mockCreate.mockResolvedValue({ output_text: "  " });

    await expect(
      generateRecommendationInsights(
        assessment,
        role,
        expectedRecommendations
      )
    ).rejects.toThrow("empty recommendation response");
  });

  it("rejects insights with missing fields", async () => {
    const { nextStep: _nextStep, ...missingNextStep } = makeInsight(
      expectedRecommendations[0].course.id
    );

    await expect(
      generateWith([
        missingNextStep,
        makeInsight(expectedRecommendations[1].course.id),
      ])
    ).rejects.toThrow("invalid course insight");
  });

  it("rejects insights with invalid field types", async () => {
    await expect(
      generateWith([
        makeInsight(expectedRecommendations[0].course.id, {
          matchExplanation: 123,
        }),
        makeInsight(expectedRecommendations[1].course.id),
      ])
    ).rejects.toThrow("invalid course insight");
  });

  it("rejects unexpected response and insight properties", async () => {
    const insight = makeInsight(expectedRecommendations[0].course.id, {
      extra: "unexpected",
    });

    await expect(
      generateWith([
        insight,
        makeInsight(expectedRecommendations[1].course.id),
      ])
    ).rejects.toThrow("invalid course insight");

    await expect(
      generateRaw(
        JSON.stringify({
          insights: [
            makeInsight(expectedRecommendations[0].course.id),
            makeInsight(expectedRecommendations[1].course.id),
          ],
          extra: true,
        })
      )
    ).rejects.toThrow("invalid recommendation response");
  });

  it("rejects duplicate generated course IDs", async () => {
    const courseId = expectedRecommendations[0].course.id;

    await expect(
      generateWith([makeInsight(courseId), makeInsight(courseId)])
    ).rejects.toThrow("invalid course IDs");
  });

  it("rejects unknown generated course IDs", async () => {
    await expect(
      generateWith([
        makeInsight(expectedRecommendations[0].course.id),
        makeInsight("unknown-course"),
      ])
    ).rejects.toThrow("invalid course IDs");
  });

  it("rejects missing generated course IDs", async () => {
    await expect(
      generateWith([makeInsight(expectedRecommendations[0].course.id)])
    ).rejects.toThrow("invalid recommendation response");
  });

  it("rejects extra generated insights", async () => {
    await expect(
      generateWith([
        makeInsight(expectedRecommendations[0].course.id),
        makeInsight(expectedRecommendations[1].course.id),
        makeInsight("extra-course"),
      ])
    ).rejects.toThrow("invalid recommendation response");
  });

  it("returns exactly one insight per course in the requested order", async () => {
    const reversedInsights = expectedRecommendations
      .map((recommendation) => makeInsight(recommendation.course.id))
      .reverse();

    const result = await generateWith(reversedInsights);

    expect(result).toHaveLength(expectedRecommendations.length);
    expect(result.map((insight) => insight.courseId)).toEqual(
      expectedRecommendations.map((recommendation) => recommendation.course.id)
    );
  });

  it("filters unsupported gaps and retains trusted role and course skills", async () => {
    if (!cssRecommendation) {
      throw new Error("Expected a recommendation that teaches CSS.");
    }

    const result = await generateWith(
      [
        makeInsight(cssRecommendation.course.id, {
          skillGaps: [" TypeScript ", " CSS ", " invented-skill"],
        }),
      ],
      [cssRecommendation]
    );

    expect(result[0].skillGaps).toEqual(["TypeScript", "CSS3"]);
    const request = mockCreate.mock.calls[0][0];
    const input = JSON.parse(request.input);
    expect(input.learner.requiredSkills).toEqual(role.requiredSkills);
    expect(input.learner.niceToHaveSkills).toEqual(role.niceToHave);
  });
});
