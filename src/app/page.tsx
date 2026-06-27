import Image from "next/image";
import Link from "next/link";
import { Shield, Award, Headphones } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import PropertyCard from "@/components/PropertyCard";
import DestinationCard from "@/components/DestinationCard";
import { destinations } from "@/data/mockData";
import { supabase } from "@/lib/supabase";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Discover unique stays across Ethiopia",
  description: "Find curated stays, guesthouses, and apartments across Ethiopia with secure booking and flexible search.",
  path: "/",
});

const trustBadges = [
  { icon: Shield, label: "Verified Listings", desc: "Every property personally reviewed" },
  { icon: Award, label: "Best Price Guarantee", desc: "Competitive rates across Ethiopia" },
  { icon: Headphones, label: "24/7 Support", desc: "Local team ready to help" },
];

export default async function HomePage() {
  const { data: featured } = await supabase
  .from("properties")
  .select("*");
  const properties = (featured || []).map((item) => ({
    id: item.id,
    title: item.title || item.description || "Untitled Property",
    location: item.location || item.address || item.city || "Unknown Location",
    city: item.city || "Unknown City",
    description: item.description || "",
    pricePerNight: item.price_per_night || 0,
    rating: item.rating || 4.5,
    reviewCount: item.review_count || 0,
    images: Array.isArray(item.images) ? item.images : (item.image_url ? [item.image_url] : ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80"]),
    amenities: Array.isArray(item.amenities) ? item.amenities : [],
    hostId: item.host_id || "unknown",
    hostName: item.host_name || "Unknown Host",
    maxGuests: item.max_guests || 2,
    bedrooms: item.bedrooms || 1,
    bathrooms: item.bathrooms || 1,
    featured: item.featured || false,
  }));

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[85vh] overflow-hidden sm:min-h-[90vh]">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1920&q=80"
            alt="Stunning Ethiopian landscape"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/70" />
          <div className="absolute inset-0 bg-gradient-to-r from-ethiopia-green/20 to-transparent" />
        </div>

        <div className="relative mx-auto flex min-h-[85vh] max-w-7xl flex-col justify-center px-4 py-20 sm:min-h-[90vh] sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-md">
              <span className="flex gap-1">
                <span className="h-2 w-2 rounded-full bg-ethiopia-green" />
                <span className="h-2 w-2 rounded-full bg-ethiopia-yellow" />
                <span className="h-2 w-2 rounded-full bg-ethiopia-red" />
              </span>
              Ethiopia&apos;s Premier Stay Platform
            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Discover Amazing Stays
              <span className="mt-1 block bg-gradient-to-r from-ethiopia-yellow via-white to-ethiopia-green bg-clip-text text-transparent">
                Across Ethiopia
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base text-white/85 sm:text-lg">
              From luxury apartments in Addis Ababa to heritage guesthouses in
              Lalibela — find your perfect accommodation.
            </p>
          </div>

          <div className="mt-10 w-full sm:mt-12">
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="border-b border-gray-100 bg-white py-8">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          {trustBadges.map((badge) => (
            <div key={badge.label} className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ethiopia-green/10">
                <badge.icon className="h-6 w-6 text-ethiopia-green" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{badge.label}</p>
                <p className="text-xs text-gray-500">{badge.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Properties */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-ethiopia-green">
              Curated for You
            </p>
            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl lg:text-4xl">
              Featured Properties
            </h2>
            <p className="mt-2 max-w-lg text-gray-500">
              Handpicked accommodations with top ratings, premium amenities, and
              unforgettable locations.
            </p>
          </div>
          <Link
            href="/search"
            className="shrink-0 text-sm font-semibold text-ethiopia-green hover:underline"
          >
            View all properties →
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {properties.map((property) => (
  <PropertyCard key={property.id} property={property} />
))}
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="bg-gray-50 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-ethiopia-green">
              Where to Next
            </p>
            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl lg:text-4xl">
              Popular Destinations
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-gray-500">
              Explore Ethiopia&apos;s most beloved cities and regions, each offering
              unique stays and experiences.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
            {destinations.map((destination) => (
              <DestinationCard key={destination.slug} destination={destination} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ethiopia-green via-green-800 to-ethiopia-dark p-8 sm:p-14">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-ethiopia-yellow/10 blur-3xl" />
          <div className="absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-ethiopia-red/10 blur-3xl" />
          <div className="relative text-center">
            <h2 className="text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
              List Your Property on Ethiopia Stay
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-white/80">
              Join our community of hosts and earn income by sharing Ethiopia&apos;s
              hospitality with travelers worldwide.
            </p>
            <Link
              href="/host"
              className="mt-8 inline-block rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-ethiopia-green shadow-lg transition-all hover:bg-ethiopia-yellow hover:text-gray-900 hover:shadow-xl"
            >
              Become a Host
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
