import { supabaseAdmin } from "@/lib/supabase/admin";
import {
  Visitor,
  CreateVisitorInput,
  UpdateVisitorInput,
} from "../models/visitor.model";
import { DatabaseError } from "@/connectobpc/errors";

interface RawVisitorRow {
  id: string;
  name: string;
  phone: string;
  created_at: string;
  updated_at: string;
}

const toDomain = (row: RawVisitorRow): Visitor => ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
});

export const visitorRepository = {
  findById: async (id: string): Promise<Visitor | null> => {
    const { data, error } = await supabaseAdmin
      .from("visitors")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return null;
      }
      throw new DatabaseError("Failed to fetch visitor", {
        id,
        error: error.message,
      });
    }

    return toDomain(data);
  },

  findByPhone: async (phone: string): Promise<Visitor | null> => {
    const { data, error } = await supabaseAdmin
      .from("visitors")
      .select("*")
      .eq("phone", phone)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return null;
      }
      throw new DatabaseError("Failed to fetch visitor by phone", {
        phone,
        error: error.message,
      });
    }

    return toDomain(data);
  },

  search: async (query: string): Promise<Visitor[]> => {
    const { data, error } = await supabaseAdmin
      .from("visitors")
      .select("*")
      .or(`name.ilike.%${query}%,phone.ilike.%${query}%`)
      .limit(10)
      .order("name", { ascending: true });

    if (error) {
      throw new DatabaseError("Failed to search visitors", {
        query,
        error: error.message,
      });
    }

    return data.map(toDomain);
  },

  findAll: async (): Promise<Visitor[]> => {
    const { data, error } = await supabaseAdmin
      .from("visitors")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new DatabaseError("Failed to fetch visitors", {
        error: error.message,
      });
    }

    return data.map(toDomain);
  },

  create: async ({ name, phone }: CreateVisitorInput): Promise<Visitor> => {
    const { data, error } = await supabaseAdmin
      .from("visitors")
      .insert({ name, phone })
      .select()
      .single();

    if (error) {
      throw new DatabaseError("Failed to create visitor", {
        phone,
        error: error.message,
      });
    }

    return toDomain(data);
  },

  update: async (
    id: string,
    { name, phone }: UpdateVisitorInput,
  ): Promise<Visitor> => {
    const { data, error } = await supabaseAdmin
      .from("visitors")
      .update({ name, phone })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      throw new DatabaseError("Failed to update visitor", {
        id,
        error: error.message,
      });
    }

    return toDomain(data);
  },
};
