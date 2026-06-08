import { AdminStats, Destination, Property, User } from "@/types";

export const destinations: Destination[] = [
  {
    name: "Addis Ababa",
    slug: "addis-ababa",
    image: "https://images.unsplash.com/photo-1609137144813-7d9921338f1a?w=800&q=80",
    propertyCount: 48,
  },
  {
    name: "Bahir Dar",
    slug: "bahir-dar",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80",
    propertyCount: 22,
  },
  {
    name: "Gondar",
    slug: "gondar",
    image: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=800&q=80",
    propertyCount: 18,
  },
  {
    name: "Hawassa",
    slug: "hawassa",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
    propertyCount: 15,
  },
  {
    name: "Lalibela",
    slug: "lalibela",
    image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80",
    propertyCount: 12,
  },
  {
    name: "Adama",
    slug: "adama",
    image: "https://images.unsplash.com/photo-1476514525535-07fb3b4fcc5f?w=800&q=80",
    propertyCount: 10,
  },
];

export const properties: Property[] = [
  {
    id: "1",
    title: "Skyline Luxury Apartment — Bole",
    location: "Bole Road, Addis Ababa",
    city: "Addis Ababa",
    description:
      "A premium penthouse-style apartment in Addis Ababa's most sought-after district. Floor-to-ceiling windows frame panoramic city views, while Italian marble finishes, a gourmet kitchen, and 24-hour concierge service deliver five-star comfort. Steps from embassies, fine dining, and Bole International Airport.",
    pricePerNight: 120,
    rating: 4.95,
    reviewCount: 214,
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1200&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80",
    ],
    amenities: [
      "High-Speed WiFi",
      "Air Conditioning",
      "Gourmet Kitchen",
      "City View",
      "Gym Access",
      "Concierge",
      "Secure Parking",
    ],
    hostId: "host1",
    hostName: "Abebe Kebede",
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 2,
    featured: true,
  },
  {
    id: "2",
    title: "Lake Tana View Resort & Spa",
    location: "Lake Shore, Bahir Dar",
    city: "Bahir Dar",
    description:
      "An elegant lakeside resort perched on the shores of Lake Tana, Ethiopia's largest lake. Wake to sunrise over azure waters, dine on fresh tilapia at the waterfront restaurant, and explore ancient island monasteries by boat. Infinity pool, spa treatments, and private balconies in every suite.",
    pricePerNight: 95,
    rating: 4.88,
    reviewCount: 167,
    images: [
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80",
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=80",
      "https://images.unsplash.com/photo-1518780664697-55e3ad9cd7d5?w=1200&q=80",
    ],
    amenities: [
      "Lake View",
      "Infinity Pool",
      "Spa & Wellness",
      "Restaurant",
      "Boat Tours",
      "Breakfast Included",
      "WiFi",
    ],
    hostId: "host2",
    hostName: "Tigist Haile",
    maxGuests: 3,
    bedrooms: 1,
    bathrooms: 1,
    featured: true,
  },
  {
    id: "3",
    title: "Fasil Ghebbi Historic Hotel",
    location: "Royal Enclosure, Gondar",
    city: "Gondar",
    description:
      "Stay within walking distance of the UNESCO-listed Fasil Ghebbi castle complex in a beautifully restored heritage hotel. Stone archways, hand-carved wooden details, and courtyard gardens evoke the grandeur of Ethiopia's 17th-century emperors, with modern ensuite rooms and guided castle tours.",
    pricePerNight: 75,
    rating: 4.82,
    reviewCount: 143,
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80",
      "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=1200&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80",
    ],
    amenities: [
      "Historic Architecture",
      "Courtyard Garden",
      "Guided Tours",
      "Traditional Restaurant",
      "WiFi",
      "Airport Shuttle",
    ],
    hostId: "host3",
    hostName: "Dawit Tesfaye",
    maxGuests: 2,
    bedrooms: 1,
    bathrooms: 1,
    featured: true,
  },
  {
    id: "4",
    title: "Hawassa Eco Lodge & Nature Retreat",
    location: "Lake Hawassa, Sidama",
    city: "Hawassa",
    description:
      "A sustainable eco-lodge nestled among acacia trees on the shores of Lake Hawassa. Solar-powered bungalows built from local materials offer an immersive nature experience. Spot hippos at dawn, visit the fish market, and enjoy farm-to-table dining with ingredients from the lodge's own garden.",
    pricePerNight: 65,
    rating: 4.91,
    reviewCount: 98,
    images: [
      "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=1200&q=80",
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
      "https://images.unsplash.com/photo-1510799220402-4d040ac06f07?w=1200&q=80",
    ],
    amenities: [
      "Eco-Friendly",
      "Lake Access",
      "Bird Watching",
      "Organic Restaurant",
      "Nature Trails",
      "WiFi",
    ],
    hostId: "host4",
    hostName: "Selam Assefa",
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 1,
    featured: true,
  },
  {
    id: "5",
    title: "Lalibela Heritage Guest House",
    location: "Near Rock Churches, Lalibela",
    city: "Lalibela",
    description:
      "An authentic heritage guesthouse steps from the world-famous rock-hewn churches of Lalibela. Traditional tukul architecture meets boutique comfort — handwoven textiles, injera breakfasts, and evening coffee ceremonies. Your hosts arrange sunrise church visits and cultural experiences.",
    pricePerNight: 55,
    rating: 4.93,
    reviewCount: 189,
    images: [
      "https://images.unsplash.com/photo-1602002418082-a4443e081dd1?w=1200&q=80",
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1200&q=80",
      "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&q=80",
    ],
    amenities: [
      "Heritage Design",
      "Coffee Ceremony",
      "Cultural Tours",
      "Traditional Breakfast",
      "Church Proximity",
      "WiFi",
    ],
    hostId: "host5",
    hostName: "Yohannes Mekonnen",
    maxGuests: 3,
    bedrooms: 1,
    bathrooms: 1,
    featured: true,
  },
  {
    id: "6",
    title: "Adama Grand Business Hotel",
    location: "City Center, Adama (Nazret)",
    city: "Adama",
    description:
      "A modern business hotel in the heart of Adama, the gateway to the Rift Valley. Executive rooms with ergonomic workspaces, high-speed fiber internet, meeting facilities, and a rooftop lounge. Ideal for corporate travelers with quick highway access to Addis Ababa (45 min).",
    pricePerNight: 58,
    rating: 4.76,
    reviewCount: 112,
    images: [
      "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=1200&q=80",
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1200&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&q=80",
    ],
    amenities: [
      "Business Center",
      "Meeting Rooms",
      "Rooftop Lounge",
      "High-Speed WiFi",
      "Airport Shuttle",
      "Restaurant",
      "Parking",
    ],
    hostId: "host6",
    hostName: "Hanna Girma",
    maxGuests: 2,
    bedrooms: 1,
    bathrooms: 1,
    featured: true,
  },
];

