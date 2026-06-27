"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Users, DollarSign, Mail, MapPin } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Booking {
  id: string;
  property_id: string;
  guest_name: string;
  guest_email: string;
  check_in_date: string;
  check_out_date: string;
  guests: number;
  total_price: number;
  status: "pending" | "confirmed" | "cancelled";
  property_title?: string;
  property_city?: string;
  property_address?: string;
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching bookings:", error);
      return;
    }

    if (data) {
      // Fetch property information for each booking
      const bookingsWithProperties = await Promise.all(
        data.map(async (booking) => {
          const { data: propertyData } = await supabase
            .from("properties")
            .select("title, city, address")
            .eq("id", booking.property_id)
            .single();

          return {
            ...booking,
            property_title: propertyData?.title || "Unknown Property",
            property_city: propertyData?.city || "Unknown City",
            property_address: propertyData?.address || "Unknown Address",
          };
        })
      );

      setBookings(bookingsWithProperties);
    }

    setLoading(false);
  };

  const updateStatus = async (bookingId: string, newStatus: "pending" | "confirmed" | "cancelled") => {
    try {
      const { error } = await supabase
        .from("bookings")
        .update({ status: newStatus })
        .eq("id", bookingId);

      if (error) throw error;

      setMessage({ type: "success", text: "Booking status updated successfully" });
      await fetchBookings();
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error updating booking status:", error);
      setMessage({ type: "error", text: "Failed to update booking status" });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "confirmed":
        return "bg-green-100 text-green-800 border-green-200";
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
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

      <div className="mb-8 flex items-center justify-between">
        <div>
          <Link
            href="/admin"
            className="mb-2 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-ethiopia-green"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to admin
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Bookings</h1>
          <p className="mt-1 text-gray-500">Manage all booking requests</p>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 py-16 text-center">
          <Calendar className="mx-auto h-12 w-12 text-gray-300" />
          <p className="mt-4 text-lg font-medium text-gray-900">No bookings yet</p>
          <p className="mt-2 text-gray-500">Booking requests will appear here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking.id} className="card p-6">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex-1 space-y-5">
                  {/* Property Info */}
                  <div className="border-b border-gray-100 pb-4">
                    <h3 className="text-lg font-semibold text-gray-900">{booking.property_title}</h3>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        <span>{booking.property_city}</span>
                      </div>
                      <span className="text-gray-300">•</span>
                      <span className="text-gray-500">{booking.property_address}</span>
                    </div>
                  </div>

                  {/* Guest Info */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Guest Information</h4>
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2 text-gray-700">
                        <span className="font-medium">Name:</span>
                        <span>{booking.guest_name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-700">
                        <Mail className="h-4 w-4" />
                        <span>{booking.guest_email}</span>
                      </div>
                    </div>
                  </div>

                  {/* Booking Details */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Booking Details</h4>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Calendar className="h-4 w-4 text-ethiopia-green" />
                        <div>
                          <span className="font-medium">Check-in:</span>
                          <span className="ml-1">{new Date(booking.check_in_date).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Calendar className="h-4 w-4 text-ethiopia-green" />
                        <div>
                          <span className="font-medium">Check-out:</span>
                          <span className="ml-1">{new Date(booking.check_out_date).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Users className="h-4 w-4 text-ethiopia-green" />
                        <span>{booking.guests} guest{booking.guests > 1 ? "s" : ""}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <DollarSign className="h-4 w-4 text-ethiopia-green" />
                        <span className="font-semibold">${booking.total_price}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status and Actions */}
                <div className="flex flex-col gap-4 lg:min-w-[200px] lg:border-l lg:border-gray-100 lg:pl-6">
                  <div className="flex items-center justify-between lg:flex-col lg:items-start lg:gap-2">
                    <span className="text-sm font-medium text-gray-700">Status</span>
                    <span
                      className={`rounded-full px-4 py-2 text-xs font-semibold border ${getStatusColor(booking.status)}`}
                    >
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => updateStatus(booking.id, "pending")}
                      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                        booking.status === "pending"
                          ? "bg-yellow-100 text-yellow-800 border border-yellow-200"
                          : "bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      Pending
                    </button>
                    <button
                      onClick={() => updateStatus(booking.id, "confirmed")}
                      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                        booking.status === "confirmed"
                          ? "bg-green-100 text-green-800 border border-green-200"
                          : "bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => updateStatus(booking.id, "cancelled")}
                      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                        booking.status === "cancelled"
                          ? "bg-red-100 text-red-800 border border-red-200"
                          : "bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
