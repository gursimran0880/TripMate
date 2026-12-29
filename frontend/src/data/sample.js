// Static sample data used for the landing page and defaults.
import { Backpack, Compass, Family, Gem, Mountain } from '../icons';

export const POPULAR_DESTINATIONS = [
  { name: 'Kyoto, Japan', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=70', tag: 'Culture' },
  { name: 'Santorini, Greece', image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=70', tag: 'Luxury' },
  { name: 'Bali, Indonesia', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=70', tag: 'Backpacking' },
  { name: 'Swiss Alps', image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800&q=70', tag: 'Adventure' },
];

export const TRAVEL_STYLES = [
  { value: 'Adventure', icon: Mountain, hint: 'Hikes, thrills, outdoors' },
  { value: 'Luxury', icon: Gem, hint: 'Premium stays & dining' },
  { value: 'Backpacking', icon: Backpack, hint: 'Hostels & street food' },
  { value: 'Family', icon: Family, hint: 'Kid-friendly & relaxed' },
  { value: 'Solo', icon: Compass, hint: 'Safe, social, flexible' },
];

export const DEFAULT_CHECKLIST = [
  'Passport / ID',
  'Tickets & booking confirmations',
  'Travel insurance',
  'Phone charger & power bank',
  'Universal adapter',
  'Medicines & first-aid kit',
  'Local currency / cards',
  'Offline maps downloaded',
];

export const EXPENSE_CATEGORIES = ['Transport', 'Stay', 'Food', 'Activities', 'Shopping', 'Other'];

export const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'SGD', 'AED', 'THB'];
