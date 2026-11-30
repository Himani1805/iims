import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { DEMO_USERS } from "./constants/permissions.js";
import { User } from "./models/User.js";
import { ensureDefaultRoles } from "./services/rbac.js";

dotenv.config();

async function upsertDemoUser(account) {
  const email = String(account.email).toLowerCase();
  let user = await User.findOne({ email });

  if (user) {
    user.name = account.name;
    user.role = account.role;
    user.designation = account.designation || "";
    user.password = account.password;
    user.isActive = true;
    user.emailVerified = true;
    await user.save();
    console.log("Updated:", email, "/", account.password, `(role: ${account.role})`);
    return;
  }

  await User.create({
    name: account.name,
    email,
    password: account.password,
    role: account.role,
    designation: account.designation || "",
    isActive: true,
    emailVerified: true,
  });
  console.log("Created:", email, "/", account.password, `(role: ${account.role})`);
}

async function seed() {
  await connectDB(process.env.MONGO_URI);
  await ensureDefaultRoles();

  for (const account of DEMO_USERS) {
    await upsertDemoUser(account);
  }

  console.log("\nRoles ready: admin, registrar, hod, faculty, staff, student, user");
  console.log("Use Login page → Role-wise demo buttons, or emails above.");
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
