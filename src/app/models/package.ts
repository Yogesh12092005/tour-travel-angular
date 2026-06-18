export interface Package {
  _id?: string;
  id?: string;
  title: string;
  description: string;
  location: string;
  startLocation?: string;
  endLocation?: string;
  duration: string;
  price: number;
  category: string;
  image: string;
  rating?: number;
  reviews?: number;
  highlights?: string[];
  inclusions?: string[];
  exclusions?: string[];
  itinerary?: string[];
  available?: boolean;
  maxTravelers?: number;
  difficulty?: string;
  bestSeason?: string;
}
