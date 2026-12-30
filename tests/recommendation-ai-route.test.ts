import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { COURSES } from "@/data/courses";
import { ROLES } from "@/data/roles";
import { recommend } from "@/lib/recommend";
import type { Assessment } from "@/types";

const { mockGenerateRecommendationInsights } = vi.hoisted(() => ({
  mockGenerateRecommendationInsights: vi.fn(),
}));

vi.mock("@/lib/ai/recommendationInsights", () => ({
  generateRecommendationInsights: mockGenerateRecommendationInsights,
}));

import { POST } from "@/app/api/recommendations/ai/route";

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

const endpoint = "http://localhost/api/recommendations/ai";

function createRequest(body: unknown) {
  return new NextRequest(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function createStreamRequest(
  body: ReadableStream<Uint8Array>,
  headers: HeadersInit = {}
) {
  return new NextRequest(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body,
    duplex: "half",
  });
}

describe("AI recommendation API", () => {
  beforeEach(() => {
    mockGenerateRecommendationInsights.mockReset();
    mockGenerateRecommendationInsights.mockResolvedValue([]);
  });

  it("accepts a normal valid request", async () => {
    const recommendations = recommend(assessment, COURSES, role).slice(0, 5);
    const response = await POST(createRequest({ assessment, role, recommendations }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true, insights: [] });
    expect(mockGenerateRecommendationInsights).toHaveBeenCalledOnce();
  });

  it("rejects an unknown career goal", async () => {
    const recommendations = recommend(assessment, COURSES, role).slice(0, 5);
    const response = await POST(
      createRequest({
        assessment: { ...assessment, careerGoal: "unsupported-role" },
        role,
        recommendations,
      })
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Unsupported career goal.",
    });
    expect(mockGenerateRecommendationInsights).not.toHaveBeenCalled();
  });

  it("rejects a declared body larger than 128 KiB before parsing", async () => {
    const request = new NextRequest(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "content-length": String(128 * 1024 + 1),
      },
      body: "{",
    });

    const response = await POST(request);

    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({
      error: "Request body exceeds the 128 KiB limit.",
    });
    expect(mockGenerateRecommendationInsights).not.toHaveBeenCalled();
  });

  it("rejects an oversized streamed body when Content-Length is absent", async () => {
    let streamCancelled = false;
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(128 * 1024 + 1));
      },
      cancel() {
        streamCancelled = true;
      },
    });
    const request = createStreamRequest(body);

    expect(request.headers.get("content-length")).toBeNull();

    const response = await POST(request);

    expect(response.status).toBe(413);
    expect(streamCancelled).toBe(true);
    expect(mockGenerateRecommendationInsights).not.toHaveBeenCalled();
  });

  it("enforces the streamed limit when Content-Length understates the body", async () => {
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(128 * 1024 + 1));
      },
    });
    const request = createStreamRequest(body, { "content-length": "1" });

    const response = await POST(request);

    expect(response.status).toBe(413);
    expect(mockGenerateRecommendationInsights).not.toHaveBeenCalled();
  });

  it("returns 400 for malformed JSON", async () => {
    const request = new NextRequest(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{",
    });

    const response = await POST(request);

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Invalid JSON request body.",
    });
    expect(mockGenerateRecommendationInsights).not.toHaveBeenCalled();
  });

  it("uses the trusted top-five recommendation data, not client descriptions or scores", async () => {
    const trustedRecommendations = recommend(assessment, COURSES, role).slice(0, 5);
    const clientRecommendations = trustedRecommendations.map((recommendation) => ({
      ...recommendation,
      score: 0,
      course: {
        ...recommendation.course,
        description: "Client-supplied course description",
      },
    }));

    const response = await POST(
      createRequest({
        assessment,
        role: { id: role.id, title: "Client-supplied role" },
        recommendations: clientRecommendations,
      })
    );

    expect(response.status).toBe(200);
    expect(mockGenerateRecommendationInsights).toHaveBeenCalledWith(
      assessment,
      role,
      trustedRecommendations
    );
  });

  it("rejects recommendation IDs outside the deterministic top five", async () => {
    const recommendations = recommend(assessment, COURSES, role).slice(0, 5);
    const response = await POST(
      createRequest({
        assessment,
        role,
        recommendations: [
          {
            ...recommendations[0],
            course: { ...recommendations[0].course, id: "unknown-course" },
          },
          ...recommendations.slice(1),
        ],
      })
    );

    expect(response.status).toBe(400);
    expect(mockGenerateRecommendationInsights).not.toHaveBeenCalled();
  });
});
