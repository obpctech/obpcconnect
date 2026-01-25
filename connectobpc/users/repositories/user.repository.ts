import { supabaseAdmin } from "@/lib/supabase/admin";
import { User, UserRole } from "../models/user.model";
import { DatabaseError, NotFoundError } from "@/connectobpc/errors";

interface RawUserRow {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar_url: string | null;
  created_at: string;
}

const toDomain = (row: RawUserRow): User => ({
  id: row.id,
  email: row.email,
  name: row.name,
  role: row.role as UserRole,
  avatarUrl: row.avatar_url,
  createdAt: new Date(row.created_at),
});

interface CreateUserParams {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface UpdateUserParams {
  name?: string;
  avatarUrl?: string | null;
}

export const userRepository = {
  findById: async (id: string): Promise<User | null> => {
    const { data, error } = await supabaseAdmin
      .from("users")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return null;
      }
      throw new DatabaseError("Failed to fetch user", {
        id,
        error: error.message,
      });
    }

    return toDomain(data);
  },

  findByEmail: async (email: string): Promise<User | null> => {
    const { data, error } = await supabaseAdmin
      .from("users")
      .select("*")
      .eq("email", email)
      .maybeSingle();

    if (error) {
      console.error("Supabase error in findByEmail:", error);
      throw new DatabaseError(
        `Failed to fetch user by email: ${error.message} (${error.code})`,
        {
          email,
          originalError: error,
          code: error.code,
          details: error.details,
        },
      );
    }

    if (!data) return null;

    return toDomain(data);
  },

  findAll: async (): Promise<User[]> => {
    const { data, error } = await supabaseAdmin
      .from("users")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new DatabaseError("Failed to fetch users", {
        error: error.message,
      });
    }

    return data.map(toDomain);
  },

  findByRole: async (role: UserRole): Promise<User[]> => {
    const { data, error } = await supabaseAdmin
      .from("users")
      .select("*")
      .eq("role", role)
      .order("name", { ascending: true });

    if (error) {
      throw new DatabaseError("Failed to fetch users by role", {
        role,
        error: error.message,
      });
    }

    return data.map(toDomain);
  },

  create: async ({
    id,
    email,
    name,
    role,
  }: CreateUserParams): Promise<User> => {
    const { data, error } = await supabaseAdmin
      .from("users")
      .insert({ id, email, name, role })
      .select()
      .single();

    if (error) {
      throw new DatabaseError("Failed to create user", {
        email,
        error: error.message,
      });
    }

    return toDomain(data);
  },

  update: async (
    id: string,
    { name, avatarUrl }: UpdateUserParams,
  ): Promise<User> => {
    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (avatarUrl !== undefined) updateData.avatar_url = avatarUrl;

    const { data, error } = await supabaseAdmin
      .from("users")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        throw new NotFoundError("User not found", { id });
      }
      throw new DatabaseError("Failed to update user", {
        id,
        error: error.message,
      });
    }

    return toDomain(data);
  },

  delete: async (id: string): Promise<void> => {
    const { error } = await supabaseAdmin.from("users").delete().eq("id", id);

    if (error) {
      throw new DatabaseError("Failed to delete user", {
        id,
        error: error.message,
      });
    }
  },
};
