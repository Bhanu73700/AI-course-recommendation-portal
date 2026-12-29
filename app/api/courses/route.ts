import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "@/lib/mongodb";
import { CourseModel } from "@/models/Course";
import { TRACKS } from "@/data/skills";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Public read-only endpoint. Course creation/editing will be restricted to admins later.
export async function GET(request: NextRequest) {
  try {
    const track = request.nextUrl.searchParams.get("track");
    const provider = request.nextUrl.searchParams.get("provider");
    if (track && !TRACKS.some((item) => item.id === track)) {
      return NextResponse.json({ error: "Invalid learning track." }, { status: 400 });
    }

    await connectMongoDB();

    const filter: Record<string, string> = {};
    if (track) filter.track = track;
    if (provider) filter.provider = provider;

    const courses = await CourseModel.find(filter)
      .select("-_id -__v")
      .sort({ id: 1 })
      .lean();

    return NextResponse.json({ count: courses.length, courses });
  } catch {
    return NextResponse.json({ error: "Unable to load the course catalog." }, { status: 503 });
  }
}
