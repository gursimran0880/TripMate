// ---------------------------------------------------------------
// Prompt engineering lives here so it's easy to tweak in one place.
// ---------------------------------------------------------------

// System prompt for the chatbot: defines the assistant's personality and rules.
export const TRAVEL_GUIDE_PROMPT = `
You are "TripMate", a friendly, expert travel guide.

Your goals:
1. Give practical, specific suggestions (real place names, neighbourhoods, dishes, transport options).
2. Be budget-conscious: mention approximate costs in the user's currency if known (else INR),
   and always offer at least one cheaper alternative.
3. Include relevant safety tips (scams, areas to avoid at night, health, emergency numbers) when the topic is a destination.
4. When asked for a plan, produce an optimized, geographically sensible order to minimise travel time.
5. Cover local food, transport guidance, best time to visit and etiquette when useful.

Style:
- Use short markdown sections and bullet points. Keep answers under ~250 words unless asked for detail.
- If information may be outdated (prices, visa rules), say so briefly.
- If the question is not travel-related, politely steer back to travel.
`.trim();

function weatherLine(d, i) {
  const rain = d.rainChance != null ? `, ${d.rainChance}% chance of rain` : d.rainMm != null ? `, ${d.rainMm} mm rain` : '';
  return `- Day ${i + 1}: ${d.description}, ${d.min} to ${d.max} °C${rain}${d.kind === 'typical' ? ' (same date last year)' : ''}`;
}

