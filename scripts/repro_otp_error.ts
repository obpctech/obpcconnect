import fs from "fs";
import path from "path";

// Load .env.local manually
const envPath = path.resolve(__dirname, "../.env.local");
if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, "utf-8");
  envConfig.split("\n").forEach((line) => {
    const [key, ...values] = line.split("=");
    if (key && values.length > 0) {
      const val = values
        .join("=")
        .trim()
        .replace(/^["']|["']$/g, "");
      if (!process.env[key.trim()]) {
        process.env[key.trim()] = val;
      }
    }
  });
}

import { userRepository } from "../connectobpc/users/repositories/user.repository";

async function main() {
  const email = "thix_@hotmail.com"; // Trying to guess a likely email or just a dummy one
  console.log(`Searching for email: ${email}`);
  try {
    const user = await userRepository.findByEmail(email);
    console.log("User found:", user);
  } catch (error: any) {
    console.error("Caught error:", error);
    if (error.context) {
      console.error("Context:", error.context);
    }
  }

  const email2 = "nonexistent@example.com";
  console.log(`Searching for email: ${email2}`);
  try {
    const user = await userRepository.findByEmail(email2);
    console.log("User found (should be null):", user);
  } catch (error: any) {
    console.error("Caught error for nonexistent:", error);
  }
}

main().catch(console.error);
