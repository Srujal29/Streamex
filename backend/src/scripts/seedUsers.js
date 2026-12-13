import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mongoose from "mongoose";

import { connectDB } from "../lib/db.js";
import User from "../models/User.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend/.env and project-root .env if present
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

const TEST_PASSWORD = process.env.SEED_USER_PASSWORD || "Test@123";

const TEST_USERS = [
  {
    fullName: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    nativeLanguage: "hindi",
    learningLanguage: "japanese",
    location: "Pune, India",
    bio: "Software engineer practicing conversational Japanese and happy to help with Hindi.",
    profilePic: "https://api.dicebear.com/9.x/avataaars/png?seed=AaravSharma",
  },
  {
    fullName: "Sofia Martinez",
    email: "sofia.martinez@example.com",
    nativeLanguage: "spanish",
    learningLanguage: "english",
    location: "Madrid, Spain",
    bio: "UX designer looking for daily English speaking practice and cultural exchange.",
    profilePic: "https://api.dicebear.com/9.x/avataaars/png?seed=SofiaMartinez",
  },
  {
    fullName: "Kenji Takahashi",
    email: "kenji.takahashi@example.com",
    nativeLanguage: "japanese",
    learningLanguage: "english",
    location: "Osaka, Japan",
    bio: "Graduate student improving English fluency while helping partners with Japanese.",
    profilePic: "https://api.dicebear.com/9.x/avataaars/png?seed=KenjiTakahashi",
  },
  {
    fullName: "Priya Kulkarni",
    email: "priya.kulkarni@example.com",
    nativeLanguage: "marathi",
    learningLanguage: "german",
    location: "Mumbai, India",
    bio: "Data analyst preparing to relocate and practicing everyday German conversation.",
    profilePic: "https://api.dicebear.com/9.x/avataaars/png?seed=PriyaKulkarni",
  },
  {
    fullName: "Lucas Bernard",
    email: "lucas.bernard@example.com",
    nativeLanguage: "french",
    learningLanguage: "spanish",
    location: "Lyon, France",
    bio: "Food enthusiast learning Spanish for travel and sharing French idioms.",
    profilePic: "https://api.dicebear.com/9.x/avataaars/png?seed=LucasBernard",
  },
  {
    fullName: "Hannah Clarke",
    email: "hannah.clarke@example.com",
    nativeLanguage: "english",
    learningLanguage: "french",
    location: "London, UK",
    bio: "Bookshop manager brushing up on conversational French and pronunciation.",
    profilePic: "https://api.dicebear.com/9.x/avataaars/png?seed=HannahClarke",
  },
  {
    fullName: "Lukas Weber",
    email: "lukas.weber@example.com",
    nativeLanguage: "german",
    learningLanguage: "hindi",
    location: "Berlin, Germany",
    bio: "Mechanical engineer learning beginner Hindi and glad to help with German.",
    profilePic: "https://api.dicebear.com/9.x/avataaars/png?seed=LukasWeber",
  },
  {
    fullName: "Min-ji Park",
    email: "minji.park@example.com",
    nativeLanguage: "korean",
    learningLanguage: "english",
    location: "Seoul, South Korea",
    bio: "Product marketer building confidence in casual and business English.",
    profilePic: "https://api.dicebear.com/9.x/avataaars/png?seed=MinjiPark",
  },
  {
    fullName: "Mateo Silva",
    email: "mateo.silva@example.com",
    nativeLanguage: "portuguese",
    learningLanguage: "korean",
    location: "Sao Paulo, Brazil",
    bio: "Musician learning Korean vocabulary while exchanging Brazilian Portuguese.",
    profilePic: "https://api.dicebear.com/9.x/avataaars/png?seed=MateoSilva",
  },
  {
    fullName: "Giulia Rossi",
    email: "giulia.rossi@example.com",
    nativeLanguage: "italian",
    learningLanguage: "mandarin",
    location: "Milan, Italy",
    bio: "Architecture student practicing Mandarin tones and happy to teach Italian.",
    profilePic: "https://api.dicebear.com/9.x/avataaars/png?seed=GiuliaRossi",
  },
];

async function seedUsers() {
  if (!process.env.MONGO_URI) {
    console.error("Missing MONGO_URI environment variable. Check your .env configuration.");
    process.exit(1);
  }

  await connectDB();

  let upsertStreamUser = null;
  if (process.env.STREAM_API_KEY && process.env.STREAM_API_SECRET) {
    const streamModule = await import("../lib/stream.js");
    upsertStreamUser = streamModule.upsertStreamUser;
  } else {
    console.warn("Stream API credentials not found; skipping Stream user sync.");
  }

  let createdCount = 0;
  let skippedCount = 0;
  let streamSyncedCount = 0;

  try {
    for (const userData of TEST_USERS) {
      const existingUser = await User.findOne({ email: userData.email }).select("_id email");

      if (existingUser) {
        skippedCount++;
        console.log(`Skipped existing user: ${userData.email}`);
        continue;
      }

      const newUser = await User.create({
        ...userData,
        password: TEST_PASSWORD,
        isOnboarded: true,
        friends: [],
      });

      createdCount++;
      console.log(`Created user: ${newUser.fullName} (${newUser.email})`);

      if (upsertStreamUser) {
        try {
          await upsertStreamUser({
            id: newUser._id.toString(),
            name: newUser.fullName,
            image: newUser.profilePic || "",
          });
          streamSyncedCount++;
        } catch (streamError) {
          console.warn(
            `Warning: Failed to sync ${newUser.email} to Stream Chat:`,
            streamError.message
          );
        }
      }
    }

    console.log(
      `\nSeed complete. Created: ${createdCount}, Skipped: ${skippedCount}, Stream synced: ${streamSyncedCount}`
    );
  } finally {
    await mongoose.connection.close();
  }
}

seedUsers().catch((error) => {
  console.error("Seed script failed:", error.message);
  process.exit(1);
});
