import { AppError } from '../utils/AppError.js';
import { generateJson } from './geminiService.js';
import { costPlan } from './planCosts.js';
import { cleanPlan } from './planParts.js';
import { cheaperPlanPrompt, itineraryPrompt } from './prompts.js';

const REWORK_DEADLINE_MS = 45_000;
const HEAD_START_MS = 22_000; // a plan often takes 20 to 30 seconds, and starting another model uses up one more AI request

// Makes a plan. If it costs more than the budget, the AI gets one chance to make it cheaper.
// `ask` can be replaced in tests.
export async function makePlan(input, context, ask = generateJson) {
  const prompt = itineraryPrompt(input, context);
  const answer = await ask(prompt, { headStartMs: HEAD_START_MS });
  if (!Array.isArray(answer?.days)) throw new AppError('AI returned an unreadable response, please try again', 502);
  const plan = costPlan(cleanPlan(answer), input);
  if (plan.totalEstimatedCost <= input.budget) return plan;

  try {
    const second = await ask(cheaperPlanPrompt(prompt, plan, input), { headStartMs: HEAD_START_MS, deadlineMs: REWORK_DEADLINE_MS });
    const cheaper = Array.isArray(second?.days) && second.days.length === plan.days.length ? costPlan(cleanPlan(second), input) : null;
    if (cheaper?.totalEstimatedCost > 0 && cheaper.totalEstimatedCost < plan.totalEstimatedCost) return cheaper;
  } catch (err) {
    console.warn('Could not make the plan cheaper:', err.message);
  }
  return plan; // the page says how far over the budget it is
}
