import Image from "next/image";
import Link from "next/link";
import { Star, MapPin, Check } from "lucide-react";
import { Property } from "@/types";

interface PropertyCardProps {
  property: Property;
  variant?: "default" | "featured";
}

export default function PropertyCard({ property, variant = "default" }: PropertyCardProps) {
  const topAmenities = property.amenities.slice(0, 3);

  return (
    <Link href={`/property/${property.id}`} className="group block">
      <article className="card-premium overflow-hidden">
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={property.images[0]}
            alt={property.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          {variant === "featured" && (
            <div className="absolute left-3 top-3 rounded-full bg-ethiopia-yellow px-3 py-1 text-xs font-bold text-gray-900 shadow-sm">
              Featured
            </div>
          )}
        </div>

        <div className="p-5">
          <div className="mb-2 flex items-start justify-between gap-3">
            <h3 className="line-clamp-2 text-base font-semibold leading-snug text-gray-900 transition-colors group-hover:text-ethiopia-green">
              {property.title}
            </h3>
            <div className="flex shrink-0 items-center gap-2">
              {property.hostVerified && (
                <div className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                  <Check className="h-3 w-3" />
                  Verified Host
                </div>
              )}
              {property.safetyChecked && (
                <div className="flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                  <Check className="h-3 w-3" />
                  Safe Stay
                </div>
              )}
              <div className="flex items-center gap-1 rounded-lg bg-gray-50 px-2 py-1">
                <Star className="h-3.5 w-3.5 fill-ethiopia-yellow text-ethiopia-yellow" />
                <span className="text-sm font-semibold text-gray-900">{property.rating}</span>
              </div>
            </div>
          </div>

          <div className="mb-3 flex items-center gap-1.5 text-sm text-gray-500">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="line-clamp-1">{property.location}</span>
          </div>

          <p className="mb-3 text-xs text-gray-400">
            {property.reviewCount} review{property.reviewCount !== 1 ? "s" : ""}
          </p>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {topAmenities.map((amenity) => (
              <span
                key={amenity}
                className="rounded-full bg-ethiopia-green/5 px-2.5 py-1 text-xs font-medium text-ethiopia-green"
              >
                {amenity}
              </span>
            ))}
            {property.amenities.length > 3 && (
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-500">
                +{property.amenities.length - 3} more
              </span>
            )}
          </div>

          <div className="flex items-baseline gap-1 border-t border-gray-100 pt-3">
            <span className="text-lg font-bold text-gray-900">
              ${property.pricePerNight}
            </span>
            <span className="text-sm text-gray-500">/ night</span>
          </div>
        </div>
      </article>
    </Link>
  );
}
