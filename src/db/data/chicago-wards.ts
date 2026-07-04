export interface WardLocation {
  ward_id: number;
  name: string;
  lat: number;
  lng: number;
}

export const CHICAGO_WARDS: WardLocation[] = [
  { ward_id: 1, name: "West Town", lat: 41.91, lng: -87.68 },
  { ward_id: 2, name: "Near North Side", lat: 41.90, lng: -87.64 },
  { ward_id: 3, name: "Bronzeville", lat: 41.81, lng: -87.62 },
  { ward_id: 4, name: "Kenwood", lat: 41.81, lng: -87.60 },
  { ward_id: 5, name: "Hyde Park", lat: 41.79, lng: -87.59 },
  { ward_id: 6, name: "Chatham", lat: 41.74, lng: -87.61 },
  { ward_id: 7, name: "South Shore", lat: 41.75, lng: -87.56 },
  { ward_id: 8, name: "Avalon Park", lat: 41.74, lng: -87.58 },
  { ward_id: 9, name: "Roseland", lat: 41.70, lng: -87.62 },
  { ward_id: 10, name: "East Side", lat: 41.70, lng: -87.54 },
  { ward_id: 11, name: "Bridgeport", lat: 41.83, lng: -87.65 },
  { ward_id: 12, name: "McKinley Park", lat: 41.83, lng: -87.67 },
  { ward_id: 13, name: "Clearing", lat: 41.77, lng: -87.77 },
  { ward_id: 14, name: "Archer Heights", lat: 41.80, lng: -87.72 },
  { ward_id: 15, name: "West Englewood", lat: 41.77, lng: -87.67 },
  { ward_id: 16, name: "Englewood", lat: 41.77, lng: -87.65 },
  { ward_id: 17, name: "Auburn Gresham", lat: 41.74, lng: -87.65 },
  { ward_id: 18, name: "Ashburn", lat: 41.74, lng: -87.70 },
  { ward_id: 19, name: "Beverly", lat: 41.71, lng: -87.67 },
  { ward_id: 20, name: "Woodlawn", lat: 41.78, lng: -87.60 },
  { ward_id: 21, name: "Washington Heights", lat: 41.72, lng: -87.64 },
  { ward_id: 22, name: "Little Village", lat: 41.84, lng: -87.71 },
  { ward_id: 23, name: "Garfield Ridge", lat: 41.79, lng: -87.77 },
  { ward_id: 24, name: "North Lawndale", lat: 41.86, lng: -87.71 },
  { ward_id: 25, name: "Pilsen", lat: 41.85, lng: -87.65 },
  { ward_id: 26, name: "Humboldt Park", lat: 41.90, lng: -87.71 },
  { ward_id: 27, name: "Near West Side", lat: 41.88, lng: -87.66 },
  { ward_id: 28, name: "East Garfield Park", lat: 41.88, lng: -87.70 },
  { ward_id: 29, name: "Austin", lat: 41.89, lng: -87.76 },
  { ward_id: 30, name: "Belmont Cragin", lat: 41.93, lng: -87.76 },
  { ward_id: 31, name: "Hermosa", lat: 41.92, lng: -87.73 },
  { ward_id: 32, name: "Lake View", lat: 41.94, lng: -87.66 },
  { ward_id: 33, name: "Albany Park", lat: 41.97, lng: -87.71 },
  { ward_id: 34, name: "Morgan Park", lat: 41.69, lng: -87.66 },
  { ward_id: 35, name: "Logan Square", lat: 41.92, lng: -87.70 },
  { ward_id: 36, name: "Portage Park", lat: 41.94, lng: -87.76 },
  { ward_id: 37, name: "West Humboldt Park", lat: 41.90, lng: -87.74 },
  { ward_id: 38, name: "Dunning", lat: 41.94, lng: -87.80 },
  { ward_id: 39, name: "North Park", lat: 41.98, lng: -87.72 },
  { ward_id: 40, name: "Lincoln Square", lat: 41.98, lng: -87.68 },
  { ward_id: 41, name: "Edison Park", lat: 42.00, lng: -87.81 },
  { ward_id: 42, name: "River North", lat: 41.89, lng: -87.63 },
  { ward_id: 43, name: "Lincoln Park", lat: 41.92, lng: -87.64 },
  { ward_id: 44, name: "Boystown", lat: 41.94, lng: -87.64 },
  { ward_id: 45, name: "Jefferson Park", lat: 41.97, lng: -87.76 },
  { ward_id: 46, name: "Uptown", lat: 41.96, lng: -87.65 },
  { ward_id: 47, name: "North Center", lat: 41.95, lng: -87.68 },
  { ward_id: 48, name: "Edgewater", lat: 41.98, lng: -87.66 },
  { ward_id: 49, name: "Rogers Park", lat: 42.01, lng: -87.67 },
  { ward_id: 50, name: "West Ridge", lat: 42.00, lng: -87.70 },
];

export function getWardLocation(wardId: number): WardLocation | undefined {
  return CHICAGO_WARDS.find((w) => w.ward_id === wardId);
}
