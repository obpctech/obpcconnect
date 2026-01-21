import { supabaseAdmin } from "@/lib/supabase/admin";
import {
  Visit,
  CreateVisitInput,
  VisitWithRelations,
} from "../models/visit.model";
import { DatabaseError } from "@/connectobpc/errors";

interface RawVisitRow {
  id: string;
  visitor_id: string;
  registered_by: string;
  sticker_id: string;
  created_at: string;
}

interface RawVisitWithRelationsRow extends RawVisitRow {
  visitors: {
    id: string;
    name: string;
    phone: string;
  };
  sticker: {
    id: string;
    name: string;
  };
}

const toDomain = (row: RawVisitRow): Visit => ({
  id: row.id,
  visitorId: row.visitor_id,
  registeredBy: row.registered_by,
  stickerId: row.sticker_id,
  createdAt: new Date(row.created_at),
});

export const visitRepository = {
  findById: async (id: string): Promise<Visit | null> => {
    const { data, error } = await supabaseAdmin
      .from("visits")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return null;
      }
      throw new DatabaseError("Failed to fetch visit", {
        id,
        error: error.message,
      });
    }

    return toDomain(data);
  },

  findAll: async (): Promise<Visit[]> => {
    const { data, error } = await supabaseAdmin
      .from("visits")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new DatabaseError("Failed to fetch visits", {
        error: error.message,
      });
    }

    return data.map(toDomain);
  },

  findAllWithRelations: async (options?: {
    stickerId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<VisitWithRelations[]> => {
    let query = supabaseAdmin
      .from("visits")
      .select(
        `
        *,
        visitors!inner(id, name, phone),
        sticker:users!visits_sticker_id_fkey(id, name)
      `,
      )
      .order("created_at", { ascending: false })
      .limit(100);

    if (options?.stickerId) {
      query = query.eq("sticker_id", options.stickerId);
    }

    if (options?.startDate) {
      query = query.gte("created_at", options.startDate.toISOString());
    }

    if (options?.endDate) {
      query = query.lte("created_at", options.endDate.toISOString());
    }

    const { data, error } = await query;

    if (error) {
      throw new DatabaseError("Failed to fetch visits with relations", {
        error: error.message,
      });
    }

    // Count visits per visitor for visit number
    const visitorVisitCounts: Record<string, number> = {};

    return data.map((row: RawVisitWithRelationsRow) => {
      const visitorId = row.visitor_id;
      visitorVisitCounts[visitorId] = (visitorVisitCounts[visitorId] || 0) + 1;

      return {
        id: row.id,
        visitorId: row.visitor_id,
        registeredBy: row.registered_by,
        stickerId: row.sticker_id,
        createdAt: new Date(row.created_at),
        visitor: {
          id: row.visitors.id,
          name: row.visitors.name,
          phone: row.visitors.phone,
        },
        sticker: {
          id: row.sticker.id,
          name: row.sticker.name,
        },
        visitNumber: visitorVisitCounts[visitorId],
      };
    });
  },

  findByVisitorId: async (visitorId: string): Promise<Visit[]> => {
    const { data, error } = await supabaseAdmin
      .from("visits")
      .select("*")
      .eq("visitor_id", visitorId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new DatabaseError("Failed to fetch visits by visitor", {
        visitorId,
        error: error.message,
      });
    }

    return data.map(toDomain);
  },

  countByVisitorId: async (visitorId: string): Promise<number> => {
    const { count, error } = await supabaseAdmin
      .from("visits")
      .select("*", { count: "exact", head: true })
      .eq("visitor_id", visitorId);

    if (error) {
      throw new DatabaseError("Failed to count visits", {
        visitorId,
        error: error.message,
      });
    }

    return count ?? 0;
  },

  create: async ({
    visitorId,
    registeredBy,
    stickerId,
  }: CreateVisitInput): Promise<Visit> => {
    const { data, error } = await supabaseAdmin
      .from("visits")
      .insert({
        visitor_id: visitorId,
        registered_by: registeredBy,
        sticker_id: stickerId,
      })
      .select()
      .single();

    if (error) {
      throw new DatabaseError("Failed to create visit", {
        visitorId,
        error: error.message,
      });
    }

    return toDomain(data);
  },
};
