export type Urgency = "urgent" | "soon" | "fresh";

export interface Listing {
  id: string;
  hostName: string;
  eventType: string;
  foodType: string;
  quantityMeals: number;
  photo: string;
  location: string;
  distanceKm: number;
  postedAt: string; // ISO
  expiresInMin: number;
  status: "open" | "matched" | "picked" | "expired";
  matchedNgoId?: string;
}

export interface NGO {
  id: string;
  name: string;
  verified: boolean;
  regNo: string;
  rating: number;
  pickupsCompleted: number;
  capacityMeals: number;
  distanceKm: number;
  city: string;
  logo: string;
}

export const ngos: NGO[] = [
  {
    id: "ngo-1",
    name: "Roti Bank Mumbai",
    verified: true,
    regNo: "MH/2015/0021",
    rating: 4.9,
    pickupsCompleted: 1240,
    capacityMeals: 400,
    distanceKm: 1.2,
    city: "Mumbai",
    logo: "🍲",
  },
  {
    id: "ngo-2",
    name: "Feeding Hands Foundation",
    verified: true,
    regNo: "DL/2018/1109",
    rating: 4.8,
    pickupsCompleted: 862,
    capacityMeals: 250,
    distanceKm: 2.4,
    city: "Delhi",
    logo: "🤲",
  },
  {
    id: "ngo-3",
    name: "Annadaan Trust",
    verified: true,
    regNo: "KA/2019/0447",
    rating: 4.7,
    pickupsCompleted: 512,
    capacityMeals: 180,
    distanceKm: 3.8,
    city: "Bengaluru",
    logo: "🌾",
  },
];

export const listings: Listing[] = [
  {
    id: "l-1",
    hostName: "Sharma Wedding",
    eventType: "Wedding reception",
    foodType: "North Indian veg thali",
    quantityMeals: 180,
    photo: "🍛",
    location: "Bandra West, Mumbai",
    distanceKm: 1.2,
    postedAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    expiresInMin: 42,
    status: "open",
  },
  {
    id: "l-2",
    hostName: "Kapoor Sangeet",
    eventType: "Sangeet",
    foodType: "Chaat & sweets",
    quantityMeals: 90,
    photo: "🥘",
    location: "Powai, Mumbai",
    distanceKm: 4.6,
    postedAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
    expiresInMin: 128,
    status: "open",
  },
  {
    id: "l-3",
    hostName: "TCS Annual Day",
    eventType: "Corporate event",
    foodType: "South Indian meals",
    quantityMeals: 240,
    photo: "🍚",
    location: "Andheri East, Mumbai",
    distanceKm: 6.1,
    postedAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    expiresInMin: 210,
    status: "open",
  },
  {
    id: "l-4",
    hostName: "Verma Birthday",
    eventType: "Birthday party",
    foodType: "Pizza & pasta",
    quantityMeals: 45,
    photo: "🍕",
    location: "Juhu, Mumbai",
    distanceKm: 2.9,
    postedAt: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
    expiresInMin: 25,
    status: "open",
  },
  {
    id: "l-5",
    hostName: "Iyer Housewarming",
    eventType: "Griha Pravesh",
    foodType: "Sambar rice, curd rice, sweets",
    quantityMeals: 60,
    photo: "🍮",
    location: "Matunga, Mumbai",
    distanceKm: 3.3,
    postedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    expiresInMin: 165,
    status: "open",
  },
];

export const impactStats = {
  mealsSaved: 128420,
  kgDiverted: 42807,
  activeCities: 14,
  ngoPartners: 96,
};

export const cityImpact = [
  { city: "Mumbai", meals: 42800 },
  { city: "Delhi", meals: 31200 },
  { city: "Bengaluru", meals: 22400 },
  { city: "Pune", meals: 12100 },
  { city: "Hyderabad", meals: 9800 },
  { city: "Chennai", meals: 7300 },
];

export const weeklyTrend = [
  { day: "Mon", meals: 1420 },
  { day: "Tue", meals: 1680 },
  { day: "Wed", meals: 1510 },
  { day: "Thu", meals: 1880 },
  { day: "Fri", meals: 2340 },
  { day: "Sat", meals: 3120 },
  { day: "Sun", meals: 2890 },
];

export const leaderboard = [
  { name: "Roti Bank Mumbai", meals: 8420, type: "NGO" },
  { name: "Taj Banquets", meals: 6120, type: "Host" },
  { name: "Feeding Hands", meals: 5340, type: "NGO" },
  { name: "ITC Grand", meals: 4820, type: "Host" },
  { name: "Annadaan Trust", meals: 3960, type: "NGO" },
];

export function urgencyOf(minutes: number): Urgency {
  if (minutes < 60) return "urgent";
  if (minutes < 180) return "soon";
  return "fresh";
}
