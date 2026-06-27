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
  hostVerified?: boolean;
  safetyChecked?: boolean;
  reportCount?: number;
  isActive?: boolean;
  latitude?: number | null;
  longitude?: number | null;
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

export interface Payout {
  id: string;
  booking_id: string;
  property_id: string;
  host_id: string;
  booking_revenue: number;
  platform_fee: number;
  host_earnings: number;
  status: "pending" | "processing" | "completed" | "failed";
  payout_reference?: string | null;
  paid_at?: string | null;
  created_at: string;
  updated_at?: string;
  properties?: {
    title?: string;
  } | null;
}
