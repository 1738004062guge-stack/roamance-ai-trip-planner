export type Lang = "zh" | "en" | "de";

export type StopCategory =
  | "sight"
  | "museum"
  | "food"
  | "walk"
  | "nature"
  | "shop"
  | "cafe";

export interface TripStop {
  id: string;
  time: string;
  duration: string;
  title: string;
  subtitle?: string;
  category: StopCategory;
  neighborhood: string;
  description: string;
  photoTip: string;
  tags: string[];
  estimatedCost: number; // in CNY (displayed with currency conversion or CNY/EUR/USD symbol cleanly)
  lat: number;
  lng: number;
  address?: string;
  imageUrl: string;
  landmarkQuery?: string; // Real landmark name for realistic photo verification/lookup
  personalNote?: string; // User's booking confirmation code or custom memo
}

export interface IntercityTransfer {
  fromCity: string;
  toCity: string;
  mode: "rail" | "flight" | "drive";
  durationLabel: string;
  distanceKm: number;
  tip: string;
}

export interface TripDay {
  day: number;
  dateLabel: string;
  theme: string;
  vibeQuote: string;
  cityName?: string;
  cityCenter?: { lat: number; lng: number };
  intercityTransfer?: IntercityTransfer;
  stops: TripStop[];
}

export interface BudgetItem {
  id: string;
  category: "transport" | "stay" | "food" | "activity" | "shopping";
  label: string;
  amount: number;
  note: string;
}

export interface ChecklistItem {
  id: string;
  category: "docs" | "outfit" | "camera" | "essentials" | "booking";
  label: string;
  checked: boolean;
  tip?: string;
}

export interface TripHotel {
  name: string;
  address: string;
  lat: number;
  lng: number;
}

export interface TripTravelVault {
  outboundFlight?: string;
  returnFlight?: string;
  hotelBookingRef?: string;
  emergencyNote?: string;
}

export interface TripPlan {
  id: string;
  slug?: string; // links curated trips across languages
  lang: Lang;
  title: string;
  englishTitle: string;
  destination: string;
  country: string;
  coverImage: string;
  summary: string;
  vibeTags: string[];
  daysCount: number;
  startDate?: string; // YYYY-MM-DD for weekday closure warnings
  hotel?: TripHotel | null;
  travelVault?: TripTravelVault;
  checkedStopIds?: string[];
  travelers: string;
  targetBudget: number; // User-defined custom budget target
  totalBudget: number; // Sum of budgetBreakdown items
  currency: string;
  bestSeason: string;
  createdAt: string;
  source: "ai" | "curated";
  center: {
    lat: number;
    lng: number;
    zoom: number;
  };
  days: TripDay[];
  budgetBreakdown: BudgetItem[];
  checklist: ChecklistItem[];
}

export interface MultiCityLeg {
  destination: string;
  days: number;
}

export interface GenerateTripRequest {
  prompt: string;
  destination?: string;
  days?: number;
  multiCities?: MultiCityLeg[];
  customBudget?: number;
  travelers?: string;
  vibes?: string[];
  lang?: Lang;
  customApi?: {
    apiKey?: string;
    baseUrl?: string;
    model?: string;
  };
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  changesSummary?: string[];
}

export interface ChatRefineRequest {
  trip: TripPlan;
  message: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  activeDay?: number;
  lang?: Lang;
  customApi?: {
    apiKey?: string;
    baseUrl?: string;
    model?: string;
  };
}

export interface ChatRefineResponse {
  reply: string;
  changesSummary: string[];
  updatedTrip: TripPlan;
  source: "ai" | "curated";
  aiError?: string;
}
