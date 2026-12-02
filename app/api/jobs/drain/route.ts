import { NextResponse } from "next/server";
import { drainJobs } from "@/lib/jobs/drain";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Manual/cron drain. Protected by the shared drain secret. */
export async function POST(req: Request) {
  const secret = req.headers.get("x-drain-secret");
  if (!process.env.DRAIN_SECRET || secret !== process.env.DRAIN_SECRET) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const n = await drainJobs(20);
  return NextResponse.json({ ok: true, processed: n });
}
