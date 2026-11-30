import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { User } from "./models/User.js";
import { ensureDefaultRoles } from "./services/rbac.js";

dotenv.config();

async function seed() {
  await connectDB(process.env.MONGO_URI);
  await ensureDefaultRoles();

  const email = "himani@hsacademic.com";
  const existing = await User.findOne({ email });

  if (existing) {
    existing.name = "Himani Sharma";
    existing.role = "admin";
    existing.designation = existing.designation || "Director";
    existing.password = "admin123";
    existing.isActive = true;
    existing.emailVerified = true;
    await existing.save();
    console.log("Admin updated:", email, "/ admin123");
  } else {
    await User.create({
      name: "Himani Sharma",
      email,
      password: "admin123",
      role: "admin",
      designation: "Director",
      isActive: true,
      emailVerified: true,
    });
    console.log("Admin created:", email, "/ admin123");
  }

  console.log("Default roles ensured: admin, user, faculty");
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
