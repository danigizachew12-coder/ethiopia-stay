import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Star,
  MapPin,
  Users,
  Bed,
  Bath,
  Check,
  ArrowLeft,
} from "lucide-react";
import { getPropertyById } from "@/data/mockData";

interface PropertyPageProps {
  params: Promise<{ id: string }>;
}

export default async function PropertyPage({ params }: PropertyPageProps) {
  const { id } = await params;
  const property = getPropertyById(id);

  if (!property) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/search"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-ethiopia-green"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to search
      </Link>

      {/* Image Gallery */}
      <div className="mb-8 grid gap-2 overflow-hidden rounded-2xl sm:grid-cols-4 sm:grid-rows-2">
        <div className="relative aspect-[4/3] sm:col-span-2 sm:row-span-2 sm:aspect-auto sm:min-h-[400px]">
          <Image
            src={property.images[0]}
            alt={property.title}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 640px) 100vw, 50vw"
          />
        </div>
        {property.images.slice(1, 5).map((image, index) => (
          <div key={index} className="relative hidden aspect-[4/3] sm:block">
            <Image
              src={image}
              alt={`${property.title} ${index + 2}`}
              fill
              className="object-cover"
              sizes="25vw"
            />
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              {property.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-ethiopia-yellow text-ethiopia-yellow" />
                <span className="font-semibold">{property.rating}</span>
                <span>({property.reviewCount} reviews)</span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {property.location}
              </div>
            </div>
          </div>

          <div className="mb-8 flex flex-wrap gap-6 border-b border-gray-200 pb-8">
            <div className="flex items-center gap-2 text-gray-700">
              <Users className="h-5 w-5 text-ethiopia-green" />
              <span>{property.maxGuests} guests</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Bed className="h-5 w-5 text-ethiopia-green" />
              <span>{property.bedrooms} bedrooms</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Bath className="h-5 w-5 text-ethiopia-green" />
              <span>{property.bathrooms} bathrooms</span>
            </div>
          </div>

          <div className="mb-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ethiopia-green text-lg font-bold text-white">
                {property.hostName.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  Hosted by {property.hostName}
                </p>
                <p className="text-sm text-gray-500">Superhost</p>
              </div>
            </div>
            <p className="leading-relaxed text-gray-700">{property.description}</p>
          </div>

          <div>
            <h2 className="mb-4 text-xl font-bold text-gray-900">Amenities</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {property.amenities.map((amenity) => (
                <div key={amenity} className="flex items-center gap-3 text-gray-700">
                  <Check className="h-5 w-5 text-ethiopia-green" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Booking Card */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-2xl border border-gray-200 p-6 shadow-card">
            <div className="mb-6 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-gray-900">
                ${property.pricePerNight}
              </span>
              <span className="text-gray-500">/ night</span>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-0 overflow-hidden rounded-xl border border-gray-200">
              <div className="border-b border-r border-gray-200 p-3">
                <label className="block text-xs font-semibold uppercase text-gray-900">
                  Check in
                </label>
                <input
                  type="date"
                  className="mt-1 w-full bg-transparent text-sm outline-none"
                />
              </div>
              <div className="border-b border-gray-200 p-3">
                <label className="block text-xs font-semibold uppercase text-gray-900">
                  Check out
                </label>
                <input
                  type="date"
                  className="mt-1 w-full bg-transparent text-sm outline-none"
                />
              </div>
              <div className="col-span-2 p-3">
                <label className="block text-xs font-semibold uppercase text-gray-900">
                  Guests
                </label>
                <select className="mt-1 w-full bg-transparent text-sm outline-none">
                  {Array.from({ length: property.maxGuests }, (_, i) => i + 1).map(
                    (n) => (
                      <option key={n} value={n}>
                        {n} guest{n > 1 ? "s" : ""}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <button className="btn-primary w-full text-lg">Book Now</button>

            <p className="mt-4 text-center text-sm text-gray-500">
              You won&apos;t be charged yet
            </p>

            <div className="mt-6 space-y-3 border-t border-gray-200 pt-6 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">
                  ${property.pricePerNight} x 5 nights
                </span>
                <span>${property.pricePerNight * 5}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Service fee</span>
                <span>${Math.round(property.pricePerNight * 5 * 0.12)}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-3 font-semibold">
                <span>Total</span>
                <span>
                  ${property.pricePerNight * 5 + Math.round(property.pricePerNight * 5 * 0.12)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
