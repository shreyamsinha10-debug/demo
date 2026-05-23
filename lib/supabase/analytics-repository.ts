import { createSupabaseAdmin } from "@/lib/supabase/server";

export interface QuotientEventSummary {
  event_name: string;
  count: number;
}

export interface RecentQuotientEvent {
  id: string;
  quotient_id: string;
  event_name: string;
  created_at: string;
  title?: string;
}

export interface AnalyticsSnapshot {
  quotientEvents: QuotientEventSummary[];
  quotientTotal: number;
  recentQuotientEvents: RecentQuotientEvent[];
  inventoryReorderCount: number;
  inventoryLowStock: { sku_code: string; description_1: string; stock_quantity: number; reorder_level: number }[];
}

const QUOTIENT_EVENT_ORDER = [
  "quote_sent",
  "customer_viewed",
  "customer_question",
  "quote_accepted",
  "quote_declined",
  "quote_completed",
] as const;

export async function fetchAnalyticsSnapshot(): Promise<AnalyticsSnapshot> {
  const supabase = createSupabaseAdmin();

  const { data: events, error: evErr } = await supabase
    .from("quote_events_history")
    .select("id, quotient_id, event_name, created_at, raw_payload")
    .order("created_at", { ascending: false })
    .limit(500);

  if (evErr) throw new Error(evErr.message);

  const countMap: Record<string, number> = {};
  for (const row of events ?? []) {
    countMap[row.event_name] = (countMap[row.event_name] ?? 0) + 1;
  }

  const quotientEvents: QuotientEventSummary[] = QUOTIENT_EVENT_ORDER.map(
    (name) => ({
      event_name: name,
      count: countMap[name] ?? 0,
    })
  );

  const recentQuotientEvents: RecentQuotientEvent[] = (events ?? [])
    .slice(0, 12)
    .map((row) => {
      const payload = row.raw_payload as { title?: string } | null;
      return {
        id: row.id,
        quotient_id: row.quotient_id,
        event_name: row.event_name,
        created_at: row.created_at,
        title: payload?.title,
      };
    });

  const { data: lowStock, error: invErr } = await supabase
    .from("inventory")
    .select("sku_code, description_1, stock_quantity, reorder_level, reorder_alert")
    .eq("reorder_alert", true)
    .order("stock_quantity", { ascending: true })
    .limit(10);

  if (invErr) throw new Error(invErr.message);

  const inventoryReorderCount = lowStock?.length ?? 0;

  return {
    quotientEvents,
    quotientTotal: events?.length ?? 0,
    recentQuotientEvents,
    inventoryReorderCount,
    inventoryLowStock: (lowStock ?? []).map((r) => ({
      sku_code: r.sku_code,
      description_1: r.description_1,
      stock_quantity: Number(r.stock_quantity),
      reorder_level: Number(r.reorder_level),
    })),
  };
}
