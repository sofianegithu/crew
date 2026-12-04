export interface LedgerRow { id: number; kind: string; amount: number | string; balance_after: number | string; note: string | null; created_at: string; run_id?: string | null; project_id?: string | null }
export interface LedgerLine { key: string; when: string; label: string; detail: string; amount: number; pending: boolean; maxHold?: number }

/** Collapse reserve/settle/release rows of one run into a single line: the final charge. Open holds show as "in progress". */
export function buildLedgerLines(rows: LedgerRow[], runLabel: (runId: string) => { agent: string; project: string } | undefined): { lines: LedgerLine[]; held: number } {
  const byRun = new Map<string, LedgerRow[]>();
  const lines: LedgerLine[] = [];
  for (const r of rows) {
    if (r.run_id && (r.kind === "reserve" || r.kind === "settle" || r.kind === "release")) {
      const a = byRun.get(r.run_id) ?? [];
      a.push(r);
      byRun.set(r.run_id, a);
    } else {
      const amt = Number(r.amount);
      const label = r.kind === "grant" ? "Credits added" : r.kind === "purchase" ? "Top-up" : r.kind === "adjustment" ? "Adjustment" : r.kind;
      lines.push({ key: `l${r.id}`, when: r.created_at, label, detail: r.note ?? "", amount: amt, pending: false });
    }
  }
  let held = 0;
  for (const [runId, rs] of byRun) {
    const done = rs.some((x) => x.kind === "settle" || x.kind === "release");
    const net = rs.reduce((s, x) => s + Number(x.amount), 0);
    const reserve = rs.filter((x) => x.kind === "reserve").reduce((s, x) => s + Math.abs(Number(x.amount)), 0);
    const info = runLabel(runId);
    const when = rs.reduce((m, x) => (x.created_at > m ? x.created_at : m), rs[0].created_at);
    if (!done) held += reserve;
    lines.push({ key: `r${runId}`, when, label: info?.agent ?? "Agent run", detail: info?.project ?? "", amount: done ? net : 0, pending: !done, maxHold: done ? undefined : reserve });
  }
  lines.sort((a, b) => (a.when < b.when ? 1 : -1));
  return { lines, held };
}
