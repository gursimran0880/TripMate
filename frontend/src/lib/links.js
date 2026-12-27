// Links to live prices, reviews and directions. Google Maps opens in its app on phones.

const directions = (params) => `https://www.google.com/maps/dir/?${new URLSearchParams({ api: 1, ...params })}`;

export const journeyUrl = (origin, destination) => directions({ origin, destination });

// Directions through a day's places, in order.
export function dayRouteUrl(places, destination) {
  const stops = places.map((p) => `${p}, ${destination}`);
  const between = stops.slice(1, -1).slice(0, 9); // Google Maps accepts nine stops on the way
  return directions({ origin: stops[0], destination: stops.at(-1), ...(between.length && { waypoints: between.join('|') }) });
}

export function hotelLinks(hotel, destination, { checkin, checkout, travelers } = {}) {
  const query = [hotel.name, hotel.area, destination].filter(Boolean).join(', ');
  const dates = checkin && checkout > checkin ? { checkin, checkout } : {};
  return {
    prices: `https://www.booking.com/searchresults.html?${new URLSearchParams({ ss: query, ...dates, ...(travelers && { group_adults: travelers }) })}`,
    reviews: `https://www.google.com/maps/search/?${new URLSearchParams({ api: 1, query })}`,
  };
}
