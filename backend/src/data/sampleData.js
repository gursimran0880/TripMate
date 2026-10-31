// Sample dummy data. Used when an API key is missing (demo mode) and for seeding.

// Royalty-free hotel photos from Unsplash.
export const HOTEL_IMAGES = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=70',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=70',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=70',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=70',
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=70',
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=70',
];

export const SAMPLE_HOTELS = [
  { id: 'h1', name: 'The Azure Bay Resort', address: 'Calangute Beach Rd, Goa', lat: 15.5439, lng: 73.7553, pricePerNight: 145, rating: 4.7 },
  { id: 'h2', name: 'Backpackers Nest Hostel', address: 'Anjuna, Goa', lat: 15.5733, lng: 73.7407, pricePerNight: 18, rating: 4.3 },
  { id: 'h3', name: 'Palm Grove Boutique Stay', address: 'Candolim, Goa', lat: 15.518, lng: 73.7623, pricePerNight: 72, rating: 4.5 },
  { id: 'h4', name: 'Heritage Panjim Inn', address: 'Fontainhas, Panaji, Goa', lat: 15.4989, lng: 73.8313, pricePerNight: 58, rating: 4.4 },
  { id: 'h5', name: 'Sunset Cliff Villas', address: 'Vagator, Goa', lat: 15.6005, lng: 73.7339, pricePerNight: 210, rating: 4.8 },
  { id: 'h6', name: 'Budget Comfort Rooms', address: 'Mapusa, Goa', lat: 15.5937, lng: 73.8142, pricePerNight: 25, rating: 3.9 },
].map((h, i) => ({ ...h, image: HOTEL_IMAGES[i % HOTEL_IMAGES.length], estimated: true }));

export const SAMPLE_ITINERARY = {
  title: '3 Days of Sun, Spice & Heritage in Goa',
  summary: 'A relaxed mix of beaches, Portuguese heritage and Goan food, grouped by area to keep travel short. (Demo data: add GEMINI_API_KEY for real AI plans.)',
  currency: 'USD',
  totalEstimatedCost: 420,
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
