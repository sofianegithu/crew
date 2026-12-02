import { z } from "zod";

// Rich response blocks an agent can attach to its room reply. Rendered as
// interactive cards in the team room. Keep `reply` as the plain-text summary:
// it is the fallback for email, notifications, and clients without blocks.
export const Block = z.discriminatedUnion("type", [
  // A question with tappable option buttons; tapping posts the answer as a
  // room message from the human.
  z.object({
    type: z.literal("question"),
    text: z.string().min(1).max(500),
    options: z.array(z.string().min(1).max(60)).min(2).max(4),
  }),
  z.object({
    type: z.literal("checklist"),
    title: z.string().min(1).max(140),
    items: z
      .array(z.object({ text: z.string().min(1).max(200), checked: z.boolean().default(false) }))
      .min(1)
      .max(15),
  }),
  // Minimal chart data, rendered as an inline SVG. Values are raw numbers.
  z.object({
    type: z.literal("chart"),
    kind: z.enum(["bar", "line"]).default("bar"),
    title: z.string().min(1).max(140),
    unit: z.string().max(20).optional(),
    points: z.array(z.object({ label: z.string().min(1).max(60), value: z.number() })).min(1).max(24),
  }),
]);
export type Block = z.infer<typeof Block>;

// Tolerant validator for rows coming back from the DB: anything that fails
// validation is dropped so a bad block never breaks the room.
export function safeBlocks(raw: unknown): Block[] {
  if (!Array.isArray(raw)) return [];
  const out: Block[] = [];
  for (const b of raw) {
    const p = Block.safeParse(b);
    if (p.success) out.push(p.data);
  }
  return out.slice(0, 4);
}
