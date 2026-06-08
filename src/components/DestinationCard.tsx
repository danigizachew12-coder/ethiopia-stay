import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Destination } from "@/types";

interface DestinationCardProps {
  destination: Destination;
}

export default function DestinationCard({ destination }: DestinationCardProps) {
  return (
    <Link
      href={`/search?city=${destination.slug}`}
      className="group relative block aspect-[4/5] overflow-hidden rounded-2xl sm:aspect-[3/4]"
    >
      <Image
        src={destination.image}
        alt={destination.name}
        fill
        className="object-cover transition-transform duration-700 group-hover:scale-110"
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity group-hover:from-black/90" />
      <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
        <h3 className="text-base font-bold text-white sm:text-lg">{destination.name}</h3>
        <p className="mt-0.5 text-xs text-white/75 sm:text-sm">
          {destination.propertyCount} properties
        </p>
        <div className="mt-2 flex items-center gap-1 text-xs font-medium text-ethiopia-yellow opacity-0 transition-opacity group-hover:opacity-100 sm:text-sm">
          Explore
          <ArrowRight className="h-3.5 w-3.5" />
        </div>
      </div>
    </Link>
  );
}
