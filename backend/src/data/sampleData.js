// Sample dummy data. Used when an API key is missing (demo mode) and for seeding.

export const SAMPLE_HOTELS = [
  { id: 'h1', name: 'The Azure Bay Resort', address: 'Calangute Beach Rd, Goa', lat: 15.5439, lng: 73.7553 },
  { id: 'h2', name: 'Backpackers Nest Hostel', address: 'Anjuna, Goa', lat: 15.5733, lng: 73.7407 },
  { id: 'h3', name: 'Palm Grove Boutique Stay', address: 'Candolim, Goa', lat: 15.518, lng: 73.7623 },
  { id: 'h4', name: 'Heritage Panjim Inn', address: 'Fontainhas, Panaji, Goa', lat: 15.4989, lng: 73.8313 },
  { id: 'h5', name: 'Sunset Cliff Villas', address: 'Vagator, Goa', lat: 15.6005, lng: 73.7339 },
  { id: 'h6', name: 'Budget Comfort Rooms', address: 'Mapusa, Goa', lat: 15.5937, lng: 73.8142 },
];

export const SAMPLE_RECOMMENDATIONS = [
  { destination: 'Lisbon', country: 'Portugal', reason: 'Old streets, sea views and good food at fair prices.', bestTimeToVisit: 'Apr to Jun', estimatedDailyBudgetUSD: 90 },
  { destination: 'Hoi An', country: 'Vietnam', reason: 'A walkable old town close to quiet beaches.', bestTimeToVisit: 'Feb to May', estimatedDailyBudgetUSD: 45 },
  { destination: 'Udaipur', country: 'India', reason: 'Lakes, palaces and rooftop dinners.', bestTimeToVisit: 'Oct to Mar', estimatedDailyBudgetUSD: 40 },
];

export const SAMPLE_ITINERARY = {
  title: '3 Days of Sun, Spice & Heritage in Goa',
  summary: 'A relaxed mix of beaches, Portuguese heritage and Goan food, grouped by area to keep travel short. (Demo data: add GEMINI_API_KEY for real AI plans.)',
  currency: 'USD',
  totalEstimatedCost: 420,
  travel: {
    recommendedMode: 'Flight',
    reason: 'The quickest way for a short trip.',
    legs: [
      { from: 'Home', to: 'Goa airport', mode: 'Flight', duration: '2 h', estimatedCost: 50, note: 'Book early for lower fares.' },
      { from: 'Goa airport', to: 'Calangute', mode: 'Taxi', duration: '1 h', estimatedCost: 15, note: 'Use the prepaid counter.' },
    ],
    returnTrip: 'Fly back in the evening of the last day.',
    options: [
      { mode: 'Flight', duration: '2 h', estimatedCost: 50, note: 'Fastest' },
      { mode: 'Train', duration: '12 h', estimatedCost: 15, note: 'Cheapest' },
    ],
  },
  hotels: [
    { name: 'Heritage Panjim Inn', area: 'Fontainhas', level: 'Mid-range', pricePerNight: 60, reason: 'Close to the old quarter.' },
    { name: 'Backpackers Nest Hostel', area: 'Anjuna', level: 'Budget', pricePerNight: 15, reason: 'Near the beach and nightlife.' },
  ],
  days: [
    {
      day: 1, theme: 'North Goa beaches',
      activities: [
        { time: 'Morning', title: 'Beach walk', place: 'Calangute Beach', description: 'Start early before the crowds.', estimatedCost: 0 },
        { time: 'Afternoon', title: 'Fort visit', place: 'Fort Aguada', description: '17th-century Portuguese fort with lighthouse views.', estimatedCost: 2 },
        { time: 'Evening', title: 'Sunset', place: 'Baga Beach', description: 'Shacks with live music.', estimatedCost: 15 },
      ],
      food: [
        { meal: 'Lunch', suggestion: 'Goan fish thali at a beach shack', estimatedCost: 6 },
        { meal: 'Dinner', suggestion: 'Prawn balchão at Britto\'s', estimatedCost: 14 },
      ],
      transport: 'Rent a scooter (~$5/day). Wear a helmet.',
      dailyCost: 120,
    },
    {
      day: 2, theme: 'Old Goa & Panjim heritage',
      activities: [
        { time: 'Morning', title: 'Churches of Old Goa', place: 'Basilica of Bom Jesus', description: 'UNESCO World Heritage site.', estimatedCost: 0 },
        { time: 'Afternoon', title: 'Latin Quarter walk', place: 'Fontainhas, Panaji', description: 'Colourful Portuguese houses.', estimatedCost: 0 },
        { time: 'Evening', title: 'River cruise', place: 'Mandovi River', description: 'Cultural cruise with folk dance.', estimatedCost: 8 },
      ],
      food: [{ meal: 'Lunch', suggestion: 'Xacuti and poi bread', estimatedCost: 7 }],
      transport: 'Local bus from Mapusa to Panjim (~$0.50).',
      dailyCost: 140,
    },
    {
      day: 3, theme: 'Nature & markets',
      activities: [
        { time: 'Morning', title: 'Spice plantation tour', place: 'Ponda', description: 'Guided tour with lunch.', estimatedCost: 12 },
        { time: 'Evening', title: 'Night market', place: 'Arpora Saturday Night Market', description: 'Street food and souvenirs.', estimatedCost: 10 },
      ],
      food: [{ meal: 'Dinner', suggestion: 'Bebinca dessert at the market', estimatedCost: 3 }],
      transport: 'Taxi for the day trip (~$30) or scooter.',
      dailyCost: 160,
    },
  ],
  budgetBreakdown: { accommodation: 180, food: 90, transport: 60, activities: 50, misc: 40 },
  safetyTips: ['Avoid swimming at beaches flagged red during monsoon.', 'Use registered taxis or the GoaMiles app at night.'],
  packingTips: ['Light cotton clothes', 'Sunscreen SPF 50', 'Reusable water bottle'],
};
