"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import PropertyCard from "@/components/PropertyCard";
import SearchBar from "@/components/SearchBar";
import { searchProperties } from "@/data/mockData";
import { SlidersHorizontal } from "lucide-react";

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const city = searchParams.get("city") || "";
  const guests = searchParams.get("guests") || "";

  const results = searchProperties(query, city).filter((p) => {
    if (guests && parseInt(guests) > 0) {
      return p.maxGuests >= parseInt(guests);
    }
    return true;
  });

  const locationLabel = city
    ? city.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : query || "All locations";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <SearchBar variant="compact" defaultCity={query || city.replace(/-/g, " ")} />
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

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-ethiopia-green border-t-transparent" />
        </div>
      }
    >
      <SearchResults />
    </Suspense>
  );
}
