"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Calendar,
  Users,
  DollarSign,
  MapPin,
  Clock,
  Home,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Booking {
  id: string;
  property_id: string;
  guest_name: string;
  guest_email: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: string;
  payment_status: string;
  property_title: string;
  property_city: string;
  property_address: string;
  property_image: string;
  property_price_per_night: number;
}

export default function GuestDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Fetch bookings for current user
  const fetchBookings = useCallback(async () => {
    if (!user) return;

    try {
      const { data: bookingsData, error: bookingsError } = await supabase
        .from("bookings")
        .select(`
          *,
          properties (
            title,
            city,
            address,
            image_url,
            price_per_night
          )
        `)
        .eq("guest_email", user.email)
        .order("check_in", { ascending: true });

      if (bookingsError) {
        console.error("Error fetching bookings:", bookingsError);
        return;
      }

      if (bookingsData) {
        const mappedBookings = bookingsData.map((booking: any) => ({
          id: booking.id,
          property_id: booking.property_id,
          guest_name: booking.guest_name || "Unknown",
          guest_email: booking.guest_email || "Unknown",
          check_in: booking.check_in,
          check_out: booking.check_out,
          guests: booking.guests || 1,
          total_price: booking.total_price || 0,
          status: booking.status || "pending",
          payment_status: booking.payment_status || "pending",
          property_title: booking.properties?.title ?? "Unknown Property",
          property_city: booking.properties?.city ?? "Unknown City",
          property_address: booking.properties?.address ?? "Unknown Address",
          property_image: booking.properties?.image_url ?? "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
          property_price_per_night: booking.properties?.price_per_night ?? 0,
        }));
        setBookings(mappedBookings);
      }
    } catch (error) {
      console.error("Error in fetchBookings:", error);
    }
  }, [user]);

  // Check authentication on mount
  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      setUser(session.user);
      setLoading(false);
    }

    checkAuth();
  }, [router]);

  // Fetch bookings when user is loaded
  useEffect(() => {
    if (!loading && user) {
      fetchBookings();
    }
  }, [loading, user, fetchBookings]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      case "pending":
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "confirmed":
        return <CheckCircle className="h-4 w-4" />;
      case "cancelled":
        return <XCircle className="h-4 w-4" />;
      case "pending":
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "confirmed":
        return "Confirmed";
      case "cancelled":
        return "Cancelled";
      case "pending":
      default:
        return "Pending";
    }
  };

  const isUpcoming = (checkIn: string) => {
    return new Date(checkIn) > new Date();
  };

  const upcomingBookings = bookings.filter((b) => isUpcoming(b.check_in));
  const pastBookings = bookings.filter((b) => !isUpcoming(b.check_in));

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-ethiopia-green border-t-transparent mx-auto"></div>
          <p className="text-gray-500">Loading your trips...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">My Trips</h1>
        <p className="mt-1 text-gray-500">Manage your upcoming and past bookings</p>
      </div>

      {/* Upcoming Trips Section */}
      <div className="mb-12">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">Upcoming Trips</h2>
        <div className="space-y-4">
          {upcomingBookings.map((booking) => (
            <div key={booking.id} className="card overflow-hidden">
              <div className="flex flex-col gap-4 sm:flex-row">
                {/* Property Image */}
                <div className="relative h-48 w-full shrink-0 overflow-hidden sm:h-40 sm:w-56">
                  <Image
                    src={booking.property_image}
                    alt={booking.property_title}
                    fill
                    className="object-cover"
                    sizes="224px"
                  />
                </div>

                {/* Booking Details */}
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">{booking.property_title}</h3>
                    <div className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                      <MapPin className="h-4 w-4" />
                      <span>{booking.property_city}</span>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">{booking.property_address}</p>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-gray-500">Check-in</p>
                        <p className="font-medium text-gray-900">{new Date(booking.check_in).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-gray-500">Check-out</p>
                        <p className="font-medium text-gray-900">{new Date(booking.check_out).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-gray-500">Guests</p>
                        <p className="font-medium text-gray-900">{booking.guests}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${getStatusBadge(booking.status)}`}>
                        {getStatusIcon(booking.status)}
                        {getStatusLabel(booking.status)}
                      </span>
                      <span className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                        booking.payment_status === "paid" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"
                      }`}>
                        {booking.payment_status === "paid" ? "Paid" : "Payment Pending"}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Total</p>
                      <p className="text-lg font-bold text-ethiopia-green">${booking.total_price}</p>
                    </div>
                  </div>
                  {booking.payment_status !== "paid" && booking.status === "confirmed" && (
                    <button
                      onClick={() => router.push(`/payment/${booking.id}`)}
                      className="mt-3 btn-primary text-sm"
                    >
                      Pay Now
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {upcomingBookings.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-200 py-12 text-center">
              <Calendar className="mx-auto h-10 w-10 text-gray-300" />
              <p className="mt-3 text-gray-500">No upcoming trips</p>
            </div>
          )}
        </div>
      </div>

      {/* Past Trips Section */}
      <div>
        <h2 className="mb-4 text-xl font-semibold text-gray-900">Past Trips</h2>
        <div className="space-y-4">
          {pastBookings.map((booking) => (
            <div key={booking.id} className="card overflow-hidden opacity-75">
              <div className="flex flex-col gap-4 sm:flex-row">
                {/* Property Image */}
                <div className="relative h-48 w-full shrink-0 overflow-hidden sm:h-40 sm:w-56">
                  <Image
                    src={booking.property_image}
                    alt={booking.property_title}
                    fill
                    className="object-cover grayscale"
                    sizes="224px"
                  />
                </div>

                {/* Booking Details */}
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">{booking.property_title}</h3>
                    <div className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                      <MapPin className="h-4 w-4" />
                      <span>{booking.property_city}</span>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">{booking.property_address}</p>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-gray-500">Check-in</p>
                        <p className="font-medium text-gray-900">{new Date(booking.check_in).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-gray-500">Check-out</p>
                        <p className="font-medium text-gray-900">{new Date(booking.check_out).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-gray-500">Guests</p>
                        <p className="font-medium text-gray-900">{booking.guests}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${getStatusBadge(booking.status)}`}>
                        {getStatusIcon(booking.status)}
                        {getStatusLabel(booking.status)}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Total</p>
                      <p className="text-lg font-bold text-gray-600">${booking.total_price}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {pastBookings.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-200 py-12 text-center">
              <Clock className="mx-auto h-10 w-10 text-gray-300" />
              <p className="mt-3 text-gray-500">No past trips</p>
            </div>
          )}
        </div>
      </div>

      {/* Empty State */}
      {bookings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-200 py-16 text-center">
          <Home className="mx-auto h-12 w-12 text-gray-300" />
          <p className="mt-4 text-lg font-medium text-gray-900">No bookings yet</p>
          <p className="mt-2 text-gray-500">Start exploring properties and book your first trip!</p>
        </div>
      )}
    </div>
  );
}
