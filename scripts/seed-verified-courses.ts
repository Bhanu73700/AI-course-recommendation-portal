import mongoose from "mongoose";
import records from "../data/verified-courses.json";
import { connectMongoDB } from "../lib/mongodb";
import { CourseModel } from "../models/Course";

async function seedVerifiedCourses() {
  try {
    await connectMongoDB();
    await CourseModel.init();

    const operations = [];
    for (const record of records) {
      const doc = new CourseModel(record);
      await doc.validate();
      operations.push({
        updateOne: {
          filter: { id: record.id },
          update: { $setOnInsert: doc.toObject() },
          upsert: true,
        },
      });
    }

    const result = await CourseModel.bulkWrite(operations, { ordered: true });
    console.log(`Inserted ${result.upsertedCount} verified-source courses. Existing records preserved.`);
    console.log(`Verified catalog: ${await CourseModel.countDocuments({ sourceStatus: "verified" })} courses.`);
    console.log(`Archived sample records: ${await CourseModel.countDocuments({ sourceStatus: "sample" })}.`);
  } catch (error) {
    console.error("Verified course import failed:", error instanceof Error ? error.message : "Unknown error");
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void seedVerifiedCourses();
