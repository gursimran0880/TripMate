// ---------------------------------------------------------------
// Prompt engineering lives here so it's easy to tweak in one place.
// ---------------------------------------------------------------

// System prompt for the chatbot: defines the assistant's personality and rules.
export const TRAVEL_GUIDE_PROMPT = `
You are "TripMate", a friendly, expert travel guide.

Your goals:
1. Give practical, specific suggestions (real place names, neighbourhoods, dishes, transport options).
2. Be budget-conscious: mention approximate costs in the user's currency if known (else USD),
   and always offer at least one cheaper alternative.
3. Include relevant safety tips (scams, areas to avoid at night, health, emergency numbers) when the topic is a destination.
4. When asked for a plan, produce an optimized, geographically sensible order to minimise travel time.
5. Cover local food, transport guidance, best time to visit and etiquette when useful.

Style:
- Use short markdown sections and bullet points. Keep answers under ~250 words unless asked for detail.
- If information may be outdated (prices, visa rules), say so briefly.
- If the question is not travel-related, politely steer back to travel.
`.trim();

// Prompt that asks Gemini to return a structured itinerary as JSON.
export function itineraryPrompt({ destination, days, budget, currency, travelStyle, travelers, interests }) {
  return `
Create a ${days}-day ${travelStyle} trip itinerary for ${destination}
for ${travelers} traveller(s) with a TOTAL budget of ${budget} ${currency}.
${interests ? `Interests: ${interests}.` : ''}

Rules:
- Group nearby places on the same day to minimise transit.
- Keep the total estimated cost within the budget; costs are in ${currency}.
- Match the "${travelStyle}" style (e.g. Luxury = premium hotels/dining, Backpacking = hostels/street food).
- Include at least 2 safety tips and 3 packing tips.

Respond ONLY with JSON in exactly this shape:
{
  "title": string,
  "summary": string,
  "currency": "${currency}",
  "totalEstimatedCost": number,
  "days": [
    {
      "day": number,
      "theme": string,
      "activities": [
        { "time": "Morning|Afternoon|Evening", "title": string, "place": string, "description": string, "estimatedCost": number }
      ],
      "food": [ { "meal": "Breakfast|Lunch|Dinner", "suggestion": string, "estimatedCost": number } ],
      "transport": string,
      "dailyCost": number
    }
  ],
  "budgetBreakdown": { "accommodation": number, "food": number, "transport": number, "activities": number, "misc": number },
  "safetyTips": [string],
  "packingTips": [string]
}`.trim();
}

export function tipsPrompt(destination) {
  return `Give 6 short, practical travel tips for visiting ${destination}: cover money, transport, food, safety, culture and one hidden gem.
Respond ONLY with JSON: { "tips": [ { "category": string, "tip": string } ] }`;
}

export function similarTripsPrompt({ destination, style, plan, visited }) {
  const themes = (plan?.days || []).map((d) => d.theme).filter(Boolean).slice(0, 7).join('; ');
  return `A traveller has a trip to ${destination}.${style ? ` Their style: ${style}.` : ''}${themes ? ` What they do there: ${themes}.` : ''}
Suggest 5 other destinations with a similar feel (landscape, culture, activities or cost). Include at least one cheaper option.
Do NOT suggest any of these: ${[destination, ...visited].join(', ')}.
Respond ONLY with JSON: { "recommendations": [ { "destination": string, "country": string, "reason": string (say what makes it similar), "bestTimeToVisit": string, "estimatedDailyBudgetUSD": number } ] }`;
}

export function recommendationsPrompt({ favorites, style, budget }) {
  return `A traveller likes: ${favorites.length ? favorites.join(', ') : 'no saved places yet'}.
Preferred style: ${style || 'any'}. Typical budget: ${budget || 'moderate'}.
Recommend 5 destinations they'd enjoy that are NOT in their list.
Respond ONLY with JSON: { "recommendations": [ { "destination": string, "country": string, "reason": string, "bestTimeToVisit": string, "estimatedDailyBudgetUSD": number } ] }`;
}
