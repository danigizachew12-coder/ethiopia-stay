"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Search,
  MapPin,
  Star,
  Bed,
  Bath,
  DollarSign,
  SlidersHorizontal,
  X,
} from "lucide-react";
const PropertyMap = dynamic(() => import("@/components/PropertyMap"), { ssr: false });
import { supabase } from "@/lib/supabase";

interface Property {
  id: string;
  title: string;
  city: string;
  address: string;
  description: string;
  price_per_night: number;
  rating: number;
  bedrooms: number;
  bathrooms: number;
  image_url: string;
  latitude?: number | null;
  longitude?: number | null;
  host_verified?: boolean;
  safety_checked?: boolean;
  report_count?: number;
  is_active?: boolean;
}

export default function ExplorePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [showMappedOnly, setShowMappedOnly] = useState(false);
  const [showSafeVerifiedOnly, setShowSafeVerifiedOnly] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [minRating, setMinRating] = useState("");

  // Fetch all properties on mount
  useEffect(() => {
    async function fetchProperties() {
      try {
        const { data, error } = await supabase
          .from("properties")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: false });

        if (error) {
          console.error("Error fetching properties:", error);
          return;
        }

        if (data) {
          const mappedProperties = data.map((item: any) => ({
            id: item.id,
            title: item.title || "Untitled Property",
            city: item.city || "Unknown City",
            address: item.address || "Unknown Address",
            description: item.description || "",
            price_per_night: item.price_per_night || 0,
            rating: item.rating || 0,
            bedrooms: item.bedrooms || 0,
            bathrooms: item.bathrooms || 0,
            image_url: item.image_url || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
            latitude: item.latitude !== null && item.latitude !== undefined ? Number(item.latitude) : null,
            longitude: item.longitude !== null && item.longitude !== undefined ? Number(item.longitude) : null,
            host_verified: item.host_verified ?? false,
            safety_checked: item.safety_checked ?? false,
            report_count: item.report_count || 0,
            is_active: item.is_active ?? true,
          }));
          setProperties(mappedProperties);
          setFilteredProperties(mappedProperties);
        }
      } catch (error) {
        console.error("Error in fetchProperties:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchProperties();
  }, []);

  // Filter properties based on search and filters
  useEffect(() => {
    let filtered = [...properties];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (property) =>
          property.title.toLowerCase().includes(query) ||
          property.city.toLowerCase().includes(query) ||
          property.address.toLowerCase().includes(query) ||
          property.description.toLowerCase().includes(query)
      );
    }

    // Price filters
    if (minPrice) {
      filtered = filtered.filter((property) => property.price_per_night >= Number(minPrice));
    }
    if (maxPrice) {
      filtered = filtered.filter((property) => property.price_per_night <= Number(maxPrice));
    }

    // Bedroom filter
    if (bedrooms) {
      filtered = filtered.filter((property) => property.bedrooms >= Number(bedrooms));
    }

    // Bathroom filter
    if (bathrooms) {
      filtered = filtered.filter((property) => property.bathrooms >= Number(bathrooms));
    }

    // Rating filter
    if (minRating) {
      filtered = filtered.filter((property) => property.rating >= Number(minRating));
    }

    // Mapped-only filter
    if (showMappedOnly) {
      filtered = filtered.filter(
        (property) =>
          property.latitude !== null &&
          property.longitude !== null &&
          property.latitude !== undefined &&
          property.longitude !== undefined
      );
    }

    // Verified & Safe stays filter
    if (showSafeVerifiedOnly) {
      filtered = filtered.filter(
        (property) => property.host_verified && property.safety_checked
      );
    }

    setFilteredProperties(filtered);
  }, [searchQuery, minPrice, maxPrice, bedrooms, bathrooms, minRating, properties, showMappedOnly, showSafeVerifiedOnly]);

  const clearFilters = () => {
    setSearchQuery("");
    setMinPrice("");
    setMaxPrice("");
    setBedrooms("");
    setBathrooms("");
    setMinRating("");
  };

  const hasCoordinates = filteredProperties.some(
    (property) =>
      property.latitude !== null &&
      property.longitude !== null &&
      property.latitude !== undefined &&
      property.longitude !== undefined
  );

  const handlePropertyClick = (propertyId: string) => {
    router.push(`/property/${propertyId}`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-ethiopia-green border-t-transparent mx-auto"></div>
          <p className="text-gray-500">Loading properties...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Explore Properties</h1>
        <p className="mt-1 text-gray-500">Find your perfect stay in Ethiopia</p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by title, city, address, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-gray-200 py-3 pl-12 pr-4 text-gray-900 placeholder-gray-400 focus:border-ethiopia-green focus:outline-none focus:ring-2 focus:ring-ethiopia-green/20"
          />
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg border border-gray-200 p-2 text-gray-500 hover:border-ethiopia-green hover:text-ethiopia-green"
          >
            <SlidersHorizontal className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Filters</h3>
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-sm font-medium text-ethiopia-green hover:underline"
            >
              <X className="h-4 w-4" />
              Clear all
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {/* Min Price */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Min Price ($)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  placeholder="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-3 text-sm focus:border-ethiopia-green focus:outline-none focus:ring-2 focus:ring-ethiopia-green/20"
                />
              </div>
            </div>

            {/* Max Price */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Max Price ($)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  placeholder="Any"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-3 text-sm focus:border-ethiopia-green focus:outline-none focus:ring-2 focus:ring-ethiopia-green/20"
                />
              </div>
            </div>

            {/* Bedrooms */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Bedrooms</label>
              <div className="relative">
                <Bed className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  placeholder="Any"
                  min="1"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-3 text-sm focus:border-ethiopia-green focus:outline-none focus:ring-2 focus:ring-ethiopia-green/20"
                />
              </div>
            </div>

            {/* Bathrooms */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Bathrooms</label>
              <div className="relative">
                <Bath className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  placeholder="Any"
                  min="1"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-3 text-sm focus:border-ethiopia-green focus:outline-none focus:ring-2 focus:ring-ethiopia-green/20"
                />
              </div>
            </div>

            {/* Min Rating */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Min Rating</label>
              <div className="relative">
                <Star className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  placeholder="0"
                  min="0"
                  max="5"
                  step="0.1"
                  value={minRating}
                  onChange={(e) => setMinRating(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-3 text-sm focus:border-ethiopia-green focus:outline-none focus:ring-2 focus:ring-ethiopia-green/20"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Count */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-gray-500">
          {filteredProperties.length} {filteredProperties.length === 1 ? "property" : "properties"} found
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSafeVerifiedOnly((prev) => !prev)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              showSafeVerifiedOnly
                ? "bg-ethiopia-green text-white border-ethiopia-green"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            }`}
          >
            Verified & Safe stays
          </button>
          <button
            type="button"
            onClick={() => setShowMappedOnly((prev) => !prev)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              showMappedOnly
                ? "bg-ethiopia-green text-white border-ethiopia-green"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            }`}
          >
            Properties with Map Location
          </button>
          <div className="inline-flex overflow-hidden rounded-full border border-gray-200 bg-white">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`px-4 py-2 text-sm font-medium transition ${
                viewMode === "list"
                  ? "bg-ethiopia-green text-white"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode("map")}
              className={`px-4 py-2 text-sm font-medium transition ${
                viewMode === "map"
                  ? "bg-ethiopia-green text-white"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              Map
            </button>
          </div>
        </div>
      </div>

      {viewMode === "map" && (
        <div className="mb-6 space-y-4">
          <div className="rounded-3xl border border-gray-200 bg-white p-4 text-sm text-gray-500">
            {hasCoordinates
              ? "Click any marker to view a listing location on the map."
              : "Some listings do not include geographic coordinates yet."}
          </div>
          <div className="h-[640px] rounded-3xl border border-gray-200 bg-white p-4">
            <PropertyMap properties={filteredProperties} />
          </div>
        </div>
      )}

      {/* Property Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredProperties.map((property) => (
          <div
            key={property.id}
            onClick={() => handlePropertyClick(property.id)}
            className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all hover:shadow-xl hover:border-ethiopia-green"
          >
            {/* Property Image */}
            <div className="relative aspect-square overflow-hidden">
              <Image
                src={property.image_url}
                alt={property.title}
                fill
                className="object-cover transition-transform group-hover:scale-105"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
              <div className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium shadow-sm">
                <span className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-ethiopia-yellow text-ethiopia-yellow" />
                  {property.rating.toFixed(1)}
                </span>
              </div>
            </div>

            {/* Property Details */}
            <div className="p-4">
              <div className="mb-2 flex items-start justify-between gap-2">
                <h3 className="font-semibold text-gray-900 line-clamp-1">{property.title}</h3>
              </div>
              
              <div className="mb-2 flex items-center gap-1 text-sm text-gray-500">
                <MapPin className="h-4 w-4 shrink-0" />
                <span className="line-clamp-1">{property.city}</span>
              </div>

              <p className="mb-3 line-clamp-2 text-sm text-gray-500">{property.address}</p>

              <div className="flex items-center gap-3 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Bed className="h-4 w-4" />
                  {property.bedrooms}
                </span>
                <span className="flex items-center gap-1">
                  <Bath className="h-4 w-4" />
                  {property.bathrooms}
                </span>
              </div>

              <div className="mt-3 flex items-baseline justify-between">
                <div>
                  <span className="text-lg font-bold text-ethiopia-green">${property.price_per_night}</span>
                  <span className="text-sm text-gray-500">/night</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredProperties.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-200 py-16 text-center">
          <Search className="mx-auto h-12 w-12 text-gray-300" />
          <p className="mt-4 text-lg font-medium text-gray-900">No properties found</p>
          <p className="mt-2 text-gray-500">Try adjusting your search or filters</p>
          <button
            onClick={clearFilters}
            className="btn-primary mt-4"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}
