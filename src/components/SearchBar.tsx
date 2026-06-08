"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, MapPin, Calendar, Users } from "lucide-react";

interface SearchBarProps {
  variant?: "hero" | "compact";
  defaultCity?: string;
}

export default function SearchBar({ variant = "hero", defaultCity = "" }: SearchBarProps) {
  const router = useRouter();
  const [destination, setDestination] = useState(defaultCity);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination) params.set("q", destination);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests) params.set("guests", guests);
    router.push(`/search?${params.toString()}`);
  };

  if (variant === "compact") {
    return (
      <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <MapPin className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="input-field pl-11"
          />
        </div>
        <button type="submit" className="btn-primary flex items-center justify-center gap-2 sm:px-8">
          <Search className="h-4 w-4" />
          Search
        </button>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSearch}
      className="mx-auto w-full max-w-5xl rounded-2xl border border-white/20 bg-white p-3 shadow-premium sm:rounded-full sm:p-2"
    >
      <div className="flex flex-col divide-y divide-gray-100 sm:flex-row sm:items-center sm:divide-x sm:divide-y-0">
        <div className="flex-1 px-4 py-3 sm:py-4">
          <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-gray-900">
            Destination
          </label>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-ethiopia-green" />
            <input
              type="text"
              placeholder="Where in Ethiopia?"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
            />
          </div>
        </div>

        <div className="flex-1 px-4 py-3 sm:py-4">
          <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-gray-900">
            Check-in
          </label>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-ethiopia-green" />
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full bg-transparent text-sm text-gray-900 outline-none"
            />
          </div>
        </div>

        <div className="flex-1 px-4 py-3 sm:py-4">
          <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-gray-900">
            Check-out
          </label>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-ethiopia-green" />
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full bg-transparent text-sm text-gray-900 outline-none"
            />
          </div>
        </div>

        <div className="flex-1 px-4 py-3 sm:py-4">
          <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-gray-900">
            Guests
          </label>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-ethiopia-green" />
            <select
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="w-full cursor-pointer bg-transparent text-sm text-gray-900 outline-none"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>
                  {n} guest{n > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="p-2 sm:pl-2">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-ethiopia-green to-green-700 px-8 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg active:scale-[0.98] sm:py-4"
          >
            <Search className="h-5 w-5" />
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
