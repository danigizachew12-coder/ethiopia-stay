export interface Property {
  id: string;
  title: string;
  location: string;
  city: string;
  description: string;
  pricePerNight: number;
  rating: number;
  reviewCount: number;
  images: string[];
  amenities: string[];
  hostId: string;
  hostName: string;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  featured?: boolean;
}

export interface Destination {
  name: string;
  slug: string;
  image: string;
  propertyCount: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "guest" | "host" | "admin";
  joinedAt: string;
  avatar?: string;
}

export interface AdminStats {
  totalUsers: number;
  totalListings: number;
  totalBookings: number;
  totalRevenue: number;
}
