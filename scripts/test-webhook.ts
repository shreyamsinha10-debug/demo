/**
 * End-to-end Quotient webhook test — all 6 events, Next.js + PostgreSQL trigger.
 * npm run test:webhook  (requires: npm run dev + schema.sql + QUOTIENT_WEBHOOK_SECRET in .env.local)
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq < 0) continue;
    const k = t.slice(0, eq).trim();
    let v = t.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))
      v = v.slice(1, -1);
    if (!process.env[k]) process.env[k] = v;
  }
}

loadEnvLocal();

const BASE = process.env.WEBHOOK_TEST_URL ?? "http://localhost:3000";
const SECRET = process.env.QUOTIENT_WEBHOOK_SECRET ?? "dev-webhook-secret-test";

/** Primary journey — accepted → complete */
const QUOTE_A = "99002";
const JOB_A = `JOB-Q-${QUOTE_A}`;

/** Secondary quote — accepted → declined */
const QUOTE_B = "99003";
const JOB_B = `JOB-Q-${QUOTE_B}`;

const ALL_EVENTS = [
  "quote_sent",
  "customer_viewed",
  "customer_question",
  "quote_accepted",
  "quote_declined",
  "quote_completed",
] as const;

type QuotientEvent = (typeof ALL_EVENTS)[number];

function basePayload(quotientId: string, event_name: QuotientEvent) {
  return {
    event_name,
    quote_number: Number(quotientId),
    title: "38mm Moulded Grating Platform — VEFR Charcoal 38x38",
    quote_url: "https://www.quotientapp.com/examples/sample",
    from: "Demo Sales Engineer",
    for: "Pacific Mining Logistics",
    first_sent: new Date().toISOString(),
    valid_until: new Date(Date.now() + 21 * 86400000).toISOString(),
    quote_status:
      event_name === "quote_accepted"
        ? "Accepted"
        : event_name === "quote_declined"
          ? "Declined"
          : event_name === "quote_completed"
            ? "Completed"
            : "Sent",
    progress: "Active",
    currency: "AUD",
    total_includes_tax: 48500,
    total_excludes_tax: 44000,
    quote_for: {
      company_name: "Pacific Mining Logistics",
      email: "ops.demo@example-industrial.test",
    },
    item_headings: "38mm Moulded Grating\nVEFR Resin supply",
    selected_items: [
      {
        item_code: "FRP-GR-38",
        heading: "38mm Moulded Grating",
        description:
          "38mm thick 38x38 mesh VEFR Charcoal grit #3 nosing yellow. Pultruded walkway panels.",
        sales_category: "Fabrication",
        unit_price: 42000,
        quantity: 1,
        item_total: 42000,
      },
      {
        item_code: "LAB-01",
        heading: "Lay-up labour",
        description: "Shop floor lay-up and QA",
        unit_price: 2000,
        quantity: 1,
        item_total: 2000,
      },
    ],
    accepted: {
      comments: "Proceed with yellow grit nosing on treads.",
      when: new Date().toISOString(),
    },
    question:
      event_name === "customer_question"
        ? { text: "Can you confirm lead time for grit nosing?" }
        : undefined,
  };
}

const results: { event: string; http: number; ms: number; status?: string; ok: boolean; note?: string }[] =
  [];

async function postEvent(quotientId: string, event_name: QuotientEvent) {
  const t0 = Date.now();
  const res = await fetch(`${BASE}/api/webhooks/quotient`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SECRET}`,
    },
    body: JSON.stringify(basePayload(quotientId, event_name)),
  });
  const ms = Date.now() - t0;
  const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  const ok = res.status === 200 && body.ok === true;
  return { res, ms, body, ok };
}

async function waitForLatestHistory(
  supabase: SupabaseClient,
  quotientId: string,
  event_name: string,
  maxMs = 10000
) {
  const deadline = Date.now() + maxMs;
  while (Date.now() < deadline) {
    const { data, error } = await supabase
      .from("quote_events_history")
      .select("id, processing_status, processing_error")
      .eq("quotient_id", quotientId)
      .eq("event_name", event_name)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      await new Promise((r) => setTimeout(r, 150));
      continue;
    }
    if (data.processing_status === "processed") return data;
    if (data.processing_status === "failed") {
      throw new Error(`${event_name}: ${data.processing_error ?? "trigger failed"}`);
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timeout waiting for ${event_name} on quote ${quotientId}`);
}

