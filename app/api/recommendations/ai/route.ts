
import { NextRequest, NextResponse } from "next/server";
import type { Assessment } from "@/types";
import { COURSES } from "@/data/courses";
import { getRoleById } from "@/data/roles";
import { recommend } from "@/lib/recommend";
import { generateRecommendationInsights } from "@/lib/ai/recommendationInsights";

export const runtime = "nodejs";

const MAX_REQUEST_BODY_BYTES = 128 * 1024;

class RequestBodyTooLargeError extends Error {}

const VALID_TRACKS = [
  "web",
  "android",
  "data-ai",
  "cybersecurity",
  "cloud-devops",
  "design",
  "cross-platform",
];

const VALID_LEVELS = [
  "Beginner",
  "Intermediate",
  "Advanced",
];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= 100 &&
    value.every((item) => typeof item === "string" && item.length <= 100)
  );
}

function isAssessment(value: unknown): value is Assessment {
  if (!isObject(value)) return false;

  return (
    VALID_TRACKS.includes(String(value.track)) &&
    Array.isArray(value.extraTracks) &&
    value.extraTracks.length <= VALID_TRACKS.length &&
    value.extraTracks.every((track) => VALID_TRACKS.includes(String(track))) &&
    typeof value.careerGoal === "string" &&
    value.careerGoal.length <= 100 &&
    VALID_LEVELS.includes(String(value.currentLevel)) &&
    isStringArray(value.knownSkills) &&
    isStringArray(value.interests) &&
    typeof value.hoursPerWeek === "number" &&
    Number.isFinite(value.hoursPerWeek) &&
    value.hoursPerWeek >= 1 &&
    value.hoursPerWeek <= 40 &&
    typeof value.budgetUSD === "number" &&
    Number.isFinite(value.budgetUSD) &&
    value.budgetUSD >= 0 &&
    Array.isArray(value.preferredFormats) &&
    value.preferredFormats.length <= 5 &&
    value.preferredFormats.every((format) =>
      ["Video", "Interactive", "Text", "Bootcamp", "Project-based"].includes(
        String(format)
      )
    ) &&
    (value.deadlineWeeks === undefined ||
      (typeof value.deadlineWeeks === "number" &&
        Number.isFinite(value.deadlineWeeks) &&
        value.deadlineWeeks > 0 &&
        value.deadlineWeeks <= 520)) &&
    typeof value.wantsCertificate === "boolean"
  );
}

function getRecommendationCourseId(value: unknown): string | null {
  if (!isObject(value) || !isObject(value.course)) return null;

  const course = value.course;
  return typeof course.id === "string" &&
    course.id.length > 0 &&
    course.id.length <= 150
    ? course.id
    : null;
}

function hasRoleId(value: unknown, roleId: string): boolean {
  return isObject(value) && value.id === roleId;
}

function exceedsRequestBodyLimit(contentLength: string | null): boolean {
  return (
    contentLength !== null &&
    /^\d+$/.test(contentLength) &&
    Number(contentLength) > MAX_REQUEST_BODY_BYTES
  );
}

async function readRequestBody(
  request: NextRequest
): Promise<Uint8Array> {
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      if (value.byteLength > MAX_REQUEST_BODY_BYTES - totalBytes) {
        void reader.cancel().catch(() => undefined);
        throw new RequestBodyTooLargeError();
      }

      totalBytes += value.byteLength;
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}

function requestBodyTooLargeResponse() {
  return NextResponse.json(
    { error: "Request body exceeds the 128 KiB limit." },
    { status: 413 }
  );
}

export async function POST(request: NextRequest) {
  if (exceedsRequestBodyLimit(request.headers.get("content-length"))) {
    return requestBodyTooLargeResponse();
  }

  let requestBytes: Uint8Array;
  try {
    requestBytes = await readRequestBody(request);
  } catch (error) {
    if (error instanceof RequestBodyTooLargeError) {
      return requestBodyTooLargeResponse();
    }

    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(requestBytes);
    body = JSON.parse(text);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  try {
    if (!isObject(body)) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const { assessment, role, recommendations } = body;

    if (!isAssessment(assessment)) {
      return NextResponse.json(
        { error: "Invalid learner assessment." },
        { status: 400 }
      );
    }

    const trustedRole = getRoleById(assessment.careerGoal);
    if (!trustedRole) {
      return NextResponse.json(
        { error: "Unsupported career goal." },
        { status: 400 }
      );
    }

    if (!hasRoleId(role, trustedRole.id)) {
      return NextResponse.json(
        { error: "Invalid career role." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(recommendations) ||
      recommendations.length === 0 ||
      recommendations.length > 5 ||
      !recommendations.every((item) => getRecommendationCourseId(item) !== null)
    ) {
      return NextResponse.json(
        { error: "Provide between one and five valid recommendation IDs." },
        { status: 400 }
      );
    }

    const submittedCourseIds = recommendations.map(getRecommendationCourseId);
    if (
      submittedCourseIds.some((id) => id === null) ||
      new Set(submittedCourseIds).size !== submittedCourseIds.length
    ) {
      return NextResponse.json(
        { error: "Recommendation IDs must be valid and unique." },
        { status: 400 }
      );
    }

    const trustedRecommendations = recommend(
      assessment,
      COURSES,
      trustedRole
    ).slice(0, 5);
    const trustedCourseIds = trustedRecommendations.map(({ course }) => course.id);

    if (
      trustedCourseIds.length !== submittedCourseIds.length ||
      trustedCourseIds.some((id, index) => id !== submittedCourseIds[index])
    ) {
      return NextResponse.json(
        { error: "Recommendations do not match the learner profile." },
        { status: 400 }
      );
    }

    const insights = await generateRecommendationInsights(
      assessment,
      trustedRole,
      trustedRecommendations
    );

    return NextResponse.json({
      success: true,
      insights,
    });
  } catch {
    console.error("AI recommendation generation failed.");

    return NextResponse.json(
      {
        success: false,
        error: "Unable to generate AI recommendations right now.",
      },
      { status: 500 }
    );
  }
}
