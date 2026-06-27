"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Heart,
  MapPin,
  Star,
  Bed,
  Bath,
  DollarSign,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Property {
  id: string;
  title: string;
  city: string;
  address: string;
  price_per_night: number;
  rating: number;
  bedrooms: number;
  bathrooms: number;
  image_url: string;
}

export default function FavoritesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [favorites, setFavorites] = useState<Property[]>([]);

  // Fetch user session and favorites on mount
  useEffect(() => {
    async function fetchData() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      setUser(session.user);

      // Fetch user's favorites with property details
      const { data: favoritesData, error } = await supabase
        .from("favorites")
        .select(`
          properties (
            id,
            title,
            city,
            address,
            price_per_night,
            rating,
            bedrooms,
            bathrooms,
            image_url
          )
        `)
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching favorites:", error);
        setLoading(false);
        return;
      }

      if (favoritesData) {
        const mappedFavorites = favoritesData
          .map((item: any) => item.properties)
          .filter((property: any) => property !== null)
          .map((property: any) => ({
            id: property.id,
            title: property.title || "Untitled Property",
            city: property.city || "Unknown City",
            address: property.address || "Unknown Address",
            price_per_night: property.price_per_night || 0,
            rating: property.rating || 0,
            bedrooms: property.bedrooms || 0,
            bathrooms: property.bathrooms || 0,
            image_url: property.image_url || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
          }));
        setFavorites(mappedFavorites);
      }

      setLoading(false);
    }

    fetchData();
  }, [router]);

  const removeFavorite = async (propertyId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("property_id", propertyId);

      if (error) throw error;

      // Refresh favorites list
      setFavorites((prev) => prev.filter((fav) => fav.id !== propertyId));
    } catch (error) {
      console.error("Error removing favorite:", error);
    }
  };

  const handlePropertyClick = (propertyId: string) => {
    router.push(`/property/${propertyId}`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-ethiopia-green border-t-transparent mx-auto"></div>
          <p className="text-gray-500">Loading favorites...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">My Favorites</h1>
        <p className="mt-1 text-gray-500">Properties you have saved for later</p>
      </div>

      {/* Favorites Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {favorites.map((property) => (
          <div
            key={property.id}
            className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all hover:shadow-xl hover:border-ethiopia-green"
          >
            {/* Remove Favorite Button */}
            <button
              onClick={() => removeFavorite(property.id)}
              className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 text-gray-500 shadow-sm transition-all hover:bg-red-50 hover:text-red-600"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Property Image */}
            <div
              onClick={() => handlePropertyClick(property.id)}
              className="relative aspect-square cursor-pointer overflow-hidden"
            >
              <Image
                src={property.image_url}
                alt={property.title}
                fill
                className="object-cover transition-transform group-hover:scale-105"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
              <div className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium shadow-sm">
                <span className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-ethiopia-yellow text-ethiopia-yellow" />
                  {property.rating.toFixed(1)}
                </span>
              </div>
            </div>

            {/* Property Details */}
            <div
              onClick={() => handlePropertyClick(property.id)}
              className="cursor-pointer p-4"
            >
              <h3 className="font-semibold text-gray-900 line-clamp-1">{property.title}</h3>
              
              <div className="mb-2 flex items-center gap-1 text-sm text-gray-500">
                <MapPin className="h-4 w-4 shrink-0" />
                <span className="line-clamp-1">{property.city}</span>
              </div>

              <p className="mb-3 line-clamp-1 text-sm text-gray-500">{property.address}</p>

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
      {favorites.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-200 py-16 text-center">
          <Heart className="mx-auto h-12 w-12 text-gray-300" />
          <p className="mt-4 text-lg font-medium text-gray-900">No favorites yet</p>
          <p className="mt-2 text-gray-500">Start exploring and save properties you love!</p>
          <button
            onClick={() => router.push("/explore")}
            className="btn-primary mt-4"
          >
            Explore Properties
          </button>
        </div>
      )}
    </div>
  );
}
