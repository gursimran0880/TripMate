import { z } from 'zod';

// The AI usually follows the requested shape, but not always. Bad values become empty ones here,
// so one odd field can't break the page that shows the plan.
const text = z.union([z.string(), z.number().transform(String)]).catch('');
const amount = z.coerce.number().nonnegative().catch(0);
const list = (item) =>
  z
    .array(z.unknown())
    .catch([])
    .transform((items) => items.map((i) => item.safeParse(i)).filter((r) => r.success).map((r) => r.data));

const required = z.string().min(1);
const travelSchema = z.object({
  recommendedMode: required,
  reason: text,
  legs: list(z.object({ from: required, to: required, mode: required, duration: text, estimatedCost: amount, note: text })),
  returnTrip: text,
  options: list(z.object({ mode: required, duration: text, estimatedCost: amount, note: text })),
});
const hotelSchema = z.object({ name: required, area: text, level: text, pricePerNight: amount, reason: text });

export function cleanPlan(plan) {
  // The AI is unreliable at adding up, so the total is worked out here
  const sum = Object.values(plan.budgetBreakdown ?? {}).reduce((total, n) => total + amount.parse(n), 0);
  return {
    ...plan,
    totalEstimatedCost: sum || amount.parse(plan.totalEstimatedCost),
    travel: travelSchema.nullable().catch(null).parse(plan.travel ?? null),
    hotels: list(hotelSchema).parse(plan.hotels),
  };
}
