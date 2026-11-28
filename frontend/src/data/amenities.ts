import { Amenity } from '../types';

export const MASTER_AMENITIES: Amenity[] = [
  { id: 'wifi', name: 'High-Speed Wi-Fi', icon: 'Wifi', category: 'essential' },
  { id: 'ac', name: 'Air Conditioning', icon: 'AirVent', category: 'comfort' },
  { id: 'power_backup', name: '24/7 Power Backup', icon: 'Zap', category: 'essential' },
  { id: 'lift', name: 'Elevator / Lift', icon: 'ArrowUpDown', category: 'essential' },
  { id: 'security', name: 'Gated 24/7 Security & CCTV', icon: 'ShieldCheck', category: 'safety' },
  { id: 'parking', name: 'Reserved Parking', icon: 'Car', category: 'essential' },
  { id: 'gym', name: 'Fitness Gym', icon: 'Dumbbell', category: 'lifestyle' },
  { id: 'pool', name: 'Swimming Pool', icon: 'Waves', category: 'lifestyle' },
  { id: 'balcony', name: 'Private Balcony', icon: 'Sun', category: 'comfort' },
  { id: 'attached_bath', name: 'Attached Bathrooms', icon: 'Bath', category: 'essential' },
  { id: 'modular_kitchen', name: 'Modular Kitchen & Piped Gas', icon: 'UtensilsCrossed', category: 'comfort' },
  { id: 'food_included', name: 'Homestyle Meals (Breakfast/Dinner)', icon: 'Soup', category: 'pg_special' },
  { id: 'housekeeping', name: 'Daily Housekeeping', icon: 'Sparkles', category: 'pg_special' },
  { id: 'laundry', name: 'Washing Machine / Laundry', icon: 'Shirt', category: 'essential' },
  { id: 'water_purifier', name: 'RO Water Purifier', icon: 'Droplets', category: 'essential' },
  { id: 'clubhouse', name: 'Clubhouse & Lounge', icon: 'Coffee', category: 'lifestyle' },
  { id: 'intercom', name: 'Intercom Facility', icon: 'PhoneCall', category: 'safety' },
  { id: 'refrigerator', name: 'Refrigerator', icon: 'Refrigerator', category: 'comfort' }
];

export const getAmenityById = (id: string): Amenity | undefined => {
  return MASTER_AMENITIES.find(a => a.id === id);
};