export const users: User[] = [
  { id: "1", name: "John Smith", email: "john@example.com", role: "guest", joinedAt: "2025-01-15" },
  { id: "2", name: "Abebe Kebede", email: "abebe@example.com", role: "host", joinedAt: "2024-06-20" },
  { id: "3", name: "Tigist Haile", email: "tigist@example.com", role: "host", joinedAt: "2024-08-10" },
  { id: "4", name: "Admin User", email: "admin@ethiopiastay.com", role: "admin", joinedAt: "2024-01-01" },
  { id: "5", name: "Sarah Johnson", email: "sarah@example.com", role: "guest", joinedAt: "2025-03-01" },
  { id: "6", name: "Dawit Tesfaye", email: "dawit@example.com", role: "host", joinedAt: "2024-09-05" },
];

export const adminStats: AdminStats = {
  totalUsers: 1247,
  totalListings: 6,
  totalBookings: 3891,
  totalRevenue: 284500,
};

export function getFeaturedProperties(): Property[] {
  return properties.filter((p) => p.featured);
}

export function getPropertyById(id: string): Property | undefined {
  return properties.find((p) => p.id === id);
}

export function searchProperties(query?: string, city?: string): Property[] {
  let results = [...properties];

  if (city) {
    const normalizedCity = city.toLowerCase().replace(/-/g, " ");
    results = results.filter(
      (p) =>
        p.city.toLowerCase().includes(normalizedCity) ||
        p.location.toLowerCase().includes(normalizedCity)
    );
  }

  if (query) {
    const normalizedQuery = query.toLowerCase();
    results = results.filter(
      (p) =>
        p.title.toLowerCase().includes(normalizedQuery) ||
        p.location.toLowerCase().includes(normalizedQuery) ||
        p.city.toLowerCase().includes(normalizedQuery)
    );
  }

  return results;
}
