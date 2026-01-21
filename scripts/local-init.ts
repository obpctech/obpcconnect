import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "http://127.0.0.1:54321";
const SUPABASE_SECRET_KEY =
  process.env.SUPABASE_SECRET_KEY ||
  "sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz";

const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const ADMIN_EMAIL = "admin@visitorflow.com";
const ADMIN_PASSWORD = "admin123";
const ADMIN_NAME = "Administrador";

const STICKER_EMAIL = "sticker@visitorflow.com";
const STICKER_PASSWORD = "sticker123";
const STICKER_NAME = "João Sticker";

const createUser = async (
  email: string,
  password: string,
  name: string,
  role: "admin" | "sticker",
) => {
  console.log(`Creating ${role} user: ${email}...`);

  const { data: authData, error: authError } =
    await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

  if (authError) {
    console.error(`Failed to create auth user: ${authError.message}`);
    return;
  }

  const { error: dbError } = await supabase.from("users").insert({
    id: authData.user.id,
    email,
    name,
    role,
  });

  if (dbError) {
    console.error(`Failed to create user record: ${dbError.message}`);
    return;
  }

  console.log(`✅ ${role.toUpperCase()} user created: ${email} / ${password}`);
};

const main = async () => {
  console.log("\n🚀 Initializing local development users...\n");

  await createUser(ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, "admin");
  await createUser(STICKER_EMAIL, STICKER_PASSWORD, STICKER_NAME, "sticker");

  console.log("\n✨ Done! You can now login with:");
  console.log(`   Admin:   ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log(`   Sticker: ${STICKER_EMAIL} / ${STICKER_PASSWORD}\n`);
};

main().catch(console.error);
