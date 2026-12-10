import type { LocationHierarchy } from '../types.ts';

export const INDIA_LOCATIONS: LocationHierarchy[] = [
  {
    stateId: 'DL',
    stateName: 'Delhi NCR',
    cities: [
      {
        cityId: 'delhi',
        cityName: 'Delhi',
        isPopular: true,
        image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80',
        localities: [
          'Hauz Khas',
          'Saket',
          'Lajpat Nagar',
          'Dwarka Sector 10',
          'Vasant Kunj',
          'Greater Kailash I & II',
          'Connaught Place',
          'Karol Bagh',
          'South Extension',
          'Malviya Nagar',
          'Rohini Sector 13',
          'Pitampura',
          'Janakpuri'
        ]
      },
      {
        cityId: 'noida',
        cityName: 'Noida',
        isPopular: true,
        image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80',
        localities: [
          'Sector 62',
          'Sector 18',
          'Sector 137',
          'Sector 75',
          'Sector 128',
          'Sector 50',
          'Sector 76',
          'Sector 150',
          'Noida Expressway',
          'Greater Noida West (Noida Extension)',
          'Knowledge Park III'
        ]
      },
      {
        cityId: 'gurgaon',
        cityName: 'Gurgaon (Gurugram)',
        isPopular: true,
        image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
        localities: [
          'Cyber City / DLF Phase 2',
          'Golf Course Road',
          'Golf Course Extension',
          'Sector 56',
          'Sohna Road',
          'DLF Phase 3',
          'DLF Phase 4',
          'Sector 48',
          'Sector 57',
          'MG Road'
        ]
      }
    ]
  },
  {
    stateId: 'KA',
    stateName: 'Karnataka',
    cities: [
      {
        cityId: 'bangalore',
        cityName: 'Bangalore (Bengaluru)',
        isPopular: true,
        image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80',
        localities: [
          'Koramangala',
          'Indiranagar',
          'HSR Layout',
          'Whitefield',
          'Bellandur / Outer Ring Road',
          'Electronic City Phase 1',
          'BTM Layout',
          'Jayanagar',
          'Marathahalli',
          'Sarjapur Road',
          'JP Nagar',
          'Hebbal'
        ]
      }
    ]
  },
  {
    stateId: 'GJ',
    stateName: 'Gujarat',
    cities: [
      {
        cityId: 'ahmedabad',
        cityName: 'Ahmedabad',
        isPopular: true,
        image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80',
        localities: [
          'SG Highway',
          'Prahlad Nagar',
          'Bodakdev',
          'Satellite',
          'Vastrapur',
          'Thaltej',
          'Gota',
          'Bopal'
        ]
      }
    ]
  },
  {
    stateId: 'CH',
    stateName: 'Chandigarh Tri-City',
    cities: [
      {
        cityId: 'chandigarh',
        cityName: 'Chandigarh',
        isPopular: true,
        image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80',
        localities: [
          'Sector 35',
          'Sector 17',
          'Sector 8',
          'Sector 22',
          'Mohali Phase 7',
          'Mohali Sector 70',
          'Panchkula Sector 20'
        ]
      }
    ]
  },
  {
    stateId: 'WB',
    stateName: 'West Bengal',
    cities: [
      {
        cityId: 'kolkata',
        cityName: 'Kolkata',
        isPopular: true,
        image: 'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=800&q=80',
        localities: [
          'Salt Lake (Sector V & Sector I-III)',
          'New Town (Action Area I, II, III)',
          'Park Street / Camac Street',
          'Ballygunge',
          'Rajarhat',
          'Alipore',
          'Gariahat',
          'Jadavpur',
          'EM Bypass',
          'Behala'
        ]
      }
    ]
  }
];

// Helper functions for easy dynamic location expansion
export const getAllCities = () => {
  const list: { cityId: string; cityName: string; stateName: string; isPopular?: boolean; image?: string }[] = [];
  INDIA_LOCATIONS.forEach(state => {
    state.cities.forEach(c => {
      list.push({
        cityId: c.cityId,
        cityName: c.cityName,
        stateName: state.stateName,
        isPopular: c.isPopular,
        image: c.image
      });
    });
  });
  return list;
};

export const getLocalitiesForCity = (cityNameOrId: string): string[] => {
  const norm = cityNameOrId.toLowerCase().trim();
  for (const state of INDIA_LOCATIONS) {
    for (const city of state.cities) {
      if (city.cityId === norm || city.cityName.toLowerCase().includes(norm)) {
        return city.localities;
      }
    }
  }
  return ['City Center', 'Sector 1', 'Main Road', 'Civil Lines'];
};