// "Day 1 = Friday 2027-02-12", so markets and closing days fall on the right weekday
function calendar(startDate, days) {
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(`${startDate}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + i);
    return `Day ${i + 1} = ${date.toLocaleDateString('en', { weekday: 'long', timeZone: 'UTC' })} ${date.toISOString().slice(0, 10)}`;
  }).join(', ');
}

// Prompt that asks Gemini to return a structured itinerary as JSON.
// `road` and `hotels` are facts from the map (see planContext.js); either can be missing.
export function itineraryPrompt(
  { origin, destination, startDate, days, budget, currency, travelStyle, travelers, interests, weather },
  { road, hotels = [] } = {},
) {
  const known = (weather || []).map((d, i) => (d.max == null ? null : weatherLine(d, i))).filter(Boolean);
  return `
Create a ${days}-day ${travelStyle} trip itinerary for ${destination},
starting from ${origin} on ${startDate}, for ${travelers} traveller(s) with a TOTAL budget of ${budget} ${currency}.
${interests ? `Interests: ${interests}.` : ''}
Calendar: ${calendar(startDate, days)}.
${road ? `The drive from ${origin} to ${destination} is ${road.distanceKm} km and about ${road.hours} hours without stops.` : ''}
${known.length ? `Weather at the destination:\n${known.join('\n')}` : ''}
${hotels.length ? `Hotels on the map near the centre: ${hotels.map((h) => [h.name, h.address].filter(Boolean).join(', ')).join('; ')}.` : ''}

Rules:
- The ${days} days include the journey there and back. The traveller is at home until the morning of day 1 (${startDate}) and is
  home again by the end of day ${days}, or by the next morning if the way back is overnight. An overnight journey out leaves
  in the evening of day 1.
- Fill in "legs" first, with the day and time of day of each departure and arrival. "days" must agree with them: until the last
  leg arrives, the only activity is the journey itself, with estimatedCost 0 because its cost is in "legs". Check-in and
  sightseeing come after that. Example: a 12-hour overnight bus leaves on day 1 in the evening and arrives on day 2 in the
  morning, so day 1 has only the journey and check-in is on day 2. The way back works the same.
- Count hotel nights only between arrival and leaving.
- In "days" and "returnTrip", write "your hotel" and never a hotel's name: the traveller chooses one from "hotels".
- Events and markets must fall on a weekday when they are really held.
- Plan each sight for a time and weekday when it is open. Monuments, forts, museums and temples often close around 5 pm, so put them
  in the morning or afternoon, and use evenings for viewpoints, markets, food and shows.
- "travel": find the best way from ${origin} to ${destination} for this budget, style and group. Compare the realistic modes
  (flight, train, bus, car) in "options", including the one you recommend. "legs" is the whole one-way route in order, door to door, including changes and
  the last stretch from the station or airport. Do not give names, numbers or exact departure times
  of flights, trains or buses. Use the same stations and airports everywhere in the plan.
- "hotels": 4 real places to stay that you are confident exist, with at least 2 price levels that fit the budget, close to the
  planned sights. Use a hotel listed above only when it suits and is a real hotel, not a restaurant. "area" is where the hotel
  actually is: for a listed hotel, take it from the address. Leave a hotel out if you are not sure where it is.
- Order each day's activities as the shortest sensible route. "getThere" says how to reach the activity from the previous place,
  with the best mode and a time that fits the real distance, e.g. "Taxi, 20 min". Keep each day within one part of the region.
- Plan around the weather: indoor or sheltered activities when rain is likely, outdoor ones on clear days.
- The budget is a hard limit. The app adds up: "legs" + "returnCost" + the best affordable hotel's pricePerNight x nights x rooms + every
  activity, meal and "transportCost" + "misc". Add this up yourself before you answer. It must come to between 85% and 100% of
  ${budget} ${currency}, never more. If it is too high,
  choose a cheaper way to travel, a simpler hotel and free sights. Keep every price realistic: never lower a price just to fit.
  Only if even the cheapest real choices cost more, say so in "summary". Also say so there if the budget is too low for a real
  "${travelStyle}" trip. Do not write a total in "summary".
- Every hotel in "hotels" must be affordable within this budget for all nights and rooms. "rooms" must be enough for ${travelers} traveller(s).
- All costs, also in "legs" and "options", are in ${currency} for the whole group, except "pricePerNight", which is for one room.
- Give every activity and meal an estimatedCost, and every day a "transportCost" for getting around that day. The journey there and
  back is only in "legs" and "returnCost". An activity that is part of the journey has "kind": "journey", and check-in or check-out
  has "kind": "hotel". Check-out and the journey home are always two separate activities.
- Match the "${travelStyle}" style (e.g. Luxury = premium hotels/dining, Backpacking = hostels/street food).
- Include at least 2 safety tips and 3 packing tips.

Respond ONLY with JSON in exactly this shape:
{
  "title": string,
  "summary": string,
  "currency": "${currency}",
  "travel": {
    "recommendedMode": string,
    "reason": string,
    "legs": [ { "from": string, "to": string, "mode": string, "departs": string (e.g. "Day 1, evening"), "arrives": string (e.g. "Day 2, morning"), "duration": string, "estimatedCost": number, "note": string } ],
    "returnTrip": string (one sentence: when to leave and how),
    "returnCost": number (the whole way back, for the group),
    "options": [ { "mode": string, "duration": string, "estimatedCost": number (one way, all ${travelers} traveller(s) together), "note": string } ]
  },
  "hotels": [ { "name": string, "area": string, "level": "Budget|Mid-range|Luxury", "pricePerNight": number, "reason": string } ],
  "stay": { "nights": number, "rooms": number },
  "days": [
    {
      "day": number,
      "theme": string,
      "activities": [
        { "time": "Morning|Afternoon|Evening", "kind": "sight|journey|hotel", "title": string, "place": string, "getThere": string, "description": string, "estimatedCost": number }
      ],
      "food": [ { "meal": "Breakfast|Lunch|Dinner", "suggestion": string, "estimatedCost": number } ],
      "transport": string,
      "transportCost": number
    }
  ],
  "budgetBreakdown": { "misc": number },
  "safetyTips": [string],
  "packingTips": [string]
}`.trim();
}

// Asks for the same plan again, made cheaper.
export function cheaperPlanPrompt(prompt, plan, { budget, currency }) {
  const { totalEstimatedCost: total, budgetBreakdown, ...rest } = plan;
  return `${prompt}

You already made the plan below. It costs ${total} ${currency}, which is ${total - budget} ${currency} over the budget of ${budget} ${currency}.
Counted: ${Object.entries(budgetBreakdown).map(([k, v]) => `${k} ${v}`).join(', ')}.
Return the whole plan again in the same JSON shape, changed so that it comes to between 90% and 100% of the budget. Save
${total - budget} ${currency} or slightly more, not much more: swap only as many things as that takes, such as transport, hotels, paid
activities or meals, for cheaper ones. Everything you keep also keeps its price.

${JSON.stringify(rest)}`;
}

export function tipsPrompt(destination) {
  return `Give 6 short, practical travel tips for visiting ${destination}: cover money, transport, food, safety, culture and one hidden gem.
Respond ONLY with JSON: { "tips": [ { "category": string, "tip": string } ] }`;
}

// Numbered, so the answer stays short
export function priceLevelsPrompt(category, places) {
  return `Below are real ${category}. Say how expensive each one is compared with others in its own city:
1 = budget, 2 = mid-range, 3 = premium. Judge by what you know of the place or its chain, or by clear words in its name, such as
"hostel", "dhaba" or "palace". Use null when you can't tell. Do not guess.
${places.map((p, i) => `${i + 1}. ${p.name}, ${p.address}`).join('\n')}
Respond ONLY with JSON: { "levels": { "1": number or null, "2": number or null, ... } }`;
}

export function similarTripsPrompt({ destination, currency = 'INR', style, plan, visited }) {
  const themes = (plan?.days || []).map((d) => d.theme).filter(Boolean).slice(0, 7).join('; ');
  return `A traveller has a trip to ${destination}.${style ? ` Their style: ${style}.` : ''}${themes ? ` What they do there: ${themes}.` : ''}
Suggest 5 other destinations with a similar feel (landscape, culture, activities or cost). Include at least one cheaper option.
Do NOT suggest any of these: ${[destination, ...visited].join(', ')}.
Respond ONLY with JSON: { "recommendations": [ { "destination": string, "country": string, "reason": string (say what makes it similar), "bestTimeToVisit": string, "dailyBudget": number (${currency} per person) } ] }`;
}

export function recommendationsPrompt({ currency = 'INR', favorites, style, budget }) {
  return `A traveller likes: ${favorites.length ? favorites.join(', ') : 'no saved places yet'}.
Preferred style: ${style || 'any'}. Typical budget: ${budget || 'moderate'}.
Recommend 5 destinations they'd enjoy that are NOT in their list.
Respond ONLY with JSON: { "recommendations": [ { "destination": string, "country": string, "reason": string, "bestTimeToVisit": string, "dailyBudget": number (${currency} per person) } ] }`;
}
