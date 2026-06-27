"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Users,
  DollarSign,
  Check,
  X,
  Clock,
  Home,
  Mail,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { createNotification } from "@/lib/notifications";

interface Booking {
  id: string;
  property_id: string;
  user_id: string;
  guest_name: string;
  guest_email: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: string;
  property_title?: string;
  property_city?: string;
}

export default function HostBookingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Fetch bookings for host's properties
  const fetchBookings = useCallback(async () => {
    if (!userProfile) return;

    try {
      // First, get all properties for this host
      const { data: properties, error: propertiesError } = await supabase
        .from("properties")
        .select("id")
        .eq("host_id", userProfile.id);

      if (propertiesError) {
        console.error("Error fetching properties:", propertiesError);
        return;
      }

      if (!properties || properties.length === 0) {
        setBookings([]);
        return;
      }

      const propertyIds = properties.map((p) => p.id);

      // Then, get all bookings for these properties
      const { data: bookingsData, error: bookingsError } = await supabase
        .from("bookings")
        .select(`
          *,
          properties (
            title,
            city
          )
        `)
        .in("property_id", propertyIds)
        .order("created_at", { ascending: false });

      if (bookingsError) {
        console.error("Error fetching bookings:", bookingsError);
        return;
      }

      if (bookingsData) {
        const mappedBookings = bookingsData.map((booking: any) => ({
          id: booking.id,
          property_id: booking.property_id,
          user_id: booking.user_id,
          guest_name: booking.guest_name || "Unknown",
          guest_email: booking.guest_email || "Unknown",
          check_in: booking.check_in,
          check_out: booking.check_out,
          guests: booking.guests || 1,
          total_price: booking.total_price || 0,
          status: booking.status || "pending",
          property_title: booking.properties?.title || "Unknown Property",
          property_city: booking.properties?.city || "Unknown City",
        }));
        setBookings(mappedBookings);
      }
    } catch (error) {
      console.error("Error in fetchBookings:", error);
    }
  }, [userProfile]);

  // Check authentication and role on mount
  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      // Check if user has host or admin role and fetch profile
      const { data: userProfile } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (!userProfile || (userProfile.role !== "host" && userProfile.role !== "admin")) {
        router.push("/");
        return;
      }

      setUserProfile(userProfile);
      setLoading(false);
    }

    checkAuth();
  }, [router]);

  // Fetch bookings when userProfile is loaded
  useEffect(() => {
    if (!loading && userProfile) {
      fetchBookings();
    }
  }, [loading, userProfile, fetchBookings]);

  const handleAcceptBooking = async (bookingId: string) => {
    try {
      const { error } = await supabase
        .from("bookings")
        .update({ status: "confirmed" })
        .eq("id", bookingId);

      if (error) throw error;

      // Notify guest about booking confirmation
      const booking = bookings.find((b) => b.id === bookingId);
      if (booking && booking.user_id) {
        await createNotification(
          booking.user_id,
          "Booking Confirmed",
          "Your booking has been confirmed.",
          "booking_confirmed"
        );
      }

      setMessage({ type: "success", text: "Booking accepted successfully!" });
      await fetchBookings();
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error accepting booking:", error);
      setMessage({ type: "error", text: "Failed to accept booking. Please try again." });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleRejectBooking = async (bookingId: string) => {
    try {
      const { error } = await supabase
        .from("bookings")
        .update({ status: "cancelled" })
        .eq("id", bookingId);

      if (error) throw error;

      // Notify guest about booking cancellation
      const booking = bookings.find((b) => b.id === bookingId);
      if (booking && booking.user_id) {
        await createNotification(
          booking.user_id,
          "Booking Cancelled",
          "Your booking has been cancelled by the host.",
          "booking_cancelled"
        );
      }

      setMessage({ type: "success", text: "Booking rejected successfully!" });
      await fetchBookings();
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error rejecting booking:", error);
      setMessage({ type: "error", text: "Failed to reject booking. Please try again." });
      setTimeout(() => setMessage(null), 3000);
    }
  };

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

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-ethiopia-green border-t-transparent mx-auto"></div>
          <p className="text-gray-500">Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Success/Error Message */}
      {message && (
        <div
          className={`mb-6 rounded-xl p-4 ${
            message.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          <p className="font-medium">{message.text}</p>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Booking Management</h1>
        <p className="mt-1 text-gray-500">Manage bookings for your properties</p>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {bookings.map((booking) => (
          <div key={booking.id} className="card p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              {/* Property Info */}
              <div className="flex-1">
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-green-50 p-3">
                    <Home className="h-6 w-6 text-ethiopia-green" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{booking.property_title}</h3>
                    <p className="text-sm text-gray-500">{booking.property_city}</p>
                  </div>
                </div>

                {/* Guest Info */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">{booking.guest_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">{booking.guest_email}</span>
                  </div>
                </div>

                {/* Booking Details */}
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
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
              </div>

              {/* Price, Status, and Actions */}
              <div className="flex flex-col items-end gap-4 lg:w-64">
                <div className="text-right">
                  <p className="text-sm text-gray-500">Total Price</p>
                  <p className="text-xl font-bold text-ethiopia-green">${booking.total_price}</p>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusBadge(booking.status)}`}>
                    {getStatusLabel(booking.status)}
                  </span>
                </div>

                {booking.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAcceptBooking(booking.id)}
                      className="flex items-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-sm font-medium text-white transition-all hover:bg-green-700"
                    >
                      <Check className="h-4 w-4" />
                      Accept
                    </button>
                    <button
                      onClick={() => handleRejectBooking(booking.id)}
                      className="flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-sm font-medium text-white transition-all hover:bg-red-700"
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {bookings.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-200 py-16 text-center">
            <Calendar className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4 text-lg font-medium text-gray-900">No bookings yet</p>
            <p className="mt-2 text-gray-500">Bookings for your properties will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}