async function main() {
  console.log("═".repeat(60));
  console.log("Quotient E2E — 6 events (Next.js → Supabase trigger)");
  console.log(`Target: ${BASE}/api/webhooks/quotient`);
  console.log("═".repeat(60));

  const health = await fetch(`${BASE}/api/webhooks/quotient`);
  if (!health.ok) {
    console.error(`\n✗ Next.js not reachable (${health.status}). Run: npm run dev`);
    process.exit(1);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error("\n✗ Missing Supabase keys in .env.local");
    process.exit(1);
  }

  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(url, key);

  async function fire(quotientId: string, event_name: QuotientEvent, note?: string) {
    const { res, ms, body, ok } = await postEvent(quotientId, event_name);
    let status: string | undefined;
    if (ok) {
      try {
        const row = await waitForLatestHistory(supabase, quotientId, event_name);
        status = row.processing_status;
      } catch (e) {
        results.push({
          event: event_name,
          http: res.status,
          ms,
          ok: false,
          note: e instanceof Error ? e.message : String(e),
        });
        return;
      }
    }
    results.push({
      event: event_name,
      http: res.status,
      ms,
      status,
      ok: ok && status === "processed",
      note: note ?? (body.error as string | undefined),
    });
    const icon = results[results.length - 1].ok ? "✓" : "✗";
    console.log(
      `  ${icon} ${event_name.padEnd(22)} HTTP ${res.status} ${ms}ms → DB ${status ?? "—"}`
    );
  }

  console.log(`\n── Quote ${QUOTE_A} (journey → Complete) ──`);
  await fire(QUOTE_A, "quote_sent");
  await fire(QUOTE_A, "customer_viewed");
  await fire(QUOTE_A, "customer_question", "before job exists — alert skipped OK");
  await fire(QUOTE_A, "quote_accepted", "creates JOB + materials + labour + specs");
  await fire(QUOTE_A, "customer_question", "after accept — sets job alert");
  await fire(QUOTE_A, "quote_completed");

  console.log(`\n── Quote ${QUOTE_B} (journey → Declined) ──`);
  await fire(QUOTE_B, "quote_sent");
  await fire(QUOTE_B, "quote_accepted");
  await fire(QUOTE_B, "quote_declined");

  console.log("\n── Assertions ──");

  const { data: quoteA } = await supabase
    .from("quotes")
    .select("quotient_quote_id, status")
    .eq("quotient_quote_id", QUOTE_A)
    .single();
  if (!quoteA) throw new Error(`quotes missing for ${QUOTE_A}`);
  console.log(`  ✓ quotes ${QUOTE_A}: status=${quoteA.status}`);

  const { data: jobA } = await supabase
    .from("jobs")
    .select("id, workflow_status, resin_type, mesh_size, colour, alert_message")
    .eq("id", JOB_A)
    .single();
  if (!jobA) throw new Error(`job missing ${JOB_A}`);
  if (jobA.workflow_status !== "Complete") {
    throw new Error(`Expected Complete, got ${jobA.workflow_status}`);
  }
  if (jobA.resin_type !== "VEFR" || jobA.mesh_size !== "38x38" || jobA.colour !== "Charcoal") {
    throw new Error(`Spec mapping failed: ${JSON.stringify(jobA)}`);
  }
  if (!jobA.alert_message?.includes("Customer question")) {
    throw new Error("Expected customer_question alert on job");
  }
  console.log(`  ✓ job ${JOB_A}: Complete, VEFR/38x38/Charcoal, alert set`);

  const { count: matCount } = await supabase
    .from("job_materials")
    .select("*", { count: "exact", head: true })
    .eq("job_id", JOB_A);
  const { count: labCount } = await supabase
    .from("job_labor")
    .select("*", { count: "exact", head: true })
    .eq("job_id", JOB_A);
  if (!matCount || !labCount) throw new Error("materials or labour missing");
  console.log(`  ✓ job_materials: ${matCount} rows, job_labor: ${labCount} rows`);

  const { data: jobB } = await supabase
    .from("jobs")
    .select("workflow_status")
    .eq("id", JOB_B)
    .single();
  if (jobB?.workflow_status !== "Cancelled") {
    throw new Error(`Quote B job should be Cancelled, got ${jobB?.workflow_status}`);
  }
  console.log(`  ✓ job ${JOB_B}: Cancelled`);

  const { data: history } = await supabase
    .from("quote_events_history")
    .select("event_name, processing_status")
    .in("quotient_id", [QUOTE_A, QUOTE_B])
    .order("created_at", { ascending: true });
  const failed = (history ?? []).filter((h) => h.processing_status !== "processed");
  if (failed.length) {
    throw new Error(`Failed history rows: ${JSON.stringify(failed)}`);
  }
  console.log(`  ✓ ${history?.length ?? 0} history rows all processed`);

  console.log("\n" + "═".repeat(60));
  console.log("SUMMARY");
  console.log("═".repeat(60));
  for (const r of results) {
    console.log(
      `${r.ok ? "✓" : "✗"} ${r.event.padEnd(22)} HTTP ${r.http}  ${String(r.ms).padStart(4)}ms  DB:${r.status ?? "—"}`
    );
  }

  const allOk = results.every((r) => r.ok);
  console.log("\n" + (allOk ? "✓ All 6 event types passed E2E" : "✗ Some events failed"));
  console.log("\nManual checks: see docs/QUOTIENT_WEBHOOK.md or below.\n");
  if (!allOk) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
