import mongoose from "mongoose";
import { COURSES } from "../data/courses";
import { connectMongoDB } from "../lib/mongodb";
import { CourseModel } from "../models/Course";

async function seedCourses() {
  try {
    await connectMongoDB();
    await CourseModel.init();

    // Explicitly mark the original demo dataset as sample data.
    // Never overwrite an existing record, including manually verified courses.
    const samples = COURSES.map((course) => ({ ...course, sourceStatus: "sample" as const }));
    for (const sample of samples) {
      await new CourseModel(sample).validate();
    }

    const result = await CourseModel.bulkWrite(
      samples.map((sample) => ({
        updateOne: {
          filter: { id: sample.id },
          update: { $setOnInsert: sample },
          upsert: true,
        },
      })),
      { ordered: true }
    );

    console.log(`Inserted ${result.upsertedCount} sample courses. Existing courses preserved.`);
    console.log(`Total courses: ${await CourseModel.countDocuments()}`);
  } catch (error) {
    console.error("Course seed failed:", error instanceof Error ? error.message : "Unknown error");
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void seedCourses();
