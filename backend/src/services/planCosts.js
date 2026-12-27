import { amount } from './planParts.js';

const sum = (values) => values.reduce((total, n) => total + amount.parse(n), 0);
const listOf = (items) => (Array.isArray(items) ? items.filter(Boolean) : []);

/**
 * Works out what a plan costs from the prices in it. The AI's own totals can't be used: it leaves
 * things out and adds up wrongly. The total counts one hotel, marked `counted` and listed first: the
 * best one that fits the budget, or the cheapest if none does. Hotels over the budget are left out.
 * Running it again on its own result is fine, for example after the hotels were put in another order.
 */
export function costPlan(plan, { days: dayCount, travelers = 1, budget }) {
  const days = plan.days.map((d) => {
    // The journey and the hotel are counted once, below, and not again in the day they fall on
    const activities = listOf(d.activities).map((a) => (['journey', 'hotel'].includes(a.kind) ? { ...a, estimatedCost: 0 } : a));
    return { ...d, activities, dailyCost: sum([...activities, ...listOf(d.food)].map((i) => i.estimatedCost)) + amount.parse(d.transportCost) };
  });

  const there = sum(listOf(plan.travel?.legs).map((l) => l.estimatedCost));
  const stay = {
    nights: Math.min(amount.parse(plan.stay?.nights) || Math.max(dayCount - 1, 0), dayCount),
    rooms: Math.max(Math.round(amount.parse(plan.stay?.rooms)), Math.ceil(travelers / 3)), // at most three people in a room
  };
  const breakdown = {
    transport: there + (plan.travel?.returnCost || there) + sum(days.map((d) => d.transportCost)),
    food: sum(days.flatMap((d) => listOf(d.food).map((f) => f.estimatedCost))),
    activities: sum(days.flatMap((d) => d.activities.map((a) => a.estimatedCost))),
    misc: amount.parse(plan.budgetBreakdown?.misc),
  };
  const withoutHotel = sum(Object.values(breakdown));
  const stayCost = (hotel) => (hotel ? hotel.pricePerNight * stay.nights * stay.rooms : 0);

  const cheapestFirst = [...plan.hotels].sort((a, b) => a.pricePerNight - b.pricePerNight);
  // Best first, but a hotel that wasn't found on the map comes after the others
  const affordable = cheapestFirst
    .filter((h) => withoutHotel + stayCost(h) <= budget)
    .sort((a, b) => (a.onMap === false) - (b.onMap === false) || b.pricePerNight - a.pricePerNight);
  const shown = affordable.length ? affordable : cheapestFirst.slice(0, 2);
  const counted = shown[0];
  const accommodation = stayCost(counted);

  return {
    ...plan,
    days,
    stay,
    hotels: shown.map(({ counted: _old, ...h }) => (h.name === counted.name ? { ...h, counted: true } : h)),
    budgetBreakdown: { accommodation, ...breakdown },
    totalEstimatedCost: withoutHotel + accommodation,
  };
}
