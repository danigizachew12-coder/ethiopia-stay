import PropertyCard from "@/components/PropertyCard";
import SearchBar from "@/components/SearchBar";
import { supabase } from "@/lib/supabase";
import { SlidersHorizontal } from "lucide-react";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; city?: string; guests?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q: query, city, guests } = await searchParams;

  // Fetch all properties from Supabase
  const { data: propertiesData, error } = await supabase
    .from("properties")
    .select("*");

  // Debug: Log the raw data from Supabase
  console.log("Supabase query result:", { propertiesData, error });
  console.log("Number of properties from Supabase:", propertiesData?.length || 0);

  // Convert database results to Property interface
  const properties = (propertiesData || []).map((item) => ({
    id: item.id,
    title: item.title || item.description || "Untitled Property",
    location: item.location || item.address || item.city || "Unknown Location",
    city: item.city || "Unknown City",
    description: item.description || "",
    pricePerNight: item.price_per_night || 0,
    rating: item.rating || 4.5,
    reviewCount: item.review_count || 0,
    images: item.images || [item.image_url],
    amenities: item.amenities || [],
    hostId: item.host_id || item.hostId || "unknown",
    hostName: item.host_name || item.hostName || "Unknown Host",
    maxGuests: item.max_guests || item.maxGuests || 2,
    bedrooms: item.bedrooms || 1,
    bathrooms: item.bathrooms || 1,
    featured: item.featured || false,
  }));

  // Debug: Log mapped properties
  console.log("Mapped properties:", properties);
  console.log("Search params:", { query, city, guests });

  // Temporarily show all properties without filtering to debug
  const results = properties;

  // Debug: Log results count
  console.log("Results count:", results.length);

  const locationLabel = city
    ? city.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : query || "All locations";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <SearchBar variant="compact" defaultCity={query || city?.replace(/-/g, " ") || ""} />
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Stays in {locationLabel}
          </h1>
          <p className="mt-1 text-gray-500">
            {results.length} propert{results.length === 1 ? "y" : "ies"} found
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium transition-all hover:border-ethiopia-green hover:shadow-md">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </button>
      </div>

      {results.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-200 py-16 text-center">
          <p className="text-lg font-medium text-gray-900">No properties found</p>
          <p className="mt-2 text-gray-500">
            Try adjusting your search or explore other destinations
          </p>
        </div>
      )}
    </div>
  );
}
